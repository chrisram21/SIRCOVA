import { Fragment, useState } from 'react'
import { FileSearch, Info } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { importarPoblacion, revisarImportacionPoblacion } from '@/api/catalogos.js'
import { mensajeDeError } from '@/api/cliente.js'
import { AvisoError } from '@/componentes/Avisos.jsx'
import SelectorConBusqueda from '@/componentes/SelectorConBusqueda.jsx'
import { validarFuentePoblacion } from '@/validaciones/campos.js'

const formatoCantidad = new Intl.NumberFormat('es-GT')
const SIN_ASIGNAR = 'sin-asignar'

const textoResumen = ({ nuevos, cambian, iguales }) => `${nuevos} nuevos · ${cambian} cambian · ${iguales} iguales`
const hayErrores = (vista) => vista.errores.length > 0 || vista.filas.some((f) => f.errores.length > 0)

// Las opciones para una fila sin reconocer: los municipios que ninguna fila trae y el que ya tiene asignado.
function opcionesDeFila(fila, municipiosSinFila) {
  const municipios = fila.asignado ? [fila.municipio, ...municipiosSinFila] : municipiosSinFila
  return [
    { valor: SIN_ASIGNAR, texto: 'Sin asignar', fija: true },
    ...municipios.map((m) => ({ valor: String(m.id), texto: m.nombre, detalle: m.codigoIne })),
  ]
}

function CeldaCantidad({ grupo }) {
  if (!grupo || grupo.cantidad === null) return <span className="text-destructive">—</span>
  const cambia = grupo.anterior !== null && grupo.anterior !== grupo.cantidad
  return (
    <span className="flex flex-col items-end">
      <span>{formatoCantidad.format(grupo.cantidad)}</span>
      {cambia && (
        <s className="text-xs text-muted-foreground" aria-label={`Antes ${formatoCantidad.format(grupo.anterior)}`}>
          {formatoCantidad.format(grupo.anterior)}
        </s>
      )}
    </span>
  )
}

// SPEC 82 (HU-14): sube el Excel anual de población, muestra la vista previa y guarda todo o nada. Quien lo abre lo
// monta de nuevo en cada apertura.
export default function DialogoImportarPoblacion({ anio, alImportar, alCerrar }) {
  const [archivo, setArchivo] = useState(null)
  const [fuente, setFuente] = useState('')
  const [errorFuente, setErrorFuente] = useState(null)
  const [asignaciones, setAsignaciones] = useState({})
  const [vista, setVista] = useState(null)
  const [errorApi, setErrorApi] = useState(null)
  const [ocupado, setOcupado] = useState(null) // 'revisando' | 'importando' | null

  // conservarError: después de un 422 al confirmar, la vista previa se vuelve a pedir sin borrar ese error.
  async function revisar(conAsignaciones = asignaciones, { conservarError = false } = {}) {
    setOcupado('revisando')
    if (!conservarError) setErrorApi(null)
    try {
      setVista(await revisarImportacionPoblacion(anio, archivo, conAsignaciones))
    } catch (err) {
      setErrorApi(mensajeDeError(err))
    } finally {
      setOcupado(null)
    }
  }

  // Otro archivo vuelve al paso 1: sin vista previa ni asignaciones, y la fuente con su nombre.
  function elegirArchivo(evento) {
    const elegido = evento.target.files?.[0] ?? null
    setArchivo(elegido)
    setFuente(elegido ? elegido.name.slice(0, 150) : '')
    setErrorFuente(null)
    setAsignaciones({})
    setVista(null)
    setErrorApi(null)
  }

  function asignar(fila, valor) {
    const siguientes = { ...asignaciones }
    if (valor === SIN_ASIGNAR) delete siguientes[fila]
    else siguientes[fila] = Number(valor)
    setAsignaciones(siguientes)
    revisar(siguientes)
  }

  async function confirmar() {
    const leida = validarFuentePoblacion(fuente)
    setErrorFuente(leida.error ?? null)
    if (leida.error) return
    setOcupado('importando')
    setErrorApi(null)
    try {
      alImportar(await importarPoblacion(anio, archivo, leida.valor ?? '', asignaciones))
    } catch (err) {
      setErrorApi(mensajeDeError(err))
      setOcupado(null)
      // Con IMPORTACION_CON_ERRORES, la vista previa se vuelve a pedir para mostrar lo que cambió.
      if (err.codigo === 'IMPORTACION_CON_ERRORES') revisar(asignaciones, { conservarError: true })
    }
  }

  const conErrores = vista ? hayErrores(vista) : false
  const deshabilitado = ocupado !== null

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && ocupado !== 'importando' && alCerrar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Importar población {anio}</DialogTitle>
          <DialogDescription>
            Suba el Excel anual de población de Estadística. Revise la vista previa antes de confirmar: con un solo
            error no se importa nada.
          </DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={(evento) => {
            evento.preventDefault()
            if (archivo) revisar()
          }}
          noValidate
        >
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="importar-archivo" className="font-semibold">
              Archivo (.xlsx)
            </Label>
            <Input
              id="importar-archivo"
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              disabled={deshabilitado}
              onChange={elegirArchivo}
            />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="importar-fuente" className="font-semibold">
              Fuente <span className="font-normal text-muted-foreground">(opcional)</span>
            </Label>
            <Input
              id="importar-fuente"
              value={fuente}
              disabled={deshabilitado}
              aria-invalid={errorFuente ? true : undefined}
              aria-describedby={errorFuente ? 'importar-fuente-error' : undefined}
              onChange={(evento) => setFuente(evento.target.value)}
            />
            {errorFuente && (
              <p id="importar-fuente-error" className="text-sm text-destructive">
                {errorFuente}
              </p>
            )}
          </div>
          <Button type="submit" variant="outline" disabled={!archivo || deshabilitado}>
            <FileSearch />
            {ocupado === 'revisando' ? 'Revisando…' : 'Revisar'}
          </Button>
        </form>

        {errorApi && <AvisoError>{errorApi}</AvisoError>}

        {vista && (
          <div className="flex flex-col gap-3">
            {vista.avisos.map((aviso) => (
              <Alert key={aviso}>
                <Info />
                <AlertDescription>{aviso}</AlertDescription>
              </Alert>
            ))}
            {vista.errores.length > 0 && (
              <AvisoError>
                <ul className="list-disc pl-4">
                  {vista.errores.map((e) => (
                    <li key={`${e.fila}-${e.columna}-${e.mensaje}`}>{e.mensaje}</li>
                  ))}
                </ul>
              </AvisoError>
            )}
            <p className="text-sm text-muted-foreground" aria-label="Resumen de la importación">
              {conErrores
                ? 'Corrija los errores para poder importar.'
                : textoResumen(vista.resumen)}
              {vista.columnasIgnoradas.length > 0 && ` · No se importa: ${vista.columnasIgnoradas.join(', ')}`}
            </p>

            <div className="overflow-x-auto rounded-lg border">
              <Table aria-label="Vista previa de la población">
                <TableHeader>
                  <TableRow>
                    <TableHead>Fila</TableHead>
                    <TableHead className="min-w-56">Municipio</TableHead>
                    {vista.grupos.map((grupo) => (
                      <TableHead key={grupo.codigo} className="text-right whitespace-normal">
                        {grupo.descripcion}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vista.filas.map((fila) => {
                    const conError = fila.errores.length > 0
                    return (
                      <Fragment key={fila.fila}>
                        <TableRow
                          data-error={conError || undefined}
                          className={conError ? 'bg-destructive/5' : undefined}
                        >
                          <TableCell className="tabular-nums">{fila.fila}</TableCell>
                          <TableCell>
                            {fila.sinReconocer ? (
                              <div className="flex flex-col gap-1">
                                <span className="text-xs text-muted-foreground">
                                  En el Excel: «{fila.nombreEnArchivo}»
                                </span>
                                <SelectorConBusqueda
                                  id={`asignar-fila-${fila.fila}`}
                                  etiqueta={`Municipio de la fila ${fila.fila}`}
                                  valor={fila.asignado ? String(fila.municipio.id) : SIN_ASIGNAR}
                                  alCambiar={(valor) => asignar(fila.fila, valor)}
                                  opciones={opcionesDeFila(fila, vista.municipiosSinFila)}
                                  textoBuscar="Buscar municipio…"
                                  deshabilitado={deshabilitado}
                                  invalido={!fila.asignado}
                                />
                              </div>
                            ) : (
                              <span className="font-medium">{fila.municipio.nombre}</span>
                            )}
                          </TableCell>
                          {vista.grupos.map(({ codigo }) => (
                            <TableCell key={codigo} className="text-right tabular-nums">
                              <CeldaCantidad grupo={fila.grupos[codigo]} />
                            </TableCell>
                          ))}
                        </TableRow>
                        {conError && (
                          <TableRow className="bg-destructive/5">
                            <TableCell colSpan={vista.grupos.length + 2} className="text-sm text-destructive">
                              <ul aria-label={`Errores de la fila ${fila.fila}`}>
                                {fila.errores.map((e) => (
                                  <li key={`${e.columna}-${e.mensaje}`}>
                                    {e.columna ? `Columna ${e.columna}: ` : ''}
                                    {e.mensaje}
                                  </li>
                                ))}
                              </ul>
                            </TableCell>
                          </TableRow>
                        )}
                      </Fragment>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={alCerrar} disabled={ocupado === 'importando'}>
            Cancelar
          </Button>
          <Button type="button" onClick={confirmar} disabled={!vista || conErrores || deshabilitado}>
            {ocupado === 'importando' ? 'Importando…' : 'Confirmar importación'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
