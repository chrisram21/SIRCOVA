# SPEC 81 — Importar la producción histórica de los Excel del 5C

> **Estado:** Aprobado
> **Historia:** ninguna (decisión del equipo del 2026-11-26 para la puesta en producción)
> **Origen:** retroalimentacion
> **Depende de:** SPEC 05, SPEC 13, SPEC 15, SPEC 18 y SPEC 70
> **Fecha:** 2026-11-26
> **Objetivo:** Que los desarrolladores carguen una sola vez, con un script fuera de la aplicación, la producción mensual de los tres Excel del 5C (población propia, total y cobertura) en una tabla nueva `produccion_historica`, para que la DDRISS empiece a usar el sistema con sus datos reales anteriores.

## Por qué existe este spec

La DDRISS lleva la producción en tres Excel por año (`docs/contexto/CONTEXTO PROYECTO SIRCOVA.md`):

- **Excel 1** («5C Inmunizaciones»): lo que cada municipio vacunó a su propia población.
- **Excel 2** («… OTROS MUNICIPIOS»): la producción total de cada municipio, incluidos los Migrantes.
- **Excel 3** («… COBERTURA»): las dosis atribuidas al municipio de residencia (solo los 30 de San Marcos), que son la base de la cobertura.

Cada hoja (enero a diciembre y «consolidado») tiene una fila por municipio (1201 a 1230 y Migrantes) y unas 90 columnas del formulario SIGSA-S5c. El sistema guarda la producción por reporte de establecimiento, con su municipio de procedencia (`detalle_produccion`). Los Excel están por municipio y no traen el cruce «quién vacunó a quién», así que no se pueden convertir en reportes sin inventar datos.

**Lo que se decidió en la conversación previa (2026-11-26):**

- **Camino B:** una tabla aparte, `produccion_historica`, que guarda los tres Excel tal como vienen (tipos `PROPIA`, `TOTAL` y `ATRIBUIDA`). No se crean reportes ni se pasa por `transicion_estado`.
- **Es un proceso de los desarrolladores, no del sistema.** Se hace una vez, al pasar a producción. No hay endpoints, pantalla ni permisos nuevos.
- **Claude une los tres Excel** y genera un JSON con un formato fijo, junto con un informe de incongruencias. El importador del repositorio solo lee ese JSON.
- La correspondencia entre las columnas del 5C y la vacuna, la dosis y las dimensiones vive en un archivo junto al importador, no en MongoDB.
- Se guarda con `clave_combinacion` y los códigos del catálogo de dimensiones, para que los indicadores filtren igual que con los reportes.
- Las incongruencias se informan y no se corrigen. Entran solo los meses de 2026 con datos en los tres Excel.
- **Un mes que ya tiene reportes se rechaza.** Esta única vez, en la base de prueba de Aiven, los reportes de prueba de esos meses se limpian a mano antes de importar, con autorización. En producción la base es nueva.
- Volver a importar un mes que ya tiene histórico lo reemplaza.
- Las columnas sin vacuna, dosis o dimensión en el catálogo se dan de alta antes de importar, desde las pantallas de Vacunas (SPEC 15) y Dimensiones (SPEC 18), después de validarlas con la DDRISS.
- Hay dos specs: este (tabla, archivos y carga) y otro posterior para que indicadores, informes, Producción y el mapa lean el histórico.

## Pausa (2026-11-26, actualizada el 2026-11-27)

**El spec está en pausa después del paso 2**, a la espera de las respuestas de la DDRISS y las decisiones del equipo de abajo. El 2026-11-27 llegaron los Excel nuevos de 2026 y el paso 2 se repitió con ellos.

**Hecho:**

- Paso 1 completo. Las tablas están en el `01` y en el `15`, y la v0.13 en `CONTEXTO BD.md`. El `15` **ya se corrió en la base de prueba de Aiven** (dos veces, sin error): las dos tablas existen y están vacías.
- Paso 2, segunda versión (2026-11-27), con los Excel nuevos:
  - Son `5C Inmunizaciones 2026.xlsx` (Excel 1), `5C Inmunizaciones OTROS MUNICIPIOS  2026.xlsx` (Excel 2) y `COBERTURA2026.xlsx` (Excel 3).
  - Traen datos de enero a octubre en los tres, y el Excel 3 ya no es igual al Excel 1.
  - `backend/scripts/historico/columnas-5c-2026.json` tiene 55 correspondencias seguras con datos, 31 con `por_confirmar` (29 con datos) y 13 ignoradas.
  - Hay 43 encabezados con datos que piden altas o una decisión.
  - El catálogo de la base de prueba es igual a la semilla: todavía no hay altas.
- `.gitignore` con `backend/scripts/historico/datos/`.

**Solo en la máquina de Chris (fuera de git):** `backend/scripts/historico/datos/GUIA-UNION-EXCEL.md`, que es la guía para unir los Excel, y `datos/correspondencia-pendientes-2026.md`, con el detalle de cada encabezado pendiente. Lo esencial de los dos está en este spec.

**Lo que falta decidir.** Cada pregunta trae su propuesta. Las cifras son las dosis de enero a octubre de 2026, en el orden Excel 1 · Excel 2 · Excel 3.

Con la DDRISS:

1. **¿Las dosis de campaña cuentan para la cobertura regular?** Son SPR y SR por edad, dosis cero y grupos priorizados: 57 513 · 58 762 · 59 113. Propuesta: no cuentan, se cargan separadas.
2. **¿Qué cuenta cada columna de SPR?** Son «1 a < 2 años · SPR», «SPR Ref. 1 año», «SPR Ref. 2 a 6» y «SPR (2 a < 6 años)»: 34 552 · 35 174 · 34 941. Las dos primeras quedarían como la misma vacuna, dosis y grupo. Propuesta: SPR de 1 a < 2 es la 1.ª dosis y SPR Ref. 2 a 6 la 2.ª; la DDRISS aclara «SPR Ref. 1 año».
3. **Si el 5C no dice la dosis, ¿es la 1.ª?** Aplica a VPH niñas y niños, TDAP, SR, Influenza adulto y neumococo de campaña: 47 109 · 48 438 · 48 128. Propuesta: sí, como regla única.
4. **¿A quién es la columna «TDAP» suelta, y el TDAP de 10 años va en el grupo 10 a 14?** Son 30 252 · 30 660 · 30 614. Propuesta: la suelta es de embarazadas; la de 10 años va en `10_14`, separada por sexo.
5. **¿Qué edades cubre «Td · Otros grupos de edad»?** Son 15 168 · 16 015 · 16 064. Propuesta: un solo grupo «Otros grupos de edad».
6. **¿Qué cuenta el bloque aparte «Hexavalente» (1.ª, 2.ª, 3.ª y R1) y el «Hexavalente/ Esquema acelerado»?** El bloque aparece en enero y en octubre, además de la columna principal de Hexavalente < 1 año. El acelerado solo aparece en octubre. Son 670 · 691 · 670. En enero, el Excel 1 y el 3 escriben mal sus encabezados («OPV», «HEXAVALENTE», «R1 · 8»), y se reconocen por su lugar. Propuesta: el bloque es Hexavalente de niños que pasan de Pentavalente (falta el grupo de edad), y el acelerado se distingue como el esquema atrasado (A).

Del equipo:

- **A. Campaña, esquema atrasado y esquema acelerado.** Propuesta: una dimensión nueva `estrategia` (REGULAR, CAMPANIA, ESQUEMA_ATRASADO y, si la pregunta 6 lo confirma, ESQUEMA_ACELERADO) que solo llevan esas columnas. El spec de lecturas excluye de la cobertura lo que no es REGULAR. No se recomiendan vacunas aparte, porque parten los informes.
- **B. Grupos de edad nuevos en `grupo_edad`:** 6 a 11 meses, 2 a 3, 2 a 7, 2 a 10, 7 a 11, 7 a 16, 11 a 15, 16 a 49, menores de 10, otros grupos y grupos priorizados.
- **C. «Pentavalente» pasa a Hexavalente** (34 497 · 35 210 · 34 406), porque es la misma columna del 5C. En la mayoría de los meses es la columna principal de < 1 año.
- **D.** La columna que solo dice «IPV» se toma como 1.ª dosis (74 · 0 · 74). «HEXAVAÑENTE 18 MESES» se deja fuera, con el motivo anotado en el informe (13 en cada Excel). «SR 2DA.» ya no tiene datos.

**Para retomar:**

1. Llevar las preguntas 1 a 6 a la DDRISS y tomar las decisiones A a D.
2. Hacer las altas de catálogo que se decidan, desde las pantallas, y pasar las respuestas a `columnas-5c-2026.json`: quitar los `por_confirmar` y agregar las columnas pendientes.
3. Seguir con el paso 3 (unión) con los mismos Excel. Los pasos 4 a 6 (importador, pruebas y `README.md`) no dependen de los Excel y se pueden adelantar.

**Relación con HU-14:** la importación de la población (HU-14) se queda pendiente y va en su propio spec, dentro del sistema. No comparte código con este.

## Alcance

**Entra:**

- `backend/db/15_produccion_historica_mysql.sql` (nuevo, idempotente): las tablas `importacion_historica` y `produccion_historica`.
- `backend/db/01_modelo_relacional_mysql.sql`: las mismas dos tablas, para las bases que se recreen.
- `docs/base-de-datos/CONTEXTO BD.md`: modelo MySQL v0.13 con las dos tablas.
- `backend/scripts/historico/columnas-5c-2026.json` (nuevo): la correspondencia de cada columna del 5C de 2026.
- `backend/scripts/historico/importar.mjs` (nuevo): el importador, que por omisión solo revisa y con `--escribir` guarda.
- `backend/scripts/historico/importador.js` (nuevo): la validación y la escritura, separadas de la línea de comandos para poder probarlas.
- `backend/scripts/historico/README.md` (nuevo): cómo se generan los archivos, cómo se corre el importador y en qué orden.
- `.gitignore`: la carpeta `backend/scripts/historico/datos/`.
- La acción `IMPORTAR_HISTORICO` en `ACCIONES` (`auditoria.service.js`) y su etiqueta en `frontend/src/paginas/auditoria/auditoria.js`.
- Pruebas: `backend/tests/historico.test.js` (nuevo).
- Tarea única de Claude: unir los Excel de 2026 en `datos/historico-2026.json` y escribir `datos/incongruencias-2026.md`.
- Altas de catálogo que pidan las columnas sin correspondencia, desde las pantallas, después de validarlas con la DDRISS.
- En Aiven, con autorización: correr el `15`, limpiar los reportes de prueba de los meses que se importan y correr el importador.
- Notas en `backend/src/modulos/produccion/CLAUDE.md` y `backend/CLAUDE.md`.

**No entra (para otros specs):**

- Que el motor de indicadores, Inicio, el mapa, la comparación entre periodos, la pestaña Producción, los informes y sus exportaciones lean `produccion_historica` (spec siguiente).
- Importar la población desde Excel (HU-14).
- Una pantalla, endpoints o permisos para importar desde la aplicación.
- Un convertidor de Excel dentro del repositorio.
- Guardar la correspondencia en MongoDB o editarla desde la aplicación.
- Corregir los datos de los Excel: solo se informan.
- Años anteriores a 2026 (no hay archivos todavía). El importador los acepta cuando lleguen, con su propia correspondencia.
- Cambiar `reporte_produccion`, `detalle_produccion`, las vistas, los estados del reporte o MongoDB.

## Modelo de datos

Este spec **agrega dos tablas a MySQL** (modelo v0.13). No cambia las demás tablas, las vistas ni MongoDB.

```sql
-- Una fila por cada vez que se corre el importador con --escribir.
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

-- Producción agregada por municipio y mes, tal como viene en los tres Excel.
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
```

- `anio` y `mes` van sin llave a `periodo`: un año histórico no necesita meses en el calendario.
- Las cantidades en 0 o vacías no se guardan: una fila que no está vale 0.
- `ejecutada_por` es texto y no una llave a `usuario`, porque el script no inicia sesión. La bitácora va con `usuario_id = NULL`, como los procesos automáticos.
- Reemplazar un mes borra sus filas de `produccion_historica` e inserta las nuevas. La `importacion_historica` anterior se conserva, y la bitácora guarda los totales de antes y de después.
- El `15` sigue el formato de encabezado de los scripts `07` a `14`: `CREATE TABLE IF NOT EXISTS`, sin borrar nada, y se puede correr las veces que haga falta.

### Correspondencia (`columnas-5c-2026.json`)

```json
{
  "formato": "SIGSA-S5c-1.3/02-2013",
  "anios": [2026],
  "columnas": [
    { "encabezado": ["< 1 año", "HEXAVALENTE", "HEXAVALENTE", "1a."], "vacuna": "HEXA", "dosis": "D1", "dimensiones": { "grupo_edad": "MENOR_1" } },
    { "encabezado": ["VPH", "VPH", "VPH", "niñas"], "vacuna": "VPH", "dosis": "D1", "dimensiones": { "sexo": "F" } },
    { "encabezado": ["< 1 año", "Porcentaje del Mes", "Porcentaje del Mes", "2/ Hepatitis"], "ignorar": "porcentaje calculado" }
  ]
}
```

- `encabezado` es el texto de las filas 10 a 13 del 5C, sin espacios repetidos (la fila 12 distingue, por ejemplo, «1 año» de «2 a 6» y «M» de «F»). Así se reconoce cada columna aunque cambie de lugar de un mes a otro (las hojas tienen de 86 a 93 columnas).
- `ignorar` solo se usa en las columnas calculadas (porcentajes y totales), con el motivo.
- `por_confirmar` (texto) marca una propuesta que el equipo todavía no confirmó. La unión no se hace mientras quede alguna; al confirmarla se quita el campo.
- Un encabezado sin datos en el año no necesita entrada.
- Los códigos son los de `vacuna.codigo`, `dosis.codigo` y `catalogo_dimensiones`. El importador los revisa contra la base.
- La primera versión la arma Claude en el paso 2 y la revisa el equipo. Los valores de la semilla son ejemplos por validar con la DDRISS (`AGENTS.md`, sección 9).

**Columnas sin correspondencia segura en el catálogo de hoy** (revisión preliminar de las hojas de agosto y septiembre de 2026; la lista final sale del paso 2):

| Columnas del 5C | Qué falta |
|---|---|
| Campaña de SPR por edad (dosis cero de 6 a 11 meses, 2 a 10, 11 a 15, 16 a 49 años, grupos priorizados) | Dosis o valores de `grupo_edad` de campaña |
| Campaña de SR por edad (dosis cero, 2 a 7, 11 a 15, 16 a 49 años, grupos priorizados) | Lo mismo para SR |
| Esquema atrasado: Hexa R1, Hepatitis B y Td | Cómo se distingue el esquema atrasado (dimensión o dosis) |
| TDAP < 10 años, OPV 7 a < 11, IPV 7 a < 16 | Valores de `grupo_edad` |
| Influenza pediátrica 1 a 2 y 2 a 3 años | Valor de `grupo_edad` de 2 a 3 años |
| Td «Otros grupos de edad» y Td de MEF y embarazadas | Cómo se separan MEF y embarazadas (`estado_embarazo`) |
| SPR refuerzo 1 año y 2 a 6, TDAP de 10 años M y F, HB adulto, Influenza adulto | Confirmar la dosis y el grupo |

### Archivo que lee el importador (`datos/historico-2026.json`)

```json
{
  "formato": "SIRCOVA_HISTORICO_1",
  "ddriss": "DDRISS_SM",
  "anio": 2026,
  "origen": {
    "excel1": "PRIMERO 5C Inmunizaciones AGOSTO   2026.xlsx",
    "excel2": "SEGUNDO 5C Inmunizaciones OTROS MUNICIPIOS AGOSTO  2026.xlsx",
    "excel3": "TECERO 5C Inmunizaciones COBERTURA SEPTIEMBRE  2026.xlsx",
    "correspondencia": "columnas-5c-2026.json",
    "generado_en": "2026-11-27T10:00:00-06:00"
  },
  "meses": [
    {
      "mes": 3,
      "filas": [
        { "tipo": "PROPIA", "municipio": "1201", "vacuna": "HEXA", "dosis": "D1",
          "dimensiones": { "grupo_edad": "MENOR_1" }, "cantidad": 73 }
      ]
    }
  ]
}
```

- `municipio` es el código INE. La fila «Migrantes» va con `9999`, solo en `PROPIA` o `TOTAL`, y solo si trae datos.
- El año sale del argumento con que se genera el archivo, no de la celda «Año» del Excel, que dice 2025.
- La hoja «consolidado» no se importa. Sirve para cuadrar la suma de los meses en el informe de incongruencias.
- El JSON solo lleva cantidades de dosis por municipio: no hay datos de pacientes (regla 1).

### Informe de incongruencias (`datos/incongruencias-2026.md`)

Una sección por mes con lo que encuentre la unión, sin corregir nada. Como mínimo revisa:

- encabezados sin correspondencia;
- celdas con texto, decimales o negativos;
- meses vacíos o casi vacíos en alguno de los tres Excel, y datos en meses futuros;
- Excel 2 menor que el Excel 1 en una celda;
- Excel 3 igual al Excel 1 en un mes (no sumó lo de otros municipios ni el Hospital de San Marcos);
- la fila «Total» que no cuadra con la suma de los municipios;
- la hoja «consolidado» que no cuadra con la suma de los meses.

Al final dice qué meses entran (los que tienen datos en los tres Excel) y cuáles no, y por qué.

### Importador (`importar.mjs`)

```text
node scripts/historico/importar.mjs --archivo scripts/historico/datos/historico-2026.json --autor "Chris"            # solo revisa
node scripts/historico/importar.mjs --archivo … --autor "Chris" --escribir                                         # guarda
```

Se corre desde `backend/`, con las conexiones de `src/config/` y el `backend/.env`. Al empezar imprime el servidor y la base de MySQL y de MongoDB a los que se conecta.

**Revisión (siempre, también con `--escribir`), todo o nada:**

1. `formato` es `SIRCOVA_HISTORICO_1`. `ddriss` existe y está activa. `anio` es un entero de 2000 al año actual.
2. Cada `mes` va de 1 a 12, sin repetirse, y no es posterior al mes actual.
3. Cada `municipio` existe y es del departamento sede de la DDRISS, o es el `9999` (solo en `PROPIA` y `TOTAL`).
4. Cada `vacuna` existe, la `dosis` es de esa vacuna, y cada dimensión y valor existen en `catalogo_dimensiones` (se leen de MongoDB, sin escribir). Una vacuna, dosis o valor inactivo se acepta, porque el histórico es anterior.
5. `cantidad` es un entero de 0 a 9 999 999.
6. No hay dos filas con el mismo mes, municipio, tipo, vacuna, dosis y dimensiones.
7. **Choque con reportes:** si algún establecimiento de la DDRISS tiene un `reporte_produccion`, en cualquier estado, en el `periodo` de ese año y mes, el mes se rechaza.
8. Si un mes ya tiene histórico, se marca «se reemplaza» con sus totales de antes y de después.

Imprime un resumen por mes y tipo (filas y dosis), los meses que se reemplazan y la lista de errores, con el mes, la fila y el motivo. Con un error termina con código 1 y no escribe nada.

**Escritura (`--escribir` y sin errores), en una transacción:**

1. Bloquea la fila de `ddriss` (`SELECT … FOR UPDATE`) para que dos cargas no se crucen.
2. Vuelve a revisar el choque con reportes dentro de la transacción.
3. Inserta la `importacion_historica`.
4. Por cada mes, borra sus filas de `produccion_historica` (si había) e inserta las nuevas en lotes, con `claveCombinacion` de `modulos/produccion/celdas.service.js`.
5. Registra una fila en la bitácora con `registrarBitacora`: módulo `SISTEMA`, acción `IMPORTAR_HISTORICO`, entidad `importacion_historica`, `usuario_id` NULL, `valores_nuevos` con el año, los meses, el archivo, la huella, el autor y los totales, y `valores_anteriores` con los totales de los meses reemplazados (o NULL).

Si algo falla, se deshace todo.

### Archivos que aparecen o cambian

```
.gitignore                                         ← backend/scripts/historico/datos/
backend/
├── db/01_modelo_relacional_mysql.sql              ← importacion_historica y produccion_historica
├── db/15_produccion_historica_mysql.sql           ← nuevo, idempotente
├── scripts/historico/
│   ├── README.md                                  ← nuevo
│   ├── columnas-5c-2026.json                      ← nuevo
│   ├── importador.js                              ← nuevo: revisar y escribir
│   ├── importar.mjs                               ← nuevo: línea de comandos
│   └── datos/                                     ← fuera de git: historico-2026.json, incongruencias-2026.md
├── src/modulos/auditoria/auditoria.service.js     ← IMPORTAR_HISTORICO en ACCIONES
├── src/modulos/produccion/CLAUDE.md               ← nota
├── CLAUDE.md                                      ← nota del script y del 15
└── tests/historico.test.js                        ← nuevo
frontend/src/paginas/auditoria/auditoria.js        ← etiqueta «Importación histórica»
docs/base-de-datos/CONTEXTO BD.md                  ← v0.13
```

`backend/package.json` y `frontend/package.json` no cambian. El importador solo usa `mysql2` y `mongodb`. ExcelJS lo usa Claude para leer los Excel en su carpeta temporal, fuera del repositorio.

## Plan de implementación

1. **Modelo.** Las dos tablas en el `01` y en `15_produccion_historica_mysql.sql`, y la v0.13 en `CONTEXTO BD.md`. **Pedir autorización antes de correr el `15`** en la base de prueba. Comprobación: correrlo dos veces no da error, y `SHOW CREATE TABLE` muestra las dos tablas con sus llaves.
2. **Correspondencia y altas.** Claude lee los encabezados de todas las hojas de los tres Excel de 2026 y arma `columnas-5c-2026.json` con las columnas que ya tienen vacuna, dosis y dimensión. También arma la lista de las que piden altas en el catálogo. El equipo la revisa y la valida con la DDRISS, y hace las altas desde las pantallas de Vacunas y Dimensiones. Comprobación: cada columna con datos de los tres Excel tiene una entrada, sea correspondencia o `ignorar` de una columna calculada.
3. **Unión de los Excel.** Claude genera `datos/historico-2026.json` y `datos/incongruencias-2026.md` desde los tres Excel, sin corregir valores. El equipo lee el informe y confirma los meses que entran. Comprobación: por mes y tipo, las dosis del JSON suman lo mismo que las columnas con correspondencia del Excel.
4. **Importador: revisión.** `importador.js` con la revisión y `importar.mjs` sin `--escribir`, más la acción y la etiqueta `IMPORTAR_HISTORICO`. Pruebas en `tests/historico.test.js`, con archivos JSON chicos armados en la prueba, para el año **2019** de `DDRISS_SM`:
   - un archivo correcto no tiene errores e informa sus totales por mes y tipo;
   - un formato, una DDRISS, un año o un mes inválidos dan su error;
   - un municipio de otro departamento, un `9999` en `ATRIBUIDA`, una vacuna, una dosis de otra vacuna o un valor de dimensión inexistentes dan su error;
   - cantidades -1, 1.5, `"12"` y 10 000 000 dan error, y una fila repetida también;
   - un mes de 2026 que tiene reportes en la semilla da el error del choque.

   Comprobación: la prueba pasa.
5. **Importador: escritura.** `--escribir` con la transacción. Pruebas, sobre 2019, borrando sus filas al inicio y en `afterAll`:
   - una carga crea una `importacion_historica`, sus filas y una fila `IMPORTAR_HISTORICO` en la bitácora con `usuario_id` NULL;
   - las cantidades en 0 no se guardan;
   - una segunda carga del mismo mes reemplaza sus filas, deja otros meses sin tocar y guarda los totales de antes en la bitácora;
   - un archivo con un error no escribe nada;
   - si la inserción falla a mitad de camino, no queda ni la importación ni sus filas.

   Comprobación: la prueba pasa.
6. **Documentación.** `README.md` con el orden (correr el `15`, generar los archivos, revisar, importar) y el aviso de que el importador escribe en la base del `.env`. Notas en `backend/src/modulos/produccion/CLAUDE.md` y `backend/CLAUDE.md`. `datos/` en `.gitignore`.
7. **Carga en la base de prueba (Aiven), con autorización en cada paso:**
   - correr `importar.mjs` sin `--escribir` y revisar el resumen con el equipo;
   - para los meses que choquen con reportes de prueba, Claude prepara el SQL de limpieza de esos reportes y de las filas que dependen de ellos, lo muestra y solo lo corre si el equipo lo autoriza;
   - correr con `--escribir`;
   - cuadrar por SQL los totales por mes y tipo de `produccion_historica` contra los Excel, y ver la fila en «Auditoría».

## Criterios de aceptación

- [ ] `15_produccion_historica_mysql.sql` crea `importacion_historica` y `produccion_historica` y se puede correr dos veces sin error. El `01` trae las mismas tablas.
- [ ] Ninguna otra tabla, vista ni colección cambia, y `backend/package.json` y `frontend/package.json` no cambian.
- [ ] `columnas-5c-2026.json` cubre cada columna con datos de los tres Excel de 2026, con su correspondencia o un `ignorar` de columna calculada.
- [ ] `historico-2026.json` y `incongruencias-2026.md` existen en `backend/scripts/historico/datos/`, y esa carpeta no está en git.
- [ ] El informe lista las incongruencias por mes y dice qué meses entran y por qué. Ningún valor del JSON se corrigió.
- [ ] Sin `--escribir`, el importador no escribe nada en ninguna base.
- [ ] Con un solo error, el importador termina con código 1 y no escribe nada.
- [ ] Un mes con un reporte de la DDRISS, en cualquier estado, se rechaza.
- [ ] Volver a importar un mes reemplaza sus filas y deja intactos los otros meses.
- [ ] Cada carga deja una fila `IMPORTAR_HISTORICO` (módulo `SISTEMA`) en la bitácora, con los totales y el autor, y «Auditoría» la muestra con la etiqueta «Importación histórica».
- [ ] `produccion_historica` no guarda cantidades en 0, y su `clave_combinacion` sigue la forma de `claveCombinacion`.
- [ ] En la base de prueba, los totales por mes y tipo de `produccion_historica` coinciden con las columnas con correspondencia de los Excel.
- [ ] `tests/historico.test.js` pasa y no deja filas de 2019 en las dos tablas.

## Decisiones

- **Sí:** una tabla aparte (`produccion_historica`) con los tres Excel tal como vienen. Guarda solo lo que dicen los archivos y no se salta la regla 3. **No:** crear reportes ya cerrados, que pide inventar el municipio de procedencia, un autor, esquemas con vigencia pasada y una excepción a `transicion_estado`.
- **Sí:** guardar los tres tipos (`PROPIA`, `TOTAL` y `ATRIBUIDA`). Ninguno se deduce de los otros, porque falta el cruce entre municipios. **No:** guardar solo el Excel 3.
- **Sí:** un script de los desarrolladores, que se corre una vez al pasar a producción. **No:** endpoints, pantalla y permisos para importar desde el sistema, para algo que no se repite.
- **Sí:** Claude une los Excel y genera un JSON con un formato fijo. El importador solo acepta ese formato, y la unión detecta incongruencias que una persona pasaría por alto. **No:** un convertidor en el repositorio; **no:** llenar una plantilla a mano.
- **Sí:** JSON, fuera de git. Los datos reales de la DDRISS no se suben. **No:** xlsx (más difícil de leer para el importador); **no:** versionarlo en el repositorio.
- **Sí:** la correspondencia en un archivo junto al importador, uno por formato o año, con su historial en git. **No:** una colección de MongoDB, que agrega validador, índices y semillas para algo que el sistema no lee en tiempo de ejecución.
- **Sí:** reconocer las columnas por el texto de su encabezado, porque cambian de lugar de un mes a otro. **No:** por la letra de la columna.
- **Sí:** guardar con `clave_combinacion`, para que los indicadores filtren por grupo de edad y sexo igual que con los reportes. **No:** sumar por vacuna y dosis, que mezcla la cobertura de < 1 año con los esquemas atrasados.
- **Sí:** las columnas que no tienen vacuna, dosis o dimensión se dan de alta en el catálogo antes de importar, después de validarlas con la DDRISS. **No:** ignorarlas sin decirlo.
- **Sí:** informar las incongruencias y no corregirlas; el equipo decide con la DDRISS. **No:** dejar fuera por mi cuenta los meses raros.
- **Sí:** entran solo los meses de 2026 con datos en los tres Excel. **No:** enero a septiembre completo, aunque algún Excel esté vacío.
- **Sí:** un mes con un reporte, en cualquier estado, se rechaza: es la regla real, para no contar dos veces. Esta única vez, los reportes de prueba de Aiven se limpian a mano con autorización. **No:** que el histórico mande sobre los reportes al leer; **no:** una bandera temporal que se salte el rechazo.
- **Sí:** volver a importar un mes lo reemplaza, con los totales de antes en la bitácora. **No:** rechazarlo y exigir una anulación aparte.
- **Sí:** todo o nada, en una transacción. **No:** guardar solo las filas válidas.
- **Sí:** revisión por omisión y `--escribir` para guardar. Así nadie escribe por accidente. **No:** `--revisar` opcional.
- **Sí:** una fila de bitácora por carga, con `usuario_id` NULL, el autor en `ejecutada_por` y los totales. **No:** una fila por celda (serían miles); **no:** un usuario de sistema en las semillas.
- **Sí:** `anio` y `mes` sin llave a `periodo`. Un año histórico no tiene por qué estar en el calendario. **No:** crear los meses en `periodo`.
- **Sí:** origen `retroalimentacion`, sin historia: es una tarea de puesta en producción que decidió el equipo. **No:** una HU-65.
- **Sí:** dos specs, este y el de las lecturas. **No:** uno solo, que toca más de tres áreas.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El importador escribe en la base equivocada (el `.env` apunta a producción o a prueba) | Imprime el servidor y la base antes de nada. Sin `--escribir` no escribe, y `README.md` lo advierte. |
| Una columna mal asignada mete dosis en la vacuna o el grupo equivocado | El equipo revisa la correspondencia en el paso 2 y los totales se cuadran por SQL contra los Excel en el paso 7. |
| Los datos de los Excel tienen errores (Excel 3 igual al Excel 1, meses futuros, la celda «Año» con 2025) | El informe de incongruencias los lista y el equipo decide con la DDRISS antes de importar. |
| Las altas de catálogo dependen de que la DDRISS confirme códigos y grupos | La unión se detiene en las columnas sin correspondencia: no se importan a medias sin que se note. |
| La limpieza de los reportes de prueba en Aiven borra datos que usan otras pruebas o pruebas manuales | Solo los meses que chocan; Claude muestra el SQL y las tablas que toca antes de correrlo, con autorización. Después se corren las pruebas del backend. |
| Hasta el spec siguiente, los indicadores e informes no ven el histórico | Es lo esperado. Este spec se comprueba por SQL y con la bitácora. |
| Un mes histórico y uno con reportes del mismo año se mezclan en los acumulados | El rechazo del choque asegura que cada mes tenga una sola fuente. Cómo se suman lo define el spec siguiente. |
| Los Excel de otros años traen columnas distintas | Cada año tiene su propia correspondencia (`columnas-5c-{año}.json`), y un encabezado desconocido detiene la unión. |

## Lo que **no** entra en este spec

- Que indicadores, Inicio, el mapa, la comparación entre periodos, Producción, los informes y sus exportaciones lean el histórico.
- Importar la población desde Excel (HU-14).
- Pantalla, endpoints o permisos de importación.
- Un convertidor de Excel en el repositorio.
- La correspondencia en MongoDB o editable desde la aplicación.
- Corregir los datos de los Excel.
- Años anteriores a 2026.
- Cambios a los reportes, las vistas, los estados o MongoDB.

Cada uno, si se hace, va en su propio spec.
