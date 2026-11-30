// SPEC 81 (decisión F): versión 2 del esquema nacional de SPR, con la dosis única (D1) y los refuerzos R1 y R2. Hace
// lo mismo que publicar (SPEC 20), pero en el nacional, que Administración no edita: la v1 pasa a HISTORICO hasta el
// día anterior y la v2 entra VIGENTE desde el 2026-12-01. Es el mismo documento del 04 (datos_prueba: true): un
// cambio va en los dos. En una base de producción el esquema de SPR se crea desde Administración.
//
// Antes hay que correr el 17 (dosis R1 y R2 de SPR). Idempotente: si SPR ya tiene una versión 2, no hace nada. No
// escribe en la bitácora (como el 04 y el 13). Se corre desde backend/ con:
//   node --env-file=.env db/19_esquema_spr_v2_mongo.js
// Con --simular solo muestra qué haría.

import { Int32 } from 'mongodb';
import { cliente, obtenerDb } from '../src/config/mongodb.js';
import pool from '../src/config/mysql.js';

const SIMULAR = process.argv.includes('--simular');
const fecha = new Date('2026-11-29T15:00:00Z');
const desde = new Date('2026-12-01');
const hasta = new Date('2026-11-30');
const DOSIS = ['D1', 'R1', 'R2'];

async function etiquetas() {
  const [filas] = await pool.query(
    `SELECT d.codigo, d.nombre FROM dosis d JOIN vacuna v ON v.id = d.vacuna_id
      WHERE v.codigo = 'SPR' AND d.activa = TRUE AND d.codigo IN (?)`,
    [DOSIS],
  );
  const nombres = new Map(filas.map((f) => [f.codigo, f.nombre]));
  const faltan = DOSIS.filter((codigo) => !nombres.has(codigo));
  if (faltan.length > 0) throw new Error(`SPR no tiene activas ${faltan.join(', ')}. Corre antes el 17.`);
  return nombres;
}

function versionDos(v1, nombres) {
  return {
    vacuna: v1.vacuna,
    version: new Int32(2),
    territorio: { nivel: 'NACIONAL', ddriss_codigo: null },
    basado_en: null,
    estado: 'VIGENTE',
    vigencia: { desde, hasta: null },
    version_anterior_id: v1._id,
    dimensiones: {
      dosis: DOSIS.map((codigo) => ({ codigo, etiqueta: nombres.get(codigo) })),
      procedencia: v1.dimensiones.procedencia,
      desagregacion: [{ dimension: 'grupo_edad', valores: ['1_A_MENOR_2', '1_A_5'] }],
    },
    secciones: [
      { codigo: '1_A_MENOR_2', titulo: 'De 1 a < 2 años', orden: new Int32(1), grupo_edad: '1_A_MENOR_2', dosis: ['D1', 'R1'] },
      { codigo: '1_A_5', titulo: 'De 1 a < 6 años', orden: new Int32(2), grupo_edad: '1_A_5', dosis: ['D1', 'R2'] },
    ],
    campos_adicionales: [],
    reglas: v1.reglas,
    presentacion: v1.presentacion,
    auditoria: {
      creado_por: new Int32(1), creado_en: fecha, publicado_por: new Int32(1), publicado_en: fecha,
      motivo_cambio: 'SPEC 81: dosis única y refuerzos de SPR según la DDRISS.',
    },
    datos_prueba: true,
  };
}

async function main() {
  const esquemas = (await obtenerDb()).collection('esquemas_captura');
  if (await esquemas.findOne({ 'vacuna.codigo': 'SPR', version: 2 })) return console.log('SPR ya tiene la versión 2.');
  const v1 = await esquemas.findOne({
    'vacuna.codigo': 'SPR', version: 1, estado: 'VIGENTE', 'territorio.nivel': 'NACIONAL',
  });
  if (!v1) throw new Error('No hay una v1 nacional VIGENTE de SPR: ¿se corrió el 04?');
  const v2 = versionDos(v1, await etiquetas());
  if (SIMULAR) {
    return console.log(`Simulación: v1 (${v1._id}) a HISTORICO hasta 2026-11-30; v2 VIGENTE desde 2026-12-01 con`
      + ` ${v2.dimensiones.dosis.map((d) => `${d.codigo} «${d.etiqueta}»`).join(', ')}.`);
  }

  const sesion = cliente.startSession();
  try {
    await sesion.withTransaction(async () => {
      // Primero la v1: uq_esquema_vigente_territorio no admite dos VIGENTE del mismo territorio.
      const { matchedCount } = await esquemas.updateOne(
        { _id: v1._id, estado: 'VIGENTE' },
        { $set: { estado: 'HISTORICO', 'vigencia.hasta': hasta } },
        { session: sesion },
      );
      if (matchedCount !== 1) throw new Error('La v1 de SPR cambió mientras se leía: vuelve a correr el script.');
      await esquemas.insertOne(v2, { session: sesion });
    });
  } finally {
    await sesion.endSession();
  }
  return console.log(`Listo: v1 en HISTORICO y v2 (${v2._id}) VIGENTE desde 2026-12-01.`);
}

try {
  await main();
} finally {
  await cliente.close();
  await pool.end();
}
