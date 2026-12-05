---
numero: 5
titulo: "Bitácora de auditoría"
modulo: "Acceso y seguridad"
estado: "Implementado"
origen: "Historia de usuario"
historias: ["[[HU-53]]"]
archivo: "specs/acceso-y-seguridad/05-hu-53-bitacora-auditoria.md"
tags: ["spec", "modulo/acceso-y-seguridad", "origen/historia"]
---

# SPEC 05 — Bitácora de auditoría

> [!info] Nota generada por `scripts/mapa-obsidian.mjs`: no la edites a mano, se reescribe.

- **Spec completo:** [[specs/acceso-y-seguridad/05-hu-53-bitacora-auditoria|abrir el spec]]
- **Módulo:** [[Módulo Acceso y seguridad]]
- **Estado:** Implementado
- **Origen:** Historia de usuario
- **Historia:** [[HU-53]] Registrar la bitácora de auditoría
- **Texto del encabezado:** HU-53 (solo backend; la consulta de la bitácora es HU-54)
- **Toca también:** [[HU-54]]

## Depende de

- [[SPEC 01]] — Inicio de sesión (backend) · *Implementado*
- [[SPEC 03]] — Cerrar sesión y expiración de la sesión · *Implementado*
- [[SPEC 04]] — Control de acceso por permiso y ámbito · *Implementado*

## Lo usan

- [[SPEC 07]] — Registrar personal y crear su cuenta · *Implementado*
- [[SPEC 08]] — Editar, desactivar y restaurar usuarios · *Implementado*
- [[SPEC 09]] — Cambiar mi contraseña · *Implementado*
- [[SPEC 10]] — Seguridad de cuentas: desbloquear, restablecer contraseña y contraseña temporal generada · *Implementado*
- [[SPEC 11]] — Validación de los campos del empleado y CUI · *Implementado*
- [[SPEC 13]] — Catálogo territorial: consulta de municipios y gestión de distritos de salud · *Implementado*
- [[SPEC 14]] — Gestión de establecimientos de salud e instituciones · *Implementado*
- [[SPEC 15]] — Gestión de vacunas y dosis · *Implementado*
- [[SPEC 16]] — Periodos de reporte · *Implementado*
- [[SPEC 17]] — Registro de la población objetivo · *Implementado*
- [[SPEC 18]] — Catálogo de dimensiones de desagregación · *Implementado*
- [[SPEC 19]] — Borradores del esquema de captura de una vacuna · *Implementado*
- [[SPEC 20]] — Publicar versiones del esquema de captura y su historial · *Implementado*
- [[SPEC 22]] — Crear el reporte mensual de un establecimiento · *Implementado*
- [[SPEC 23]] — Capturar la producción con el formulario dinámico · *Implementado*
- [[SPEC 24]] — Registrar el municipio de procedencia · *Implementado*
- [[SPEC 32]] — Reglas de validación por DDRISS, con versiones y activación · *Implementado*
- [[SPEC 33]] — Validación automática del reporte en borrador · *Implementado*
- [[SPEC 34]] — Enviar el reporte a revisión · *Implementado*
- [[SPEC 35]] — Bandeja de revisión y asignación de revisor · *Implementado*
- [[SPEC 36]] — Revisar un reporte y solicitar corrección · *Implementado*
- [[SPEC 38]] — Aprobar un reporte · *Implementado*
- [[SPEC 39]] — Cerrar el periodo · *Implementado*
- [[SPEC 40]] — Solicitar una rectificación · *Implementado*
- [[SPEC 41]] — Resolver una rectificación · *Implementado*
- [[SPEC 43]] — Configurar indicadores por DDRISS, con versiones y activación · *Implementado*
- [[SPEC 44]] — Calcular la cobertura y el avance contra la meta del mes · *Implementado*
- [[SPEC 57]] — Control de rectificaciones por establecimiento · *Implementado*
- [[SPEC 59]] — Catálogo de redes de municipios · *Implementado*
- [[SPEC 64]] — HU-47 Exportar informes a Excel · *Implementado*
- [[SPEC 70]] — HU-54 Consultar la auditoría · *Implementado*
- [[SPEC 81]] — Importar la producción histórica de los Excel del 5C · *Implementado*
- [[SPEC 82]] — Importar la población desde Excel · *Implementado*
