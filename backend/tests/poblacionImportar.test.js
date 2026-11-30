import ExcelJS from 'exceljs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import pool from '../src/config/mysql.js';
import { tokenDePrueba } from './sesionDePrueba.js';
import { leerExcelPoblacion, tieneErrores } from '../src/modulos/catalogos/poblacionExcel.js';

// SPEC 82 (HU-14): importar la población desde el Excel anual de Estadística. Los libros se arman aquí, en memoria,
// con la forma del Excel real (título en la fila 3, encabezados en la 6, municipios de la 7 a la 36 y la fila TOTAL).

const ENCABEZADOS = ['No.', 'MUNICIPIO', '<1 año', '1 a 4', '5 a 9', '10 a 14 ', '15 a 19', '20 a 24', '25 a 39',
  '40 a 49', '50 a 59', '60 a Más', 'TOTAL', 'Embarazos Esperados', 'Mujeres de 15-49 años', 'Mujeres de 10-54 años',
  'Total Mujeres', 'Total Hombres'];
// Los nombres como vienen en el Excel de 2026, en su orden.
const NOMBRES = ['SAN MARCOS', 'SAN CRISTOBAL CUCHO', 'SAN PEDRO SACATEPEQUEZ', 'SAN ANTONIO SACATEPEQUEZ', 'TEJUTLA',
  'TACANA', 'IXCHIGUAN', 'COMITANCILLO', 'SAN RAFAEL P.C.', 'ESQUIPULAS PALO GORDO', 'SAN PABLO', 'MALACATAN',
  'CATARINA', 'EL TUMBADOR', 'NUEVO PROGRESO', 'TECUN UMAN', 'PAJAPITA', 'OCOS', 'LA REFORMA', 'SAN LORENZO',
  'RIO BLANCO', 'CONCEPCION TUTUAPA', 'SAN JOSE OJETENAM', 'SIBINAL', 'SAN MIGUEL IXTAHUACAN', 'TAJUMULCO',
  'SIPACAPA', 'EL QUETZAL', 'SAN JOSE EL RODEO', 'LA BLANCA'];
const PRIMERA_FILA = 7;
// Los grupos que el Excel no trae y se registran a mano.
const A_MANO = ['NACIDOS_VIVOS', '1_A_MENOR_2', '4_ANIOS', '1_A_5', 'EMBARAZADAS'];

// Las 10 edades de una fila; TOTAL es su suma con fórmula, como en el Excel real.
const edades = (i) => [100, 400, 500, 500, 480, 470, 1000, 400, 300, 450].map((n) => n + i);

function filaDe(i, nombre) {
  const e = edades(i);
  const total = e.reduce((a, b) => a + b, 0);
  const n = PRIMERA_FILA + i;
  const suma = { formula: `SUM(C${n}:L${n})`, result: total };
  const embarazos = { formula: `+M${n}*3.5%`, result: total * 0.035 };
  return [i + 1, nombre, ...e, suma, embarazos,
    1200 + i, 1500 + i, Math.floor(total / 2), total - Math.floor(total / 2)];
}

async function libro({
  titulo = 'POBLACION 2026 POR GRUPOS DE EDAD', encabezados = ENCABEZADOS, nombres = NOMBRES, cambiar,
} = {}) {
  const wb = new ExcelJS.Workbook();
  const hoja = wb.addWorksheet('Poblacion 2026');
  hoja.getCell('A3').value = titulo;
  hoja.getCell('A4').value = 'DIRECCION DEPARTAMENTAL DE REDES INTEGRADAS DE SERVICIOS DE SALUD SAN MARCOS';
  hoja.getRow(6).values = encabezados;
  nombres.forEach((nombre, i) => { hoja.getRow(PRIMERA_FILA + i).values = filaDe(i, nombre); });
  hoja.getRow(PRIMERA_FILA + nombres.length).values = [null, 'TOTAL', 1, 2, 3];
  hoja.getCell(`B${PRIMERA_FILA + nombres.length + 2}`).value = 'OMS/de -enero 2026';
  cambiar?.(hoja);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

let municipios;
let grupos;
const leer = async (contenido, opciones = {}) =>
  leerExcelPoblacion(contenido, { anio: 2026, municipios, grupos, ...opciones });
const mensajes = (lista) => lista.map((e) => e.mensaje);
const erroresDeFilas = (lectura) => lectura.filas.flatMap((f) => f.errores);

beforeAll(async () => {
  [municipios] = await pool.query(
    `SELECT m.id, m.codigo_ine, m.nombre FROM municipio m
      WHERE m.activo = TRUE AND m.codigo_ine <> '9999'
        AND m.departamento_id = (SELECT departamento_id FROM ddriss WHERE codigo = 'DDRISS_SM')
      ORDER BY m.nombre`,
  );
  [grupos] = await pool.query(
    'SELECT id, codigo, descripcion FROM clasificacion_poblacion WHERE en_poblacion = TRUE ORDER BY id',
  );
});

describe('lectura del Excel de población (SPEC 82)', () => {
  it('un archivo correcto da 30 filas con 15 grupos, sin Embarazos y con los nombres alternativos', async () => {
    const lectura = await leer(await libro());

    expect(tieneErrores(lectura)).toBe(false);
    expect(lectura.errores).toEqual([]);
    expect(lectura.avisos).toEqual([]);
    expect(lectura.anioDelArchivo).toBe(2026);
    expect(lectura.columnasIgnoradas).toEqual(['Embarazos Esperados']);
    expect(lectura.grupos).toHaveLength(15);
    expect(lectura.grupos.map((g) => g.codigo)).toEqual(
      grupos.map((g) => g.codigo).filter((c) => !A_MANO.includes(c)),
    );
    expect(lectura.filas).toHaveLength(30);
    expect(lectura.municipiosSinFila).toEqual([]);
    expect(new Set(lectura.filas.map((f) => f.municipio.id)).size).toBe(30);

    const porNombre = new Map(lectura.filas.map((f) => [f.nombreEnArchivo, f]));
    expect(porNombre.get('TECUN UMAN').municipio.codigoIne).toBe('1217');
    expect(porNombre.get('SAN JOSE EL RODEO').municipio.codigoIne).toBe('1214');
    expect(porNombre.get('SAN RAFAEL P.C.').municipio.codigoIne).toBe('1211');
    expect(porNombre.get('TACANA').municipio.nombre).toBe('Tacaná');

    const primera = lectura.filas[0];
    expect(primera).toMatchObject({
      fila: 7, nombreEnArchivo: 'SAN MARCOS', sinReconocer: false, asignado: false, errores: [],
    });
    expect(Object.keys(primera.grupos)).toHaveLength(15);
    expect(primera.grupos.MENOR_1).toEqual({ cantidad: 100 });
    expect(primera.grupos['10_14']).toEqual({ cantidad: 500 });
    expect(primera.grupos.MEF_15_49).toEqual({ cantidad: 1200 });
  });

  it('una celda con fórmula usa su resultado', async () => {
    const lectura = await leer(await libro());
    expect(lectura.filas[1].grupos.TOTAL).toEqual({ cantidad: edades(1).reduce((a, b) => a + b, 0) });
  });

  it.each([
    ['un encabezado desconocido', (e) => [...e, 'Columna nueva'], /«Columna nueva» no se reconoce/],
    ['un encabezado repetido', (e) => [...e, '1 a 4'], /«1 a 4» está repetido/],
    ['un encabezado que falta', (e) => e.filter((x) => x !== 'Total Hombres'), /Falta la columna «total hombres»/],
  ])('%s da un error general', async (_, cambiar, mensaje) => {
    const lectura = await leer(await libro({ encabezados: cambiar(ENCABEZADOS) }));
    expect(mensajes(lectura.errores)).toEqual(expect.arrayContaining([expect.stringMatching(mensaje)]));
    expect(tieneErrores(lectura)).toBe(true);
  });

  it('sin la fila de encabezados con «MUNICIPIO» da un error general y ninguna fila', async () => {
    const lectura = await leer(await libro({ encabezados: ENCABEZADOS.map((e) => (e === 'MUNICIPIO' ? 'LUGAR' : e)) }));
    expect(mensajes(lectura.errores)).toEqual([expect.stringMatching(/fila de encabezados/)]);
    expect(lectura.filas).toEqual([]);
  });

  it('un municipio que no se reconoce deja la fila sin municipio y su municipio sale como faltante', async () => {
    const lectura = await leer(await libro({ nombres: NOMBRES.map((n) => (n === 'SAN MARCOS' ? 'SN MARCOS' : n)) }));

    expect(lectura.filas[0]).toMatchObject({
      fila: 7, nombreEnArchivo: 'SN MARCOS', municipio: null, sinReconocer: true,
    });
    expect(lectura.filas[0].errores).toEqual([
      { fila: 7, columna: 'B', mensaje: 'No se reconoce el municipio «SN MARCOS»: elíjalo.' },
    ]);
    expect(lectura.municipiosSinFila.map((m) => m.codigoIne)).toEqual(['1201']);
    expect(mensajes(lectura.errores)).toEqual(['Falta el municipio San Marcos.']);
  });

  it('un municipio repetido da su error en la segunda fila', async () => {
    const lectura = await leer(await libro({ nombres: NOMBRES.map((n) => (n === 'LA BLANCA' ? 'San Marcos' : n)) }));
    expect(erroresDeFilas(lectura)).toEqual([
      { fila: 36, columna: 'B', mensaje: 'El municipio San Marcos ya viene en la fila 7.' },
    ]);
    expect(mensajes(lectura.errores)).toEqual(['Falta el municipio La Blanca.']);
  });

  it('un municipio que falta da un error general', async () => {
    const lectura = await leer(await libro({ nombres: NOMBRES.filter((n) => n !== 'SIPACAPA') }));
    expect(lectura.filas).toHaveLength(29);
    expect(mensajes(lectura.errores)).toEqual(['Falta el municipio Sipacapa.']);
  });

  it.each([
    ['vacía', null, 'está vacía'],
    ['con texto', 'mil', 'no es un número'],
    ['con decimales', 12.5, 'debe ser un número entero entre 0 y 9,999,999'],
    ['negativa', -3, 'debe ser un número entero entre 0 y 9,999,999'],
  ])('una celda %s da error con la fila y la columna', async (_, valor, motivo) => {
    const lectura = await leer(await libro({ cambiar: (hoja) => { hoja.getCell('O9').value = valor; } }));
    expect(erroresDeFilas(lectura)).toEqual([
      { fila: 9, columna: 'O', mensaje: `La cantidad de «Mujeres de 15-49 años» ${motivo}.` },
    ]);
  });

  it('un TOTAL que no cuadra con la suma de los grupos de edad da error con las dos cifras', async () => {
    const lectura = await leer(await libro({ cambiar: (hoja) => { hoja.getCell('M8').value = 5000; } }));
    const suma = edades(1).reduce((a, b) => a + b, 0).toLocaleString('en-US');
    expect(erroresDeFilas(lectura)).toEqual([
      { fila: 8, columna: 'M', mensaje: `El TOTAL (5,000) no es la suma de los grupos de edad (${suma}).` },
    ]);
  });

  it('un título con otro año, o sin año, da un aviso y no un error', async () => {
    const otro = await leer(await libro({ titulo: 'POBLACION 2025 POR GRUPOS DE EDAD' }));
    expect(otro.avisos).toEqual(['El título del archivo dice 2025 y se importa a 2026.']);
    expect(otro.anioDelArchivo).toBe(2025);
    expect(tieneErrores(otro)).toBe(false);

    const sinAnio = await leer(await libro({ titulo: 'POBLACION POR GRUPOS DE EDAD' }));
    expect(sinAnio.avisos).toEqual(['El título del archivo no dice el año; se importa a 2026.']);
  });

  it('un cuerpo que no es .xlsx da ARCHIVO_INVALIDO', async () => {
    await expect(leer(Buffer.from('no soy un excel')))
      .rejects.toMatchObject({ status: 422, codigo: 'ARCHIVO_INVALIDO' });
  });
});

// Rutas (paso 5). Usan 2010, que ya tiene un mes en el calendario (la prueba manual del SPEC 39) y no tiene población:
// borran la población de 2010 al inicio y al final, sin tocar sus periodos. 2019 no tiene meses.
const ANIO = 2010;
const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

describe('importación de la población por la API (SPEC 82)', () => {
  let token;
  let usuarioId;
  let idPorIne;

  const limpiarAnio = () => pool.query('DELETE FROM poblacion_objetivo WHERE anio = ?', [ANIO]);
  const ruta = (final, parametros) =>
    `/api/v1/poblaciones-objetivo/importaciones${final}?${new URLSearchParams(parametros)}`;
  const enviar = (final, contenido, parametros = { anio: ANIO }, { credencial = token, tipo = TIPO_XLSX } = {}) =>
    request(app)
      .post(ruta(final, parametros))
      .set('Authorization', `Bearer ${credencial}`)
      .set('Content-Type', tipo)
      .send(contenido);
  const revisar = (contenido, parametros, opciones) => enviar('/vista-previa', contenido, parametros, opciones);
  const importar = (contenido, parametros, opciones) => enviar('', contenido, parametros, opciones);

  async function filasDelAnio() {
    const [filas] = await pool.query(
      `SELECT m.codigo_ine, cp.codigo, po.cantidad, po.fuente
         FROM poblacion_objetivo po
         JOIN municipio m ON m.id = po.municipio_id
         JOIN clasificacion_poblacion cp ON cp.id = po.clasificacion_poblacion_id
        WHERE po.anio = ?`,
      [ANIO],
    );
    return new Map(filas.map((f) => [`${f.codigo_ine}|${f.codigo}`, { cantidad: f.cantidad, fuente: f.fuente }]));
  }
  const ultimaBitacora = async () => (await pool.query('SELECT COALESCE(MAX(id), 0) AS id FROM bitacora'))[0][0].id;
  async function bitacoraDesde(id) {
    const [filas] = await pool.query(
      `SELECT accion, valores_anteriores, valores_nuevos FROM bitacora
        WHERE id > ? AND entidad = 'poblacion_objetivo' AND usuario_id = ? ORDER BY id`,
      [id, usuarioId],
    );
    const json = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
    return filas.map((f) => ({
      accion: f.accion, anteriores: json(f.valores_anteriores), nuevos: json(f.valores_nuevos),
    }));
  }

  beforeAll(async () => {
    await limpiarAnio();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ nombreUsuario: process.env.PRUEBA_USUARIO, contrasena: process.env.PRUEBA_CONTRASENA });
    if (res.status !== 200) throw new Error(`No se pudo iniciar sesión con el usuario de prueba (${res.status})`);
    token = res.body.token;
    usuarioId = jwt.decode(token).sub;
    idPorIne = new Map(municipios.map((m) => [m.codigo_ine, m.id]));
  });
  afterAll(limpiarAnio);

  it('la vista previa trae las filas, las cantidades anteriores y el resumen, y no escribe nada', async () => {
    const aMano = await request(app)
      .put(`/api/v1/poblaciones-objetivo/${idPorIne.get('1201')}/${ANIO}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ fuente: 'a mano', grupos: { NACIDOS_VIVOS: 50, MENOR_1: 999 } });
    expect(aMano.status).toBe(200);
    const antes = await ultimaBitacora();

    const res = await revisar(await libro({ titulo: 'POBLACION 2010 POR GRUPOS DE EDAD' }));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ anio: ANIO, anioDelArchivo: ANIO, errores: [], avisos: [], municipiosSinFila: [] });
    expect(res.body.filas).toHaveLength(30);
    const sanMarcos = res.body.filas[0];
    expect(sanMarcos.municipio.codigoIne).toBe('1201');
    expect(sanMarcos.grupos.MENOR_1).toEqual({ cantidad: 100, anterior: 999 });
    expect(sanMarcos.grupos['1_A_4']).toEqual({ cantidad: 400, anterior: null });
    expect(sanMarcos.grupos.NACIDOS_VIVOS).toBeUndefined();
    expect(res.body.resumen).toEqual({ nuevos: 449, cambian: 1, iguales: 0 });

    expect((await filasDelAnio()).size).toBe(2);
    expect(await ultimaBitacora()).toBe(antes);
  });

  it('importa todo, sin tocar los grupos que el Excel no trae, con un CREAR o ACTUALIZAR por grupo', async () => {
    const antes = await ultimaBitacora();
    const res = await importar(await libro(), { anio: ANIO, fuente: 'Excel de prueba' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ anio: ANIO, creados: 449, actualizados: 1, sinCambios: 0 });
    const filas = await filasDelAnio();
    expect(filas.size).toBe(451);
    expect(filas.get('1201|NACIDOS_VIVOS')).toEqual({ cantidad: 50, fuente: 'a mano' });
    expect(filas.get('1201|MENOR_1')).toEqual({ cantidad: 100, fuente: 'Excel de prueba' });
    expect(filas.get('1217|TOTAL').cantidad).toBe(edades(15).reduce((a, b) => a + b, 0));

    const bitacora = await bitacoraDesde(antes);
    expect(bitacora.filter((b) => b.accion === 'CREAR')).toHaveLength(449);
    expect(bitacora.filter((b) => b.accion === 'ACTUALIZAR')).toEqual([
      {
        accion: 'ACTUALIZAR',
        anteriores: { cantidad: 999, fuente: 'a mano' },
        nuevos: { cantidad: 100, fuente: 'Excel de prueba' },
      },
    ]);
    expect(bitacora.find((b) => b.accion === 'CREAR').nuevos).toMatchObject({ anio: ANIO, fuente: 'Excel de prueba' });
  });

  it('una segunda importación sin fuente corrige solo lo que cambió y conserva la fuente', async () => {
    const antes = await ultimaBitacora();
    const contenido = await libro({
      cambiar: (hoja) => {
        hoja.getCell('O7').value = 5000;
        hoja.getCell('P8').value = 6000;
      },
    });
    const res = await importar(contenido);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ anio: ANIO, creados: 0, actualizados: 2, sinCambios: 448 });
    const filas = await filasDelAnio();
    expect(filas.get('1201|MEF_15_49')).toEqual({ cantidad: 5000, fuente: 'Excel de prueba' });
    expect(filas.get('1225|MUJERES_10_A_54')).toEqual({ cantidad: 6000, fuente: 'Excel de prueba' });
    expect((await bitacoraDesde(antes)).map((b) => [b.accion, Object.keys(b.nuevos)])).toEqual([
      ['ACTUALIZAR', ['cantidad']],
      ['ACTUALIZAR', ['cantidad']],
    ]);
  });

  it('un archivo con un error responde 422 IMPORTACION_CON_ERRORES y no escribe nada', async () => {
    const antes = await filasDelAnio();
    const bitacora = await ultimaBitacora();
    const res = await importar(await libro({
      nombres: NOMBRES.filter((n) => n !== 'SIPACAPA'),
      cambiar: (hoja) => { hoja.getCell('C7').value = 1; },
    }), { anio: ANIO, fuente: 'otra' });

    expect(res.status).toBe(422);
    expect(res.body.error.codigo).toBe('IMPORTACION_CON_ERRORES');
    expect(res.body.errores.map((e) => e.mensaje)).toEqual(['Falta el municipio Sipacapa.']);
    expect(res.body.filas.map((f) => [f.fila, f.errores.map((e) => e.columna)])).toEqual([[7, ['M']]]);
    expect(await filasDelAnio()).toEqual(antes);
    expect(await ultimaBitacora()).toBe(bitacora);
  });

  describe('asignaciones de los nombres que no se reconocen', () => {
    let contenido;
    beforeAll(async () => {
      contenido = await libro({ nombres: NOMBRES.map((n) => (n === 'SAN MARCOS' ? 'SN MARCOS' : n)) });
    });

    it('sin asignar, la fila queda sin municipio y falta San Marcos', async () => {
      const res = await revisar(contenido);
      expect(res.body.filas[0]).toMatchObject({ fila: 7, municipio: null, sinReconocer: true, asignado: false });
      expect(res.body.filas[0].grupos.MENOR_1).toEqual({ cantidad: 100, anterior: null });
      expect(res.body.municipiosSinFila.map((m) => m.codigoIne)).toEqual(['1201']);
      expect(res.body.errores.map((e) => e.mensaje)).toEqual(['Falta el municipio San Marcos.']);
    });

    it('con la asignación, la fila toma el municipio, desaparecen los dos errores y se puede importar', async () => {
      const asignaciones = JSON.stringify({ 7: idPorIne.get('1201') });
      const res = await revisar(contenido, { anio: ANIO, asignaciones });
      expect(res.status).toBe(200);
      expect(res.body.filas[0]).toMatchObject({
        municipio: { codigoIne: '1201' }, sinReconocer: true, asignado: true, errores: [],
      });
      expect(res.body.filas[0].grupos.MEF_15_49.anterior).toBe(5000);
      expect(res.body.errores).toEqual([]);

      const guardado = await importar(contenido, { anio: ANIO, asignaciones });
      expect(guardado.status).toBe(200);
      // Vuelven a su valor los dos grupos que corrigió la prueba anterior.
      expect(guardado.body).toMatchObject({ creados: 0, actualizados: 2 });
    });

    it('asignar un municipio que ya está en otra fila da «municipio repetido»', async () => {
      const res = await revisar(contenido, { anio: ANIO, asignaciones: JSON.stringify({ 7: idPorIne.get('1207') }) });
      expect(res.status).toBe(200);
      expect(res.body.filas.filter((f) => f.errores.length > 0).map((f) => f.fila)).toEqual([12]);
      expect(res.body.filas.flatMap((f) => f.errores).map((e) => e.mensaje)).toEqual([
        'El municipio Tacaná ya viene en la fila 7.',
      ]);
    });

    it.each([
      ['una fila reconocida', () => ({ 8: idPorIne.get('1201') }), 'La fila 8 no necesita asignación.'],
      ['una fila que no existe', () => ({ 99: idPorIne.get('1201') }), 'La fila 99 no está en el archivo.'],
      ['un municipio de otro departamento', () => ({ 7: 999999 }), /El municipio 999999 no es del departamento/],
      ['un id que no es entero', () => ({ 7: 'uno' }), /asignaciones debe asignar/],
    ])('asignar %s responde 400', async (_, armar, mensaje) => {
      const res = await revisar(contenido, { anio: ANIO, asignaciones: JSON.stringify(armar()) });
      expect(res.status).toBe(400);
      expect(res.body.error.mensaje).toEqual(expect.stringMatching(mensaje));
    });

    it('unas asignaciones que no son JSON responden 400', async () => {
      const res = await revisar(contenido, { anio: ANIO, asignaciones: '{7:' });
      expect(res.status).toBe(400);
      expect(res.body.error.mensaje).toBe('asignaciones debe ser un objeto JSON.');
    });
  });

  it.each([
    ['otro Content-Type', () => [{ hola: 1 }, { anio: ANIO }, { tipo: 'application/json' }], 415,
      'TIPO_DE_ARCHIVO_NO_ADMITIDO'],
    ['un archivo de más de 2 MB', () => [Buffer.alloc(2 * 1024 * 1024 + 10), { anio: ANIO }], 413,
      'CUERPO_DEMASIADO_GRANDE'],
    ['un año sin meses en el calendario', () => [null, { anio: 2019 }], 422, 'ANIO_SIN_PERIODOS'],
    ['un anio inválido', () => [null, { anio: 'abc' }], 400, 'ENTRADA_INVALIDA'],
    ['un parámetro desconocido', () => [null, { anio: ANIO, municipioId: 1 }], 400, 'ENTRADA_INVALIDA'],
    ['un cuerpo que no es .xlsx', () => [Buffer.from('no soy un excel'), { anio: ANIO }], 422, 'ARCHIVO_INVALIDO'],
    ['una fuente de 151 caracteres', () => [null, { anio: ANIO, fuente: 'x'.repeat(151) }], 400, 'ENTRADA_INVALIDA'],
  ])('%s responde su error', async (_, armar, status, codigo) => {
    const [cuerpo, parametros, opciones] = armar();
    const contenido = cuerpo ?? (await libro());
    const res = await importar(contenido, parametros, opciones);
    expect(res.status).toBe(status);
    expect(res.body.error.codigo).toBe(codigo);
  });

  it('una cuenta sin POBLACION_REGISTRAR recibe 403 en las dos rutas', async () => {
    const [[cuenta]] = await pool.query(
      `SELECT u.id, u.rol_id, r.codigo AS rol, e.ddriss_id, e.establecimiento_id, e.municipio_id
         FROM usuario u
         JOIN rol r ON r.id = u.rol_id
         JOIN empleado e ON e.id = u.empleado_id
        WHERE u.activo = TRUE AND e.activo = TRUE AND u.debe_cambiar_contrasena = FALSE
          AND NOT EXISTS (SELECT 1 FROM rol_permiso rp JOIN permiso p ON p.id = rp.permiso_id
                           WHERE rp.rol_id = u.rol_id AND p.codigo = 'POBLACION_REGISTRAR')
        ORDER BY u.id LIMIT 1`,
    );
    const [permisos] = await pool.query(
      'SELECT p.codigo FROM rol_permiso rp JOIN permiso p ON p.id = rp.permiso_id WHERE rp.rol_id = ?',
      [cuenta.rol_id],
    );
    const credencial = await tokenDePrueba(cuenta.id, {
      rol: cuenta.rol,
      permisos: permisos.map((p) => p.codigo),
      ddrissId: cuenta.ddriss_id,
      establecimientoId: cuenta.establecimiento_id,
      municipioId: cuenta.municipio_id,
    });
    const contenido = await libro();
    expect((await revisar(contenido, { anio: ANIO }, { credencial })).status).toBe(403);
    expect((await importar(contenido, { anio: ANIO }, { credencial })).status).toBe(403);
  });
});
