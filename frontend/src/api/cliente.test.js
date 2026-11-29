import {
  alPerderSesion, descargar, ErrorApi, ESPERA_MAXIMA_MS, leerUltimaPeticion, refrescar, solicitar,
} from './cliente.js'
import {
  descargarAcumuladoAnualExcel, descargarAcumuladoAnualPdf, descargarInformeExcel, descargarInformePdf,
  obtenerAcumuladoAnual,
} from './informes.js'
import { borrarSesion, guardarSesion, leerSesion, leerTokenGuardado } from './sesion.js'
import { importarPoblacion, revisarImportacionPoblacion } from './catalogos.js'

function crearToken(payload) {
  const codificar = (objeto) =>
    btoa(JSON.stringify(objeto)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${codificar({ alg: 'HS256', typ: 'JWT' })}.${codificar(payload)}.firma`
}

// `renovacion` distingue el token renovado de la misma cuenta.
function crearSesion(sub = '7', renovacion = 0) {
  return {
    token: crearToken({ sub, rol: 'ADMINISTRADOR', renovacion, exp: Math.floor(Date.now() / 1000) + 3600 }),
    usuario: { id: Number(sub), nombreUsuario: 'jperez', rol: 'ADMINISTRADOR', permisos: [], empleado: {} },
  }
}

function respuestaJson(status, cuerpo) {
  return { status, ok: status >= 200 && status < 300, json: async () => cuerpo }
}

const ERROR_401 = { error: { codigo: 'SESION_CERRADA', mensaje: 'Su sesión se cerró. Inicie sesión de nuevo.' } }
const ERROR_VENCIDA = { error: { codigo: 'SESION_VENCIDA', mensaje: 'Su sesión venció. Inicie sesión de nuevo.' } }

let quitarManejador

beforeEach(() => {
  sessionStorage.clear()
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  quitarManejador?.()
  quitarManejador = undefined
  vi.unstubAllGlobals()
})

test('un 401 con sesión guardada llama al manejador con el ErrorApi y lo lanza', async () => {
  guardarSesion(crearSesion())
  const manejador = vi.fn()
  quitarManejador = alPerderSesion(manejador)
  fetch.mockResolvedValue(respuestaJson(401, ERROR_401))

  const error = await solicitar('/algo').catch((e) => e)

  expect(error).toBeInstanceOf(ErrorApi)
  expect(error).toMatchObject({ status: 401, codigo: 'SESION_CERRADA', mensaje: ERROR_401.error.mensaje })
  expect(manejador).toHaveBeenCalledTimes(1)
  expect(manejador).toHaveBeenCalledWith(error)
})

test('un 401 sin sesión guardada (como el de /auth/login) no llama al manejador', async () => {
  const manejador = vi.fn()
  quitarManejador = alPerderSesion(manejador)
  fetch.mockResolvedValue(
    respuestaJson(401, { error: { codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Usuario o contraseña incorrectos.' } }),
  )

  await expect(solicitar('/auth/login', { metodo: 'POST', cuerpo: {} })).rejects.toMatchObject({
    status: 401,
    codigo: 'CREDENCIALES_INVALIDAS',
  })
  expect(manejador).not.toHaveBeenCalled()
})

test('un error con más datos que `error` los conserva en `datos`; sin ellos, no lo trae', async () => {
  const validacion = { errores: 1, advertencias: 0, corregidos: 0, resultados: [] }
  fetch.mockResolvedValueOnce(
    respuestaJson(422, { error: { codigo: 'REPORTE_CON_ERRORES', mensaje: 'Tiene errores.' }, validacion }),
  )
  fetch.mockResolvedValueOnce(respuestaJson(409, { error: { codigo: 'PERIODO_CERRADO', mensaje: 'El mes ya está cerrado.' } }))

  const conDatos = await solicitar('/reportes/1/transiciones', { metodo: 'POST', cuerpo: {} }).catch((e) => e)
  const sinDatos = await solicitar('/reportes/1/transiciones', { metodo: 'POST', cuerpo: {} }).catch((e) => e)

  expect(conDatos).toMatchObject({ status: 422, codigo: 'REPORTE_CON_ERRORES', datos: { validacion } })
  expect(sinDatos.datos).toBeUndefined()
})

test('un 401 cuando el token guardado ya no es el que se envió no llama al manejador', async () => {
  guardarSesion(crearSesion('7'))
  const manejador = vi.fn()
  quitarManejador = alPerderSesion(manejador)
  fetch.mockImplementation(async () => {
    // Mientras la petición está en curso, la sesión se cierra o se reemplaza.
    guardarSesion(crearSesion('8'))
    return respuestaJson(401, ERROR_401)
  })

  await expect(solicitar('/algo')).rejects.toBeInstanceOf(ErrorApi)
  expect(manejador).not.toHaveBeenCalled()
})

test('un 401 después de borrar la sesión no llama al manejador', async () => {
  guardarSesion(crearSesion())
  const manejador = vi.fn()
  quitarManejador = alPerderSesion(manejador)
  fetch.mockImplementation(async () => {
    borrarSesion()
    return respuestaJson(401, ERROR_401)
  })

  await expect(solicitar('/auth/logout', { metodo: 'POST', cuerpo: { motivo: 'MANUAL' } })).rejects.toBeInstanceOf(
    ErrorApi,
  )
  expect(manejador).not.toHaveBeenCalled()
})

test.each([
  [403, 'SIN_PERMISO'],
  [422, 'REGLA_NEGOCIO'],
])('un %i no llama al manejador', async (status, codigo) => {
  guardarSesion(crearSesion())
  const manejador = vi.fn()
  quitarManejador = alPerderSesion(manejador)
  fetch.mockResolvedValue(respuestaJson(status, { error: { codigo, mensaje: 'No permitido.' } }))

  await expect(solicitar('/algo')).rejects.toMatchObject({ status, codigo })
  expect(manejador).not.toHaveBeenCalled()
})

describe('403 CAMBIO_CONTRASENA_REQUERIDO (contraseña restablecida por el administrador)', () => {
  const ERROR_CAMBIO = {
    error: { codigo: 'CAMBIO_CONTRASENA_REQUERIDO', mensaje: 'Debe cambiar su contraseña temporal antes de continuar.' },
  }

  test('con sesión guardada llama al manejador con el ErrorApi y lo lanza', async () => {
    guardarSesion(crearSesion())
    const manejador = vi.fn()
    quitarManejador = alPerderSesion(manejador)
    fetch.mockResolvedValue(respuestaJson(403, ERROR_CAMBIO))

    const error = await solicitar('/usuarios').catch((e) => e)

    expect(error).toMatchObject({ status: 403, codigo: 'CAMBIO_CONTRASENA_REQUERIDO' })
    expect(manejador).toHaveBeenCalledTimes(1)
    expect(manejador).toHaveBeenCalledWith(error)
  })

  test('sin sesión guardada no llama al manejador', async () => {
    const manejador = vi.fn()
    quitarManejador = alPerderSesion(manejador)
    fetch.mockResolvedValue(respuestaJson(403, ERROR_CAMBIO))

    await expect(solicitar('/usuarios')).rejects.toMatchObject({ status: 403 })
    expect(manejador).not.toHaveBeenCalled()
  })

  test('cuando el token guardado ya no es el que se envió no llama al manejador', async () => {
    guardarSesion(crearSesion('7'))
    const manejador = vi.fn()
    quitarManejador = alPerderSesion(manejador)
    fetch.mockImplementation(async () => {
      guardarSesion(crearSesion('8'))
      return respuestaJson(403, ERROR_CAMBIO)
    })

    await expect(solicitar('/usuarios')).rejects.toBeInstanceOf(ErrorApi)
    expect(manejador).not.toHaveBeenCalled()
  })
})

test('la función que devuelve alPerderSesion quita el registro', async () => {
  guardarSesion(crearSesion())
  const manejador = vi.fn()
  alPerderSesion(manejador)()
  fetch.mockResolvedValue(respuestaJson(401, ERROR_401))

  await expect(solicitar('/algo')).rejects.toBeInstanceOf(ErrorApi)
  expect(manejador).not.toHaveBeenCalled()
})

test('envía el token de la sesión en Authorization', async () => {
  const sesion = crearSesion()
  guardarSesion(sesion)
  fetch.mockResolvedValue({ status: 204, ok: true, json: async () => null })

  await solicitar('/auth/logout', { metodo: 'POST', cuerpo: { motivo: 'MANUAL' } })

  const [, opciones] = fetch.mock.calls[0]
  expect(opciones.headers.Authorization).toBe(`Bearer ${sesion.token}`)
  expect(JSON.parse(opciones.body)).toEqual({ motivo: 'MANUAL' })
})

test('sin respuesta en ESPERA_MAXIMA_MS cancela la petición y lo dice', async () => {
  vi.useFakeTimers()
  try {
    fetch.mockImplementation(
      (url, { signal }) =>
        new Promise((resolver, rechazar) => signal.addEventListener('abort', () => rechazar(new DOMException('', 'AbortError')))),
    )
    const pedido = solicitar('/reportes')
    const resultado = expect(pedido).rejects.toMatchObject({
      codigo: 'SIN_RESPUESTA',
      mensaje: 'El servidor tardó demasiado en responder. Intente de nuevo.',
    })
    await vi.advanceTimersByTimeAsync(ESPERA_MAXIMA_MS)
    await resultado
  } finally {
    vi.useRealTimers()
  }
})

test('un fallo de red antes del límite sigue siendo SIN_CONEXION', async () => {
  fetch.mockRejectedValue(new TypeError('Failed to fetch'))
  await expect(solicitar('/reportes')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' })
})

test('toda petición va con credentials: include, para guardar y mandar la cookie', async () => {
  fetch.mockResolvedValue(respuestaJson(200, {}))
  await solicitar('/roles')
  await refrescar().catch(() => {})
  expect(fetch.mock.calls.map(([, opciones]) => opciones.credentials)).toEqual(['include', 'include'])
})

describe('renovación con POST /auth/refrescar', () => {
  const vencida = crearSesion('7')
  const renovada = crearSesion('7', 1)

  // /auth/refrescar devuelve `refresco` (o lo lanza si es un Error); el resto responde 401 SESION_VENCIDA con el token
  // vencido y 200 con cualquier otro.
  function simularApi(refresco) {
    fetch.mockImplementation(async (url, { headers }) => {
      if (url.endsWith('/auth/refrescar')) {
        if (refresco instanceof Error) throw refresco
        return refresco
      }
      return headers.Authorization === `Bearer ${vencida.token}`
        ? respuestaJson(401, ERROR_VENCIDA)
        : respuestaJson(200, { ok: true })
    })
  }
  const llamadasA = (ruta) => fetch.mock.calls.filter(([url]) => url.endsWith(ruta))

  test('un 401 SESION_VENCIDA renueva, guarda la sesión nueva y repite la petición con el token nuevo', async () => {
    guardarSesion(vencida)
    simularApi(respuestaJson(200, renovada))

    expect(await solicitar('/reportes')).toEqual({ ok: true })
    expect(leerSesion()).toEqual(renovada)
    expect(llamadasA('/auth/refrescar')).toHaveLength(1)
    expect(llamadasA('/auth/refrescar')[0][1].headers.Authorization).toBeUndefined()
    expect(llamadasA('/reportes').map(([, opciones]) => opciones.headers.Authorization)).toEqual([
      `Bearer ${vencida.token}`,
      `Bearer ${renovada.token}`,
    ])
  })

  test('dos peticiones vencidas a la vez hacen un solo refresco', async () => {
    guardarSesion(vencida)
    simularApi(respuestaJson(200, renovada))

    await Promise.all([solicitar('/reportes'), solicitar('/roles')])
    expect(llamadasA('/auth/refrescar')).toHaveLength(1)
    expect(llamadasA('/reportes')).toHaveLength(2)
    expect(llamadasA('/roles')).toHaveLength(2)
  })

  test('si el token ya cambió (otra petición renovó), repite con el actual sin renovar', async () => {
    guardarSesion(vencida)
    fetch.mockImplementation(async (url, { headers }) => {
      if (headers.Authorization === `Bearer ${vencida.token}`) {
        guardarSesion(renovada)
        return respuestaJson(401, ERROR_VENCIDA)
      }
      return respuestaJson(200, { ok: true })
    })

    expect(await solicitar('/reportes')).toEqual({ ok: true })
    expect(llamadasA('/auth/refrescar')).toHaveLength(0)
    expect(fetch.mock.calls[1][1].headers.Authorization).toBe(`Bearer ${renovada.token}`)
  })

  test('un refresco que falla con 401 no repite y llama al manejador con su error', async () => {
    guardarSesion(vencida)
    const manejador = vi.fn()
    quitarManejador = alPerderSesion(manejador)
    const jornada = { error: { codigo: 'JORNADA_TERMINADA', mensaje: 'Terminó su jornada. Inicie sesión de nuevo.' } }
    simularApi(respuestaJson(401, jornada))

    const error = await solicitar('/reportes').catch((e) => e)

    expect(error).toMatchObject({ status: 401, codigo: 'JORNADA_TERMINADA' })
    expect(manejador).toHaveBeenCalledTimes(1)
    expect(manejador).toHaveBeenCalledWith(error)
    expect(llamadasA('/reportes')).toHaveLength(1)
  })

  test('un refresco que falla por la red no repite ni llama al manejador', async () => {
    guardarSesion(vencida)
    const manejador = vi.fn()
    quitarManejador = alPerderSesion(manejador)
    simularApi(new TypeError('Failed to fetch'))

    await expect(solicitar('/reportes')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' })
    expect(manejador).not.toHaveBeenCalled()
    expect(llamadasA('/reportes')).toHaveLength(1)
    expect(leerTokenGuardado()).toBe(vencida.token)
  })

  test('otro 401 no intenta renovar', async () => {
    guardarSesion(vencida)
    quitarManejador = alPerderSesion(vi.fn())
    fetch.mockResolvedValue(respuestaJson(401, ERROR_401))

    await expect(solicitar('/reportes')).rejects.toMatchObject({ codigo: 'SESION_CERRADA' })
    expect(llamadasA('/auth/refrescar')).toHaveLength(0)
  })

  test('un SESION_VENCIDA de /auth/login no intenta renovar', async () => {
    guardarSesion(vencida)
    quitarManejador = alPerderSesion(vi.fn())
    fetch.mockResolvedValue(respuestaJson(401, ERROR_VENCIDA))

    await expect(solicitar('/auth/login', { metodo: 'POST', cuerpo: {} })).rejects.toBeInstanceOf(ErrorApi)
    expect(llamadasA('/auth/refrescar')).toHaveLength(0)
  })

  test('un refresco que trae otra cuenta lanza SESION_OTRA_CUENTA y no cambia la sesión guardada', async () => {
    guardarSesion(vencida)
    fetch.mockResolvedValue(respuestaJson(200, crearSesion('8')))

    await expect(refrescar()).rejects.toMatchObject({ status: 401, codigo: 'SESION_OTRA_CUENTA' })
    expect(leerSesion()).toEqual(vencida)
  })

  test('sin sesión en memoria (al recargar), el refresco guarda la que llega', async () => {
    fetch.mockResolvedValue(respuestaJson(200, renovada))

    expect(await refrescar()).toEqual(renovada)
    expect(leerSesion()).toEqual(renovada)
  })

  test('un refresco correcto actualiza la hora de la última petición', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date('2026-10-29T10:00:00Z'))
      fetch.mockResolvedValue(respuestaJson(200, renovada))
      await refrescar()
      expect(leerUltimaPeticion()).toBe(new Date('2026-10-29T10:00:00Z').getTime())
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('descargar un archivo (SPEC 64)', () => {
  const sesion = crearSesion('7')
  const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  const archivo = new Blob(['PK'], { type: XLSX })
  const respuestaArchivo = (disposicion = 'attachment; filename="informe-total-2026-01-a-2026-08.xlsx"') => ({
    status: 200,
    ok: true,
    headers: new Headers(disposicion ? { 'Content-Type': XLSX, 'Content-Disposition': disposicion } : {}),
    blob: async () => archivo,
    json: async () => {
      throw new Error('un archivo no se lee como JSON')
    },
  })

  test('devuelve el archivo y el nombre de Content-Disposition, con el token de la sesión', async () => {
    guardarSesion(sesion)
    fetch.mockResolvedValue(respuestaArchivo())

    expect(await descargar('/informes/produccion/excel?informe=total')).toEqual({
      blob: archivo,
      nombre: 'informe-total-2026-01-a-2026-08.xlsx',
    })
    const [url, opciones] = fetch.mock.calls[0]
    expect(url.endsWith('/informes/produccion/excel?informe=total')).toBe(true)
    expect(opciones.headers.Authorization).toBe(`Bearer ${sesion.token}`)
    expect(opciones.credentials).toBe('include')
  })

  test('sin Content-Disposition, el nombre es null', async () => {
    guardarSesion(sesion)
    fetch.mockResolvedValue(respuestaArchivo(null))

    expect((await descargar('/informes/produccion/excel')).nombre).toBeNull()
  })

  test('un error JSON se lanza como ErrorApi, como en solicitar', async () => {
    guardarSesion(sesion)
    fetch.mockResolvedValue(respuestaJson(404, {
      error: { codigo: 'NO_ENCONTRADO', mensaje: 'El mes final no está habilitado en la DDRISS.' },
    }))

    const error = await descargar('/informes/produccion/excel').catch((e) => e)
    expect(error).toBeInstanceOf(ErrorApi)
    expect(error).toMatchObject({ status: 404, codigo: 'NO_ENCONTRADO' })
  })

  test('con la sesión vencida renueva una vez y repite la descarga con el token nuevo', async () => {
    const renovada = crearSesion('7', 1)
    guardarSesion(sesion)
    fetch.mockImplementation(async (url, { headers }) => {
      if (url.endsWith('/auth/refrescar')) return respuestaJson(200, renovada)
      return headers.Authorization === `Bearer ${sesion.token}` ? respuestaJson(401, ERROR_VENCIDA) : respuestaArchivo()
    })

    expect((await descargar('/informes/produccion/excel')).blob).toBe(archivo)
    const descargas = fetch.mock.calls.filter(([url]) => url.includes('/informes/produccion/excel'))
    expect(descargas.map(([, opciones]) => opciones.headers.Authorization)).toEqual([
      `Bearer ${sesion.token}`,
      `Bearer ${renovada.token}`,
    ])
    expect(fetch.mock.calls.filter(([url]) => url.endsWith('/auth/refrescar'))).toHaveLength(1)
  })

  test('descargarInformeExcel pide el mismo informe que obtenerInforme, con su agrupación', async () => {
    guardarSesion(sesion)
    fetch.mockResolvedValue(respuestaArchivo())

    await descargarInformeExcel({
      informe: 'total', desde: '2026-01', hasta: '2026-08', municipioIds: [1, 4], incluirAprobados: true,
      agrupacion: 'sexo',
    })
    const url = new URL(fetch.mock.calls[0][0], 'http://localhost')
    expect(url.pathname.endsWith('/informes/produccion/excel')).toBe(true)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      informe: 'total', desde: '2026-01', hasta: '2026-08', municipioIds: '1,4', incluirAprobados: 'true',
      agrupacion: 'sexo',
    })
  })

  test('descargarInformePdf pide el mismo informe en /informes/produccion/pdf (SPEC 65)', async () => {
    guardarSesion(sesion)
    fetch.mockResolvedValue(respuestaArchivo('attachment; filename="informe-total-2026-01-a-2026-08.pdf"'))

    const { nombre } = await descargarInformePdf({ informe: 'total', desde: '2026-01', hasta: '2026-08', redId: 3 })
    const url = new URL(fetch.mock.calls[0][0], 'http://localhost')
    expect(url.pathname.endsWith('/informes/produccion/pdf')).toBe(true)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      informe: 'total', desde: '2026-01', hasta: '2026-08', redId: '3',
    })
    expect(nombre).toBe('informe-total-2026-01-a-2026-08.pdf')
  })

  test('obtenerAcumuladoAnual y sus descargas piden /informes/acumulado-anual con anio y los recortes', async () => {
    guardarSesion(sesion)
    fetch.mockImplementation((ruta) => Promise.resolve(
      ruta.includes('/excel') || ruta.includes('/pdf')
        ? respuestaArchivo('attachment; filename="informe-acumulado-anual-2026.xlsx"')
        : respuestaJson(200, { informe: 'acumulado-anual' }),
    ))
    const pedido = { anio: 2026, nivel: 'distrito', municipioIds: [1, 4], incluirAprobados: false, ddrissId: 2 }

    expect(await obtenerAcumuladoAnual(pedido)).toEqual({ informe: 'acumulado-anual' })
    await descargarAcumuladoAnualExcel(pedido)
    await descargarAcumuladoAnualPdf({ anio: 2026, incluirAprobados: true })
    const urls = fetch.mock.calls.map(([ruta]) => new URL(ruta, 'http://localhost'))
      .filter((u) => u.pathname.includes('/informes/acumulado-anual'))
    expect(urls.map((u) => u.pathname.replace(/.*\/informes/, '/informes'))).toEqual([
      '/informes/acumulado-anual', '/informes/acumulado-anual/excel', '/informes/acumulado-anual/pdf',
    ])
    expect(Object.fromEntries(urls[0].searchParams)).toEqual({
      anio: '2026', nivel: 'distrito', municipioIds: '1,4', ddrissId: '2',
    })
    expect(Object.fromEntries(urls[2].searchParams)).toEqual({ anio: '2026', incluirAprobados: 'true' })
  })
})

describe('subir un archivo (SPEC 82)', () => {
  const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  const ruta = () => new URL(fetch.mock.calls.at(-1)[0], 'http://x')
  const opcionesDe = () => fetch.mock.calls.at(-1)[1]

  test('solicitar con subir manda el Blob tal cual, con su tipo y sin JSON.stringify', async () => {
    guardarSesion(crearSesion('7'))
    fetch.mockResolvedValue(respuestaJson(200, { ok: true }))
    const archivo = new Blob(['PK'], { type: XLSX })

    expect(await solicitar('/subida', { metodo: 'POST', subir: archivo })).toEqual({ ok: true })
    expect(opcionesDe().body).toBe(archivo)
    expect(opcionesDe().headers['Content-Type']).toBe(XLSX)
    expect(opcionesDe().method).toBe('POST')
  })

  test('la vista previa y la importación mandan un .xlsx aunque el navegador no sepa el tipo', async () => {
    guardarSesion(crearSesion('7'))
    fetch.mockResolvedValue(respuestaJson(200, {}))
    const sinTipo = new File(['PK'], 'Poblacion 2026.xlsx')

    await revisarImportacionPoblacion(2026, sinTipo, {})
    expect(ruta().pathname.endsWith('/poblaciones-objetivo/importaciones/vista-previa')).toBe(true)
    expect([...ruta().searchParams]).toEqual([['anio', '2026']])
    expect(opcionesDe().body.type).toBe(XLSX)
    expect(opcionesDe().headers['Content-Type']).toBe(XLSX)

    await importarPoblacion(2026, sinTipo, 'Poblacion 2026.xlsx', { 9: 7 })
    expect(ruta().pathname.endsWith('/poblaciones-objetivo/importaciones')).toBe(true)
    expect(Object.fromEntries(ruta().searchParams)).toEqual({
      anio: '2026', fuente: 'Poblacion 2026.xlsx', asignaciones: '{"9":7}',
    })
  })

  test('una fuente vacía no se manda', async () => {
    guardarSesion(crearSesion('7'))
    fetch.mockResolvedValue(respuestaJson(200, {}))
    await importarPoblacion(2026, new Blob(['PK']), '')
    expect([...ruta().searchParams]).toEqual([['anio', '2026']])
  })
})
