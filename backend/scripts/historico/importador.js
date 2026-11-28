import { createHash } from 'node:crypto';
import pool, { enTransaccion } from '../../src/config/mysql.js';
import { obtenerDb } from '../../src/config/mongodb.js';
import { claveCombinacion } from '../../src/modulos/produccion/celdas.service.js';
import { ACCIONES, MODULOS, registrarBitacora } from '../../src/modulos/auditoria/auditoria.service.js';

export const FORMATO = 'SIRCOVA_HISTORICO_1';
export const TIPOS = ['PROPIA', 'TOTAL', 'ATRIBUIDA'];
const MUNICIPIO_NO_ESPECIFICADO = '9999';
const CANTIDAD_MAXIMA = 9_999_999;
const CAMPOS_ORIGEN = ['excel1', 'excel2', 'excel3', 'correspondencia'];

const esObjeto = (valor) => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
const esEntero = (valor, min, max) => Number.isInteger(valor) && valor >= min && valor <= max;

// Año y mes de hoy en Guatemala, para no aceptar meses futuros.
function mesActual(hoy) {
  const [anio, mes] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala', year: 'numeric', month: '2-digit' })
    .format(hoy)
    .split('-')
    .map(Number);
  return { anio, mes };
}

function totalesVacios() {
  return Object.fromEntries(TIPOS.map((tipo) => [tipo, { filas: 0, dosis: 0 }]));
}

async function leerCatalogos(conexion, ddrissCodigo) {
  const [[ddriss]] = await conexion.query('SELECT id, codigo, departamento_id, activo FROM ddriss WHERE codigo = ?', [ddrissCodigo]);
  if (!ddriss) return { ddriss: null };
  const [[municipios], [vacunas], [dosis]] = await Promise.all([
    conexion.query('SELECT id, codigo_ine, departamento_id FROM municipio'),
    conexion.query('SELECT id, codigo FROM vacuna'),
    conexion.query('SELECT id, vacuna_id, codigo FROM dosis'),
  ]);
  const db = await obtenerDb();
  const dimensiones = await db
    .collection('catalogo_dimensiones')
    .find({}, { projection: { _id: 0, codigo: 1, 'valores.codigo': 1 } })
    .toArray();
  return {
    ddriss,
    municipios: new Map(municipios.map((m) => [m.codigo_ine, m])),
    vacunas: new Map(vacunas.map((v) => [v.codigo, v])),
    dosis: new Map(dosis.map((d) => [`${d.vacuna_id}|${d.codigo}`, d])),
    dimensiones: new Map(dimensiones.map((d) => [d.codigo, new Set((d.valores ?? []).map((v) => v.codigo))])),
  };
}

// Meses del año con algún reporte de un establecimiento de la DDRISS, en cualquier estado.
export async function mesesConReportes(conexion, ddrissId, anio, meses) {
  if (meses.length === 0) return [];
  const [filas] = await conexion.query(
    `SELECT p.mes, COUNT(*) AS reportes
       FROM reporte_produccion r
       JOIN establecimiento e ON e.id = r.establecimiento_id
       JOIN periodo p ON p.id = r.periodo_id
      WHERE e.ddriss_id = ? AND p.anio = ? AND p.mes IN (?)
      GROUP BY p.mes
      ORDER BY p.mes`,
    [ddrissId, anio, meses],
  );
  return filas.map((f) => ({ mes: f.mes, reportes: Number(f.reportes) }));
}

// Totales por mes y tipo del histórico que ya está guardado, para avisar qué se reemplaza.
export async function totalesGuardados(conexion, ddrissId, anio, meses) {
  if (meses.length === 0) return new Map();
  const [filas] = await conexion.query(
    `SELECT mes, tipo, COUNT(*) AS filas, SUM(cantidad) AS dosis
       FROM produccion_historica
      WHERE ddriss_id = ? AND anio = ? AND mes IN (?)
      GROUP BY mes, tipo`,
    [ddrissId, anio, meses],
  );
  const porMes = new Map();
  for (const f of filas) {
    const totales = porMes.get(f.mes) ?? totalesVacios();
    totales[f.tipo] = { filas: Number(f.filas), dosis: Number(f.dosis) };
    porMes.set(f.mes, totales);
  }
  return porMes;
}

function revisarEncabezado(datos, errores, hoy) {
  const general = (motivo) => errores.push({ mes: null, fila: null, motivo });
  if (!esObjeto(datos)) {
    general('El archivo no es un objeto JSON.');
    return false;
  }
  if (datos.formato !== FORMATO) general(`El formato debe ser «${FORMATO}» y es «${datos.formato}».`);
  if (typeof datos.ddriss !== 'string' || !datos.ddriss) general('Falta el código de la DDRISS (ddriss).');
  const { anio: anioActual, mes: mesHoy } = mesActual(hoy);
  if (!esEntero(datos.anio, 2000, anioActual)) general(`El año debe ser un entero de 2000 a ${anioActual} y es «${datos.anio}».`);
  if (!esObjeto(datos.origen) || CAMPOS_ORIGEN.some((campo) => typeof datos.origen[campo] !== 'string' || !datos.origen[campo])) {
    general(`El origen debe traer ${CAMPOS_ORIGEN.join(', ')} como texto.`);
  }
  if (!Array.isArray(datos.meses) || datos.meses.length === 0) {
    general('El archivo no trae meses.');
    return false;
  }
  const vistos = new Set();
  datos.meses.forEach((bloque, i) => {
    const mes = bloque?.mes;
    if (!esEntero(mes, 1, 12)) general(`El mes ${i + 1} del archivo debe ser un entero de 1 a 12 y es «${mes}».`);
    else if (vistos.has(mes)) general(`El mes ${mes} está repetido.`);
    else if (datos.anio === anioActual && mes > mesHoy) general(`El mes ${mes} de ${datos.anio} es posterior al mes actual.`);
    if (esEntero(mes, 1, 12)) vistos.add(mes);
    if (!Array.isArray(bloque?.filas)) general(`El mes ${mes ?? i + 1} no trae la lista de filas.`);
  });
  return true;
}

function revisarFila(fila, mes, numero, catalogos, errores) {
  const error = (motivo) => errores.push({ mes, fila: numero, motivo });
  if (!esObjeto(fila)) return error('La fila no es un objeto.');
  const antes = errores.length;

  if (!TIPOS.includes(fila.tipo)) error(`El tipo debe ser ${TIPOS.join(', ')} y es «${fila.tipo}».`);
  const municipio = catalogos.municipios.get(fila.municipio);
  if (fila.municipio === MUNICIPIO_NO_ESPECIFICADO) {
    if (fila.tipo === 'ATRIBUIDA') error('El municipio 9999 (Migrantes) solo va en PROPIA o TOTAL.');
  } else if (!municipio) {
    error(`El municipio «${fila.municipio}» no existe.`);
  } else if (municipio.departamento_id !== catalogos.ddriss.departamento_id) {
    error(`El municipio ${fila.municipio} no es del departamento de la DDRISS.`);
  }
  const vacuna = catalogos.vacunas.get(fila.vacuna);
  const dosis = vacuna && catalogos.dosis.get(`${vacuna.id}|${fila.dosis}`);
  if (!vacuna) error(`La vacuna «${fila.vacuna}» no existe.`);
  else if (!dosis) error(`La dosis «${fila.dosis}» no es de la vacuna ${fila.vacuna}.`);
  if (!esObjeto(fila.dimensiones)) {
    error('Las dimensiones deben ser un objeto (vacío si no hay).');
  } else {
    for (const [dimension, valor] of Object.entries(fila.dimensiones)) {
      const valores = catalogos.dimensiones.get(dimension);
      if (!valores) error(`La dimensión «${dimension}» no existe.`);
      else if (!valores.has(valor)) error(`El valor «${valor}» no existe en la dimensión ${dimension}.`);
    }
  }
  if (!esEntero(fila.cantidad, 0, CANTIDAD_MAXIMA)) {
    error(`La cantidad debe ser un entero de 0 a ${CANTIDAD_MAXIMA} y es «${JSON.stringify(fila.cantidad)}».`);
  }
  if (errores.length > antes) return null;

  return {
    mes,
    municipioId: (municipio ?? catalogos.municipios.get(MUNICIPIO_NO_ESPECIFICADO)).id,
    tipo: fila.tipo,
    vacunaId: vacuna.id,
    dosisId: dosis.id,
    claveCombinacion: claveCombinacion(fila.dimensiones),
    cantidad: fila.cantidad,
  };
}

// Revisa todo el archivo sin escribir nada. Devuelve el resumen por mes y tipo, los errores y las filas listas
// para guardar (las de cantidad mayor que 0). Con un solo error, no se debe escribir nada.
export async function revisarArchivo(datos, { conexion = pool, hoy = new Date() } = {}) {
  const errores = [];
  const resumen = { ddriss: null, anio: null, meses: [], errores, filas: [] };
  if (!revisarEncabezado(datos, errores, hoy) || typeof datos.ddriss !== 'string') return resumen;

  const catalogos = await leerCatalogos(conexion, datos.ddriss);
  if (!catalogos.ddriss) {
    errores.push({ mes: null, fila: null, motivo: `La DDRISS «${datos.ddriss}» no existe.` });
    return resumen;
  }
  if (!catalogos.ddriss.activo) errores.push({ mes: null, fila: null, motivo: `La DDRISS ${datos.ddriss} está inactiva.` });
  if (!catalogos.municipios.has(MUNICIPIO_NO_ESPECIFICADO)) {
    errores.push({ mes: null, fila: null, motivo: 'Falta el municipio 9999 en el catálogo.' });
    return resumen;
  }
  resumen.ddriss = { id: catalogos.ddriss.id, codigo: catalogos.ddriss.codigo };
  resumen.anio = datos.anio;

  const claves = new Set();
  for (const bloque of datos.meses) {
    if (!esEntero(bloque?.mes, 1, 12) || !Array.isArray(bloque.filas)) continue;
    const totales = totalesVacios();
    bloque.filas.forEach((fila, i) => {
      const lista = revisarFila(fila, bloque.mes, i + 1, catalogos, errores);
      if (!lista) return;
      const clave = [lista.mes, lista.municipioId, lista.tipo, lista.vacunaId, lista.dosisId, lista.claveCombinacion].join('|');
      if (claves.has(clave)) {
        errores.push({ mes: bloque.mes, fila: i + 1, motivo: 'La fila repite el mes, municipio, tipo, vacuna, dosis y dimensiones de otra.' });
        return;
      }
      claves.add(clave);
      if (lista.cantidad === 0) return;
      totales[lista.tipo].filas += 1;
      totales[lista.tipo].dosis += lista.cantidad;
      resumen.filas.push(lista);
    });
    resumen.meses.push({ mes: bloque.mes, totales, reemplaza: null });
  }
  resumen.meses.sort((a, b) => a.mes - b.mes);

  const meses = resumen.meses.map((m) => m.mes);
  const [choques, guardados] = await Promise.all([
    mesesConReportes(conexion, catalogos.ddriss.id, datos.anio, meses),
    totalesGuardados(conexion, catalogos.ddriss.id, datos.anio, meses),
  ]);
  for (const { mes, reportes } of choques) {
    errores.push({ mes, fila: null, motivo: `El mes ya tiene ${reportes} reporte(s) de la DDRISS: no se importa para no contar dos veces.` });
  }
  for (const m of resumen.meses) m.reemplaza = guardados.get(m.mes) ?? null;
  return resumen;
}

const TAMANO_LOTE = 1000;

export const huellaDe = (texto) => createHash('sha256').update(texto).digest('hex');

class ErrorDeRevision extends Error {
  constructor(resumen) {
    super('El archivo tiene errores.');
    this.resumen = resumen;
  }
}

const totalesPorMes = (meses, campo) => Object.fromEntries(meses.filter((m) => m[campo]).map((m) => [m.mes, m[campo]]));

// Revisa de nuevo y guarda en una sola transacción. Con un error no escribe nada y devuelve el resumen con
// importacionId null. `trasLote` solo lo usan las pruebas, para hacer fallar la carga a mitad de camino.
export async function importarArchivo(datos, { archivo, huella, autor, hoy = new Date(), tamanoLote = TAMANO_LOTE, trasLote } = {}) {
  try {
    return await enTransaccion(async (conexion) => {
      // Primera consulta de la transacción: con REPEATABLE READ, lo que se lee después ya ve las cargas anteriores.
      await conexion.query('SELECT id FROM ddriss WHERE codigo = ? FOR UPDATE', [datos?.ddriss ?? null]);
      const resumen = await revisarArchivo(datos, { conexion, hoy });
      if (resumen.errores.length > 0) throw new ErrorDeRevision(resumen);

      const { id: ddrissId, codigo } = resumen.ddriss;
      const meses = resumen.meses.map((m) => m.mes);
      const totales = totalesPorMes(resumen.meses, 'totales');
      const [{ insertId: importacionId }] = await conexion.query(
        `INSERT INTO importacion_historica (ddriss_id, anio, meses, archivo, huella, origen, totales, ejecutada_por)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [ddrissId, resumen.anio, JSON.stringify(meses), archivo, huella, JSON.stringify(datos.origen), JSON.stringify(totales), autor],
      );

      for (const mes of meses) {
        await conexion.query('DELETE FROM produccion_historica WHERE ddriss_id = ? AND anio = ? AND mes = ?', [ddrissId, resumen.anio, mes]);
        const filas = resumen.filas
          .filter((f) => f.mes === mes)
          .map((f) => [importacionId, ddrissId, resumen.anio, mes, f.municipioId, f.tipo, f.vacunaId, f.dosisId, f.claveCombinacion, f.cantidad]);
        for (let i = 0; i < filas.length; i += tamanoLote) {
          await conexion.query(
            `INSERT INTO produccion_historica
               (importacion_id, ddriss_id, anio, mes, municipio_id, tipo, vacuna_id, dosis_id, clave_combinacion, cantidad)
             VALUES ?`,
            [filas.slice(i, i + tamanoLote)],
          );
          await trasLote?.();
        }
      }

      const anteriores = totalesPorMes(resumen.meses, 'reemplaza');
      await registrarBitacora(conexion, {
        usuarioId: null,
        modulo: MODULOS.SISTEMA,
        accion: ACCIONES.IMPORTAR_HISTORICO,
        entidad: 'importacion_historica',
        entidadId: importacionId,
        valoresAnteriores: Object.keys(anteriores).length > 0 ? { totales: anteriores } : null,
        valoresNuevos: { ddriss: codigo, anio: resumen.anio, meses, archivo, huella, autor, totales },
      });
      return { ...resumen, importacionId };
    });
  } catch (err) {
    if (err instanceof ErrorDeRevision) return { ...err.resumen, importacionId: null };
    throw err;
  }
}
