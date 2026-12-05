-- =============================================================================
--  SIRCOVA: PRODUCCIÓN HISTÓRICA para MySQL (vacunacion_ddriss, modelo v0.13)
--  Fecha: 2026-11-26 (SPEC 81)
--
--  Agrega las tablas importacion_historica y produccion_historica, donde el
--  importador de backend/scripts/historico/ guarda la producción mensual de
--  los tres Excel del 5C (PROPIA, TOTAL y ATRIBUIDA) de los meses anteriores
--  al sistema. No guarda datos: las tablas quedan vacías hasta que se corre
--  el importador.
--
--  NO BORRA NI RECREA LA BASE (a diferencia del 01 y del 03). Se puede volver
--  a correr encima las veces que haga falta: las tablas se crean solo si
--  faltan.
--
--  Cómo usarlo:
--    Solo en bases creadas con un 01 anterior a la v0.13. Desde la v0.13, el
--    01 ya crea las tablas; correr este script encima no hace daño.
-- =============================================================================

USE vacunacion_ddriss;

CREATE TABLE IF NOT EXISTS importacion_historica (
  id               INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  ddriss_id        TINYINT UNSIGNED  NOT NULL,
  anio             SMALLINT UNSIGNED NOT NULL,
  meses            JSON              NOT NULL COMMENT 'Meses importados, p. ej. [3,4,5,6,7,8]',
  archivo          VARCHAR(255)      NOT NULL COMMENT 'Nombre del JSON importado',
  huella           CHAR(64)          NOT NULL COMMENT 'SHA-256 del JSON',
  origen           JSON              NOT NULL COMMENT 'Nombres de los tres Excel y de la correspondencia',
  totales          JSON              NOT NULL COMMENT 'Dosis por mes y tipo, para cuadrar contra los Excel',
  ejecutada_por    VARCHAR(100)      NOT NULL COMMENT 'Desarrollador que corrió el script (--autor)',
  importada_en     DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_importacion_anio (ddriss_id, anio),
  CONSTRAINT fk_imphist_ddriss FOREIGN KEY (ddriss_id) REFERENCES ddriss (id)
) ENGINE=InnoDB COMMENT='Cargas de producción histórica de los Excel del 5C';

CREATE TABLE IF NOT EXISTS produccion_historica (
  id                 BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  importacion_id     INT UNSIGNED      NOT NULL,
  ddriss_id          TINYINT UNSIGNED  NOT NULL,
  anio               SMALLINT UNSIGNED NOT NULL,
  mes                TINYINT UNSIGNED  NOT NULL,
  municipio_id       SMALLINT UNSIGNED NOT NULL COMMENT 'PROPIA y TOTAL: municipio que vacunó; ATRIBUIDA: municipio de residencia',
  tipo               ENUM('PROPIA','TOTAL','ATRIBUIDA') NOT NULL COMMENT 'Excel 1, 2 y 3',
  vacuna_id          SMALLINT UNSIGNED NOT NULL,
  dosis_id           SMALLINT UNSIGNED NOT NULL,
  clave_combinacion  VARCHAR(255)      NOT NULL DEFAULT '' COMMENT 'Misma forma que detalle_produccion: grupo_edad=MENOR_1|sexo=F',
  cantidad           INT UNSIGNED      NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_prodhist (ddriss_id, anio, mes, municipio_id, tipo, vacuna_id, dosis_id, clave_combinacion),
  KEY ix_prodhist_consulta (ddriss_id, anio, mes, tipo, vacuna_id),
  CONSTRAINT fk_prodhist_importacion FOREIGN KEY (importacion_id) REFERENCES importacion_historica (id),
  CONSTRAINT fk_prodhist_ddriss      FOREIGN KEY (ddriss_id)      REFERENCES ddriss (id),
  CONSTRAINT fk_prodhist_municipio   FOREIGN KEY (municipio_id)   REFERENCES municipio (id),
  CONSTRAINT fk_prodhist_vacuna      FOREIGN KEY (vacuna_id)      REFERENCES vacuna (id),
  CONSTRAINT fk_prodhist_dosis       FOREIGN KEY (dosis_id)       REFERENCES dosis (id)
) ENGINE=InnoDB COMMENT='Producción histórica agregada; sin datos de pacientes';
