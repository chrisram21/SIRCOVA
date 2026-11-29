-- =============================================================================
--  SIRCOVA: GRUPOS DE POBLACIÓN DEL EXCEL para MySQL (vacunacion_ddriss, modelo v0.12)
--  Fecha: 2026-11-28 (SPEC 82, HU-14)
--
--  Agrega a clasificacion_poblacion los 13 grupos del Excel anual de población
--  de Estadística que faltaban (de 1 a 4 años hasta 60 y más, el total, las
--  mujeres de 10 a 54 años y los totales de mujeres y de hombres), para poder
--  importarlo desde la pestaña Población. «< 1 año» y «Mujeres de 15-49 años»
--  ya existían (MENOR_1 y MEF_15_49). 10_14 se llama como el valor de la
--  dimensión grupo_edad que ya usa VPH. No cambia el modelo: no agrega
--  tablas, columnas ni índices.
--
--  NO BORRA NI RECREA LA BASE (a diferencia del 01 y del 03). Los grupos que
--  ya existen se saltan, porque la llave única uq_clasif_pob_codigo hace que
--  INSERT IGNORE no los inserte. Se puede volver a correr encima las veces que
--  haga falta.
--
--  Cómo usarlo:
--    Solo en bases creadas con un 01 anterior al SPEC 82. Desde el SPEC 82, el
--    01 ya trae los 20 grupos; correr este script encima no hace daño.
-- =============================================================================

USE vacunacion_ddriss;

INSERT IGNORE INTO clasificacion_poblacion (codigo, descripcion) VALUES
 ('1_A_4',           'De 1 a 4 años'),
 ('5_A_9',           'De 5 a 9 años'),
 ('10_14',           'De 10 a 14 años'),
 ('15_A_19',         'De 15 a 19 años'),
 ('20_A_24',         'De 20 a 24 años'),
 ('25_A_39',         'De 25 a 39 años'),
 ('40_A_49',         'De 40 a 49 años'),
 ('50_A_59',         'De 50 a 59 años'),
 ('60_A_MAS',        'De 60 años y más'),
 ('TOTAL',           'Población total'),
 ('MUJERES_10_A_54', 'Mujeres de 10 a 54 años'),
 ('TOTAL_MUJERES',   'Total de mujeres'),
 ('TOTAL_HOMBRES',   'Total de hombres');
