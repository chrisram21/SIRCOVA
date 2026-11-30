# SPEC 81 — Importar la producción histórica de los Excel del 5C

> **Estado:** Aprobado
> **Historia:** ninguna (decisión del equipo del 2026-11-26 para la puesta en producción)
> **Origen:** retroalimentacion
> **Depende de:** SPEC 05, SPEC 13, SPEC 15, SPEC 18, SPEC 19, SPEC 20 y SPEC 70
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

## Pausa (2026-11-26, actualizada el 2026-11-30)

**El spec está en pausa antes del cierre.** Los pasos 1 a 7 están hechos (el 7, en Aiven como año 2005, ver «Para retomar»). Falta que el equipo lea `datos/incongruencias-2026.md` y confirme los meses, revisar los criterios de aceptación y pasar el spec a Implementado. Historia: el 2026-11-27 llegaron los Excel nuevos de 2026 y el paso 2 se repitió con ellos; el 2026-11-29 la DDRISS respondió las preguntas pendientes (abajo) y se hicieron el 2b, la correspondencia y la unión; el 2026-11-30, la carga de prueba y el arreglo de «Auditoría».

**Hecho:**

- Paso 1 completo. Las tablas están en el `01` y en el `15`, y la v0.13 en `CONTEXTO BD.md`. El `15` **ya se corrió en la base de prueba de Aiven** (dos veces, sin error): las dos tablas existen y están vacías.
- Paso 2, segunda versión (2026-11-27), con los Excel nuevos:
  - Son `5C Inmunizaciones 2026.xlsx` (Excel 1), `5C Inmunizaciones OTROS MUNICIPIOS  2026.xlsx` (Excel 2) y `COBERTURA2026.xlsx` (Excel 3).
  - Traen datos de enero a octubre en los tres, y el Excel 3 ya no es igual al Excel 1.
  - `backend/scripts/historico/columnas-5c-2026.json` tiene 55 correspondencias seguras con datos, 31 con `por_confirmar` (29 con datos) y 13 ignoradas.
  - Hay 43 encabezados con datos que piden altas o una decisión.
  - El catálogo de la base de prueba es igual a la semilla: todavía no hay altas.
- `.gitignore` con `backend/scripts/historico/datos/`.
- Pasos 4 a 6 completos (2026-11-28): `importador.js`, `importar.mjs`, `tests/historico.test.js`, `README.md` y las notas.

**Solo en la máquina de Chris (fuera de git):** `backend/scripts/historico/datos/GUIA-UNION-EXCEL.md`, que es la guía para unir los Excel, y `datos/correspondencia-pendientes-2026.md`, con el detalle de cada encabezado pendiente. Lo esencial de los dos está en este spec. El SPEC 82 los subió a `main` por error (`7dfb78f`), porque la regla del `.gitignore` solo estaba en esta rama. Esta rama los saca de git, aunque siguen en el historial.

**Respuestas de la DDRISS (reunión del 2026-11-29).** Las cifras son las dosis de enero a octubre de 2026, en el orden Excel 1 · Excel 2 · Excel 3.

1. **Campaña.** Las dosis de campaña de SPR y SR por edad (dosis cero y grupos priorizados), y las de neumococo 13 y 23 valente, se importan, pero **no cuentan para la cobertura regular**, porque se dan por temporadas. Son 57 513 · 58 762 · 59 113 solo en SPR y SR.
2. **Columnas a la derecha de Varicela.** Se importan y se suman en el consolidado que genera el sistema. La DDRISS no las sumaba en su hoja «consolidado», pero pidió que nosotros sí. En el informe de incongruencias, la diferencia con su «consolidado» en esas columnas se anota como esperada, no como error.
3. **«Pentavalente» es un error del título.** La Pentavalente dejó de aplicarse en 2025, y desde finales de 2025 y principios de 2026 se usa Hexavalente: las columnas «Pentavalente» de 2026 son Hexavalente. Se confirma la decisión C y no se da de alta una vacuna Pentavalente.
4. **SPR:**
   - «1 a < 2 años · SPR» es **dosis única** (`D1` «Dosis única», `1_A_MENOR_2`; decisión F).
   - «SPR Ref. 1 año» (18 meses) es el **primer refuerzo** (`R1`, `1_A_MENOR_2`).
   - «SPR Ref. 2 a 6» es el **segundo refuerzo** (`R2`, `1_A_5`).
   - «SPR (2 a < 6 años)» de la sección «De 1 a < 6 años» es **recuperación**: la persona se vacunó fuera del rango de edad de la vacuna.
5. **Columnas sin dosis:** son **dosis única** en todos los casos y se guardan en la `D1` de cada vacuna (decisión F): VPH niñas y niños, TDAP, SR, Influenza adulto y neumococo de campaña (47 109 · 48 438 · 48 128).
6. **TDAP.** La columna suelta es de **embarazadas y personal de salud**, juntos en una sola columna: no se puede separar ni llevar `estado_embarazo`. El TDAP de 10 años es un grupo aparte, distinto de `10_14`.
7. **Td «Otros grupos de edad»:** son **hombres de 15 años en adelante** (15 168 · 16 015 · 16 064).
8. **Hexavalente aparte.** El bloque de Hexavalente del final de la hoja y el «Hexavalente/ Esquema acelerado» son **Hexavalente de 7 a 15 años**, una desagregación aparte (670 · 691 · 670).
9. **Recuperación (esquema atrasado).**
   - La sección «De 1 a < 6 años» (OPV, Hexavalente, DPT y SPR de 2 a < 6) es el esquema de recuperación.
   - «HEXA R1 Esquema atrasado», «HEPATITIS B esquema atrasado» y «TD Esquema atrasado» son lo mismo: primeros refuerzos de atrasados que la estadígrafa anotó en otro apartado.

**Segunda ronda de respuestas (2026-11-29):**

10. El SPR de 2 a < 6 de recuperación es **dosis única** (`D1`, `1_A_5`).
11. La Hepatitis B del esquema atrasado es dosis única y el archivo no le da rango de edad: solo se suma. El Td del esquema atrasado es la **1.ª dosis de Td**.
12. **La recuperación sí cuenta para la cobertura.**
13. **Hexavalente de 7 a 15.**
    - En enero, «OPV» y «HEXAVALENTE» del Excel 1 y el 3 son un error de la plantilla: son la 2.ª y la 3.ª dosis, como dice el Excel 2.
    - En octubre, «Hexavalente · R1» y «Esquema acelerado» son los dos Hexavalente de 7 a 15.

**Decisiones del equipo (actualizadas el 2026-11-29):**

- **A. Dimensión nueva `estrategia` (actualizada el 2026-11-29)** con `REGULAR` y `CAMPANIA`. Solo la llevan las columnas de campaña: SPR y SR por edad, y neumococo 13 y 23 valente en sus tres variantes de encabezado. El spec de lecturas excluye `CAMPANIA` de la cobertura regular.
  - La recuperación cuenta para la cobertura (respuesta 12) y se distingue con el grupo `1_A_5`, como en los reportes, así que no lleva `estrategia`.
  - El Hexavalente de 7 a 15 y el esquema acelerado se distinguen por su grupo de edad.
  - No se usan vacunas aparte, porque parten los informes.
- **Hepatitis B y Td de recuperación (2026-11-29):** la Hepatitis B del esquema atrasado se suma en `HEPB · UNICA`, sin dimensiones, y el Td en `TD · D1`, sin grupo de edad.
- **B. Grupos de edad nuevos en `grupo_edad`:**
  - de campaña: 6 a 11 meses, 2 a 7, 2 a 10, 11 a 15, 16 a 49 y grupos priorizados;
  - Influenza pediátrica: 2 a 3;
  - OPV e IPV: 7 a 11, 7 a 16 y 11 a 16;
  - TDAP y Td: menores de 10;
  - de las respuestas: 7 a 15 (Hexavalente), 10 años (TDAP), hombres de 15 y más (Td) y embarazadas y personal de salud (TDAP).
- **C. «Pentavalente» pasa a Hexavalente** (34 497 · 35 210 · 34 406). Lo confirmó la DDRISS (respuesta 3).
- **D.** La columna que solo dice «IPV» se toma como 1.ª dosis (74 · 0 · 74). «HEXAVAÑENTE 18 MESES» se deja fuera, con el motivo anotado en el informe (13 en cada Excel). «SR 2DA.» ya no tiene datos.
- **E. Columnas de recuperación repetidas (confirmada el 2026-11-29).** «HEXA R1 Esquema atrasado» da la misma vacuna, dosis y dimensiones que el Hexavalente R1 de la sección «De 1 a < 6 años», y la revisión del importador la rechazaría como fila repetida. Por eso la unión suma las dos columnas en una fila y lo anota en el informe. Se hace lo mismo con Hepatitis B y Td si caen en la misma combinación, y con el «Hexavalente · R1» y el «Esquema acelerado · R1» de octubre (Hexavalente de 7 a 15, respuesta 13).
- **F. Dosis nuevas y SPR (confirmada el 2026-11-29, va en este spec):**
  - **La «dosis única» de la DDRISS se guarda en la `D1` de cada vacuna, y no se agrega `UNICA`** (corregido el 2026-11-29, al empezar el 2b). El SPEC 15 (`revisarCombinacion` en `catalogos/vacunas.service.js`) no deja combinar `UNICA` con dosis numeradas, aunque estén inactivas, y las siete vacunas ya tienen `D1`.
  - SPR:
    - `D1` pasa a llamarse «Dosis única» (el código no cambia, regla 6);
    - se agregan `R1` «Primer refuerzo» y `R2` «Segundo refuerzo»;
    - `D2` se desactiva, sin borrarse;
    - `D1` pasa a completar el esquema, como lo calcula `queCompletaEsquema`.
  - VPH, TDAP, SR, INFLU_EST, NEUMO13 y NEUMO23 no cambian: lo que el 5C no numera va en su `D1`.
  - Se hace con un script idempotente, `17_catalogo_historico_mysql.sql`, y también en la semilla del `01`. La base de producción será nueva y se crea con el `01`, así que un alta desde las pantallas en Aiven no llegaría a producción.
  - La trazadora (SPR `D1`), `red_trazadora` y `COB_ANUAL_SPR1` no cambian.
  - Se publica la **versión 2 del esquema de captura de SPR**:
    - «De 1 a < 2 años»: `D1` y `R1`;
    - «De 1 a < 6 años» (recuperación): `D1` y `R2`.

    Es nacional, como la v1, y entra VIGENTE el 2026-12-01; la v1 pasa a HISTORICO hasta el 2026-11-30 (regla 5). Como usa `D2`, ya no se puede volver a publicar. Administración no la puede publicar: un borrador siempre es de la DDRISS del usuario y publicarlo solo reemplaza el vigente de esa DDRISS, así que la v1 nacional seguiría VIGENTE con `D2` inactiva. Por eso la publica un script, como las demás semillas nacionales.
- **G. Altas de dimensiones (2026-11-29).** Se hacen con un script idempotente de MongoDB y en la semilla del `02`, por la misma razón que F.
  - **Valores nuevos de `grupo_edad`:** un código por rango de edad (los encabezados con el mismo rango comparten código).
  - **Dimensiones `CATEGORICA` nuevas:**
    - `estrategia`, con `REGULAR` y `CAMPANIA`;
    - `grupo_destino`, con `PRIORIZADOS` (los grupos priorizados de la campaña de SPR y SR) y `EMBARAZADAS_PERSONAL_SALUD` (la TDAP suelta).
  - El Td de «Otros grupos de edad» va con `grupo_edad=15_A_MAS` y `sexo=M`.
  - **Los valores nuevos de `grupo_edad` también van en `clasificacion_poblacion`**, como exige el SPEC 18 (`dimensiones.service.js`).
    - La columna nueva `clasificacion_poblacion.en_poblacion` (`BOOLEAN`, por omisión `TRUE`) los deja en `FALSE`, y la pestaña «Población» solo lista los que están en `TRUE`.
    - Se agrega a la v0.13, que todavía no está en `main`.

**Para retomar:**

1. ~~Hacer el paso 2b y pasar las respuestas a `columnas-5c-2026.json`~~ (hecho el 2026-11-29: 140 entradas, 126 con correspondencia y 14 ignoradas, sin `por_confirmar`; cada encabezado con datos de las hojas de los meses tiene entrada, y todos los códigos existen en Aiven y Atlas).
2. ~~Seguir con el paso 3 (unión)~~ (hecho el 2026-11-29: `datos/historico-2026.json` con enero a octubre, 37 415 filas, y `datos/incongruencias-2026.md`). **La columna A del 5C es el «No. Orden» del MSPAS, no el código INE:** el municipio se saca del nombre de la columna B, como en el SPEC 82. Falta que el equipo lea el informe y confirme los meses.
3. Paso 7 en Aiven (2026-11-30), **cargado como año 2005** para no borrar los reportes de prueba de 2026 (enero a octubre chocan con 31, 31, …, 27 y 8 reportes de la semilla): `datos/historico-2005.json` es el de 2026 con `"anio": 2005` y nada más cambiado. Importación 6, 37 415 filas; por mes y tipo, y celda por celda, la base es igual al JSON, sin cantidades en 0; la bitácora tiene su fila `IMPORTAR_HISTORICO` (id 36396). La carga real de 2026 (`historico-2026.json`) va en la base de producción, que no tiene reportes. «Auditoría» no mostraba la fila (el alcance por DDRISS ocultaba las filas sin usuario ni intento): se arregló (decisión de la «Auditoría») y ya se ve, con «—» como usuario.
4. **Siguiente sesión, para cerrar el spec:**
   - Que el equipo lea `datos/incongruencias-2026.md` y confirme los meses que entran (hoy entran enero a octubre). Si se deja fuera un mes, se vuelve a generar el JSON sin ese mes.
   - Revisar los criterios de aceptación uno por uno. Dos quedan distintos en Aiven por la carga como 2005: el de los totales de la base contra los Excel (cuadran, pero con el año 2005) y el de «Auditoría» (se ve la importación 6). Las pruebas afectadas ya pasaron por paso; falta la suite completa del backend (la corre Chris al final del día) y la del frontend.
   - Pasar el spec a Implementado, correr `node scripts/mapa-obsidian.mjs` y abrir el PR.
   - Las filas de 2005 (importación 6) pueden quedarse en Aiven como datos de prueba; si estorban: `DELETE FROM produccion_historica WHERE importacion_id = 6` y después la fila 6 de `importacion_historica`. La de la bitácora no se borra.
   - Al pasar a producción: con el `.env` de producción, correr el `15`, el `17`, el `18` y el `19`, y después `importar.mjs --archivo scripts/historico/datos/historico-2026.json --autor "…"`, primero sin `--escribir` y luego con él (orden en `backend/scripts/historico/README.md`). `historico-2026.json` y `historico-2005.json` están solo en la máquina de Chris (`datos/`, fuera de git).

**Relación con HU-14:** la importación de la población (HU-14) ya está hecha en el SPEC 82, dentro del sistema. No comparte código con este.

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
- «Auditoría» muestra las importaciones de la DDRISS de quien consulta: `filtroDelAlcance` (`bitacora.service.js`) y su descripción en `openapi.yaml`; sin usuario ni intento, la columna «Usuario» dice «—» en la tabla (`TablaBitacora.jsx`) y en el Excel (`bitacoraExcel.service.js`). Pruebas en `bitacoraConsulta.test.js` y `PaginaAuditoria.test.jsx`.
- Pruebas: `backend/tests/historico.test.js` (nuevo).
- Tarea única de Claude: unir los Excel de 2026 en `datos/historico-2026.json` y escribir `datos/incongruencias-2026.md`.
- Altas de catálogo que piden las columnas sin correspondencia, validadas con la DDRISS (decisiones F y G):
  - `backend/db/17_catalogo_historico_mysql.sql` (nuevo, idempotente):
    - SPR `D1` como «Dosis única», `R1` y `R2` nuevas, `D2` inactiva y `D1` como la dosis que completa el esquema;
    - la columna `clasificacion_poblacion.en_poblacion`;
    - los grupos nuevos de `clasificacion_poblacion`, con `en_poblacion = FALSE`;
  - lo mismo en el `01`, con las dosis y los grupos agregados al final para no mover los `id`;
  - `listarGrupos` (`catalogos/poblacion.service.js`) lista solo los grupos con `en_poblacion = TRUE`. Esos son los que muestran la pestaña «Población», su diálogo y la importación del SPEC 82;
  - `backend/db/18_dimensiones_historico_mongo.js` (nuevo, idempotente, como el `13`): los valores nuevos de `grupo_edad` y las dimensiones `estrategia` y `grupo_destino`, y lo mismo en la semilla del `02`.
- Esquema de captura de SPR versión 2 (decisión F):
  - `backend/db/19_esquema_spr_v2_mongo.js` (nuevo, idempotente, como el `13`): en una transacción de MongoDB, la v1 nacional pasa a HISTORICO y entra la v2 nacional, igual que al publicar (SPEC 20), sin fila en la bitácora (como el `04` y el `13`);
  - la semilla de prueba `04` se ajusta igual (v1 en HISTORICO y v2 VIGENTE).
- Las pruebas existentes que dependan de SPR `D1` se ajustan, sin desactivarlas.
- En Aiven y Atlas, con autorización: correr el `15`, el `17` y el `18`, limpiar los reportes de prueba de los meses que se importan y correr el importador.
- Notas en `backend/src/modulos/produccion/CLAUDE.md` y `backend/CLAUDE.md`.

**No entra (para otros specs):**

- Que el motor de indicadores, Inicio, el mapa, la comparación entre periodos, la pestaña Producción, los informes y sus exportaciones lean `produccion_historica` (spec siguiente).
- Importar la población desde Excel (HU-14).
- Una pantalla, endpoints o permisos para importar desde la aplicación.
- Un convertidor de Excel dentro del repositorio.
- Guardar la correspondencia en MongoDB o editarla desde la aplicación.
- Corregir los datos de los Excel: solo se informan.
- Años anteriores a 2026 (no hay archivos todavía). El importador los acepta cuando lleguen, con su propia correspondencia.
- Cambiar `reporte_produccion`, `detalle_produccion`, las vistas, los estados del reporte o las colecciones de MongoDB (su estructura y sus validadores).
- Los esquemas de captura de las demás vacunas: solo cambia el de SPR.

## Modelo de datos

Este spec **agrega dos tablas a MySQL** (modelo v0.13) y la columna `clasificacion_poblacion.en_poblacion`. No cambia las demás tablas, las vistas ni la estructura de MongoDB. Además agrega **filas de catálogo** (decisiones F y G): dos dosis de SPR en `dosis` (y el nombre y la marca de dos más), valores en `catalogo_dimensiones` y el esquema de SPR versión 2.

### Catálogo nuevo (decisiones F y G)

| Dónde | Qué |
|---|---|
| `dosis` (solo SPR) | `D1` se llama «Dosis única» y completa el esquema (sigue siendo la trazadora). `R1` «Primer refuerzo» y `R2` «Segundo refuerzo» son nuevas, con el orden siguiente al mayor. `D2` queda con `activa = FALSE` y sin `completa_esquema`. |
| `grupo_edad` y `clasificacion_poblacion` (`en_poblacion = FALSE`) | `6_A_11_MESES` (6–12 meses), `2_A_3` (24–48), `2_A_7` (24–96), `2_A_10` (24–132), `7_A_10` (84–132, OPV 7 < 11), `7_A_15` (84–192: Hexavalente 7 a 15, OPV 7 > 16 e IPV 7 < 16), `11_A_15` (132–192: SPR y SR 11 a 15, IPV 11 < 16), `16_A_49` (192–600), `MENOR_10` (0–120), `10_ANIOS` (120–132) y `15_A_MAS` (180–1200, con tope de 100 años porque la regla pide edad máxima). Rangos en meses, con el máximo excluido, como `10_14` (120–180). |
| `estrategia` (nueva, `CATEGORICA`) | `REGULAR` y `CAMPANIA`. |
| `grupo_destino` (nueva, `CATEGORICA`) | `PRIORIZADOS` y `EMBARAZADAS_PERSONAL_SALUD`. |
| `clasificacion_poblacion.en_poblacion` (columna nueva) | `BOOLEAN NOT NULL DEFAULT TRUE`. En `FALSE`, el grupo existe para el catálogo de dimensiones pero no se lista en «Población». |
| Esquema de SPR v2 | «De 1 a < 2 años»: `D1` y `R1`. «De 1 a < 6 años»: `D1` y `R2`. |

Los grupos que no son un rango de edad («grupos priorizados», «embarazadas y personal de salud») van en `grupo_destino`, no en `grupo_edad`.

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
- `ignorar` se usa en las columnas calculadas (porcentajes y totales) y en las que el equipo deja fuera (decisión D), con el motivo.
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

- `municipio` es el código INE, que la unión saca del nombre de la columna B (la columna A es el «No. Orden» del MSPAS y no coincide con el INE). La fila «Migrantes» va con `9999`, solo en `PROPIA` o `TOTAL`, y solo si trae datos.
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
├── db/17_catalogo_historico_mysql.sql             ← nuevo, idempotente: dosis de SPR, en_poblacion y grupos nuevos
├── db/18_dimensiones_historico_mongo.js           ← nuevo, idempotente: grupo_edad nuevos, estrategia y grupo_destino
├── db/01, db/02                                   ← lo mismo en las semillas (01 con en_poblacion)
├── src/modulos/catalogos/poblacion.service.js     ← listarGrupos solo con en_poblacion = TRUE
├── db/19_esquema_spr_v2_mongo.js                 ← esquema nacional de SPR v2 (nuevo)
├── db/04                                          ← esquema de SPR v2 (datos de prueba)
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
2b. **Catálogo, esquema de SPR e indicador** (decisiones F y G, agregado el 2026-11-29). **Pedir autorización antes de editar `backend/db/` y antes de correr cada script.**
   - El `17` y las dosis en el `01`. El `18` y los valores en el `02`.
   - En Aiven y Atlas: correr el `17`, el `18` y el `19` (la v2 del esquema de SPR).
   - Ajustar la semilla `04` y las pruebas que usan SPR `D1` o `D2`.
   - Comprobación:
     - correr el `17`, el `18` y el `19` dos veces no da error ni duplica filas;
     - «Vacunas» muestra SPR con «Dosis única» (`D1`, completa el esquema), `R1` y `R2`, y `D2` inactiva;
     - el esquema nacional de SPR v2 está VIGENTE desde el 2026-12-01 y la v1 en HISTORICO hasta el 2026-11-30;
     - la vista previa del formulario de SPR muestra las dos secciones nuevas;
     - pasan las pruebas afectadas.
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
- [ ] Fuera de las dos tablas nuevas y de `clasificacion_poblacion.en_poblacion`, ninguna tabla, vista ni colección cambia de estructura, y `backend/package.json` y `frontend/package.json` no cambian.
- [ ] Sobre el catálogo:
  - el `17` y el `18` se pueden correr dos veces sin error ni filas repetidas;
  - el `01` y el `02` traen las mismas dosis y los mismos valores;
  - SPR `D2` queda inactiva, sin borrarse;
  - cada valor nuevo de `grupo_edad` está en `clasificacion_poblacion` con `en_poblacion = FALSE`, y «Población» sigue mostrando solo los 20 grupos de antes.
- [ ] El esquema nacional de SPR v2 (`D1` y `R1` en «De 1 a < 2 años»; `D1` y `R2` en «De 1 a < 6 años») está VIGENTE desde el 2026-12-01 y la v1 en HISTORICO hasta el 2026-11-30. SPR `D1` se llama «Dosis única» y completa el esquema.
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

- **Sí (2026-11-30):** «Auditoría» muestra las filas `IMPORTAR_HISTORICO` sin usuario cuando su `importacion_historica` es de la DDRISS de quien consulta, con «—» como usuario, porque la corre un desarrollador y no una cuenta. **No:** verificarla solo por SQL, que deja las importaciones fuera de la pantalla, ni guardar un usuario o un intento inventado.
- **Sí (2026-11-30):** en la base de prueba, la carga del paso 7 va como año 2005 (`historico-2005.json`, igual al de 2026 salvo el año), para no borrar los reportes de prueba de enero a octubre de 2026. **No:** limpiar esos reportes, de los que dependen pruebas y pantallas. La carga real de 2026 va en la base de producción.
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
- **Sí:** las dosis y las dimensiones nuevas con scripts idempotentes (`17` y `18`) y en las semillas del `01` y el `02`, porque la base de producción será nueva. **No:** altas a mano desde las pantallas, que habría que repetir en producción sin registro de qué se hizo (decidido el 2026-11-29).
- **Sí:** el SPR según la DDRISS: 1 a < 2 es dosis única, «Ref. 1 año» (18 meses) es el primer refuerzo, «Ref. 2 a 6» el segundo, y el de recuperación también es dosis única. Se publica la v2 del esquema en este spec, nacional y con un script (`19`). **No:** publicarla desde Administración, que crea una versión de la DDRISS y deja la v1 nacional VIGENTE con `D2` inactiva; ni dejar el esquema de los reportes con `D1` y `D2`, que separaría el histórico de los reportes nuevos.
- **Sí:** la «dosis única» se guarda en `D1`, y SPR `D1` pasa a llamarse «Dosis única». Respeta la regla del SPEC 15 (una `UNICA` no se combina con dosis numeradas, aunque estén inactivas), y la trazadora, las redes y `COB_ANUAL_SPR1` siguen sin cambios. **No:** agregar `UNICA` por SQL, que dejaría siete vacunas en un estado que la pantalla de Vacunas tiene por inválido. **No:** cambiar la regla del SPEC 15, que va en su propio spec. **No:** un esquema nuevo con `UNICA`, porque el esquema solo usa dosis activas del catálogo (corregido el 2026-11-29).
- **Sí:** los grupos nuevos de `grupo_edad` también van en `clasificacion_poblacion`, con la columna `en_poblacion` en `FALSE` para que «Población» no los muestre. Así se cumple la regla del SPEC 18, y un grupo se puede pasar a `TRUE` si algún día se le registra población. **No:** los valores solo en MongoDB, que la pantalla de Dimensiones no habría dejado crear; **no:** ocultar en la tabla los grupos sin datos, que no oculta el diálogo ni distingue un grupo del histórico de uno sin datos todavía (decidido el 2026-11-29).
- **Sí:** un código de `grupo_edad` por rango de edad (`7_A_15`, `11_A_15`), aunque el 5C lo escriba de varias formas. **No:** uno por encabezado, que repite rangos.
- **Sí:** `grupo_destino` (`PRIORIZADOS` y `EMBARAZADAS_PERSONAL_SALUD`) para los grupos que no son un rango de edad. **No:** dejar esas filas sin grupo, que en los informes saldrían como «sin grupo».
- **Sí:** Td «Otros grupos de edad» como `15_A_MAS` con `sexo=M`. **No:** un valor `HOMBRES_15_MAS`, que mezcla el sexo con la edad.
- **Sí:** `estrategia` solo con `REGULAR` y `CAMPANIA`. La recuperación cuenta para la cobertura y se distingue con `1_A_5`, igual que en los reportes. **No:** un valor `RECUPERACION`, que dejaría el histórico con una dimensión que los reportes no tienen.
- **Sí:** sumar en una fila las columnas de recuperación que el 5C repite en otro apartado («HEXA R1 Esquema atrasado» y el R1 de «De 1 a < 6 años»), y anotarlo en el informe. Son el mismo concepto anotado en dos lugares, así que no es corregir datos. **No:** dejar una sola columna y perder dosis.
- **Sí:** «Pentavalente» se toma como Hexavalente. Es un error del título de la plantilla, y la Pentavalente no se aplica desde 2025 (DDRISS, 2026-11-29). **No:** una vacuna `PENTA`.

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
| Entre el `17` y el `19`, el esquema vigente de SPR usa `D2`, que ya está inactiva | La captura acepta dosis inactivas; solo la publicación de un esquema las rechaza (`esquemas.service.js`). La prueba «el esquema vigente de SPR de la semilla cumple las reglas» (`esquemas.test.js`) falla hasta correr el `19` (o el `04`), así que el `17` y el `19` van seguidos. Los reportes de SPR de octubre y noviembre de 2026 siguen con la v1, que cubre esos meses. |
| Una prueba existente da por hecho que SPR `D1` se llama «Primera dosis» o que `D2` está activa | Se ajusta la prueba al catálogo nuevo, sin desactivarla, y se corren solo las afectadas. |
| Los Excel de otros años traen columnas distintas | Cada año tiene su propia correspondencia (`columnas-5c-{año}.json`), y un encabezado desconocido detiene la unión. |

## Lo que **no** entra en este spec

- Que indicadores, Inicio, el mapa, la comparación entre periodos, Producción, los informes y sus exportaciones lean el histórico.
- Importar la población desde Excel (HU-14).
- Pantalla, endpoints o permisos de importación.
- Un convertidor de Excel en el repositorio.
- La correspondencia en MongoDB o editable desde la aplicación.
- Corregir los datos de los Excel.
- Años anteriores a 2026.
- Cambios a los reportes, las vistas, los estados o la estructura de MongoDB. Los esquemas de las demás vacunas.

Cada uno, si se hace, va en su propio spec.
