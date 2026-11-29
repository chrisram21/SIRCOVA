import { consultarConCache, invalidarCache } from './cache.js'
import { solicitar } from './cliente.js'

// Escribir en un catálogo borra lo guardado de las listas que lo muestran (api/cache.js).
function yLuegoInvalidar(promesa, ...prefijos) {
  return promesa.finally(() => invalidarCache(...prefijos))
}

export function listarDdriss() {
  return consultarConCache('/ddriss')
}

// Solo se envían los filtros que tienen valor.
function conConsulta(ruta, filtros) {
  const consulta = new URLSearchParams()
  for (const [nombre, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && valor !== '') consulta.set(nombre, String(valor))
  }
  const texto = consulta.toString()
  return texto ? `${ruta}?${texto}` : ruta
}

// alcance: 'departamento' (por defecto); 'procedencia', que suma el 9999 y los municipios de establecimientos
// externos; o 'todos', los de cualquier departamento.
export function listarMunicipios({ alcance, incluirInactivos } = {}) {
  return consultarConCache(conConsulta('/municipios', { alcance, incluirInactivos }))
}

// Sin el 99 «No especificado / otro», que no admite municipios nuevos.
export function listarDepartamentos() {
  return consultarConCache('/departamentos')
}

// Los distritos y los establecimientos muestran el nombre de su municipio.
const MUESTRAN_MUNICIPIOS = ['/municipios', '/distritos', '/establecimientos']

export function crearMunicipio({ departamentoId, codigoIne, nombre }) {
  const cuerpo = { departamentoId, codigoIne, nombre }
  return yLuegoInvalidar(solicitar('/municipios', { metodo: 'POST', cuerpo }), ...MUESTRAN_MUNICIPIOS)
}

export function renombrarMunicipio(id, nombre) {
  const pedido = solicitar(`/municipios/${id}`, { metodo: 'PATCH', cuerpo: { nombre } })
  return yLuegoInvalidar(pedido, ...MUESTRAN_MUNICIPIOS)
}

export function desactivarMunicipio(id) {
  return yLuegoInvalidar(solicitar(`/municipios/${id}/desactivar`, { metodo: 'POST' }), ...MUESTRAN_MUNICIPIOS)
}

export function reactivarMunicipio(id) {
  return yLuegoInvalidar(solicitar(`/municipios/${id}/reactivar`, { metodo: 'POST' }), ...MUESTRAN_MUNICIPIOS)
}

export function listarDistritos({ municipioId, activo } = {}) {
  return consultarConCache(conConsulta('/distritos', { municipioId, activo }))
}

export function crearDistrito({ municipioId, nombre }) {
  return yLuegoInvalidar(solicitar('/distritos', { metodo: 'POST', cuerpo: { municipioId, nombre } }), '/distritos', '/municipios', '/establecimientos')
}

export function renombrarDistrito(id, nombre) {
  return yLuegoInvalidar(solicitar(`/distritos/${id}`, { metodo: 'PATCH', cuerpo: { nombre } }), '/distritos', '/municipios', '/establecimientos')
}

export function desactivarDistrito(id) {
  return yLuegoInvalidar(solicitar(`/distritos/${id}/desactivar`, { metodo: 'POST' }), '/distritos', '/municipios', '/establecimientos')
}

export function reactivarDistrito(id) {
  return yLuegoInvalidar(solicitar(`/distritos/${id}/reactivar`, { metodo: 'POST' }), '/distritos', '/municipios', '/establecimientos')
}

// ddrissId solo lo manda la Autoridad nacional (SPEC 60).
export function listarRedes({ activo, ddrissId } = {}) {
  return consultarConCache(conConsulta('/redes', { activo, ddrissId }))
}

export function obtenerRed(id) {
  return solicitar(`/redes/${id}`)
}

// Las opciones del formulario no se guardan en la caché: dependen de las otras redes, los municipios y las vacunas.
export function obtenerOpcionesRed() {
  return solicitar('/redes/opciones')
}

export function crearRed({ nombre, municipioIds }) {
  return yLuegoInvalidar(solicitar('/redes', { metodo: 'POST', cuerpo: { nombre, municipioIds } }), '/redes')
}

export function editarRed(id, cambios) {
  return yLuegoInvalidar(solicitar(`/redes/${id}`, { metodo: 'PATCH', cuerpo: cambios }), '/redes')
}

export function desactivarRed(id) {
  return yLuegoInvalidar(solicitar(`/redes/${id}/desactivar`, { metodo: 'POST' }), '/redes')
}

export function reactivarRed(id, datos) {
  return yLuegoInvalidar(solicitar(`/redes/${id}/reactivar`, { metodo: 'POST', cuerpo: datos }), '/redes')
}

export function listarEstablecimientos({ activo, municipioId, tipoEstablecimientoId } = {}) {
  return consultarConCache(conConsulta('/establecimientos', { activo, municipioId, tipoEstablecimientoId }))
}

export function obtenerEstablecimiento(id) {
  return solicitar(`/establecimientos/${id}`)
}

export function crearEstablecimiento(datos) {
  return yLuegoInvalidar(solicitar('/establecimientos', { metodo: 'POST', cuerpo: datos }), '/establecimientos')
}

// Solo los campos que cambiaron.
export function editarEstablecimiento(id, cambios) {
  return yLuegoInvalidar(solicitar(`/establecimientos/${id}`, { metodo: 'PATCH', cuerpo: cambios }), '/establecimientos')
}

export function desactivarEstablecimiento(id) {
  return yLuegoInvalidar(solicitar(`/establecimientos/${id}/desactivar`, { metodo: 'POST' }), '/establecimientos')
}

export function reactivarEstablecimiento(id) {
  return yLuegoInvalidar(solicitar(`/establecimientos/${id}/reactivar`, { metodo: 'POST' }), '/establecimientos')
}

export function listarTiposEstablecimiento() {
  return consultarConCache('/tipos-establecimiento')
}

// El catálogo de vacunas es nacional: no se filtra por DDRISS. Cada vacuna trae todas sus dosis, también las
// inactivas.
export function listarVacunas({ activa } = {}) {
  return solicitar(conConsulta('/vacunas', { activa }))
}

export function obtenerVacuna(id) {
  return solicitar(`/vacunas/${id}`)
}

export function crearVacuna(datos) {
  return solicitar('/vacunas', { metodo: 'POST', cuerpo: datos })
}

// Solo los campos que cambiaron.
export function editarVacuna(id, cambios) {
  return solicitar(`/vacunas/${id}`, { metodo: 'PATCH', cuerpo: cambios })
}

export function desactivarVacuna(id) {
  return solicitar(`/vacunas/${id}/desactivar`, { metodo: 'POST' })
}

export function reactivarVacuna(id) {
  return solicitar(`/vacunas/${id}/reactivar`, { metodo: 'POST' })
}

// Las funciones de dosis devuelven la vacuna completa, con la marca de "completa el esquema" ya recalculada.
export function agregarDosis(vacunaId, datos) {
  return solicitar(`/vacunas/${vacunaId}/dosis`, { metodo: 'POST', cuerpo: datos })
}

export function editarDosis(vacunaId, dosisId, cambios) {
  return solicitar(`/vacunas/${vacunaId}/dosis/${dosisId}`, { metodo: 'PATCH', cuerpo: cambios })
}

export function desactivarDosis(vacunaId, dosisId) {
  return solicitar(`/vacunas/${vacunaId}/dosis/${dosisId}/desactivar`, { metodo: 'POST' })
}

export function reactivarDosis(vacunaId, dosisId) {
  return solicitar(`/vacunas/${vacunaId}/dosis/${dosisId}/reactivar`, { metodo: 'POST' })
}

// El calendario es común; estado, fechaLimiteEnvio y cerradoEn son los de la DDRISS del usuario (null si el mes no
// está abierto en ella).
export function listarPeriodos({ anio, estado } = {}) {
  return consultarConCache(conConsulta('/periodos', { anio, estado }))
}

// Agrega al calendario los meses que falten del año, sin abrir ninguno.
export function crearAnioPeriodos(anio) {
  return yLuegoInvalidar(solicitar('/periodos', { metodo: 'POST', cuerpo: { anio } }), '/periodos')
}

export function abrirPeriodo(id, fechaLimiteEnvio) {
  return yLuegoInvalidar(solicitar(`/periodos/${id}/abrir`, { metodo: 'POST', cuerpo: { fechaLimiteEnvio } }), '/periodos')
}

export function cambiarFechaLimite(id, fechaLimiteEnvio) {
  return yLuegoInvalidar(solicitar(`/periodos/${id}`, { metodo: 'PATCH', cuerpo: { fechaLimiteEnvio } }), '/periodos')
}

// Los 20 grupos y los municipios del departamento sede de la DDRISS, cada uno con su población del año por grupo.
export function consultarPoblacion(anio) {
  return solicitar(conConsulta('/poblaciones-objetivo', { anio }))
}

// Crea o corrige los grupos que vienen; los demás no cambian. Sin fuente, las filas existentes conservan la suya.
export function guardarPoblacion(municipioId, anio, { fuente, grupos }) {
  const cuerpo = fuente === undefined ? { grupos } : { fuente, grupos }
  return solicitar(`/poblaciones-objetivo/${municipioId}/${anio}`, { metodo: 'PUT', cuerpo })
}

const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
// El navegador no siempre sabe el tipo de un .xlsx (en Windows sin Excel llega vacío): se manda siempre el de Excel.
const comoXlsx = (archivo) => new Blob([archivo], { type: TIPO_XLSX })
// { fila: municipioId } de las filas cuyo nombre no se reconoció; sin ninguna, no se manda.
const textoAsignaciones = (asignaciones = {}) =>
  Object.keys(asignaciones).length > 0 ? JSON.stringify(asignaciones) : undefined

// La vista previa del Excel de población (SPEC 82): no escribe nada, aunque el archivo tenga errores.
export function revisarImportacionPoblacion(anio, archivo, asignaciones) {
  const ruta = conConsulta('/poblaciones-objetivo/importaciones/vista-previa', {
    anio,
    asignaciones: textoAsignaciones(asignaciones),
  })
  return solicitar(ruta, { metodo: 'POST', subir: comoXlsx(archivo) })
}

// Vuelve a revisar el mismo archivo y guarda todo o nada. Sin fuente, las filas existentes conservan la suya.
export function importarPoblacion(anio, archivo, fuente, asignaciones) {
  const ruta = conConsulta('/poblaciones-objetivo/importaciones', {
    anio,
    fuente,
    asignaciones: textoAsignaciones(asignaciones),
  })
  return solicitar(ruta, { metodo: 'POST', subir: comoXlsx(archivo) })
}
