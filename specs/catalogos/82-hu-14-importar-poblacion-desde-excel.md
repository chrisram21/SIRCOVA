# SPEC 82 — Importar la población desde Excel

> **Estado:** Implementado
> **Historia:** HU-14
> **Origen:** historia
> **Depende de:** SPEC 05, SPEC 13, SPEC 16, SPEC 17 y SPEC 18
> **Fecha:** 2026-11-28
> **Objetivo:** Que el Administrador y el Revisor carguen en la pestaña «Población» de `/configuracion` el Excel anual de población por municipio y grupo de edad que envía Estadística de la DDRISS, vean una vista previa con las cantidades y los errores, y la confirmen o la cancelen, guardando todo o nada con la misma lógica que el registro a mano del SPEC 17.

## Por qué existe este spec

Hoy la población solo se registra a mano, municipio por municipio, en el Dialog de la pestaña «Población» (SPEC 17), o por SQL. La DDRISS recibe cada año un Excel con la población de sus 30 municipios por grupo de edad. El archivo de 2026 es `Poblacion 2026 DDRISS SAN MARCOS.xlsx`, en `D:\Uni\OCTAVO SEMESTRE\Archivos excel\`, fuera del repositorio.

**Cómo es el Excel** (una hoja, «Poblacion 2026»):

- Fila 3: «POBLACION 2026 POR GRUPOS DE EDAD»; fila 4: el nombre de la DDRISS.
- Fila 6: los encabezados: `No.`, `MUNICIPIO`, `<1 año`, `1 a 4`, `5 a 9`, `10 a 14`, `15 a 19`, `20 a 24`, `25 a 39`, `40 a 49`, `50 a 59`, `60 a Más`, `TOTAL`, `Embarazos Esperados`, `Mujeres de 15-49 años`, `Mujeres de 10-54 años`, `Total Mujeres` y `Total Hombres`.
- Filas 7 a 36: un municipio por fila, **por nombre** (sin código INE) y en otro orden que el INE. Algunos nombres no son los del catálogo: «TECUN UMAN» es Ayutla (1217), «SAN JOSE EL RODEO» es El Rodeo (1214) y «SAN RAFAEL P.C.» es San Rafael Pie de la Cuesta (1211).
- `TOTAL` es una fórmula (`=SUM(C:L)`) y `Embarazos Esperados` es `TOTAL × 3.5 %`, con decimales.
- Fila 37: la fila «TOTAL» del departamento. Filas 39 y 40: la fuente («OMS/de -enero 2026», «DTI/ESTADISTICA»).

**El catálogo `clasificacion_poblacion` tiene hoy 7 grupos** (`NACIDOS_VIVOS`, `MENOR_1`, `1_A_MENOR_2`, `4_ANIOS`, `1_A_5`, `MEF_15_49` y `EMBARAZADAS`). Del Excel solo `<1 año` (`MENOR_1`) y `Mujeres de 15-49 años` (`MEF_15_49`) caben en ellos. El equipo decidió agregar al catálogo los grupos del Excel que faltan, sin duplicar los que ya existen.

**Cómo usan la población los indicadores** (aclarado en la conversación): la cobertura de un municipio se calcula contra la población del grupo que usa cada indicador (Hexa 3 contra `MENOR_1`, BCG contra `NACIDOS_VIVOS`, SPR 1 contra `1_A_MENOR_2`), no contra el `TOTAL`. Los porcentajes de cobertura salen de esta población. Este spec no cambia los indicadores.

**Diferencias con la historia** (decididas por el equipo el 2026-11-28):

- La historia dice que las filas con error «se reportan y no se guardan». El equipo decidió **todo o nada**: con un solo error no se puede confirmar, y hay que corregir el Excel y volver a subirlo.
- La historia no menciona grupos nuevos. Se agregan 13 a `clasificacion_poblacion` (ver «Modelo de datos»), y eso toca `backend/db/`.

## Alcance

**Entra:**

- 13 grupos nuevos en `clasificacion_poblacion`, en la semilla del `01` y en un script nuevo idempotente `16_grupos_poblacion_mysql.sql`.
- `POST /poblaciones-objetivo/importaciones/vista-previa?anio=` (lee el Excel y devuelve la vista previa, sin escribir) y `POST /poblaciones-objetivo/importaciones?anio=&fuente=` (vuelve a leer el mismo archivo, revisa otra vez y guarda todo o nada). Las dos piden `POBLACION_REGISTRAR`.
- Lectura del Excel con ExcelJS en el backend: columnas reconocidas por el texto de su encabezado y municipios por nombre, con una lista fija de nombres alternativos.
- Guardado con la misma lógica que `PUT /poblaciones-objetivo/{municipioId}/{anio}`: crea o corrige cada grupo, no toca los grupos que el archivo no trae, nunca borra una fila, y deja una fila `CREAR` o `ACTUALIZAR` en la bitácora por grupo creado o cambiado. La lógica se reúne en una sola función para el `PUT` y la importación, con las escrituras y la bitácora en lote.
- En el frontend:
  - el botón «Importar desde Excel» en la pestaña «Población»;
  - el Dialog con el archivo, la fuente, la vista previa, «Cancelar» y «Confirmar importación»;
  - la tabla de la pestaña con desplazamiento horizontal para los 20 grupos;
  - `solicitar` de `src/api/cliente.js` aprende a mandar un archivo.
- Pruebas del backend (con Excel armados en la prueba con ExcelJS) y del frontend (con `vi.mock` sobre `src/api/`), y la verificación con Playwright con el Excel real de 2026.

**Fuera de alcance:**

- Cargar la población real de 2026 en la base de prueba de Aiven. Reemplazaría la población ficticia de la semilla que usan las pruebas de indicadores; lo decide el equipo aparte.
- Los grupos que el Excel no trae (`NACIDOS_VIVOS`, `1_A_MENOR_2`, `4_ANIOS`, `1_A_5` y `EMBARAZADAS`): se siguen registrando a mano, como hoy.
- La columna `Embarazos Esperados`: no se importa, porque es un cálculo con decimales y por ahora no se usa.
- Cambiar los indicadores, la cobertura o el grupo que usa cada indicador.
- Agregar valores a la dimensión `grupo_edad` para los grupos nuevos: se hace desde «Dimensiones» cuando un esquema los necesite.
- Una columna `orden` o la desactivación de grupos en `clasificacion_poblacion`.
- Importar la población de varios años en un archivo, de distritos o de municipios de fuera del departamento.
- Guardar el archivo subido o un historial de importaciones: solo queda la bitácora.

## Modelo de datos

No cambia ninguna tabla. Se agregan 13 filas a `clasificacion_poblacion` (código permanente, `AGENTS.md` §5.6):

| Columna del Excel | Grupo | Descripción |
|---|---|---|
| `<1 año` | `MENOR_1` (ya existe) | Menores de 1 año |
| `1 a 4` | `1_A_4` | De 1 a 4 años |
| `5 a 9` | `5_A_9` | De 5 a 9 años |
| `10 a 14` | `10_14` | De 10 a 14 años |
| `15 a 19` | `15_A_19` | De 15 a 19 años |
| `20 a 24` | `20_A_24` | De 20 a 24 años |
| `25 a 39` | `25_A_39` | De 25 a 39 años |
| `40 a 49` | `40_A_49` | De 40 a 49 años |
| `50 a 59` | `50_A_59` | De 50 a 59 años |
| `60 a Más` | `60_A_MAS` | De 60 años y más |
| `TOTAL` | `TOTAL` | Población total |
| `Mujeres de 15-49 años` | `MEF_15_49` (ya existe) | Mujeres de 15 a 49 años |
| `Mujeres de 10-54 años` | `MUJERES_10_A_54` | Mujeres de 10 a 54 años |
| `Total Mujeres` | `TOTAL_MUJERES` | Total de mujeres |
| `Total Hombres` | `TOTAL_HOMBRES` | Total de hombres |
| `Embarazos Esperados` | — | No se importa |

- Los códigos nuevos usan `_A_`, salvo `10_14`, que se llama igual que el valor `10_14` que ya existe en la dimensión `grupo_edad` (lo usa VPH). Así ese valor deja de salir «Sin población» en «Dimensiones» y su población se puede filtrar. El valor no se puede renombrar.
- `clasificacion_poblacion` se ordena por `id`, así que los grupos nuevos aparecen después de `EMBARAZADAS`.
- `16_grupos_poblacion_mysql.sql` sigue el formato de encabezado del `14`: `INSERT IGNORE` (la llave única `uq_clasif_pob_codigo` salta los que ya existen), sin borrar nada, y se puede correr dos veces. El `01` trae las 20 filas en su semilla.
- `CONTEXTO BD.md`: la descripción de `clasificacion_poblacion` pasa de 7 a 20 grupos. La versión del modelo no cambia (como el `14`, solo agrega filas).

## Diseño

### Lectura del Excel (`poblacionExcel.js`, en `backend/src/modulos/catalogos/`)

1. Se lee la **primera hoja** con ExcelJS. Un archivo que no es un `.xlsx` legible da 422 `ARCHIVO_INVALIDO`.
2. La fila de encabezados es la primera, entre las filas 1 y 15, que tiene una celda «MUNICIPIO». Si no aparece, es un error general.
3. Cada encabezado se compara sin tildes, sin mayúsculas y con los espacios normalizados contra la tabla de arriba. `No.` y las columnas sin encabezado se ignoran; `Embarazos Esperados` se ignora y la vista previa la lista como «no se importa». Un encabezado que no está en la tabla, uno repetido o uno de la tabla que falta es un error general.
4. Las filas de datos van desde la siguiente a los encabezados hasta la primera cuya celda de municipio está vacía o dice «TOTAL».
5. **Municipio:** el nombre se normaliza igual (y sin puntos) y se busca entre los municipios activos del departamento sede de la DDRISS del usuario, sin el `9999`, primero por nombre y después en la lista fija de alternativos:

   | En el Excel | Municipio |
   |---|---|
   | `TECUN UMAN` | Ayutla (1217) |
   | `SAN JOSE EL RODEO` | El Rodeo (1214) |
   | `SAN RAFAEL P.C.` | San Rafael Pie de la Cuesta (1211) |

   Un nombre que no se reconoce (por una falta de ortografía o un nombre distinto) no detiene la lectura: la fila queda **sin municipio** y la vista previa ofrece un selector para elegirlo (ver «Asignaciones»). Mientras quede una fila sin municipio, no se puede confirmar. Un municipio repetido es un error de la fila. **Cada municipio del departamento debe venir**: uno que falta es un error general.
6. **Asignaciones:** las dos rutas aceptan el parámetro opcional `asignaciones`, un objeto JSON (codificado en la URL) que asigna a cada fila sin reconocer un municipio: `{"9": 7}` (la fila 9 del Excel es el municipio de id 7). Reglas:
   - solo vale para una fila cuyo nombre no se reconoció; una fila que no existe o que ya se reconoció responde 400 `ENTRADA_INVALIDA`;
   - el municipio debe ser activo, del departamento sede y sin el `9999` (si no, 400);
   - un municipio asignado que ya está en otra fila es un error de «municipio repetido», como cualquier otro;
   - la asignación solo vale para esa carga: no se guarda, y la lista fija de alternativos solo cambia en el código.
7. **Cantidades:** de una celda con fórmula se toma su resultado. Cada cantidad pasa por `validarCantidadPoblacion` (entero de 0 a 9 999 999). Una celda vacía, con texto, con decimales o negativa es un error de la fila, con la columna.
8. **`TOTAL`** debe ser igual a la suma de los 10 grupos de edad (`<1 año` a `60 a Más`). Si no cuadra, es un error de la fila con las dos cifras.
9. **Año:** se importa al año elegido en la pestaña (`anio`), que debe tener meses en el calendario (422 `ANIO_SIN_PERIODOS`, como el SPEC 17). Si el título de las primeras filas dice «POBLACION AAAA» con otro año, o no dice ninguno, la vista previa lo **avisa**, sin que sea un error.

Toda la lectura es la misma en la vista previa y en la importación.

### `POST /poblaciones-objetivo/importaciones/vista-previa?anio=` (`POBLACION_REGISTRAR`)

- Cuerpo: el archivo tal cual, con `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, leído con `express.raw` solo en estas dos rutas, con un límite de 2 MB. Otro tipo responde 415 `TIPO_DE_ARCHIVO_NO_ADMITIDO`; más de 2 MB, el 413 `CUERPO_DEMASIADO_GRANDE` que ya existe.
- `anio` ausente, inválido, repetido o un parámetro desconocido: 400 `ENTRADA_INVALIDA`.
- No escribe nada en la base ni en la bitácora.
- Responde 200, aunque haya errores:

```json
{
  "anio": 2026,
  "anioDelArchivo": 2026,
  "grupos": [{ "codigo": "MENOR_1", "descripcion": "Menores de 1 año" }],
  "columnasIgnoradas": ["Embarazos Esperados"],
  "filas": [
    {
      "fila": 7,
      "nombreEnArchivo": "SAN MARCOS",
      "municipio": { "id": 1, "codigoIne": "1201", "nombre": "San Marcos" },
      "grupos": { "MENOR_1": { "cantidad": 870, "anterior": 1450 }, "1_A_4": { "cantidad": 3655, "anterior": null } },
      "errores": []
    }
  ],
  "municipiosSinFila": [{ "id": 17, "codigoIne": "1217", "nombre": "Ayutla" }],
  "errores": [{ "fila": null, "columna": null, "mensaje": "Falta el municipio Ayutla." }],
  "avisos": ["El título del archivo dice 2025 y se importa a 2026."],
  "resumen": { "nuevos": 390, "cambian": 60, "iguales": 0 }
}
```

- Una fila sin reconocer viene con `"municipio": null` y `"sinReconocer": true`, sus cantidades sin `anterior` y el error «No se reconoce el municipio "SN. MARCOS": elíjalo». Una fila asignada viene con su municipio y `"asignado": true`.
- `municipiosSinFila` lista los municipios del departamento que ninguna fila trae (`id`, `codigoIne` y `nombre`): son las opciones del selector.
- `anterior` es la cantidad registrada hoy para ese municipio, año y grupo (`null` si no hay).
- `errores` (generales) y `filas[].errores` llevan la fila y la columna del Excel cuando aplican.
- `resumen` cuenta los grupos que se crearían, cambiarían o quedarían iguales; solo tiene sentido sin errores.

### `POST /poblaciones-objetivo/importaciones?anio=&fuente=` (`POBLACION_REGISTRAR`)

- El mismo cuerpo, las mismas `asignaciones` y los mismos 400, 413, 415 y 422 que la vista previa. `fuente` es opcional y pasa por `validarFuentePoblacion`. Sin ella, cada fila existente conserva su fuente y las nuevas quedan sin fuente, como el `PUT`.
- Vuelve a leer y revisar el archivo. Con un error, responde 422 `IMPORTACION_CON_ERRORES` con `errores` y las `filas` con error, y no escribe nada.
- Sin errores, guarda **en una sola transacción**:
  1. lee con `FOR UPDATE`, como primera consulta, la población del año de los municipios del archivo;
  2. calcula en el backend qué grupos se crean y cuáles cambian (con `diferencias`);
  3. los escribe en lote (`INSERT … ON DUPLICATE KEY UPDATE` sobre `uq_pobobj`);
  4. lee los `id` de las filas creadas;
  5. registra las filas de la bitácora con `registrarBitacoras` (módulo `CONFIGURACION`, entidad `poblacion_objetivo`, `CREAR` con la fila completa o `ACTUALIZAR` con los cambios), igual que el `PUT`.
- Responde 200 `{ anio, creados, actualizados, sinCambios }`.
- `guardarPoblacion` (el `PUT` del SPEC 17) pasa a usar la misma función de guardado, con un solo municipio, y responde igual que antes.

### Errores nuevos

| Código | HTTP | Cuándo |
|---|---|---|
| `ARCHIVO_INVALIDO` | 422 | El cuerpo no es un `.xlsx` que ExcelJS pueda leer, o no tiene hojas |
| `TIPO_DE_ARCHIVO_NO_ADMITIDO` | 415 | El `Content-Type` no es el de `.xlsx` |
| `IMPORTACION_CON_ERRORES` | 422 | Al confirmar, el archivo tiene algún error |

### Frontend

- **`solicitar`** (`src/api/cliente.js`) acepta la opción `archivo` (un `File` o `Blob`): lo manda como cuerpo con su tipo, en lugar de JSON, con la misma sesión y renovación. No se crea otro cliente.
- **`src/api/catalogos.js`:** `revisarImportacionPoblacion(anio, archivo, asignaciones)` e `importarPoblacion(anio, archivo, fuente, asignaciones)`.
- **`PaginaPoblacion.jsx`:** botón «Importar desde Excel», solo con `POBLACION_REGISTRAR`. La tabla de la pestaña tiene una columna por grupo (20), con desplazamiento horizontal y la columna del municipio fija, como `TablaInforme`. Después de una importación, vuelve a pedir la población del año.
- **`DialogoImportarPoblacion.jsx`** (nuevo), con el año de la pestaña en el título:
  1. Un campo de archivo (`.xlsx`) y la fuente, que se llena con el nombre del archivo y se puede editar (hasta 150 caracteres). «Revisar» llama a la vista previa.
  2. **Vista previa:**
     - los avisos (`Alert`) y los errores generales;
     - una tabla con una fila por municipio y una columna por grupo; una celda que cambia muestra la cantidad nueva y, debajo, la anterior tachada, y una fila con error se marca y muestra sus mensajes;
     - una fila sin reconocer muestra el nombre del Excel y un selector (Combobox) con los `municipiosSinFila`. Elegir uno vuelve a pedir la vista previa con las `asignaciones`, que ya trae las cantidades anteriores de ese municipio. El selector deja cambiar o quitar lo elegido;
     - el resumen («390 nuevos · 60 cambian · 0 iguales») y las columnas que no se importan.
  3. «Confirmar importación» solo se habilita sin errores. «Cancelar» cierra sin escribir. Elegir otro archivo vuelve al paso 1.
  4. Al confirmar, un aviso («Se importó la población de 2026: 390 grupos nuevos y 60 corregidos») y se cierra. Un 422 `IMPORTACION_CON_ERRORES` vuelve a la vista previa con los errores que devolvió la API.
- **`DialogoPoblacion.jsx`** (el registro a mano) muestra los 20 grupos, en dos columnas.

### Archivos que aparecen o cambian

```
backend/
├── db/01_modelo_relacional_mysql.sql                     ← 13 grupos en la semilla
├── db/16_grupos_poblacion_mysql.sql                      ← nuevo, idempotente
├── openapi.yaml                                          ← las dos rutas, sus esquemas y errores
├── src/modulos/catalogos/poblacionExcel.js               ← nuevo: lectura y revisión del Excel
├── src/modulos/catalogos/poblacion.service.js            ← vista previa, importación y guardado común
├── src/modulos/catalogos/poblacion.controller.js         ← dos controladores
├── src/modulos/catalogos/poblacion.routes.js             ← dos rutas con express.raw
├── src/modulos/catalogos/CLAUDE.md                       ← nota
├── tests/poblacion.test.js                               ← 20 grupos en lugar de 7
└── tests/poblacionImportar.test.js                       ← nuevo
frontend/src/
├── api/cliente.js                                        ← opción archivo en solicitar
├── api/catalogos.js                                      ← dos funciones
├── paginas/configuracion/PaginaPoblacion.jsx             ← botón y tabla con desplazamiento
├── paginas/configuracion/DialogoImportarPoblacion.jsx    ← nuevo
├── paginas/configuracion/DialogoImportarPoblacion.test.jsx ← nuevo
├── paginas/configuracion/DialogoPoblacion.jsx            ← 20 grupos en dos columnas
└── paginas/configuracion/PaginaPoblacion.test.jsx        ← botón
docs/base-de-datos/CONTEXTO BD.md                         ← 20 grupos
docs/SPECS/HISTORIAS_DE_USUARIO.md                        ← avance de HU-14
```

Los nombres de las rutas del módulo (`poblacion.controller.js`, `poblacion.routes.js`) se confirman contra el código al implementar. `package.json` no cambia: ExcelJS ya es dependencia del backend.

## Plan de implementación

1. **Grupos nuevos.** Los 13 grupos en la semilla del `01` y en `16_grupos_poblacion_mysql.sql`, y los 20 grupos en `CONTEXTO BD.md`. **Pedir autorización antes de editar `backend/db/` y antes de correr el `16`** en la base de prueba. Comprobación:
   - correrlo dos veces no da error y `clasificacion_poblacion` tiene 20 filas;
   - en «Dimensiones», `10_14` ya no sale «Sin población»;
   - `tests/poblacion.test.js` y `tests/dimensiones.test.js` pasan, con las expectativas de grupos actualizadas (sin desactivar pruebas).
2. **Contrato.** Las dos rutas en `backend/openapi.yaml`, con los esquemas `PoblacionVistaPrevia` e `ImportacionPoblacion`, `x-permiso`, el cuerpo binario y un ejemplo por error. Comprobación: `/api/docs` carga y muestra las dos operaciones.
3. **Lectura del Excel.** `poblacionExcel.js`, sin rutas. Pruebas en `tests/poblacionImportar.test.js`, con libros armados en la prueba con ExcelJS (en memoria, con la forma del Excel real):
   - un archivo correcto da las 30 filas con sus 15 grupos, ignora `Embarazos Esperados` y reconoce los tres nombres alternativos;
   - un encabezado desconocido, uno repetido o uno que falta, y la falta de «MUNICIPIO» dan error general;
   - un municipio que no se reconoce deja la fila sin municipio con su error, y lo da también el municipio que falta;
   - con `asignaciones`, la fila toma el municipio elegido y desaparecen los dos errores; asignar un municipio que ya está en otra fila da «municipio repetido»; asignar una fila reconocida, una fila que no existe o un municipio de otro departamento responde 400;
   - un municipio repetido da su error;
   - una celda vacía, con texto, con decimales y negativa dan error con la fila y la columna;
   - una celda con fórmula usa su resultado;
   - un `TOTAL` que no cuadra da error con las dos cifras;
   - un título con otro año da el aviso;
   - un cuerpo que no es `.xlsx` da `ARCHIVO_INVALIDO`.

   Comprobación: la prueba pasa.
4. **Guardado común.** La función de guardado en lote en `poblacion.service.js`, y `guardarPoblacion` la usa. Comprobación: `tests/poblacion.test.js` pasa igual que antes.
5. **Backend: rutas.** La vista previa y la importación, con su controlador y sus rutas. Las pruebas usan **2010**, que ya tiene un mes en el calendario (el de la prueba manual del SPEC 39) y no tiene población, y borran solo las filas de `poblacion_objetivo` de 2010 al inicio y en `afterAll`, sin tocar sus periodos. (El plan decía 2008, pero lo usa `resolverRectificacion.test.js`; cambiado al implementar, 2026-11-28.)
   - la vista previa responde las filas, los `anterior` y el resumen, y no escribe en la base ni en la bitácora;
   - una importación crea los grupos, deja una fila `CREAR` por grupo y responde los conteos;
   - una segunda importación con dos cantidades cambiadas deja dos `ACTUALIZAR`, sin tocar los grupos que el Excel no trae (uno registrado a mano antes, como `NACIDOS_VIVOS`);
   - sin `fuente` se conserva la de las filas existentes;
   - un archivo con un error responde 422 `IMPORTACION_CON_ERRORES` y no escribe nada;
   - otro `Content-Type` responde 415, más de 2 MB 413, `anio=2019` 422 `ANIO_SIN_PERIODOS` y un `anio` inválido 400;
   - una cuenta sin `POBLACION_REGISTRAR` (buscada por SQL) recibe 403.

   Comprobación: la prueba pasa.
6. **Frontend: cliente y Dialog.** La opción `archivo` en `solicitar`, las dos funciones de `catalogos.js`, `DialogoImportarPoblacion.jsx` y el botón. Pruebas:
   - `solicitar` con `archivo` manda el `Blob` con su tipo y sin `JSON.stringify`;
   - «Revisar» llama a la vista previa con el año de la pestaña y el archivo, y la fuente se llena con el nombre del archivo;
   - la vista previa muestra los avisos, los errores y las celdas que cambian;
   - una fila sin reconocer muestra el selector; elegir un municipio vuelve a pedir la vista previa con las `asignaciones`, y confirmar las manda también;
   - con errores, «Confirmar importación» está deshabilitado;
   - confirmar llama a `importarPoblacion` con la fuente, muestra el aviso, cierra y vuelve a pedir la población;
   - un 422 de la API vuelve a mostrar la vista previa con los errores;
   - «Cancelar» no llama a `importarPoblacion`;
   - sin `POBLACION_REGISTRAR` no aparece el botón.

   Comprobación: las pruebas de `paginas/configuracion/` y de `api/` pasan.
7. **Frontend: tabla y Dialog de 20 grupos.** El desplazamiento horizontal de la tabla de `PaginaPoblacion.jsx` y los dos grupos por fila de `DialogoPoblacion.jsx`. Comprobación: `PaginaPoblacion.test.jsx` pasa.
8. **Verificación y cierre.** Con Playwright, contra la API real, como Administrador:
   - en un año del calendario sin población (se pregunta cuál antes de escribir), subir el Excel real de 2026, ver la vista previa con el aviso del año y confirmar;
   - los 30 municipios quedan con sus 15 grupos y la bitácora muestra las filas `CREAR`;
   - un Excel con un nombre mal escrito (por ejemplo, «SN MARCOS») muestra el selector; sin elegir no deja confirmar, y después de elegir San Marcos sí;
   - un Excel con un municipio borrado no deja confirmar.

   Después: borrar lo importado de ese año, con autorización, porque son datos reales. El avance y los criterios de HU-14, y la nota en `backend/src/modulos/catalogos/CLAUDE.md`. Al final, `npm test` completo del frontend.

## Criterios de aceptación

- [ ] `clasificacion_poblacion` tiene los 20 grupos, el `16` se puede correr dos veces sin error y el `01` trae las mismas filas.
- [ ] Ninguna tabla, columna, colección ni índice cambia, y los dos `package.json` no cambian.
- [ ] La vista previa muestra, por municipio, la cantidad de cada grupo, la anterior si cambia, y los errores con su fila y columna.
- [ ] La vista previa no escribe nada en la base ni en la bitácora.
- [ ] Un nombre de municipio que no se reconoce se puede asignar en la vista previa con un selector, y mientras quede uno sin asignar no se puede confirmar.
- [ ] Un encabezado que no se reconoce, un municipio que falta o se repite, una cantidad inválida y un `TOTAL` que no cuadra son errores, y con uno solo no se puede confirmar.
- [ ] «Cancelar» no escribe nada; «Confirmar importación» guarda todo el archivo o nada.
- [ ] La importación no toca los grupos que el Excel no trae ni borra filas, y deja una fila `CREAR` o `ACTUALIZAR` en la bitácora por grupo creado o cambiado.
- [ ] `Embarazos Esperados` no se importa.
- [ ] El `PUT /poblaciones-objetivo/{municipioId}/{anio}` responde y registra igual que antes.
- [ ] Solo el Administrador y el Revisor (con `POBLACION_REGISTRAR`) ven el botón y pueden usar las dos rutas.
- [ ] El Excel real de 2026 se importa sin errores en la verificación con Playwright.
- [ ] Las pruebas del spec pasan, y no quedan filas de 2010 en `poblacion_objetivo` (su mes de `periodo` sigue igual).

## Decisiones

- **Sí:** agregar los grupos del Excel al catálogo, sin duplicar los que ya existen (`MENOR_1` y `MEF_15_49`) y con el código `10_14` que ya usa `grupo_edad`. Así no se pierden los datos para los indicadores al filtrar. **No:** importar solo los grupos actuales y perder el resto del archivo.
- **Sí:** códigos con `_A_` (`1_A_4`, `60_A_MAS`, `MUJERES_10_A_54`), salvo `10_14`, que ya existe en `grupo_edad` y no se puede renombrar. **No:** `10_A_14`, que dejaría a VPH sin población.
- **Sí:** la cobertura sigue usando el grupo de cada indicador. **No:** usar el `TOTAL` como denominador, porque daría coberturas muy bajas (Hexa 3 en San Marcos: 870 de 52 004).
- **Sí:** todo o nada, decidido por el equipo. **No:** guardar las filas válidas y saltar las que tienen error, como dice la historia.
- **Sí:** cada municipio del departamento debe venir en el archivo. **No:** un aviso y conservar lo anterior de los que faltan.
- **Sí:** un `TOTAL` que no cuadra con la suma de los grupos de edad es un error. **No:** guardarlo como viene.
- **Sí:** el año sale de la pestaña, y el título solo da un aviso. **No:** leerlo del título, que puede venir mal escrito.
- **Sí:** no importar `Embarazos Esperados` por ahora. **No:** redondearlo a `EMBARAZADAS`.
- **Sí:** sin guardar el archivo: la confirmación vuelve a mandar el mismo archivo y el backend lo revisa otra vez. **No:** guardarlo en el servidor entre la vista previa y la confirmación, con un identificador que puede vencer.
- **Sí:** el cuerpo es el `.xlsx` tal cual (`express.raw`, 2 MB). **No:** `multipart/form-data`, que pide una dependencia nueva (multer); **no:** base64 en JSON, que pasa del límite de 1 MB con un archivo más grande.
- **Sí:** las columnas por el texto de su encabezado y los municipios por nombre, con una lista fija de nombres alternativos. **No:** por la posición de la columna o el número de fila.
- **Sí:** un nombre que no se reconoce se asigna a mano en la vista previa, solo para esa carga. Así un nombre mal escrito no detiene la importación ni pide un cambio en el código. **No:** guardar las asignaciones para los años siguientes (otra tabla); **no:** buscar por parecido, que puede elegir mal sin avisar.
- **Sí:** aceptar el Excel tal como lo manda Estadística. **No:** una plantilla fija del sistema que la DDRISS llene a mano: vuelve a la digitación que la historia quiere evitar, y si alguien pega los números en otro orden, quedan en el municipio equivocado sin que ninguna revisión lo note (el `TOTAL` sigue cuadrando por fila). Puede entrar en otro spec como segunda vía, para cuando no llegue el archivo.
- **Sí:** la misma función de guardado para el `PUT` y la importación, con las escrituras y la bitácora en lote. **No:** un `INSERT` y una `registrarBitacora` por grupo: unos 450 viajes a Aiven, a ~130 ms cada uno.
- **Sí:** los grupos nuevos al final (orden por `id`). **No:** una columna `orden`, que cambia el modelo.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El Excel de otro año trae otros nombres de municipios o de encabezados | Un municipio se asigna en la vista previa. Un encabezado desconocido da su error y se agrega a la tabla de encabezados en un cambio chico. |
| Se asigna el municipio equivocado a una fila | La vista previa muestra el nombre del Excel junto al elegido y las cantidades anteriores del municipio, y la bitácora guarda los cambios. |
| Cargar la población real de 2026 en Aiven rompe las pruebas que esperan la de la semilla | Las pruebas usan 2010 y la verificación un año sin población. La carga real de 2026 queda fuera de este spec. |
| 19 columnas no caben en la pestaña | Desplazamiento horizontal con la columna del municipio fija. |
| Los grupos nuevos aparecen en otros selectores (indicadores, «Agregar valor» de `grupo_edad`) | Es lo esperado: quedan disponibles. Las pruebas que cuentan grupos se actualizan en el paso 1. |
| Un archivo grande o malicioso | Límite de 2 MB y solo el `Content-Type` de `.xlsx`; ExcelJS solo lee la primera hoja y no ejecuta fórmulas (usa su resultado guardado). |
