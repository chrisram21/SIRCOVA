import express, { Router } from 'express';
import * as catalogosController from './catalogos.controller.js';
import { autenticar } from '../../middlewares/autenticar.js';
import { requierePermiso } from '../../middlewares/permisos.js';
import { TIPO_XLSX } from './poblacion.service.js';

const router = Router();

router.get('/ddriss', autenticar, requierePermiso('DDRISS_CONSULTAR'), catalogosController.listarDdriss);
router.get('/municipios', autenticar, requierePermiso('MUNICIPIO_CONSULTAR'), catalogosController.listarMunicipios);
router.post('/municipios', autenticar, requierePermiso('MUNICIPIO_CREAR'), catalogosController.crearMunicipio);
router.patch(
  '/municipios/:id',
  autenticar,
  requierePermiso('MUNICIPIO_EDITAR'),
  catalogosController.renombrarMunicipio,
);
router.post(
  '/municipios/:id/desactivar',
  autenticar,
  requierePermiso('MUNICIPIO_EDITAR'),
  catalogosController.desactivarMunicipio,
);
router.post(
  '/municipios/:id/reactivar',
  autenticar,
  requierePermiso('MUNICIPIO_EDITAR'),
  catalogosController.reactivarMunicipio,
);
router.get(
  '/departamentos',
  autenticar,
  requierePermiso('MUNICIPIO_CONSULTAR'),
  catalogosController.listarDepartamentos,
);
router.get('/distritos', autenticar, requierePermiso('DISTRITO_CONSULTAR'), catalogosController.listarDistritos);
router.post('/distritos', autenticar, requierePermiso('DISTRITO_CREAR'), catalogosController.crearDistrito);
router.patch('/distritos/:id', autenticar, requierePermiso('DISTRITO_EDITAR'), catalogosController.renombrarDistrito);
router.post(
  '/distritos/:id/desactivar',
  autenticar,
  requierePermiso('DISTRITO_EDITAR'),
  catalogosController.desactivarDistrito,
);
router.post(
  '/distritos/:id/reactivar',
  autenticar,
  requierePermiso('DISTRITO_EDITAR'),
  catalogosController.reactivarDistrito,
);
router.get('/redes', autenticar, requierePermiso('RED_CONSULTAR'), catalogosController.listarRedes);
router.post('/redes', autenticar, requierePermiso('RED_CREAR'), catalogosController.crearRed);
router.get('/redes/opciones', autenticar, requierePermiso('RED_EDITAR'), catalogosController.opcionesRed);
router.get('/redes/:id', autenticar, requierePermiso('RED_CONSULTAR'), catalogosController.obtenerRed);
router.patch('/redes/:id', autenticar, requierePermiso('RED_EDITAR'), catalogosController.editarRed);
router.post('/redes/:id/desactivar', autenticar, requierePermiso('RED_EDITAR'), catalogosController.desactivarRed);
router.post('/redes/:id/reactivar', autenticar, requierePermiso('RED_EDITAR'), catalogosController.reactivarRed);
router.get(
  '/establecimientos',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_CONSULTAR'),
  catalogosController.listarEstablecimientos,
);
router.post(
  '/establecimientos',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_CREAR'),
  catalogosController.crearEstablecimiento,
);
router.get(
  '/establecimientos/:id',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_CONSULTAR'),
  catalogosController.obtenerEstablecimiento,
);
router.patch(
  '/establecimientos/:id',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_EDITAR'),
  catalogosController.editarEstablecimiento,
);
router.post(
  '/establecimientos/:id/desactivar',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_EDITAR'),
  catalogosController.desactivarEstablecimiento,
);
router.post(
  '/establecimientos/:id/reactivar',
  autenticar,
  requierePermiso('ESTABLECIMIENTO_EDITAR'),
  catalogosController.reactivarEstablecimiento,
);
router.get(
  '/tipos-establecimiento',
  autenticar,
  requierePermiso('TIPO_ESTABLECIMIENTO_CONSULTAR'),
  catalogosController.listarTiposEstablecimiento,
);
router.get('/vacunas', autenticar, requierePermiso('VACUNA_CONSULTAR'), catalogosController.listarVacunas);
router.post('/vacunas', autenticar, requierePermiso('VACUNA_CREAR'), catalogosController.crearVacuna);
router.get('/vacunas/:id', autenticar, requierePermiso('VACUNA_CONSULTAR'), catalogosController.obtenerVacuna);
router.patch('/vacunas/:id', autenticar, requierePermiso('VACUNA_EDITAR'), catalogosController.editarVacuna);
router.post(
  '/vacunas/:id/desactivar',
  autenticar,
  requierePermiso('VACUNA_EDITAR'),
  catalogosController.desactivarVacuna,
);
router.post(
  '/vacunas/:id/reactivar',
  autenticar,
  requierePermiso('VACUNA_EDITAR'),
  catalogosController.reactivarVacuna,
);
router.post('/vacunas/:id/dosis', autenticar, requierePermiso('VACUNA_EDITAR'), catalogosController.agregarDosis);
router.patch(
  '/vacunas/:id/dosis/:dosisId',
  autenticar,
  requierePermiso('VACUNA_EDITAR'),
  catalogosController.editarDosis,
);
router.post(
  '/vacunas/:id/dosis/:dosisId/desactivar',
  autenticar,
  requierePermiso('VACUNA_EDITAR'),
  catalogosController.desactivarDosis,
);
router.post(
  '/vacunas/:id/dosis/:dosisId/reactivar',
  autenticar,
  requierePermiso('VACUNA_EDITAR'),
  catalogosController.reactivarDosis,
);
router.get('/periodos', autenticar, requierePermiso('PERIODO_CONSULTAR'), catalogosController.listarPeriodos);
router.post('/periodos', autenticar, requierePermiso('PERIODO_CREAR'), catalogosController.crearAnioPeriodos);
router.patch('/periodos/:id', autenticar, requierePermiso('PERIODO_EDITAR'), catalogosController.cambiarFechaLimite);
router.post('/periodos/:id/abrir', autenticar, requierePermiso('PERIODO_EDITAR'), catalogosController.abrirPeriodo);
router.get(
  '/poblaciones-objetivo',
  autenticar,
  requierePermiso('POBLACION_CONSULTAR'),
  catalogosController.consultarPoblacion,
);
// SPEC 82: el Excel llega tal cual, hasta 2 MB; con otro tipo el cuerpo no se lee y el servicio responde 415.
const leerExcel = express.raw({ type: TIPO_XLSX, limit: '2mb', inflate: false });
router.post(
  '/poblaciones-objetivo/importaciones/vista-previa',
  autenticar,
  requierePermiso('POBLACION_REGISTRAR'),
  leerExcel,
  catalogosController.revisarImportacionPoblacion,
);
router.post(
  '/poblaciones-objetivo/importaciones',
  autenticar,
  requierePermiso('POBLACION_REGISTRAR'),
  leerExcel,
  catalogosController.importarPoblacion,
);
router.put(
  '/poblaciones-objetivo/:municipioId/:anio',
  autenticar,
  requierePermiso('POBLACION_REGISTRAR'),
  catalogosController.guardarPoblacion,
);

export default router;
