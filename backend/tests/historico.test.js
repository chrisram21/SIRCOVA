import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import pool from '../src/config/mysql.js';
import { FORMATO, huellaDe, importarArchivo, revisarArchivo } from '../scripts/historico/importador.js';

// SPEC 81: el importador de la producción histórica. Las pruebas usan el año 2019 de DDRISS_SM, que no tiene
// reportes ni histórico, y archivos chicos armados aquí.
const ANIO = 2019;
const HOY = new Date('2019-06-15T12:00:00-06:00');

const fila = (cambios = {}) => ({
  tipo: 'PROPIA', municipio: '1201', vacuna: 'HEXA', dosis: 'D1', dimensiones: { grupo_edad: 'MENOR_1' }, cantidad: 10,
  ...cambios,
});

const archivo = (meses, cambios = {}) => ({
  formato: FORMATO,
  ddriss: 'DDRISS_SM',
  anio: ANIO,
  origen: { excel1: 'uno.xlsx', excel2: 'dos.xlsx', excel3: 'tres.xlsx', correspondencia: 'columnas-5c-2019.json' },
  meses,
  ...cambios,
});

const conFilas = (filas, cambios) => archivo([{ mes: 1, filas }], cambios);
const revisar = (datos, opciones = {}) => revisarArchivo(datos, { hoy: HOY, ...opciones });
const motivos = (resumen) => resumen.errores.map((e) => e.motivo);

let municipioDeOtroDepartamento;

beforeAll(async () => {
  const [[otro]] = await pool.query(
    `SELECT m.codigo_ine
       FROM municipio m
      WHERE m.codigo_ine <> '9999'
        AND m.departamento_id <> (SELECT departamento_id FROM ddriss WHERE codigo = 'DDRISS_SM')
      LIMIT 1`,
  );
  municipioDeOtroDepartamento = otro.codigo_ine;
});

describe('revisión del archivo histórico (SPEC 81)', () => {
  it('un archivo correcto no tiene errores e informa sus totales por mes y tipo, sin las cantidades en 0', async () => {
    const resumen = await revisar(
      archivo([
        {
          mes: 2,
          filas: [
            fila(),
            fila({ dimensiones: { grupo_edad: 'MENOR_1' }, dosis: 'D2', cantidad: 5 }),
            fila({ tipo: 'TOTAL', cantidad: 12 }),
            fila({ tipo: 'TOTAL', municipio: '9999', vacuna: 'BCG', dosis: 'UNICA', dimensiones: {}, cantidad: 3 }),
            fila({ tipo: 'ATRIBUIDA', cantidad: 11 }),
            fila({ tipo: 'ATRIBUIDA', dosis: 'D3', cantidad: 0 }),
          ],
        },
        { mes: 1, filas: [fila({ cantidad: 7 })] },
      ]),
    );

    expect(resumen.errores).toEqual([]);
    expect(resumen.ddriss.codigo).toBe('DDRISS_SM');
    expect(resumen.meses.map((m) => m.mes)).toEqual([1, 2]);
    expect(resumen.meses[1]).toEqual({
      mes: 2,
      totales: {
        PROPIA: { filas: 2, dosis: 15 },
        TOTAL: { filas: 2, dosis: 15 },
        ATRIBUIDA: { filas: 1, dosis: 11 },
      },
      reemplaza: null,
    });
    expect(resumen.filas).toHaveLength(6);
    expect(resumen.filas.every((f) => f.cantidad > 0)).toBe(true);
    expect(resumen.filas[0].claveCombinacion).toBe('grupo_edad=MENOR_1');
  });

  it('la clave de combinación ordena las dimensiones como claveCombinacion', async () => {
    const resumen = await revisar(conFilas([
      fila({ vacuna: 'VPH', dosis: 'D1', dimensiones: { sexo: 'F', grupo_edad: '10_14' } }),
    ]));
    expect(resumen.errores).toEqual([]);
    expect(resumen.filas[0].claveCombinacion).toBe('grupo_edad=10_14|sexo=F');
  });

  it.each([
    ['un formato distinto', { formato: 'OTRO' }, /formato/],
    ['un año anterior a 2000', { anio: 1999 }, /año/],
    ['un año con decimales', { anio: 2019.5 }, /año/],
    ['un año futuro', { anio: 2020 }, /año/],
    ['un origen incompleto', { origen: { excel1: 'uno.xlsx' } }, /origen/],
  ])('%s da su error', async (_, cambios, motivo) => {
    const resumen = await revisar(conFilas([fila()], cambios));
    expect(motivos(resumen)).toEqual(expect.arrayContaining([expect.stringMatching(motivo)]));
  });

  it('una DDRISS que no existe da su error', async () => {
    const resumen = await revisar(conFilas([fila()], { ddriss: 'ZVT_NO_EXISTE' }));
    expect(motivos(resumen)).toEqual([expect.stringMatching(/DDRISS «ZVT_NO_EXISTE» no existe/)]);
  });

  it.each([
    ['un mes 13', [{ mes: 13, filas: [] }], /entero de 1 a 12/],
    ['un mes repetido', [{ mes: 1, filas: [] }, { mes: 1, filas: [] }], /repetido/],
    ['un mes posterior al actual', [{ mes: 7, filas: [] }], /posterior al mes actual/],
    ['un archivo sin meses', [], /no trae meses/],
  ])('%s da su error', async (_, meses, motivo) => {
    const resumen = await revisar(archivo(meses));
    expect(motivos(resumen)).toEqual(expect.arrayContaining([expect.stringMatching(motivo)]));
  });

  it.each([
    ['un municipio de otro departamento', () => fila({ municipio: municipioDeOtroDepartamento }), /no es del departamento/],
    ['un municipio que no existe', () => fila({ municipio: '1299' }), /no existe/],
    ['un 9999 en ATRIBUIDA', () => fila({ tipo: 'ATRIBUIDA', municipio: '9999' }), /9999.*solo va en PROPIA o TOTAL/],
    ['un tipo desconocido', () => fila({ tipo: 'OTRO' }), /tipo/],
    ['una vacuna que no existe', () => fila({ vacuna: 'ZVT_NO_EXISTE' }), /vacuna «ZVT_NO_EXISTE» no existe/],
    ['una dosis de otra vacuna', () => fila({ dosis: 'UNICA' }), /dosis «UNICA» no es de la vacuna HEXA/],
    ['un valor de dimensión que no existe', () => fila({ dimensiones: { grupo_edad: 'ZVT_NO' } }), /valor «ZVT_NO»/],
    ['una dimensión que no existe', () => fila({ dimensiones: { zvt_no: 'X' } }), /dimensión «zvt_no» no existe/],
  ])('%s da su error, con el mes y la fila', async (_, armar, motivo) => {
    const resumen = await revisar(conFilas([fila({ dosis: 'D2' }), armar()]));
    expect(resumen.errores).toEqual([{ mes: 1, fila: 2, motivo: expect.stringMatching(motivo) }]);
  });

  it.each([-1, 1.5, '12', 10_000_000, null])('la cantidad %j da error', async (cantidad) => {
    const resumen = await revisar(conFilas([fila({ cantidad })]));
    expect(resumen.errores).toEqual([{ mes: 1, fila: 1, motivo: expect.stringMatching(/cantidad/) }]);
  });

  it('una fila repetida da error, aunque sus dimensiones vengan en otro orden', async () => {
    const resumen = await revisar(conFilas([
      fila({ vacuna: 'VPH', dimensiones: { sexo: 'F', grupo_edad: '10_14' } }),
      fila({ vacuna: 'VPH', dimensiones: { grupo_edad: '10_14', sexo: 'F' }, cantidad: 3 }),
    ]));
    expect(resumen.errores).toEqual([{ mes: 1, fila: 2, motivo: expect.stringMatching(/repite/) }]);
  });

  it('un mes de 2026 con reportes de la DDRISS da el error del choque', async () => {
    const [[conReportes]] = await pool.query(
      `SELECT p.mes
         FROM reporte_produccion r
         JOIN establecimiento e ON e.id = r.establecimiento_id
         JOIN ddriss d ON d.id = e.ddriss_id
         JOIN periodo p ON p.id = r.periodo_id
        WHERE d.codigo = 'DDRISS_SM' AND p.anio = 2026
        ORDER BY p.mes
        LIMIT 1`,
    );
    const resumen = await revisar(archivo([{ mes: conReportes.mes, filas: [fila()] }], { anio: 2026 }), { hoy: new Date() });
    expect(resumen.errores).toEqual([
      { mes: conReportes.mes, fila: null, motivo: expect.stringMatching(/ya tiene \d+ reporte\(s\) de la DDRISS/) },
    ]);
  });
});

describe('escritura del archivo histórico (SPEC 81)', () => {
  const AUTOR = 'vitest-spec81';

  async function limpiar() {
    const condicion = `ddriss_id = (SELECT id FROM ddriss WHERE codigo = 'DDRISS_SM') AND anio = ${ANIO}`;
    await pool.query(`DELETE FROM produccion_historica WHERE ${condicion}`);
    await pool.query(`DELETE FROM importacion_historica WHERE ${condicion}`);
  }

  const importar = (datos, opciones = {}) => {
    const texto = JSON.stringify(datos);
    return importarArchivo(datos, { archivo: 'prueba.json', huella: huellaDe(texto), autor: AUTOR, hoy: HOY, ...opciones });
  };

  async function filasGuardadas() {
    const [filas] = await pool.query(
      `SELECT ph.importacion_id AS importacionId, ph.mes, ph.tipo, m.codigo_ine AS municipio, v.codigo AS vacuna,
              d.codigo AS dosis, ph.clave_combinacion AS clave, ph.cantidad
         FROM produccion_historica ph
         JOIN municipio m ON m.id = ph.municipio_id
         JOIN vacuna v ON v.id = ph.vacuna_id
         JOIN dosis d ON d.id = ph.dosis_id
         JOIN ddriss dd ON dd.id = ph.ddriss_id
        WHERE dd.codigo = 'DDRISS_SM' AND ph.anio = ?
        ORDER BY ph.mes, ph.tipo, ph.cantidad`,
      [ANIO],
    );
    return filas;
  }

  async function importaciones() {
    const [filas] = await pool.query(
      `SELECT ih.id FROM importacion_historica ih JOIN ddriss d ON d.id = ih.ddriss_id
        WHERE d.codigo = 'DDRISS_SM' AND ih.anio = ?`,
      [ANIO],
    );
    return filas;
  }

  async function bitacoraDe(importacionId) {
    const [[fila]] = await pool.query(
      `SELECT usuario_id AS usuarioId, modulo, accion, valores_anteriores AS anteriores, valores_nuevos AS nuevos
         FROM bitacora WHERE entidad = 'importacion_historica' AND entidad_id = ?`,
      [String(importacionId)],
    );
    return fila;
  }

  beforeEach(limpiar);
  afterAll(limpiar);

  it('una carga crea la importación, sus filas sin las cantidades en 0 y su fila en la bitácora', async () => {
    const datos = archivo([
      { mes: 1, filas: [fila(), fila({ tipo: 'TOTAL', municipio: '9999', cantidad: 4 }), fila({ dosis: 'D2', cantidad: 0 })] },
      { mes: 2, filas: [fila({ vacuna: 'VPH', dosis: 'D1', dimensiones: { sexo: 'F', grupo_edad: '10_14' }, cantidad: 6 })] },
    ]);
    const resultado = await importar(datos);

    expect(resultado.errores).toEqual([]);
    expect(resultado.importacionId).toEqual(expect.any(Number));
    const [[importacion]] = await pool.query(
      'SELECT meses, archivo, huella, origen, totales, ejecutada_por AS autor FROM importacion_historica WHERE id = ?',
      [resultado.importacionId],
    );
    expect(importacion).toMatchObject({
      meses: [1, 2], archivo: 'prueba.json', huella: huellaDe(JSON.stringify(datos)), origen: datos.origen, autor: AUTOR,
    });
    expect(importacion.totales['1'].PROPIA).toEqual({ filas: 1, dosis: 10 });

    expect(await filasGuardadas()).toEqual([
      { importacionId: resultado.importacionId, mes: 1, tipo: 'PROPIA', municipio: '1201', vacuna: 'HEXA', dosis: 'D1', clave: 'grupo_edad=MENOR_1', cantidad: 10 },
      { importacionId: resultado.importacionId, mes: 1, tipo: 'TOTAL', municipio: '9999', vacuna: 'HEXA', dosis: 'D1', clave: 'grupo_edad=MENOR_1', cantidad: 4 },
      { importacionId: resultado.importacionId, mes: 2, tipo: 'PROPIA', municipio: '1201', vacuna: 'VPH', dosis: 'D1', clave: 'grupo_edad=10_14|sexo=F', cantidad: 6 },
    ]);

    const bitacora = await bitacoraDe(resultado.importacionId);
    expect(bitacora).toMatchObject({ usuarioId: null, modulo: 'SISTEMA', accion: 'IMPORTAR_HISTORICO', anteriores: null });
    expect(bitacora.nuevos).toMatchObject({ ddriss: 'DDRISS_SM', anio: ANIO, meses: [1, 2], archivo: 'prueba.json', autor: AUTOR });
    expect(bitacora.nuevos.totales['2'].PROPIA).toEqual({ filas: 1, dosis: 6 });
  });

  it('una segunda carga del mismo mes reemplaza sus filas, deja los otros meses y guarda los totales de antes', async () => {
    await importar(archivo([{ mes: 1, filas: [fila()] }, { mes: 2, filas: [fila({ cantidad: 20 })] }]));
    const segunda = await importar(archivo([{ mes: 1, filas: [fila({ cantidad: 3 }), fila({ dosis: 'D2', cantidad: 2 })] }]));

    expect(segunda.errores).toEqual([]);
    expect(segunda.meses[0].reemplaza.PROPIA).toEqual({ filas: 1, dosis: 10 });
    const filas = await filasGuardadas();
    expect(filas.map((f) => [f.mes, f.dosis, f.cantidad])).toEqual([[1, 'D2', 2], [1, 'D1', 3], [2, 'D1', 20]]);
    expect(filas.filter((f) => f.mes === 1).every((f) => f.importacionId === segunda.importacionId)).toBe(true);
    expect(await importaciones()).toHaveLength(2);

    const bitacora = await bitacoraDe(segunda.importacionId);
    expect(bitacora.anteriores.totales['1'].PROPIA).toEqual({ filas: 1, dosis: 10 });
    expect(bitacora.nuevos.totales['1'].PROPIA).toEqual({ filas: 2, dosis: 5 });
  });

  it('un archivo con un error no escribe nada', async () => {
    const resultado = await importar(conFilas([fila(), fila({ tipo: 'ATRIBUIDA', municipio: '9999' })]));

    expect(resultado.importacionId).toBeNull();
    expect(resultado.errores).toHaveLength(1);
    expect(await importaciones()).toEqual([]);
    expect(await filasGuardadas()).toEqual([]);
  });

  it('si la inserción falla a mitad de camino, no queda ni la importación ni sus filas', async () => {
    await importar(archivo([{ mes: 1, filas: [fila({ cantidad: 9 })] }]));
    const antes = await importaciones();
    let lotes = 0;
    const trasLote = () => {
      lotes += 1;
      if (lotes === 2) throw new Error('falla de prueba');
    };

    await expect(importar(
      archivo([{ mes: 1, filas: [fila(), fila({ dosis: 'D2' })] }, { mes: 2, filas: [fila()] }]),
      { tamanoLote: 1, trasLote },
    )).rejects.toThrow('falla de prueba');

    expect(await importaciones()).toEqual(antes);
    expect((await filasGuardadas()).map((f) => [f.mes, f.cantidad])).toEqual([[1, 9]]);
  });
});
