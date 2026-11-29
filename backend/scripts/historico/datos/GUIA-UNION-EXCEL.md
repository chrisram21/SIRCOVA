# Guía: unir los tres Excel del 5C en el archivo del importador

Guía para el agente (o la persona) que une los tres Excel anuales de la DDRISS en el JSON que lee `backend/scripts/historico/importar.mjs`. El contrato completo está en `specs/produccion/81-importar-produccion-historica.md`: **si esta guía y el spec no coinciden, manda el spec** y se avisa al equipo.

Esta guía queda fuera de git, en `backend/scripts/historico/datos/`, igual que los archivos que se generan.

> **Pausa (2026-11-26, actualizada el 2026-11-27):** el SPEC 81 (antes 79) está en pausa después del paso 2. El 2026-11-27 se rehicieron el inventario y la correspondencia con los Excel nuevos de la sección 2; falta que la DDRISS y el equipo respondan las preguntas de la sección «Pausa» del spec antes de unir. La sección 6 describe los archivos viejos (2026-11-26) y la 6 bis los nuevos.

## 1. Antes de empezar

Lee, en este orden:

1. `AGENTS.md` y `CLAUDE.md` de la raíz (reglas del proyecto).
2. `specs/produccion/81-importar-produccion-historica.md` (formato del JSON, de la correspondencia y del informe).
3. `docs/contexto/CONTEXTO PROYECTO SIRCOVA.md`, sección de los tres Excel, y `docs/contexto/flujo_excel_5c.md`.
4. `backend/scripts/historico/columnas-5c-{año}.json`, si ya existe para ese año.

**Reglas que no se rompen:**

- **No corrijas ningún valor.** Lo raro va en el informe de incongruencias y lo decide el equipo con la DDRISS.
- **No corras el importador con `--escribir`** ni ningún script de `backend/db/` sin autorización explícita.
- **Lo que generes no va al repositorio.** Ni el JSON, ni el informe, ni copias de los Excel.
- Los scripts que escribas para leer los Excel van en tu carpeta temporal (scratchpad), no en el repositorio. El spec decidió que no haya un convertidor versionado.
- Solo hay cantidades de dosis por municipio. Si aparece cualquier dato de una persona (nombre, DPI, fecha de nacimiento), detente y avisa (regla 1 de `AGENTS.md`).
- Responde y escribe en español.

## 2. Los archivos de origen

Carpeta de 2026: `D:\Uni\OCTAVO SEMESTRE\Archivos excel\`. Ojo, los nombres tienen espacios dobles.

| Archivo | Excel | Tipo en el JSON | Qué es |
|---|---|---|---|
| `5C Inmunizaciones 2026.xlsx` | 1 | `PROPIA` | Lo que cada municipio vacunó a su propia población |
| `5C Inmunizaciones OTROS MUNICIPIOS  2026.xlsx` | 2 | `TOTAL` | Producción total del municipio, incluidos otros municipios y Migrantes. **El nombre engaña: no es «lo de otros municipios».** |
| `COBERTURA2026.xlsx` | 3 | `ATRIBUIDA` | Dosis atribuidas al municipio de **residencia**, solo los 30 de San Marcos; incluye el Hospital de San Marcos (`solo_cobertura`) |

Son los archivos del 2026-11-27, que reemplazaron a los del 2026-11-26 («PRIMERO … AGOSTO», «SEGUNDO … AGOSTO» y «TECERO … SEPTIEMBRE»).

## 3. Estructura de cada hoja

Hojas: `enero` … `diciembre` y `consolidado`. **`consolidado` no se importa**: solo sirve para cuadrar.

| Filas | Contenido |
|---|---|
| 1 a 8 | Título, «Área de Salud», «Distrito», «Mes», «Año». **La celda «Año» (BP8) dice 2025 aunque el archivo es de 2026: no la uses.** El año sale del argumento con que se genera el archivo. |
| 10 a 13 | Encabezado en cuatro niveles: grupo (« < 1 año», «De 1 a < 6 años», «VPH»…), vacuna, subgrupo y dosis («1a.», «R1», «niñas», «M»…). |
| 14 a 43 | Un municipio por fila: columna A el código INE (1201 a 1230), columna B el nombre. |
| 44 | «Migrantes» (columnas A y B). |
| 45 | «Total» (fórmulas). |
| 47 en adelante | Notas, cargos y fórmulas de los porcentajes: no son datos. |

**Columnas:**

- A: código INE; B: nombre; C a E: población (N/V, 1 año, 4 años). La población **no** se importa aquí (eso es HU-14).
- Desde F: los datos de dosis.
- Las columnas «Porcentaje del Mes» (por ejemplo T a Z, AE a AH, AK y AL) son fórmulas: se marcan `ignorar`.
- **El número de columnas cambia de un mes a otro** (86 a 93), porque se agregan columnas de campaña. Nunca reconozcas una columna por su letra: siempre por su encabezado.

**El encabezado de una columna** es la lista de los textos de las filas 10, 11, 12 y 13, cada uno con los espacios repetidos colapsados y sin espacios a los lados (vacío si no hay texto). La fila 12 importa: distingue «1 año» de «2 a 6» (SPR Ref.), «M» de «F» (TDAP de 10 años) y «1 a 2» de «2 a 3» (Influenza pediátrica), que en la fila 13 dicen todas «1a». Las columnas de campaña del final (VARICELA, SPR y SR por edad, esquema atrasado) solo traen texto en la fila 13.

## 4. Leer las celdas con ExcelJS

ExcelJS ya está instalado en `backend/node_modules/exceljs` (dependencia permitida). En Windows, importa con una URL `file:///`:

```js
import ExcelJS from 'file:///D:/Uni/OCTAVO SEMESTRE/SIRCOVA/backend/node_modules/exceljs/lib/exceljs.nodejs.js';
```

Formas en que llega `cell.value`:

| Valor | Qué hacer |
|---|---|
| `null` o `''` | Vacío = 0; no genera fila |
| número | Es el dato |
| `{ formula, result }` | Usa `result` y **anótalo en el informe** (una celda de datos no debería ser fórmula) |
| `{ sharedFormula, result }` | Igual que la anterior |
| `{ richText: [...] }` | Une los `text`: en un encabezado es texto; en una celda de datos es un error |
| texto en una celda de datos | Error de dato: va en el informe y no se convierte |

**Celdas combinadas:** ExcelJS repite el valor de la combinación en cada celda que la forma. Por eso el texto del grupo aparece en todas sus columnas, y así sirve directo como encabezado.

## 5. Procedimiento

### Paso 1. Inventario de encabezados

Por cada uno de los tres archivos y cada hoja de mes, saca la lista de columnas desde F con su encabezado (filas 10 a 13) y si tiene algún dato en las filas 14 a 44. Junta los encabezados distintos y anota en qué archivos y meses aparece cada uno.

### Paso 2. Correspondencia (`backend/scripts/historico/columnas-5c-{año}.json`)

Este archivo **sí** va en git: es parte del código del importador. Formato en el spec (sección «Correspondencia»). Por cada encabezado:

- si tiene vacuna, dosis y dimensiones en el catálogo, escribe su entrada;
- si es una columna calculada (porcentaje o total), `ignorar` con el motivo;
- si hay una propuesta razonable pero no segura (por ejemplo, el 5C no dice la dosis), escríbela con `"por_confirmar": "motivo"`: la unión no se hace mientras quede alguna;
- si no tiene correspondencia segura, **no la inventes**: agrégala a la lista de altas pendientes;
- un encabezado sin datos en el año no necesita entrada.

La revisión para el equipo va en `datos/correspondencia-pendientes-{año}.md`, con tres listas: por confirmar, altas o decisiones pendientes y sin datos. La de 2026 ya existe (2026-11-26).

Los catálogos se consultan así:

- vacunas y dosis: semilla de `backend/db/01_modelo_relacional_mysql.sql` (`INSERT INTO vacuna` y `INSERT INTO dosis`) y lo que se haya creado desde la pantalla de Vacunas (consultar la base de prueba, solo lectura);
- dimensiones: `catalogo_dimensiones` en `backend/db/02_colecciones_mongodb.js` y lo creado desde Dimensiones. Hoy hay `sexo` (M, F), `grupo_edad` (MENOR_1, 1_A_MENOR_2, 4_ANIOS, 1_A_5, 2_4, 10_14, MEF_15_49), `estado_embarazo` y `presentacion` (IPV, OPV, para POLIO);
- cómo captura hoy cada vacuna (qué grupo y qué dosis): los esquemas de `backend/db/04_datos_prueba_mongo.js`.

Los códigos de la semilla son **ejemplos por validar con la DDRISS** (`AGENTS.md`, sección 9). La correspondencia la revisa el equipo antes de seguir. Si faltan altas, el proceso se detiene hasta que el equipo las haga desde las pantallas.

### Paso 3. Unión (`datos/historico-{año}.json`)

Por cada mes que entra (ver el paso 4), por cada archivo (Excel 1 = `PROPIA`, 2 = `TOTAL`, 3 = `ATRIBUIDA`), por cada fila de municipio (14 a 43) y por cada columna con correspondencia, escribe una fila `{ tipo, municipio, vacuna, dosis, dimensiones, cantidad }` con cantidad mayor que 0.

- `municipio` es el código INE como texto (`"1201"`).
- La fila 44 «Migrantes» va como `"9999"`, solo en `PROPIA` y `TOTAL`, y solo si trae datos. Si el Excel 3 tiene datos en Migrantes, va en el informe y no en el JSON.
- Si dos columnas dan la misma combinación (tipo, municipio, vacuna, dosis y dimensiones), es un error de correspondencia: corrígela, no sumes.
- Formato del archivo, con `formato: "SIRCOVA_HISTORICO_1"`, `ddriss`, `anio`, `origen` y `meses`: igual al spec.

### Paso 4. Informe de incongruencias (`datos/incongruencias-{año}.md`)

Una sección por mes. Como mínimo revisa:

- encabezados sin correspondencia y altas pendientes;
- celdas de datos con fórmula, texto, decimales o negativos;
- meses vacíos o casi vacíos en alguno de los tres archivos, y datos en meses posteriores al último trabajado;
- por celda: `TOTAL` < `PROPIA` (el total no puede ser menor que lo propio);
- por mes: `ATRIBUIDA` igual a `PROPIA` (no sumó lo de otros municipios ni el Hospital de San Marcos), o `ATRIBUIDA` < `PROPIA`;
- la fila 45 «Total» que no cuadra con la suma de las filas 14 a 44;
- `consolidado` que no cuadra con la suma de los meses;
- nombres de municipio (columna B) que no coinciden con el código INE de la columna A.

Al final, una tabla con los meses que **entran** (con datos en los tres archivos) y los que **no**, con el motivo. Una tabla de totales por mes y tipo (dosis del JSON contra la suma de las columnas con correspondencia del Excel) sirve para que el equipo cuadre.

### Paso 5. Comprobación antes de entregar

- [ ] Cada columna con datos de los tres archivos tiene una entrada en la correspondencia, o está en altas pendientes.
- [ ] Por mes y tipo, las dosis del JSON suman igual que las columnas con correspondencia del Excel.
- [ ] No hay cantidades en 0 ni filas repetidas en el JSON.
- [ ] Ningún valor se corrigió: todo lo raro está en el informe.
- [ ] `node scripts/historico/importar.mjs --archivo scripts/historico/datos/historico-{año}.json --autor "…"` (sin `--escribir`, desde `backend/`) no da errores de formato. Esto solo vale cuando el importador ya exista (pasos 4 y 5 del spec); si da el error de choque con reportes, se informa y no se resuelve por tu cuenta.

## 6. Lo que ya se vio en los archivos de 2026 (2026-11-26)

Es una revisión rápida que **solo sumó las celdas con número**, sin los resultados de fórmulas. Hay que confirmarlo en el paso 4:

| Mes | Excel 1 | Excel 2 | Excel 3 | Observación |
|---|---|---|---|---|
| enero y febrero | 0 | 0 | 0 | Vacíos, o los datos están en fórmulas |
| marzo a agosto | 49 296 · 62 986 · 46 752 · 53 601 · 43 026 · 41 590 | un poco más que el 1 | **igual al Excel 1** | El 3 debería ser mayor que el 1 |
| septiembre | 36 | 36 | 39 499 | El 1 y el 2 casi vacíos |
| noviembre y diciembre | 2 · 0 | **6 261 · 292** | 2 · 0 | Datos en meses futuros en el Excel 2 |

Otros detalles:

- La celda «Año» (BP8) dice 2025 en los tres archivos.
- La fila 44 «Migrantes» casi no trae datos en las columnas de dosis.
- Las hojas tienen de 86 a 93 columnas según el mes.

## 6 bis. Los archivos nuevos de 2026 (2026-11-27)

- Datos de enero a octubre en los tres; noviembre y diciembre vacíos.
- El Excel 3 ya no es igual al Excel 1.
- La celda «Año» (BP8) dice 2020 en enero, está vacía en febrero y dice 2025 en los demás meses. En febrero también falta el texto del formato SIGSA.
- Las hojas tienen de 86 a 103 columnas (octubre trae el bloque de Hexavalente y el esquema acelerado).
- Algunos encabezados del Excel 1 y el 3 vienen mal escritos o incompletos (enero, junio y octubre). Se reconocen por su lugar en la hoja; el detalle está en `correspondencia-pendientes-2026.md`.
- La fila 44 «Migrantes» viene vacía en las columnas de dosis.
- Para el informe: el Excel 2 trae 3 celdas con texto en mayo, y el Excel 3 una con decimales en febrero.

## 7. Otros años

Para un año nuevo:

- se crea `columnas-{formato}-{año}.json` (o se reutiliza la de un año con el mismo formato y se anota en `"anios"`);
- se generan `historico-{año}.json` e `incongruencias-{año}.md`;
- se sigue esta misma guía.

Si el formato del 5C cambia (otro número en «Formulario-SIGSA-S5c-…», en las filas 4 y 5, columna BO), se avisa al equipo antes de seguir.
