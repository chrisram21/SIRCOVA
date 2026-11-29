import ExcelJS from 'exceljs';
import { ErrorApi } from '../../middlewares/errores.js';
import { validarCantidadPoblacion } from '../../validaciones/campos.js';
import { entradaInvalida } from './catalogos.service.js';

// SPEC 82 (HU-14): lee el Excel anual de población de Estadística. No escribe nada: devuelve las filas, los errores
// y los avisos, y con un solo error la importación no se confirma.

export const errorArchivoInvalido = () =>
  new ErrorApi(422, 'ARCHIVO_INVALIDO', 'El archivo no es un Excel (.xlsx) que se pueda leer.');

const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

// Encabezado normalizado → grupo de clasificacion_poblacion.
const GRUPO_POR_ENCABEZADO = new Map([
  ['<1 ANO', 'MENOR_1'],
  ['1 A 4', '1_A_4'],
  ['5 A 9', '5_A_9'],
  ['10 A 14', '10_14'],
  ['15 A 19', '15_A_19'],
  ['20 A 24', '20_A_24'],
  ['25 A 39', '25_A_39'],
  ['40 A 49', '40_A_49'],
  ['50 A 59', '50_A_59'],
  ['60 A MAS', '60_A_MAS'],
  ['TOTAL', 'TOTAL'],
  ['MUJERES DE 15-49 ANOS', 'MEF_15_49'],
  ['MUJERES DE 10-54 ANOS', 'MUJERES_10_A_54'],
  ['TOTAL MUJERES', 'TOTAL_MUJERES'],
  ['TOTAL HOMBRES', 'TOTAL_HOMBRES'],
]);
// Las que suman el TOTAL.
const GRUPOS_DE_EDAD = [
  'MENOR_1', '1_A_4', '5_A_9', '10_14', '15_A_19', '20_A_24', '25_A_39', '40_A_49', '50_A_59', '60_A_MAS',
];
const IGNORADAS = new Set(['EMBARAZOS ESPERADOS']);
const SIN_DATOS = new Set(['', 'NO']);
const ENCABEZADO_MUNICIPIO = 'MUNICIPIO';
const FILAS_PARA_ENCABEZADO = 15;

// Nombres del Excel que no son los del catálogo (normalizados) → código INE.
const NOMBRES_ALTERNATIVOS = new Map([
  ['TECUN UMAN', '1217'],
  ['SAN JOSE EL RODEO', '1214'],
  ['SAN RAFAEL PC', '1211'],
]);

function valorDe(celda) {
  const valor = celda.value;
  if (valor === null || valor === undefined) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor === 'object') {
    if ('result' in valor || 'formula' in valor || 'sharedFormula' in valor) return valor.result ?? null;
    if (Array.isArray(valor.richText)) return valor.richText.map((parte) => parte.text).join('');
    if ('text' in valor) return valor.text;
    if ('error' in valor) return valor;
  }
  return valor;
}

const textoDe = (celda) => {
  const valor = valorDe(celda);
  return typeof valor === 'string' || typeof valor === 'number' ? String(valor) : '';
};

const miles = (n) => n.toLocaleString('en-US');

function cantidadDe(valor) {
  if (valor === null || valor === '') return { error: 'está vacía' };
  const esTextoNoNumerico = typeof valor === 'string' && (valor.trim() === '' || Number.isNaN(Number(valor.trim())));
  const esNumero = typeof valor === 'number' || typeof valor === 'string';
  if (!esNumero || esTextoNoNumerico) return { error: 'no es un número' };
  const { valor: cantidad, error } = validarCantidadPoblacion(valor);
  return error ? { error: 'debe ser un número entero entre 0 y 9,999,999' } : { valor: cantidad };
}

async function primeraHoja(contenido) {
  const libro = new ExcelJS.Workbook();
  try {
    await libro.xlsx.load(contenido);
  } catch {
    throw errorArchivoInvalido();
  }
  const hoja = libro.worksheets[0];
  if (!hoja) throw errorArchivoInvalido();
  return hoja;
}

function buscarEncabezados(hoja) {
  const ultima = Math.min(hoja.rowCount, FILAS_PARA_ENCABEZADO);
  for (let numero = 1; numero <= ultima; numero += 1) {
    let encontrada = false;
    hoja.getRow(numero).eachCell((celda) => {
      if (normalizar(textoDe(celda)) === ENCABEZADO_MUNICIPIO) encontrada = true;
    });
    if (encontrada) return numero;
  }
  return null;
}

function anioDelTitulo(hoja, hastaFila) {
  for (let numero = 1; numero < hastaFila; numero += 1) {
    let anio = null;
    hoja.getRow(numero).eachCell((celda) => {
      const coincidencia = normalizar(textoDe(celda)).match(/POBLACION\s+(\d{4})/);
      if (coincidencia && anio === null) anio = Number(coincidencia[1]);
    });
    if (anio !== null) return anio;
  }
  return null;
}

function leerColumnas(hoja, filaEncabezados, errores) {
  const general = (mensaje, columna = null) => errores.push({ fila: filaEncabezados, columna, mensaje });
  const columnas = [];
  const ignoradas = [];
  let columnaMunicipio = null;
  const vistos = new Map();

  hoja.getRow(filaEncabezados).eachCell({ includeEmpty: false }, (celda, numero) => {
    const original = textoDe(celda).replace(/\s+/g, ' ').trim();
    const clave = normalizar(original);
    const letra = hoja.getColumn(numero).letter;
    if (SIN_DATOS.has(clave)) return;
    if (clave === ENCABEZADO_MUNICIPIO) {
      columnaMunicipio = numero;
      return;
    }
    if (IGNORADAS.has(clave)) {
      ignoradas.push(original);
      return;
    }
    const grupo = GRUPO_POR_ENCABEZADO.get(clave);
    if (!grupo) return general(`El encabezado «${original}» no se reconoce.`, letra);
    if (vistos.has(grupo)) {
      return general(`El encabezado «${original}» está repetido (columnas ${vistos.get(grupo)} y ${letra}).`, letra);
    }
    vistos.set(grupo, letra);
    columnas.push({ numero, letra, grupo, encabezado: original });
  });

  for (const [clave, grupo] of GRUPO_POR_ENCABEZADO) {
    if (!vistos.has(grupo)) general(`Falta la columna «${clave.toLowerCase()}».`);
  }
  return { columnas, ignoradas, columnaMunicipio };
}

function aMunicipio(m) {
  return { id: m.id, codigoIne: m.codigo_ine, nombre: m.nombre };
}

function leerFila(hoja, numero, columnas, columnaMunicipio, buscarMunicipio) {
  const fila = hoja.getRow(numero);
  const nombreEnArchivo = textoDe(fila.getCell(columnaMunicipio)).replace(/\s+/g, ' ').trim();
  const letraMunicipio = hoja.getColumn(columnaMunicipio).letter;
  const errores = [];
  const grupos = {};

  const municipio = buscarMunicipio(nombreEnArchivo);
  if (!municipio) {
    const mensaje = `No se reconoce el municipio «${nombreEnArchivo}»: elíjalo.`;
    errores.push({ fila: numero, columna: letraMunicipio, mensaje });
  }

  for (const { numero: columna, letra, grupo, encabezado } of columnas) {
    const { valor, error } = cantidadDe(valorDe(fila.getCell(columna)));
    grupos[grupo] = { cantidad: error ? null : valor };
    if (error) errores.push({ fila: numero, columna: letra, mensaje: `La cantidad de «${encabezado}» ${error}.` });
  }

  const total = grupos.TOTAL?.cantidad;
  const edades = GRUPOS_DE_EDAD.map((g) => grupos[g]?.cantidad);
  if (total != null && edades.every((c) => c != null)) {
    const suma = edades.reduce((a, b) => a + b, 0);
    if (suma !== total) {
      const letraTotal = columnas.find((c) => c.grupo === 'TOTAL').letra;
      errores.push({
        fila: numero,
        columna: letraTotal,
        mensaje: `El TOTAL (${miles(total)}) no es la suma de los grupos de edad (${miles(suma)}).`,
      });
    }
  }

  return {
    fila: numero,
    nombreEnArchivo,
    municipio: municipio ? aMunicipio(municipio) : null,
    sinReconocer: !municipio,
    asignado: false,
    grupos,
    errores,
  };
}

function aplicarAsignaciones(filas, asignaciones, municipioPorId) {
  for (const [numero, municipioId] of asignaciones) {
    const fila = filas.find((f) => f.fila === numero);
    if (!fila) throw entradaInvalida(`La fila ${numero} no está en el archivo.`);
    if (!fila.sinReconocer) throw entradaInvalida(`La fila ${numero} no necesita asignación.`);
    const municipio = municipioPorId.get(municipioId);
    if (!municipio) throw entradaInvalida(`El municipio ${municipioId} no es del departamento de la DDRISS.`);
    fila.municipio = aMunicipio(municipio);
    fila.asignado = true;
    fila.errores = fila.errores.filter((e) => !e.mensaje.startsWith('No se reconoce el municipio'));
  }
}

// `municipios`: los activos del departamento sede de la DDRISS, sin el 9999 ({ id, codigo_ine, nombre }).
// `grupos`: clasificacion_poblacion ordenada por id. `asignaciones`: Map de número de fila → id de municipio.
export async function leerExcelPoblacion(contenido, { anio, municipios, grupos, asignaciones = new Map() }) {
  const hoja = await primeraHoja(contenido);
  const errores = [];
  const avisos = [];
  const resultado = {
    anioDelArchivo: null, grupos: [], columnasIgnoradas: [], filas: [], municipiosSinFila: [], errores, avisos,
  };

  const filaEncabezados = buscarEncabezados(hoja);
  if (!filaEncabezados) {
    const mensaje = 'No se encontró la fila de encabezados (la que dice «MUNICIPIO»).';
    errores.push({ fila: null, columna: null, mensaje });
    return resultado;
  }

  resultado.anioDelArchivo = anioDelTitulo(hoja, filaEncabezados);
  const delTitulo = resultado.anioDelArchivo;
  if (delTitulo === null) avisos.push(`El título del archivo no dice el año; se importa a ${anio}.`);
  else if (delTitulo !== anio) avisos.push(`El título del archivo dice ${delTitulo} y se importa a ${anio}.`);

  const { columnas, ignoradas, columnaMunicipio } = leerColumnas(hoja, filaEncabezados, errores);
  resultado.columnasIgnoradas = ignoradas;
  const delArchivo = new Set(columnas.map((c) => c.grupo));
  resultado.grupos = grupos
    .filter((g) => delArchivo.has(g.codigo))
    .map((g) => ({ codigo: g.codigo, descripcion: g.descripcion }));
  const faltaEnCatalogo = [...delArchivo].find((codigo) => !grupos.some((g) => g.codigo === codigo));
  if (faltaEnCatalogo) {
    throw new Error(`El grupo ${faltaEnCatalogo} no está en clasificacion_poblacion (¿falta correr el 16?).`);
  }
  if (!columnaMunicipio) return resultado;

  const porNombre = new Map(municipios.map((m) => [normalizar(m.nombre), m]));
  const porCodigo = new Map(municipios.map((m) => [m.codigo_ine, m]));
  const buscarMunicipio = (nombre) => {
    const clave = normalizar(nombre);
    return porNombre.get(clave) ?? porCodigo.get(NOMBRES_ALTERNATIVOS.get(clave)) ?? null;
  };

  for (let numero = filaEncabezados + 1; numero <= hoja.rowCount; numero += 1) {
    const nombre = normalizar(textoDe(hoja.getRow(numero).getCell(columnaMunicipio)));
    if (nombre === '' || nombre === 'TOTAL') break;
    resultado.filas.push(leerFila(hoja, numero, columnas, columnaMunicipio, buscarMunicipio));
  }

  aplicarAsignaciones(resultado.filas, asignaciones, new Map(municipios.map((m) => [m.id, m])));

  const primeraFilaDe = new Map();
  for (const fila of resultado.filas) {
    if (!fila.municipio) continue;
    const anterior = primeraFilaDe.get(fila.municipio.id);
    if (anterior !== undefined) {
      fila.errores.push({
        fila: fila.fila,
        columna: hoja.getColumn(columnaMunicipio).letter,
        mensaje: `El municipio ${fila.municipio.nombre} ya viene en la fila ${anterior}.`,
      });
    } else {
      primeraFilaDe.set(fila.municipio.id, fila.fila);
    }
  }

  resultado.municipiosSinFila = municipios.filter((m) => !primeraFilaDe.has(m.id)).map(aMunicipio);
  for (const m of resultado.municipiosSinFila) {
    errores.push({ fila: null, columna: null, mensaje: `Falta el municipio ${m.nombre}.` });
  }
  return resultado;
}

export const tieneErrores = (lectura) => lectura.errores.length > 0 || lectura.filas.some((f) => f.errores.length > 0);
