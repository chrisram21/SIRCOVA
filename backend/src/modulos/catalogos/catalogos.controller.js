import * as catalogosService from './catalogos.service.js';
import * as distritosService from './distritos.service.js';
import * as establecimientosService from './establecimientos.service.js';
import * as municipiosService from './municipios.service.js';
import * as periodosService from './periodos.service.js';
import * as poblacionService from './poblacion.service.js';
import * as redesService from './redes.service.js';
import * as vacunasService from './vacunas.service.js';
import { contextoAuditoria } from '../auditoria/auditoria.service.js';

export async function listarDdriss(req, res) {
  res.json(await catalogosService.listarDdriss(req.usuario));
}

export async function listarMunicipios(req, res) {
  res.json(await catalogosService.listarMunicipios(req.usuario, req.query));
}

export async function crearMunicipio(req, res) {
  res.status(201).json(await municipiosService.crearMunicipio(req.body, contextoAuditoria(req)));
}

export async function renombrarMunicipio(req, res) {
  res.json(await municipiosService.renombrarMunicipio(req.params.id, req.body, contextoAuditoria(req)));
}

export async function desactivarMunicipio(req, res) {
  res.json(await municipiosService.desactivarMunicipio(req.params.id, contextoAuditoria(req)));
}

export async function reactivarMunicipio(req, res) {
  res.json(await municipiosService.reactivarMunicipio(req.params.id, contextoAuditoria(req)));
}

export async function listarDepartamentos(req, res) {
  res.json(await municipiosService.listarDepartamentos(req.query));
}

export async function listarDistritos(req, res) {
  res.json(await distritosService.listarDistritos(req.usuario, req.query));
}

export async function crearDistrito(req, res) {
  const distrito = await distritosService.crearDistrito(req.body, req.usuario, contextoAuditoria(req));
  res.status(201).json(distrito);
}

export async function renombrarDistrito(req, res) {
  res.json(await distritosService.renombrarDistrito(req.params.id, req.body, req.usuario, contextoAuditoria(req)));
}

export async function desactivarDistrito(req, res) {
  res.json(await distritosService.desactivarDistrito(req.params.id, req.usuario, contextoAuditoria(req)));
}

export async function reactivarDistrito(req, res) {
  res.json(await distritosService.reactivarDistrito(req.params.id, req.usuario, contextoAuditoria(req)));
}

export async function listarRedes(req, res) {
  res.json(await redesService.listarRedes(req.usuario, req.query));
}

export async function opcionesRed(req, res) {
  res.json(await redesService.opcionesRed(req.usuario, req.query));
}

export async function obtenerRed(req, res) {
  res.json(await redesService.obtenerRed(req.params.id, req.usuario));
}

export async function crearRed(req, res) {
  res.status(201).json(await redesService.crearRed(req.body, req.usuario, contextoAuditoria(req)));
}

export async function editarRed(req, res) {
  res.json(await redesService.editarRed(req.params.id, req.body, req.usuario, contextoAuditoria(req)));
}

export async function desactivarRed(req, res) {
  res.json(await redesService.desactivarRed(req.params.id, req.usuario, contextoAuditoria(req)));
}

export async function reactivarRed(req, res) {
  res.json(await redesService.reactivarRed(req.params.id, req.body, req.usuario, contextoAuditoria(req)));
}

export async function listarEstablecimientos(req, res) {
  res.json(await establecimientosService.listarEstablecimientos(req.usuario, req.query));
}

export async function crearEstablecimiento(req, res) {
  const establecimiento = await establecimientosService.crearEstablecimiento(req.body, req.usuario, contextoAuditoria(req));
  res.status(201).json(establecimiento);
}

export async function obtenerEstablecimiento(req, res) {
  res.json(await establecimientosService.obtenerEstablecimiento(req.params.id, req.usuario));
}

export async function editarEstablecimiento(req, res) {
  res.json(
    await establecimientosService.editarEstablecimiento(req.params.id, req.body, req.usuario, contextoAuditoria(req)),
  );
}

export async function desactivarEstablecimiento(req, res) {
  res.json(await establecimientosService.desactivarEstablecimiento(req.params.id, req.usuario, contextoAuditoria(req)));
}

export async function reactivarEstablecimiento(req, res) {
  res.json(await establecimientosService.reactivarEstablecimiento(req.params.id, req.usuario, contextoAuditoria(req)));
}

export async function listarTiposEstablecimiento(req, res) {
  res.json(await establecimientosService.listarTiposEstablecimiento(req.query));
}

export async function listarVacunas(req, res) {
  res.json(await vacunasService.listarVacunas(req.query));
}

export async function obtenerVacuna(req, res) {
  res.json(await vacunasService.obtenerVacuna(req.params.id));
}

export async function crearVacuna(req, res) {
  res.status(201).json(await vacunasService.crearVacuna(req.body, contextoAuditoria(req)));
}

export async function editarVacuna(req, res) {
  res.json(await vacunasService.editarVacuna(req.params.id, req.body, contextoAuditoria(req)));
}

export async function desactivarVacuna(req, res) {
  res.json(await vacunasService.desactivarVacuna(req.params.id, contextoAuditoria(req)));
}

export async function reactivarVacuna(req, res) {
  res.json(await vacunasService.reactivarVacuna(req.params.id, contextoAuditoria(req)));
}

export async function agregarDosis(req, res) {
  res.status(201).json(await vacunasService.agregarDosis(req.params.id, req.body, contextoAuditoria(req)));
}

export async function editarDosis(req, res) {
  res.json(
    await vacunasService.editarDosis(req.params.id, req.params.dosisId, req.body, contextoAuditoria(req)),
  );
}

export async function desactivarDosis(req, res) {
  res.json(await vacunasService.desactivarDosis(req.params.id, req.params.dosisId, contextoAuditoria(req)));
}

export async function reactivarDosis(req, res) {
  res.json(await vacunasService.reactivarDosis(req.params.id, req.params.dosisId, contextoAuditoria(req)));
}

export async function listarPeriodos(req, res) {
  res.json(await periodosService.listarPeriodos(req.usuario, req.query));
}

export async function crearAnioPeriodos(req, res) {
  res.status(201).json(await periodosService.crearAnio(req.body, req.usuario, contextoAuditoria(req)));
}

export async function abrirPeriodo(req, res) {
  res
    .status(201)
    .json(await periodosService.abrirPeriodo(req.params.id, req.body, req.usuario, contextoAuditoria(req)));
}

export async function cambiarFechaLimite(req, res) {
  res.json(await periodosService.cambiarFechaLimite(req.params.id, req.body, req.usuario, contextoAuditoria(req)));
}

export async function consultarPoblacion(req, res) {
  res.json(await poblacionService.consultarPoblacion(req.usuario, req.query));
}

export async function revisarImportacionPoblacion(req, res) {
  res.json(await poblacionService.revisarImportacion(req.query, req.body, req.usuario));
}

export async function importarPoblacion(req, res) {
  res.json(await poblacionService.importarPoblacion(req.query, req.body, req.usuario, contextoAuditoria(req)));
}

export async function guardarPoblacion(req, res) {
  const { municipioId, anio } = req.params;
  res.json(await poblacionService.guardarPoblacion(municipioId, anio, req.body, req.usuario, contextoAuditoria(req)));
}
