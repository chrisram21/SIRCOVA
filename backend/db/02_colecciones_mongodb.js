// =============================================================================
//  Plataforma web de producción de vacunación — DDRISS San Marcos (MSPAS)
//  Diseño preliminar de colecciones MongoDB (MongoDB 7.x, ejecutar con mongosh)
//  Versión: 0.8 (propuesta para revisión)   Fecha: 2026-10-29
//  Cambios v0.8 (MySQL sigue en v0.10, SPEC 31): esquemas_captura agrega
//  "incluir_por_defecto" (bool, opcional). Marcada, la vacuna entra en cada
//  reporte nuevo del mes que cubre la versión; sin marcar, el establecimiento
//  la agrega al reporte si la aplica. Si falta (documentos anteriores a la
//  v0.8), el backend la toma como true, así que no hay migración ni se tocan
//  versiones publicadas. Es parte de la versión: para cambiarla se publica
//  una versión nueva.
//  Cambios v0.7 (MySQL sigue en v0.9): esquemas_captura agrega "territorio"
//  y "basado_en". Una DDRISS puede publicar su propio formulario a partir del
//  nacional: se copia en un documento nuevo con territorio DDRISS y basado_en
//  apunta a la versión nacional de la que salió; la nacional no se modifica.
//  Las dimensiones de un esquema solo pueden venir de catalogo_dimensiones
//  (valores activos); lo valida el backend al guardar o publicar.
//  Cambios v0.6 (BD v0.8): IPV y OPV se fusionan en la vacuna POLIO (id 6);
//  nueva dimensión "presentacion" (IPV u OPV) para registrar cómo se aplicó
//  cada dosis. Es información adicional: la cobertura y la deserción cuentan
//  las dosis de Polio sin importar la presentación.
//  Cambios v0.5 (BD v0.7, Excel del 5C y Registro Único de Vacunación):
//  el grupo de edad 1_A_4 pasa a 1_A_5 ("De 1 a < 6 años", 12 a 72 meses);
//  Hexavalente reemplaza a Pentavalente en los esquemas, reglas e indicadores
//  de ejemplo (PENTA -> HEXA, mismo id 2); el sexo sale de Hexavalente y BCG
//  porque en el 5C solo se captura en VPH y Tdap de 10 años (nuevo esquema
//  de ejemplo de VPH por sexo). Todo sigue siendo EJEMPLO sujeto a cambios.
//  Cambios v0.4 (bloque C de la v0.6 de la BD, información de campo):
//  esquemas_captura agrega secciones[] = encabezados de grupo de edad del 5C
//  ("< 1 año", "De 1 a < 6 años"...); cada sección indica su grupo_edad y
//  qué dosis aparecen en ella, así la misma dosis puede salir en dos
//  secciones. Los valores de grupo_edad usan los mismos códigos que
//  clasificacion_poblacion en MySQL (1_ANIO pasa a 1_A_MENOR_2 y 15_49 a
//  MEF_15_49; nuevos 4_ANIOS y 1_A_4, hoy 1_A_5). Nuevo esquema de ejemplo de OPV.
//  Vacunas, dosis y secciones de las semillas son EJEMPLOS sujetos a cambios.
//  Bloque D de la v0.6: nuevo tipo_calculo AVANCE_META_MES (dosis acumuladas
//  ÷ meta del mes, donde meta del mes = población ÷ 12 × número de mes = 100 %),
//  indicador por defecto del mapa. Semáforo 80/90 PROVISIONAL
//  (umbrales_provisionales: true) hasta que Epidemiología confirme los rangos.
//  Cambios v0.3 (modelo preparado para varias DDRISS, igual que MySQL v0.5):
//  reglas_validacion y configuracion_indicadores agregan "territorio"
//  (NACIONAL o una DDRISS). Una versión vigente de una DDRISS prevalece sobre
//  la nacional del mismo código. Las semillas son todas NACIONAL; el proyecto
//  solo opera la DDRISS San Marcos. En v0.3 catalogo_dimensiones y
//  esquemas_captura no cambiaron porque el formulario 5C se tomó como
//  nacional; desde v0.7 esquemas_captura también lleva territorio.
//  Cambios v0.2: nueva colección catalogo_dimensiones; cada esquema de captura
//  declara sus propias dimensiones de desagregación (sexo, grupo de edad,
//  embarazo u otras nuevas) en lugar de usar sexo y grupo de edad fijos.
//
//  Alcance de este motor (sección 5.2 del documento de contexto):
//    1. catalogo_dimensiones      -> dimensiones de desagregación y sus valores
//    2. esquemas_captura          -> esquemas de captura por vacuna, versionados,
//                                    con las dimensiones que usa cada vacuna
//    3. reglas_validacion         -> reglas de validación configurables
//    4. configuracion_indicadores -> numerador, denominador, meta, periodicidad,
//                                    regla de atribución de cada indicador
//
//  Principios:
//    - MongoDB guarda CONFIGURACIÓN, nunca producción ni datos de pacientes.
//    - Las reglas e indicadores son DECLARATIVOS (tipo + parámetros); el backend
//      Node/Express los interpreta. No se almacena código ejecutable.
//    - Cada cambio crea un documento NUEVO con version+1; un documento con
//      estado VIGENTE o HISTORICO no se modifica (inmutabilidad de versiones).
//    - La unión con MySQL se hace por llaves estables: vacuna.codigo, dosis.codigo
//      y clasificacion_poblacion.codigo; en sentido inverso MySQL guarda el
//      ObjectId y el número de versión usados, y detalle_dimension guarda los
//      códigos de dimensión y valor definidos en catalogo_dimensiones.
//
//  Uso:  mongosh "mongodb://localhost:27017" 02_colecciones_mongodb.js
// =============================================================================

const db_ = db.getSiblingDB("vacunacion_config");
db_.dropDatabase();

// Subesquema reutilizable: vigencia de una versión
const vigencia = {
  bsonType: "object",
  required: ["desde"],
  properties: {
    desde: { bsonType: "date" },
    hasta: { bsonType: ["date", "null"], description: "null = vigente sin fecha de fin" }
  }
};

// Subesquema reutilizable: metadatos de auditoría (usuario_id es el id de MySQL)
const auditoria = {
  bsonType: "object",
  required: ["creado_por", "creado_en"],
  properties: {
    creado_por:    { bsonType: "int" },
    creado_en:     { bsonType: "date" },
    publicado_por: { bsonType: ["int", "null"] },
    publicado_en:  { bsonType: ["date", "null"] },
    motivo_cambio: { bsonType: ["string", "null"] }
  }
};

const estadoVersion = { enum: ["BORRADOR", "VIGENTE", "HISTORICO"] };

// Subesquema reutilizable: territorio al que aplica una regla, un indicador o
// un esquema de captura.
// NACIONAL aplica a todas las DDRISS; DDRISS aplica solo a la indicada
// (ddriss_codigo = ddriss.codigo de MySQL, p. ej. "DDRISS_SM").
// Resolución en el backend: para una DDRISS se usa la versión VIGENTE con su
// ddriss_codigo si existe; si no, la VIGENTE NACIONAL del mismo código.
const territorio = {
  bsonType: "object",
  required: ["nivel", "ddriss_codigo"],
  properties: {
    nivel:         { enum: ["NACIONAL", "DDRISS"] },
    ddriss_codigo: { bsonType: ["string", "null"], description: "null cuando nivel = NACIONAL" }
  }
};

// -----------------------------------------------------------------------------
// 1. catalogo_dimensiones
//    Catálogo de dimensiones de desagregación reutilizables entre vacunas.
//    Agregar una dimensión nueva (p. ej. "pueblo" o "estado_embarazo") es
//    insertar un documento; agregar un valor es añadirlo al arreglo "valores".
//    Los valores no se borran ni se renombran: se desactivan (activo: false),
//    para que los códigos guardados en MySQL (detalle_dimension) sigan siendo
//    válidos. Cada cambio se registra en la bitácora de MySQL.
// -----------------------------------------------------------------------------
db_.createCollection("catalogo_dimensiones", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo", "nombre", "tipo", "valores", "activo", "auditoria"],
      properties: {
        codigo: { bsonType: "string", pattern: "^[a-z][a-z0-9_]*$", description: "Llave usada en detalle_dimension.dimension_codigo" },
        nombre: { bsonType: "string" },
        descripcion: { bsonType: "string" },
        tipo: { enum: ["CATEGORICA", "RANGO_EDAD"], description: "RANGO_EDAD exige edad_min_meses/edad_max_meses en cada valor" },
        valores: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["codigo", "etiqueta", "activo"],
            properties: {
              codigo:         { bsonType: "string", pattern: "^[A-Z0-9_]+$" },
              etiqueta:       { bsonType: "string" },
              orden:          { bsonType: "int" },
              edad_min_meses: { bsonType: ["int", "null"] },
              edad_max_meses: { bsonType: ["int", "null"] },
              activo:         { bsonType: "bool" }
            }
          }
        },
        activo: { bsonType: "bool" },
        auditoria: auditoria
      }
    }
  }
});
db_.catalogo_dimensiones.createIndex({ codigo: 1 }, { unique: true, name: "uq_dimension_codigo" });

// -----------------------------------------------------------------------------
// 2. esquemas_captura
//    Define, para una vacuna y una versión, qué se captura: sus dosis, la
//    procedencia y LAS DIMENSIONES DE DESAGREGACIÓN QUE USA ESA VACUNA (con el
//    subconjunto de valores permitido), además de campos adicionales y reglas.
//    Las filas del formulario son el producto dosis x valores de cada
//    dimensión; una dosis puede restringir o quitar dimensiones. El formulario
//    de React se genera a partir de este documento.
//    v0.7: el esquema NACIONAL es la base; una DDRISS que lo edita crea una
//    copia con su territorio (basado_en = versión nacional de la que parte).
//    Cada dimensión y valor de "desagregacion" debe existir activo en
//    catalogo_dimensiones; $jsonSchema no puede revisarlo, lo valida el backend.
// -----------------------------------------------------------------------------
db_.createCollection("esquemas_captura", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["vacuna", "version", "territorio", "estado", "vigencia", "dimensiones", "reglas", "auditoria"],
      properties: {
        vacuna: {
          bsonType: "object",
          required: ["id", "codigo"],
          properties: {
            id:     { bsonType: "int", description: "vacuna.id en MySQL" },
            codigo: { bsonType: "string", description: "vacuna.codigo en MySQL" },
            nombre: { bsonType: "string" }
          }
        },
        version:    { bsonType: "int", minimum: 1 },
        territorio: territorio,
        estado:     estadoVersion,
        vigencia:   vigencia,
        version_anterior_id: { bsonType: ["objectId", "null"], description: "Versión anterior del mismo territorio" },
        basado_en: {
          bsonType: ["object", "null"],
          description: "Versión NACIONAL de la que se copió este formulario de DDRISS; null en los nacionales",
          required: ["esquema_id", "version"],
          properties: {
            esquema_id: { bsonType: "objectId", description: "_id del esquema nacional usado como base" },
            version:    { bsonType: "int", description: "Copia del número de versión de la base" }
          }
        },
        dimensiones: {
          bsonType: "object",
          required: ["dosis", "procedencia", "desagregacion"],
          properties: {
            dosis: {
              bsonType: "array",
              minItems: 1,
              items: {
                bsonType: "object",
                required: ["codigo"],
                properties: {
                  codigo:   { bsonType: "string", description: "dosis.codigo en MySQL" },
                  etiqueta: { bsonType: "string" },
                  desagregacion: {
                    bsonType: "array",
                    description: "Opcional: reemplaza la desagregación general solo para esta dosis ([] = sin desagregar)"
                  }
                }
              }
            },
            procedencia: {
              bsonType: "object",
              required: ["modo"],
              properties: {
                modo: {
                  enum: ["MUNICIPIO_DETALLADO", "PROPIO_Y_OTROS"],
                  description: "MUNICIPIO_DETALLADO: se elige el municipio de procedencia; PROPIO_Y_OTROS: réplica del 5C (propio vs. otros)"
                },
                permite_no_especificado: { bsonType: "bool" }
              }
            },
            desagregacion: {
              bsonType: "array",
              description: "Dimensiones que usa esta vacuna; [] si solo se reporta el total por dosis",
              items: {
                bsonType: "object",
                required: ["dimension", "valores"],
                properties: {
                  dimension: { bsonType: "string", description: "catalogo_dimensiones.codigo" },
                  valores:   { bsonType: "array", minItems: 1, items: { bsonType: "string" }, description: "Subconjunto de valores del catálogo" },
                  etiqueta:  { bsonType: "string", description: "Texto a mostrar si difiere del catálogo" }
                }
              }
            }
          }
        },
        campos_adicionales: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["clave", "etiqueta", "tipo", "requerido"],
            properties: {
              clave:     { bsonType: "string", pattern: "^[a-z][a-z0-9_]*$" },
              etiqueta:  { bsonType: "string" },
              tipo:      { enum: ["entero", "decimal", "texto", "booleano", "lista"] },
              requerido: { bsonType: "bool" },
              minimo:    { bsonType: ["int", "double", "null"] },
              maximo:    { bsonType: ["int", "double", "null"] },
              opciones:  { bsonType: "array" },
              ayuda:     { bsonType: "string" }
            }
          }
        },
        reglas: {
          bsonType: "array",
          description: "Reglas de reglas_validacion que aplica esta versión",
          items: {
            bsonType: "object",
            required: ["codigo", "version"],
            properties: {
              codigo: { bsonType: "string" },
              version: { bsonType: "int" },
              severidad_override: { enum: ["ERROR", "ADVERTENCIA", null] }
            }
          }
        },
        secciones: {
          bsonType: "array",
          description: "Encabezados del 5C. Una celda existe solo si su dosis está en la sección de su grupo_edad",
          items: {
            bsonType: "object",
            required: ["codigo", "titulo", "orden", "dosis"],
            properties: {
              codigo:     { bsonType: "string" },
              titulo:     { bsonType: "string", description: "Texto del encabezado, p. ej. '< 1 año'" },
              orden:      { bsonType: "int" },
              grupo_edad: { bsonType: ["string", "null"], description: "Valor de grupo_edad que se guarda al capturar en la sección; null si la vacuna no desagrega por edad" },
              dosis:      { bsonType: "array", minItems: 1, items: { bsonType: "string" }, description: "dosis.codigo que se capturan en esta sección" }
            }
          }
        },
        presentacion: { bsonType: "object" },
        incluir_por_defecto: {
          bsonType: "bool",
          description: "v0.8: true, la vacuna entra en los reportes nuevos del mes que cubre esta versión. Si falta, el backend la toma como true"
        },
        auditoria: auditoria
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// (vacuna.codigo, version) sigue siendo único en todo el país, como en las
// reglas: así reporte_vacuna.esquema_version no es ambiguo. Si HEXA v2 es
// nacional, el primer formulario de San Marcos para HEXA será v3.
db_.esquemas_captura.createIndex({ "vacuna.codigo": 1, version: 1 }, { unique: true, name: "uq_vacuna_version" });
// Solo una versión VIGENTE por vacuna y territorio (una nacional y, si hace
// falta, una por DDRISS).
db_.esquemas_captura.createIndex(
  { "vacuna.codigo": 1, "territorio.nivel": 1, "territorio.ddriss_codigo": 1 },
  { unique: true, partialFilterExpression: { estado: "VIGENTE" }, name: "uq_esquema_vigente_territorio" }
);
db_.esquemas_captura.createIndex({ "vacuna.codigo": 1, "territorio.ddriss_codigo": 1, "vigencia.desde": -1 }, { name: "ix_vigencia" });

// -----------------------------------------------------------------------------
// 3. reglas_validacion
//    Catálogo de reglas declarativas. "tipo" selecciona el validador que el
//    backend ya implementa; "parametros" lo configura. "severidad" decide si
//    bloquea el envío (ERROR) o solo exige revisión (ADVERTENCIA).
// -----------------------------------------------------------------------------
db_.createCollection("reglas_validacion", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo", "version", "nombre", "tipo", "ambito", "severidad", "mensaje", "territorio", "estado", "vigencia", "auditoria"],
      properties: {
        codigo:      { bsonType: "string", pattern: "^[A-Z0-9_]+$" },
        version:     { bsonType: "int", minimum: 1 },
        nombre:      { bsonType: "string" },
        descripcion: { bsonType: "string" },
        tipo: {
          enum: [
            "CAMPOS_COMPLETOS",     // todas las combinaciones del esquema tienen valor
            "NO_NEGATIVO",          // cantidades >= 0
            "TOTAL_CUADRA",         // suma del detalle = total declarado
            "SIN_DUPLICADOS",       // un reporte por establecimiento y periodo
            "SECUENCIA_DOSIS",      // dosis posterior no supera a la anterior en X %
            "VARIACION_HISTORICA",  // variación frente al promedio de meses anteriores
            "RANGO",                // valor dentro de un mínimo y máximo
            "PROCEDENCIA_VALIDA",   // municipio de procedencia existe y está activo
            "DIMENSIONES_VALIDAS"   // dimensiones y valores del detalle coinciden con el esquema
          ]
        },
        ambito:     { enum: ["DETALLE", "VACUNA", "REPORTE"] },
        severidad:  { enum: ["ERROR", "ADVERTENCIA"] },
        aplica_a: {
          bsonType: "object",
          properties: {
            vacunas: { bsonType: "array", items: { bsonType: "string" }, description: "['*'] = todas" }
          }
        },
        parametros: { bsonType: "object" },
        mensaje:    { bsonType: "string", description: "Plantilla con marcadores {vacuna}, {dosis}, {valor}..." },
        territorio: territorio,
        estado:     estadoVersion,
        vigencia:   vigencia,
        auditoria:  auditoria
      }
    }
  }
});

// (codigo, version) sigue siendo único en todo el país: MySQL guarda
// regla_codigo + regla_version y con eso identifica la versión sin ambigüedad.
db_.reglas_validacion.createIndex({ codigo: 1, version: 1 }, { unique: true, name: "uq_regla_version" });
// Una sola versión VIGENTE por código y territorio (una nacional y, si hace
// falta, una por DDRISS).
db_.reglas_validacion.createIndex(
  { codigo: 1, "territorio.nivel": 1, "territorio.ddriss_codigo": 1 },
  { unique: true, partialFilterExpression: { estado: "VIGENTE" }, name: "uq_regla_vigente_territorio" }
);
db_.reglas_validacion.createIndex({ "aplica_a.vacunas": 1, estado: 1 }, { name: "ix_regla_vacuna" });

// -----------------------------------------------------------------------------
// 4. configuracion_indicadores
//    Dice CÓMO calcular cada indicador; el cálculo lo ejecuta el backend y
//    guarda el resultado en MySQL (resultado_indicador).
// -----------------------------------------------------------------------------
db_.createCollection("configuracion_indicadores", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo", "version", "nombre", "tipo_calculo", "aplica_a", "periodicidad", "territorio", "estado", "vigencia", "auditoria"],
      properties: {
        codigo:       { bsonType: "string", pattern: "^[A-Z0-9_]+$" },
        version:      { bsonType: "int", minimum: 1 },
        nombre:       { bsonType: "string" },
        descripcion:  { bsonType: "string" },
        tipo_calculo: { enum: ["COBERTURA", "BRECHA", "DESERCION", "PROYECCION", "AVANCE_META_MES"] },
        aplica_a: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["vacuna"],
            properties: {
              vacuna:                  { bsonType: "string" },
              dosis:                   { bsonType: ["string", "null"] },
              dosis_inicial:           { bsonType: ["string", "null"] },
              dosis_final:             { bsonType: ["string", "null"] },
              clasificacion_poblacion: { bsonType: ["string", "null"] },
              filtros_dimension: {
                bsonType: "object",
                description: "Filtro sobre dimensiones dinámicas: { grupo_edad: ['MENOR_1'] }"
              }
            }
          }
        },
        numerador: {
          bsonType: "object",
          properties: {
            fuente:      { enum: ["PRODUCCION", "INDICADOR"] },
            estados_reporte: { bsonType: "array", items: { bsonType: "string" } },
            atribucion:  { enum: ["PROCEDENCIA", "APLICACION"], description: "Regla de atribución territorial" },
            acumulado:   { enum: ["MENSUAL", "ANUAL"] }
          }
        },
        denominador: {
          bsonType: "object",
          properties: {
            fuente:   { enum: ["POBLACION_OBJETIVO", "PRODUCCION", "INDICADOR"] },
            prorrateo: { enum: ["NINGUNO", "MENSUAL_LINEAL"], description: "MENSUAL_LINEAL: población / 12 x meses transcurridos" }
          }
        },
        meta: {
          bsonType: "object",
          properties: {
            valor:      { bsonType: ["int", "double"] },
            unidad:     { enum: ["PORCENTAJE", "DOSIS"] },
            comparador: { enum: [">", ">=", "<", "<="] },
            homogeneidad_municipal: { bsonType: "bool" }
          }
        },
        umbrales: { bsonType: "array", description: "Semáforo para tablero y mapa" },
        umbrales_provisionales: { bsonType: "bool", description: "TRUE: rangos de colores sin confirmar por Epidemiología; cambiarán" },
        es_indicador_mapa: { bsonType: "bool", description: "TRUE: indicador que el mapa muestra por defecto" },
        parametros:   { bsonType: "object" },
        niveles:      { bsonType: "array", items: { enum: ["MUNICIPIO", "DEPARTAMENTO", "ESTABLECIMIENTO"] } },
        periodicidad: { enum: ["MENSUAL", "TRIMESTRAL", "ANUAL"] },
        alerta: {
          bsonType: "object",
          properties: {
            generar: { bsonType: "bool" },
            tipo:    { enum: ["COBERTURA_BAJO_META", "CALIDAD", "PROCESO"] },
            rol_destino: { bsonType: "array", items: { bsonType: "string" } }
          }
        },
        es_estimacion: { bsonType: "bool", description: "TRUE: el resultado se muestra como proyección" },
        territorio: territorio,
        estado:    estadoVersion,
        vigencia:  vigencia,
        auditoria: auditoria
      }
    }
  }
});

db_.configuracion_indicadores.createIndex({ codigo: 1, version: 1 }, { unique: true, name: "uq_indicador_version" });
db_.configuracion_indicadores.createIndex(
  { codigo: 1, "territorio.nivel": 1, "territorio.ddriss_codigo": 1 },
  { unique: true, partialFilterExpression: { estado: "VIGENTE" }, name: "uq_indicador_vigente_territorio" }
);
db_.configuracion_indicadores.createIndex({ "aplica_a.vacuna": 1, estado: 1 }, { name: "ix_indicador_vacuna" });

// =============================================================================
// DOCUMENTOS DE EJEMPLO
// =============================================================================

const ahora = new Date("2026-10-01T00:00:00Z");
const auditoriaEjemplo = { creado_por: NumberInt(1), creado_en: ahora, publicado_por: NumberInt(1), publicado_en: ahora, motivo_cambio: null };
// Todas las reglas, indicadores y esquemas de captura de ejemplo son nacionales.
const territorioNacional = { nivel: "NACIONAL", ddriss_codigo: null };
const conTerritorioNacional = (doc) => ({ ...doc, territorio: territorioNacional });
const esquemaNacional = (doc) => ({ ...conTerritorioNacional(doc), basado_en: null });

// --- Catálogo de dimensiones ---------------------------------------------------
db_.catalogo_dimensiones.insertMany([
  {
    codigo: "sexo", nombre: "Sexo", tipo: "CATEGORICA", activo: true,
    valores: [
      { codigo: "M", etiqueta: "Masculino", orden: NumberInt(1), activo: true },
      { codigo: "F", etiqueta: "Femenino",  orden: NumberInt(2), activo: true }
    ],
    auditoria: auditoriaEjemplo
  },
  {
    codigo: "grupo_edad", nombre: "Grupo de edad", tipo: "RANGO_EDAD", activo: true,
    valores: [
      // Encabezados del 5C; mismos códigos que clasificacion_poblacion (MySQL).
      // 1_A_5 se superpone con 1_A_MENOR_2 y 4_ANIOS: es la sección de esquemas
      // atrasados del 5C. 2_4 y 10_14 quedan por revisar con la DDRISS.
      { codigo: "MENOR_1",     etiqueta: "< 1 año",               orden: NumberInt(1), edad_min_meses: NumberInt(0),   edad_max_meses: NumberInt(12),  activo: true },
      { codigo: "1_A_MENOR_2", etiqueta: "De 1 a < 2 años",       orden: NumberInt(2), edad_min_meses: NumberInt(12),  edad_max_meses: NumberInt(24),  activo: true },
      { codigo: "4_ANIOS",     etiqueta: "4 años",                orden: NumberInt(3), edad_min_meses: NumberInt(48),  edad_max_meses: NumberInt(60),  activo: true },
      { codigo: "1_A_5",       etiqueta: "De 1 a < 6 años",       orden: NumberInt(4), edad_min_meses: NumberInt(12),  edad_max_meses: NumberInt(72),  activo: true },
      { codigo: "2_4",         etiqueta: "2 a 4 años",            orden: NumberInt(5), edad_min_meses: NumberInt(24),  edad_max_meses: NumberInt(60),  activo: true },
      { codigo: "10_14",       etiqueta: "10 a 14 años",          orden: NumberInt(6), edad_min_meses: NumberInt(120), edad_max_meses: NumberInt(180), activo: true },
      { codigo: "MEF_15_49",   etiqueta: "Mujer de 15 a 49 años", orden: NumberInt(7), edad_min_meses: NumberInt(180), edad_max_meses: NumberInt(600), activo: true },
      // Producción histórica (SPEC 81): un código por rango; también están en
      // clasificacion_poblacion, con en_poblacion = FALSE. 15_A_MAS va hasta 100 años.
      { codigo: "6_A_11_MESES", etiqueta: "6 a 11 meses",       orden: NumberInt(8),  edad_min_meses: NumberInt(6),   edad_max_meses: NumberInt(12),   activo: true },
      { codigo: "2_A_3",        etiqueta: "2 a 3 años",         orden: NumberInt(9),  edad_min_meses: NumberInt(24),  edad_max_meses: NumberInt(48),   activo: true },
      { codigo: "2_A_7",        etiqueta: "2 a 7 años",         orden: NumberInt(10), edad_min_meses: NumberInt(24),  edad_max_meses: NumberInt(96),   activo: true },
      { codigo: "2_A_10",       etiqueta: "2 a 10 años",        orden: NumberInt(11), edad_min_meses: NumberInt(24),  edad_max_meses: NumberInt(132),  activo: true },
      { codigo: "7_A_10",       etiqueta: "7 a 10 años",        orden: NumberInt(12), edad_min_meses: NumberInt(84),  edad_max_meses: NumberInt(132),  activo: true },
      { codigo: "7_A_15",       etiqueta: "7 a 15 años",        orden: NumberInt(13), edad_min_meses: NumberInt(84),  edad_max_meses: NumberInt(192),  activo: true },
      { codigo: "11_A_15",      etiqueta: "11 a 15 años",       orden: NumberInt(14), edad_min_meses: NumberInt(132), edad_max_meses: NumberInt(192),  activo: true },
      { codigo: "16_A_49",      etiqueta: "16 a 49 años",       orden: NumberInt(15), edad_min_meses: NumberInt(192), edad_max_meses: NumberInt(600),  activo: true },
      { codigo: "MENOR_10",     etiqueta: "< 10 años",          orden: NumberInt(16), edad_min_meses: NumberInt(0),   edad_max_meses: NumberInt(120),  activo: true },
      { codigo: "10_ANIOS",     etiqueta: "10 años",            orden: NumberInt(17), edad_min_meses: NumberInt(120), edad_max_meses: NumberInt(132),  activo: true },
      { codigo: "15_A_MAS",     etiqueta: "15 años y más",      orden: NumberInt(18), edad_min_meses: NumberInt(180), edad_max_meses: NumberInt(1200), activo: true }
    ],
    auditoria: auditoriaEjemplo
  },
  {
    codigo: "estado_embarazo", nombre: "Estado de embarazo", tipo: "CATEGORICA", activo: true,
    descripcion: "Solo para vacunas que se aplican a mujeres en edad fértil.",
    valores: [
      { codigo: "EMBARAZADA",    etiqueta: "Embarazada",    orden: NumberInt(1), activo: true },
      { codigo: "NO_EMBARAZADA", etiqueta: "No embarazada", orden: NumberInt(2), activo: true }
    ],
    auditoria: auditoriaEjemplo
  },
  {
    codigo: "presentacion", nombre: "Presentación", tipo: "CATEGORICA", activo: true,
    descripcion: "Cómo se aplicó la dosis de una vacuna con varias presentaciones (p. ej. Polio: IPV inyectada u OPV oral).",
    valores: [
      { codigo: "IPV", etiqueta: "IPV (inactivada, inyectada)", orden: NumberInt(1), activo: true },
      { codigo: "OPV", etiqueta: "OPV (oral)",                  orden: NumberInt(2), activo: true }
    ],
    auditoria: auditoriaEjemplo
  },
  // Producción histórica (SPEC 81): la campaña no cuenta para la cobertura regular.
  {
    codigo: "estrategia", nombre: "Estrategia", tipo: "CATEGORICA", activo: true,
    descripcion: "Si la dosis se aplicó en la vacunación regular o en una campaña.",
    valores: [
      { codigo: "REGULAR",  etiqueta: "Regular", orden: NumberInt(1), activo: true },
      { codigo: "CAMPANIA", etiqueta: "Campaña", orden: NumberInt(2), activo: true }
    ],
    auditoria: auditoriaEjemplo
  },
  {
    codigo: "grupo_destino", nombre: "Grupo destino", tipo: "CATEGORICA", activo: true,
    descripcion: "Grupos del 5C que no son un rango de edad.",
    valores: [
      { codigo: "PRIORIZADOS",                etiqueta: "Grupos priorizados",               orden: NumberInt(1), activo: true },
      { codigo: "EMBARAZADAS_PERSONAL_SALUD", etiqueta: "Embarazadas y personal de salud", orden: NumberInt(2), activo: true }
    ],
    auditoria: auditoriaEjemplo
  }
]);

// --- Reglas de validación ----------------------------------------------------
db_.reglas_validacion.insertMany([
  {
    codigo: "CAMPOS_COMPLETOS", version: NumberInt(1), nombre: "Campos completos",
    descripcion: "Toda combinación dosis x valores de dimensiones definida por el esquema debe tener un valor (0 si no hubo dosis).",
    tipo: "CAMPOS_COMPLETOS", ambito: "VACUNA", severidad: "ERROR",
    aplica_a: { vacunas: ["*"] }, parametros: { cero_explicito: true },
    mensaje: "Faltan valores en {vacuna}: {n_faltantes} combinaciones sin registrar.",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  },
  {
    codigo: "DIMENSIONES_VALIDAS", version: NumberInt(1), nombre: "Dimensiones acordes al esquema",
    descripcion: "Cada fila de detalle trae exactamente las dimensiones que el esquema (y la dosis) exige, con valores activos del catálogo.",
    tipo: "DIMENSIONES_VALIDAS", ambito: "DETALLE", severidad: "ERROR",
    aplica_a: { vacunas: ["*"] }, parametros: {},
    mensaje: "La fila de {vacuna} {dosis} tiene dimensiones que no corresponden a la versión {version} del esquema.",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  },
  {
    codigo: "NO_NEGATIVO", version: NumberInt(1), nombre: "Cantidades no negativas",
    tipo: "NO_NEGATIVO", ambito: "DETALLE", severidad: "ERROR",
    aplica_a: { vacunas: ["*"] }, parametros: {},
    mensaje: "La cantidad de {vacuna} {dosis} no puede ser negativa.",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  },
  {
    codigo: "TOTAL_CUADRA", version: NumberInt(1), nombre: "El total cuadra con el detalle",
    tipo: "TOTAL_CUADRA", ambito: "VACUNA", severidad: "ERROR",
    aplica_a: { vacunas: ["*"] }, parametros: { tolerancia: 0 },
    mensaje: "El total declarado de {vacuna} ({total}) no coincide con la suma del detalle ({suma}).",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  },
  {
    codigo: "SECUENCIA_DOSIS", version: NumberInt(1), nombre: "Coherencia entre dosis sucesivas",
    descripcion: "Advierte cuando una dosis posterior supera de forma notable a la anterior en el mismo mes.",
    tipo: "SECUENCIA_DOSIS", ambito: "VACUNA", severidad: "ADVERTENCIA",
    aplica_a: { vacunas: ["HEXA", "SPR"] }, parametros: { exceso_permitido_pct: 20 },
    mensaje: "{dosis_posterior} de {vacuna} supera a {dosis_anterior} en más de {exceso_permitido_pct} %.",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  },
  {
    codigo: "VARIACION_HISTORICA", version: NumberInt(1), nombre: "Variación atípica frente al historial",
    tipo: "VARIACION_HISTORICA", ambito: "VACUNA", severidad: "ADVERTENCIA",
    aplica_a: { vacunas: ["*"] }, parametros: { meses_referencia: 3, variacion_max_pct: 50, minimo_dosis: 10 },
    mensaje: "La producción de {vacuna} varía {variacion} % respecto al promedio de los últimos {meses_referencia} meses.",
    estado: "VIGENTE", vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
  }
].map(conTerritorioNacional));

// --- Esquemas de captura (Hexavalente: versión 1 histórica y versión 2 vigente)
// Sin sexo: en el 5C el sexo solo se captura en VPH y Tdap de 10 años.
const hexa_v1 = ObjectId("66f8a1c2e4b0a1b2c3d4e5f5");
const hexa_v2 = ObjectId("66f8a1c2e4b0a1b2c3d4e5f6"); // el mismo id que usa el ejemplo de reporte_vacuna en MySQL

db_.esquemas_captura.insertMany([
  {
    _id: hexa_v1,
    vacuna: { id: NumberInt(2), codigo: "HEXA", nombre: "Hexavalente" },
    version: NumberInt(1), estado: "HISTORICO",
    vigencia: { desde: new Date("2026-01-01"), hasta: new Date("2026-09-30") },
    version_anterior_id: null,
    dimensiones: {
      dosis: [
        { codigo: "D1", etiqueta: "1.ª dosis" },
        { codigo: "D2", etiqueta: "2.ª dosis" },
        { codigo: "D3", etiqueta: "3.ª dosis" }
      ],
      procedencia: { modo: "PROPIO_Y_OTROS", permite_no_especificado: true },
      desagregacion: [
        { dimension: "grupo_edad", valores: ["MENOR_1"] }
      ]
    },
    campos_adicionales: [],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS", version: NumberInt(1) },
      { codigo: "NO_NEGATIVO", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: ["grupo_edad"] },
    auditoria: auditoriaEjemplo
  },
  {
    _id: hexa_v2,
    vacuna: { id: NumberInt(2), codigo: "HEXA", nombre: "Hexavalente" },
    version: NumberInt(2), estado: "VIGENTE",
    vigencia: { desde: new Date("2026-10-01"), hasta: null },
    version_anterior_id: hexa_v1,
    dimensiones: {
      dosis: [
        { codigo: "D1", etiqueta: "1.ª dosis" },
        { codigo: "D2", etiqueta: "2.ª dosis" },
        { codigo: "D3", etiqueta: "3.ª dosis" }
      ],
      procedencia: { modo: "MUNICIPIO_DETALLADO", permite_no_especificado: true },
      desagregacion: [
        { dimension: "grupo_edad", valores: ["MENOR_1", "1_A_5"] }
      ]
    },
    secciones: [
      { codigo: "MENOR_1", titulo: "< 1 año",         orden: NumberInt(1), grupo_edad: "MENOR_1", dosis: ["D1", "D2", "D3"] },
      { codigo: "1_A_5",   titulo: "De 1 a < 6 años", orden: NumberInt(2), grupo_edad: "1_A_5",   dosis: ["D1", "D2", "D3"] }
    ],
    campos_adicionales: [
      { clave: "total_dosis_declarado", etiqueta: "Total de dosis aplicadas (según registro del establecimiento)",
        tipo: "entero", requerido: true, minimo: NumberInt(0), maximo: null,
        ayuda: "Se contrasta con la suma del detalle mediante la regla TOTAL_CUADRA." }
    ],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS",    version: NumberInt(1) },
      { codigo: "NO_NEGATIVO",         version: NumberInt(1) },
      { codigo: "TOTAL_CUADRA",        version: NumberInt(1) },
      { codigo: "SECUENCIA_DOSIS",     version: NumberInt(1) },
      { codigo: "VARIACION_HISTORICA", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: ["seccion"], subtabla_por: "procedencia" },
    auditoria: { ...auditoriaEjemplo, motivo_cambio: "Se agrega la sección de 1 a < 6 años (esquema atrasado) y la procedencia por municipio." }
  }
].map(esquemaNacional));

// --- Esquemas con dimensiones distintas ----------------------------------------
// BCG: sin desagregación, solo el total de la dosis única al nacer.
// VPH: por sexo (niñas y niños), una de las dos vacunas del 5C que lo piden.
// Td:  sin sexo; se desagrega por embarazo y grupo de edad, y el refuerzo R1
//      solo se reporta por grupo de edad (ejemplo de restricción por dosis).
db_.esquemas_captura.insertMany([
  {
    _id: ObjectId("66f8a1c2e4b0a1b2c3d4e600"),
    vacuna: { id: NumberInt(1), codigo: "BCG", nombre: "BCG" },
    version: NumberInt(1), estado: "VIGENTE",
    vigencia: { desde: new Date("2026-10-01"), hasta: null },
    version_anterior_id: null,
    dimensiones: {
      dosis: [{ codigo: "UNICA", etiqueta: "Dosis única" }],
      procedencia: { modo: "MUNICIPIO_DETALLADO", permite_no_especificado: true },
      desagregacion: []
    },
    secciones: [
      { codigo: "MENOR_1", titulo: "< 1 año", orden: NumberInt(1), grupo_edad: null, dosis: ["UNICA"] }
    ],
    campos_adicionales: [],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS", version: NumberInt(1) },
      { codigo: "NO_NEGATIVO", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: [] },
    auditoria: auditoriaEjemplo
  },
  {
    _id: ObjectId("66f8a1c2e4b0a1b2c3d4e603"),
    vacuna: { id: NumberInt(11), codigo: "VPH", nombre: "Virus del papiloma humano (VPH)" },
    version: NumberInt(1), estado: "VIGENTE",
    vigencia: { desde: new Date("2026-10-01"), hasta: null },
    version_anterior_id: null,
    dimensiones: {
      dosis: [
        { codigo: "D1", etiqueta: "1.ª dosis" },
        { codigo: "D2", etiqueta: "2.ª dosis" },
        { codigo: "D3", etiqueta: "3.ª dosis" }
      ],
      procedencia: { modo: "MUNICIPIO_DETALLADO", permite_no_especificado: true },
      desagregacion: [
        { dimension: "sexo", valores: ["F", "M"] }
      ]
    },
    secciones: [
      { codigo: "VPH", titulo: "VPH", orden: NumberInt(1), grupo_edad: null, dosis: ["D1", "D2", "D3"] }
    ],
    campos_adicionales: [],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS", version: NumberInt(1) },
      { codigo: "NO_NEGATIVO", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: ["sexo"] },
    auditoria: auditoriaEjemplo
  },
  {
    _id: ObjectId("66f8a1c2e4b0a1b2c3d4e601"),
    vacuna: { id: NumberInt(4), codigo: "TD", nombre: "Toxoide tetánico y diftérico (Td)" },
    version: NumberInt(1), estado: "VIGENTE",
    vigencia: { desde: new Date("2026-10-01"), hasta: null },
    version_anterior_id: null,
    dimensiones: {
      dosis: [
        { codigo: "D1", etiqueta: "1.ª dosis" },
        { codigo: "D2", etiqueta: "2.ª dosis" },
        { codigo: "R1", etiqueta: "1.er refuerzo",
          desagregacion: [ { dimension: "grupo_edad", valores: ["10_14", "MEF_15_49"] } ] }
      ],
      procedencia: { modo: "MUNICIPIO_DETALLADO", permite_no_especificado: true },
      desagregacion: [
        { dimension: "estado_embarazo", valores: ["EMBARAZADA", "NO_EMBARAZADA"] },
        { dimension: "grupo_edad",      valores: ["10_14", "MEF_15_49"] }
      ]
    },
    secciones: [
      { codigo: "MEF_15_49", titulo: "Mujer de 15 a 49 años", orden: NumberInt(1), grupo_edad: "MEF_15_49", dosis: ["D1", "D2", "R1"] },
      { codigo: "OTROS",     titulo: "Otros grupos de edad",  orden: NumberInt(2), grupo_edad: "10_14",     dosis: ["D1", "D2", "R1"] }
    ],
    campos_adicionales: [],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS", version: NumberInt(1) },
      { codigo: "NO_NEGATIVO", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: ["seccion", "estado_embarazo"] },
    auditoria: auditoriaEjemplo
  },
  // Polio: la misma dosis aparece en dos secciones (D1 a D3 en "< 1 año" y en
  // "De 1 a < 6 años"), y los refuerzos solo en su sección. Cada dosis se
  // registra como IPV u OPV (dimensión presentacion). Ejemplo según el 5C.
  {
    _id: ObjectId("66f8a1c2e4b0a1b2c3d4e602"),
    vacuna: { id: NumberInt(6), codigo: "POLIO", nombre: "Polio (IPV u OPV por dosis)" },
    version: NumberInt(1), estado: "VIGENTE",
    vigencia: { desde: new Date("2026-10-01"), hasta: null },
    version_anterior_id: null,
    dimensiones: {
      dosis: [
        { codigo: "D1", etiqueta: "1.ª" }, { codigo: "D2", etiqueta: "2.ª" }, { codigo: "D3", etiqueta: "3.ª" },
        { codigo: "R1", etiqueta: "R1" },  { codigo: "R2", etiqueta: "R2" }
      ],
      procedencia: { modo: "MUNICIPIO_DETALLADO", permite_no_especificado: true },
      desagregacion: [
        { dimension: "grupo_edad",   valores: ["MENOR_1", "1_A_MENOR_2", "4_ANIOS", "1_A_5"] },
        { dimension: "presentacion", valores: ["IPV", "OPV"] }
      ]
    },
    secciones: [
      { codigo: "MENOR_1",     titulo: "< 1 año",         orden: NumberInt(1), grupo_edad: "MENOR_1",     dosis: ["D1", "D2", "D3"] },
      { codigo: "1_A_MENOR_2", titulo: "De 1 a < 2 años", orden: NumberInt(2), grupo_edad: "1_A_MENOR_2", dosis: ["R1"] },
      { codigo: "4_ANIOS",     titulo: "4 años",          orden: NumberInt(3), grupo_edad: "4_ANIOS",     dosis: ["R2"] },
      { codigo: "1_A_5",       titulo: "De 1 a < 6 años", orden: NumberInt(4), grupo_edad: "1_A_5",       dosis: ["D1", "D2", "D3", "R1", "R2"] }
    ],
    campos_adicionales: [],
    reglas: [
      { codigo: "CAMPOS_COMPLETOS", version: NumberInt(1) },
      { codigo: "NO_NEGATIVO", version: NumberInt(1) }
    ],
    presentacion: { filas: "dosis", columnas: ["seccion", "presentacion"] },
    auditoria: auditoriaEjemplo
  }
].map(esquemaNacional));

// --- Configuración de indicadores ---------------------------------------------
const baseIndicador = {
  version: NumberInt(1), periodicidad: "MENSUAL", estado: "VIGENTE",
  territorio: territorioNacional,
  niveles: ["MUNICIPIO", "DEPARTAMENTO"],
  vigencia: { desde: new Date("2026-01-01"), hasta: null }, auditoria: auditoriaEjemplo
};

db_.configuracion_indicadores.insertMany([
  {
    ...baseIndicador,
    codigo: "COB_HEXA3", nombre: "Cobertura de Hexavalente 3.ª dosis en menores de 1 año",
    tipo_calculo: "COBERTURA",
    aplica_a: [{ vacuna: "HEXA", dosis: "D3", clasificacion_poblacion: "MENOR_1", filtros_dimension: { grupo_edad: ["MENOR_1"] } }],
    numerador:   { fuente: "PRODUCCION", estados_reporte: ["CERRADO"], atribucion: "PROCEDENCIA", acumulado: "ANUAL" },
    denominador: { fuente: "POBLACION_OBJETIVO", prorrateo: "MENSUAL_LINEAL" },
    meta: { valor: 95, unidad: "PORCENTAJE", comparador: ">", homogeneidad_municipal: true },
    umbrales: [
      { color: "verde",    desde: 95, hasta: null },
      { color: "amarillo", desde: 80, hasta: 95 },
      { color: "rojo",     desde: 0,  hasta: 80 }
    ],
    alerta: { generar: true, tipo: "COBERTURA_BAJO_META", rol_destino: ["EPIDEMIOLOGIA", "REVISOR"] },
    es_estimacion: false
  },
  {
    ...baseIndicador,
    codigo: "BRECHA_HEXA3", nombre: "Brecha de Hexavalente 3.ª dosis",
    descripcion: "Dosis aproximadas que faltan para alcanzar la meta: ceil(meta x denominador) - numerador.",
    tipo_calculo: "BRECHA",
    aplica_a: [{ vacuna: "HEXA", dosis: "D3", clasificacion_poblacion: "MENOR_1", filtros_dimension: { grupo_edad: ["MENOR_1"] } }],
    numerador:   { fuente: "PRODUCCION", estados_reporte: ["CERRADO"], atribucion: "PROCEDENCIA", acumulado: "ANUAL" },
    denominador: { fuente: "POBLACION_OBJETIVO", prorrateo: "NINGUNO" },
    meta: { valor: 95, unidad: "PORCENTAJE", comparador: ">" },
    parametros: { redondeo: "ARRIBA", minimo_cero: true },
    es_estimacion: false
  },
  {
    ...baseIndicador,
    codigo: "DES_HEXA1_3", nombre: "Tasa de deserción Hexavalente 1.ª a 3.ª dosis",
    descripcion: "(D1 - D3) / D1 x 100, acumulado en el año.",
    tipo_calculo: "DESERCION",
    aplica_a: [{ vacuna: "HEXA", dosis_inicial: "D1", dosis_final: "D3", filtros_dimension: { grupo_edad: ["MENOR_1"] } }],
    numerador:   { fuente: "PRODUCCION", estados_reporte: ["CERRADO"], atribucion: "PROCEDENCIA", acumulado: "ANUAL" },
    denominador: { fuente: "PRODUCCION" },
    meta: { valor: 10, unidad: "PORCENTAJE", comparador: "<=" },
    umbrales: [
      { color: "verde", desde: null, hasta: 10 },
      { color: "rojo",  desde: 10,   hasta: null }
    ],
    alerta: { generar: true, tipo: "COBERTURA_BAJO_META", rol_destino: ["EPIDEMIOLOGIA"] },
    es_estimacion: false
  },
  {
    ...baseIndicador,
    codigo: "PROY_COB_HEXA3", nombre: "Proyección de cobertura anual de Hexavalente 3.ª dosis",
    descripcion: "Proyecta la cobertura al cierre del año con el ritmo mensual promedio observado.",
    tipo_calculo: "PROYECCION",
    aplica_a: [{ vacuna: "HEXA", dosis: "D3", clasificacion_poblacion: "MENOR_1" }],
    numerador:   { fuente: "INDICADOR" },
    denominador: { fuente: "POBLACION_OBJETIVO", prorrateo: "NINGUNO" },
    meta: { valor: 95, unidad: "PORCENTAJE", comparador: ">" },
    parametros: { indicador_base: "COB_HEXA3", metodo: "PROMEDIO_MOVIL", meses_ventana: NumberInt(3), horizonte: "FIN_DE_ANIO" },
    es_estimacion: true
  },
  {
    // Método de Epidemiología (entrevista del 10/10/2026): meta del mes =
    // población ÷ 12 × número de mes; esa cantidad es el 100 % del mes.
    // valor = dosis acumuladas ÷ meta del mes × 100; brecha_dosis = meta del mes
    // menos dosis acumuladas (vacunas que faltan). Es lo que colorea el mapa.
    ...baseIndicador,
    codigo: "AVANCE_HEXA3", nombre: "Avance de Hexavalente 3.ª dosis contra la meta del mes",
    descripcion: "Dosis acumuladas al mes ÷ (población ÷ 12 × número de mes) × 100. La meta del mes vale 100 %.",
    tipo_calculo: "AVANCE_META_MES",
    aplica_a: [{ vacuna: "HEXA", dosis: "D3", clasificacion_poblacion: "MENOR_1", filtros_dimension: { grupo_edad: ["MENOR_1"] } }],
    numerador:   { fuente: "PRODUCCION", estados_reporte: ["CERRADO"], atribucion: "PROCEDENCIA", acumulado: "ANUAL" },
    denominador: { fuente: "POBLACION_OBJETIVO", prorrateo: "MENSUAL_LINEAL" },
    meta: { valor: 100, unidad: "PORCENTAJE", comparador: ">=", homogeneidad_municipal: true },
    // PROVISIONAL: rangos indicados por Epidemiología, pendientes de
    // confirmar; se publicará una versión nueva con los rangos exactos.
    umbrales: [
      { color: "verde",    desde: 90, hasta: null },
      { color: "amarillo", desde: 80, hasta: 90 },
      { color: "rojo",     desde: 0,  hasta: 80 }
    ],
    umbrales_provisionales: true,
    es_indicador_mapa: true,
    parametros: { mostrar_diferencia: true, redondeo: "ARRIBA", minimo_cero: true },
    niveles: ["MUNICIPIO", "DEPARTAMENTO"],
    alerta: { generar: true, tipo: "COBERTURA_BAJO_META", rol_destino: ["EPIDEMIOLOGIA", "REVISOR"] },
    es_estimacion: false
  }
]);

print("Colecciones creadas:", db_.getCollectionNames().join(", "));
print("catalogo_dimensiones:", db_.catalogo_dimensiones.countDocuments(),
      "| esquemas_captura:", db_.esquemas_captura.countDocuments(),
      "| reglas_validacion:", db_.reglas_validacion.countDocuments(),
      "| configuracion_indicadores:", db_.configuracion_indicadores.countDocuments());
