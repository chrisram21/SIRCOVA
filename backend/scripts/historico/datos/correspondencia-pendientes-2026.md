# Correspondencia del 5C de 2026: lo que falta revisar

Generado por Claude el 2026-11-27 (SPEC 81, paso 2, segunda versión) desde los Excel nuevos de 2026. Reemplaza la versión del 2026-11-26, que se hizo con los Excel desactualizados. Fuera de git.

Archivos de origen (`D:\Uni\OCTAVO SEMESTRE\Archivos excel\`):

| Excel | Archivo | Tipo |
|---|---|---|
| 1 | `5C Inmunizaciones 2026.xlsx` | `PROPIA` |
| 2 | `5C Inmunizaciones OTROS MUNICIPIOS  2026.xlsx` (dos espacios antes de 2026) | `TOTAL` |
| 3 | `COBERTURA2026.xlsx` | `ATRIBUIDA` |

La correspondencia está en `backend/scripts/historico/columnas-5c-2026.json`. Resumen:

- **55** encabezados con datos y correspondencia segura (catálogo y esquema de captura de hoy).
- **31** con una propuesta **por confirmar** (campo `por_confirmar`), 2 de ellos sin datos: la unión no se hace mientras quede alguno.
- **13** ignorados (porcentajes calculados).
- **43** con datos que **piden altas** o una decisión: no están en la correspondencia y la unión se detiene en ellos.
- **21** sin datos en 2026 y sin entrada (no hace falta).

Cómo leer las tablas: «Dosis» suma enero a diciembre (filas 14 a 44) de cada Excel, en el orden Excel 1 · Excel 2 · Excel 3. «Meses» dice en qué meses tiene datos cada Excel (E1, E2, E3), y «Columnas» las letras en que aparece según el mes.

**Criterio usado:** las dimensiones son las del esquema de captura vigente de cada vacuna (HEXA, POLIO, ROTA, NEUMO y SPR por `grupo_edad`; POLIO además por `presentacion`; VPH por `sexo`). Para las vacunas sin esquema (DPT, INFLU_PED, TDAP, TD con su grupo) se usa el grupo de edad del encabezado del 5C. Td de MEF no separa embarazadas, así que va sin `estado_embarazo`. El catálogo de la base de prueba (consultado el 2026-11-27, solo lectura) es igual a la semilla: todavía no hay altas.

## Qué cambió respecto a la versión del 2026-11-26

- **Hay datos de enero a octubre en los tres Excel**, y el Excel 3 ya no es igual al Excel 1. Noviembre y diciembre están vacíos en los tres.
- **«Pentavalente» es la columna principal de Hexavalente < 1 año** en la mayoría de los meses (decisión C): son 34 497 · 35 210 · 34 406 dosis, no 2 519.
- **Se quitaron 10 entradas** cuyo encabezado ya no aparece: «hexavalente», «HEXAVALENTES» y «HEAVALENTE» de < 1 año, y «< 1 año · OPV · — · 2a.».
- **Se agregaron 6 entradas por confirmar:**
  - el refuerzo de Influenza pediátrica de 1 a 2 años en enero («R1») y febrero («REF.» y «REF»), que perdió el grupo de edad en el encabezado;
  - tres variantes de junio del Excel 1 que perdieron parte del encabezado: SR, Neumococo 13 y 23 valente.
- **Aparece un bloque aparte de Hexavalente** en enero y octubre, y el esquema acelerado en octubre (pregunta 6, nueva).
- **Encabezados mal escritos en el Excel 1 y el 3:**
  - en enero, el bloque de Hexavalente dice «PRIMERA DOSIS», «OPV», «HEXAVALENTE» y «R1 · 8» donde el Excel 2 dice «PRIMERA», «SEGUNDA», «TERCERA DOSIS» y «R1»;
  - en octubre, el R1 del esquema acelerado solo dice «R1».

  Se reconocen por su lugar en la hoja y se tratan con la pregunta 6.
- «SR 2DA.» ya no tiene datos.

## 1. Por confirmar

| Encabezado del 5C | Propuesta | Celdas | Dosis (E1 · E2 · E3) | Meses | Motivo |
|---|---|---|---|---|---|
| De 1 a < 6 años · OPV · OPV · IPV | POLIO D1 · grupo_edad=1_A_5, presentacion=IPV | 26 | 74 · 0 · 74 | E1: ene, jul · E3: ene, jul | La fila 13 solo dice «IPV», sin número de dosis; en otros meses la misma columna dice «IPV 1a.». Confirmar que es la 1.ª dosis. |
| De 1 a < 6 años · SPR (2 a < 6 años) · SPR (2 a < 6 años) · SPR (2 a < 6 años) | SPR D1 · grupo_edad=1_A_5 | 716 | 2 032 · 2 154 · 2 084 | E1: ene–oct · E2: ene–oct · E3: ene–oct | SPR de 2 a < 6 años (esquema atrasado): confirmar si es la 1.ª dosis o el refuerzo, y si va en 1_A_5. |
| VPH · VPH · VPH · niñas | VPH D1 · sexo=F | 891 | 14 007 · 14 096 · 14 123 | E1: ene–oct · E2: ene–oct · E3: ene–oct | El 5C no dice la dosis de VPH. Se propone la 1.ª: confirmar. |
| VPH · VPH · VPH · niños | VPH D1 · sexo=M | 877 | 9 593 · 9 644 · 9 616 | E1: ene–oct · E2: ene–oct · E3: ene–oct | El 5C no dice la dosis de VPH. Se propone la 1.ª: confirmar. |
| TDAP · TDAP · TDAP · TDAP | TDAP D1 | 900 | 13 489 · 13 920 · 13 826 | E1: ene–oct · E2: ene–oct · E3: ene–oct | El 5C no dice a quién ni qué dosis (¿embarazadas?). Confirmar la dosis y si lleva estado_embarazo. |
| SPR Ref. · SPR Ref. · 1 año · 1a | SPR D1 · grupo_edad=1_A_MENOR_2 | 897 | 15 774 · 15 909 · 15 912 | E1: ene–oct · E2: ene–oct · E3: ene–oct | Choca con «1 a < 2 años | SPR» (misma vacuna, dosis y grupo). Confirmar qué cuenta cada columna antes de unir. |
| SPR Ref. · SPR Ref. · 2 a 6 · 2a | SPR D2 · grupo_edad=1_A_5 | 239 | 518 · 538 · 538 | E1: ene–oct · E2: ene–oct · E3: ene–oct | SPR refuerzo de 2 a 6 años: confirmar que es la 2.ª dosis en 1_A_5. |
| TDAP de 10 años · TDAP de 10 años · M · 1a | TDAP D1 · grupo_edad=10_14, sexo=M | 874 | 8 287 · 8 263 · 8 305 | E1: ene–oct · E2: ene–oct · E3: ene–oct | TDAP de 10 años: confirmar la dosis y el grupo 10_14. |
| TDAP de 10 años · TDAP de 10 años · F · 1a | TDAP D1 · grupo_edad=10_14, sexo=F | 879 | 8 476 · 8 477 · 8 483 | E1: ene–oct · E2: ene–oct · E3: ene–oct | TDAP de 10 años: confirmar la dosis y el grupo 10_14. |
| Otras vacunas Adultos · Influenza Adulto · Influenza Adulto · Influenza Adulto | INFLU_EST D1 | 115 | 3 166 · 3 338 · 3 261 | E1: ene–mar · E2: ene–mar · E3: ene–mar | Influenza de adulto: confirmar que es INFLU_EST, dosis 1. |
| Otras vacunas Adultos · Influenza Pediatrica · — · R1 | INFLU_PED R1 · grupo_edad=1_A_MENOR_2 | 14 | 61 · 47 · 61 | E1: ene · E2: ene · E3: ene | El encabezado no dice el grupo de edad. Va después de «1 a 2 · 2a.», y en octubre la misma columna dice «1 a 2 · Ref.»: se propone el refuerzo de 1 a 2 años. |
| Otras vacunas Adultos · SR · SR · SR | SR D1 | 310 | 4 042 · 4 340 · 4 302 | E1: ene–may · E2: ene–jun · E3: ene–jun | SR sin grupo ni dosis: confirmar. |
| Otras vacunas Adultos · Dosis de campaña · Dosis de campaña · 13 Valente | NEUMO13 D1 | 95 | 324 · 367 · 336 | E1: ene, abr–may, sep–oct · E2: ene, abr–may, sep–oct · E3: ene, abr–may, sep–oct | Campaña de neumococo 13 valente: confirmar la dosis. |
| Otras vacunas Adultos · Dosis de campaña · Dosis de campaña · 23 Valente | NEUMO23 D1 | 311 | 990 · 1 083 · 1 043 | E1: ene, abr–may, sep–oct · E2: ene, abr–may, sep–oct · E3: ene, abr–may, sep–oct | Campaña de neumococo 23 valente: confirmar la dosis. |
| Otras vacunas Adultos · Influenza Pediatrica · — · REF. | INFLU_PED R1 · grupo_edad=1_A_MENOR_2 | 4 | 19 · 0 · 19 | E1: feb · E3: feb | El encabezado no dice el grupo de edad. Va después de «1 a 2 · 2a.», y en octubre la misma columna dice «1 a 2 · Ref.»: se propone el refuerzo de 1 a 2 años. |
| Otras vacunas Adultos · Neumococo · Neumococo · 13 Valente | NEUMO13 D1 | 63 | 163 · 226 · 223 | E1: feb–mar, jul · E2: feb–mar, jun–jul · E3: feb–mar, jun–jul | Campaña de neumococo 13 valente: confirmar la dosis. |
| Otras vacunas Adultos · Neumococo · Neumococo · 23 Valente | NEUMO23 D1 | 225 | 594 · 950 · 925 | E1: feb–mar, jul · E2: feb–mar, jun–jul · E3: feb–mar, jun–jul | Campaña de neumococo 23 valente: confirmar la dosis. |
| < 1 año · Pentavalente · Pentavalente · 1a. | HEXA D1 · grupo_edad=MENOR_1 | 630 | 11 281 · 11 491 · 11 403 | E1: mar, may–oct · E2: mar, may–oct · E3: mar, may–oct | Es la columna principal de Hexavalente < 1 año: en el Excel 1 dice «Pentavalente» en marzo y de mayo a diciembre, y «HEXAVALENTE» en el mismo lugar en enero, febrero y abril (unas 1 500 a 1 700 dosis por mes y dosis). La v0.7 dice que Hexavalente reemplazó a Pentavalente en el 5C. Confirmar que son dosis de Hexavalente. |
| < 1 año · Pentavalente · Pentavalente · 2a. | HEXA D2 · grupo_edad=MENOR_1 | 630 | 11 339 · 11 587 · 11 474 | E1: mar, may–oct · E2: mar, may–oct · E3: mar, may–oct | Es la columna principal de Hexavalente < 1 año: en el Excel 1 dice «Pentavalente» en marzo y de mayo a diciembre, y «HEXAVALENTE» en el mismo lugar en enero, febrero y abril (unas 1 500 a 1 700 dosis por mes y dosis). La v0.7 dice que Hexavalente reemplazó a Pentavalente en el 5C. Confirmar que son dosis de Hexavalente. |
| < 1 año · Pentavalente · Pentavalente · 3a. | HEXA D3 · grupo_edad=MENOR_1 | 630 | 11 378 · 11 611 · 11 529 | E1: mar, may–oct · E2: mar, may–oct · E3: mar, may–oct | Es la columna principal de Hexavalente < 1 año: en el Excel 1 dice «Pentavalente» en marzo y de mayo a diciembre, y «HEXAVALENTE» en el mismo lugar en enero, febrero y abril (unas 1 500 a 1 700 dosis por mes y dosis). La v0.7 dice que Hexavalente reemplazó a Pentavalente en el 5C. Confirmar que son dosis de Hexavalente. |
| De 1 a < 6 años · Pentavalente · Pentavalente · 1a. | HEXA D1 · grupo_edad=1_A_5 | 56 | 77 · 82 · 0 | E1: may–jun · E2: may–jun | En el Excel 1 dice «Pentavalente» en mayo, junio, noviembre y diciembre, y «HEXAVALENTE» en el mismo lugar en los otros meses. Confirmar que son dosis de Hexavalente. |
| De 1 a < 6 años · Pentavalente · Pentavalente · 2a. | HEXA D2 · grupo_edad=1_A_5 | 86 | 181 · 188 · 0 | E1: may–jun · E2: may–jun | En el Excel 1 dice «Pentavalente» en mayo, junio, noviembre y diciembre, y «HEXAVALENTE» en el mismo lugar en los otros meses. Confirmar que son dosis de Hexavalente. |
| De 1 a < 6 años · Pentavalente · Pentavalente · 3a. | HEXA D3 · grupo_edad=1_A_5 | 97 | 241 · 251 · 0 | E1: may–jun · E2: may–jun | En el Excel 1 dice «Pentavalente» en mayo, junio, noviembre y diciembre, y «HEXAVALENTE» en el mismo lugar en los otros meses. Confirmar que son dosis de Hexavalente. |
| Otras vacunas Adultos · SR · — · — | SR D1 | 1 | 4 · 0 · 0 | E1: jun | Variante de «Otras vacunas Adultos · SR · SR · SR» (junio del Excel 1, columna BU, que perdió parte del encabezado). Misma pregunta que esa columna. |
| Otras vacunas Adultos · Neumococo · — · 13 Valente | NEUMO13 D1 | 5 | 43 · 0 · 0 | E1: jun | Variante de «Otras vacunas Adultos · Neumococo · Neumococo · 13 Valente» (junio del Excel 1, columna BV, que perdió parte del encabezado). Misma pregunta que esa columna. |
| Otras vacunas Adultos · — · — · 23 Valente | NEUMO23 D1 | 23 | 238 · 0 · 0 | E1: jun | Variante de «Otras vacunas Adultos · Neumococo · Neumococo · 23 Valente» (junio del Excel 1, columna BW, que perdió parte del encabezado). Misma pregunta que esa columna. |
| Otras vacunas Adultos · Dosis de campaña(neumococo) · Dosis de campaña(neumococo) · 13 Valente | NEUMO13 D1 | 42 | 236 · 239 · 238 | E1: ago · E2: ago · E3: ago | Campaña de neumococo 13 valente: confirmar la dosis. |
| Otras vacunas Adultos · Dosis de campaña(neumococo) · Dosis de campaña(neumococo) · 23 Valente | NEUMO23 D1 | 68 | 220 · 235 · 235 | E1: ago · E2: ago · E3: ago | Campaña de neumococo 23 valente: confirmar la dosis. |
| VPH · VPH · VPH · 1a | VPH D1 | 0 | 0 · 0 · 0 | — | Columna sin datos en 2026 y sin sexo: confirmar. |
| VPH · VPH · VPH · 2a | VPH D2 | 0 | 0 · 0 · 0 | — | Columna sin datos en 2026 y sin sexo: confirmar. |
| Otras vacunas Adultos · Influenza Pediatrica · — · REF | INFLU_PED R1 · grupo_edad=1_A_MENOR_2 | 2 | 0 · 19 · 0 | E2: feb | El encabezado no dice el grupo de edad. Va después de «1 a 2 · 2a.», y en octubre la misma columna dice «1 a 2 · Ref.»: se propone el refuerzo de 1 a 2 años. |

Para confirmar una: quitar su `por_confirmar` en el JSON (o cambiar la vacuna, la dosis o las dimensiones).

**Choque que hay que resolver antes de unir:** «1 a < 2 años · SPR · SPR · SPR» y «SPR Ref. · SPR Ref. · 1 año · 1a» dan la misma vacuna, dosis y grupo (SPR D1 · 1_A_MENOR_2) en todas las hojas (pregunta 2).

## 2. Altas o decisiones pendientes

Estas columnas tienen datos y no tienen vacuna, dosis o valor de dimensión en el catálogo. Las altas se hacen desde las pantallas de Vacunas (SPEC 15) y Dimensiones (SPEC 18), después de validarlas con la DDRISS; luego se agregan a la correspondencia.

En total son **75 246 · 77 372 · 77 765 dosis** (Excel 1 · 2 · 3) que hoy no entrarían. Las más grandes son las campañas de SPR y SR por edad y el Td de otros grupos de edad.

### Td de otros grupos de edad

Td de otros grupos de edad: falta un valor de `grupo_edad` (pregunta 5). Total: 15 168 · 16 015 · 16 064 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| Otros grupos de edad · Td · Td · 1a. | 900 | 10 716 · 11 422 · 11 488 | E1: ene–oct · E2: ene–oct · E3: ene–oct | BK, BN, BM |
| Otros grupos de edad · Td · Td · 2a. | 863 | 3 226 · 3 315 · 3 313 | E1: ene–oct · E2: ene–oct · E3: ene–oct | BL, BO, BN |
| Otros grupos de edad · Td · Td · 3a. | 721 | 1 017 · 1 056 · 1 045 | E1: ene–oct · E2: ene–oct · E3: ene–oct | BM, BP, BO |
| Otros grupos de edad · Td · Td · R1 | 297 | 172 · 180 · 178 | E1: ene–oct · E2: ene–oct · E3: ene–oct | BN, BQ, BP |
| Otros grupos de edad · Td · Td · R2 | 87 | 37 · 42 · 40 | E1: ene–oct · E2: ene–oct · E3: ene–oct | BO, BR, BQ |

### Influenza pediátrica de 2 a 3 años

Influenza pediátrica de 2 a 3 años: falta el valor de `grupo_edad` (`2_4` es de 2 a 4). Las columnas «R1» y «REF» sin grupo van después de «2 a 3 · 2a.» y en octubre dicen «2 a 3 · Ref.»: serían su refuerzo (decisión B). Total: 1 556 · 1 577 · 1 568 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| Otras vacunas Adultos · Influenza Pediatrica · 2 a 3 · 1a. | 104 | 1 051 · 1 094 · 1 058 | E1: ene–mar · E2: ene–mar · E3: ene–mar | BT, BW, BU, BS |
| Otras vacunas Adultos · Influenza Pediatrica · 2 a 3 · 2a. | 87 | 419 · 420 · 424 | E1: ene–mar · E2: ene–mar · E3: ene–mar | BU, BX, BV, BT |
| Otras vacunas Adultos · — · — · R1 | 8 | 48 · 25 · 48 | E1: ene · E2: ene · E3: ene | BV |
| Otras vacunas Adultos · REF · — · — | 4 | 38 · 0 · 38 | E1: feb · E3: feb | BY |
| Otras vacunas Adultos · — · — · REF. | 2 | 0 · 38 · 0 | E2: feb | BY |

### Campaña de SPR y SR por edad

Campaña de SPR o SR por edad (pregunta 1, decisiones A y B). Total: 57 513 · 58 762 · 59 113 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| — · — · — · SPR DOSIS CERO (6 A 11 meses) | 357 | 7 370 · 7 463 · 7 421 | E1: mar–oct · E2: mar–oct · E3: mar–oct | CA, BY |
| — · — · — · SPR (2 A 10 años) | 111 | 383 · 348 · 385 | E1: mar–jul, sep · E2: mar–jul, sep · E3: mar–jul, sep | CB, BZ |
| — · — · — · SPR (11 A 15 años) | 117 | 1 572 · 1 580 · 1 572 | E1: mar–ago · E2: mar–ago · E3: mar–ago | CC, CA |
| — · — · — · SPR (16 A 49 años) | 235 | 15 976 · 16 146 · 16 146 | E1: mar–oct · E2: mar–oct · E3: mar–oct | CD, CB |
| — · — · — · SPR (GRUPOS PRIORIZADOS) | 197 | 8 357 · 8 758 · 9 093 | E1: mar–ago, oct · E2: mar–ago, oct · E3: mar–ago, oct | CE, CC |
| — · — · — · SR DOSIS CERO (6 A 11 meses) | 421 | 4 375 · 4 390 · 4 404 | E1: abr–oct · E2: abr–oct · E3: abr–oct | CF, CD |
| — · — · — · SR (2 A 10 años) | 2 | 1 · 1 · 0 | E1: may · E2: may | CG, CE |
| — · — · — · SR (11 A 15 años) | 139 | 851 · 2 036 · 728 | E1: mar–oct · E2: mar–oct · E3: mar–oct | CH, CF |
| — · — · — · SR (16 A 49 años) | 346 | 13 408 · 12 939 · 13 955 | E1: mar–oct · E2: mar–oct · E3: mar–oct | CI, CG |
| — · — · — · SR (GRUPOS PRIORIZADOS) | 292 | 5 154 · 5 015 · 5 343 | E1: mar–oct · E2: mar–oct · E3: mar–oct | CJ, CH |
| — · — · — · SPR 7<16 | 4 | 11 · 0 · 11 | E1: may · E3: may | CJ |
| — · — · — · SR (2 A 7 años) | 41 | 55 · 86 · 55 | E1: jun–sep · E2: jun–sep · E3: jun–sep | CE, CG |

### Polio de 7 a 16 años

Polio de 7 a 16 años: faltan los valores de `grupo_edad` (decisión B). Total: 151 · 151 · 153 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| De 1 a < 6 años · OPV · OPV · OPV 1a (7>16 años) | 11 | 7 · 7 · 9 | E1: abr · E2: abr · E3: abr, ago | AM |
| — · — · — · OPV 7<11 | 34 | 32 · 57 · 32 | E1: jun–oct · E2: jun–oct · E3: jun–oct | CJ, CL |
| — · — · — · IPV 11 A<16 | 9 | 25 · 31 · 25 | E1: jun · E2: jun–jul · E3: jun | CK |
| — · — · — · IPV 7 A<16 | 62 | 87 · 56 · 87 | E1: jul–oct · E2: ago–oct · E3: jul–oct | CK, CM |

### Menores de 10 años

Menores de 10 años: falta el valor de `grupo_edad` (decisión B). Total: 140 · 128 · 141 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| — · — · — · TDAP < 10 años | 63 | 118 · 92 · 119 | E1: may–jun, ago–oct · E2: may–jun, sep–oct · E3: may–jun, ago–oct | CI, CK |
| — · — · — · TD < 10 años | 28 | 22 · 36 · 22 | E1: jul · E2: jul–ago · E3: jul | CI |

### Esquema atrasado

Esquema atrasado (decisión A). Total: 35 · 35 · 43 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| — · — · — · HEXA R1 Esquema atrasado | 36 | 18 · 18 · 24 | E1: jun–sep · E2: jun–sep · E3: jun–sep | CL, CN |
| — · — · — · HEPATITIS B esquema atrasado | 24 | 12 · 12 · 12 | E1: jun–ago, oct · E2: jun–ago, oct · E3: jun–ago, oct | CM, CO |
| — · — · — · TD Esquema atrasado | 16 | 5 · 5 · 7 | E1: jul–ago, oct · E2: jul–ago, oct · E3: jul–ago, oct | CN, CP |

### Bloque aparte de Hexavalente y esquema acelerado

Bloque aparte de Hexavalente y esquema acelerado (pregunta 6). Total: 670 · 691 · 670 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| Hexavalente · Hexavalente · PRIMERA DOSIS · — | 2 | 19 · 0 · 19 | E1: ene · E3: ene | BZ |
| Hexavalente · Hexavalente · OPV · — | 4 | 110 · 0 · 110 | E1: ene · E3: ene | CA |
| Hexavalente · Hexavalente · HEXAVALENTE · — | 6 | 365 · 0 · 365 | E1: ene · E3: ene | CB |
| Hexavalente · Hexavalente · R1 · 8 | 8 | 81 · 0 · 81 | E1: ene · E3: ene | CC |
| — · Hexavalente · Hexavalente · PRIMERA DOSIS | 1 | 0 · 22 · 0 | E2: ene | CR, BX, BZ |
| — · Hexavalente · Hexavalente · SEGUNDA DOSIS | 3 | 0 · 123 · 0 | E2: ene | CS, BY, CA |
| — · Hexavalente · Hexavalente · TERCERA DOSIS | 2 | 0 · 367 · 0 | E2: ene | CT, BZ, CB |
| — · Hexavalente · Hexavalente · R1 | 22 | 90 · 174 · 90 | E1: oct · E2: ene, oct · E3: oct | CU, CA, CC |
| — · Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · PRIMERA DOSIS | 3 | 2 · 2 · 2 | E1: oct · E2: oct · E3: oct | CV, CB |
| — · — · — · R1 | 6 | 3 · 0 · 3 | E1: oct · E3: oct | CY |
| — · Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · R1 | 3 | 0 · 3 · 0 | E2: oct | CY |

### Columna suelta

Columna suelta de un solo mes (decisión D). Total: 13 · 13 · 13 dosis.

| Encabezado del 5C | Celdas | Dosis (E1 · E2 · E3) | Meses | Columnas |
|---|---|---|---|---|
| — · — · — · HEXAVAÑENTE 18 MESES | 3 | 13 · 13 · 13 | E1: sep · E2: sep · E3: sep | CO, CQ |

## 3. Preguntas y decisiones, con las cifras nuevas

Las cifras son Excel 1 · Excel 2 · Excel 3, de enero a octubre.

Con la DDRISS:

1. **¿Las dosis de campaña cuentan para la cobertura regular?** Son SPR y SR por edad, dosis cero y grupos priorizados: 57 513 · 58 762 · 59 113. Propuesta: no cuentan, se cargan separadas.
2. **¿Qué cuenta cada columna de SPR?** Son «1 a < 2 años · SPR», «SPR Ref. 1 año», «SPR Ref. 2 a 6» y «SPR (2 a < 6 años)»: 34 552 · 35 174 · 34 941. Las dos primeras quedarían como la misma vacuna, dosis y grupo. Propuesta: SPR de 1 a < 2 es la 1.ª dosis y SPR Ref. 2 a 6 la 2.ª; la DDRISS aclara «SPR Ref. 1 año».
3. **Si el 5C no dice la dosis, ¿es la 1.ª?** Aplica a VPH niñas y niños, TDAP, SR, Influenza adulto y neumococo de campaña: 47 109 · 48 438 · 48 128. Propuesta: sí, como regla única.
4. **¿A quién es la columna «TDAP» suelta, y el TDAP de 10 años va en el grupo 10 a 14?** Son 30 252 · 30 660 · 30 614. Propuesta: la suelta es de embarazadas; la de 10 años va en `10_14`, separada por sexo.
5. **¿Qué edades cubre «Td · Otros grupos de edad»?** Son 15 168 · 16 015 · 16 064. Propuesta: un solo grupo «Otros grupos de edad».
6. **(Nueva) ¿Qué cuenta el bloque aparte «Hexavalente» (1.ª, 2.ª, 3.ª y R1) y el «Hexavalente/ Esquema acelerado»?**
   - El primero aparece en enero, después de Neumococo de campaña, y en octubre al final de la hoja, además de la columna principal de Hexavalente < 1 año.
   - El esquema acelerado solo aparece en octubre.
   - Son 670 · 691 · 670 dosis.

   Propuesta: el bloque aparte es Hexavalente de niños que pasan de Pentavalente a Hexavalente (¿qué grupo de edad?), y el acelerado se distingue como el esquema atrasado (decisión A). La DDRISS confirma.

Del equipo:

- **A. Campaña, esquema atrasado y esquema acelerado.** Propuesta: una dimensión nueva `estrategia` (REGULAR, CAMPANIA, ESQUEMA_ATRASADO y, si la pregunta 6 lo confirma, ESQUEMA_ACELERADO) que solo llevan esas columnas. El spec de lecturas excluye de la cobertura lo que no es REGULAR. No se recomiendan vacunas aparte, porque parten los informes. El esquema atrasado suma 35 · 35 · 43.
- **B. Grupos de edad nuevos en `grupo_edad`:** 6 a 11 meses, 2 a 3, 2 a 7, 2 a 10, 7 a 11, 7 a 16, 11 a 15, 16 a 49, menores de 10, otros grupos y grupos priorizados. Agregar un valor al catálogo no lo agrega a ningún esquema.
- **C. «Pentavalente» pasa a Hexavalente** (34 497 · 35 210 · 34 406), porque es la misma columna del 5C.
- **D. Columnas sueltas.**
  - La columna que solo dice «IPV» se toma como 1.ª dosis (74 · 0 · 74).
  - «HEXAVAÑENTE 18 MESES» se deja fuera, con el motivo anotado en el informe (13 · 13 · 13).
  - «SR 2DA.» ya no tiene datos.

## 4. Sin datos en 2026

No hacen falta en la correspondencia. Si otro año las trae con datos, se revisan.

- Otras vacunas Adultos · Influenza Adulto · — · — (BP)
- Otras vacunas Adultos · — · — · 2a. (BR, BT)
- Otras vacunas Adultos · — · 2 a 3 · 1a. (BS)
- Otras vacunas Adultos · Influenza Pediatrica · 1 a 2 · Ref. (BS)
- Otras vacunas Adultos · — · 2 a 3 · Ref. (BV)
- — · Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · SEGUNDA DOSIS (CW, CC)
- — · Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · TERCERA DOSIS (CX, CD)
- — · — · — · POLI 4 MESES (CF)
- Otras vacunas Adultos · Influenza Pediatrica · Influenza Pediatrica · 1a. (BQ, BT)
- Otras vacunas Adultos · Influenza Pediatrica · Influenza Pediatrica · 2a. (BR, BU)
- Otras vacunas Adultos · Influenza Pediatrica · Influenza Pediatrica · R1 (BS, BV)
- Hexavalente · Hexavalente · SEGUNDA DOSIS · — (CA)
- Hexavalente · Hexavalente · TERCERA DOSIS · — (CB)
- Hexavalente · Hexavalente · R1 · — (CC)
- Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · PRIMERA DOSIS · — (CD)
- Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · SEGUNDA DOSIS · — (CE)
- Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · TERCERA DOSIS · — (CF)
- Hexavalente/ Esquema acelerado · Hexavalente/ Esquema acelerado · R1 · — (CG)
- — · — · VARICELA · — (CH)
- — · — · POLI 4 MESES · — (CI)
- — · — · SR 2DA. · — (CJ)

## 5. Variaciones del mismo encabezado

La misma columna cambia de texto de un mes a otro, o entre los tres Excel, y por eso la correspondencia tiene varias entradas para una sola dosis:

- **Hexavalente < 1 año:** «HEXAVALENTE» (enero, febrero y abril) y «Pentavalente» (marzo, mayo a diciembre).
- **Hexavalente de 1 a < 6 años:** «HEXAVALENTE», «HEAVALENTE», «hexavalente» y «Pentavalente».
- **Polio:** «IPV 1a.», «IPV. 1a», «1a IPV» y solo «IPV» en De 1 a < 6 años.
- **Neumococo de campaña:** «Dosis de campaña», «Neumococo» y «Dosis de campaña(neumococo)».
- **Refuerzo de Influenza pediátrica:** «R1» (enero), «REF.» o «REF» (febrero, distinto en el Excel 1 y el 2) y «Ref.» (octubre).
- **Junio del Excel 1:** perdió la fila 12 en «Otras vacunas Adultos» (SR, Neumococo 13 y 23 valente).
