import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { importarPoblacion, revisarImportacionPoblacion } from '@/api/catalogos.js'
import { ErrorApi } from '@/api/cliente.js'
import DialogoImportarPoblacion from './DialogoImportarPoblacion.jsx'

vi.mock('@/api/catalogos.js', () => ({
  revisarImportacionPoblacion: vi.fn(),
  importarPoblacion: vi.fn(),
}))

const ARCHIVO = new File(['PK'], 'Poblacion 2026 DDRISS SAN MARCOS.xlsx')
const GRUPOS = [
  { codigo: 'MENOR_1', descripcion: 'Menores de 1 año' },
  { codigo: 'TOTAL', descripcion: 'Población total' },
]
const SAN_MARCOS = { id: 1, codigoIne: '1201', nombre: 'San Marcos' }
const TACANA = { id: 7, codigoIne: '1207', nombre: 'Tacaná' }

const fila = (numero, municipio, grupos, cambios = {}) => ({
  fila: numero,
  nombreEnArchivo: municipio?.nombre.toUpperCase() ?? 'SN MARCOS',
  municipio,
  sinReconocer: false,
  asignado: false,
  grupos,
  errores: [],
  ...cambios,
})

const vistaPrevia = (cambios = {}) => ({
  anio: 2026,
  anioDelArchivo: 2026,
  grupos: GRUPOS,
  columnasIgnoradas: ['Embarazos Esperados'],
  filas: [
    fila(7, SAN_MARCOS, { MENOR_1: { cantidad: 870, anterior: 1450 }, TOTAL: { cantidad: 52004, anterior: null } }),
    fila(8, TACANA, { MENOR_1: { cantidad: 1699, anterior: 1699 }, TOTAL: { cantidad: 85864, anterior: null } }),
  ],
  municipiosSinFila: [],
  errores: [],
  avisos: [],
  resumen: { nuevos: 2, cambian: 1, iguales: 1 },
  ...cambios,
})

// La fila 7 con un nombre que no se reconoce; San Marcos queda como faltante.
const vistaSinReconocer = () =>
  vistaPrevia({
    filas: [
      fila(7, null, { MENOR_1: { cantidad: 870, anterior: null }, TOTAL: { cantidad: 52004, anterior: null } }, {
        sinReconocer: true,
        errores: [{ fila: 7, columna: 'B', mensaje: 'No se reconoce el municipio «SN MARCOS»: elíjalo.' }],
      }),
      vistaPrevia().filas[1],
    ],
    municipiosSinFila: [SAN_MARCOS],
    errores: [{ fila: null, columna: null, mensaje: 'Falta el municipio San Marcos.' }],
  })

const vistaAsignada = () =>
  vistaPrevia({
    filas: [
      { ...vistaSinReconocer().filas[0], municipio: SAN_MARCOS, asignado: true, errores: [] },
      vistaPrevia().filas[1],
    ],
  })

const alImportar = vi.fn()
const alCerrar = vi.fn()

function montar() {
  render(<DialogoImportarPoblacion anio={2026} alImportar={alImportar} alCerrar={alCerrar} />)
}

const elegirArchivo = (archivo = ARCHIVO) =>
  fireEvent.change(screen.getByLabelText('Archivo (.xlsx)'), { target: { files: [archivo] } })
const botonRevisar = () => screen.getByRole('button', { name: 'Revisar' })
const botonConfirmar = () => screen.getByRole('button', { name: 'Confirmar importación' })

async function revisar() {
  elegirArchivo()
  fireEvent.click(botonRevisar())
  await screen.findByRole('table', { name: 'Vista previa de la población' })
}

beforeEach(() => {
  vi.clearAllMocks()
  revisarImportacionPoblacion.mockResolvedValue(vistaPrevia())
})

test('«Revisar» pide la vista previa con el año y el archivo; la fuente toma el nombre del archivo', async () => {
  montar()
  expect(botonRevisar().disabled).toBe(true)
  expect(botonConfirmar().disabled).toBe(true)

  await revisar()

  expect(revisarImportacionPoblacion).toHaveBeenCalledWith(2026, ARCHIVO, {})
  expect(screen.getByLabelText(/Fuente/).value).toBe('Poblacion 2026 DDRISS SAN MARCOS.xlsx')
  expect(botonConfirmar().disabled).toBe(false)
})

test('la vista previa muestra las cantidades, la anterior tachada si cambia y el resumen', async () => {
  montar()
  await revisar()

  const tabla = screen.getByRole('table', { name: 'Vista previa de la población' })
  expect(within(tabla).getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
    'Fila', 'Municipio', 'Menores de 1 año', 'Población total',
  ])
  const sanMarcos = within(tabla).getByText('San Marcos').closest('tr')
  expect(within(sanMarcos).getByLabelText('Antes 1,450').tagName).toBe('S')
  expect(sanMarcos.textContent).toContain('870')
  // Una cantidad igual a la anterior no se marca.
  expect(within(within(tabla).getByText('Tacaná').closest('tr')).queryByLabelText(/^Antes/)).toBeNull()
  expect(screen.getByLabelText('Resumen de la importación').textContent).toBe(
    '2 nuevos · 1 cambian · 1 iguales · No se importa: Embarazos Esperados',
  )
})

test('los avisos y los errores se muestran, y con errores no se puede confirmar', async () => {
  revisarImportacionPoblacion.mockResolvedValue(
    vistaPrevia({
      avisos: ['El título del archivo dice 2025 y se importa a 2026.'],
      filas: [
        fila(7, SAN_MARCOS, {
          MENOR_1: { cantidad: null, anterior: 1450 }, TOTAL: { cantidad: 52004, anterior: null },
        }, {
          errores: [{ fila: 7, columna: 'C', mensaje: 'La cantidad de «<1 año» no es un número.' }],
        }),
      ],
      errores: [{ fila: null, columna: null, mensaje: 'Falta el municipio Tacaná.' }],
    }),
  )
  montar()
  await revisar()

  expect(screen.getByText('El título del archivo dice 2025 y se importa a 2026.')).toBeTruthy()
  expect(screen.getByText('Falta el municipio Tacaná.')).toBeTruthy()
  expect(screen.getByRole('list', { name: 'Errores de la fila 7' }).textContent).toBe(
    'Columna C: La cantidad de «<1 año» no es un número.',
  )
  expect(screen.getByLabelText('Resumen de la importación').textContent).toContain('Corrija los errores')
  expect(botonConfirmar().disabled).toBe(true)
})

test('confirmar importa con la fuente y avisa a la página', async () => {
  importarPoblacion.mockResolvedValue({ anio: 2026, creados: 2, actualizados: 1, sinCambios: 1 })
  montar()
  await revisar()
  fireEvent.change(screen.getByLabelText(/Fuente/), { target: { value: 'Estadística 2026' } })
  fireEvent.click(botonConfirmar())

  const conteo = { anio: 2026, creados: 2, actualizados: 1, sinCambios: 1 }
  await waitFor(() => expect(alImportar).toHaveBeenCalledWith(conteo))
  expect(importarPoblacion).toHaveBeenCalledWith(2026, ARCHIVO, 'Estadística 2026', {})
})

test('una fuente de más de 150 caracteres muestra su error y no importa', async () => {
  montar()
  await revisar()
  fireEvent.change(screen.getByLabelText(/Fuente/), { target: { value: 'x'.repeat(151) } })
  fireEvent.click(botonConfirmar())

  expect(screen.getByLabelText(/Fuente/).getAttribute('aria-invalid')).toBe('true')
  expect(importarPoblacion).not.toHaveBeenCalled()
})

test('un 422 IMPORTACION_CON_ERRORES muestra el error y vuelve a pedir la vista previa', async () => {
  importarPoblacion.mockRejectedValue(
    new ErrorApi(422, 'IMPORTACION_CON_ERRORES', 'El archivo tiene errores. Corríjalos y vuelva a revisarlo.'),
  )
  montar()
  await revisar()
  revisarImportacionPoblacion.mockResolvedValue(vistaSinReconocer())
  fireEvent.click(botonConfirmar())

  expect(await screen.findByText('El archivo tiene errores. Corríjalos y vuelva a revisarlo.')).toBeTruthy()
  await screen.findByText('Falta el municipio San Marcos.')
  expect(revisarImportacionPoblacion).toHaveBeenCalledTimes(2)
  expect(alImportar).not.toHaveBeenCalled()
  expect(botonConfirmar().disabled).toBe(true)
})

test('«Cancelar» cierra sin importar', async () => {
  montar()
  await revisar()
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

  expect(alCerrar).toHaveBeenCalledTimes(1)
  expect(importarPoblacion).not.toHaveBeenCalled()
})

test('elegir otro archivo vuelve al paso 1, sin vista previa', async () => {
  montar()
  await revisar()
  elegirArchivo(new File(['PK'], 'otro.xlsx'))

  expect(screen.queryByRole('table', { name: 'Vista previa de la población' })).toBeNull()
  expect(screen.getByLabelText(/Fuente/).value).toBe('otro.xlsx')
  expect(botonConfirmar().disabled).toBe(true)
})

test('una fila sin reconocer se asigna con el selector; vuelve a revisar y lo manda al confirmar', async () => {
  revisarImportacionPoblacion.mockResolvedValueOnce(vistaSinReconocer()).mockResolvedValueOnce(vistaAsignada())
  importarPoblacion.mockResolvedValue({ anio: 2026, creados: 4, actualizados: 0, sinCambios: 0 })
  montar()
  await revisar()

  expect(screen.getByText('En el Excel: «SN MARCOS»')).toBeTruthy()
  expect(botonConfirmar().disabled).toBe(true)
  fireEvent.click(screen.getByRole('combobox', { name: 'Municipio de la fila 7' }))
  fireEvent.click(within(screen.getByRole('listbox')).getByText('San Marcos'))

  await waitFor(() => expect(revisarImportacionPoblacion).toHaveBeenLastCalledWith(2026, ARCHIVO, { 7: 1 }))
  await waitFor(() => expect(botonConfirmar().disabled).toBe(false))
  expect(screen.getByRole('combobox', { name: 'Municipio de la fila 7' }).textContent).toContain('San Marcos')

  fireEvent.click(botonConfirmar())
  await waitFor(() => expect(importarPoblacion).toHaveBeenCalledWith(2026, ARCHIVO, ARCHIVO.name, { 7: 1 }))
})
