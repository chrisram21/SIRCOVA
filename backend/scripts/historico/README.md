# Producción histórica (SPEC 81)

Carga la producción mensual de los tres Excel del 5C (SIGSA-S5c) de los meses anteriores al sistema en `produccion_historica`. Es un script de los desarrolladores: se corre una vez al pasar a producción, no tiene pantalla ni endpoint.

> **Aviso:** el importador escribe en la base del `backend/.env`, sea de prueba o de producción. Antes de nada imprime el servidor y la base de MySQL y de MongoDB: revísalos antes de usar `--escribir`.

## Archivos

| Archivo | Qué es |
|---|---|
| `columnas-5c-2026.json` | Correspondencia de cada columna del 5C (por el texto de su encabezado) con su vacuna, dosis y dimensiones, o `ignorar` si es una columna calculada o una que se deja fuera, con el motivo. Solo cuentan los encabezados de las hojas de los meses: la hoja «consolidado» no se importa (sirve para cuadrar) y algunos de sus encabezados cambian, como «VPH · 1a/2a» por niñas y niños. `por_confirmar` marca una propuesta sin confirmar: no se une mientras quede alguna. |
| `importador.js` | La revisión (`revisarArchivo`) y la escritura (`importarArchivo`). |
| `importar.mjs` | La línea de comandos. |
| `datos/` | **Fuera de git**, porque son datos reales de la DDRISS: `historico-AAAA.json` (lo que se importa) e `incongruencias-AAAA.md` (el informe de la unión). |

## Orden

1. **Tablas.** En una base creada con un `01` anterior a la v0.13, correr `backend/db/15_produccion_historica_mysql.sql` (no borra nada y se puede correr dos veces). Desde la v0.13, el `01` ya trae las tablas.
2. **Catálogo.** Las vacunas, dosis y valores de dimensión que pide la correspondencia tienen que existir. Para la de 2026, en una base creada antes del SPEC 81 se corren, en orden, `backend/db/17_catalogo_historico_mysql.sql`, `node --env-file=.env db/18_dimensiones_historico_mongo.js` y `node --env-file=.env db/19_esquema_spr_v2_mongo.js` (desde `backend/`) (idempotentes; el `01`, el `02` y el `04` ya traen lo mismo). Otras altas se hacen desde las pantallas de Vacunas y Dimensiones.
3. **Generar los archivos.** Claude une los tres Excel con la correspondencia y deja en `datos/` el `historico-AAAA.json` y el `incongruencias-AAAA.md`, sin corregir valores. El equipo lee el informe y confirma los meses que entran.
4. **Revisar.** Desde `backend/`:

   ```text
   node scripts/historico/importar.mjs --archivo scripts/historico/datos/historico-2026.json --autor "Nombre"
   ```

   Sin `--escribir` no escribe nada. Muestra por mes y tipo (`PROPIA`, `TOTAL`, `ATRIBUIDA`) las filas y las dosis, los meses que ya tienen histórico y se van a reemplazar, y los errores con su mes y fila. Con un error termina con código 1.
5. **Importar.** El mismo comando con `--escribir`. Revisa otra vez y guarda todo en una sola transacción: si algo falla, no queda nada. Cada carga deja una fila en `importacion_historica` y otra en la bitácora («Importación histórica», módulo Sistema).
6. **Cuadrar.** Comparar por SQL los totales por mes y tipo de `produccion_historica` con los de los Excel.

## Reglas

- Un mes que ya tiene algún reporte de la DDRISS, en cualquier estado, se rechaza, para no contar dos veces la producción.
- Volver a importar un mes borra sus filas y pone las nuevas; los otros meses no se tocan. Las importaciones anteriores se conservan, y la bitácora guarda los totales de antes.
- Las cantidades en 0 no se guardan.
- El municipio `9999` (Migrantes) solo va en `PROPIA` y `TOTAL`.
- El archivo solo lleva cantidades de dosis por municipio, sin datos de pacientes.
