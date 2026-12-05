-- =============================================================================
--  Plataforma web de producción de vacunación — DDRISS San Marcos (MSPAS)
--  Modelo relacional preliminar (MySQL 8.0, InnoDB, utf8mb4)
--  Versión: 0.13   Fecha: 2026-11-26
--  Cambios v0.13 (producción histórica, SPEC 81, 26/11/2026):
--    Nuevas tablas importacion_historica y produccion_historica: la
--    producción mensual de los tres Excel del 5C (PROPIA, TOTAL y ATRIBUIDA),
--    por municipio, tal como venía antes del sistema. La carga un script de
--    los desarrolladores (backend/scripts/historico/), no la aplicación. Las
--    bases que ya existían las agregan con 15_produccion_historica_mysql.sql.
--    Nueva columna clasificacion_poblacion.en_poblacion: los grupos de edad
--    del histórico existen para el catálogo de dimensiones de MongoDB, pero
--    no se listan en «Población». SPR queda con D1 «Dosis única», R1, R2 y D2
--    inactiva. Las bases que ya existían lo agregan con
--    17_catalogo_historico_mysql.sql.
--  Cambios v0.12 (redes de municipios, SPEC 59, 11/11/2026):
--    Nuevas tablas red, red_municipio y red_trazadora: una red agrupa
--    municipios de una DDRISS (cada municipio en una sola red, UNIQUE en
--    red_municipio.municipio_id) y tiene sus dosis trazadoras. Una red
--    inactiva no tiene municipios. Las bases que ya existían las agregan con
--    12_redes_mysql.sql.
--  Cambios v0.11 (motor de indicadores por DDRISS, SPEC 44, 03/11/2026):
--    corrida_calculo.ddriss_id: cada corrida del motor es de una DDRISS y la
--    vigente es una por (DDRISS, año, mes_hasta); la fila departamental de
--    resultado_indicador (municipio_id NULL) es la de la DDRISS de su corrida.
--    Las bases que ya existían la agregan con 10_corrida_ddriss_mysql.sql.
--  Cambios v0.10 (sesiones en el servidor, SPEC 27, 28/10/2026):
--    Nueva tabla sesion: cada inicio de sesión crea una fila y el JWT lleva su
--    id (sid), para poder cerrarla antes de que venza el token. Una sola
--    sesión abierta por usuario (columna generada usuario_abierta con índice
--    único). Guarda el SHA-256 del refresh token de la cookie, nunca el token.
--    Las bases que ya existían la agregan con 08_sesion_mysql.sql.
--  Cambios v0.9 (CUI del empleado, SPEC 11, 22/10/2026):
--    empleado.codigo_empleado pasa a empleado.cui_hmac CHAR(64): la huella
--    HMAC-SHA256 del CUI del DPI, para no registrar dos veces a la misma
--    persona sin guardar el número. Índice único uq_empleado_cui. NULL en la
--    base; la API lo exige al crear un empleado. Las bases que ya existían se
--    migran con 07_cui_empleado_mysql.sql.
--  Cambios v0.8 (hospitales e IPV/OPV, 18/10/2026):
--    La DDRISS recibe 31 formularios 5C: los 30 municipios y el Hospital de
--    San Marcos. reporta_5c deja de ser "uno por municipio". Nueva marca
--    establecimiento.solo_cobertura: su producción solo cuenta en la
--    cobertura (Excel 3), no en los Excel 1 y 2 (caso Hospital de San Marcos).
--    El Hospital de Malacatán reporta al C/S Malacatán y sus datos entran en
--    los tres Excel, así que no lleva ninguna marca especial.
--    IPV y OPV pasan a ser una sola vacuna, POLIO (id 6): cada dosis puede
--    aplicarse como IPV u OPV, lo que se captura con la dimensión
--    "presentacion" de MongoDB. Quedan 21 vacunas.
--  Cambios v0.7 (Excel del 5C y Registro Único de Vacunación, 17/10/2026):
--    establecimiento.reporta_5c (el establecimiento que centraliza y envía el
--    5C de su municipio, uno por municipio); el municipio 9999 pasa a ser
--    "Migrantes / fuera de San Marcos"; v_produccion_atribuida (Excel 3) solo
--    cuenta procedencias del territorio de la DDRISS; grupo 1_A_4 pasa a 1_A_5
--    ("De 1 a < 6 años"); semillas de vacunas y dosis según el RUV (22
--    vacunas; Hexavalente reemplaza a Pentavalente con el id 2). Siguen
--    siendo EJEMPLOS sujetos a cambios.
--  Cambios v0.6 (información de campo del 10/10/2026; se aplica por bloques):
--    Bloque A, población por grupo de edad: poblacion_objetivo deja de tener
--    vacuna_id (el MSPAS envía la población por municipio y grupo de edad, la
--    misma para todas las vacunas); clasificacion_poblacion usa los
--    encabezados del 5C; permiso POBLACION_REGISTRAR, por ahora solo para
--    ADMINISTRADOR (provisional, sujeto a cambios).
--    Bloque B, dosis que cuentan para cobertura: dosis.completa_esquema (la
--    dosis que cierra el esquema; con ella la persona cuenta para la
--    cobertura) y dosis.es_trazadora (dosis con "porcentaje del mes" en el
--    5C). Semillas de vacunas y dosis del 5C: EJEMPLOS sujetos a cambios hasta
--    recibir de la DDRISS el número de dosis de cada vacuna.
--    Bloque C (MongoDB, script v0.4): secciones del formulario por grupo de
--    edad (encabezados del 5C) y valores de grupo_edad alineados con
--    clasificacion_poblacion.
--  Cambios v0.5 (modelo preparado para varias DDRISS; solo se opera San Marcos):
--    Bloque A, territorio: tabla ddriss; distrito_salud.ddriss_id y
--    establecimiento.ddriss_id (DDRISS a la que reporta); se elimina
--    municipio.es_jurisdiccion (el territorio de una DDRISS son los
--    municipios de sus distritos).
--    Bloque B, personas y roles: empleado.ddriss_id (alcance del personal).
--    Siguen los mismos 5 roles; AUTORIDAD con ddriss_id NULL es la autoridad
--    nacional, con una DDRISS es la autoridad de esa DDRISS.
--    Bloque C, periodos, alertas y vistas: periodo queda como calendario común
--    (año, mes, fechas) y la tabla cierre_periodo guarda, por DDRISS, la fecha
--    límite, el estado y quién cerró; alerta.ddriss_id; las vistas exponen la
--    DDRISS.
--  Cambios v0.4: normalización de usuario en dos tablas, usuario (datos de
--  acceso) y empleado (datos del personal); dirección y contacto en
--  establecimiento.
--  Cambios v0.3 (alineación con la propuesta v2): "Corrección solicitada"
--  regresa a Borrador; revisor asignado al pasar a En revisión; tipos de
--  establecimiento CAIMI, centro comunitario y casa materna; establecimientos
--  externos a la jurisdicción (caso Coatepeque).
--  Cambios v0.2: dimensiones de desagregación dinámicas. Sexo y grupo de edad
--  dejan de ser columnas fijas; cada vacuna declara en MongoDB sus dimensiones
--  y los valores se guardan en la tabla genérica detalle_dimension.
--
--  Alcance de este motor (según sección 5.2 del documento de contexto):
--    usuarios, roles, establecimientos, municipios, vacunas, poblaciones
--    objetivo, periodos, producción de vacunación, resultados de indicadores,
--    alertas, bitácoras y estados de los reportes.
--
--  Restricción de diseño: el sistema maneja SOLO DATOS AGREGADOS. Ninguna
--  tabla almacena datos personales ni clínicos de pacientes; la unidad mínima
--  es una cantidad de dosis por establecimiento, periodo, vacuna, dosis,
--  municipio de procedencia y la combinación de dimensiones que defina el
--  esquema de la vacuna (sexo, grupo de edad, embarazo u otras).
--
--  Referencias a MongoDB: las columnas con sufijo *_mongo_id (CHAR(24)) guardan
--  el ObjectId de un documento de MongoDB; las columnas *_codigo + *_version
--  identifican una versión concreta de una regla o configuración. No existen
--  llaves foráneas entre motores: la integridad la garantiza el backend
--  (ver documento de diseño, sección 5).
-- =============================================================================

DROP DATABASE IF EXISTS vacunacion_ddriss;
CREATE DATABASE vacunacion_ddriss
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE vacunacion_ddriss;

-- -----------------------------------------------------------------------------
-- MÓDULO 1. GESTIÓN DE USUARIOS
-- -----------------------------------------------------------------------------

CREATE TABLE rol (
  id              TINYINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(30)       NOT NULL,
  nombre          VARCHAR(80)       NOT NULL,
  descripcion     VARCHAR(255)      NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rol_codigo (codigo)
) ENGINE=InnoDB COMMENT='Roles del sistema (sección 5.3)';

CREATE TABLE permiso (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(60)       NOT NULL COMMENT 'Ej.: PRODUCCION_REGISTRAR, REPORTE_APROBAR',
  modulo          VARCHAR(40)       NOT NULL COMMENT 'Uno de los ocho módulos',
  descripcion     VARCHAR(255)      NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_permiso_codigo (codigo)
) ENGINE=InnoDB;

CREATE TABLE rol_permiso (
  rol_id          TINYINT UNSIGNED  NOT NULL,
  permiso_id      SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (rol_id, permiso_id),
  CONSTRAINT fk_rolperm_rol     FOREIGN KEY (rol_id)     REFERENCES rol (id),
  CONSTRAINT fk_rolperm_permiso FOREIGN KEY (permiso_id) REFERENCES permiso (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- MÓDULO 2. CONFIGURACIÓN Y CATÁLOGOS (territorio)
-- -----------------------------------------------------------------------------

CREATE TABLE departamento (
  id              TINYINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  codigo_ine      CHAR(2)           NOT NULL COMMENT 'Código INE; 12 = San Marcos; 99 = no especificado',
  nombre          VARCHAR(60)       NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departamento_codigo (codigo_ine)
) ENGINE=InnoDB;

CREATE TABLE municipio (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  departamento_id TINYINT UNSIGNED  NOT NULL,
  codigo_ine      CHAR(4)           NOT NULL COMMENT 'Código INE de 4 dígitos; también es la llave del GeoJSON',
  nombre          VARCHAR(80)       NOT NULL,
  activo          BOOLEAN           NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_municipio_codigo (codigo_ine),
  KEY ix_municipio_depto (departamento_id),
  CONSTRAINT fk_municipio_depto FOREIGN KEY (departamento_id) REFERENCES departamento (id)
) ENGINE=InnoDB COMMENT='Catálogo INE; incluye municipios fuera de la DDRISS para registrar la procedencia';

-- DDRISS (Dirección Departamental de Redes Integradas de Servicios de Salud).
-- El modelo admite varias; el proyecto solo carga y opera San Marcos. Su
-- territorio son los municipios de sus distritos de salud.
CREATE TABLE ddriss (
  id              TINYINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(20)       NOT NULL COMMENT 'Código provisional, p. ej. DDRISS_SM',
  nombre          VARCHAR(100)      NOT NULL,
  departamento_id TINYINT UNSIGNED  NOT NULL COMMENT 'Departamento sede; un departamento puede tener más de una DDRISS',
  activo          BOOLEAN           NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ddriss_codigo (codigo),
  KEY ix_ddriss_depto (departamento_id),
  CONSTRAINT fk_ddriss_depto FOREIGN KEY (departamento_id) REFERENCES departamento (id)
) ENGINE=InnoDB;

CREATE TABLE distrito_salud (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ddriss_id       TINYINT UNSIGNED  NOT NULL COMMENT 'DDRISS a la que pertenece el distrito',
  municipio_id    SMALLINT UNSIGNED NOT NULL,
  codigo          VARCHAR(20)       NOT NULL,
  nombre          VARCHAR(120)      NOT NULL,
  activo          BOOLEAN           NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_distrito_codigo (codigo),
  KEY ix_distrito_ddriss (ddriss_id),
  CONSTRAINT fk_distrito_ddriss    FOREIGN KEY (ddriss_id)    REFERENCES ddriss (id),
  CONSTRAINT fk_distrito_municipio FOREIGN KEY (municipio_id) REFERENCES municipio (id)
) ENGINE=InnoDB;

CREATE TABLE tipo_establecimiento (
  id              TINYINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(20)       NOT NULL,
  nombre          VARCHAR(80)       NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tipoest_codigo (codigo)
) ENGINE=InnoDB;

CREATE TABLE establecimiento (
  id                     INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  codigo                 VARCHAR(20)       NOT NULL COMMENT 'Código institucional (p. ej. el usado en SIGSA)',
  nombre                 VARCHAR(150)      NOT NULL,
  tipo_establecimiento_id TINYINT UNSIGNED NOT NULL,
  ddriss_id              TINYINT UNSIGNED  NOT NULL COMMENT 'DDRISS a la que reporta; coincide con la de su distrito salvo en los externos',
  distrito_salud_id      SMALLINT UNSIGNED NULL COMMENT 'NULL solo para establecimientos externos a la DDRISS',
  municipio_id           SMALLINT UNSIGNED NOT NULL COMMENT 'Municipio de aplicación de sus dosis',
  reporta_produccion     BOOLEAN           NOT NULL DEFAULT TRUE COMMENT 'FALSE si su producción la consolida otro establecimiento',
  reporta_5c             BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'TRUE: envía un 5C a la DDRISS. Son 31: el establecimiento que centraliza cada municipio (casi siempre el centro de salud) y el Hospital de San Marcos. Base de las alertas de reporte pendiente',
  solo_cobertura         BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'TRUE: su producción solo cuenta en la cobertura (Excel 3), no en la producción del municipio (Excel 1 y 2). Caso Hospital de San Marcos',
  es_externo             BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'TRUE: su municipio no pertenece al territorio de la DDRISS a la que reporta (p. ej. Coatepeque); lo valida el backend',
  direccion              VARCHAR(255)      NULL COMMENT 'Dirección física (aldea, cantón, zona, calle); el municipio va en municipio_id',
  telefono               VARCHAR(20)       NULL,
  correo                 VARCHAR(150)      NULL COMMENT 'Correo institucional del establecimiento',
  nombre_contacto        VARCHAR(150)      NULL COMMENT 'Persona de contacto o encargado del establecimiento',
  activo                 BOOLEAN           NOT NULL DEFAULT TRUE,
  creado_en              DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en         DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_establecimiento_codigo (codigo),
  KEY ix_establecimiento_municipio (municipio_id),
  KEY ix_establecimiento_ddriss (ddriss_id),
  CONSTRAINT fk_est_ddriss    FOREIGN KEY (ddriss_id)               REFERENCES ddriss (id),
  CONSTRAINT fk_est_tipo      FOREIGN KEY (tipo_establecimiento_id) REFERENCES tipo_establecimiento (id),
  CONSTRAINT fk_est_distrito  FOREIGN KEY (distrito_salud_id)       REFERENCES distrito_salud (id),
  CONSTRAINT fk_est_municipio FOREIGN KEY (municipio_id)            REFERENCES municipio (id)
) ENGINE=InnoDB;

-- Empleado: información del personal (quién es y dónde trabaja). Se define
-- después de establecimiento porque queda asociado a uno. Un empleado puede
-- existir sin cuenta de acceso (p. ej. personal que solo figura como contacto).
CREATE TABLE empleado (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  cui_hmac            CHAR(64)          NULL COMMENT 'HMAC-SHA256 en hexadecimal del CUI (13 dígitos); nunca el CUI',
  nombres             VARCHAR(100)      NOT NULL,
  apellidos           VARCHAR(100)      NOT NULL,
  cargo               VARCHAR(100)      NULL COMMENT 'Ej.: enfermera auxiliar, estadígrafa, epidemióloga',
  correo              VARCHAR(150)      NULL COMMENT 'Correo de contacto; se usa para notificaciones y recuperación de contraseña',
  telefono            VARCHAR(20)       NULL,
  establecimiento_id  INT UNSIGNED      NULL COMMENT 'Lugar de trabajo; obligatorio para personal de establecimiento',
  ddriss_id           TINYINT UNSIGNED  NULL COMMENT 'DDRISS donde trabaja; NULL solo para el rol AUTORIDAD de nivel nacional (lo valida el backend)',
  municipio_id        SMALLINT UNSIGNED NULL COMMENT 'Alcance territorial opcional (p. ej. coordinador municipal)',
  activo              BOOLEAN           NOT NULL DEFAULT TRUE,
  creado_en           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_empleado_cui (cui_hmac),
  UNIQUE KEY uq_empleado_correo (correo),
  KEY ix_empleado_est (establecimiento_id),
  KEY ix_empleado_ddriss (ddriss_id),
  CONSTRAINT fk_empleado_ddriss    FOREIGN KEY (ddriss_id)          REFERENCES ddriss (id),
  CONSTRAINT fk_empleado_est       FOREIGN KEY (establecimiento_id) REFERENCES establecimiento (id),
  CONSTRAINT fk_empleado_municipio FOREIGN KEY (municipio_id)       REFERENCES municipio (id)
) ENGINE=InnoDB COMMENT='Personal de la DDRISS y de los establecimientos; no son pacientes';

-- Usuario: solo datos de acceso al sistema (credenciales, rol y estado de la
-- cuenta). Cada usuario corresponde a exactamente un empleado (1:1).
CREATE TABLE usuario (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  empleado_id         INT UNSIGNED      NOT NULL,
  nombre_usuario      VARCHAR(50)       NOT NULL,
  hash_contrasena     VARCHAR(255)      NOT NULL COMMENT 'bcrypt/argon2; nunca la contraseña en claro',
  rol_id              TINYINT UNSIGNED  NOT NULL,
  activo              BOOLEAN           NOT NULL DEFAULT TRUE COMMENT 'Desactivación lógica de la cuenta (módulo 1)',
  intentos_fallidos   TINYINT UNSIGNED  NOT NULL DEFAULT 0,
  bloqueado_hasta     DATETIME          NULL,
  debe_cambiar_contrasena BOOLEAN       NOT NULL DEFAULT TRUE,
  ultimo_acceso       DATETIME          NULL,
  creado_por          INT UNSIGNED      NULL,
  creado_en           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  desactivado_en      DATETIME          NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuario_empleado (empleado_id) COMMENT 'Un empleado tiene a lo sumo una cuenta',
  UNIQUE KEY uq_usuario_usuario  (nombre_usuario),
  KEY ix_usuario_rol (rol_id),
  CONSTRAINT fk_usuario_empleado  FOREIGN KEY (empleado_id) REFERENCES empleado (id),
  CONSTRAINT fk_usuario_rol       FOREIGN KEY (rol_id)      REFERENCES rol (id),
  CONSTRAINT fk_usuario_creador   FOREIGN KEY (creado_por)  REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Cuentas de acceso del personal';

-- v0.10: sin ON DELETE CASCADE porque MySQL no lo acepta en la base de una columna
-- generada STORED (usuario_abierta); las pruebas borran las sesiones antes que la cuenta.
CREATE TABLE sesion (
  id                     BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  usuario_id             INT UNSIGNED     NOT NULL,
  hash_refresh           CHAR(64)         NOT NULL COMMENT 'SHA-256 del refresh token; nunca el token en claro',
  hash_refresh_anterior  CHAR(64)         NULL     COMMENT 'El anterior, aceptado 30 s después de rotar (varias pestañas)',
  rotado_en              DATETIME         NULL,
  creada_en              DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ultimo_uso             DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Inactividad del lado del servidor',
  expira_en              DATETIME         NOT NULL COMMENT 'Fin de la jornada: creada_en + 8 h',
  cerrada_en             DATETIME         NULL,
  motivo_cierre          ENUM('MANUAL','INACTIVIDAD','REEMPLAZADA','CONTRASENA_RESTABLECIDA',
                              'CUENTA_DESACTIVADA','DATOS_CAMBIADOS') NULL,
  ip_origen              VARCHAR(45)      NULL,
  agente_usuario         VARCHAR(255)     NULL,
  usuario_abierta        INT UNSIGNED     AS (IF(cerrada_en IS NULL, usuario_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sesion_refresh (hash_refresh),
  UNIQUE KEY uq_sesion_una_abierta (usuario_abierta) COMMENT 'Una sesión abierta por usuario',
  KEY ix_sesion_usuario (usuario_id, creada_en),
  KEY ix_sesion_refresh_anterior (hash_refresh_anterior),
  CONSTRAINT fk_sesion_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
  CONSTRAINT ck_sesion_cierre CHECK ((cerrada_en IS NULL) = (motivo_cierre IS NULL))
) ENGINE=InnoDB COMMENT='Sesiones del personal; una abierta por usuario';

-- -----------------------------------------------------------------------------
-- MÓDULO 2. CONFIGURACIÓN Y CATÁLOGOS (vacunación)
--  Nota: la IDENTIDAD de vacunas y dosis vive en MySQL porque la producción,
--  la población objetivo y la deserción entre dosis las necesitan como llaves
--  foráneas. Las DIMENSIONES de desagregación (sexo, grupo de edad, embarazo y
--  cualquier otra futura), sus valores y qué vacuna usa cuáles se definen en
--  MongoDB (catalogo_dimensiones y esquemas_captura).
-- -----------------------------------------------------------------------------

CREATE TABLE vacuna (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(20)       NOT NULL COMMENT 'Llave estable compartida con MongoDB (p. ej. HEXA)',
  nombre          VARCHAR(120)      NOT NULL,
  descripcion     VARCHAR(255)      NULL,
  orden_informe   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  activa          BOOLEAN           NOT NULL DEFAULT TRUE,
  creado_en       DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vacuna_codigo (codigo)
) ENGINE=InnoDB;

CREATE TABLE dosis (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vacuna_id       SMALLINT UNSIGNED NOT NULL,
  codigo          VARCHAR(20)       NOT NULL COMMENT 'Ej.: D1, D2, D3, R1, R2, UNICA',
  nombre          VARCHAR(60)       NOT NULL,
  orden           TINYINT UNSIGNED  NOT NULL COMMENT 'Secuencia en el esquema; base de la deserción entre dosis',
  completa_esquema BOOLEAN          NOT NULL DEFAULT FALSE COMMENT 'Dosis que cierra el esquema: con ella la persona cuenta para la cobertura',
  es_trazadora    BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'Dosis con porcentaje del mes en el 5C (se mide su cobertura)',
  activa          BOOLEAN           NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_dosis_vacuna_codigo (vacuna_id, codigo),
  CONSTRAINT fk_dosis_vacuna FOREIGN KEY (vacuna_id) REFERENCES vacuna (id)
) ENGINE=InnoDB;

-- Redes de municipios de una DDRISS (agrupan municipios; no reemplazan a los
-- distritos). El backend valida que sus municipios sean activos, del
-- departamento sede de la DDRISS y no el 9999.
CREATE TABLE red (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ddriss_id       TINYINT UNSIGNED  NOT NULL,
  codigo          VARCHAR(20)       NOT NULL COMMENT 'RED_{NN}, lo genera el backend por DDRISS',
  nombre          VARCHAR(120)      NOT NULL COMMENT 'P. ej. Red No. 1',
  activo          BOOLEAN           NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_red_ddriss_codigo (ddriss_id, codigo),
  UNIQUE KEY uq_red_ddriss_nombre (ddriss_id, nombre),
  CONSTRAINT fk_red_ddriss FOREIGN KEY (ddriss_id) REFERENCES ddriss (id)
) ENGINE=InnoDB;

-- Un municipio, una sola red. Una red inactiva no tiene filas aquí.
CREATE TABLE red_municipio (
  red_id          SMALLINT UNSIGNED NOT NULL,
  municipio_id    SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (red_id, municipio_id),
  UNIQUE KEY uq_red_municipio (municipio_id),
  CONSTRAINT fk_redmun_red       FOREIGN KEY (red_id)       REFERENCES red (id),
  CONSTRAINT fk_redmun_municipio FOREIGN KEY (municipio_id) REFERENCES municipio (id)
) ENGINE=InnoDB;

-- Dosis trazadoras de la red (columnas de su tabla de cobertura).
CREATE TABLE red_trazadora (
  red_id          SMALLINT UNSIGNED NOT NULL,
  dosis_id        SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (red_id, dosis_id),
  CONSTRAINT fk_redtraz_red   FOREIGN KEY (red_id)   REFERENCES red (id),
  CONSTRAINT fk_redtraz_dosis FOREIGN KEY (dosis_id) REFERENCES dosis (id)
) ENGINE=InnoDB;

CREATE TABLE clasificacion_poblacion (
  id              SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(30)       NOT NULL COMMENT 'Encabezado del 5C, mismo código que grupo_edad en MongoDB: MENOR_1, 1_A_MENOR_2, 4_ANIOS...',
  descripcion     VARCHAR(120)      NOT NULL,
  en_poblacion    BOOLEAN           NOT NULL DEFAULT TRUE COMMENT 'FALSE: solo existe para un valor de grupo_edad (producción histórica); no se lista en Población',
  PRIMARY KEY (id),
  UNIQUE KEY uq_clasif_pob_codigo (codigo)
) ENGINE=InnoDB COMMENT='Clasificación del denominador de cobertura';

CREATE TABLE poblacion_objetivo (
  id                         INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  municipio_id               SMALLINT UNSIGNED NOT NULL,
  anio                       SMALLINT UNSIGNED NOT NULL,
  clasificacion_poblacion_id SMALLINT UNSIGNED NOT NULL,
  cantidad                   INT UNSIGNED      NOT NULL,
  fuente                     VARCHAR(150)      NULL COMMENT 'Ej.: archivo de población del MSPAS 2026',
  registrado_por             INT UNSIGNED      NOT NULL,
  creado_en                  DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en             DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pobobj (municipio_id, anio, clasificacion_poblacion_id),
  CONSTRAINT fk_pobobj_municipio FOREIGN KEY (municipio_id)               REFERENCES municipio (id),
  CONSTRAINT fk_pobobj_clasif    FOREIGN KEY (clasificacion_poblacion_id) REFERENCES clasificacion_poblacion (id),
  CONSTRAINT fk_pobobj_usuario   FOREIGN KEY (registrado_por)             REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Población por municipio, año y grupo de edad (la misma para todas las vacunas); la registra el Administrador';

-- -----------------------------------------------------------------------------
-- MÓDULO 3/4. PERIODOS, REPORTES Y FLUJO DE REVISIÓN
-- -----------------------------------------------------------------------------

CREATE TABLE periodo (
  id                  SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  anio                SMALLINT UNSIGNED NOT NULL,
  mes                 TINYINT UNSIGNED  NOT NULL,
  fecha_inicio        DATE              NOT NULL,
  fecha_fin           DATE              NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_periodo (anio, mes),
  CONSTRAINT ck_periodo_mes CHECK (mes BETWEEN 1 AND 12)
) ENGINE=InnoDB COMMENT='Calendario común de periodos mensuales; el estado de cada mes va por DDRISS en cierre_periodo';

-- Estado del mes para cada DDRISS: cada una abre, cierra y fija su fecha
-- límite de envío por separado. El backend crea la fila al abrir el mes
-- (una por DDRISS activa). Mientras está ABIERTO los establecimientos de esa
-- DDRISS envían y corrigen; al quedar CERRADO solo procede la rectificación.
CREATE TABLE cierre_periodo (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  periodo_id          SMALLINT UNSIGNED NOT NULL,
  ddriss_id           TINYINT UNSIGNED  NOT NULL,
  fecha_limite_envio  DATE              NOT NULL COMMENT 'Base de las alertas de reportes pendientes de esa DDRISS',
  estado              ENUM('ABIERTO','EN_CIERRE','CERRADO') NOT NULL DEFAULT 'ABIERTO',
  cerrado_por         INT UNSIGNED      NULL,
  cerrado_en          DATETIME          NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cierre_periodo_ddriss (periodo_id, ddriss_id),
  KEY ix_cierre_ddriss_estado (ddriss_id, estado),
  CONSTRAINT ck_cierre_cerrado CHECK (estado <> 'CERRADO' OR (cerrado_por IS NOT NULL AND cerrado_en IS NOT NULL)),
  CONSTRAINT fk_cierre_periodo     FOREIGN KEY (periodo_id)  REFERENCES periodo (id),
  CONSTRAINT fk_cierre_ddriss      FOREIGN KEY (ddriss_id)   REFERENCES ddriss (id),
  CONSTRAINT fk_cierre_cerrado_por FOREIGN KEY (cerrado_por) REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Apertura y cierre de cada periodo mensual por DDRISS';

-- Catálogo de estados del reporte (sección 5.4)
CREATE TABLE estado_reporte (
  codigo          VARCHAR(25)       NOT NULL,
  nombre          VARCHAR(40)       NOT NULL,
  permite_edicion BOOLEAN           NOT NULL COMMENT 'TRUE solo en BORRADOR y RECTIFICACION (esta última vía solicitud autorizada)',
  orden           TINYINT UNSIGNED  NOT NULL,
  PRIMARY KEY (codigo)
) ENGINE=InnoDB;

-- Transiciones permitidas por rol: el backend consulta esta tabla antes de
-- cambiar el estado, de modo que el flujo es configurable y auditable.
CREATE TABLE transicion_estado (
  estado_origen   VARCHAR(25)       NOT NULL,
  estado_destino  VARCHAR(25)       NOT NULL,
  rol_id          TINYINT UNSIGNED  NOT NULL,
  requiere_comentario BOOLEAN       NOT NULL DEFAULT FALSE,
  PRIMARY KEY (estado_origen, estado_destino, rol_id),
  CONSTRAINT fk_trans_origen  FOREIGN KEY (estado_origen)  REFERENCES estado_reporte (codigo),
  CONSTRAINT fk_trans_destino FOREIGN KEY (estado_destino) REFERENCES estado_reporte (codigo),
  CONSTRAINT fk_trans_rol     FOREIGN KEY (rol_id)         REFERENCES rol (id)
) ENGINE=InnoDB;

-- Reporte mensual de un establecimiento (equivale a un formulario 5C digital)
CREATE TABLE reporte_produccion (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  establecimiento_id  INT UNSIGNED      NOT NULL,
  periodo_id          SMALLINT UNSIGNED NOT NULL,
  estado              VARCHAR(25)       NOT NULL DEFAULT 'BORRADOR',
  numero_rectificacion TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Se incrementa con cada rectificación aplicada',
  observaciones       VARCHAR(500)      NULL,
  creado_por          INT UNSIGNED      NOT NULL,
  creado_en           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  enviado_en          DATETIME          NULL,
  revisor_id          INT UNSIGNED      NULL COMMENT 'Revisor asignado en la transición Enviado -> En revisión',
  asignado_en         DATETIME          NULL,
  aprobado_por        INT UNSIGNED      NULL,
  aprobado_en         DATETIME          NULL,
  cerrado_en          DATETIME          NULL,
  version_fila        INT UNSIGNED      NOT NULL DEFAULT 1 COMMENT 'Control de concurrencia optimista',
  PRIMARY KEY (id),
  UNIQUE KEY uq_reporte_est_periodo (establecimiento_id, periodo_id) COMMENT 'Evita reportes duplicados',
  KEY ix_reporte_periodo_estado (periodo_id, estado),
  CONSTRAINT fk_reporte_est       FOREIGN KEY (establecimiento_id) REFERENCES establecimiento (id),
  CONSTRAINT fk_reporte_periodo   FOREIGN KEY (periodo_id)         REFERENCES periodo (id),
  CONSTRAINT fk_reporte_estado    FOREIGN KEY (estado)             REFERENCES estado_reporte (codigo),
  CONSTRAINT fk_reporte_creador   FOREIGN KEY (creado_por)         REFERENCES usuario (id),
  CONSTRAINT fk_reporte_revisor   FOREIGN KEY (revisor_id)         REFERENCES usuario (id),
  CONSTRAINT fk_reporte_aprobador FOREIGN KEY (aprobado_por)       REFERENCES usuario (id)
) ENGINE=InnoDB;

-- Sección de un reporte correspondiente a UNA vacuna, capturada con UNA versión
-- concreta del esquema de captura (vínculo con MongoDB).
CREATE TABLE reporte_vacuna (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  reporte_id          INT UNSIGNED      NOT NULL,
  vacuna_id           SMALLINT UNSIGNED NOT NULL,
  esquema_mongo_id    CHAR(24)          NOT NULL COMMENT 'ObjectId del documento en esquemas_captura',
  esquema_version     SMALLINT UNSIGNED NOT NULL COMMENT 'Copia de la versión para consultas sin ir a MongoDB',
  datos_adicionales   JSON              NULL COMMENT 'Valores de campos no dimensionales definidos por el esquema (siempre agregados)',
  total_declarado     INT UNSIGNED      NULL COMMENT 'Total de dosis declarado por el establecimiento; se contrasta con la suma del detalle',
  PRIMARY KEY (id),
  UNIQUE KEY uq_repvac (reporte_id, vacuna_id),
  KEY ix_repvac_esquema (esquema_mongo_id),
  CONSTRAINT fk_repvac_reporte FOREIGN KEY (reporte_id) REFERENCES reporte_produccion (id) ON DELETE CASCADE,
  CONSTRAINT fk_repvac_vacuna  FOREIGN KEY (vacuna_id)  REFERENCES vacuna (id)
) ENGINE=InnoDB;

-- Hecho central: cantidad de dosis aplicadas (dato agregado).
-- Columnas fijas = lo que TODA vacuna tiene y lo que los indicadores necesitan:
-- vacuna (vía reporte_vacuna), dosis, municipio de procedencia y cantidad.
-- El municipio de APLICACIÓN se obtiene del establecimiento del reporte.
-- Las demás dimensiones (variables por vacuna) van en detalle_dimension.
CREATE TABLE detalle_produccion (
  id                       BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  reporte_vacuna_id        INT UNSIGNED      NOT NULL,
  dosis_id                 SMALLINT UNSIGNED NOT NULL,
  municipio_procedencia_id SMALLINT UNSIGNED NOT NULL COMMENT 'Usar el registro 9999 (Migrantes / fuera de San Marcos) para personas de fuera del departamento o de procedencia desconocida',
  clave_combinacion        VARCHAR(255)      NOT NULL DEFAULT '' COMMENT 'Forma canónica de las dimensiones, ordenadas por código: grupo_edad=MENOR_1|sexo=F. Vacía si la vacuna no desagrega',
  cantidad                 INT UNSIGNED      NOT NULL DEFAULT 0,
  actualizado_por          INT UNSIGNED      NOT NULL,
  actualizado_en           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_detalle (reporte_vacuna_id, dosis_id, municipio_procedencia_id, clave_combinacion),
  KEY ix_detalle_procedencia (municipio_procedencia_id, dosis_id),
  CONSTRAINT fk_det_repvac      FOREIGN KEY (reporte_vacuna_id)        REFERENCES reporte_vacuna (id) ON DELETE CASCADE,
  CONSTRAINT fk_det_dosis       FOREIGN KEY (dosis_id)                 REFERENCES dosis (id),
  CONSTRAINT fk_det_procedencia FOREIGN KEY (municipio_procedencia_id) REFERENCES municipio (id),
  CONSTRAINT fk_det_usuario     FOREIGN KEY (actualizado_por)          REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Producción agregada; sin datos de pacientes';

-- Valores de las dimensiones dinámicas de cada fila de detalle (una fila por
-- dimensión). Los códigos provienen de catalogo_dimensiones en MongoDB y el
-- backend los valida contra la versión del esquema guardada en reporte_vacuna.
-- Ejemplo: detalle 15 -> (sexo, F), (grupo_edad, MENOR_1)
--          detalle 16 -> (estado_embarazo, EMBARAZADA), (grupo_edad, MEF_15_49)
CREATE TABLE detalle_dimension (
  detalle_id               BIGINT UNSIGNED   NOT NULL,
  dimension_codigo         VARCHAR(30)       NOT NULL COMMENT 'catalogo_dimensiones.codigo',
  valor_codigo             VARCHAR(30)       NOT NULL COMMENT 'catalogo_dimensiones.valores.codigo',
  PRIMARY KEY (detalle_id, dimension_codigo),
  KEY ix_dimension_valor (dimension_codigo, valor_codigo, detalle_id),
  CONSTRAINT fk_detdim_detalle FOREIGN KEY (detalle_id) REFERENCES detalle_produccion (id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Desagregación dinámica por vacuna (modelo entidad-atributo-valor acotado)';

-- Producción histórica (v0.13, SPEC 81): la de los meses anteriores al sistema,
-- tomada de los tres Excel del 5C. No tiene reportes ni municipio de
-- procedencia, porque los Excel no traen el cruce entre municipios.
-- Una fila por cada vez que se corre el importador con --escribir.
CREATE TABLE importacion_historica (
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

-- Producción agregada por municipio y mes, tal como viene en los tres Excel.
-- anio y mes van sin llave a periodo: un año histórico no necesita calendario.
-- Las cantidades en 0 no se guardan.
CREATE TABLE produccion_historica (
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

-- Historial del flujo de revisión (cada transición de estado)
CREATE TABLE historial_estado_reporte (
  id              BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  reporte_id      INT UNSIGNED      NOT NULL,
  estado_anterior VARCHAR(25)       NULL,
  estado_nuevo    VARCHAR(25)       NOT NULL,
  usuario_id      INT UNSIGNED      NOT NULL,
  comentario      VARCHAR(1000)     NULL,
  fecha           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_hist_reporte (reporte_id, fecha),
  CONSTRAINT fk_hist_reporte  FOREIGN KEY (reporte_id)      REFERENCES reporte_produccion (id),
  CONSTRAINT fk_hist_anterior FOREIGN KEY (estado_anterior) REFERENCES estado_reporte (codigo),
  CONSTRAINT fk_hist_nuevo    FOREIGN KEY (estado_nuevo)    REFERENCES estado_reporte (codigo),
  CONSTRAINT fk_hist_usuario  FOREIGN KEY (usuario_id)      REFERENCES usuario (id)
) ENGINE=InnoDB;

-- Observaciones de la estadígrafa al solicitar correcciones
CREATE TABLE observacion_revision (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  reporte_id          INT UNSIGNED      NOT NULL,
  reporte_vacuna_id   INT UNSIGNED      NULL COMMENT 'NULL = observación general del reporte',
  detalle_id          BIGINT UNSIGNED   NULL COMMENT 'Celda puntual observada, si aplica',
  usuario_id          INT UNSIGNED      NOT NULL,
  texto               VARCHAR(1000)     NOT NULL,
  atendida            BOOLEAN           NOT NULL DEFAULT FALSE,
  atendida_en         DATETIME          NULL,
  creado_en           DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_obs_reporte (reporte_id),
  CONSTRAINT fk_obs_reporte FOREIGN KEY (reporte_id)        REFERENCES reporte_produccion (id),
  CONSTRAINT fk_obs_repvac  FOREIGN KEY (reporte_vacuna_id) REFERENCES reporte_vacuna (id) ON DELETE SET NULL,
  CONSTRAINT fk_obs_detalle FOREIGN KEY (detalle_id)        REFERENCES detalle_produccion (id) ON DELETE SET NULL,
  CONSTRAINT fk_obs_usuario FOREIGN KEY (usuario_id)        REFERENCES usuario (id)
) ENGINE=InnoDB;

-- Resultado de ejecutar las reglas de validación (definidas en MongoDB)
CREATE TABLE resultado_validacion (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  reporte_id          INT UNSIGNED      NOT NULL,
  reporte_vacuna_id   INT UNSIGNED      NULL,
  detalle_id          BIGINT UNSIGNED   NULL,
  regla_codigo        VARCHAR(40)       NOT NULL COMMENT 'Código de la regla en reglas_validacion',
  regla_version       SMALLINT UNSIGNED NOT NULL,
  severidad           ENUM('ERROR','ADVERTENCIA') NOT NULL COMMENT 'ERROR bloquea el envío',
  mensaje             VARCHAR(500)      NOT NULL,
  estado              ENUM('ABIERTO','CORREGIDO','JUSTIFICADO') NOT NULL DEFAULT 'ABIERTO',
  justificacion       VARCHAR(500)      NULL COMMENT 'Solo para advertencias',
  ejecutado_en        DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_val_reporte (reporte_id, severidad, estado),
  CONSTRAINT fk_val_reporte FOREIGN KEY (reporte_id)        REFERENCES reporte_produccion (id),
  CONSTRAINT fk_val_repvac  FOREIGN KEY (reporte_vacuna_id) REFERENCES reporte_vacuna (id) ON DELETE CASCADE,
  CONSTRAINT fk_val_detalle FOREIGN KEY (detalle_id)        REFERENCES detalle_produccion (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Rectificación: cambio justificado después del cierre
CREATE TABLE solicitud_rectificacion (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  reporte_id          INT UNSIGNED      NOT NULL,
  solicitado_por      INT UNSIGNED      NOT NULL,
  motivo              VARCHAR(1000)     NOT NULL,
  evidencia_ruta      VARCHAR(255)      NULL COMMENT 'Documento de respaldo (oficio, acta); nunca datos de pacientes',
  estado              ENUM('PENDIENTE','AUTORIZADA','RECHAZADA','APLICADA') NOT NULL DEFAULT 'PENDIENTE',
  resuelto_por        INT UNSIGNED      NULL,
  comentario_resolucion VARCHAR(500)    NULL,
  solicitado_en       DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resuelto_en         DATETIME          NULL,
  aplicado_en         DATETIME          NULL,
  PRIMARY KEY (id),
  KEY ix_rect_reporte (reporte_id, estado),
  CONSTRAINT fk_rect_reporte   FOREIGN KEY (reporte_id)     REFERENCES reporte_produccion (id),
  CONSTRAINT fk_rect_solicita  FOREIGN KEY (solicitado_por) REFERENCES usuario (id),
  CONSTRAINT fk_rect_resuelve  FOREIGN KEY (resuelto_por)   REFERENCES usuario (id)
) ENGINE=InnoDB;

-- Evidencia del dato anterior y del nuevo en cada celda rectificada
CREATE TABLE rectificacion_detalle (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  solicitud_id        INT UNSIGNED      NOT NULL,
  detalle_id          BIGINT UNSIGNED   NULL COMMENT 'NULL si la rectificación agrega una combinación nueva',
  reporte_vacuna_id   INT UNSIGNED      NOT NULL,
  dosis_id            SMALLINT UNSIGNED NOT NULL,
  municipio_procedencia_id SMALLINT UNSIGNED NOT NULL,
  clave_combinacion   VARCHAR(255)      NOT NULL DEFAULT '' COMMENT 'Identifica la celda aunque detalle_id se haya creado en la rectificación',
  cantidad_anterior   INT UNSIGNED      NOT NULL,
  cantidad_nueva      INT UNSIGNED      NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_rectdet_solicitud FOREIGN KEY (solicitud_id)      REFERENCES solicitud_rectificacion (id),
  CONSTRAINT fk_rectdet_detalle   FOREIGN KEY (detalle_id)        REFERENCES detalle_produccion (id) ON DELETE SET NULL,
  CONSTRAINT fk_rectdet_repvac    FOREIGN KEY (reporte_vacuna_id) REFERENCES reporte_vacuna (id),
  CONSTRAINT fk_rectdet_dosis     FOREIGN KEY (dosis_id)          REFERENCES dosis (id),
  CONSTRAINT fk_rectdet_proc      FOREIGN KEY (municipio_procedencia_id) REFERENCES municipio (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- MÓDULO 5. INDICADORES (resultados; la configuración vive en MongoDB)
-- -----------------------------------------------------------------------------

CREATE TABLE corrida_calculo (
  id                  INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  ddriss_id           TINYINT UNSIGNED  NOT NULL COMMENT 'DDRISS calculada',
  anio                SMALLINT UNSIGNED NOT NULL,
  mes_hasta           TINYINT UNSIGNED  NOT NULL COMMENT 'Mes de corte del cálculo acumulado',
  disparada_por       INT UNSIGNED      NULL COMMENT 'NULL = proceso automático (p. ej. al cerrar periodo)',
  motivo              ENUM('CIERRE_PERIODO','RECTIFICACION','MANUAL','PROGRAMADA') NOT NULL,
  estado              ENUM('EN_PROCESO','COMPLETADA','FALLIDA') NOT NULL DEFAULT 'EN_PROCESO',
  iniciada_en         DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finalizada_en       DATETIME          NULL,
  vigente             BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'Solo una corrida vigente por (ddriss, anio, mes_hasta)',
  PRIMARY KEY (id),
  KEY ix_corrida_vigente (ddriss_id, anio, mes_hasta, vigente),
  CONSTRAINT fk_corrida_ddriss  FOREIGN KEY (ddriss_id)     REFERENCES ddriss (id),
  CONSTRAINT fk_corrida_usuario FOREIGN KEY (disparada_por) REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Cada ejecución del motor de indicadores';

CREATE TABLE resultado_indicador (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  corrida_id          INT UNSIGNED      NOT NULL,
  indicador_codigo    VARCHAR(40)       NOT NULL COMMENT 'Código en configuracion_indicadores',
  indicador_version   SMALLINT UNSIGNED NOT NULL,
  municipio_id        SMALLINT UNSIGNED NULL COMMENT 'NULL = nivel departamental',
  vacuna_id           SMALLINT UNSIGNED NOT NULL,
  dosis_id            SMALLINT UNSIGNED NULL COMMENT 'Dosis evaluada (o dosis final en deserción)',
  filtro_dimensiones  VARCHAR(255)      NOT NULL DEFAULT '' COMMENT 'Filtro aplicado, en la misma forma canónica (grupo_edad=MENOR_1)',
  anio                SMALLINT UNSIGNED NOT NULL,
  mes                 TINYINT UNSIGNED  NOT NULL COMMENT 'Mes de corte',
  es_proyeccion       BOOLEAN           NOT NULL DEFAULT FALSE COMMENT 'TRUE = estimación; se muestra diferenciada del dato real',
  numerador           DECIMAL(14,2)     NULL,
  denominador         DECIMAL(14,2)     NULL,
  valor               DECIMAL(9,4)      NULL COMMENT 'Porcentaje o tasa según el indicador',
  meta                DECIMAL(9,4)      NULL,
  brecha_dosis        INT               NULL COMMENT 'Dosis aproximadas faltantes para la meta',
  cumple_meta         BOOLEAN           NULL,
  calculado_en        DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_resultado (corrida_id, indicador_codigo, municipio_id, vacuna_id, dosis_id, filtro_dimensiones, anio, mes, es_proyeccion),
  KEY ix_resultado_consulta (indicador_codigo, anio, mes, vacuna_id, municipio_id),
  CONSTRAINT fk_resind_corrida   FOREIGN KEY (corrida_id)   REFERENCES corrida_calculo (id),
  CONSTRAINT fk_resind_municipio FOREIGN KEY (municipio_id) REFERENCES municipio (id),
  CONSTRAINT fk_resind_vacuna    FOREIGN KEY (vacuna_id)    REFERENCES vacuna (id),
  CONSTRAINT fk_resind_dosis     FOREIGN KEY (dosis_id)     REFERENCES dosis (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- MÓDULO 7. ALERTAS
-- -----------------------------------------------------------------------------

CREATE TABLE alerta (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  tipo                ENUM('REPORTE_PENDIENTE','CALIDAD','COBERTURA_BAJO_META','PROCESO') NOT NULL,
  severidad           ENUM('INFO','ADVERTENCIA','CRITICA') NOT NULL DEFAULT 'ADVERTENCIA',
  titulo              VARCHAR(150)      NOT NULL,
  mensaje             VARCHAR(1000)     NOT NULL,
  ddriss_id           TINYINT UNSIGNED  NULL COMMENT 'DDRISS a cuya bandeja pertenece; NULL = alerta de nivel nacional',
  periodo_id          SMALLINT UNSIGNED NULL,
  municipio_id        SMALLINT UNSIGNED NULL,
  establecimiento_id  INT UNSIGNED      NULL,
  reporte_id          INT UNSIGNED      NULL,
  resultado_indicador_id BIGINT UNSIGNED NULL,
  rol_destino_id      TINYINT UNSIGNED  NULL COMMENT 'Rol que debe ver la alerta',
  estado              ENUM('ACTIVA','ATENDIDA','DESCARTADA') NOT NULL DEFAULT 'ACTIVA',
  atendida_por        INT UNSIGNED      NULL,
  atendida_en         DATETIME          NULL,
  generada_en         DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_alerta_estado (estado, tipo, generada_en),
  KEY ix_alerta_ddriss (ddriss_id, estado),
  CONSTRAINT fk_alerta_ddriss    FOREIGN KEY (ddriss_id)              REFERENCES ddriss (id),
  CONSTRAINT fk_alerta_periodo   FOREIGN KEY (periodo_id)             REFERENCES periodo (id),
  CONSTRAINT fk_alerta_municipio FOREIGN KEY (municipio_id)           REFERENCES municipio (id),
  CONSTRAINT fk_alerta_est       FOREIGN KEY (establecimiento_id)     REFERENCES establecimiento (id),
  CONSTRAINT fk_alerta_reporte   FOREIGN KEY (reporte_id)             REFERENCES reporte_produccion (id),
  CONSTRAINT fk_alerta_resind    FOREIGN KEY (resultado_indicador_id) REFERENCES resultado_indicador (id),
  CONSTRAINT fk_alerta_rol       FOREIGN KEY (rol_destino_id)         REFERENCES rol (id),
  CONSTRAINT fk_alerta_usuario   FOREIGN KEY (atendida_por)           REFERENCES usuario (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- MÓDULO 8. AUDITORÍA Y TRAZABILIDAD
--  Una sola bitácora de solo inserción, clasificada por módulo y acción; cubre
--  las bitácoras de usuarios, producción, flujo de revisión, rectificaciones y
--  configuraciones (incluidos los cambios hechos en MongoDB).
-- -----------------------------------------------------------------------------

CREATE TABLE bitacora (
  id                  BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  fecha               DATETIME(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  usuario_id          INT UNSIGNED      NULL COMMENT 'NULL en intentos de acceso fallidos o procesos automáticos',
  nombre_usuario_intento VARCHAR(50)    NULL COMMENT 'Usuario tecleado en un inicio de sesión fallido',
  modulo              ENUM('USUARIOS','CONFIGURACION','PRODUCCION','REVISION','RECTIFICACION','INDICADORES','REPORTES','SISTEMA') NOT NULL,
  accion              VARCHAR(40)       NOT NULL COMMENT 'Ej.: LOGIN_OK, LOGIN_FALLIDO, CREAR, ACTUALIZAR, DESACTIVAR, CAMBIO_ESTADO, PUBLICAR_ESQUEMA',
  entidad             VARCHAR(60)       NOT NULL COMMENT 'Tabla MySQL o colección MongoDB afectada',
  entidad_id          VARCHAR(40)       NULL COMMENT 'Id numérico de MySQL u ObjectId de MongoDB',
  valores_anteriores  JSON              NULL,
  valores_nuevos      JSON              NULL,
  ip_origen           VARCHAR(45)       NULL,
  agente_usuario      VARCHAR(255)      NULL,
  PRIMARY KEY (id),
  KEY ix_bitacora_fecha   (fecha),
  KEY ix_bitacora_usuario (usuario_id, fecha),
  KEY ix_bitacora_entidad (entidad, entidad_id),
  KEY ix_bitacora_modulo  (modulo, accion, fecha),
  CONSTRAINT fk_bitacora_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB COMMENT='Solo INSERT; el usuario de la aplicación no tiene UPDATE/DELETE sobre esta tabla';

-- =============================================================================
-- VISTAS DE APOYO (equivalentes digitales de los tres Excel actuales)
-- =============================================================================

-- Producción con municipio de aplicación y de procedencia resueltos
CREATE VIEW v_produccion AS
SELECT  p.anio, p.mes, p.id AS periodo_id,
        r.id AS reporte_id, r.estado,
        dr.id AS ddriss_id, dr.codigo AS ddriss_codigo,
        e.id AS establecimiento_id, e.nombre AS establecimiento,
        ma.id AS municipio_aplicacion_id, ma.nombre AS municipio_aplicacion,
        mp.id AS municipio_procedencia_id, mp.nombre AS municipio_procedencia,
        v.id AS vacuna_id, v.codigo AS vacuna_codigo,
        d.id AS dosis_id, d.codigo AS dosis_codigo, d.orden AS dosis_orden,
        dp.id AS detalle_id, dp.clave_combinacion,
        rv.esquema_version,
        dp.cantidad,
        (dp.municipio_procedencia_id = e.municipio_id) AS es_poblacion_propia,
        e.solo_cobertura
FROM detalle_produccion dp
JOIN reporte_vacuna     rv ON rv.id = dp.reporte_vacuna_id
JOIN reporte_produccion r  ON r.id  = rv.reporte_id
JOIN periodo            p  ON p.id  = r.periodo_id
JOIN establecimiento    e  ON e.id  = r.establecimiento_id
JOIN ddriss             dr ON dr.id = e.ddriss_id
JOIN municipio          ma ON ma.id = e.municipio_id
JOIN municipio          mp ON mp.id = dp.municipio_procedencia_id
JOIN vacuna             v  ON v.id  = rv.vacuna_id
JOIN dosis              d  ON d.id  = dp.dosis_id;

-- Producción en formato largo con sus dimensiones: base de los filtros del
-- módulo 6 (p. ej. WHERE dimension_codigo = 'sexo' AND valor_codigo = 'F').
CREATE VIEW v_produccion_dimension AS
SELECT  vp.*, dd.dimension_codigo, dd.valor_codigo
FROM v_produccion vp
JOIN detalle_dimension dd ON dd.detalle_id = vp.detalle_id;

-- Excel 1 (dosis_poblacion_propia) y Excel 2 (dosis_total: producción total,
-- incluidos Migrantes). dosis_otros_municipios es la diferencia entre ambos.
-- Los establecimientos con solo_cobertura (Hospital de San Marcos) no entran
-- aquí; solo suman en v_produccion_atribuida (Excel 3).
CREATE VIEW v_consolidado_establecimiento AS
SELECT  periodo_id, anio, mes, ddriss_id, ddriss_codigo,
        establecimiento_id, establecimiento,
        municipio_aplicacion_id, vacuna_id, dosis_id,
        SUM(CASE WHEN es_poblacion_propia     THEN cantidad ELSE 0 END) AS dosis_poblacion_propia,
        SUM(CASE WHEN NOT es_poblacion_propia THEN cantidad ELSE 0 END) AS dosis_otros_municipios,
        SUM(cantidad)                                                   AS dosis_total
FROM v_produccion
WHERE estado IN ('APROBADO','CERRADO','RECTIFICACION')
  AND NOT solo_cobertura
GROUP BY periodo_id, anio, mes, ddriss_id, ddriss_codigo,
         establecimiento_id, establecimiento,
         municipio_aplicacion_id, vacuna_id, dosis_id;

-- Excel 3: numerador de cobertura con atribución por procedencia (solo datos
-- cerrados). Solo cuentan las procedencias del departamento de la DDRISS que
-- recibió el reporte (los 30 municipios de San Marcos); Migrantes (9999) y
-- otros departamentos quedan fuera, aunque sí suman en la producción total.
-- Incluye a los establecimientos con solo_cobertura (Hospital de San Marcos).
CREATE VIEW v_produccion_atribuida AS
SELECT  vp.anio, vp.mes, vp.ddriss_id, vp.municipio_procedencia_id AS municipio_id,
        vp.vacuna_id, vp.dosis_id, SUM(vp.cantidad) AS dosis_atribuidas
FROM v_produccion vp
JOIN ddriss    dr ON dr.id = vp.ddriss_id
JOIN municipio mp ON mp.id = vp.municipio_procedencia_id
WHERE vp.estado = 'CERRADO'
  AND mp.departamento_id = dr.departamento_id
GROUP BY vp.anio, vp.mes, vp.ddriss_id, vp.municipio_procedencia_id, vp.vacuna_id, vp.dosis_id;

-- =============================================================================
-- DATOS SEMILLA MÍNIMOS (catálogos que el diseño necesita para funcionar)
-- =============================================================================

INSERT INTO rol (codigo, nombre, descripcion) VALUES
 ('ESTABLECIMIENTO', 'Personal del establecimiento', 'Registra y corrige la producción mensual'),
 ('REVISOR',         'Estadígrafa / revisor DDRISS', 'Revisa, solicita correcciones, aprueba y cierra periodos'),
 ('EPIDEMIOLOGIA',   'Departamento de Epidemiología', 'Consulta indicadores, mapas, alertas, brechas, proyecciones e informes'),
 ('ADMINISTRADOR',   'Administrador',                'Gestiona usuarios, catálogos y configuraciones, y consulta informes'),
 ('AUTORIDAD',       'Autoridades (solo consulta)',  'Consulta de resultados e informes de su DDRISS, o de todas si no tiene DDRISS asignada');

INSERT INTO estado_reporte (codigo, nombre, permite_edicion, orden) VALUES
 ('BORRADOR',              'Borrador',              TRUE,  1),
 ('ENVIADO',               'Enviado',               FALSE, 2),
 ('EN_REVISION',           'En revisión',           FALSE, 3),
 ('CORRECCION_SOLICITADA', 'Corrección solicitada', FALSE, 4),
 ('APROBADO',              'Aprobado',              FALSE, 5),
 ('CERRADO',               'Cerrado',               FALSE, 6),
 ('RECTIFICACION',         'Rectificación',         TRUE,  7);

-- Transiciones del diagrama de estados de la propuesta v2 (rol_id según el
-- orden de inserción de rol). "Corrección solicitada" vuelve a Borrador,
-- donde el establecimiento corrige y envía de nuevo.
INSERT INTO transicion_estado (estado_origen, estado_destino, rol_id, requiere_comentario) VALUES
 ('BORRADOR',              'ENVIADO',               1, FALSE),
 ('ENVIADO',               'EN_REVISION',           2, FALSE),
 ('EN_REVISION',           'CORRECCION_SOLICITADA', 2, TRUE),
 ('EN_REVISION',           'APROBADO',              2, FALSE),
 ('CORRECCION_SOLICITADA', 'BORRADOR',              1, FALSE),
 ('APROBADO',              'CERRADO',               2, FALSE),
 ('CERRADO',               'RECTIFICACION',         2, TRUE),
 ('RECTIFICACION',         'CERRADO',               2, TRUE);

INSERT INTO tipo_establecimiento (codigo, nombre) VALUES
 ('HOSP', 'Hospital'), ('CAP', 'Centro de Atención Permanente'),
 ('CS', 'Centro de Salud'), ('PS', 'Puesto de Salud'),
 ('CAIMI', 'Centro de Atención Integral Materno Infantil'),
 ('CC', 'Centro Comunitario'), ('CM', 'Casa Materna'),
 ('UM', 'Unidad Mínima'), ('INST', 'Otra institución');

-- Los tres primeros conservan los id 1 a 3, que usan municipio y ddriss; los
-- otros 20 del INE (SPEC 77) van después.
INSERT INTO departamento (codigo_ine, nombre) VALUES
 ('12', 'San Marcos'),
 ('99', 'No especificado / otro'),
 ('09', 'Quetzaltenango'),
 ('01', 'Guatemala'), ('02', 'El Progreso'), ('03', 'Sacatepéquez'),
 ('04', 'Chimaltenango'), ('05', 'Escuintla'), ('06', 'Santa Rosa'),
 ('07', 'Sololá'), ('08', 'Totonicapán'), ('10', 'Suchitepéquez'),
 ('11', 'Retalhuleu'), ('13', 'Huehuetenango'), ('14', 'Quiché'),
 ('15', 'Baja Verapaz'), ('16', 'Alta Verapaz'), ('17', 'Petén'),
 ('18', 'Izabal'), ('19', 'Zacapa'), ('20', 'Chiquimula'),
 ('21', 'Jalapa'), ('22', 'Jutiapa');

-- Única DDRISS que opera el proyecto. Sus distritos de salud se cargan con
-- ddriss_id = 1; agregar otra DDRISS es insertar datos, no cambiar tablas.
INSERT INTO ddriss (codigo, nombre, departamento_id) VALUES
 ('DDRISS_SM', 'DDRISS San Marcos', 1);

-- 30 municipios de San Marcos (verificar códigos contra el catálogo INE y el GeoJSON)
INSERT INTO municipio (departamento_id, codigo_ine, nombre) VALUES
 (1,'1201','San Marcos'), (1,'1202','San Pedro Sacatepéquez'),
 (1,'1203','San Antonio Sacatepéquez'), (1,'1204','Comitancillo'),
 (1,'1205','San Miguel Ixtahuacán'), (1,'1206','Concepción Tutuapa'),
 (1,'1207','Tacaná'), (1,'1208','Sibinal'),
 (1,'1209','Tajumulco'), (1,'1210','Tejutla'),
 (1,'1211','San Rafael Pie de la Cuesta'), (1,'1212','Nuevo Progreso'),
 (1,'1213','El Tumbador'), (1,'1214','El Rodeo'),
 (1,'1215','Malacatán'), (1,'1216','Catarina'),
 (1,'1217','Ayutla'), (1,'1218','Ocós'),
 (1,'1219','San Pablo'), (1,'1220','El Quetzal'),
 (1,'1221','La Reforma'), (1,'1222','Pajapita'),
 (1,'1223','Ixchiguán'), (1,'1224','San José Ojetenam'),
 (1,'1225','San Cristóbal Cucho'), (1,'1226','Sipacapa'),
 (1,'1227','Esquipulas Palo Gordo'), (1,'1228','Río Blanco'),
 (1,'1229','San Lorenzo'), (1,'1230','La Blanca'),
 (2,'9999','Migrantes / fuera de San Marcos'),  -- fila "Migrantes" del 5C; también procedencia desconocida
 (3,'0920','Coatepeque');  -- establecimiento externo que atiende población de San Marcos; verificar código INE

-- Vacunas y dosis (v0.7): columna "Vacuna" y dosis del Registro Único de
-- Vacunación del MSPAS (16/10/2026) más las vacunas del 5C que no aparecen en
-- él (BCG, Hepatitis B RN, Rotavirus, Neumococo pediátrico, DPT). Son EJEMPLOS
-- sujetos a cambios. Hexavalente reemplaza a Pentavalente y conserva su id 2;
-- v0.8: IPV y OPV se fusionan en POLIO (id 6); la presentación de cada dosis
-- (IPV u OPV) es la dimensión "presentacion" de MongoDB.
-- los ids 1 a 4 se conservan porque los esquemas de ejemplo de MongoDB los usan.
-- Los valores de sexo, grupo de edad, embarazo, etc. no se siembran aquí:
-- viven en la colección catalogo_dimensiones de MongoDB.
INSERT INTO vacuna (codigo, nombre, orden_informe) VALUES
 ('BCG',       'BCG', 2),
 ('HEXA',      'Hexavalente', 4),
 ('SPR',       'Sarampión, Paperas y Rubéola (SPR)', 9),
 ('TD',        'Toxoide tetánico y diftérico (Td)', 13),
 ('HEPB',      'Hepatitis B (recién nacido)', 1),
 ('POLIO',     'Polio (IPV u OPV por dosis)', 3),
 ('ROTA',      'Rotavirus', 6),
 ('NEUMO',     'Neumococo pediátrico', 7),
 ('INFLU_PED', 'Influenza pediátrica', 8),
 ('DPT',       'DPT (refuerzos)', 10),
 ('VPH',       'Virus del papiloma humano (VPH)', 11),
 ('TDAP',      'Tdap', 12),
 ('SR',        'Sarampión y Rubéola (SR)', 14),
 ('HEPB_PED',  'Hepatitis B pediátrica', 15),
 ('HEPB_ADU',  'Hepatitis B para adulto', 16),
 ('INFLU_EST', 'Influenza estacional', 17),
 ('NEUMO13',   'Neumococo 13 valente', 18),
 ('NEUMO23',   'Neumococo 23 valente', 19),
 ('VARICELA',  'Varicela', 20),
 ('COVID19',   'COVID-19', 21),
 ('FA',        'Fiebre amarilla', 22);

-- completa_esquema = última dosis (no refuerzo) de cada vacuna; es_trazadora =
-- dosis con "porcentaje del mes" en el 5C. Ambos son ejemplos.
INSERT INTO dosis (vacuna_id, codigo, nombre, orden, completa_esquema, es_trazadora) VALUES
 (1,  'UNICA', 'Dosis única',      1, TRUE,  TRUE),
 (2,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (2,  'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (2,  'D3',    'Tercera dosis',    3, TRUE,  TRUE),
 (2,  'R1',    'Primer refuerzo',  4, FALSE, FALSE),
 (3,  'D1',    'Dosis única',      1, TRUE,  TRUE),
 (3,  'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (4,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (4,  'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (4,  'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (4,  'R1',    'Primer refuerzo',  4, FALSE, FALSE),
 (4,  'R2',    'Segundo refuerzo', 5, FALSE, FALSE),
 (5,  'UNICA', 'Dosis al nacer',   1, TRUE,  TRUE),
 (6,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (6,  'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (6,  'D3',    'Tercera dosis',    3, TRUE,  TRUE),
 (6,  'R1',    'Primer refuerzo',  4, FALSE, TRUE),
 (6,  'R2',    'Segundo refuerzo', 5, FALSE, TRUE),
 (7,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (7,  'D2',    'Segunda dosis',    2, TRUE,  TRUE),
 (8,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (8,  'D2',    'Segunda dosis',    2, TRUE,  TRUE),
 (8,  'R1',    'Primer refuerzo',  3, FALSE, TRUE),
 (9,  'D1',    'Primera dosis',    1, FALSE, FALSE),
 (9,  'D2',    'Segunda dosis',    2, FALSE, TRUE),
 (9,  'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (9,  'R1',    'Primer refuerzo',  4, FALSE, FALSE),
 (10, 'R1',    'Primer refuerzo',  1, FALSE, TRUE),
 (10, 'R2',    'Segundo refuerzo', 2, TRUE,  TRUE),
 (11, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (11, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (11, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (12, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (12, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (12, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (12, 'R1',    'Primer refuerzo',  4, FALSE, FALSE),
 (12, 'R2',    'Segundo refuerzo', 5, FALSE, FALSE),
 (12, 'R3',    'Tercer refuerzo',  6, FALSE, FALSE),
 (13, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (13, 'D2',    'Segunda dosis',    2, TRUE,  FALSE),
 (14, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (14, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (14, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (15, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (15, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (15, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (16, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (16, 'D2',    'Segunda dosis',    2, TRUE,  FALSE),
 (16, 'R1',    'Primer refuerzo',  3, FALSE, FALSE),
 (17, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (17, 'D2',    'Segunda dosis',    2, TRUE,  FALSE),
 (18, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (18, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (18, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (19, 'D1',    'Primera dosis',    1, TRUE,  FALSE),
 (19, 'R1',    'Primer refuerzo',  2, FALSE, FALSE),
 (20, 'D1',    'Primera dosis',    1, FALSE, FALSE),
 (20, 'D2',    'Segunda dosis',    2, FALSE, FALSE),
 (20, 'D3',    'Tercera dosis',    3, TRUE,  FALSE),
 (21, 'D1',    'Primera dosis',    1, TRUE,  FALSE),
 -- SPR según la DDRISS (SPEC 81, 2026-11-29): D1 es la dosis única de 1 a < 2
 -- años, R1 el refuerzo de los 18 meses y R2 el de 2 a 6 años. D2 queda
 -- inactiva. Van al final para no mover los id de las demás dosis.
 (3,  'R1',    'Primer refuerzo',  3, FALSE, FALSE),
 (3,  'R2',    'Segundo refuerzo', 4, FALSE, FALSE);

UPDATE dosis SET activa = FALSE WHERE vacuna_id = 3 AND codigo = 'D2';

-- Grupos de población = encabezados del 5C (a confirmar contra el archivo de
-- población del MSPAS). Mismos códigos que los valores de grupo_edad en MongoDB.
INSERT INTO clasificacion_poblacion (codigo, descripcion) VALUES
 ('NACIDOS_VIVOS', 'Nacidos vivos (columna N/V del 5C)'),
 ('MENOR_1',       'Menores de 1 año'),
 ('1_A_MENOR_2',   'De 1 a menos de 2 años'),
 ('4_ANIOS',       'Niñas y niños de 4 años'),
 ('1_A_5',         'De 1 a menos de 6 años'),
 ('MEF_15_49',     'Mujeres de 15 a 49 años'),
 ('EMBARAZADAS',   'Mujeres embarazadas esperadas'),
 -- Columnas del Excel de población de Estadística (SPEC 82, HU-14). 10_14 se
 -- llama como el valor de grupo_edad que ya usa VPH.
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

-- Grupos de edad de la producción histórica (SPEC 81): existen porque cada
-- valor de grupo_edad debe estar aquí, pero no se listan en «Población».
INSERT INTO clasificacion_poblacion (codigo, descripcion, en_poblacion) VALUES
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

-- Permisos (v0.6). Solo se siembran los que el diseño ya fija; el resto se
-- define con el backend.
INSERT INTO permiso (codigo, modulo, descripcion) VALUES
 ('POBLACION_REGISTRAR', 'CONFIGURACION_CATALOGOS', 'Registrar y actualizar la población anual por municipio y grupo de edad');

-- Por ahora solo el Administrador registra la población (provisional, sujeto a
-- cambios: pasarlo a otro rol es cambiar esta fila).
INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.id, p.id FROM rol r JOIN permiso p ON p.codigo = 'POBLACION_REGISTRAR'
 WHERE r.codigo = 'ADMINISTRADOR';
