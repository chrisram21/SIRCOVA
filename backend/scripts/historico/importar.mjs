// Importador de la producción histórica (SPEC 81). Se corre desde backend/:
//   node scripts/historico/importar.mjs --archivo scripts/historico/datos/historico-2026.json --autor "Nombre"
// Sin --escribir solo revisa. Usa las conexiones del backend/.env.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

process.loadEnvFile(path.resolve(import.meta.dirname, '..', '..', '.env'));
const { default: entorno } = await import('../../src/config/entorno.js');
const { default: pool } = await import('../../src/config/mysql.js');
const { cliente } = await import('../../src/config/mongodb.js');
const { huellaDe, importarArchivo, revisarArchivo, TIPOS } = await import('./importador.js');

const MAXIMO_ERRORES_IMPRESOS = 200;
const num = (n) => n.toLocaleString('es-GT');
const totalesEnTexto = (totales) =>
  TIPOS.map((tipo) => `${tipo} ${num(totales[tipo].filas)} filas · ${num(totales[tipo].dosis)} dosis`).join(' | ');

function servidorMongo(uri) {
  try {
    return new URL(uri).host;
  } catch {
    return '(URI sin servidor legible)';
  }
}

async function principal() {
  const { values } = parseArgs({
    options: { archivo: { type: 'string' }, autor: { type: 'string' }, escribir: { type: 'boolean', default: false } },
  });
  const autor = values.autor?.trim();
  if (!values.archivo || !autor) {
    console.error('Uso: node scripts/historico/importar.mjs --archivo <json> --autor "<nombre>" [--escribir]');
    return 1;
  }
  if (autor.length > 100) {
    console.error('El autor puede tener hasta 100 caracteres.');
    return 1;
  }
  console.log(`MySQL:   ${entorno.mysql.host} · base ${entorno.mysql.baseDatos}`);
  console.log(`MongoDB: ${servidorMongo(entorno.mongo.uri)} · base ${entorno.mongo.baseDatos}`);
  console.log(`Archivo: ${values.archivo} · autor ${autor} · modo: ${values.escribir ? 'escritura' : 'solo revisión'}\n`);

  let texto;
  let datos;
  try {
    texto = fs.readFileSync(values.archivo, 'utf8');
    datos = JSON.parse(texto);
  } catch (err) {
    console.error(`No se pudo leer el archivo: ${err.message}`);
    return 1;
  }

  const resumen = await revisarArchivo(datos);
  if (resumen.ddriss) console.log(`DDRISS ${resumen.ddriss.codigo} · año ${resumen.anio}\n`);
  for (const m of resumen.meses) {
    console.log(`Mes ${m.mes}: ${totalesEnTexto(m.totales)}`);
    if (m.reemplaza) console.log(`   se reemplaza lo guardado: ${totalesEnTexto(m.reemplaza)}`);
  }

  const { errores } = resumen;
  if (errores.length === 0) {
    if (!values.escribir) {
      console.log('\nSin errores. Nada se escribió.');
      return 0;
    }
    // importarArchivo revisa otra vez dentro de la transacción: un reporte creado en el medio también la detiene.
    const guardado = await importarArchivo(datos, { archivo: path.basename(values.archivo), huella: huellaDe(texto), autor });
    if (guardado.importacionId) {
      console.log(`\nGuardado: importación ${guardado.importacionId}, ${num(guardado.filas.length)} filas.`);
      return 0;
    }
    errores.push(...guardado.errores);
  }
  console.log(`\n${num(errores.length)} error(es). Nada se escribió:`);
  for (const e of errores.slice(0, MAXIMO_ERRORES_IMPRESOS)) {
    const lugar = [e.mes != null && `mes ${e.mes}`, e.fila != null && `fila ${e.fila}`].filter(Boolean).join(', ');
    console.log(`  - ${lugar ? `${lugar}: ` : ''}${e.motivo}`);
  }
  if (errores.length > MAXIMO_ERRORES_IMPRESOS) console.log(`  … y ${num(errores.length - MAXIMO_ERRORES_IMPRESOS)} más.`);
  return 1;
}

let codigo = 1;
try {
  codigo = await principal();
} catch (err) {
  console.error(`Error inesperado: ${err.message}`);
} finally {
  await Promise.allSettled([pool.end(), cliente.close()]);
}
process.exitCode = codigo;
