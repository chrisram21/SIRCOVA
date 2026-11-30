// SPEC 81: catálogo de dimensiones de la producción histórica. Agrega a grupo_edad los rangos de edad del 5C que
// faltaban y crea las dimensiones estrategia (REGULAR, CAMPANIA) y grupo_destino (PRIORIZADOS,
// EMBARAZADAS_PERSONAL_SALUD). Son los mismos valores del 02: un cambio va en los dos.
//
// Antes hay que correr el 17: cada valor de grupo_edad debe estar en clasificacion_poblacion (SPEC 18), y este
// script lo revisa antes de escribir.
// Idempotente: no agrega un valor ni una dimensión que ya existen, activos o no. No escribe en la bitácora (como el
// 13). Se corre desde backend/ con:  node --env-file=.env db/18_dimensiones_historico_mongo.js
// Con --simular solo muestra qué agregaría.

import { Int32 } from 'mongodb';
import { cliente, obtenerDb } from '../src/config/mongodb.js';
import pool from '../src/config/mysql.js';

const SIMULAR = process.argv.includes('--simular');
const fecha = new Date('2026-11-29T15:00:00Z');
const auditoria = {
  creado_por: new Int32(1), creado_en: fecha, publicado_por: new Int32(1), publicado_en: fecha, motivo_cambio: null,
};

// Meses con el máximo excluido, como 10_14 (120 a 180). 15_A_MAS llega al tope de la API (100 años).
const GRUPOS_EDAD = [
  ['6_A_11_MESES', '6 a 11 meses', 6, 12],
  ['2_A_3', '2 a 3 años', 24, 48],
  ['2_A_7', '2 a 7 años', 24, 96],
  ['2_A_10', '2 a 10 años', 24, 132],
  ['7_A_10', '7 a 10 años', 84, 132],
  ['7_A_15', '7 a 15 años', 84, 192],
  ['11_A_15', '11 a 15 años', 132, 192],
  ['16_A_49', '16 a 49 años', 192, 600],
  ['MENOR_10', '< 10 años', 0, 120],
  ['10_ANIOS', '10 años', 120, 132],
  ['15_A_MAS', '15 años y más', 180, 1200],
];

const categorica = (codigo, nombre, descripcion, valores) => ({
  codigo,
  nombre,
  tipo: 'CATEGORICA',
  activo: true,
  descripcion,
  valores: valores.map(([codigoValor, etiqueta], i) => ({
    codigo: codigoValor, etiqueta, orden: new Int32(i + 1), activo: true,
  })),
  auditoria,
});

const DIMENSIONES = [
  categorica('estrategia', 'Estrategia', 'Si la dosis se aplicó en la vacunación regular o en una campaña.', [
    ['REGULAR', 'Regular'],
    ['CAMPANIA', 'Campaña'],
  ]),
  categorica('grupo_destino', 'Grupo destino', 'Grupos del 5C que no son un rango de edad.', [
    ['PRIORIZADOS', 'Grupos priorizados'],
    ['EMBARAZADAS_PERSONAL_SALUD', 'Embarazadas y personal de salud'],
  ]),
];

async function gruposSinPoblacion() {
  const [filas] = await pool.query('SELECT codigo FROM clasificacion_poblacion WHERE codigo IN (?)', [
    GRUPOS_EDAD.map(([codigo]) => codigo),
  ]);
  const existentes = new Set(filas.map((f) => f.codigo));
  return GRUPOS_EDAD.map(([codigo]) => codigo).filter((codigo) => !existentes.has(codigo));
}

async function agregarGruposEdad(coleccion) {
  const doc = await coleccion.findOne({ codigo: 'grupo_edad' });
  if (!doc) throw new Error('No existe la dimensión grupo_edad: ¿se corrió el 02?');
  const existentes = new Set(doc.valores.map((v) => v.codigo));
  const nuevos = GRUPOS_EDAD.filter(([codigo]) => !existentes.has(codigo));
  if (nuevos.length === 0) return console.log('grupo_edad ya tiene todos los valores.');
  if (SIMULAR) return console.log(`Simulación: grupo_edad agregaría ${nuevos.map(([c]) => c).join(', ')}.`);

  const ordenMayor = Math.max(0, ...doc.valores.map((v) => v.orden));
  const valores = nuevos.map(([codigo, etiqueta, min, max], i) => ({
    codigo, etiqueta, orden: new Int32(ordenMayor + i + 1),
    edad_min_meses: new Int32(min), edad_max_meses: new Int32(max), activo: true,
  }));
  // La condición evita duplicar si otro proceso agregó alguno entre la lectura y la escritura.
  const resultado = await coleccion.updateOne(
    { _id: doc._id, 'valores.codigo': { $nin: nuevos.map(([c]) => c) } },
    { $push: { valores: { $each: valores } } },
  );
  if (resultado.modifiedCount !== 1) throw new Error('grupo_edad cambió mientras se leía: vuelve a correr el script.');
  return console.log(`grupo_edad: ${nuevos.map(([c]) => c).join(', ')}.`);
}

async function agregarDimensiones(coleccion) {
  const existentes = new Set(await coleccion.distinct('codigo', { codigo: { $in: DIMENSIONES.map((d) => d.codigo) } }));
  const nuevas = DIMENSIONES.filter((d) => !existentes.has(d.codigo));
  if (existentes.size > 0) console.log(`Ya existen (no se tocan): ${[...existentes].join(', ')}.`);
  if (nuevas.length === 0) return console.log('No hay dimensiones por agregar.');
  if (SIMULAR) return console.log(`Simulación: se crearían ${nuevas.map((d) => d.codigo).join(', ')}.`);
  await coleccion.insertMany(nuevas);
  return console.log(`Dimensiones nuevas: ${nuevas.map((d) => d.codigo).join(', ')}.`);
}

async function main() {
  const faltan = await gruposSinPoblacion();
  if (faltan.length > 0) {
    throw new Error(`Faltan en clasificacion_poblacion: ${faltan.join(', ')}. Corre antes el 17.`);
  }
  const coleccion = (await obtenerDb()).collection('catalogo_dimensiones');
  await agregarGruposEdad(coleccion);
  await agregarDimensiones(coleccion);
}

try {
  await main();
} finally {
  await cliente.close();
  await pool.end();
}
