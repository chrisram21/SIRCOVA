import { beforeAll, describe, expect, it } from 'vitest';
import pool from '../src/config/mysql.js';
import { FORMATO, revisarArchivo } from '../scripts/historico/importador.js';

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
