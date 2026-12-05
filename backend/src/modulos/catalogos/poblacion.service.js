import pool, { enTransaccion } from '../../config/mysql.js';
import { ErrorApi } from '../../middlewares/errores.js';
import { filtroAlcance } from '../auth/alcance.service.js';
import { registrarBitacoras, diferencias, MODULOS, ACCIONES } from '../auditoria/auditoria.service.js';
import { MENSAJES, validarCantidadPoblacion, validarFuentePoblacion } from '../../validaciones/campos.js';
import { entradaInvalida, revisarCampos, revisarParametros } from './catalogos.service.js';
import { leerExcelPoblacion, tieneErrores } from './poblacionExcel.js';

export const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const errores = {
  anioSinPeriodos: (anio) =>
    new ErrorApi(422, 'ANIO_SIN_PERIODOS', `El año ${anio} no está en el calendario de periodos.`),
  noEncontrado: () => new ErrorApi(404, 'NO_ENCONTRADO', 'El recurso solicitado no existe.'),
  tipoNoAdmitido: () => new ErrorApi(415, 'TIPO_DE_ARCHIVO_NO_ADMITIDO', 'El archivo debe ser un Excel (.xlsx).'),
  conErrores: (lectura) =>
    new ErrorApi(422, 'IMPORTACION_CON_ERRORES', 'El archivo tiene errores. Corríjalos y vuelva a revisarlo.', {
      errores: lectura.errores,
      filas: lectura.filas.filter((f) => f.errores.length > 0),
    }),
  enConflicto: () =>
    new ErrorApi(
      409,
      'POBLACION_EN_CONFLICTO',
      'Otra persona guardó esta población al mismo tiempo. Vuelva a intentarlo.',
    ),
};

const aFechaIso = (segundos) => (segundos == null ? null : new Date(Number(segundos) * 1000).toISOString());

function leerAnio(texto) {
  if (typeof texto !== 'string' || !/^\d+$/.test(texto)) throw entradaInvalida('anio debe ser un número entero.');
  return Number(texto);
}

async function verificarAnioEnCalendario(ejecutor, anio) {
  const [[mes]] = await ejecutor.query('SELECT 1 AS hay FROM periodo WHERE anio = ? LIMIT 1', [anio]);
  if (!mes) throw errores.anioSinPeriodos(anio);
}

async function listarGrupos(ejecutor) {
  const [filas] = await ejecutor.query(
    'SELECT id, codigo, descripcion FROM clasificacion_poblacion WHERE en_poblacion = TRUE ORDER BY id',
  );
  return filas;
}

// Los municipios activos del departamento sede de la DDRISS, sin el 9999: los mismos que atribuye el Excel 3.
async function buscarMunicipios(ejecutor, usuario, { id } = {}) {
  const deLaDdriss = filtroAlcance(usuario, { ddriss: 'd.id' });
  const condiciones = [
    'm.activo = TRUE',
    "m.codigo_ine <> '9999'",
    `EXISTS (SELECT 1 FROM ddriss d WHERE d.departamento_id = m.departamento_id AND ${deLaDdriss.condicion})`,
  ];
  const parametros = [...deLaDdriss.parametros];
  if (id !== undefined) {
    condiciones.push('m.id = ?');
    parametros.push(id);
  }
  const [filas] = await ejecutor.query(
    `SELECT m.id, m.codigo_ine, m.nombre FROM municipio m WHERE ${condiciones.join(' AND ')} ORDER BY m.nombre`,
    parametros,
  );
  return filas;
}

async function conPoblacion(ejecutor, municipios, anio) {
  const porMunicipio = new Map(
    municipios.map((m) => [m.id, { id: m.id, codigoIne: m.codigo_ine, nombre: m.nombre, poblacion: {} }]),
  );
  if (porMunicipio.size === 0) return [];
  const [filas] = await ejecutor.query(
    `SELECT po.municipio_id, cp.codigo, po.cantidad, po.fuente, UNIX_TIMESTAMP(po.actualizado_en) AS actualizado_en
       FROM poblacion_objetivo po
       JOIN clasificacion_poblacion cp ON cp.id = po.clasificacion_poblacion_id
      WHERE po.anio = ? AND po.municipio_id IN (?)`,
    [anio, [...porMunicipio.keys()]],
  );
  for (const fila of filas) {
    porMunicipio.get(fila.municipio_id).poblacion[fila.codigo] = {
      cantidad: fila.cantidad,
      fuente: fila.fuente,
      actualizadoEn: aFechaIso(fila.actualizado_en),
    };
  }
  return [...porMunicipio.values()];
}

export async function consultarPoblacion(usuario, query) {
  revisarParametros(query, ['anio']);
  const anio = leerAnio(query.anio);
  await verificarAnioEnCalendario(pool, anio);
  const grupos = (await listarGrupos(pool)).map(({ codigo, descripcion }) => ({ codigo, descripcion }));
  const municipios = await conPoblacion(pool, await buscarMunicipios(pool, usuario), anio);
  return { anio, grupos, municipios };
}

// Un texto en el JSON se rechaza aunque sean dígitos: la regla los acepta solo por el Input del frontend.
function leerCuerpo(cuerpo) {
  revisarCampos(cuerpo, ['fuente', 'grupos']);
  const { grupos } = cuerpo;
  if (grupos === null || typeof grupos !== 'object' || Array.isArray(grupos) || Object.keys(grupos).length === 0) {
    throw entradaInvalida('Debe registrar al menos un grupo.');
  }
  const cantidades = Object.entries(grupos).map(([codigo, valor]) => {
    if (typeof valor !== 'number' || validarCantidadPoblacion(valor).error) {
      throw entradaInvalida(MENSAJES.cantidadPoblacion);
    }
    return { codigo, cantidad: valor };
  });
  if (!Object.hasOwn(cuerpo, 'fuente')) return { cantidades, fuente: undefined };
  const fuente = validarFuentePoblacion(cuerpo.fuente);
  if (fuente.error) throw entradaInvalida(fuente.error);
  return { cantidades, fuente: fuente.valor };
}

// Crea o corrige la población de un año, en lote, para el PUT de un municipio y la importación del Excel (SPEC 82):
// los grupos que no vienen no cambian y nunca se borra una fila. `cantidadesPorMunicipio`: Map de municipio_id →
// [{ codigo, cantidad }]. `fuente` undefined conserva la de las filas existentes. Va dentro de la transacción.
export async function escribirPoblacion(conexion, datos) {
  const { anio, cantidadesPorMunicipio, fuente, grupoPorCodigo, usuario, contexto } = datos;
  const municipioIds = [...cantidadesPorMunicipio.keys()];
  const conteo = { creados: 0, actualizados: 0, sinCambios: 0 };
  if (municipioIds.length === 0) return conteo;

  // Primera consulta de la transacción: un guardado simultáneo espera y después ve las filas nuevas.
  const [existentes] = await conexion.query(
    `SELECT po.id, po.municipio_id, cp.codigo, po.cantidad, po.fuente
       FROM poblacion_objetivo po
       JOIN clasificacion_poblacion cp ON cp.id = po.clasificacion_poblacion_id
      WHERE po.anio = ? AND po.municipio_id IN (?)
      FOR UPDATE`,
    [anio, municipioIds],
  );
  const existentePorClave = new Map(existentes.map((fila) => [`${fila.municipio_id}|${fila.codigo}`, fila]));

  const nuevas = [];
  const cambiadas = [];
  for (const [municipioId, cantidades] of cantidadesPorMunicipio) {
    for (const { codigo, cantidad } of cantidades) {
      const existente = existentePorClave.get(`${municipioId}|${codigo}`);
      if (!existente) {
        nuevas.push({ municipioId, codigo, cantidad, fuente: fuente ?? null });
        continue;
      }
      const antes = { cantidad: existente.cantidad, fuente: existente.fuente };
      const despues = { cantidad, fuente: fuente === undefined ? existente.fuente : fuente };
      const cambios = diferencias(antes, despues);
      if (cambios) cambiadas.push({ municipioId, codigo, ...despues, id: existente.id, cambios });
      else conteo.sinCambios += 1;
    }
  }
  const aEscribir = [...nuevas, ...cambiadas];
  if (aEscribir.length === 0) return conteo;

  await conexion.query(
    `INSERT INTO poblacion_objetivo
       (municipio_id, anio, clasificacion_poblacion_id, cantidad, fuente, registrado_por)
     VALUES ? AS nueva
     ON DUPLICATE KEY UPDATE cantidad = nueva.cantidad, fuente = nueva.fuente, registrado_por = nueva.registrado_por`,
    [aEscribir.map((f) => [f.municipioId, anio, grupoPorCodigo.get(f.codigo).id, f.cantidad, f.fuente, usuario.id])],
  );

  const bitacora = cambiadas.map((f) => ({
    ...contexto,
    modulo: MODULOS.CONFIGURACION,
    accion: ACCIONES.ACTUALIZAR,
    entidad: 'poblacion_objetivo',
    entidadId: f.id,
    valoresAnteriores: f.cambios.anteriores,
    valoresNuevos: f.cambios.nuevos,
  }));
  if (nuevas.length > 0) {
    const [creadas] = await conexion.query(
      `SELECT po.id, po.municipio_id, cp.codigo
         FROM poblacion_objetivo po
         JOIN clasificacion_poblacion cp ON cp.id = po.clasificacion_poblacion_id
        WHERE po.anio = ? AND po.municipio_id IN (?)`,
      [anio, [...new Set(nuevas.map((f) => f.municipioId))]],
    );
    const idPorClave = new Map(creadas.map((fila) => [`${fila.municipio_id}|${fila.codigo}`, fila.id]));
    for (const f of nuevas) {
      const id = idPorClave.get(`${f.municipioId}|${f.codigo}`);
      bitacora.push({
        ...contexto,
        modulo: MODULOS.CONFIGURACION,
        accion: ACCIONES.CREAR,
        entidad: 'poblacion_objetivo',
        entidadId: id,
        valoresNuevos: { id, municipioId: f.municipioId, anio, grupo: f.codigo, cantidad: f.cantidad, fuente: f.fuente },
      });
    }
  }
  await registrarBitacoras(conexion, bitacora);
  return { ...conteo, creados: nuevas.length, actualizados: cambiadas.length };
}

// Crea o corrige grupo por grupo; los grupos que no vienen no cambian y nunca se borra una fila.
export async function guardarPoblacion(municipioIdTexto, anioTexto, cuerpo, usuario, contexto) {
  if (!/^\d+$/.test(municipioIdTexto)) throw entradaInvalida('municipioId debe ser un número entero.');
  const anio = leerAnio(anioTexto);
  const { cantidades, fuente } = leerCuerpo(cuerpo);

  const [municipio] = await buscarMunicipios(pool, usuario, { id: Number(municipioIdTexto) });
  if (!municipio) throw errores.noEncontrado();
  await verificarAnioEnCalendario(pool, anio);
  const grupoPorCodigo = new Map((await listarGrupos(pool)).map((g) => [g.codigo, g]));
  const desconocido = cantidades.find(({ codigo }) => !grupoPorCodigo.has(codigo));
  if (desconocido) throw entradaInvalida(`El grupo ${desconocido.codigo} no existe.`);

  try {
    return await enTransaccion(async (conexion) => {
      await escribirPoblacion(conexion, {
        anio,
        cantidadesPorMunicipio: new Map([[municipio.id, cantidades]]),
        fuente,
        grupoPorCodigo,
        usuario,
        contexto,
      });
      const [guardado] = await conPoblacion(conexion, [municipio], anio);
      return guardado;
    });
  } catch (err) {
    // El FOR UPDATE sobre grupos que todavía no existen bloquea el hueco del índice en los dos guardados, así que el
    // choque puede llegar como deadlock en lugar de llave duplicada.
    if (err.code === 'ER_DUP_ENTRY' || err.code === 'ER_LOCK_DEADLOCK') throw errores.enConflicto();
    throw err;
  }
}

// SPEC 82 (HU-14): importar el Excel de población. `asignaciones` es un JSON { "fila": municipioId } para las filas
// cuyo nombre no se reconoció.
function leerAsignaciones(texto) {
  if (texto === undefined) return new Map();
  let valor;
  try {
    valor = JSON.parse(texto);
  } catch {
    throw entradaInvalida('asignaciones debe ser un objeto JSON.');
  }
  if (valor === null || typeof valor !== 'object' || Array.isArray(valor)) {
    throw entradaInvalida('asignaciones debe ser un objeto JSON.');
  }
  return new Map(
    Object.entries(valor).map(([fila, municipioId]) => {
      if (!/^\d+$/.test(fila) || !Number.isInteger(municipioId) || municipioId <= 0) {
        throw entradaInvalida('asignaciones debe asignar a cada número de fila el id de un municipio.');
      }
      return [Number(fila), municipioId];
    }),
  );
}

async function leerImportacion(query, contenido, usuario, permitidos) {
  revisarParametros(query, permitidos);
  const anio = leerAnio(query.anio);
  const asignaciones = leerAsignaciones(query.asignaciones);
  let fuente;
  if (query.fuente !== undefined) {
    const leida = validarFuentePoblacion(query.fuente);
    if (leida.error) throw entradaInvalida(leida.error);
    fuente = leida.valor;
  }
  if (!Buffer.isBuffer(contenido)) throw errores.tipoNoAdmitido();
  await verificarAnioEnCalendario(pool, anio);
  const [municipios, grupos] = await Promise.all([buscarMunicipios(pool, usuario), listarGrupos(pool)]);
  const lectura = await leerExcelPoblacion(contenido, { anio, municipios, grupos, asignaciones });
  return { anio, fuente, lectura, grupos };
}

export async function revisarImportacion(query, contenido, usuario) {
  const { anio, lectura } = await leerImportacion(query, contenido, usuario, ['anio', 'asignaciones']);
  const conMunicipio = lectura.filas.filter((f) => f.municipio);
  let registradas = [];
  if (conMunicipio.length > 0) {
    [registradas] = await pool.query(
      `SELECT po.municipio_id, cp.codigo, po.cantidad
         FROM poblacion_objetivo po
         JOIN clasificacion_poblacion cp ON cp.id = po.clasificacion_poblacion_id
        WHERE po.anio = ? AND po.municipio_id IN (?)`,
      [anio, conMunicipio.map((f) => f.municipio.id)],
    );
  }
  const anteriorPorClave = new Map(registradas.map((r) => [`${r.municipio_id}|${r.codigo}`, r.cantidad]));

  const resumen = { nuevos: 0, cambian: 0, iguales: 0 };
  for (const fila of lectura.filas) {
    for (const [codigo, grupo] of Object.entries(fila.grupos)) {
      grupo.anterior = fila.municipio ? (anteriorPorClave.get(`${fila.municipio.id}|${codigo}`) ?? null) : null;
      if (!fila.municipio || grupo.cantidad === null) continue;
      if (grupo.anterior === null) resumen.nuevos += 1;
      else if (grupo.anterior !== grupo.cantidad) resumen.cambian += 1;
      else resumen.iguales += 1;
    }
  }
  return { anio, ...lectura, resumen };
}

export async function importarPoblacion(query, contenido, usuario, contexto) {
  const permitidos = ['anio', 'asignaciones', 'fuente'];
  const { anio, fuente, lectura, grupos } = await leerImportacion(query, contenido, usuario, permitidos);
  if (tieneErrores(lectura)) throw errores.conErrores(lectura);

  const cantidadesPorMunicipio = new Map(
    lectura.filas.map((f) => [
      f.municipio.id,
      Object.entries(f.grupos).map(([codigo, { cantidad }]) => ({ codigo, cantidad })),
    ]),
  );
  try {
    const conteo = await enTransaccion((conexion) => escribirPoblacion(conexion, {
      anio,
      cantidadesPorMunicipio,
      fuente,
      grupoPorCodigo: new Map(grupos.map((g) => [g.codigo, g])),
      usuario,
      contexto,
    }));
    return { anio, ...conteo };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || err.code === 'ER_LOCK_DEADLOCK') throw errores.enConflicto();
    throw err;
  }
}
