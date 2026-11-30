-- =============================================================================
--  SIRCOVA: CATÁLOGO DE LA PRODUCCIÓN HISTÓRICA para MySQL (vacunacion_ddriss, modelo v0.13)
--  Fecha: 2026-11-29 (SPEC 81, paso 2b)
--
--  1. Dosis de SPR, como lo explicó la DDRISS (2026-11-29): la dosis de 1 a
--     < 2 años es dosis única, «SPR Ref. 1 año» (18 meses) es el primer
--     refuerzo y «SPR Ref. 2 a 6» el segundo.
--       - D1 se llama «Dosis única». El código no cambia (regla 6), así que
--         la trazadora, las redes y COB_ANUAL_SPR1 siguen apuntando a ella.
--       - Agrega R1 «Primer refuerzo» y R2 «Segundo refuerzo».
--       - Desactiva D2, que ya no se usa. No se borra: los reportes que la
--         usan la conservan.
--       - D1 pasa a completar el esquema, como lo calcularía la pantalla de
--         Vacunas (queCompletaEsquema en vacunas.service.js).
--     No se agrega una dosis UNICA: el SPEC 15 no deja combinarla con D1 o
--     D2, aunque estén inactivas.
--  2. Columna clasificacion_poblacion.en_poblacion y los grupos de edad del
--     histórico. Cada valor de grupo_edad de MongoDB debe estar en
--     clasificacion_poblacion (SPEC 18). Los del histórico van con
--     en_poblacion = FALSE, para que la pestaña «Población» no los muestre.
--     Sus valores de grupo_edad los agrega 18_dimensiones_historico_mongo.js.
--
--  NO BORRA NI RECREA LA BASE (a diferencia del 01 y del 03). La columna se
--  agrega solo si falta (revisa information_schema, como el 07). Las dosis y
--  los grupos que ya existen se saltan, porque las llaves únicas hacen que
--  INSERT IGNORE no los inserte, y los UPDATE dejan siempre el mismo
--  resultado. Se puede volver a correr encima las veces que haga falta.
--
--  Cómo usarlo:
--    Solo en bases creadas con un 01 anterior a este cambio. Desde el SPEC 81,
--    el 01 ya trae todo esto; correr este script encima no hace daño.
--    Después hay que correr el 18 y publicar la versión 2 del esquema de
--    captura de SPR: la versión 1 usa D2 y ya no se puede volver a publicar.
-- =============================================================================

USE vacunacion_ddriss;

-- 1. Dosis de SPR.
UPDATE dosis d JOIN vacuna v ON v.id = d.vacuna_id
   SET d.nombre = 'Dosis única'
 WHERE v.codigo = 'SPR' AND d.codigo = 'D1';

INSERT IGNORE INTO dosis (vacuna_id, codigo, nombre, orden, completa_esquema, es_trazadora)
SELECT v.id, 'R1', 'Primer refuerzo', MAX(d.orden) + 1, FALSE, FALSE
  FROM vacuna v JOIN dosis d ON d.vacuna_id = v.id
 WHERE v.codigo = 'SPR'
 GROUP BY v.id;

INSERT IGNORE INTO dosis (vacuna_id, codigo, nombre, orden, completa_esquema, es_trazadora)
SELECT v.id, 'R2', 'Segundo refuerzo', MAX(d.orden) + 1, FALSE, FALSE
  FROM vacuna v JOIN dosis d ON d.vacuna_id = v.id
 WHERE v.codigo = 'SPR'
 GROUP BY v.id;

UPDATE dosis d JOIN vacuna v ON v.id = d.vacuna_id
   SET d.activa = FALSE
 WHERE v.codigo = 'SPR' AND d.codigo = 'D2';

UPDATE dosis d JOIN vacuna v ON v.id = d.vacuna_id
   SET d.completa_esquema = (d.codigo = 'D1')
 WHERE v.codigo = 'SPR';

-- 2. Grupos de edad del histórico.
SET @tiene_columna = (
  SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = DATABASE() AND table_name = 'clasificacion_poblacion' AND column_name = 'en_poblacion'
);
SET @sentencia = IF(
  @tiene_columna = 0,
  'ALTER TABLE clasificacion_poblacion ADD COLUMN en_poblacion BOOLEAN NOT NULL DEFAULT TRUE COMMENT ''FALSE: solo existe para un valor de grupo_edad (producción histórica); no se lista en Población'' AFTER descripcion',
  'DO 0'
);
PREPARE paso FROM @sentencia;
EXECUTE paso;
DEALLOCATE PREPARE paso;

INSERT IGNORE INTO clasificacion_poblacion (codigo, descripcion, en_poblacion) VALUES
 ('6_A_11_MESES', 'De 6 a 11 meses',    FALSE),
 ('2_A_3',        'De 2 a 3 años',      FALSE),
 ('2_A_7',        'De 2 a 7 años',      FALSE),
 ('2_A_10',       'De 2 a 10 años',     FALSE),
 ('7_A_10',       'De 7 a 10 años',     FALSE),
 ('7_A_15',       'De 7 a 15 años',     FALSE),
 ('11_A_15',      'De 11 a 15 años',    FALSE),
 ('16_A_49',      'De 16 a 49 años',    FALSE),
 ('MENOR_10',     'Menores de 10 años', FALSE),
 ('10_ANIOS',     '10 años',            FALSE),
 ('15_A_MAS',     'De 15 años y más',   FALSE);
