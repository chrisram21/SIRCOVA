# SIRCOVA: Historias de usuario

Sistema web para gestionar, validar y analizar la producción de vacunación de la DDRISS San Marcos.

Versión 5 · 18/10/2026 (sincronizada con el Word revisado por el equipo; incluye las aclaraciones del 17 y 18/10, la BD v0.8 y las tecnologías elegidas) · 60 historias · 280 story points. Basado en el contexto del proyecto v2.4 (incluye la información de campo del 10/10/2026 y las aclaraciones del 17 y 18/10/2026), la descripción de pantallas, el diseño de base de datos v0.8 y la guía de desarrollo.

## 1. Formato de cada historia

| Elemento | Qué responde |
|---|---|
| **ID** | Identificador único con el formato HU-01, HU-02, … |
| **Para quién** | Rol que usa la función (Como …) |
| **Qué quiere** | Función que necesita (quiero …) y su propósito (para …) |
| **Cómo se hará** | Enfoque técnico previsto: pantalla, endpoint de la API y tablas o colecciones involucradas |
| **Criterios de aceptación** | Condiciones verificables para dar la historia por terminada |
| **Story points, sprint y responsable** | Esfuerzo estimado, incremento donde se desarrolla e integrante a cargo |

Una historia se considera terminada cuando cumple sus criterios de aceptación, tiene pruebas unitarias o de integración del backend, está integrada con el frontend y se integró a `main` mediante un pull request (no requiere la aprobación de otro integrante; ver `AGENTS.md`, sección 7). Si una historia se divide en varios specs, solo se considera terminada cuando todos sus specs están implementados.

## 2. Criterios para asignar los story points

Se usa la escala de Fibonacci (1, 2, 3, 5, 8, 13), habitual en Scrum, porque la incertidumbre crece con el tamaño de la tarea. Los puntos son una medida **relativa** de esfuerzo, no de horas. Cada historia se comparó contra una historia de referencia (HU-01, iniciar sesión = 3 puntos) considerando cuatro criterios:

1. **Complejidad de la lógica:** reglas de negocio, cálculos o cambios de estado que implica.
2. **Capas involucradas:** si toca solo frontend, o también backend, MySQL y MongoDB.
3. **Incertidumbre:** datos o decisiones que aún dependen de la DDRISS (por ejemplo, el semáforo o el número de dosis por vacuna).
4. **Dependencias y pruebas:** cuántas otras historias dependen de ella y cuánto hay que probar.

| Puntos | Significado | Ejemplo |
|---|---|---|
| 1 | Cambio mínimo, sin lógica nueva | (no se usó) |
| 2 | Pantalla o consulta sencilla sobre datos ya existentes; una sola capa con poca lógica | HU-30 Aprobar un reporte |
| 3 | CRUD o acción sencilla de frontend y backend sobre un solo motor de base de datos | HU-01 Iniciar sesión |
| 5 | Varias tablas o reglas, validaciones propias, o una integración (Excel, cron, mapa de permisos) | HU-09 Establecimientos |
| 8 | Lógica compleja, usa MySQL y MongoDB, cálculos o motor de reglas; requiere varias pruebas | HU-36 Cobertura contra meta |
| 13 | Pieza central del sistema con alta incertidumbre; de la que dependen muchas historias | HU-20 Formulario dinámico |

## 3. Resumen por sprint

| Sprint | Incremento | Historias | Story points |
|---|---|---|---|
| Sprint 1 (24/09 – 03/10) | Acceso, usuarios y catálogos básicos | HU-01 a HU-11 (11) | 38 |
| Sprint 2 (04/10 – 13/10) | Configuración dinámica y registro de producción | HU-12 a HU-23 (12) | 64 |
| Sprint 3 (14/10 – 23/10) | Validación, revisión y cierre | HU-24 a HU-34 (11) | 50 |
| Sprint 4 (24/10 – 02/11) | Indicadores, análisis y visualización | HU-35 a HU-44 (10) | 57 |
| Sprint 5 (03/11 – 12/11) | Reportes, alertas y auditoría | HU-45 a HU-55 (11) | 47 |
| Fase final (13/11 – 30/11) | Despliegue, pruebas y entrega (tareas) | HU-56 a HU-60 (5) | 24 |
| **Total** | | **60** | **280** |

## 4. Reparto entre los integrantes

El reparto se hizo sprint por sprint: en cada uno, las historias se ordenaron de mayor a menor puntaje y cada una se asignó al integrante con menos puntos acumulados. Así todos tienen carga en cada sprint y el total queda equilibrado. La asignación de cada integrante a su carga se hizo al azar.

| Integrante | S1 | S2 | S3 | S4 | S5 | Final | Historias | **Total SP** |
|---|---|---|---|---|---|---|---|---|
| Christian Ramírez | 10 | 16 | 11 | 16 | 11 | 5 | 15 | **69** |
| Kenneth García | 10 | 16 | 13 | 13 | 11 | 8 | 14 | **71** |
| Andrea López | 10 | 16 | 13 | 13 | 13 | 6 | 17 | **71** |
| Luis Suárez | 8 | 16 | 13 | 15 | 12 | 5 | 14 | **69** |

- **Christian Ramírez (69 SP):** HU-01, HU-02, HU-04, HU-15, HU-16, HU-19, HU-25, HU-29, HU-35, HU-36, HU-37, HU-48, HU-50, HU-54, HU-56
- **Kenneth García (71 SP):** HU-03, HU-05, HU-06, HU-17, HU-21, HU-22, HU-27, HU-31, HU-33, HU-40, HU-41, HU-45, HU-49, HU-57
- **Andrea López (71 SP):** HU-07, HU-08, HU-09, HU-12, HU-13, HU-14, HU-23, HU-28, HU-32, HU-34, HU-42, HU-43, HU-46, HU-51, HU-55, HU-59, HU-60
- **Luis Suárez (69 SP):** HU-10, HU-11, HU-18, HU-20, HU-24, HU-26, HU-30, HU-38, HU-39, HU-44, HU-47, HU-52, HU-53, HU-58

## 5. Product Backlog: historias de usuario

### Sprint 1 (24/09 – 03/10): Acceso, usuarios y catálogos básicos

#### HU-01. Iniciar sesión

> **Como** usuario del sistema, **quiero** iniciar sesión con mi usuario y contraseña, **para** acceder solo a las funciones que corresponden a mi rol.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles | 3 | S1 | Christian Ramírez |

**Cómo se hará:** Pantalla de inicio de sesión en React; endpoint `POST /auth/login` en Express que verifica la contraseña cifrada (bcrypt) en la tabla `usuario` y devuelve un token JWT con el rol y los permisos.

**Criterios de aceptación:**
- [x] Con credenciales correctas el sistema abre la pantalla inicial de mi rol.
- [x] Con credenciales incorrectas muestra un mensaje de error genérico y permite reintentar.
- [x] Un usuario desactivado no puede iniciar sesión.
- [x] La contraseña nunca se guarda ni se devuelve en texto plano.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 02 a `main`. La parte backend está en `specs/acceso-y-seguridad/01-hu-01-login.md` (`POST /auth/login`, bloqueo por intentos, bitácora y middleware `autenticar`) y la parte frontend en `specs/acceso-y-seguridad/02-hu-01-login-frontend.md` (proyecto de React, pantalla de inicio de sesión, sesión en `sessionStorage` y página `/inicio` provisional), verificada contra la API real el 2026-10-19. La "pantalla inicial de mi rol" es por ahora la página `/inicio` provisional; la pantalla propia de cada rol llega con HU-11.

**Nota (2026-10-22, spec 10):** el aviso de cuenta bloqueada pasó del Alert rojo a un modal "Usuario bloqueado" con el mensaje "Su usuario ha sido bloqueado. Contáctese con su administrador de DDRISS o intente de nuevo en 15 minutos.", que arma el backend con `MINUTOS_BLOQUEO`. El campo de contraseña del login usa `CampoContrasena` (HU-03). Si el administrador restablece la contraseña de una sesión abierta (HU-63), esa sesión vuelve al login con un aviso. Detalle en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`.

#### HU-02. Cerrar sesión y expiración de la sesión

> **Como** usuario del sistema, **quiero** cerrar mi sesión y que el sistema la cierre solo tras un tiempo de inactividad, **para** evitar que otra persona use mi cuenta en un equipo compartido.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles | 2 | S1 | Christian Ramírez |

**Cómo se hará:** Botón de cierre en la barra de navegación; endpoint `POST /auth/logout`; el token tiene tiempo de vida limitado y el frontend redirige al inicio de sesión cuando expira.

**Criterios de aceptación:**
- [x] Al cerrar sesión se elimina el token y vuelvo a la pantalla de inicio de sesión.
- [x] Con un token vencido, cualquier petición responde 401 y el frontend pide iniciar sesión de nuevo.
- [x] El inicio y el cierre de sesión quedan en la bitácora.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 03 a `main`. Backend y frontend van en un solo spec, `specs/acceso-y-seguridad/03-hu-02-cerrar-sesion.md`: `POST /auth/logout` (protegido con `autenticar`, registra `LOGOUT` con el motivo `MANUAL` o `INACTIVIDAD`), cierre por 30 minutos de inactividad, cierre al vencer el JWT, manejo global del 401 y aviso informativo en `/login`. Verificado contra la API real el 2026-10-19. El botón "Cerrar sesión" está en el encabezado del layout desde HU-11 (spec 06).

Ajuste del sprint 3, backend (`specs/acceso-y-seguridad/27-hu-02-sesiones-backend.md`): ya no se acepta el riesgo del token no revocable. El servidor guarda cada sesión en la tabla `sesion` (v0.10), con una sola abierta por usuario: un inicio de sesión nuevo cierra la anterior, y el JWT (2 h) lleva el id de su sesión, que `autenticar` revisa en cada petición. Cerrar sesión, restablecer la contraseña, desactivar la cuenta y cambiar el rol, el establecimiento o el municipio cierran la sesión en el servidor. `POST /auth/refrescar` renueva el JWT con un refresh token en una cookie `HttpOnly` hasta una jornada de 8 h, y una sesión sin peticiones por 30 minutos deja de servir también en el servidor.

Ajuste del sprint 3, frontend (`specs/acceso-y-seguridad/28-hu-02-sesiones-frontend.md`): el JWT vive en memoria y no en `sessionStorage`; al recargar o abrir otra pestaña, la sesión se recupera con `POST /auth/refrescar` y la cookie, sin pedir el login y sin perder la dirección. El token se renueva solo antes de vencer hasta el fin de la jornada, y un latido evita que el servidor dé por inactiva una sesión en la que se escribe sin guardar. La inactividad se cuenta entre todas las pestañas, cada cierre muestra el mensaje del servidor (reemplazada, inactiva, jornada terminada…), y otra cuenta que entra en el mismo navegador devuelve al login a las demás pestañas. Cambiar la propia contraseña ya no cierra la sesión. La cookie dura 1 h más que la jornada para que el aviso de jornada terminada llegue al navegador. Verificado contra la API real el 2026-10-29.

#### HU-03. Cambiar mi contraseña

> **Como** usuario del sistema, **quiero** cambiar mi contraseña indicando la actual, y que el sistema me obligue a cambiar la contraseña temporal que me dieron, **para** mantener mi cuenta segura.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles | 2 | S1 | Kenneth García |

**Cómo se hará:** Pantalla de cambio de contraseña en React, a la que se llega desde el encabezado y, de forma obligatoria, después del login cuando la cuenta tiene `debe_cambiar_contrasena = TRUE`. Endpoint del módulo `auth` (nombre por definir en su spec; por ejemplo, `POST /auth/contrasena`) que valida la contraseña actual, aplica la política de fortaleza y guarda el nuevo hash en `usuario` con `debe_cambiar_contrasena = FALSE`. El login devuelve `debeCambiarContrasena`, y `revisarCuenta` (dentro de `autenticar`) rechaza el resto de la API mientras la cuenta deba cambiar la contraseña. La fortaleza se mide con `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common` y `@zxcvbn-ts/language-es-es` en el backend (validación obligatoria) y en el frontend (medidor); son dependencias nuevas y requieren autorización en el spec. Componente propio `CampoContrasena`, con un botón para ver la contraseña mientras se mantiene presionado, que después reutilizan el login y las demás pantallas con contraseñas.

**Criterios de aceptación:**
- [x] Si la contraseña actual no coincide, el cambio se rechaza.
- [x] La nueva contraseña tiene al menos 12 caracteres y como máximo 72 bytes (límite de bcrypt), obtiene al menos 3 de 4 en zxcvbn y no contiene mi nombre de usuario, mis nombres ni mis apellidos. No se exigen mayúsculas, números ni símbolos. El backend valida la regla aunque el frontend también la revise.
- [x] La nueva contraseña no puede ser igual a la actual.
- [x] Mientras escribo la nueva contraseña, veo un medidor de fortaleza y el motivo por el que todavía no se acepta.
- [x] En los campos de contraseña puedo ver lo que escribo mientras mantengo presionado un botón (con el ratón, con el dedo o con la tecla Espacio), y se oculta al soltarlo.
- [x] Después del cambio, puedo iniciar sesión solo con la nueva contraseña, y la cuenta queda con `debe_cambiar_contrasena = FALSE`.
- [x] Si mi cuenta debe cambiar la contraseña, al iniciar sesión el sistema me lleva a la pantalla de cambio y no puedo abrir otras pantallas. El backend responde 403 `CAMBIO_CONTRASENA_REQUERIDO` a cualquier endpoint protegido, salvo el cambio de contraseña, `POST /auth/logout` y `GET /auth/yo`.
- [x] El cambio queda en la bitácora sin la contraseña actual ni la nueva.

**Ajustes de la asesoría (2026-10-21):** la historia pasó de "cambiar mi contraseña" a incluir también el cambio obligatorio de la contraseña temporal (controlado en el backend), la política de fortaleza con zxcvbn (antes eran 8 caracteres) y el campo para ver la contraseña. Se trabaja antes que el spec A (seguridad de cuentas, hoy `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`; su origen está resumido en HU-62) y el spec B de `docs/SPECS/PROPUESTA_SPEC_B_DATOS_DEL_EMPLEADO.md`, que dependen de ella. Los story points se pueden reestimar al escribir su spec.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 09 a `main`. Backend y frontend en `specs/acceso-y-seguridad/09-hu-03-cambiar-contrasena.md`. El endpoint es `POST /auth/contrasena`, sin permiso (como el logout): una contraseña actual incorrecta responde 422 y no cuenta para el bloqueo; el cambio queda en la bitácora con la acción nueva `CAMBIO_CONTRASENA`. El login devuelve `debeCambiarContrasena` (no va en el JWT) y `autenticar` lo lee de la base en cada petición; `GET /auth/yo` sigue sin programar, así que hoy solo el cambio y el logout quedan exentos del 403. Tras el cambio, la sesión se cierra y el login pide entrar con la nueva. Pantalla `/cuenta/contrasena`: sola y sin menú si el cambio es obligatorio, o dentro del Layout desde el botón "Cambiar contraseña" del encabezado. `CampoContrasena` solo se usa en esa pantalla; el login y el registro lo adoptan en el spec A. Se agregaron `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common` y `@zxcvbn-ts/language-es-es` al backend y al frontend. Verificado contra la API real el 2026-10-21 con la cuenta "Prueba HU-03" (`prueba.hu03`, rol Revisor), que queda activa en la base de prueba.

#### HU-04. Registrar personal y crear su cuenta

> **Como** administrador, **quiero** registrar los datos de un empleado y, si lo necesita, crearle una cuenta con un rol, **para** que el personal autorizado pueda usar el sistema.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S1 | Christian Ramírez |

**Cómo se hará:** Pantalla de usuarios en React; endpoints `POST /empleados` y `POST /usuarios`; tablas `empleado` y `usuario` (relación 1:1, el empleado puede existir sin cuenta).

**Criterios de aceptación:**
- [x] Puedo registrar un empleado con su establecimiento y municipio.
- [x] Puedo crear una cuenta ligada a ese empleado con un rol de los 5 existentes.
- [x] No se permiten dos cuentas con el mismo nombre de usuario ni dos cuentas para el mismo empleado.
- [x] Solo el rol AUTORIDAD puede quedar sin DDRISS asignada.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 07 a `main`. Backend y frontend en `specs/usuarios/07-hu-04-registrar-personal.md`: `POST /empleados` y `POST /usuarios` (con bitácora, sin devolver ni registrar la contraseña), solo para el Administrador (permisos `EMPLEADO_CREAR` y `USUARIO_CREAR` en `05_permisos_mysql.sql`); el empleado queda siempre en la DDRISS del administrador, con establecimiento el municipio se toma de él, y una cuenta `ESTABLECIMIENTO` exige establecimiento. Pantalla `/usuarios/nuevo` (botón "Registrar personal" en `/usuarios`), que crea al empleado y, si se pide, su cuenta; si falla solo la cuenta, se reintenta sin volver a crear al empleado. Para el formulario se agregaron las lecturas mínimas de `GET /roles`, `/ddriss`, `/municipios` y `/establecimientos` (ver HU-08 y HU-09). Verificado contra la API real el 2026-10-21. La autoridad nacional (sin DDRISS) se sigue creando con `npm run crear-usuario`, y obligar a cambiar la contraseña temporal es HU-03.

**Nota (2026-10-22, spec 10):** la contraseña temporal ya no la escribe el administrador. `POST /usuarios` la genera (12 caracteres de un alfabeto sin caracteres que se confunden, que cumplen la política de HU-03), la devuelve una sola vez en `contrasenaTemporal` y responde 400 si el cuerpo la trae. "Registrar personal" ya no tiene campos de contraseña: al crear la cuenta muestra un diálogo con la contraseña y un botón para copiarla. La bitácora `CREAR` no la guarda. Detalle en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`.

**Nota (2026-10-22, spec 11):** ajuste pedido en la asesoría del 2026-10-21 para no registrar dos veces a la misma persona y validar cómo se escriben los datos. El código de empleado se reemplazó por el **CUI del DPI**, obligatorio al registrar: se guarda solo su huella HMAC-SHA256 (`empleado.cui_hmac`, modelo v0.9), nunca el número, y un CUI repetido responde 409 `CUI_DUPLICADO`. Se valida que tenga 13 dígitos, el dígito verificador y un departamento entre 01 y 22. El **correo** pasa a ser obligatorio (de cualquier dominio) y no se repite. Nombres, apellidos, cargo, teléfono, correo y nombre de usuario se validan con las reglas de `validaciones/campos.js`, iguales en el backend y en el frontend: el teléfono se guarda como `NNNN-NNNN`, el correo en minúsculas, y el nombre de usuario lleva de 4 a 50 caracteres en minúsculas, números, punto, guion o guion bajo. "Registrar personal" muestra el error debajo de cada campo y no deja enviar mientras haya uno. Detalle en `specs/usuarios/11-fix-validacion-campos-empleado-y-cui.md`.

#### HU-05. Editar, desactivar y restaurar usuarios

> **Como** administrador, **quiero** editar, desactivar y restaurar cuentas de usuario, **para** mantener actualizado el acceso del personal sin borrar su historial.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S1 | Kenneth García |

**Cómo se hará:** Acciones en el listado de usuarios; endpoint `PATCH /usuarios/{id}`; la desactivación es lógica (campo de estado), no se elimina el registro.

**Criterios de aceptación:**
- [x] Puedo cambiar el rol o los datos de una cuenta.
- [x] Una cuenta desactivada no puede iniciar sesión, pero sus acciones pasadas siguen visibles en la bitácora.
- [x] Puedo restaurar una cuenta desactivada.
- [x] Cada cambio queda registrado en la bitácora con el usuario que lo hizo.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 08 a `main`. Backend y frontend en `specs/usuarios/08-hu-05-editar-desactivar-restaurar-usuarios.md`. El contrato separó el `PATCH /usuarios/{id}` previsto en tres endpoints, uno por permiso: `PATCH /usuarios/{id}` (solo el rol, `USUARIO_EDITAR`), `POST /usuarios/{id}/desactivar` y `/restaurar` (`USUARIO_DESACTIVAR`), más `PATCH /empleados/{id}` para los datos del empleado (`EMPLEADO_EDITAR`), todos solo para el Administrador. La desactivación es lógica y solo de la cuenta (`usuario.activo`); restaurar también quita el bloqueo por intentos. El administrador no puede cambiar su propio rol ni desactivarse, y una cuenta desactivada no se edita hasta restaurarla. `autenticar` revisa la cuenta en cada petición, así que una sesión abierta se cierra si la cuenta se desactiva (401 `CUENTA_DESACTIVADA`) o si cambian su rol, establecimiento o municipio (401 `SESION_DESACTUALIZADA`). Pantallas: tabla de cuentas en `/usuarios` con Editar, Desactivar (con confirmación) y Restaurar, y `/usuarios/:id/editar`. Para la tabla se agregó un `GET /usuarios` mínimo (ver HU-07). Verificado contra la API real el 2026-10-21 con la cuenta "Prueba HU-05" (`prueba.hu05`, rol Revisor), que queda activa en la base de prueba.

**Nota (2026-10-22, spec 11):** al editar un empleado, `PATCH /empleados/{id}` valida solo los campos que llegan, así que un dato viejo que no cumple las reglas nuevas no impide cambiar otro. El correo y el CUI no se pueden borrar. Los empleados que ya existían quedaron sin CUI (el 07 vació los códigos de empleado): se les puede registrar al editarlos. Si ya tienen CUI, la pantalla muestra "Registrado" y el botón "Reemplazar CUI", nunca el número. La bitácora no guarda el CUI ni su huella; registra `cuiRegistrado` y, al reemplazarlo, `cuiReemplazado: true`. Detalle en `specs/usuarios/11-fix-validacion-campos-empleado-y-cui.md`.

#### HU-06. Control de acceso por permiso y ámbito

> **Como** administrador, **quiero** que cada función del sistema exija su propio permiso y que los roles agrupen esos permisos, **para** que nadie pueda ver o modificar información que no le corresponde y para poder dar o quitar funciones a un rol sin cambiar el sistema.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S1 | Kenneth García |

**Cómo se hará:** Tablas `permiso` (un código por función, con la forma `ENTIDAD_ACCION`, por ejemplo `REPORTE_APROBAR`) y `rol_permiso`; middleware de Express `requierePermiso(codigo)` en cada ruta, que lee los permisos del token; utilidades de ámbito (establecimiento o DDRISS) para las consultas; y una guardia que impide escrituras al rol `AUTORIDAD`. La matriz de qué rol tiene qué permiso no se fija aquí: cada historia crea los permisos de sus endpoints y los asigna.

**Criterios de aceptación:**
- [x] Cada endpoint protegido declara el código de permiso que exige, en su ruta y en `openapi.yaml`.
- [x] Una petición sin ese permiso responde 403, aunque el rol tenga otros permisos del mismo módulo.
- [x] Asignar o quitar un permiso a un rol en `rol_permiso` cambia el acceso desde el siguiente inicio de sesión, sin cambiar el código.
- [x] El personal de establecimiento solo ve los recursos de su establecimiento y el resto de los roles solo los de su DDRISS; un recurso fuera de ese ámbito responde 404.
- [x] La autoridad tiene acceso de solo consulta, aunque por error se le asigne un permiso de escritura.
- [x] El mecanismo se prueba con al menos un caso permitido y uno denegado; cada historia posterior agrega las pruebas de los permisos de sus propios endpoints.

**Avance:** criterios cumplidos a nivel de mecanismo; queda terminada al integrar el spec 04 a `main`. Está en `specs/acceso-y-seguridad/04-hu-06-permisos-por-rol.md`: middleware `requierePermiso(codigo)` (403 `SIN_PERMISO`, con la guardia de solo consulta de `AUTORIDAD`), utilidades de ámbito `filtroAlcance` y `verificarAlcance` (404 `NO_ENCONTRADO`), catálogo idempotente `backend/db/05_permisos_mysql.sql`, convención `x-permiso` y respuesta `SinPermiso` en el contrato, y `tienePermiso()` en `useSesion()`. Verificado contra la base de prueba el 2026-10-20: al quitar `POBLACION_REGISTRAR` al Administrador el siguiente inicio de sesión recibe 403, y al correr el 05 vuelve a recibir 200. Todavía no existe ningún endpoint de negocio: los criterios 1 y 4 se aplican en cada historia que cree endpoints (declarar `x-permiso`, usar `requierePermiso` y filtrar con las utilidades de ámbito). La matriz de permisos por rol no está definida; la pantalla para gestionarla es HU-61.

#### HU-07. Consultar el listado de usuarios

> **Como** administrador, **quiero** ver el listado de usuarios con búsqueda y filtros por rol, establecimiento y estado, **para** encontrar rápidamente una cuenta para revisarla o modificarla.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 2 | S1 | Andrea López |

**Cómo se hará:** Tabla paginada en React; endpoint `GET /usuarios` con parámetros de filtro y paginación.

**Criterios de aceptación:**
- [x] Puedo buscar por nombre o usuario.
- [x] Puedo filtrar por rol, establecimiento y activo/inactivo.
- [x] El listado se página y nunca muestra contraseñas.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 12 a `main`. Backend y frontend en `specs/usuarios/12-hu-07-listado-usuarios.md`. `GET /usuarios` (permiso `USUARIO_CONSULTAR`, sin permisos nuevos) filtra y pagina en el servidor con `busqueda` (nombre completo o nombre de usuario, sin distinguir mayúsculas ni tildes; `%`, `_` y `\` se buscan como texto), `rolId`, `establecimientoId` (un id o `ninguno` para la sede de la DDRISS), `estado` (`ACTIVA`, `DESACTIVADA` o `BLOQUEADA`; las bloqueadas también salen en `ACTIVA` con su Badge "Bloqueada"), `pagina` y `porPagina` (1 a 100, por defecto 20). Responde `{ elementos, total, pagina, porPagina }`, la forma que deben repetir los demás listados paginados; un parámetro inválido, desconocido o repetido responde 400 y una página fuera de rango responde 200 vacía con el total. La pantalla `/usuarios` tiene la barra de filtros (la búsqueda espera 300 ms), el pie con "Mostrando X a Y de Z", 10, 20 o 50 filas por página y la paginación, y guarda todo en la URL. Verificado contra la API real el 2026-10-22: búsqueda, filtros combinados, 10 filas por página, vuelta desde "Editar" con Atrás conservando los filtros, página fuera de rango y los 400.

**Nota (2026-10-21, spec 07):** la página `/usuarios` ya existe (`frontend/src/paginas/usuarios/PaginaUsuarios.jsx`, permiso `USUARIO_CONSULTAR`) y solo tiene el botón "Registrar personal", que lleva a `/usuarios/nuevo`. A esta historia le falta agregarle el listado y `GET /usuarios`, sin mover el formulario de registro.

**Nota (2026-10-21, spec 08):** HU-05 agregó una versión mínima del listado: `GET /usuarios` (permiso `USUARIO_CONSULTAR`) devuelve todas las cuentas de la DDRISS del usuario, activas y desactivadas, como un arreglo de `UsuarioDetalle` sin parámetros, y `/usuarios` las muestra en una tabla con las acciones Editar, Desactivar y Restaurar. A esta historia le faltan la búsqueda por nombre o usuario, los filtros por rol, establecimiento y estado, y la paginación. Si la respuesta pasa a ser paginada, hay que ajustar `PaginaUsuarios.jsx`, que es la única que la consume.

#### HU-08. Gestionar el catálogo territorial

> **Como** administrador, **quiero** consultar los departamentos, municipios, DDRISS y distritos de salud, **para** que la producción y los indicadores se asignen al territorio correcto.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S1 | Andrea López |

**Cómo se hará:** Tablas `departamento`, `municipio`, `ddriss` y `distrito_salud`; carga inicial con los 30 municipios de San Marcos y el registro 9999 «Migrantes / fuera de San Marcos»; endpoint `GET /municipios`.

**Criterios de aceptación:**
- [x] El catálogo trae cargados los 30 municipios de San Marcos.
- [x] Existe el registro especial «Migrantes / fuera de San Marcos» (9999), que también se usa para procedencia desconocida.
- [x] Puedo registrar y editar distritos de salud ligados a un municipio.
- [x] No puedo eliminar un municipio que ya tiene producción registrada.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 13 a `main`. Backend y frontend en `specs/catalogos/13-hu-08-catalogo-territorial.md`. Hay dos diferencias con la historia, porque mandan `AGENTS.md` y el modelo. Primera: los municipios son de solo consulta (regla 6), así que no hay ninguna ruta para borrarlos, crearlos ni editarlos, y el último criterio se cumple porque la ruta no existe. Segunda: "editar" un distrito es solo cambiarle el nombre; el código y el municipio no cambian, y para otro municipio se desactiva el distrito y se registra otro. `GET /municipios` suma `alcance=procedencia` (agrega el 9999 y los municipios de los establecimientos externos, como Coatepeque), `incluirInactivos` y `departamentoNombre`; sin parámetros responde lo mismo que antes. Distritos: `GET`/`POST /distritos`, `PATCH /distritos/{id}` (nombre) y `POST /distritos/{id}/desactivar` y `/reactivar`, con los permisos `DISTRITO_CONSULTAR`, `DISTRITO_CREAR` y `DISTRITO_EDITAR`. El backend genera el código `DS-{INE}-{NN}`. Un nombre repetido en el municipio responde 409, igual que desactivar un distrito con establecimientos activos. La pantalla es la pestaña «Territorio» de `/configuracion` (`CONFIGURACION_CONSULTAR`). Verificado contra la API real el 2026-10-22: se registró `DS-1207-02` en Tacaná y se renombró, desactivó y reactivó, con sus cuatro filas en la bitácora; el nombre duplicado dio 409 dentro del diálogo; "Desactivar" quedó deshabilitado en `DS-1201`, que tiene establecimientos activos; y los parámetros inválidos dieron 400. El distrito de prueba quedó desactivado.

**Avance (2026-10-20):** los códigos INE de los 30 municipios de la semilla (`backend/db/01_modelo_relacional_mysql.sql`, 1201 a 1230) se verificaron el 2026-10-20 contra los P-codes del COD-AB de Guatemala de OCHA (GT1201 a GT1230), y coinciden en código y nombre; Coatepeque también coincide (GT0920). Queda resuelta la nota "verificar códigos contra el catálogo INE y el GeoJSON" para los municipios de San Marcos. Ese mismo archivo es la base del GeoJSON del mapa (HU-42).

**Nota (2026-10-21, spec 07):** `GET /municipios` y `GET /ddriss` ya existen en versión mínima, de solo lectura y filtradas por ámbito (`backend/src/modulos/catalogos/`, permisos `MUNICIPIO_CONSULTAR` y `DDRISS_CONSULTAR`, hoy solo del Administrador), porque las necesita el formulario de HU-04. Esta historia los amplía en lugar de crearlos de nuevo. `GET /municipios` devuelve los municipios activos del departamento sede de la DDRISS del usuario (todos para la autoridad nacional) y ya no tiene el parámetro `jurisdiccion` ni el campo `esJurisdiccion`, que quedaron obsoletos con el modelo v0.5.

**Nota (2026-11-26, spec 77, ajuste):** los municipios dejan de ser de solo consulta. El Administrador los registra, renombra, desactiva y reactiva desde la tarjeta «Municipios» de Territorio (`POST /municipios`, `PATCH /municipios/{id}` y `POST /municipios/{id}/desactivar` y `/reactivar`, con los permisos `MUNICIPIO_CREAR` y `MUNICIPIO_EDITAR`), eligiendo uno de los 22 departamentos del INE (`GET /departamentos`, sembrados con `14_departamentos_mysql.sql`). Sirve para un municipio nuevo de San Marcos o para uno de otro departamento donde haya un establecimiento externo. El código INE tiene 4 dígitos que empiezan con el del departamento (422 si no) y no se repite (409), y el nombre no se repite en el departamento. El código y el departamento no cambian, y el `9999` no se renombra ni se desactiva. Desactivar responde 409 si el municipio tiene distritos o establecimientos activos o está en una red activa; el personal no lo impide. Un municipio no se borra: sigue sin haber ruta para eso. Un municipio de fuera entra en la procedencia solo cuando tiene un establecimiento de la DDRISS, y la pantalla Territorio pasó a `alcance=todos` para mostrarlo apenas se registra. Un municipio nuevo no se dibuja en el mapa, porque no tiene forma en el GeoJSON. Verificado contra la API real el 2026-11-26 como Administrador: se registró, renombró, desactivó y reactivó el `0999` «Prueba manual SPEC 77 editada» (Quetzaltenango); un prefijo de otro departamento dio 422 y un código repetido 409 dentro del diálogo; desactivar Coatepeque dio 409; y un establecimiento externo en el `0999` lo sumó a la procedencia. El municipio (id 373) y el establecimiento `PS-0999-01` (id 1046) quedaron inactivos en Aiven.

#### HU-09. Gestionar establecimientos e instituciones

> **Como** administrador, **quiero** registrar, editar y desactivar establecimientos de salud e instituciones, **para** que cada reporte quede ligado a quien lo produjo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S1 | Andrea López |

**Cómo se hará:** Pantalla de establecimientos; endpoints `GET/POST /establecimientos` y `PATCH /establecimientos/{id}`; tablas `establecimiento` (marcas `reporta_5c`, `solo_cobertura` y `es_externo`) y `tipo_establecimiento` (CS, CAP, CAIMI, puesto, CC, CM, hospital, institución).

**Criterios de aceptación:**
- [x] Puedo registrar un establecimiento con tipo, municipio, distrito, dirección, teléfono, correo y contacto.
- [x] Puedo marcar qué establecimientos envían el 5C (31: el que centraliza cada municipio y el Hospital de San Marcos).
- [x] Puedo marcar un establecimiento cuya producción solo cuenta para cobertura (Hospital de San Marcos) y uno externo (por ejemplo, el de Coatepeque).
- [x] Un establecimiento desactivado no puede crear reportes nuevos. (Se cumplió en HU-19, spec 22.)
- [x] Puedo filtrar el listado por municipio y tipo.

**Avance:** criterios cumplidos, salvo el de los reportes nuevos, que pasa a HU-19; queda terminada al integrar el spec 14 a `main`. Backend y frontend en `specs/catalogos/14-hu-09-establecimientos.md`. Hay cuatro diferencias con la historia, porque mandan `AGENTS.md` y el modelo. Primera: "un establecimiento desactivado no puede crear reportes nuevos" depende de `POST /reportes`, que todavía no existe; el criterio pasa a HU-19, y este spec garantiza que el establecimiento quede inactivo y no aparezca en los formularios que piden `activo=true`. Segunda: editar es solo cambiar el nombre, la dirección, el teléfono, el correo, el contacto y las marcas; el código no se renombra (regla 6), y el tipo, el municipio y el distrito no cambian (para eso se desactiva y se registra otro). Tercera: desactivar y reactivar van en `POST /establecimientos/{id}/desactivar` y `/reactivar`, no en el `PATCH`. Cuarta: `es_externo` no es una casilla: lo deduce el backend del departamento del municipio. Endpoints: `GET /establecimientos` (más campos, filtro `tipoEstablecimientoId`), `GET`/`PATCH /establecimientos/{id}`, `POST /establecimientos`, `GET /tipos-establecimiento` y `GET /municipios?alcance=todos`, con los permisos `ESTABLECIMIENTO_CREAR`, `ESTABLECIMIENTO_EDITAR` y `TIPO_ESTABLECIMIENTO_CONSULTAR`. El backend genera el código `{TIPO}-{INE}-{NN}`. Un nombre repetido en el municipio responde 409, igual que desactivar un establecimiento con cuentas activas; `reporta5c` o `soloCobertura` sin `reportaProduccion` responden 422. La pantalla es la pestaña «Establecimientos» de `/configuracion`, con subrutas para registrar y editar. Verificado contra la API real el 2026-10-23: la pestaña mostró los 40 establecimientos de la semilla y "Envían el 5C: 31"; se registraron `PS-1209-36` en Tajumulco y `CS-0920-01` en Coatepeque (externo, sin distrito); se editó el contacto del externo y se desactivó y reactivó, con sus filas en la bitácora; "Desactivar" quedó deshabilitado en `CS-1201`, que tiene cuentas; y el desactivado no apareció en `/usuarios/nuevo`. Los dos establecimientos de prueba quedaron desactivados.

**Nota (2026-10-25, spec 22):** el criterio de los reportes nuevos se cumplió en HU-19: `POST /reportes` responde 409 `ESTABLECIMIENTO_INACTIVO` si el establecimiento de la cuenta está desactivado, y 422 `ESTABLECIMIENTO_NO_REPORTA` si no tiene `reporta_5c`.

**Nota (2026-10-21, spec 07):** `GET /establecimientos` ya existe en versión mínima, de solo lectura (`backend/src/modulos/catalogos/`, permiso `ESTABLECIMIENTO_CONSULTAR`, hoy solo del Administrador), porque lo necesita el formulario de HU-04. Devuelve los campos del contrato, filtrados por ámbito con `filtroAlcance`, y acepta `municipioId` y `activo`. Esta historia lo amplía (filtro por tipo, alta y edición) en lugar de crearlo de nuevo.

#### HU-10. Gestionar vacunas y dosis

> **Como** administrador, **quiero** registrar las vacunas y sus dosis, indicando cuál completa el esquema y cuál es trazadora, **para** que el formulario y los indicadores usen el catálogo vigente.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S1 | Luis Suárez |

**Cómo se hará:** Tablas `vacuna` y `dosis` (campos `completa_esquema` y `es_trazadora`); endpoints `GET/POST /vacunas`; carga inicial según el Registro Único de Vacunación (21 vacunas; Polio agrupa IPV y OPV y Hexavalente reemplaza a Pentavalente).

**Criterios de aceptación:**
- [x] Puedo agregar una vacuna nueva sin cambiar el código del sistema.
- [x] Cada dosis tiene un orden y un tipo (primera, segunda, refuerzo, etc.).
- [x] Puedo marcar qué dosis completa el esquema (la última dosis sin contar refuerzos). (La calcula el sistema; ver el avance.)
- [x] Una vacuna desactivada ya no aparece en reportes nuevos, pero sí en los históricos. (Se cumplió en HU-19, spec 22.)

**Avance:** criterios cumplidos, salvo el de los reportes nuevos, que pasa a HU-19 y HU-20; queda terminada al integrar el spec 15 a `main`. Backend y frontend en `specs/catalogos/15-hu-10-vacunas-y-dosis.md`. Hay cinco diferencias con la historia, porque mandan `AGENTS.md` y el modelo. Primera: `dosis` no tiene columna `tipo` y el modelo no cambia; el tipo sale del código, que genera el backend: `UNICA`, `D{n}` (dosis) o `R{n}` (refuerzo), y el `orden` es el siguiente de la vacuna; un código no se reutiliza. Segunda: `completa_esquema` no se marca a mano: lo calcula el backend en cada cambio de las dosis activas (la activa `UNICA` o `DOSIS` de mayor orden o, si no hay, el último refuerzo activo, como en DPT), y la regla reproduce las marcas de las 21 vacunas de la semilla. Tercera: "una vacuna desactivada ya no aparece en reportes nuevos" depende de `POST /reportes` y del formulario, que todavía no existen; el criterio pasa a HU-19 y HU-20, y este spec garantiza que la vacuna quede inactiva sin borrar nada y no aparezca en `GET /vacunas?activa=true`. Cuarta: además de `GET/POST /vacunas` hay `GET`/`PATCH /vacunas/{id}`, `/desactivar`, `/reactivar` y rutas propias para agregar, editar, desactivar y reactivar dosis. Quinta: el Revisor (estadígrafa) tiene los mismos permisos que el Administrador (`VACUNA_CONSULTAR`, `VACUNA_CREAR`, `VACUNA_EDITAR`, y `CONFIGURACION_CONSULTAR` para ver el menú). El catálogo es nacional: no se filtra por DDRISS. Una secuencia inválida (dos `UNICA`, `UNICA` con `DOSIS` o un refuerzo antes de una dosis) responde 422; un código o nombre de vacuna repetido, o un nombre de dosis repetido en la vacuna, 409; desactivar la última dosis activa, 409. La pantalla es la pestaña «Vacunas» de `/configuracion`, con subrutas para registrar y editar. Verificado contra la API real el 2026-10-23: la pestaña mostró las 21 vacunas de la semilla con su marca; como Administrador se registró `PRUEBA_HU10` con D1, D2 y R1 (marca en D2), se le agregó D3 (la marca pasó a D3), se desactivó D3 (volvió a D2), se editó el nombre y se desactivó y reactivó la vacuna, con los filtros puestos al volver; como Revisor, Configuración mostró solo «Vacunas» y se editó la descripción. La bitácora tiene una fila por operación, más las `ACTUALIZAR` de D2 por la marca. La vacuna de prueba quedó desactivada.

**Nota (2026-10-25, spec 22):** el criterio de los reportes nuevos se cumplió en HU-19 para las vacunas: el reporte fija al crearse sus vacunas activas con la versión de esquema de ese mes (`reporte_vacuna`), así que una vacuna desactivada después sigue en los reportes anteriores y no entra en los nuevos. Las dosis inactivas pasan a HU-20: se ocultan en el formulario salvo que el reporte ya tenga cantidades de esa dosis.

**Nota (2026-10-25, spec 23):** la parte de las dosis se cumplió en HU-20: una dosis inactiva no aparece en el formulario de un reporte, y el `PUT` de captura la rechaza, salvo que ese reporte ya tenga filas de ella.

#### HU-11. Navegación y pantalla inicial según el rol

> **Como** usuario del sistema, **quiero** ver un menú y una pantalla inicial con solo las opciones de mi rol, **para** trabajar sin distracciones ni opciones que no puedo usar.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles | 3 | S1 | Luis Suárez |

**Cómo se hará:** Layout en React con barra de navegación que se arma con los permisos del token; rutas protegidas; menú con el componente Sidebar de shadcn/ui y paleta en azules y celestes del MSPAS (azul marino #2c4660, celeste #5aa0d0) definida en las variables del tema.

**Criterios de aceptación:**
- [x] Cada rol ve solo las opciones de menú que le corresponden.
- [x] Si escribo la dirección de una pantalla sin permiso, el sistema me redirige.
- [x] La pantalla inicial es ligera; las gráficas están en pantallas propias del menú.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 06 a `main`. Un solo spec, `specs/plataforma/06-hu-11-navegacion-por-rol.md`: layout con el Sidebar de shadcn y encabezado (usuario, nombre del rol y "Cerrar sesión"); las 12 opciones del menú están en `frontend/src/componentes/layout/opcionesMenu.js`, cada una con un permiso **provisional**, y se muestran o se bloquean con `tienePermiso` (sin el permiso, la ruta redirige a `/inicio`); las opciones sin pantalla muestran "En construcción". La pantalla inicial se elige por el rol, con tarjetas todavía sin datos y accesos rápidos filtrados por permiso, sin gráficas. El login devuelve también `rolNombre`. Como ningún permiso de pantalla existe aún en `05_permisos_mysql.sql`, con la sesión real todos los roles ven por ahora solo "Inicio"; el filtrado por permiso se comprobó con pruebas sobre sesiones simuladas, y el resto contra la API real el 2026-10-20. Cada spec de pantalla confirma su código, lo crea en el 05 y pone su página en `opcionesMenu.js`.

Ajuste del sprint 3 (`specs/configuracion/30-publicar-con-vista-previa-y-menu-administracion.md`): «Configuración» y «Usuarios» pasan a un menú desplegable «Administración» en el sidebar, con nueve hijos (Usuarios, Territorio, Establecimientos, Vacunas, Dimensiones, Esquemas, Periodos, Población y Roles y permisos). Cada hijo es una pantalla con su ruta bajo `/administracion` y aparece solo con todos sus permisos (los catálogos piden además `CONFIGURACION_CONSULTAR`, como antes la página de configuración); si no se ve ningún hijo, el padre no aparece. Ya no hay pestañas en `/configuracion`. El padre se despliega al entrar en un hijo o en sus subrutas, las migas y el título dicen «Administración › {hijo}», los accesos rápidos del Inicio muestran los hijos y las rutas viejas (`/configuracion?pestana=…`, `/configuracion/…`, `/usuarios…`, `/permisos`) llevan a las nuevas. El criterio «Cada rol ve solo las opciones de menú que le corresponden» se sigue cumpliendo, también dentro del padre. Verificado contra la API real el 2026-10-29: el Administrador ve ocho hijos (sin «Roles y permisos», porque su rol no tiene `PERMISO_CONSULTAR`); el Revisor, cinco (Vacunas, Dimensiones, Esquemas, Periodos y Población), y si escribe `/usuarios` termina en `/inicio`; el Personal del establecimiento no ve «Administración», y `/configuracion?pestana=vacunas` lo lleva a `/inicio`. `/configuracion?pestana=vacunas&q=…` abre `/administracion/vacunas?q=…`, y la miga y «Volver» de una subruta conservan el filtro. En móvil (360 px), elegir un hijo cierra el panel del menú.

### Sprint 2 (04/10 – 13/10): Configuración dinámica y registro de producción

#### HU-12. Gestionar periodos de reporte

> **Como** administrador, **quiero** abrir los periodos mensuales y definir su fecha límite de envío por DDRISS, **para** que los establecimientos sepan para qué mes y hasta cuándo deben reportar.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S2 | Andrea López |

**Cómo se hará:** Tablas `periodo` (calendario común) y `cierre_periodo` (estado y fecha límite por DDRISS); endpoint `GET /periodos`.

**Criterios de aceptación:**
- [x] Puedo crear los 12 periodos de un año.
- [x] Puedo definir la fecha límite de envío de cada periodo.
- [x] Un periodo cerrado no admite reportes nuevos. (Se cumplió en HU-19, spec 22.)

**Avance:** criterios cumplidos, salvo el de los reportes nuevos, que pasa a HU-19; queda terminada al integrar el spec 16 a `main`. Backend y frontend en `specs/catalogos/16-hu-12-periodos-de-reporte.md`. Hay cuatro diferencias con la historia, porque mandan `AGENTS.md` y el modelo. Primera: `cierre_periodo` no tiene un estado «programado», así que crear su fila es abrir el mes; por eso «crear los 12 periodos» (`POST /periodos { anio }`) solo agrega al calendario común (`periodo`) los meses que falten del año, sin abrir ninguno, y cada mes se abre aparte para la DDRISS del usuario con `POST /periodos/{id}/abrir { fechaLimiteEnvio }`. Los años van de 2020 al siguiente al actual (fecha de Guatemala); un año con sus 12 meses responde 409 y uno incompleto se completa. Segunda: al abrir se crea solo la fila de la DDRISS del usuario, no una por DDRISS activa como dice el comentario del script 01, que no se tocó. Tercera: la fecha límite se cambia con `PATCH /periodos/{id}` en un mes `ABIERTO` o `EN_CIERRE` (no en uno sin abrir o `CERRADO`, 409), y debe ser posterior al fin del mes (422); en `EN_CIERRE`, una fecha de hoy o posterior lo devuelve a `ABIERTO`. Cuarta: «un periodo cerrado no admite reportes nuevos» depende de `POST /reportes`, que todavía no existe; el criterio pasa a HU-19, y `GET /periodos` ya devuelve cada mes con el estado y la fecha límite de la DDRISS del usuario (`null` si no está abierto) y filtra por `anio` y `estado`. El Administrador y el Revisor tienen `PERIODO_CONSULTAR`, `PERIODO_CREAR` y `PERIODO_EDITAR`. La pantalla es la pestaña «Periodos» de `/configuracion`, con el año en `?anio=`. Verificado contra la API real el 2026-10-23: como Administrador, la pestaña mostró 2026 con el estado de la semilla; se creó 2025 (12 meses "Sin abrir", 12 filas `CREAR`); se abrió diciembre de 2025 con la fecha sugerida 10/01/2026 y se cambió a 20/01/2026; y al recargar, 2025 siguió elegido. Como Revisor, Configuración mostró «Vacunas» y «Periodos», y se cambió la fecha límite de octubre de 2026 y se devolvió a 10/11/2026, con sus filas `ACTUALIZAR`. El año 2025 quedó en el calendario.

**Nota (2026-10-25, spec 22):** el criterio de los reportes nuevos se cumplió en HU-19: `POST /reportes` solo crea en un mes `ABIERTO` en `cierre_periodo` de la DDRISS del establecimiento; uno sin abrir, `EN_CIERRE` o `CERRADO` responde 409 `PERIODO_NO_ABIERTO`. El Personal de establecimiento ya tiene `PERIODO_CONSULTAR`.

#### HU-13. Registrar la población objetivo

> **Como** administrador, **quiero** registrar la población anual de cada municipio por grupo de edad que envía el MSPAS, **para** que el sistema tenga el denominador para calcular coberturas y metas.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S2 | Andrea López |

**Cómo se hará:** Pantalla de población por año y municipio; endpoint `POST /poblaciones-objetivo`; tablas `poblacion_objetivo` y `clasificacion_poblacion` (grupos = encabezados del 5C, como «< 1 año» y «De 1 a < 6 años»).

**Criterios de aceptación:**
- [x] Puedo registrar la población por municipio, año y grupo de edad.
- [x] No se permite registrar dos veces el mismo municipio, año y grupo.
- [x] Las cantidades deben ser enteros no negativos.
- [x] Cada cambio de población queda en la bitácora.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 17 a `main`. Backend y frontend en `specs/catalogos/17-hu-13-poblacion-objetivo.md`. Hay cuatro diferencias con la historia, decididas por el equipo. Primera: en lugar de `POST /poblaciones-objetivo` se usa `PUT /poblaciones-objetivo/{municipioId}/{anio} { fuente?, grupos: { CODIGO: cantidad } }`, que crea o corrige en una sola transacción los grupos que vienen; los demás no cambian y nunca se borra una fila, así que «no registrar dos veces» lo garantizan el `UNIQUE (municipio_id, anio, clasificacion_poblacion_id)` y el `PUT`, sin un 409 por duplicado (solo hay 409 `POBLACION_EN_CONFLICTO` si dos guardados del mismo grupo chocan). Segunda: solo se registra la población de los años con al menos un mes en el calendario de periodos (422 `ANIO_SIN_PERIODOS`) y de los municipios activos del departamento sede de la DDRISS, sin el `9999` ni los externos como Coatepeque (404). Tercera: la cantidad es un entero de 0 a 9 999 999 (`validarCantidadPoblacion` en los dos `campos.js`); se puede guardar solo una parte de los grupos, y un grupo ya registrado se corrige pero no se vacía. La `fuente` es opcional; sin ella, una fila existente conserva la suya. Cuarta: el Administrador y el Revisor tienen `POBLACION_CONSULTAR` (nuevo) y `POBLACION_REGISTRAR`. `GET /poblaciones-objetivo?anio=` devuelve los 7 grupos y los municipios con su población por grupo. La bitácora deja un `CREAR` por grupo creado y un `ACTUALIZAR` por grupo cuya cantidad o fuente cambió. La pantalla es la pestaña «Población» de `/configuracion`, con el año en `?anio=` y un Dialog por municipio. Verificado contra la API real el 2026-10-23: como Administrador, la pestaña mostró 2026 con los 30 municipios y la población de la semilla; San Marcos se editó (menores de 1 año de 1,450 a 1,460, con otra fuente), se mantuvo al recargar con el año en la URL, dejar vacío un grupo registrado mostró el error, y se devolvió a la semilla. Como Revisor, Configuración mostró «Vacunas», «Periodos» y «Población», y se corrigió Tacaná y se devolvió a su valor. Cada guardado dejó sus filas `ACTUALIZAR` en la bitácora.

#### HU-14. Importar la población desde Excel

> **Como** administrador, **quiero** cargar el archivo anual de población en Excel en lugar de digitarlo, **para** ahorrar tiempo y evitar errores de digitación.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S2 | Andrea López |

**Cómo se hará:** Carga de archivo en React; endpoint que lee el Excel con ExcelJS, valida las filas y muestra una vista previa antes de guardar.

**Criterios de aceptación:**
- [x] El sistema muestra una vista previa con las filas válidas y las que tienen error.
- [x] Las filas con municipio o grupo inexistente se reportan y no se guardan.
- [x] Puedo confirmar o cancelar la importación.

**Nota (2026-10-23, spec 17):** la importación guarda con la misma lógica de `PUT /poblaciones-objetivo/{municipioId}/{anio}` (SPEC 17): solo años del calendario, municipios del departamento de la DDRISS, cantidades de `validarCantidadPoblacion`, y una fila de bitácora por grupo creado o cambiado.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 82 a `main`. Backend y frontend en `specs/catalogos/82-hu-14-importar-poblacion-desde-excel.md`. Hay tres diferencias con la historia, decididas por el equipo el 2026-11-28. Primera: **todo o nada**; con un solo error (un encabezado o un municipio que no se reconoce, un municipio que falta o se repite, una cantidad inválida o un `TOTAL` que no es la suma de las edades) no se puede confirmar, en lugar de guardar las filas válidas. Segunda: se agregaron a `clasificacion_poblacion` los 13 grupos del Excel de Estadística que faltaban (de `1_A_4` a `60_A_MAS`, `TOTAL`, `MUJERES_10_A_54`, `TOTAL_MUJERES` y `TOTAL_HOMBRES`; `10_14` se llama como el valor de `grupo_edad` que usa VPH), con el `16_grupos_poblacion_mysql.sql`: son 20. Del Excel se importan 15 grupos (`<1 año` va a `MENOR_1` y `Mujeres de 15-49 años` a `MEF_15_49`); `Embarazos Esperados` no se importa, y `NACIDOS_VIVOS`, `1_A_MENOR_2`, `4_ANIOS`, `1_A_5` y `EMBARAZADAS` se siguen registrando a mano. Tercera: un nombre de municipio que no se reconoce no es un error final; la vista previa ofrece un selector para elegirlo (`asignaciones`), y los tres nombres distintos del Excel de 2026 (Tecún Umán, San José El Rodeo y San Rafael P.C.) se reconocen solos. Rutas `POST /poblaciones-objetivo/importaciones/vista-previa` (no escribe) y `POST /poblaciones-objetivo/importaciones` (vuelve a revisar y guarda en una transacción), con `POBLACION_REGISTRAR` y el `.xlsx` tal cual en el cuerpo (hasta 2 MB). La pantalla es el botón «Importar desde Excel» de la pestaña «Población». Verificado contra la API real el 2026-11-28 con el Excel real de 2026, importado a 2010: la vista previa marcó la copia con «SN MARCOS» y la de sin Sipacapa, que no dejaron confirmar, y «Cancelar» no escribió nada; el Excel real se importó sin errores (450 grupos, una fila `CREAR` por grupo en la bitácora) y los totales por grupo cuadraron con la fila TOTAL del Excel. Después se borró lo importado de 2010.

#### HU-15. Gestionar el catálogo de dimensiones

> **Como** administrador, **quiero** definir las dimensiones de captura (grupo de edad, sexo, presentación IPV u OPV, etc.) y sus valores, **para** que cada vacuna pueda desagregarse de forma distinta sin cambiar la base de datos.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S2 | Christian Ramírez |

**Cómo se hará:** Colección `catalogo_dimensiones` en MongoDB; endpoint `GET /dimensiones`; pantalla de administración.

**Criterios de aceptación:**
- [x] Puedo crear una dimensión nueva con sus valores.
- [x] Los valores de grupo de edad coinciden con los códigos de `clasificacion_poblacion`.
- [x] No puedo borrar una dimensión que ya usa algún esquema.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 18 a `main`. Backend y frontend en `specs/configuracion/18-hu-15-catalogo-de-dimensiones.md`. Es el primer módulo que escribe en MongoDB (módulo `configuracion` del backend): cada escritura deja primero su fila en la bitácora, dentro de la transacción de MySQL, después hace un solo cambio en `catalogo_dimensiones` y al final se confirma MySQL. Hay cuatro diferencias con la historia, decididas por el equipo. Primera: nada se borra (`AGENTS.md` §5.6); «no puedo borrar» se cumple porque no se puede **desactivar** una dimensión ni un valor que usa un esquema `VIGENTE` o `BORRADOR` de cualquier territorio (409 `DIMENSION_EN_USO` / `VALOR_EN_USO`); los esquemas `HISTORICO` no lo impiden. Segunda: los valores nuevos de `grupo_edad`, la única dimensión `RANGO_EDAD`, deben ser un código de `clasificacion_poblacion` y llevar su rango en meses; los de la semilla que no coinciden (`2_4`, `10_14`) se quedan y la pantalla los marca «Sin población». Un grupo de edad nuevo es un valor de `grupo_edad`, no una dimensión, y necesita existir antes en `clasificacion_poblacion` (hoy solo por SQL). Tercera: las dimensiones nuevas son siempre `CATEGORICA`; los códigos los escribe el usuario y no cambian, como tampoco el tipo ni el rango de un valor; se editan el nombre, la descripción, la etiqueta y el orden de los valores. Cuarta: el Administrador y el Revisor tienen `DIMENSION_CONSULTAR`, `DIMENSION_CREAR` y `DIMENSION_EDITAR`. Además de `GET /dimensiones` hay `GET /dimensiones/{codigo}`, `POST`, `PATCH`, `/desactivar`, `/reactivar` y las rutas de `/valores` (agregar, editar etiqueta, ordenar, desactivar y reactivar). La pantalla es la pestaña «Dimensiones» de `/configuracion`, con el estado en `?activa=`, y las subrutas `/configuracion/dimensiones/nueva` y `/configuracion/dimensiones/:codigo/editar`. Verificado contra la API real el 2026-10-24: como Administrador, la pestaña mostró las 5 dimensiones (las 4 de la semilla y `pueblo` del 04), todas «En uso»; `grupo_edad` marcó `2_4` y `10_14` «Sin población» y «Agregar valor» solo ofreció `NACIDOS_VIVOS` y `EMBARAZADAS`. Se creó `prueba_manual_hu15`, se renombró, se le agregó un valor, se reordenó, se desactivó un valor y la dimensión, y el filtro «Inactivas» se mantuvo al recargar. Como Revisor, Configuración mostró «Vacunas», «Dimensiones», «Periodos» y «Población», y se reactivó la dimensión y se editó una etiqueta. Cada acción dejó su fila en la bitácora (8 en total).

#### HU-16. Crear el esquema de captura de una vacuna

> **Como** administrador, **quiero** definir qué dosis, dimensiones y secciones (grupos de edad) pide el formulario de cada vacuna, **para** que el formulario se adapte a cada vacuna en lugar de ser fijo como el 5C.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 8 | S2 | Christian Ramírez |

**Cómo se hará:** Editor de esquemas en React; endpoint `POST /esquemas-captura`; colección `esquemas_captura` en MongoDB con `secciones[]` y desagregación por dosis.

**Criterios de aceptación:**
- [x] Puedo elegir las dosis de la vacuna y las dimensiones de cada una.
- [x] Puedo organizar el formulario en secciones por grupo de edad.
- [x] El esquema se guarda como borrador hasta publicarlo.
- [x] El sistema rechaza un esquema que use dimensiones o dosis inexistentes.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 19 a `main`. Backend y frontend en `specs/configuracion/19-hu-16-esquema-de-captura.md`. Además de `POST /esquemas-captura` hay `GET /esquemas-captura` (una fila por vacuna con su vigente que aplica y el borrador de la DDRISS), `GET /esquemas-captura/{id}`, `PUT` y `DELETE`, con los permisos `ESQUEMA_CONSULTAR`, `ESQUEMA_CREAR` y `ESQUEMA_EDITAR`. Hay cuatro diferencias con la historia, decididas por el equipo. Primera: el Revisor tiene los mismos permisos que el Administrador, como en vacunas y dimensiones. Segunda: todo esquema que se crea es un `BORRADOR` de la DDRISS del usuario, uno por vacuna; empieza vacío o como copia del vigente que aplica (el de la DDRISS o el nacional), y descartarlo lo borra (bitácora `ELIMINAR`). Nadie crea esquemas nacionales. Tercera: este spec no publica; la vigencia la fija HU-17 y mientras tanto el borrador guarda una fecha provisional que la API no devuelve (`vigencia: null`). Cuarta: el editor arma dosis, desagregación general y por dosis, secciones y procedencia; las reglas de validación y los campos adicionales se copian de la base (o, en uno vacío, van `CAMPOS_COMPLETOS`, `DIMENSIONES_VALIDAS` y `NO_NEGATIVO`), y no se editan aquí. «Rechaza un esquema con dimensiones o dosis inexistentes» se cumple con 422 `ESQUEMA_INVALIDO`: dosis activas de la vacuna, dimensiones y valores activos del catálogo, `grupo_edad` en la desagregación de cada dosis si y solo si la vacuna lo usa, secciones coherentes (un grupo de edad distinto por sección y permitido por sus dosis, cada dosis en alguna) y combinaciones de hasta 255 caracteres; el editor muestra los mismos problemas antes de guardar. La pantalla es la pestaña «Esquemas» de `/configuracion` y las subrutas `/configuracion/esquemas/nuevo` y `/configuracion/esquemas/:id/editar`. Verificado contra la API real el 2026-10-24: como Administrador, la pestaña mostró las 21 vacunas activas, con Hexavalente v2 nacional y su borrador v3; se creó un borrador de Td copiando el vigente (R1 con su propia desagregación por edad), el editor marcó «La dosis R1 no aparece en ninguna sección.» al quitarla de las secciones, se guardó como versión 2, se editó la procedencia y se creó un borrador vacío de Varicela con la dimensión sexo (versión 1); los dos se descartaron. Como Revisor, se creó y descartó un borrador de Varicela. Cada acción dejó su fila en la bitácora (7 en total) y el borrador Hexavalente v3 del 04 no cambió.

**Nota (2026-10-23, spec 15):** Una vacuna registrada en HU-10 no tiene esquema de captura: el editor debe ofrecer las vacunas activas sin esquema vigente y solo sus dosis activas.

**Nota (2026-10-24, spec 18):** El esquema solo usa dimensiones y valores activos (`GET /dimensiones?activa=true`, SPEC 18); un esquema VIGENTE o BORRADOR impide desactivarlos. Los códigos de dimensión y de valor llegan a 30 caracteres: el esquema debe revisar que la combinación quepa en los 255 de `clave_combinacion`.

**Nota (2026-10-29, spec 31):** el esquema lleva la marca `incluir_por_defecto` (MongoDB v0.8; en la API, `incluirPorDefecto`): marcada, la vacuna entra en cada reporte nuevo del mes que cubre la versión. El editor la muestra como la casilla «Incluir en los reportes nuevos», en la tarjeta «Reportes». Un borrador vacío empieza sin marcar y una copia la hereda; un esquema anterior a la v0.8, sin el campo, cuenta como marcado, así que no hubo migración ni se tocó ninguna versión publicada. Detalle en `specs/produccion/31-vacunas-base-y-agregadas-al-reporte.md`.

#### HU-17. Versionar y publicar esquemas

> **Como** administrador, **quiero** publicar una nueva versión de un esquema con fecha de vigencia, **para** adaptarme a cambios del esquema nacional sin alterar los reportes ya capturados.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 8 | S2 | Kenneth García |

**Cómo se hará:** Endpoint `POST /esquemas-captura/{id}/publicar`; índice único parcial que permite una sola versión VIGENTE por vacuna; cada `reporte_vacuna` guarda el id y la versión del esquema usado.

**Criterios de aceptación:**
- [x] Al publicar una versión nueva, la anterior deja de estar vigente.
- [x] Los reportes ya capturados siguen mostrándose con su versión original.
- [x] Puedo consultar el historial de versiones de una vacuna.

**Nota (2026-10-24, spec 19):** Los borradores los crea el SPEC 19 (solo de la DDRISS del usuario) con una `vigencia.desde` provisional que la API no devuelve: publicar debe fijar la vigencia, volver a pasar las reglas de coherencia de `esquemas.service.js` y crear `ESQUEMA_PUBLICAR`.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 20 a `main`. Backend y frontend en `specs/configuracion/20-hu-17-publicar-esquemas.md`. Además de `POST /esquemas-captura/{id}/publicar` está `GET /esquemas-captura/historial?vacunaId=`, con el permiso nuevo `ESQUEMA_PUBLICAR` y `ESQUEMA_CONSULTAR`. Diferencias con la historia, decididas por el equipo:

- El Revisor también publica, como en los demás permisos de esquemas.
- Solo se publica un borrador de la DDRISS del usuario; nadie publica esquemas nacionales.
- La vigencia empieza el día 1 de un mes del calendario de `periodo`, desde el mes actual y después del vigente de la DDRISS, y puede ser futura. Al publicar, la versión pasa a `VIGENTE` de inmediato y la anterior de la DDRISS pasa a `HISTORICO`, con `hasta` = el día anterior; de ella solo cambian `estado` y `vigencia.hasta`. Los dos documentos se escriben en una transacción de MongoDB. El nacional no se toca.
- El motivo es obligatorio (de 1 a 300 caracteres), y publicar vuelve a pasar las reglas de coherencia del SPEC 19.
- «Cada `reporte_vacuna` guarda el id y la versión del esquema usado» lo llena HU-20. Este spec garantiza que esa versión no cambia y se sigue consultando, y el historial cuenta los reportes de la DDRISS que usan cada versión.

En la pantalla, «Publicar» está en la fila del borrador de la pestaña «Esquemas» y en el editor ("Guardar y publicar" si hay cambios), con un diálogo común. «Historial» abre `/configuracion/esquemas/historial/:vacunaId`, y "Ver" abre `/configuracion/esquemas/:id`, con el editor en solo lectura.

Verificado contra la API real el 2026-10-24:

- **Como Administrador:**
  - se registró la vacuna de prueba manual `ZVM_HU17`; su borrador vacío se publicó desde la fila con vigencia desde noviembre de 2026;
  - una copia se publicó desde el editor desde diciembre de 2026. El diálogo solo ofreció diciembre y avisó "La versión 1 dejará de usarse el 30/11/2026.";
  - el historial mostró la v2 vigente y la v1 histórica (01/11 – 30/11/2026), con su motivo y su usuario;
  - el historial de Hexavalente mostró la v1 histórica con los 248 reportes de la semilla, y su vista mostró los 34 controles deshabilitados.
- **Como Revisor:** se vio el historial, el diálogo avisó que no quedaban meses en el calendario, y se descartó el borrador.
- **Al terminar:** `ZVM_HU17` se desactivó. La bitácora tiene sus filas `CREAR`, `ACTUALIZAR`, `PUBLICAR_ESQUEMA` y `ELIMINAR`, y Hexavalente (v1, v2 y el borrador v3 del 04) no cambió.

Ajuste del sprint 3 (`specs/configuracion/30-publicar-con-vista-previa-y-menu-administracion.md`): publicar tiene dos pasos. El diálogo pide la vigencia y el motivo con las mismas reglas y su botón dice «Continuar»; después se abre la vista previa de lo guardado, y solo su «Confirmar publicación» publica. Desde la vista previa se puede volver a los datos sin perderlos o cancelar; con problemas de coherencia no se puede confirmar, y un error de la API se muestra sin cerrarla. Las pantallas de esquemas están ahora en `/administracion/esquemas` (historial en `/administracion/esquemas/historial/:vacunaId` y versión en `/administracion/esquemas/:id`). Verificado contra la API real el 2026-10-29 como Administrador, con la vacuna de prueba manual `ZVM_HU30`: su borrador se publicó desde la fila (versión 1, desde noviembre de 2026) y una copia desde el editor con «Guardar y publicar» (versión 2, desde diciembre de 2026), las dos pasando por la vista previa. Antes de confirmar, «Volver a los datos» conservó el mes y el motivo, y Esc y «Cancelar» cerraron sin publicar; cancelar después de guardar dejó el editor abierto con el borrador guardado. El historial mostró la v2 vigente y la v1 histórica (01/11 – 30/11/2026). Al terminar, `ZVM_HU30` se desactivó, y Hexavalente (v2 nacional y el borrador v3 del 04) no cambió. Que «Confirmar publicación» quede deshabilitado con problemas de coherencia lo cubren las pruebas automáticas: el editor no deja guardar un borrador con problemas.

#### HU-18. Previsualizar el formulario de un esquema

> **Como** administrador, **quiero** ver cómo quedará el formulario antes de publicar el esquema, **para** detectar errores de configuración antes de que lo use el personal.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S2 | Luis Suárez |

**Cómo se hará:** Reutiliza el componente de formulario dinámico en modo de solo lectura con el esquema en borrador.

**Criterios de aceptación:**
- [x] La vista previa muestra secciones, dosis y dimensiones tal como las verá el establecimiento.
- [x] La vista previa no guarda datos.

**Nota (2026-10-24, spec 19):** La vista previa parte de `GET /esquemas-captura/{id}` (SPEC 19) y puede ir como botón en el editor de borradores.

**Nota (2026-10-24, spec 20):** `EditorEsquema` tiene la prop `soloLectura` y `/configuracion/esquemas/:id` (SPEC 20) muestra una versión sin editar; la vista previa del formulario es otra cosa: reproduce lo que verá el establecimiento.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 21 a `main`. Solo frontend, en `specs/configuracion/21-hu-18-vista-previa-formulario.md`: no hay endpoint nuevo ni cambia el backend. Como el formulario dinámico de HU-20 todavía no existía, este spec lo crea en `frontend/src/componentes/formulario/`: `armarFormulario` convierte el esquema en tablas (con la `claveCombinacion` de cada celda) y `FormularioCaptura` las dibuja con sus totales. Diferencias con la historia, decididas por el equipo:

- El Revisor también la ve, como los demás permisos de esquemas.
- «Modo de solo lectura»: los campos se pueden llenar (enteros ≥ 0) y los totales por fila, por columna y el general se calculan en pantalla, pero nada sale del navegador y todo se pierde al cerrar.
- Se abre con «Vista previa» desde el editor del borrador, con los cambios sin guardar, y desde `/configuracion/esquemas/:id`, para cualquier versión. Con problemas de coherencia, se abre igual y los lista en un aviso ámbar (color nuevo `--advertencia` del tema).
- De la procedencia solo describe el modo; la tarjeta B es de HU-21. Lista las reglas del esquema (código y versión) sin ejecutarlas, y dibuja los campos adicionales.
- Una versión publicada sin `secciones` (anterior a la v0.4, como Hexavalente v1) las deduce de los valores de `grupo_edad`.

Verificado contra la API real el 2026-10-25:

- **Como Administrador:**
  - Hexavalente v2: columnas «< 1 año» y «De 1 a < 6 años», 1.ª a 3.ª dosis, el campo adicional y las 5 reglas; con 78, 4 y 71 los totales dieron 82, 71, 149, 4 y 153, y `2.5` quedó marcado sin sumar. Al cerrar y reabrir, las cantidades estaban vacías y la página no hizo ninguna petición nueva a la API;
  - VPH por sexo (Masculino primero, como el catálogo), Polio con cuatro secciones por presentación (los refuerzos solo en las suyas) y Td con la tabla aparte de su refuerzo;
  - en el borrador Hexavalente v3, quitar D3 de las dos secciones sin guardar dejó «Guardar borrador» deshabilitado y la vista previa avisó «La dosis D3 no aparece en ninguna sección.»; no hubo ningún `PUT` y el borrador siguió igual en la base.
- **Como Revisor:** BCG (una columna «Cantidad») y Hexavalente v1 histórica, con su sección deducida «< 1 año» y la procedencia «juntas, como en el 5C».

Ajuste del sprint 3 (`specs/configuracion/30-publicar-con-vista-previa-y-menu-administracion.md`): la vista previa pasa a ser un paso obligatorio de publicar (HU-17): con la prop `publicacion` muestra la vigencia y el motivo elegidos y los botones «Volver a los datos», «Cancelar» y «Confirmar publicación». El botón «Vista previa» suelto del editor y de `/administracion/esquemas/:id` se conserva para revisar sin publicar. Verificado contra la API real el 2026-10-29: la vista previa del paso 2 mostró lo guardado, con la vigencia y el motivo elegidos; la del botón suelto del editor solo tiene «Cerrar». A 360 px el pie del paso 2 apila sus tres botones.

#### HU-19. Crear el reporte mensual

> **Como** personal del establecimiento, **quiero** crear el reporte de mi establecimiento para un periodo abierto, **para** empezar a registrar la producción del mes.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 3 | S2 | Christian Ramírez |

**Cómo se hará:** Endpoint `POST /reportes`; tabla `reporte_produccion` en estado Borrador; el establecimiento se toma del usuario y debe tener `reporta_5c`.

**Criterios de aceptación:**
- [x] Solo puedo elegir periodos abiertos.
- [x] Solo los establecimientos que envían el 5C (uno por municipio y el Hospital de San Marcos) pueden crear reportes.
- [x] No puedo crear dos reportes del mismo establecimiento para el mismo periodo.
- [x] Un establecimiento desactivado no puede crear reportes nuevos (viene de HU-09).
- [x] Una vacuna inactiva, o una dosis inactiva, no aparece en reportes nuevos; los reportes anteriores la conservan (viene de HU-10). (Las vacunas, en este spec; las dosis, en HU-20, spec 23.)
- [x] Solo se crean reportes en un mes `ABIERTO` en la DDRISS del establecimiento; uno sin abrir, en cierre o cerrado no admite reportes nuevos (viene de HU-12).
- [x] El reporte nace en estado Borrador.

**Avance:** criterios cumplidos, salvo la parte de las dosis inactivas, que pasa a HU-20; queda terminada al integrar el spec 22 a `main`. Backend y frontend en `specs/produccion/22-hu-19-crear-reporte-mensual.md`. Diferencias con la historia, porque mandan `AGENTS.md`, el modelo y lo que decidió el equipo:

- El reporte **fija sus vacunas al crearse**. `POST /reportes { periodoId }` crea, en una transacción, una fila de `reporte_vacuna` por cada vacuna activa con un esquema publicado que cubra el día 1 del mes. El esquema es el de la DDRISS del establecimiento (`VIGENTE` o `HISTORICO`) o, si no hay, el nacional, y lo resuelve `esquemasDelPeriodo`. Desactivar una vacuna o publicar otra versión después no cambia el reporte. Una vacuna sin esquema para el mes se omite, y si no queda ninguna responde 422 `SIN_ESQUEMAS`.
- Las **dosis inactivas** pasan a HU-20: el reporte no guarda qué dosis lleva, y la versión publicada no se edita. El formulario las oculta salvo que el reporte ya tenga cantidades de esa dosis.
- El establecimiento sale de la cuenta: el cuerpo es solo `{ periodoId }`, y `establecimientoId` responde 400. Solo crea el Personal de establecimiento.
- La creación deja una fila en `historial_estado_reporte` (`NULL` → `BORRADOR`) y una `CREAR` en la bitácora.

Errores: 403 `SIN_ESTABLECIMIENTO`, 409 `ESTABLECIMIENTO_INACTIVO`, 422 `ESTABLECIMIENTO_NO_REPORTA`, 404 si el periodo no existe, 409 `PERIODO_NO_ABIERTO`, 409 `REPORTE_EXISTENTE` (también con dos altas en paralelo) y 422 `SIN_ESQUEMAS`.

Endpoints:

- `POST /reportes`;
- `GET /reportes`, paginado por alcance, con `periodoId` y `estado`;
- `GET /reportes/{id}`, con el estado y la fecha límite del mes en la DDRISS, y las vacunas con su versión. Cada vacuna trae, de esa versión, sus dosis (con `activa`) y las dimensiones que usa con sus etiquetas, para que el Personal no necesite los permisos del catálogo.

Permisos nuevos: `REPORTE_CREAR` y `REPORTE_CONSULTAR`, solo para el Personal de establecimiento, que además recibe `PERIODO_CONSULTAR`. La opción «Reportes» del menú pasó al código provisional `REPORTE_LISTAR`.

Pendientes que quedaron hechos antes de HU-20:

- `GET /esquemas-captura/{id}` devuelve la `etiqueta` de cada desagregación, y el `POST` y el `PUT` la aceptan y la guardan, para que el editor no la pierda al guardar ni al copiar;
- se quitó del contrato `GET /vacunas/{codigo}/esquema-vigente`.

La pantalla es «Registro de producción» (`/registro`): elige un mes abierto (`?periodo=`; sin él, el más antiguo sin reporte o en Borrador), crea el reporte y muestra los pasos de estado y una pestaña por vacuna con su versión, sus dimensiones y sus etiquetas, todavía sin formulario.

Verificado contra la API real el 2026-10-25:

- Con `cs1201` (C/S San Marcos), el menú mostró solo «Inicio» y «Registro de producción», y `/registro` abrió en octubre de 2026 (septiembre estaba `APROBADO`) con la fecha límite 10/11/2026.
- Se creó el reporte 287, que quedó en `BORRADOR` con su historial `NULL → BORRADOR`, su `CREAR` en la bitácora y 8 vacunas: BCG, Polio, Hexavalente v2, Rotavirus, Neumococo, SPR, VPH y Td.
- Las pestañas mostraron «Dosis · Grupo de edad» con «< 1 año» y «De 1 a < 6 años» en Hexavalente, «Dosis · Sexo» con «Masculino» y «Femenino» en VPH, y «Dosis · Grupo de edad · Estado de embarazo» en Td.
- Al recargar, el reporte siguió y el botón ya no apareció. Septiembre mostró el paso «Aprobado» con las 5 vacunas de la semilla.
- Con el Revisor, el menú no mostró «Registro de producción», y `/registro` llevó a `/inicio`.

El reporte 287 queda en Borrador y sirve para HU-20.

**Nota (2026-10-23, spec 16):** `GET /periodos?estado=ABIERTO` devuelve los meses abiertos en la DDRISS del usuario. Hoy solo el Administrador y el Revisor tienen `PERIODO_CONSULTAR`: el spec de HU-19 se lo asigna al Personal de establecimiento en `05_permisos_mysql.sql`.

**Nota (2026-10-25, spec 21):** `GET /esquemas-captura/{id}` no devuelve la `etiqueta` de cada desagregación (`aDesagregacion` en `esquemas.service.js` solo pasa `dimension` y `valores`), así que la vista previa siempre muestra el `nombre` del catálogo. El spec de HU-19 la agrega a la respuesta (general y por dosis), con su contrato y su prueba; debe quedar hecho y probado antes de HU-20, porque `armarFormulario` (SPEC 21) ya la usa si viene.

**Nota (2026-10-25, spec 23):** la parte de las dosis inactivas se cumplió en HU-20: el formulario oculta una dosis inactiva salvo que el reporte ya tenga filas de ella, y `PUT /reportes/{id}/vacunas/{vacunaId}` la rechaza con 422 en el mismo caso.

Ajuste del sprint 3 (`specs/produccion/31-vacunas-base-y-agregadas-al-reporte.md`): el reporte nuevo ya no lleva todas las vacunas con esquema para el mes, sino solo las que su esquema del mes (el de la DDRISS o, si no hay, el nacional) marca con `incluirPorDefecto`. Si hay vacunas con esquema pero ninguna marcada, el reporte se crea sin vacunas; 422 `SIN_ESQUEMAS` queda para cuando ninguna vacuna tiene esquema para el mes. Mientras el reporte está en Borrador, el Personal agrega las demás vacunas con esquema (`GET /reportes/{id}/vacunas-disponibles` y `POST /reportes/{id}/vacunas`) y quita las que no son base (`DELETE /reportes/{id}/vacunas/{vacunaId}?versionFila=`), con `REPORTE_EDITAR`. Una vacuna es base si la versión fijada en su `reporte_vacuna` está marcada (o no trae la marca); no se quita (409 `VACUNA_BASE`), y tampoco una con observaciones del revisor (409 `VACUNA_CON_OBSERVACIONES`). Quitar borra sus cantidades y deja en la bitácora una `ELIMINAR` con la fila y todas sus celdas; agregar deja una `CREAR`. En los reportes creados antes de este spec ninguna vacuna se puede quitar, porque sus esquemas no traen la marca. Verificado contra la API real el 2026-10-29, con la vacuna de prueba manual `ZVM_HU31` y un mes de prueba (enero de 2088, creado y borrado por SQL): el Administrador publicó su versión 1 sin marcar (la vista previa dijo «El establecimiento la agrega al reporte si la aplica.»); como Personal del establecimiento (Concepción Tutuapa), el reporte nuevo trajo las 9 vacunas con esquema marcado, sin `ZVM_HU31` y sin «Quitar» en ninguna; se agregó `ZVM_HU31` sin perder una cantidad sin guardar de BCG, se guardaron las dos sin 409 y se quitó con el aviso de que se borraban sus cantidades. La base quedó sin sus filas de detalle y la bitácora con su `CREAR` y su `ELIMINAR` (con la celda borrada). En el reporte real de octubre de 2026 ninguna vacuna ofrece «Quitar». Al terminar se borraron el reporte y el mes, se desactivó `ZVM_HU31`, y en MongoDB solo su versión tiene `incluir_por_defecto`.

#### HU-20. Capturar la producción con el formulario dinámico

> **Como** personal del establecimiento, **quiero** llenar la producción por vacuna, dosis y grupo de edad, y por sexo u otra dimensión solo en las vacunas que la usan, en un formulario generado desde el esquema vigente, **para** reemplazar el proceso físico de envio del formulario 5C físico y la digitación posterior en Excel.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 13 | S2 | Luis Suárez |

**Cómo se hará:** Endpoint `GET /reportes/{id}/formulario` que arma el formulario desde MongoDB; componente React que lo dibuja por secciones; se guarda en `reporte_vacuna`, `detalle_produccion` y `detalle_dimension`.

**Criterios de aceptación:**
- [x] El formulario muestra solo las dosis y dimensiones del esquema vigente de cada vacuna (por ejemplo, sexo solo en VPH y Tdap de 10 años, IPV u OPV en cada dosis de Polio).
- [x] Solo acepta cantidades enteras no negativas.
- [x] Los totales por fila y columna se calculan en pantalla.
- [x] No se guarda ningún dato personal de pacientes.
- [x] Una vacuna inactiva, o una dosis inactiva, no aparece en reportes nuevos; los reportes anteriores la conservan (viene de HU-10).

**Avance:** criterios cumplidos; queda terminada al integrar el spec 23 a `main`. Backend y frontend en `specs/produccion/23-hu-20-capturar-produccion.md`. Diferencias con la historia, porque mandan `AGENTS.md`, el modelo y lo que decidió el equipo:

- Solo se capturan las dosis aplicadas a **residentes del municipio del establecimiento** (la tarjeta A). Las de otros municipios y Migrantes (la tarjeta B) son de HU-21.
- **Guardar** entra aquí, aunque HU-22 nombra el endpoint: sin él no se comprueba la carga de cantidades ni la regla de las dosis inactivas. A HU-22 le queda el aviso de cambios sin guardar.
- «Del esquema vigente»: el formulario usa la versión fijada en el reporte (SPEC 22), aunque después se publique otra.
- **Vacía ≠ 0.** Una celda vacía no tiene fila en `detalle_produccion`; una con 0 sí. Vale igual en la tarjeta B, dentro de cada fila que agregue el Personal.
- El **total** no lo escribe el Personal: el backend guarda en `reporte_vacuna.total_declarado` la suma de las cantidades de la vacuna (de todas las procedencias) en cada guardado.
- Los **campos adicionales** del esquema se dibujan y se guardan en `datos_adicionales`, validados por tipo; «obligatorio» no impide guardar el borrador.

Endpoints:

- `GET /reportes/{id}/formulario` (`REPORTE_CONSULTAR`): por cada vacuna, su versión de esquema, todas sus celdas guardadas, sus datos adicionales y su total, más `editable` y el municipio propio;
- `PUT /reportes/{id}/vacunas/{vacunaId}` (`REPORTE_EDITAR`, nuevo, solo para el Personal de establecimiento): reemplaza las celdas del municipio propio de la vacuna y no toca las de otras procedencias. Valida contra el esquema y escribe `detalle_produccion` y `detalle_dimension` en una transacción, con `versionFila` y una fila `ACTUALIZAR` en la bitácora; si nada cambió, no escribe nada.

Solo se guarda en `BORRADOR` con el mes `ABIERTO` o `EN_CIERRE`. Errores: 400 `ENTRADA_INVALIDA`, 404, 409 `REPORTE_NO_EDITABLE`, `PERIODO_CERRADO` y `REPORTE_DESACTUALIZADO`, y 422 `CELDA_INVALIDA`, `CELDA_REPETIDA` y `DATO_ADICIONAL_INVALIDO`. Una dosis inactiva se oculta en el formulario y el `PUT` la rechaza, salvo que el reporte ya tenga filas de ella. Las celdas válidas las calcula `celdas.service.js` con la misma regla que `armarFormulario`, incluida la deducción de secciones de una versión sin `secciones` (Hexavalente v1).

La pantalla es la captura de `/registro` (`CapturaReporte.jsx`): una pestaña por vacuna con la tarjeta «Dosis aplicadas a residentes de {municipio}» y sus datos adicionales, las cantidades de todas las pestañas en memoria, y un «Guardar borrador» que manda un `PUT` por vacuna con cambios. Un reporte que no se puede editar se ve en solo lectura.

Verificado contra la API real el 2026-10-25, con `cs1201`:

- en el reporte 287 (octubre de 2026) se escribieron cantidades en BCG, Hexavalente v2 (con el campo adicional), VPH y Td (con la tabla aparte de su refuerzo), con ceros y celdas vacías; `2.5` marcó la celda y deshabilitó «Guardar borrador»;
- al guardar hubo 4 `PUT` en el orden del reporte y «Borrador guardado.». Al recargar, cada cantidad volvió a su celda, los ceros como «0» y las vacías vacías;
- la base quedó con 14 filas del municipio propio, cada una con `detalle_dimension` igual a su clave, `total_declarado` 25, 215, 21 y 28, `version_fila = 5` y 4 filas `ACTUALIZAR` de `cs1201`;
- septiembre (`APROBADO`) se vio en solo lectura con las cantidades de la semilla, sin las 6 celdas de Hexavalente de otros municipios;
- el formulario del reporte 218 (agosto, `CERRADO`, Hexavalente v1 sin `secciones`) armó la sección deducida «< 1 año» con las claves de sus celdas guardadas.

Las cantidades del reporte 287 quedan para HU-21, HU-22 y HU-25.

**Nota (2026-10-24, spec 18):** Para mostrar las etiquetas, el formulario necesita leer el catálogo de dimensiones; el spec decide si da `DIMENSION_CONSULTAR` al personal de establecimiento o si `GET /reportes/{id}/formulario` trae las etiquetas.

**Nota (2026-10-24, spec 19):** `GET /esquemas-captura/{id}` devuelve el esquema en camelCase con `secciones[].grupoEdad` y `dosis[].desagregacion` (`null` = la general); el formulario resuelve el vigente que aplica igual que `GET /esquemas-captura`.

**Nota (2026-10-24, spec 20):** El esquema de un periodo es el de la DDRISS del establecimiento (`VIGENTE` o `HISTORICO`) cuya vigencia cubre el día 1 del mes; si no hay, el nacional que la cubra. Un `VIGENTE` puede tener `desde` futuro (SPEC 20), así que no basta con buscar el `VIGENTE`. Esto corrige la nota del spec 19. También queda por decidir qué pasa con un reporte en borrador de un mes cuya versión cambió.

**Nota (2026-10-25, spec 21):** El formulario se arma con `armarFormulario` y se dibuja con `FormularioCaptura` (`componentes/formulario/`, SPEC 21), que ya calculan la `claveCombinacion` de cada celda y los totales; la captura agrega guardar, cargar las cantidades del reporte y las validaciones. El backend debe armar la `clave_combinacion` con la misma regla (dimensiones ordenadas por código, `codigo=valor` unidas con `|`). Para una versión publicada sin `secciones` (como Hexavalente v1, la de los reportes de la semilla) se pasa `deducirSecciones: true`. Antes de HU-20 debe estar la `etiqueta` de cada desagregación en `GET /esquemas-captura/{id}` (nota en HU-19).

**Nota (2026-10-25, spec 22):**
- Las vacunas y la versión del esquema de cada una se fijan al crear el reporte (`reporte_vacuna`, SPEC 22). El formulario usa esa versión aunque se publique otra: eso resuelve la duda de la nota del spec 20 sobre un borrador de un mes cuya versión cambió.
- Las dosis inactivas se ocultan, salvo que el reporte ya tenga cantidades de esa dosis.
- `GET /reportes/{id}` ya trae, de la versión del reporte, los nombres de las dosis (con `activa`) y las etiquetas de las dimensiones de cada vacuna (`vacunas[].dosis` y `vacunas[].dimensiones`), porque el Personal no tiene `DIMENSION_CONSULTAR` ni `VACUNA_CONSULTAR`. Esto responde la nota del spec 18.
- `GET /reportes/{id}/formulario` agrega el contenido del esquema y las cantidades guardadas.
- `esquemasDelPeriodo` (`esquemas.service.js`) resuelve el esquema por fecha, y la `etiqueta` de cada desagregación ya está en `GET /esquemas-captura/{id}`.

**Nota (2026-10-29, spec 31):** con el reporte editable, la captura tiene «Agregar vacuna» al final de las pestañas y «Quitar vacuna» en la tarjeta A de cada vacuna que no es base. La vacuna agregada se une a las demás con lo que responde el `POST`, en el orden del catálogo, sin recargar: lo que no se ha guardado en las otras pestañas se conserva y el siguiente guardado usa la `versionFila` nueva. Quitar una vacuna con cantidades (guardadas o sin guardar) pide confirmación y avisa que se borran. Un reporte sin vacunas lo dice y ofrece agregarlas.

#### HU-21. Registrar el municipio de procedencia

> **Como** personal del establecimiento, **quiero** indicar las dosis aplicadas a personas de otros municipios, separadas del municipio propio, **para** que la dosis se atribuya al municipio correcto al calcular cobertura.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 5 | S2 | Kenneth García |

**Cómo se hará:** Filas por municipio de procedencia en el formulario (municipio propio, "otros municipios" y Migrantes); campo `municipio_procedencia_id` en `detalle_produccion`.

**Criterios de aceptación:**
- [x] Por defecto, la procedencia es el municipio del establecimiento.
- [x] Puedo agregar filas para otros municipios de San Marcos o para Migrantes (fuera de San Marcos o procedencia desconocida).
- [x] No se permite repetir la misma combinación de vacuna, dosis, dimensiones y procedencia.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 24 a `main`. Backend y frontend en `specs/produccion/24-hu-21-municipio-de-procedencia.md`. Diferencias con la historia, porque mandan `AGENTS.md`, el modelo y lo que decidió el equipo:

- «Otros municipios de San Marcos» son los municipios activos del **departamento sede de la DDRISS del establecimiento** (sale de `ddriss`, sin fijar San Marcos), sin el propio. Un municipio de otro departamento, como Coatepeque, no se elige: va como `9999`.
- **El modo de procedencia del esquema** decide qué se ofrece: con `MUNICIPIO_DETALLADO`, el territorio y el `9999` (solo si `permiteNoEspecificado` es `true`); con `PROPIO_Y_OTROS` (el 5C, como Hexavalente v1), solo el `9999`, porque el 5C no identifica el municipio y esas dosis no se atribuyen a ninguno.
- Las filas de la tarjeta B son **municipio + dosis + grupo de edad** (o sección), con las demás dimensiones como columnas, como el mockup. Solo existen en la pantalla: la base guarda celdas, y al cargar se agrupan. Una fila con todas sus celdas vacías no se guarda.
- «No se permite repetir»: el Dialog deshabilita la combinación que ya existe, y el backend sigue respondiendo 422 `CELDA_REPETIDA`.

Cambios a los endpoints del SPEC 23 (mismos permisos):

- `GET /reportes/{id}/formulario` agrega `municipios` (los nombres del territorio, el `9999` y los municipios de las celdas guardadas, sin el propio) y, en cada vacuna, `procedenciasPermitidas`, calculadas en el backend (`procedencias.service.js`).
- `PUT /reportes/{id}/vacunas/{vacunaId}` acepta cualquier procedencia permitida y reemplaza **todas** las celdas de la vacuna, de cualquier procedencia. Una procedencia que ya no se ofrece (un municipio desactivado, el `9999` sin `permiteNoEspecificado`, otro departamento) es **heredada**: se acepta solo si la vacuna ya tenía filas de ella, como las dosis inactivas. Si no, 422 `CELDA_INVALIDA` («…tiene una procedencia que no se puede usar en esta vacuna.»).

La pantalla es la tarjeta «Dosis aplicadas a personas de otros municipios» de cada pestaña de `/registro` (`TarjetaProcedencias.jsx`): una tabla por cada tabla de la tarjeta A (el refuerzo de Td aparte), el total por fila, «+ Agregar municipio de procedencia» con un Dialog de tres Select y «Quitar fila». «Guardar borrador» manda en el mismo `PUT` las celdas de las dos tarjetas. En solo lectura no hay «Agregar» ni «Quitar fila».

Verificado contra la API real el 2026-10-26, con `cs1201`, en el reporte 287 (octubre de 2026):

- el Dialog ofreció los 29 municipios de San Marcos sin el propio y Migrantes al final, sin Coatepeque; al repetir Sibinal con la Primera dosis, «< 1 año» apareció deshabilitado;
- en Hexavalente se agregaron Sibinal · Primera dosis (< 1 año: 3; De 1 a < 6 años: 0), Migrantes · Tercera dosis · < 1 año (1) y San Pedro Sacatepéquez · Segunda dosis, vacía; en Td, Tacaná · Primer refuerzo · Mujer de 15 a 49 años (2), en la tabla aparte del refuerzo; `2.5` marcó la celda y deshabilitó «Guardar borrador»;
- al guardar hubo 2 `PUT` (Hexavalente y Td): la base quedó con 4 filas de otras procedencias, cada una con su `municipio_procedencia_id` y `detalle_dimension` igual a su clave, sin la fila vacía; `total_declarado` 219 y 30, `version_fila = 7` y 2 filas `ACTUALIZAR` con la procedencia en cada clave;
- al recargar, las filas volvieron en orden (Migrantes al final), con el 0 como «0» y sin la fila vacía; al quitar la fila de Sibinal De 1 a < 6 años y guardar, su celda se borró (`ACTUALIZAR` con `null`);
- septiembre (`APROBADO`) mostró en solo lectura las 6 celdas de la semilla de San Pedro Sacatepéquez y Migrantes agrupadas en filas.

El modo `PROPIO_Y_OTROS` no se probó a mano porque ningún reporte editable lo usa; lo cubren `procedencia.test.js` y `TarjetaProcedencias.test.jsx`. Las cantidades del reporte 287 quedan para HU-22 y HU-25.

**Nota (2026-10-25, spec 21):** La vista previa (SPEC 21) solo describe el modo de procedencia; la tarjeta B se agrega a `FormularioCaptura`.

**Nota (2026-10-25, spec 23):**
- `PUT /reportes/{id}/vacunas/{vacunaId}` (SPEC 23) solo acepta celdas del municipio del establecimiento (422 `CELDA_INVALIDA` con otro) y no toca las celdas de otras procedencias que ya existen, como las de la semilla. HU-21 lo extiende para reemplazar también las celdas que maneje la tarjeta B.
- `GET /reportes/{id}/formulario` ya trae todas las celdas de la vacuna, de cualquier procedencia; la tarjeta A de `CapturaReporte.jsx` solo dibuja las del municipio propio.
- La diferencia entre vacía y 0 también vale en la tarjeta B, dentro de cada fila que agrega el Personal. Una procedencia que no se agregó no tiene filas y no pide ceros.
- `total_declarado` ya suma las cantidades de todas las procedencias.

#### HU-22. Guardar el borrador y continuar después

> **Como** personal del establecimiento, **quiero** guardar lo capturado sin enviarlo y retomarlo más tarde, **para** no perder trabajo si me interrumpen.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 3 | S2 | Kenneth García |

**Cómo se hará:** Endpoint `PUT /reportes/{id}/vacunas/{vacuna}` que guarda parcialmente; el reporte sigue en Borrador.

**Criterios de aceptación:**
- [x] Al volver a abrir el reporte veo los datos guardados.
- [x] Solo puedo editar el reporte mientras está en Borrador.
- [x] El sistema avisa si salgo con cambios sin guardar.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 25 a `main`. Solo frontend, en `specs/produccion/25-hu-22-guardar-borrador-y-continuar.md`. Los dos primeros criterios los cumplió el spec 23 (ver la nota de abajo), y el aviso, el spec 25. Diferencias con la historia, porque mandan `AGENTS.md` y lo que decidió el equipo:

- El `PUT /reportes/{id}/vacunas/{vacunaId}` del «Cómo se hará» ya existía (SPEC 23 y SPEC 24): este spec no cambia el backend ni el contrato.
- «Salir» es ir a otra pantalla de la app (el menú, «Cambiar contraseña», el botón Atrás del navegador), cambiar de mes en `/registro`, cerrar sesión y cerrar o recargar la pestaña. No avisan «Recargar reporte» después de un 409 (lo escrito ya no se puede guardar) ni el cierre automático de la sesión (un 401).
- El aviso tiene «Seguir editando» y «Salir sin guardar», sin «Guardar y salir». Para el navegador es su diálogo nativo (`beforeunload`).
- «Cambios sin guardar» es la misma regla que habilita «Guardar borrador»: agregar una fila vacía en la tarjeta B no cuenta, y sigue contando mientras se guarda o si un guardado falló a la mitad.

La app pasó a un data router (`createBrowserRouter` con una ruta comodín en `main.jsx`) para usar `useBlocker`. El aviso es `useAvisoCambiosSinGuardar(hayCambios)` (`componentes/AvisoCambiosSinGuardar.jsx`), que anota los cambios en `ProveedorCambiosPendientes` (en el `Layout`). Con ese proveedor, «Cerrar sesión» pide su propia confirmación. En `/registro`, junto a «Guardar borrador», una insignia dice «Cambios sin guardar», «Guardado a las HH:MM» o «Último cambio: DD/MM/AAAA HH:MM» (`actualizadoEn` del reporte), y cada pestaña con cambios lleva un punto. En solo lectura no hay insignia, marcas ni aviso.

Verificado contra la API real el 2026-10-26, con `cs1201`, en el reporte 287 (octubre de 2026):

- al abrir, la insignia decía «Último cambio: 26/10/2026 18:40»; al escribir un 5 en Hexavalente aparecieron «Cambios sin guardar» y el punto en su pestaña;
- con ese cambio, «Inicio» en el menú, elegir septiembre en el Select y el botón Atrás abrieron el diálogo, que nombró Hexavalente, y «Seguir editando» dejó la ruta, el mes y el 5; «Cerrar sesión» abrió el suyo y la sesión siguió abierta; recargar la pestaña mostró el diálogo nativo, y al cancelarlo el 5 seguía;
- «Guardar borrador» mostró «Guardado a las 19:34», quitó el punto, y después el menú navegó sin diálogo. La base quedó con la celda en 5, `version_fila = 9` y una fila `ACTUALIZAR` (4 → 5);
- al volver a `/registro`, el 5 seguía y la insignia decía «Último cambio: 26/10/2026 19:34». Otro cambio descartado con el botón Atrás y «Salir sin guardar» llevó a `/inicio` y no llegó a la base;
- septiembre (`APROBADO`) se vio en solo lectura, sin insignia, marcas ni «Guardar borrador», y se llegó a él sin diálogo. «Cambiar contraseña» y el botón Atrás navegaron como antes con el data router.

«Cerrar sesión sin guardar» no se probó a mano para no cerrar la sesión de la prueba; lo cubre `Layout.test.jsx`.

**Nota (2026-10-25, spec 23):** guardar, retomar y «solo en Borrador» ya los cumple HU-20 (SPEC 23): `PUT /reportes/{id}/vacunas/{vacunaId}` guarda las cantidades de una vacuna, «Guardar borrador» de `/registro` manda un `PUT` por vacuna con cambios, y al recargar se ven los datos guardados. Solo se guarda en `BORRADOR` con el mes `ABIERTO` o `EN_CIERRE` (409 si no), y un reporte que no se puede editar se ve en solo lectura. Queda el aviso de cambios sin guardar: `CapturaReporte.jsx` ya sabe qué vacunas cambiaron (compara lo escrito con lo cargado o guardado).

#### HU-23. Consultar mis reportes y su estado

> **Como** personal del establecimiento, **quiero** ver la lista de mis reportes con su periodo y estado, **para** saber qué tengo pendiente, enviado o devuelto.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 3 | S2 | Andrea López |

**Cómo se hará:** Endpoint `GET /reportes` filtrado por el establecimiento del usuario; tabla en React con etiquetas de estado.

**Criterios de aceptación:**
- [x] Veo cada reporte con su periodo, estado y fecha de último cambio.
- [x] Puedo filtrar por año y estado.
- [x] Los reportes devueltos para corrección se destacan.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 26 a `main`. Backend y frontend, en `specs/produccion/26-hu-23-mis-reportes.md`: la pantalla «Mis reportes» (`/reportes`) con el permiso `REPORTE_CONSULTAR`. Diferencias con la historia, porque mandan `AGENTS.md` y lo que decidió el equipo:

- El `GET /reportes` del «Cómo se hará» ya existía (SPEC 22): este spec le agrega el filtro `anio` y, en cada reporte, `estadoDesde`, `correccion` y `periodo.estado`.
- La «fecha de último cambio» es la del último cambio de **estado** (`historial_estado_reporte`), no la del último guardado de cantidades.
- Se destacan, con el comentario del revisor, los reportes en `CORRECCION_SOLICITADA`; al retomarlos (pasan a Borrador, HU-26) dejan de destacarse.
- «Abrir» lleva a `/registro?periodo=` solo en los meses `ABIERTO`, porque `/registro` solo carga esos. No se listan los meses abiertos sin reporte: eso se ve en `/registro`.

### Sprint 3 (14/10 – 23/10): Validación, revisión y cierre

#### HU-24. Configurar reglas de validación

> **Como** administrador, **quiero** definir reglas de validación de tipo error o advertencia por vacuna, **para** ajustar los controles de calidad sin programar de nuevo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 8 | S3 | Luis Suárez |

**Cómo se hará:** Colección `reglas_validacion` en MongoDB con reglas declarativas (tipo, parámetros, severidad, territorio) y versión.

**Criterios de aceptación:**
- [x] Puedo crear reglas de tipo error (bloquean el envío) o advertencia (solo avisan).
- [x] Puedo activar o desactivar una regla.
- [x] Cada regla tiene versión y queda en el historial de configuración.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 32 a `main`. Backend y frontend, en `specs/configuracion/32-hu-24-reglas-de-validacion.md`: la pantalla «Reglas de validación» (`/administracion/reglas`, hijo de «Administración») y seis endpoints bajo `/reglas-validacion` con los permisos `REGLA_CONSULTAR`, `REGLA_CREAR` y `REGLA_EDITAR`, solo del Administrador. Diferencias con la historia, decididas por el equipo:

- El Administrador maneja solo las reglas de su DDRISS. Una versión de la DDRISS reemplaza a la nacional del mismo código; las nacionales se ven, se les publica una versión de la DDRISS, pero no se apagan.
- Solo se crean códigos nuevos de los tipos con parámetros (`RANGO`, `SECUENCIA_DOSIS`, `VARIACION_HISTORICA`, `TOTAL_CUADRA`). El backend genera el código `{TIPO}_{NN}`. El catálogo de tipos (parámetros, rangos, marcadores) está en `tiposRegla.js`, en el backend y en el frontend.
- Publicación directa, sin borradores, con un motivo obligatorio. Cada cambio es una versión nueva: la `VIGENTE` anterior de la DDRISS pasa a `HISTORICO`. Una versión igual a la que aplica responde 422.
- Desactivar pasa la `VIGENTE` de la DDRISS a `HISTORICO` sin reemplazo (vuelve a aplicar la nacional, si hay). Activar publica una versión nueva con el contenido de la última. El motivo de una desactivación queda en la bitácora y el historial lo muestra.
- «Por vacuna»: cada versión aplica a todas las vacunas o a las elegidas (`aplica_a.vacunas`), solo activas.

Verificado contra la API real el 2026-10-30, como Administrador: se creó `RANGO_01` «Prueba manual HU-24» (BCG, advertencia), se le publicó la v2, se desactivó, se activó (v3) y se dejó desactivada, con sus filas `CREAR`, `ACTUALIZAR`, `DESACTIVAR` y `REACTIVAR` en la bitácora. Se abrió «Nueva versión» de `SECUENCIA_DOSIS` sin publicarla. Las reglas de la semilla no cambiaron.

**Nota (2026-11-25, spec 74, ajuste):** debajo del campo Mensaje del panel de una regla hay un botón por cada marcador del tipo, con su nombre en español («Variación máxima (%)») y un Tooltip que lo explica y dice qué inserta («Inserta {variacion_max_pct}.»). Al pulsarlo, el marcador queda donde estaba el cursor (o en lugar de la selección; al final si el campo no se usó), con un espacio antes si hace falta, y el foco vuelve al campo. La ayuda «Marcadores: {…}» se reemplazó por «Haga clic en un dato para agregarlo al mensaje donde está el cursor.». Funciona en «Nueva regla» y «Nueva versión», para los nueve tipos. El mensaje se sigue guardando con llaves y el backend no cambió. Verificado contra la API real el 2026-11-25 como Administrador, sin guardar ninguna regla ni versión.

#### HU-25. Validar automáticamente el reporte

> **Como** personal del establecimiento, **quiero** que el sistema revise mi reporte y me muestre errores y advertencias, **para** corregir los problemas antes de enviarlo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 8 | S3 | Christian Ramírez |

**Cómo se hará:** Endpoint `POST /reportes/{id}/validar`; motor de reglas en el backend que lee las reglas vigentes y guarda los resultados en `resultado_validacion`.

**Criterios de aceptación:**
- [x] Se detectan campos obligatorios vacíos, cantidades negativas, totales que no cuadran y duplicados.
- [x] Cada resultado indica la vacuna, dosis y regla que lo generó.
- [x] Los errores y las advertencias se muestran con colores distintos.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 33 a `main`. Backend y frontend, en `specs/produccion/33-hu-25-validar-reporte.md`: `POST /reportes/{id}/validar` (permiso `REPORTE_VALIDAR`, solo del Personal del establecimiento), un motor con un validador por cada tipo de `tiposRegla.js` y el panel «Validación automática» en la captura. Diferencias con la historia, decididas por el equipo:

- Solo se valida un reporte en `BORRADOR` con el mes `ABIERTO` o `EN_CIERRE`, como el guardado, y siempre sobre lo guardado. La captura valida al abrir el borrador, después de guardar, agregar o quitar una vacuna, y con «Validar de nuevo».
- Cada validación se compara con la anterior por su llave (regla, vacuna, celda y mensaje): lo que se repite se conserva, lo nuevo entra `ABIERTO` y lo que ya no aparece pasa a `CORREGIDO`. Solo una validación que cambia algo deja una fila `VALIDAR` en la bitácora.
- «Campos obligatorios vacíos» los marca `CAMPOS_COMPLETOS`: las casillas vacías de la tarjeta A, las de las filas guardadas de la B y los campos adicionales `requerido` sin valor. «Totales que no cuadran» compara el campo `total_dosis_declarado` con la suma del detalle (`TOTAL_CUADRA`).
- «Cantidades negativas» y «duplicados» ya los impide el guardado (SPEC 23) y el índice único del reporte: `NO_NEGATIVO` y `SIN_DUPLICADOS` tienen su validador, pero en la práctica no dan resultados. La semilla no tiene reglas `SIN_DUPLICADOS`.
- La vacuna, la dosis (si el resultado es de una sola celda) y la regla van en la respuesta; las casillas de cada resultado solo en la respuesta, para marcarlas en la captura. Un clic en un resultado lleva a su casilla.
- Colores: los errores en rojo, las advertencias en ámbar y «Sin errores» en verde, con el tono nuevo `--exito` (`AvisoExito tono="verde"`).

Verificado contra la API real el 2026-10-30, como Personal del establecimiento (`cs1206`), en el reporte de octubre de 2026 del Centro de Salud Concepción Tutuapa: al abrirlo, el panel mostró 8 errores de `CAMPOS_COMPLETOS` y la advertencia de `VARIACION_HISTORICA` v2 de San Marcos; el clic en el error de Hexavalente abrió su pestaña y enfocó la primera casilla vacía. Se escribió un 0 en esa casilla (Segunda dosis, < 1 año), el panel avisó de los cambios sin guardar y, al guardar, el error pasó de 5 a 4 faltantes con «1 resultados corregidos». En la base quedaron 9 resultados `ABIERTO`, uno `CORREGIDO` y dos filas `VALIDAR`. El Revisor recibe 403.

**Nota (2026-10-30, ajuste después del spec 34):** la captura ya no valida al abrir el borrador, porque mostrar todos los errores y advertencias solo por entrar resultaba agresivo. La primera validación la pide el Personal con «Validar reporte» en el panel; desde entonces, guardar, agregar o quitar una vacuna vuelve a validar, y «Recargar reporte» vuelve al panel sin resultados. El backend no cambia.

**Nota (2026-10-25, spec 23):**
- **Vacía ≠ 0.** Una celda vacía no tiene fila en `detalle_produccion`; una con 0 sí (SPEC 23). `CAMPOS_COMPLETOS` (`cero_explicito: true` en el 02) revisa todas las celdas de la tarjeta A y, en la B, solo las de las filas que agregó el Personal, nunca combinaciones de municipios sin fila.
- **Total.** `reporte_vacuna.total_declarado` lo calcula el backend: es la suma del detalle, no un dato que escribe el Personal. El campo adicional `total_dosis_declarado` de Hexavalente v2 sigue en esa versión publicada, que no se edita: quitarlo pide publicar otra.
- **Obligatorio.** Un campo adicional con `requerido` no impide guardar el borrador; lo exige la validación.
- **Ya garantizado por el `PUT`.** Las cantidades negativas, las celdas que no son del esquema y las repetidas ya no se pueden guardar (400 y 422).

**Nota (2026-10-30, spec 32):** las reglas que se ejecutan son las que aplican a la DDRISS del establecimiento al validar (SPEC 32: la `VIGENTE` de la DDRISS antes que la nacional del mismo código), con `aplica_a.vacunas` que incluya la vacuna o `*`; `esquemas_captura.reglas[]` y `severidad_override` ya no deciden. Los parámetros y marcadores de cada tipo están en `tiposRegla.js`. Una regla `CAMPOS_COMPLETOS` o `NO_NEGATIVO` puede no aplicar si la DDRISS la desactivó.

**Nota (2026-10-26, spec 24):**
- Las filas de la tarjeta B solo existen en la pantalla. Para el backend, una fila es (procedencia, dosis, sección) con al menos una celda guardada, y sus celdas que faltan son vacías. Así debe revisar `CAMPOS_COMPLETOS` la tarjeta B, nunca combinaciones de municipios sin filas. La sección de una celda se deduce de su `grupo_edad` (o es la única sección).
- `PROCEDENCIA_VALIDA` puede reutilizar `procedencias.service.js` (`leerProcedencias` y `procedenciasPermitidas`). Las procedencias heredadas (un municipio desactivado, el `9999` sin `permiteNoEspecificado`) ya se aceptan al guardar si la vacuna tenía filas de ellas: la regla decide si las marca como advertencia.

#### HU-26. Enviar el reporte

> **Como** personal del establecimiento, **quiero** enviar mi reporte a la DDRISS, **para** que la estadígrafa lo revise.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 3 | S3 | Luis Suárez |

**Cómo se hará:** Endpoint `POST /reportes/{id}/transiciones` con la acción ENVIAR; tabla `transicion_estado` define qué rol puede hacer cada cambio.

**Criterios de aceptación:**
- [x] Solo puedo enviar si no hay errores de validación.
- [x] Puedo enviar con advertencias, pero quedan visibles para el revisor.
- [x] Al enviar, el reporte pasa a Enviado y ya no puedo editarlo.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 34 a `main`. Backend y frontend, en `specs/revision/34-hu-26-enviar-reporte.md`: `POST /reportes/{id}/transiciones` en el módulo nuevo `modulos/revision/`, con el permiso nuevo `REPORTE_ENVIAR` (solo del Personal del establecimiento), y el botón «Enviar a revisión» con su diálogo de confirmación en la captura. Diferencias con la historia, decididas por el equipo:

- El endpoint es el común de todas las transiciones (permiso según el destino, `transicion_estado` por el rol, `versionFila`, historial y `CAMBIO_ESTADO` en la bitácora), pero solo tiene habilitado `ENVIADO`; los demás destinos responden 422 `TRANSICION_NO_DISPONIBLE` hasta que HU-27, HU-28 y HU-29 los agreguen.
- Al enviar, el backend vuelve a validar lo guardado en la misma transacción. Con errores responde 422 `REPORTE_CON_ERRORES` con la validación, que reemplaza la del panel; los resultados de esa corrida quedan escritos.
- «Quedan visibles para el revisor»: las advertencias se envían tal cual y siguen `ABIERTO` en `resultado_validacion`. Mostrarlas en la revisión es de HU-28, y justificarlas queda fuera.
- «Ya no puedo editarlo»: después de enviar, guardar, agregar o quitar una vacuna y validar responden 409 `REPORTE_NO_EDITABLE`, y la captura abre en «Solo consulta».
- Se envía con el mes `ABIERTO` o `EN_CIERRE`, también después de la fecha límite. Con cambios sin guardar, el botón queda deshabilitado con una nota: el backend envía lo guardado.

Verificado contra la API real el 2026-10-30, como Personal del establecimiento (`cs1209`), en el reporte de octubre de 2026 del Centro de Salud Tajumulco (id 524), creado para la prueba. Con los 9 errores de `CAMPOS_COMPLETOS`, el botón estaba deshabilitado con «Corrija los errores para poder enviar.»; con las casillas llenas sin guardar, con «Guarde los cambios antes de enviar.». Después de guardar, con una advertencia de `SECUENCIA_DOSIS` (Hexavalente), el diálogo dijo «Se enviará con 1 advertencia», el reporte pasó a «Enviado» en «Solo consulta» y en «Mis reportes». En la base quedaron `ENVIADO` con `enviado_en`, la fila `BORRADOR → ENVIADO` del historial, la advertencia `ABIERTO` y la `CAMBIO_ESTADO` con `{ errores: 0, advertencias: 1 }`. El Revisor (`revisor2`) recibe 403 y queda su `ACCESO_DENEGADO`.

**Nota (2026-10-30, ajuste después del spec 34):** como la validación ya no corre al abrir el borrador (nota de HU-25), «Enviar a revisión» queda deshabilitado con «Valide el reporte antes de enviar.» hasta la primera validación; después siguen las notas de cambios sin guardar y de errores. El backend sigue validando lo guardado al enviar.

**Nota (2026-10-26, spec 25):** «Enviar a revisión» no debe enviar con cambios sin guardar: la validación y el envío leen lo guardado, no lo que se ve. `CapturaReporte.jsx` ya los calcula (`conCambios`, la misma regla que habilita «Guardar borrador» y el aviso al salir). El botón puede deshabilitarse con ellos o guardar antes de enviar.

**Nota (2026-10-30, spec 33):** el envío llama al motor del SPEC 33 (`validarReporte` de `modulos/produccion/validacion.service.js`) con lo guardado y se rechaza si quedan resultados `ERROR` en `ABIERTO`. Las advertencias se envían; justificarlas (`JUSTIFICADO`, `justificacion`) queda por decidir. La captura ya muestra el panel «Validación automática» y su nota "Corrija los errores para poder enviar. Las advertencias no bloquean el envío."

#### HU-27. Bandeja de revisión y asignación de revisor

> **Como** estadígrafa o revisor de la DDRISS, **quiero** ver los reportes enviados y asignármelos o asignarlos a otro revisor, **para** organizar la revisión del mes.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 5 | S3 | Kenneth García |

**Cómo se hará:** Pantalla de bandeja con filtros por periodo, municipio y estado; la asignación llena `revisor_id` y `asignado_en` y pasa el reporte a En revisión.

**Criterios de aceptación:**
- [x] Veo los reportes enviados de mi DDRISS ordenados por fecha de envío.
- [x] Al asignar un revisor, el reporte pasa a En revisión.
- [x] Puedo filtrar por periodo, municipio y estado.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 35 a `main`. Backend y frontend, en `specs/revision/35-hu-27-bandeja-de-revision.md`: `GET /revision/bandeja` y `GET /revision/revisores` (permiso `REPORTE_REVISAR`), el destino `EN_REVISION` de `POST /reportes/{id}/transiciones` con `revisorId` y `PATCH /reportes/{id}/revisor` (permiso `REPORTE_ASIGNAR`), y la pantalla «Bandeja de revisión» en «Revisión y cierre». Diferencias con la historia y el mockup, decididas por el equipo:

- De la pantalla 5 entran el encabezado, los chips, los filtros y la tabla; el panel de detalle con observaciones, «Solicitar corrección» y «Aprobar» es de HU-28, y «Cerrar periodo» del cierre del mes. La fila todavía no abre el reporte.
- El periodo es un mes a la vez: por defecto el `ABIERTO` o `EN_CIERRE` más antiguo de la DDRISS, y en el selector todos sus meses, también los cerrados. El estado son los chips del mockup (Por atender = Enviado + En revisión, y Sin enviar incluye los establecimientos con `reporta_5c` sin reporte del mes) más «Asignados a mí»; Cerrado cuenta también Rectificación.
- Se asigna a sí mismo o a otro revisor activo de la DDRISS. Además, el revisor asignado puede pasar un reporte en revisión a otro revisor (reasignar), sin cambiar el estado ni escribir historial, con una fila `ACTUALIZAR` en la bitácora.
- La bandeja incluye también un establecimiento que ya no está activo o dejó de reportar el 5C si tiene reporte del mes, para que su reporte enviado no desaparezca.
- El Revisor recibió `MUNICIPIO_CONSULTAR` (solo lectura) para el filtro de municipio.

Verificado contra la API real el 2026-10-30: como la estadígrafa (`estadigrafa`), la bandeja abrió septiembre de 2026 con 11 por atender; en octubre de 2026 el reporte 524 (Centro de Salud Tajumulco, enviado en la prueba de HU-26) apareció en «Por atender» con su advertencia y 130 dosis. El filtro de municipio, «Sin enviar» y agosto (cerrado) cambiaron la tabla y la URL. Se asignó el 524 a `revisor2`, que lo vio en «Asignados a mí» y lo reasignó a la estadígrafa. En la base quedaron `EN_REVISION` con `revisor_id` 2 y `asignado_en`, la fila `ENVIADO → EN_REVISION` del historial, la `CAMBIO_ESTADO` con `revisorId` 3 y la `ACTUALIZAR` de 3 a 2. El Personal del establecimiento (`cs1209`) recibe 403 en la bandeja y al pedir `EN_REVISION`, y no ve la opción en el menú.

#### HU-28. Revisar y solicitar corrección

> **Como** estadígrafa o revisor de la DDRISS, **quiero** revisar el detalle de un reporte y devolverlo con observaciones, **para** que el establecimiento corrija las inconsistencias.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 5 | S3 | Andrea López |

**Cómo se hará:** Vista de detalle con resultados de validación; endpoint `POST /reportes/{id}/observaciones`; transición a Corrección solicitada, que regresa el reporte a Borrador.

**Criterios de aceptación:**
- [x] Puedo escribir observaciones generales o por vacuna.
- [x] Al devolverlo, el reporte vuelve a Borrador y el establecimiento ve las observaciones.
- [x] No puedo devolver un reporte sin escribir al menos una observación.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 36 a `main`. Backend y frontend, en `specs/revision/36-hu-28-revisar-y-solicitar-correccion.md`: el destino `CORRECCION_SOLICITADA` de `POST /reportes/{id}/transiciones` con `observaciones` (permiso nuevo `REPORTE_SOLICITAR_CORRECCION`), `GET /reportes/{id}/observaciones`, `GET /reportes/{id}/validacion` y `revisor` en `GET /reportes/{id}`, y la pantalla «Revisar reporte» (`/revision/reportes/{id}`), que se abre desde la bandeja. Diferencias con la historia, decididas por el equipo:

- «El reporte vuelve a Borrador»: el revisor lo pasa a `CORRECCION_SOLICITADA`, como dice `transicion_estado`. Volver a `BORRADOR` es la transición del establecimiento (`CORRECCION_SOLICITADA → BORRADOR`), de HU-29.
- No hay `POST /reportes/{id}/observaciones`: las observaciones van en el cuerpo de la transición y se guardan en la misma transacción, para que no queden observaciones sueltas. El contrato tiene en su lugar un `GET` de lectura.
- Una observación general y una por vacuna como máximo en cada devolución; las de celda (`detalle_id`) quedan fuera. Solo el revisor asignado devuelve (otro revisor recibe 403 `NO_ES_REVISOR_ASIGNADO`). El comentario del historial es la observación general o «N observaciones por vacuna: …», y es lo que muestra «Mis reportes».
- La revisión es una pantalla propia, no el panel lateral del mockup: las vacunas en solo consulta, la validación guardada (sin volver a correr las reglas) y las observaciones anteriores. Las cifras de atribución y la mini gráfica del panel quedan fuera; «Aprobar» es de HU-30.
- El Revisor recibió `REPORTE_CONSULTAR` para leer el detalle y el formulario de su DDRISS; por eso «Registro de producción» y «Mis reportes» pasaron a pedir `REPORTE_CREAR` en el menú.

Verificado contra la API real el 2026-10-31. Como la estadígrafa (`estadigrafa`), revisora asignada del reporte 524 (octubre de 2026, Centro de Salud Tajumulco), la fila de la bandeja abrió la revisión con sus vacunas en solo consulta y la advertencia de `SECUENCIA_DOSIS`. «Solicitar corrección» sin texto avisó y llevó el foco a la observación general; con una general y una de Hexavalente, el diálogo las resumió y el reporte pasó a «Corrección solicitada» en la bandeja. En la base quedaron `CORRECCION_SOLICITADA` (versión 16, el mismo revisor), las dos filas de `observacion_revision` con el mismo `creado_en`, el historial `EN_REVISION → CORRECCION_SOLICITADA` con la observación general y la `CAMBIO_ESTADO` con las dos observaciones. Como `cs1209`, «Mis reportes» destacó octubre con el comentario y `GET /reportes/524/observaciones` trajo las dos. Como `revisor2`, el 524 abrió en solo consulta, sin el formulario, y su menú no tiene «Registro de producción» ni «Mis reportes».

#### HU-29. Corregir y reenviar un reporte devuelto

> **Como** personal del establecimiento, **quiero** ver las observaciones del revisor, corregir y reenviar, **para** completar el ciclo de revisión.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 3 | S3 | Christian Ramírez |

**Cómo se hará:** Las observaciones se muestran junto al formulario; al reenviar se repiten las validaciones.

**Criterios de aceptación:**
- [x] Veo cada observación junto a la vacuna a la que se refiere.
- [x] Al reenviar, el sistema vuelve a validar el reporte.
- [x] El historial guarda cada envío y cada devolución.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 37 a `main`. Backend y frontend, en `specs/revision/37-hu-29-corregir-y-reenviar.md`: el destino `BORRADOR` de `POST /reportes/{id}/transiciones` (permiso `REPORTE_EDITAR`, solo desde `CORRECCION_SOLICITADA` y con el mes `ABIERTO` o `EN_CIERRE`), y el reenvío marca atendidas las observaciones. Diferencias con la historia:

- El reporte devuelto se abre en la captura con el aviso «Devuelto para corrección» y el botón «Corregir reporte», que lo pasa a `BORRADOR`; desde ahí se corrige y se envía como siempre. `revisor_id` y `asignado_en` no cambian.
- La captura muestra solo las observaciones de la última devolución: la general arriba de las pestañas y la de cada vacuna dentro de su pestaña, con una marca. Se ven en `CORRECCION_SOLICITADA` y en el Borrador que sigue, hasta reenviar.
- «Al reenviar se repiten las validaciones» ya lo hacía el envío (SPEC 34): con errores responde 422 `REPORTE_CON_ERRORES`. Si el envío pasa, las observaciones pendientes quedan `atendida` con `atendida_en`, en la misma transacción, y la `CAMBIO_ESTADO` lleva `observacionesAtendidas`. No se marcan a mano.
- «El historial guarda cada envío y cada devolución» ya lo hacía `historial_estado_reporte`; lo comprueba `corregirReporte.test.js` con el ciclo completo. La línea de tiempo es de HU-34.
- En la bandeja, al asignar un reporte reenviado, el diálogo dice quién lo revisó antes y lo preselecciona si es otro revisor. «Revisar reporte» dice cuándo se atendió cada observación.
- La nota del spec 31 queda resuelta: el Borrador corregido es un Borrador más, así que se editan cantidades y se agregan y quitan vacunas; quitar una con observaciones sigue respondiendo 409 `VACUNA_CON_OBSERVACIONES`.

Verificado contra la API real el 2026-10-31 con el reporte 524 (octubre de 2026, Centro de Salud Tajumulco). Como `cs1209`, la captura mostró el aviso, la observación general y la de Hexavalente en su pestaña con la marca; «Corregir reporte» lo pasó a Borrador con las observaciones a la vista. Se corrigió la 2.ª dosis en menores de 1 año (y el total declarado, que `TOTAL_CUADRA` marcó), se validó sin errores y se reenvió. En la base quedaron `ENVIADO` con el mismo `revisor_id`, las dos observaciones atendidas, las filas `CORRECCION_SOLICITADA → BORRADOR` y `BORRADOR → ENVIADO` del historial y las dos `CAMBIO_ESTADO` (la del reenvío con `observacionesAtendidas: 2`). Como `estadigrafa`, la bandeja mostró el 524 «Enviado» con su revisora; el diálogo dijo «Lo revisó antes: María José Ramírez Orozco. Usted revisó este reporte antes.», se usó «Asignármelo» y «Revisar reporte» mostró «Atendida el …» en las dos. El 524 quedó `EN_REVISION` con la estadígrafa, para probar HU-30.

**Nota (2026-10-31, spec 36):** el revisor deja el reporte en `CORRECCION_SOLICITADA`; volver a `BORRADOR` es la transición del establecimiento (`CORRECCION_SOLICITADA → BORRADOR`, rol Establecimiento), que esta historia agrega a `PERMISO_POR_DESTINO`. Las observaciones se leen con `GET /reportes/{id}/observaciones` (de la devolución más reciente a la más antigua; las de una devolución comparten `creadoEn`), y `atendida`/`atendida_en` siguen sin usarse. «Mis reportes» ya muestra el comentario de la devolución. El reporte 524 (octubre de 2026, `cs1209`) quedó en `CORRECCION_SOLICITADA` con una observación general y una de Hexavalente para probar esta historia.

**Nota (2026-10-29, spec 31):** agregar y quitar vacunas del reporte solo se permite en Borrador. Esta historia debe decidir si también se permite cuando el reporte vuelve por Corrección solicitada, y qué pasa al quitar una vacuna con observaciones del revisor: hoy responde 409 `VACUNA_CON_OBSERVACIONES`, porque la llave de `observacion_revision` la dejaría en `NULL`. Detalle en `specs/produccion/31-vacunas-base-y-agregadas-al-reporte.md`.

#### HU-30. Aprobar un reporte

> **Como** estadígrafa o revisor de la DDRISS, **quiero** aprobar un reporte que pasó la revisión, **para** marcarlo como información válida.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 2 | S3 | Luis Suárez |

**Cómo se hará:** Transición APROBAR desde En revisión mediante `POST /reportes/{id}/transiciones`.

**Criterios de aceptación:**
- [x] Solo puedo aprobar reportes En revisión asignados a mí o a mi DDRISS.
- [x] El reporte aprobado ya no se puede editar.
- [x] La aprobación queda con fecha y usuario en el historial.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 38 a `main`. Backend y frontend, en `specs/revision/38-hu-30-aprobar-reporte.md`: el destino `APROBADO` de `POST /reportes/{id}/transiciones` con el permiso nuevo `REPORTE_APROBAR` (solo REVISOR), que llena `aprobado_por` y `aprobado_en` y acepta un `comentario` opcional para el historial. Diferencias con la historia:

- «Asignados a mí o a mi DDRISS»: solo aprueba el revisor asignado, como al devolver (HU-28). Otro revisor de la DDRISS recibe 403 `NO_ES_REVISOR_ASIGNADO`; si hace falta, primero se reasigna (HU-27). El mensaje de ese error pasó a «Solo el revisor asignado puede hacer esto con el reporte.».
- La «transición APROBAR» es el destino `APROBADO`. No revisa el estado del mes, y las advertencias abiertas no impiden aprobar: el diálogo las cuenta y la `CAMBIO_ESTADO` lleva `advertencias`.
- «Aprobar» va solo en «Revisar reporte», junto a «Solicitar corrección», con un `AlertDialog` que pide el comentario opcional. Si el revisor escribió observaciones, queda deshabilitado con la nota «Con observaciones, el reporte va a corrección: use «Solicitar corrección».».
- «Ya no se puede editar» ya lo cumplía el modelo: guardar, agregar o quitar vacunas y validar exigen `BORRADOR` (409 `REPORTE_NO_EDITABLE`), y la captura abre en «Solo consulta». Lo comprueba `aprobarReporte.test.js`.

Verificado contra la API real el 2026-10-31 con el reporte 524 (octubre de 2026, Centro de Salud Tajumulco), después de correr el 05. Como `revisor2`, la revisión mostró «Solo consulta» con «Solo el revisor asignado puede devolver o aprobar este reporte.». Como `estadigrafa`, escribir una observación general deshabilitó «Aprobar» con su nota y borrarla lo habilitó; el diálogo pidió el comentario (el 524 no tenía advertencias abiertas, así que no las contó) y se aprobó. En la base quedaron `APROBADO` con `aprobado_por` = la estadígrafa y `aprobado_en`, la fila `EN_REVISION → APROBADO` con el comentario y la `CAMBIO_ESTADO` con `advertencias: 0`; la bandeja lo mostró en «Aprobado». Como `cs1209`, «Mis reportes» dijo «Aprobado» y la captura abrió en «Solo consulta». El 524 quedó `APROBADO`, para probar HU-31.

#### HU-31. Cerrar el periodo

> **Como** estadígrafa o revisor de la DDRISS, **quiero** cerrar un periodo cuando sus reportes están aprobados, **para** que la información del mes quede fija y sirva de base para indicadores e informes.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 5 | S3 | Kenneth García |

**Cómo se hará:** Tarea programada (cron) que al vencer la fecha límite pasa `cierre_periodo` de ABIERTO a EN_CIERRE; endpoint `POST /periodos/{id}/cerrar` para el cierre final, que pasa los reportes aprobados a Cerrado y dispara el cálculo de indicadores.

**Criterios de aceptación:**
- [x] Al vencer la fecha límite de envío, la entrega se cierra automáticamente: no se crean reportes nuevos, pero los que están en revisión o devueltos siguen su ciclo.
- [x] El cierre final lo hace la estadígrafa; el sistema muestra cuántos reportes faltan por aprobar antes de cerrar.
- [x] Al cerrar, todos los reportes aprobados del periodo pasan a Cerrado.
- [x] Un reporte cerrado no se edita por el procedimiento ordinario.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 39 a `main`. Backend y frontend, en `specs/revision/39-hu-31-cerrar-periodo.md`: una tarea del servidor (`server.js`, al arrancar y cada hora) pasa a `EN_CIERRE` los meses `ABIERTO` cuya fecha límite ya pasó, y `POST /periodos/{id}/cerrar`, con el permiso nuevo `PERIODO_CERRAR` (solo REVISOR), cierra el mes y pasa sus reportes aprobados a `CERRADO` en una transacción. Diferencias con la historia:

- Es la única excepción a la regla 3 de `AGENTS.md`: el cierre cambia el estado de los reportes sin pasar por `/transiciones`, aunque revisa `APROBADO → CERRADO` en `transicion_estado` y deja historial y bitácora por reporte. Quedó escrita en la regla.
- El cierre final lo hace el rol REVISOR (el modelo no distingue a la estadígrafa), solo con el mes `EN_CIERRE`. Lo impiden los reportes que siguen en el ciclo: `ENVIADO`, `EN_REVISION`, `CORRECCION_SOLICITADA` y `BORRADOR` ya enviado alguna vez. Un borrador nunca enviado no lo impide y queda `BORRADOR`, sin editarse.
- «No se crean reportes nuevos»: además de la tarea, `POST /reportes` responde 409 `PERIODO_NO_ABIERTO` si la fecha límite pasó aunque la tarea no haya corrido. En `EN_CIERRE` el Personal sigue guardando y enviando cualquier borrador que ya exista, y Registro e Inicio le ofrecen esos meses si tiene un reporte en `BORRADOR` o `CORRECCION_SOLICITADA` (resuelve la nota del SPEC 37); «Mis reportes» muestra «Abrir» en ellos.
- «Muestra cuántos faltan»: la bandeja muestra «N de M aprobados o cerrados» y el botón «Cerrar periodo de {mes}», deshabilitado con «Faltan N reportes por aprobar.» o con la fecha límite si el mes sigue abierto. El mismo diálogo de confirmación se abre desde Administración › Periodos. `GET /revision/bandeja` trae el resumen en `cierre`.
- «Dispara el cálculo de indicadores»: el motor todavía no existe; queda una nota en HU-36.

Verificado contra la API real el 2026-10-31. Al arrancar el backend, la tarea pasó septiembre de 2026 (fecha límite 10/10/2026) a `EN_CIERRE`, con su `ACTUALIZAR` sin usuario en la bitácora; septiembre queda así. Como `estadigrafa`, la bandeja de septiembre mostró «10 de 31 aprobados o cerrados» y el botón deshabilitado con «Faltan 12 reportes por aprobar.». Junio de 2010 se preparó por SQL (la API no crea años antes de 2020) con un reporte aprobado de CS-1206 y se cerró desde «Periodos»: el mes quedó `CERRADO` con `cerrado_por` = la estadígrafa, el reporte 897 `CERRADO` con su historial y su `CAMBIO_ESTADO`, y apareció el aviso «Periodo de junio de 2010 cerrado: 1 reporte cerrado.». Como `cs1208`, Registro ofreció septiembre (reporte devuelto) con «Corregir reporte» y «Mis reportes» mostró «Abrir» en él; como `cs1206`, junio de 2010 y su septiembre enviado no tienen «Abrir».

**Nota (2026-10-23, spec 16):** Ampliar la fecha límite de un mes `EN_CIERRE` a hoy o después lo devuelve a `ABIERTO` (`PATCH /periodos/{id}`, SPEC 16); la tarea programada debe volver a revisarlo con la fecha nueva.

**Nota (2026-10-31, spec 37):** «Los devueltos siguen su ciclo» todavía no se cumple en la pantalla: Registro (`cargarMesesAbiertos`) y «Mis reportes» («Abrir») solo abren meses `ABIERTO`, así que un reporte devuelto en un mes `EN_CIERRE` no se puede corregir ni reenviar desde la pantalla. El backend sí lo permite: corregir (`BORRADOR`), guardar, validar y enviar aceptan el mes en `MESES_EDITABLES`. Esta historia debe resolverlo al pasar los meses a `EN_CIERRE`, por ejemplo ofreciendo en Registro los meses `EN_CIERRE` que tengan un reporte del establecimiento en `CORRECCION_SOLICITADA` o `BORRADOR`.

#### HU-32. Solicitar una rectificación

> **Como** personal del establecimiento, **quiero** pedir la corrección de un reporte ya cerrado indicando la justificación y los cambios, **para** corregir un error detectado después del cierre.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Personal de establecimiento | 5 | S3 | Andrea López |

**Cómo se hará:** Endpoint `POST /reportes/{id}/rectificaciones`; tablas `solicitud_rectificacion` y `rectificacion_detalle` con valores anteriores y nuevos.

**Nota (2026-10-31, spec 38):** corregir las cantidades de un reporte de un mes `CERRADO` (por ejemplo, un error que la DDRISS notifica meses después) es la rectificación de esta historia y de HU-33, no una devolución: aprobar y devolver solo existen antes del cierre, y aprobar no revisa el estado del mes. Al definirla, decidir quién la pide (la historia dice el Personal; el equipo comentó que también podría pedirla el administrador) y cómo se editan las cantidades.

**Nota (2026-10-31, spec 39):** para probarla, junio de 2010 está `CERRADO` en la base de prueba con el reporte 897 de CS-1206 (`cs1206`) en `CERRADO`; no tiene vacunas ni cantidades, porque se preparó por SQL. Los meses de 2026 hasta agosto también están cerrados en la semilla.

**Criterios de aceptación:**
- [x] Solo puedo solicitar rectificación de reportes Cerrados.
- [x] La justificación es obligatoria.
- [x] La solicitud muestra el valor anterior y el nuevo de cada dato.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 40 a `main`. Backend y frontend, en `specs/revision/40-hu-32-solicitar-rectificacion.md`: `POST /reportes/{id}/rectificaciones` (permiso nuevo `RECTIFICACION_SOLICITAR`) crea la `solicitud_rectificacion` `PENDIENTE` con una fila de `rectificacion_detalle` por celda que cambia, y `GET /rectificaciones` y `GET /rectificaciones/{id}` (`RECTIFICACION_CONSULTAR`) las consultan por ámbito. Diferencias con la historia:

- También la pide el administrador, para los establecimientos de su DDRISS; para leer los reportes cerrados recibe `REPORTE_CONSULTAR`.
- La solicitud trae los cambios desde el principio: la justificación y las cantidades nuevas, escritas en el formulario de captura con los valores del reporte cerrado. El reporte sigue `CERRADO` (no pasa por `RECTIFICACION` ni sube `versionFila`) y la cantidad anterior la lee el backend. Autorizar y aplicar es de HU-33.
- Una sola solicitud `PENDIENTE` por reporte (409 `RECTIFICACION_PENDIENTE`). Solo se rectifican cantidades de celdas: ni campos adicionales, ni vacunas, ni documento de respaldo (`evidencia_ruta` queda `NULL`), y no se corre el motor de validación. Una celda con cantidad no se vacía: se escribe 0.
- Pantallas: la opción de menú «Rectificaciones» (lista, nueva solicitud y detalle) y, en «Mis reportes», «Solicitar rectificación» o «Ver solicitud» en los reportes cerrados.

Verificado contra la API real el 2026-11-01, después de correr el 05. Como `cs1206`, «Mis reportes» ofreció «Solicitar rectificación» en sus meses cerrados; en agosto de 2026 (reporte 223), cambiar la 3.ª dosis propia (91 → 97) y la 1.ª dosis de migrantes (4 → 5) las resaltó y las listó; enviar sin justificación mostró el error con el foco en ella, y con justificación se creó la solicitud 12 y «Mis reportes» pasó a «Ver solicitud». Como `admin.prueba`, el menú mostró solo Inicio, Rectificaciones y Administración; la lista trajo las solicitudes de toda la DDRISS; vaciar una casilla pidió escribir 0, y se creó la solicitud 13 para agosto de Centro de Salud Catarina (reporte 233, 2.ª dosis 17 → 15). En la base, las dos quedaron `PENDIENTE` con su detalle (anterior y nuevo), su `CREAR` del módulo `RECTIFICACION`, y los reportes siguen `CERRADO` con la misma `version_fila` y las mismas cantidades. Las solicitudes 12 y 13 quedan para probar HU-33.

#### HU-33. Resolver una rectificación

> **Como** estadígrafa o revisor de la DDRISS, **quiero** aprobar o rechazar las solicitudes de rectificación, **para** controlar los cambios a información cerrada.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 3 | S3 | Kenneth García |

**Cómo se hará:** Bandeja de rectificaciones; al aprobar, se aplican los cambios, el reporte regresa a Cerrado y se recalculan los indicadores afectados.

**Nota (2026-11-01, spec 40):** la solicitud ya trae los cambios en `rectificacion_detalle` (celda, cantidad anterior y nueva) y el reporte sigue `CERRADO` mientras está `PENDIENTE`, así que autorizar debe aplicar esos cambios y dejar el reporte `CERRADO` en una transacción; falta decidir si pasa por `RECTIFICACION` (la transición existe para REVISOR, con comentario) y cómo se sube `numero_rectificacion`. Al aplicar, la cantidad actual de la celda puede ya no ser la anterior guardada. Los cambios no tocan `datos_adicionales` (por ejemplo, `total_dosis_declarado`), que puede dejar de cuadrar con la suma. La semilla (03) sigue el flujo anterior en el reporte 228: la solicitud 2 está `AUTORIZADA` sin detalle y el reporte en `RECTIFICACION`. El revisor necesita `RECTIFICACION_CONSULTAR` (hoy solo lo tienen el Personal y el administrador) y la pantalla «Rectificaciones» es donde va su bandeja. Para probar, las solicitudes 12 (reporte 223, CS-1206) y 13 (reporte 233, CS-1216) quedaron `PENDIENTE` en la base de prueba.

**Criterios de aceptación:**
- [x] Al aprobar, los datos cambian y el reporte vuelve a Cerrado.
- [x] Al rechazar, debo indicar el motivo y los datos no cambian.
- [x] Toda rectificación queda en la bitácora con valores anteriores y nuevos.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 41 a `main`. Backend y frontend, en `specs/revision/41-hu-33-resolver-rectificacion.md`: `POST /rectificaciones/{id}/aprobar` y `POST /rectificaciones/{id}/rechazar`, con el permiso nuevo `RECTIFICACION_RESOLVER` (solo REVISOR, que también recibe `RECTIFICACION_CONSULTAR`). Diferencias con la historia:

- La resuelve cualquier revisor de la DDRISS del reporte, no solo el que lo revisó; el administrador no.
- Aprobar autoriza y aplica de una vez, en una transacción: el reporte pasa de `CERRADO` a `RECTIFICACION` y de vuelta a `CERRADO` (dos filas de historial, revisadas en `transicion_estado`), las celdas toman la cantidad nueva, `numero_rectificacion` y `version_fila` suben 1, el `total_declarado` de cada vacuna que cambia pasa a ser la suma nueva, y la solicitud pasa directo a `APLICADA` (no queda `AUTORIZADA`). Si una celda ya no tiene la cantidad anterior, responde 409 y no aplica nada.
- El comentario es opcional al aprobar y obligatorio al rechazar (el motivo). La bitácora lleva `APLICAR_RECTIFICACION` (con la cantidad anterior y la nueva de cada celda) o `RECHAZAR_RECTIFICACION`, además de los `CAMBIO_ESTADO` del reporte.
- No se recalculan indicadores (HU-36 todavía no existe) ni se corre el motor de validación. Si el campo adicional `total_dosis_declarado` deja de cuadrar, el detalle de la solicitud lo avisa antes de aprobar.
- Pantalla: en «Rectificaciones», la lista del revisor arranca en pendientes, y el detalle de una pendiente tiene «Aprobar» y «Rechazar» (cada uno con su diálogo), el aviso de totales y el enlace «Ver reporte», cuyo «Volver» regresa a la solicitud.
- Las solicitudes de la semilla del flujo anterior (la 2 `AUTORIZADA` y el reporte 228 en `RECTIFICACION`; la 3 `PENDIENTE` sin detalle) no se tocaron: la 3 solo se puede rechazar.

Verificado contra la API real el 2026-11-01, después de correr el 05. Como la estadígrafa, «Rectificaciones» abrió en pendientes con las solicitudes 12, 13 y 3; «Ver reporte» abrió el reporte 223 en solo lectura; «Aprobar» sin comentario aplicó la 12 (reporte 223: 1.ª dosis de migrantes 4 → 5 y 3.ª dosis propia 91 → 97), y «Rechazar» la 13 sin motivo mostró el error con el foco en el campo; con motivo quedó `RECHAZADA`. En la base, el 223 quedó `CERRADO` con `numero_rectificacion` 1, `version_fila` 6, las dos filas de historial y su `APLICAR_RECTIFICACION`; el 233 quedó igual (17, `version_fila` 5) con su `RECHAZAR_RECTIFICACION`. Como `cs1206`, «Mis reportes» volvió a ofrecer «Solicitar rectificación» en agosto de 2026 y la lista mostró la 12 `APLICADA`, sin «Aprobar» ni «Rechazar».

#### HU-34. Historial de estados del reporte

> **Como** estadígrafa o revisor de la DDRISS, **quiero** ver la línea de tiempo de estados de un reporte, **para** saber quién hizo cada cambio y cuándo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 3 | S3 | Andrea López |

**Cómo se hará:** Endpoint `GET /reportes/{id}/historial`; tabla `historial_estado_reporte` que se llena automáticamente en cada transición.

**Nota (2026-10-31, spec 37):** el historial ya guarda cada creación, envío, asignación, devolución y corrección (`CORRECCION_SOLICITADA → BORRADOR`), cada una con su usuario, en `historial_estado_reporte`; lo comprueba `backend/tests/corregirReporte.test.js` con el ciclo completo. `GET /reportes/{id}/historial` sigue provisional en el contrato (sin implementar).

**Criterios de aceptación:**
- [x] Cada cambio de estado muestra estado anterior, nuevo, usuario, fecha y comentario.
- [x] El historial no se puede editar ni borrar.
- [x] El personal del establecimiento puede ver el historial de sus propios reportes.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 42 a `main`. Backend y frontend, en `specs/produccion/42-hu-34-historial-de-estados-del-reporte.md`: `GET /reportes/{id}/historial` con `REPORTE_CONSULTAR` (sin permisos nuevos), por ámbito, del más antiguo al más reciente. Diferencias con la historia:

- «No se puede editar ni borrar»: la base impide el `UPDATE` con un trigger (`09_historial_inmutable_mysql.sql`), pero no el `DELETE`, porque las pruebas borran el historial de sus reportes al limpiar; la API no tiene ningún endpoint que modifique o borre el historial.
- Cada cambio muestra el usuario con su rol **actual**: la tabla no guarda el que tenía en ese momento.
- Solo cambios de estado: la reasignación de revisor no escribe historial y no aparece.
- Pantallas: una tarjeta «Historial de estados» en «Revisar reporte» (el revisor, en cualquier estado), un botón «Historial» con diálogo en cada fila de «Mis reportes» (el Personal, también en los meses cerrados) y una tarjeta plegable en la captura, que pide el historial al desplegarse. El administrador puede usar el endpoint, pero no tiene pantalla.

### Sprint 4 (24/10 – 02/11): Indicadores, análisis y visualización

#### HU-35. Configurar indicadores

> **Como** integrante de Epidemiología, **quiero** configurar cada indicador (numerador, denominador, meta y prorrateo mensual) para las vacunas, **para** que el cálculo siga el método de la DDRISS y se pueda ajustar sin programar.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 5 | S4 | Christian Ramírez |

**Cómo se hará:** Colección `configuracion_indicadores` en MongoDB con versión; prorrateo `MENSUAL_LINEAL` (población ÷ 12 × número de mes).

**Criterios de aceptación:**
- [x] Puedo definir la meta de cada indicador.
- [x] Puedo indicar qué dosis cuenta para el numerador (la que completa el esquema, es decir, la última dosis sin refuerzos).
- [x] Puedo definir los umbrales del semáforo que usa el mapa.
- [x] Un cambio de configuración crea una versión nueva y no altera resultados anteriores.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 43 a `main`. Backend y frontend, en `specs/configuracion/43-hu-35-configurar-indicadores.md`: la pantalla «Configuración de indicadores» (`/administracion/indicadores`, hijo de «Administración») y siete operaciones bajo `/configuracion-indicadores` con los permisos `INDICADOR_CONFIG_CONSULTAR` e `INDICADOR_CONFIG_EDITAR`, solo de Epidemiología (que también recibe `CONFIGURACION_CONSULTAR`). Diferencias con la historia, decididas por el equipo:

- Epidemiología maneja solo los indicadores de su DDRISS. Una versión de la DDRISS reemplaza a la nacional del mismo código; las nacionales se ven y se les publica una versión de la DDRISS, pero no se apagan. Publicación directa, sin borradores, con motivo obligatorio; desactivar y activar como las reglas (HU-24).
- Se crean indicadores `COBERTURA`, `AVANCE_META_MES`, `BRECHA` y `DESERCION`, de una vacuna cada uno; `PROYECCION` solo se versiona (su método es de HU-39). El backend genera el código `{PREFIJO}_{VACUNA}{DOSIS}` (`COB_SPR1`, `DES_HEXA1_3`) y rechaza (409) otro indicador con el mismo tipo, vacuna y dosis que ya aplique.
- Se editan la dosis (el editor precarga la que completa el esquema, pero acepta cualquier dosis activa), el grupo de población, el grupo de edad que cuenta, el prorrateo (`NINGUNO` o `MENSUAL_LINEAL` en cobertura y brecha; en avance es siempre `MENSUAL_LINEAL`), el valor de la meta (en avance, siempre 100) y el semáforo. La atribución, los estados del reporte, el acumulado, la alerta y los `parametros` no se editan.
- El semáforo son dos cortes y tres franjas (rojo, amarillo y verde; invertidas en deserción). `DES_HEXA1_3` de la semilla tiene dos franjas: se ve tal cual y una versión nueva pide los dos cortes.
- «No altera resultados anteriores»: las versiones publicadas no se editan y `resultado_indicador` guarda código y versión; el motor (HU-36) todavía no existe.

#### HU-36. Calcular la cobertura contra la meta del mes

> **Como** integrante de Epidemiología, **quiero** obtener la cobertura acumulada por vacuna y municipio comparada con la meta del mes, **para** saber si cada municipio va al día con su meta.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 8 | S4 | Christian Ramírez |

**Cómo se hará:** Servicio de cálculo en el backend; endpoint `POST /indicadores/corridas`; usa solo reportes cerrados y la vista `v_produccion_atribuida` (Excel 3); guarda en `corrida_calculo` y `resultado_indicador`.

**Nota (2026-11-01, spec 41):** aprobar una rectificación (`POST /rectificaciones/{id}/aprobar`, `aprobarRectificacion` en `modulos/revision/rectificaciones.service.js`) cambia las cantidades de un reporte ya cerrado y no recalcula nada, porque el motor todavía no existe. Al implementarlo, una rectificación aplicada debe disparar una corrida con motivo `RECTIFICACION` para el año y el mes del reporte (y los meses siguientes del acumulado).

**Criterios de aceptación:**
- [x] Meta del mes = población ÷ 12 × número de mes, y el avance es dosis acumuladas ÷ meta del mes × 100.
- [x] Las dosis se asignan al municipio de residencia (procedencia); las de Migrantes no cuentan para la cobertura y las del Hospital de San Marcos sí.
- [x] Un caso de prueba con datos conocidos (por ejemplo, 541 de población a junio ≈ 270 dosis) da el resultado esperado.
- [x] Cada resultado guarda la versión de configuración usada.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 44 a `main`. Backend y frontend, en `specs/indicadores/44-hu-36-calcular-cobertura-contra-meta.md`: el motor `modulos/indicadores/` calcula `COBERTURA` y `AVANCE_META_MES` (con `brecha_dosis` y `cumple_meta`) por municipio de procedencia y para toda la DDRISS, y lo guarda en una `corrida_calculo` con sus `resultado_indicador`. Endpoints `POST /indicadores/corridas` (`INDICADOR_CALCULAR`), `GET /indicadores/corridas`, `GET /indicadores/corridas/{id}` y `GET /indicadores/resultados` (`INDICADOR_CONSULTAR`), y la pantalla «Indicadores» en su versión mínima. Diferencias con la historia, decididas por el equipo:

- El modelo pasa a la v0.11: `corrida_calculo.ddriss_id` (script `10_corrida_ddriss_mysql.sql`). Cada corrida es de una DDRISS y la vigente es la última `COMPLETADA` de su DDRISS, año y mes.
- «Usa solo reportes cerrados»: el numerador solo cuenta reportes `CERRADO`, pero una corrida manual puede tener como corte cualquier mes del calendario; si algún mes de enero al corte no estaba cerrado, la corrida es parcial y la pantalla lo avisa.
- La fórmula de la historia es la de `AVANCE_META_MES`; `COBERTURA` usa el prorrateo y la meta de su versión. `BRECHA`, `DESERCION` y `PROYECCION` se omiten en la corrida (con «Su cálculo todavía no está disponible.») hasta sus historias. Un municipio sin población deja la fila sin calcular, y entonces tampoco se calcula la de la DDRISS.
- Se calcula sola al cerrar el mes (`CIERRE_PERIODO`) y al aplicar una rectificación (`RECTIFICACION`, por el mes del reporte y cada mes cerrado siguiente del año), después de confirmar; si falla, la corrida queda `FALLIDA` y el cierre o la rectificación siguen confirmados.
- Calculan Epidemiología, el Revisor y el Administrador; consultan ellos y la Autoridad (la nacional elige la DDRISS). Epidemiología recibe `PERIODO_CONSULTAR` (ve «Periodos» en solo lectura) y la Autoridad `DDRISS_CONSULTAR`.

Verificado contra la API real el 2026-11-04, después de correr el 10 y el 05. Como `admin.prueba`, «Indicadores» mostró la corrida de la semilla de agosto de 2026; «Calcular» agosto creó la corrida 95 (93 resultados: `COB_HEXA3`, `AVANCE_HEXA3` y `COB_BCG`; `BRECHA_HEXA3`, `DES_HEXA1_3` y `PROY_COB_HEXA3` omitidos), vigente en lugar de la 1. El total de la DDRISS dio 13,680 dosis contra 13,707 de la semilla: Concepción Tutuapa +6 por la rectificación 12 aplicada (SPEC 41) y San Rafael −33 porque su reporte 228 sigue en `RECTIFICACION`. Septiembre (`EN_CIERRE`) avisó en el diálogo y quedó como corrida 96 parcial. Como `autoridad.nacional`, la pantalla mostró el selector de DDRISS sin «Calcular»; como `epidemiologia`, «Calcular» y «Periodos» en solo lectura. Las corridas 95 y 96 quedan en la base.

**Nota (2026-11-03, spec 43):** los indicadores que se calculan son los que aplican a la DDRISS en el momento de la corrida (SPEC 43: la `VIGENTE` de la DDRISS antes que la nacional del mismo código, como las reglas), con `aplica_a[0]` (un solo elemento). `resultado_indicador` guarda el código y la versión usados. El semáforo son tres franjas `verde`/`amarillo`/`rojo` (`aCortes` en `tiposIndicador.js`); `DES_HEXA1_3` de la semilla tiene dos. La configuración la leen `listarConfigIndicadores` o los documentos de `configuracion_indicadores` (`modulos/configuracion/indicadores.service.js`).

**Nota (2026-10-31, spec 39):** el cálculo debe dispararse al cerrar el mes. `POST /periodos/{id}/cerrar` (`modulos/revision/cierre.service.js`) todavía no crea `corrida_calculo`; esta historia la agrega con el motivo `CIERRE_PERIODO`.

#### HU-37. Calcular la brecha de dosis

> **Como** integrante de Epidemiología, **quiero** ver cuántas dosis faltan para alcanzar la meta, **para** planificar acciones de vacunación donde más se necesitan.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 3 | S4 | Christian Ramírez |

**Cómo se hará:** Se calcula en la misma corrida de indicadores: brecha = meta − dosis acumuladas.

**Nota (2026-11-04, spec 44):** la corrida ya existe (`modulos/indicadores/`): esta historia agrega `BRECHA` a `CALCULADORES` en `calculadores.js` (hoy la corrida la omite), con la misma lectura de `motor.service.js`. Las filas de `COBERTURA` y `AVANCE_META_MES` ya llenan `brecha_dosis` contra su propia meta, y la pantalla «Indicadores» la muestra como «Dosis que faltan».

**Criterios de aceptación:**
- [x] La brecha se muestra por vacuna y municipio.
- [x] Si se superó la meta, la brecha se muestra como 0 y se indica el excedente.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 45 a `main`. Backend y frontend, en `specs/indicadores/45-hu-37-calcular-brecha-de-dosis.md`: la corrida calcula los indicadores `BRECHA` (`CALCULADORES.BRECHA = calcularContraMeta`) y `GET /indicadores/resultados` agrega, al leer, `metaDosis`, `excedenteDosis` y, en la fila departamental, `sumaBrechasMunicipales`. En «Indicadores», un indicador `BRECHA` se ve en `TablaBrecha.jsx`, ordenado de mayor a menor brecha, y en cobertura y avance «Dosis que faltan» indica el excedente («0 (+8 de excedente)»). Sin cambios en la base ni en los permisos. Diferencias con la historia, decididas por el equipo:

- La fórmula es la de cobertura y la semilla: `valor` es el porcentaje contra el denominador (con el prorrateo y la meta de la versión, `NINGUNO` y 95 % por defecto) y `brecha_dosis` las dosis que faltan.
- El excedente no se guarda: se calcula al leer. `metaDosis` sale de la brecha guardada (numerador + brecha si falta algo y, si no, ⌈meta × denominador⌉ sin pasar del numerador), porque el denominador se guarda redondeado a 2 decimales.
- La fila «Total de la DDRISS» muestra la brecha contra el total del departamento y, debajo, la suma de lo que falta en cada municipio, donde los que pasaron la meta no compensan a los demás.
- Sin gráficas: las barras de brecha de `Indicadores.html` son de HU-41.

Verificado contra la API real el 2026-11-04. Como `epidemiologia`, «Calcular» agosto de 2026 creó la corrida 109, vigente, con 124 resultados (31 de `BRECHA_HEXA3`; solo `DES_HEXA1_3` y `PROY_COB_HEXA3` omitidos). La brecha coincidió con la corrida 1 de la semilla en 28 municipios (San Marcos 403, Malacatán 904); Concepción Tutuapa dio 694 (700 en la semilla) por la rectificación 12 y San Rafael 155 (122) por el reporte 228 en `RECTIFICACION`, las mismas diferencias del SPEC 44. Departamental: 9,643 contra el total y 9,648 de suma municipal. En el avance, El Rodeo, Esquipulas Palo Gordo y San Marcos mostraron su excedente (+6, +11 y +8). La corrida 109 queda en la base.

#### HU-38. Calcular la tasa de deserción entre dosis

> **Como** integrante de Epidemiología, **quiero** conocer la deserción entre la primera y la última dosis de una vacuna, **para** identificar municipios donde la gente no completa el esquema.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 5 | S4 | Luis Suárez |

**Cómo se hará:** Indicador configurado en MongoDB: (primera dosis − última dosis) ÷ primera dosis × 100.

**Nota (2026-11-03, spec 43):** los indicadores `DESERCION` (con `dosis_inicial` y `dosis_final`) los crea Epidemiología desde «Configuración de indicadores», y su semáforo es descendente (verde hasta el primer corte). Se calculan los que aplican a la DDRISS en el momento de la corrida.

**Nota (2026-11-04, spec 44):** esta historia agrega `DESERCION` a `CALCULADORES` (`modulos/indicadores/calculadores.js`); hoy la corrida la omite. `leerDatos` de `motor.service.js` lee los numeradores por vacuna y dosis de todas las vacunas de la corrida, así que la primera y la última dosis ya están ahí; `referenciasDe` hoy exige `aplica_a[0].dosis` y `clasificacion_poblacion`, y habrá que adaptarlo a `dosis_inicial`/`dosis_final`. `colorDelValor` ya pinta el semáforo descendente.

**Nota (2026-11-04, spec 45):** `BRECHA` ya está en `CALCULADORES`. «Indicadores» elige la tabla por el tipo (`TablaBrecha` para `BRECHA`, en `PaginaIndicadores.jsx`) y el título sale de la `etiqueta` de `paginas/configuracion/tiposIndicador.js`: la deserción puede traer su propia tabla de la misma forma. `metaYExcedente` (`calculadores.js`) da `null` sin meta o sin denominador.

**Criterios de aceptación:**
- [x] Se calcula por vacuna, municipio y periodo.
- [x] Si no hay primeras dosis, el indicador se muestra como no calculable, sin error.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 46 a `main`. Backend y frontend, en `specs/indicadores/46-hu-38-calcular-desercion-entre-dosis.md`: la corrida calcula los indicadores `DESERCION` (`CALCULADORES.DESERCION = calcularDesercion`), y `referenciasDe` y `dosisPorMunicipio` (`motor.service.js`) aceptan los indicadores de dos dosis sin grupo de población. En «Indicadores», un indicador `DESERCION` se ve en `TablaDesercion.jsx`: dosis iniciales, finales, pérdida y la deserción con su semáforo, de mayor a menor, y «Sin primeras dosis» al final. Sin cambios en la base, en los permisos ni en el contrato de `ResultadoIndicador` (solo sus descripciones). Diferencias con la historia, decididas por el equipo:

- Se guarda como la semilla: `numerador` = dosis iniciales − dosis finales (la pérdida), `denominador` = dosis iniciales, `dosis_id` = la dosis final y `brecha_dosis` NULL. Las dosis finales se deducen al mostrar.
- Con datos acumulados en el año, las dosis finales pueden superar a las iniciales: el valor negativo se guarda tal cual y la pantalla lo marca como «Deserción negativa», con una línea que lo explica.
- La deserción no usa la población: solo deja de calcularse sin dosis iniciales, también en la fila departamental, que suma las iniciales y las finales de los municipios.
- Sin gráficas ni mapa: las barras de deserción de `Indicadores.html` son de HU-41 y la capa del mapa, de HU-42.

Verificado contra la API real el 2026-11-04. Como `epidemiologia`, «Calcular» agosto de 2026 creó la corrida 181, vigente en lugar de la 109, con las 31 filas de `DES_HEXA1_3` (dosis D3, meta 10, sin brecha); su bitácora ya solo omite `PROY_COB_HEXA3`. La deserción coincidió con la corrida 1 de la semilla en 28 municipios (San Marcos 76 de 1,051 = 7,2 %); Concepción Tutuapa dio 7,3 % (8,1 % en la semilla) y San Rafael 7,3 % (7,4 %), por las mismas diferencias del SPEC 44 (la rectificación 12 y el reporte 228 en `RECTIFICACION`). Departamental: 1,118 de 14,798 = 7,6 %. Esquipulas Palo Gordo (10,8 %) fue el único municipio sobre la meta y salió en rojo. La corrida 181 queda en la base.

#### HU-39. Proyectar la cobertura al cierre del año

> **Como** integrante de Epidemiología, **quiero** ver una proyección de la cobertura al final del año según el ritmo actual, **para** anticipar qué municipios no llegarán a la meta.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 8 | S4 | Luis Suárez |

**Cómo se hará:** Proyección lineal en el backend a partir del promedio mensual de dosis; se guarda como resultado de tipo estimación.

**Nota (2026-11-04, spec 44):** esta historia agrega `PROYECCION` a `CALCULADORES` (hoy la corrida la omite) y guarda sus filas con `es_proyeccion = TRUE`. «Se recalcula al cerrar cada periodo» ya ocurre: el cierre del mes crea una corrida `CIERRE_PERIODO`.

**Nota (2026-11-04, spec 45):** `GET /indicadores/resultados` calcula `metaDosis` y `excedenteDosis` en todas las filas que tienen meta y denominador, también las de proyección; si una proyección no debe mostrarlos, la tabla de su tipo (como `TablaBrecha` en `PaginaIndicadores.jsx`) los omite.

**Nota (2026-11-03, spec 43):** los indicadores `PROYECCION` no se crean desde la pantalla: solo se publican versiones que cambian el nombre, la descripción y la meta. Su método (`parametros`: `indicador_base`, `metodo`, `meses_ventana`, `horizonte`) se copia de la versión base, así que esta historia lo define.

**Criterios de aceptación:**
- [x] La proyección se muestra claramente marcada como estimación, distinta de los datos reales.
- [x] Se recalcula al cerrar cada periodo.
- [x] Se explica el método en una nota visible en pantalla.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 47 a `main`. Backend y frontend, en `specs/indicadores/47-hu-39-proyectar-cobertura-al-cierre-del-anio.md`: la corrida calcula los indicadores `PROYECCION` (`CALCULADORES.PROYECCION = calcularProyeccion`) y guarda sus filas con `es_proyeccion = TRUE`; `GET /indicadores/resultados` agrega en ellas el campo `proyeccion` (`indicadorBase`, `mesesVentana`, `mesesUsados`, `dosisAcumuladas`, `ritmoMensual`), armado al leer. En «Indicadores», un indicador `PROYECCION` se ve en `TablaProyeccion.jsx`: la insignia «Estimación», las columnas estimadas sobre fondo gris, de menor a mayor cobertura proyectada, y la nota del método debajo. Sin cambios en la base ni en los permisos. Diferencias con la historia, decididas por el equipo:

- «Promedio mensual de dosis» es el promedio de los últimos `meses_ventana` (3) meses **cerrados** hasta el corte: dosis a diciembre = acumulado + ritmo × (12 − mes de corte). Un mes sin cerrar no entra en la ventana; si hay menos, se usan los que haya.
- La vacuna, la dosis, el filtro de dimensiones y el grupo de población salen del indicador base (`parametros.indicador_base`, de cobertura, avance o brecha) que calcula la misma corrida; si no aplica o se omite, la proyección se omite con su motivo. La cobertura proyectada es contra la población anual, con la meta de la proyección.
- Sin meses cerrados en la ventana, las filas quedan no calculables («Sin meses cerrados»). Otros métodos u horizontes se omiten.
- Sin gráfica ni banda de rango probable: la línea punteada de `Indicadores.html` es de HU-41.

Verificado contra la API real el 2026-11-05. Como `epidemiologia`, «Calcular» agosto de 2026 creó la corrida 232, vigente en lugar de la 181, con 186 resultados y sin omitidos: las 31 filas de `PROY_COB_HEXA3` con `es_proyeccion = TRUE`. San Marcos (975 acumuladas, ritmo 128,67 de junio a agosto) dio 1,490 dosis y 102,7 %; Malacatán 1,543 (75,3 %, faltarían 405) y Tacaná 966 (81,9 %, faltarían 155), iguales a la cuenta por SQL; departamental 20,525 de 24,550 (83,6 %). Septiembre (`EN_CIERRE`) quedó como corrida 233 parcial, con la ventana todavía de junio a agosto. Como `autoridad.nacional`, la tabla se vio en solo lectura. Las corridas 232 y 233 quedan en la base.

#### HU-40. Dashboard por rol

> **Como** integrante de Epidemiología o autoridad, **quiero** ver un resumen de la información más importante al entrar al sistema, **para** conocer la situación general sin entrar a cada pantalla.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología / Autoridad | 5 | S4 | Kenneth García |

**Cómo se hará:** Pantalla inicial en React con tarjetas (componente Card de shadcn/ui): reportes pendientes, avance general y alertas activas según el rol.

**Criterios de aceptación:**
- [x] La pantalla muestra solo tarjetas de resumen, sin gráficas pesadas.
- [x] El contenido cambia según el rol (por ejemplo, el establecimiento ve sus reportes pendientes).
- [x] Carga en menos de 3 segundos con datos de prueba.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 48 a `main`. Backend y frontend, en `specs/indicadores/48-hu-40-dashboard-por-rol.md`: las tarjetas del Inicio de los cinco roles (HU-11) que ya tienen de dónde leer muestran datos reales, con los endpoints existentes y uno nuevo, `GET /revision/avance` (permiso `REPORTE_AVANCE_CONSULTAR`: cuántos reportes del mes hay en cada estado; sin `periodoId`, el mes que se está cerrando). Diferencias con la historia, decididas por el equipo:

- Además de Epidemiología y la Autoridad, el Revisor (la estadígrafa) tiene su resumen completo, y el Establecimiento suma «Validaciones pendientes».
- Las tarjetas de indicadores usan el último mes con corrida vigente y el primer indicador `AVANCE_META_MES` (el que «Indicadores» muestra por defecto); la Autoridad nacional elige la DDRISS, con selector solo si hay más de una.
- La segunda fila de `Main.html` («Avance del cierre») es una barra apilada hecha con CSS, sin Recharts.
- Siguen en «Sin datos todavía»: las alertas (HU-50 a HU-52), «Cambios en catálogos» y «Actividad de la bitácora» (HU-54), y «Cobertura de mi municipio» y «Tendencia mensual» del Establecimiento (ninguna historia las cubre todavía).

Verificado contra la API real el 2026-11-05, con el build servido por `vite preview` (en `npm run dev` React dobla cada petición y los tiempos no son los de producción). Tiempo desde la recarga de `/inicio`, con la recuperación de la sesión, hasta que no queda ningún esqueleto: Epidemiología 2,2 a 2,5 s, Autoridad nacional 2,7 s, Revisor 1,8 s, Establecimiento (CS-1201) 1,8 a 1,9 s y Administrador 1,3 s. Las cifras coinciden con la API: avance departamental de Hexavalente 3 74,3 % (corrida 233, septiembre, parcial), 0 de 30 municipios en meta, proyección a diciembre 76,6 %, los cinco de menor avance (Tajumulco, Ixchiguán, Concepción Tutuapa, Ocós y San Lorenzo), septiembre en cierre con 0 de 31 cerrados (11 aprobados, 5 en revisión, 1 en corrección, 5 enviados y 9 sin enviar), 10 reportes por atender (5 asignados a la estadígrafa), 1 rectificación pendiente y 8 errores abiertos en el reporte de octubre de CS-1201.

#### HU-41. Pantalla de indicadores con gráficas y filtros

> **Como** integrante de Epidemiología, **quiero** consultar los indicadores en tablas y gráficas filtrando por vacuna, municipio, distrito y periodo, **para** analizar la cobertura con detalle.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 8 | S4 | Kenneth García |

**Cómo se hará:** Pantalla de indicadores con gráficas de Recharts a través del componente Chart de shadcn/ui (toman los colores del tema); endpoint `GET /indicadores/resultados` con filtros.

**Nota (2026-11-04, spec 44):** la opción «Indicadores» ya tiene una versión mínima (`paginas/indicadores/PaginaIndicadores.jsx`): año, mes de corte e indicador en la URL, la corrida vigente con su aviso de parcial, la tabla por municipio con el color del semáforo y el historial de corridas. Lee `GET /indicadores/resultados` (la corrida vigente del mes, con `color` y `calculable`) y `GET /indicadores/corridas`; esta historia la amplía con gráficas y filtros.

**Nota (2026-11-04, spec 45):** cada fila trae también `metaDosis` y `excedenteDosis`, y la departamental `sumaBrechasMunicipales` (calculados al leer). Las barras «Brecha a la meta proporcional» de `Indicadores.html` pueden leer `brechaDosis` de un indicador `BRECHA`; su total del mockup (1,801) es la suma municipal, no la brecha de la fila departamental. `TablaBrecha.jsx` ya ordena los municipios de mayor a menor brecha (`ordenarPorBrecha`).

**Nota (2026-11-04, spec 46):** una fila `DESERCION` guarda la pérdida en `numerador` y las dosis iniciales en `denominador` (las finales son `denominador − numerador`); `valor` es la tasa, que puede ser negativa. Las barras «Deserción entre Hexa 1 y Hexa 3» de `Indicadores.html` pueden leer `valor` y dibujar `meta` como línea de umbral. `TablaDesercion.jsx` ya ordena de mayor a menor (`ordenarPorDesercion`) y reutiliza `InsigniaValor` de `PaginaIndicadores.jsx`.

**Nota (2026-11-05, spec 47):** las filas `PROYECCION` llevan `esProyeccion: true`; `numerador` son las dosis proyectadas a diciembre, `denominador` la población anual y `valor` la cobertura estimada. Para la línea punteada de «Avance acumulado y proyección», el punto del mes k (después del corte) es `proyeccion.dosisAcumuladas + proyeccion.ritmoMensual × (k − mes)` ÷ `denominador` × 100, y diciembre es `valor`; la línea real sale de la cobertura de las corridas de cada mes. La banda de rango probable no se calcula. `TablaProyeccion.jsx` marca lo estimado con `bg-muted` y la insignia «Estimación».

**Criterios de aceptación:**
- [x] Puedo filtrar por vacuna, municipio, distrito y rango de meses.
- [x] Veo cobertura, meta, brecha y deserción en tabla y gráfica.
- [x] Los datos proyectados se dibujan con un estilo distinto a los reales.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 49 a `main`. Backend y frontend, en `specs/indicadores/49-hu-41-indicadores-graficas-y-filtros.md`. «Indicadores» tiene, sobre la tabla del indicador elegido, un panel de cinco gráficas (Recharts con el componente Chart de shadcn): avance acumulado y proyección, cobertura por vacuna, cobertura por municipio, brecha a la meta (las 8 mayores) y deserción (las 8 mayores, con el umbral). Los filtros nuevos (vacuna por su código, distrito y varios municipios) van en la URL. El endpoint nuevo `GET /indicadores/serie` da la fila de un indicador en la corrida vigente de cada mes del año. Epidemiología y la Autoridad reciben `DISTRITO_CONSULTAR` en el 05. Diferencias con la historia, decididas por el equipo:

- El rango de meses es de enero al mes de corte, porque los resultados se guardan acumulados: la tabla y las barras muestran el acumulado al corte, y la línea, un punto por mes con su corrida vigente. No hay rangos que empiecen en otro mes.
- El distrito solo filtra los municipios (cada municipio de la semilla tiene uno y la cobertura por distrito sigue en pausa): no hay fila ni cálculo por distrito.
- Con un solo municipio visible, la línea y la cobertura por vacuna son las de ese municipio; con varios, las de la DDRISS (el motor no suma municipios elegidos).
- La línea va contra la población anual de la proyección (lo real es el numerador de la serie ÷ esa población) y la meta es la de la proyección, proporcional al mes. Sin proyección calculable, muestra el valor del indicador base con su meta plana. El prorrateo del indicador base no viene en los resultados, y `COB_HEXA3` de la base de prueba usa `MENSUAL_LINEAL`.
- El semáforo de las barras usa las variables nuevas `--semaforo-verde`, `--semaforo-amarillo` y `--semaforo-rojo` de `index.css`, en tonos suaves.
- Fuera: exportar a Excel o PDF, agrupar por sexo o edad, los selectores «Nivel» y «Atribución» y la banda de rango probable.

Verificado contra la API real el 2026-11-05. Como `epidemiologia`, en agosto de 2026 (corrida 232): la línea marca 55,7 % real en agosto (13,680 de 24,550) y 83,6 % proyectado a diciembre, como `PROY_COB_HEXA3`; octubre da 69,7 % con el ritmo de 1,711.25 dosis. Las barras de brecha (Malacatán 904 … Ayutla 421, total 9,648) y de deserción (Esquipulas Palo Gordo 10,8 %, la única sobre el umbral … Sipacapa 8,0 %) coinciden con la base. Con el distrito de Tacaná, la línea da 81,9 % a diciembre (como el SPEC 47), la brecha 475 y la tabla solo Tacaná; con Malacatán y Sibinal, la brecha suma 1,060 y la línea sigue siendo la de la DDRISS. A 390 px no hay desplazamiento horizontal. Como `autoridad.nacional`, el panel carga con el selector de DDRISS y el de distrito, sin «Calcular», y la consola queda sin errores.

#### HU-42. Mapa territorial con semáforo

> **Como** integrante de Epidemiología o autoridad, **quiero** ver un mapa de los municipios de San Marcos coloreado según su avance contra la meta del mes, **para** detectar de un vistazo las zonas con cobertura baja.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología / Autoridad | 8 | S4 | Andrea López |

**Cómo se hará:** Mapa con Leaflet y GeoJSON de los 30 municipios; el color sale de los resultados de indicadores; umbrales tomados de `configuracion_indicadores` (provisional: coral < 80 %, durazno 80-90 %, verde pastel ≥ 90 %, en tonos suaves en lugar de rojo, amarillo y verde intensos). Los límites salen de `frontend/public/geo/san-marcos.geojson` (adaptado del COD-AB de CONRED/OCHA publicado en HDX, licencia CC BY 3.0 IGO; detalle en `frontend/public/geo/FUENTES.md`), y cada polígono se une con los resultados por `codigo_ine`.

**Criterios de aceptación:**
- [x] Cada municipio se colorea según su avance para la vacuna y el mes elegidos.
- [x] Al pasar o hacer clic sobre un municipio veo dosis, meta, avance y brecha.
- [x] Los umbrales del semáforo se toman de la configuración del indicador (HU-35), no están fijos en el código.

**Nota (2026-11-03, spec 43):** los umbrales salen de la versión que aplica a la DDRISS (tres franjas con los nombres `verde`, `amarillo` y `rojo`, que el mapa pinta con sus tonos suaves; `aCortes` en `tiposIndicador.js` los lee). Varios indicadores pueden tener `es_indicador_mapa`: el mapa decide cuál muestra primero. Solo `COBERTURA` y `AVANCE_META_MES` pueden llevar esa marca.
- [x] El mapa muestra siempre, en su control de atribución, el crédito de los límites con el enlace a la fuente, el enlace a la licencia CC BY 3.0 IGO y la indicación "adaptado", además del crédito de Leaflet.
- [x] El sistema tiene una sección de créditos con la fuente completa de los límites, los cambios hechos y la nota de que son límites de referencia, no límites legales oficiales; no usa logos de CONRED, OCHA, HDX ni de las Naciones Unidas.

**Nota (2026-11-05, spec 49):** los tonos suaves del semáforo ya existen como `--semaforo-verde`, `--semaforo-amarillo` y `--semaforo-rojo` en `index.css` (`COLOR_SEMAFORO` en `paginas/indicadores/TarjetaGrafica.jsx` los asocia al `color` del resultado). Para la ficha de un municipio y sus filtros, `paginas/indicadores/panelIndicadores.js` ya tiene `filaDeReferencia`, `filasDe`, `municipiosVisibles` y `vacunaElegida`, y `GET /indicadores/serie` da la evolución mensual de un indicador por municipio.

**Nota (2026-11-04, spec 46):** la opción «Deserción» del selector de `Mapa.html` puede leer el `valor` y el `color` de un indicador `DESERCION` (semáforo descendente, ya calculado al leer). Sus filas no tienen `brechaDosis`, y un municipio sin primeras dosis llega con `calculable: false`.

**Avance:** el GeoJSON está en `frontend/public/geo/` desde el 2026-10-20, con su `FUENTES.md`. Se tomó `gtm_admin2.geojson` del conjunto COD-AB de Guatemala (v01, CONRED/OCHA, en HDX) y se dejaron solo los 30 municipios de San Marcos con los atributos `codigo_ine` y `nombre`. Los contornos se simplificaron al 20 % con mapshaper (1676 vértices, unos 40 KB). Los metadatos de fuente, licencia y cambios van en el propio archivo y en `FUENTES.md`. Los 30 códigos coinciden con `municipio.codigo_ine` (1201 a 1230) en código y nombre, y al unir los municipios queda un solo polígono sin huecos.

**Avance (2026-11-07):** criterios cumplidos; queda terminada al integrar el spec 50 a `main`. Backend y frontend, en `specs/indicadores/50-hu-42-mapa-territorial-con-semaforo.md`. «Mapa territorial» (`/mapa`, permiso nuevo `MAPA_CONSULTAR` para Epidemiología, la Autoridad, el Revisor y el Administrador) dibuja con Leaflet, sin teselas, los municipios de la DDRISS en cuatro modos: Cobertura (el indicador con `es_indicador_mapa`, con el semáforo y la leyenda de sus umbrales), Brecha (escala de azules por cuartiles), Deserción y Estado del reporte (el estado más atrasado de los establecimientos del municipio). Tiene un tooltip, un panel del municipio, una clasificación del más rezagado al menos y los filtros de año, mes, vacuna y DDRISS en la URL. El crédito de los límites va en el control de atribución, con «Más información», que abre la pantalla nueva «Créditos» (`/creditos`, también en el menú de la cuenta). La API agrega `codigoIne` a los resultados, `esIndicadorMapa` y los umbrales a los indicadores de la corrida, y `anio`, `mes` y `desglose=municipio` a `GET /revision/avance`. Diferencias con la historia, decididas por el equipo:

- El mapa también lo ven el Revisor y el Administrador, no solo Epidemiología y la Autoridad.
- En el panel, las dosis aplicadas, la meta en dosis y las que faltan salen del indicador que pinta el mapa (cuadran entre sí), y la brecha del indicador `BRECHA` va aparte como «Brecha a la meta anual».
- Fuera: el desglose de atribución territorial del mockup, el interruptor «Atribuir dosis por», «Ver informe del municipio» (pasa a «Ver en Indicadores»), la marca de coberturas mayores al 100 % (HU-44), un mapa en el Inicio y las teselas de fondo.

Verificado contra la API real el 2026-11-07. Como `epidemiologia`, en agosto de 2026 (corrida 291): la DDRISS da 83.6 % y Tacaná 82.1 % (646 aplicadas + 141 por aplicar = 787 de meta), como la tabla de `AVANCE_HEXA3`. El semáforo pinta 10 municipios en rojo, 9 en amarillo y 11 en verde. La brecha (Malacatán 904, Tajumulco 786…) y la deserción (Esquipulas Palo Gordo 10.8 %, la única sobre el umbral) coinciden con sus tablas. En septiembre, «Estado del reporte» coincide con la bandeja del Revisor (`estadigrafa`): 31 esperados, 11 aprobados y 9 municipios sin enviar. Como `autoridad.nacional`, el mapa pide con `ddrissId=1` y «Ver en Indicadores» lleva la DDRISS. «Más información» abre «Créditos» sin recargar. A 390 px no hay desplazamiento horizontal, y la consola queda sin errores.

#### HU-43. Comparar cobertura entre periodos

> **Como** integrante de Epidemiología, **quiero** comparar la cobertura entre meses y entre años, **para** ver si la situación mejora o empeora.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 5 | S4 | Andrea López |

**Cómo se hará:** Gráfica de líneas de Recharts (componente Chart de shadcn/ui) en la pantalla de indicadores, con series por periodo.

**Criterios de aceptación:**
- [x] Puedo elegir dos o más periodos para comparar.
- [x] La gráfica muestra la evolución mensual de la cobertura real de una vacuna y municipio (no la proyección, que es HU-39).

**Avance (2026-11-07):** criterios cumplidos; queda terminada al integrar el spec 51 a `main`. Backend y frontend, en `specs/indicadores/51-hu-43-comparar-cobertura-entre-periodos.md`. «Indicadores» tiene, debajo del panel de gráficas, la tarjeta «Comparar periodos», con la vacuna y el municipio de los filtros (el único visible, o la DDRISS) y el indicador de cobertura del panel. Tiene dos modos: «Por año» (una línea por año con la cobertura real, dosis acumuladas ÷ población anual) y «Por mes» (barras con lo vacunado en cada mes elegido, el acumulado menos el del mes anterior). Se eligen de 2 a 5 periodos, que van en la URL (`comparar`, `anios`, `meses`), y una tabla da la diferencia en pp (y en dosis por mes) con ▲ o ▼. La API agrega `poblacionAnual` a cada punto de `GET /indicadores/serie` y el endpoint `GET /indicadores/meses-calculados` (los años y meses con corrida vigente). El script `backend/db/11_comparacion_2025_mysql.js` deja un 2025 ficticio de la DDRISS San Marcos (calendario cerrado, población de 2026 × 0.98 y 12 corridas de los cuatro indicadores de la corrida 1, sin reportes). Diferencias con la historia, decididas por el equipo:

- Además de comparar años, se comparan meses sueltos, con lo vacunado en cada uno.
- El año del corte llega hasta el mes de corte; los demás años, hasta su último mes con corrida.
- Fuera: comparar brecha, deserción o proyección, la comparación en el mapa o en el Inicio, la exportación y los reportes de 2025.

Verificado contra la API real el 2026-11-07, con el build servido por `vite preview`. Como `epidemiologia`, con el corte en agosto de 2026: 2025 contra 2026 da 53.8 % (12,935 de 24,058) contra 55.7 % (13,680 de 24,550), ▲ +1.9 pp, y Tacaná 53.1 % contra 54.7 %, +1.6 pp. «Por mes» da 1,621 dosis en agosto de 2025 (12,935 − 11,314), «Sin dato del mes anterior» en agosto de 2026 (julio no tiene corrida) y 0 dosis en septiembre de 2026; la misma URL abre la misma comparación. Como `autoridad.nacional`, las peticiones llevan `ddrissId=1` y la serie de 2026 se pide una sola vez (la comparte con la línea de avance). A 390 px no hay desplazamiento horizontal fuera de la tabla, y la consola queda sin errores.

#### HU-44. Señalar coberturas mayores al 100 %

> **Como** integrante de Epidemiología, **quiero** identificar fácilmente y evaluar coberturas mayores al 100 %, **para** revisar si hay errores en la población o en los registros.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 2 | S4 | Luis Suárez |

**Cómo se hará:** Regla en el cálculo de indicadores que marca el resultado y genera una advertencia.

**Criterios de aceptación:**
- [x] Toda cobertura mayor a 100 % aparece marcada en tablas y mapa.
- [x] La marca indica que debe revisarse el denominador o los registros.

**Nota (2026-11-07, spec 50):** el mapa (`paginas/mapa/`) pinta hoy una cobertura mayor al 100 % con la franja verde, como cualquier valor sobre el corte. La marca puede ir en el tooltip (`lineasDelTooltip` de `mapaTerritorial.js`), en el panel (`PanelMunicipio.jsx`) y en la cifra de la clasificación (`cifraDelModo`); en el mapa de agosto de 2026, San Marcos (100.9 %), El Rodeo (102.8 %) y Esquipulas Palo Gordo (106.1 %) sirven de ejemplo.

**Avance (2026-11-08):** criterios cumplidos; queda terminada al integrar el spec 52 a `main`. Backend y frontend, en `specs/indicadores/52-hu-44-senalar-coberturas-mayores-al-100.md`. Cada `ResultadoIndicador` trae `mayorACien`, calculado al leer con `mayorACien` de `calculadores.js` (sin cambiar la base): `true` en `COBERTURA`, `AVANCE_META_MES` y `BRECHA` con valor mayor a 100, y `false` en la deserción, la proyección y las filas no calculables. En «Indicadores», las tablas de cobertura y avance llevan un ícono de alerta con texto accesible junto al valor y la de brecha junto al nombre, y un aviso sobre la tabla nombra los municipios marcados que se ven. En el mapa, los modos Cobertura y Brecha agregan «Revisar» al tooltip y el ícono a la clasificación, y el panel muestra la marca (en cualquier modo, si la cobertura del municipio está marcada); el semáforo y los polígonos no cambian. Diferencias con la historia, decididas por el equipo:

- La «advertencia» es la marca y el aviso en pantalla; la fila en `alerta` la crea HU-51.
- Se marca el valor tal como se calcula, con o sin prorrateo: con `MENSUAL_LINEAL`, pasar el 100 % de la meta del mes no siempre es un error, y el texto pide revisar sin afirmarlo.
- Fuera: la marca en las gráficas, «Comparar periodos», el Inicio y los informes, y marcar la proyección o la deserción.

Verificado contra la API real el 2026-11-08, con el build servido por `vite preview`. Como `epidemiologia`, en agosto de 2026 (corrida 291): `AVANCE_HEXA3` y `COB_HEXA3` marcan San Marcos (100.9 %), El Rodeo (102.8 %) y Esquipulas Palo Gordo (106.1 %), y el aviso dice «3 municipios con cobertura mayor al 100 %: El Rodeo, Esquipulas Palo Gordo, San Marcos.»; con el filtro de municipios, solo nombra los que se ven. La brecha no tiene filas sobre 100, y la proyección (El Rodeo 101.9 %, Esquipulas 106.0 %, San Marcos 102.7 %) y la deserción no llevan marca. En el mapa, los tooltips de San Marcos y El Rodeo terminan en «Revisar», la clasificación marca los tres y el panel de El Rodeo muestra el ícono y el texto (también en Deserción, sin el ícono). A 390 px no hay desplazamiento horizontal, y la consola queda sin errores.

### Sprint 5 (03/11 – 12/11): Reportes, alertas y auditoría

#### HU-45. Generar informes con filtros

> **Como** estadígrafa o integrante de Epidemiología, **quiero** generar informes de producción por departamento, municipio, distrito, establecimiento y vacuna, filtrando por rango de meses y uno o varios municipios, **para** dejar de consolidar a mano los Excel actuales.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / Epidemiología | 8 | S5 | Kenneth García |

**Cómo se hará:** Pantalla de informes; consultas sobre `v_consolidado_establecimiento` (Excel 1 y 2) y `v_produccion_atribuida` (Excel 3); solo usa reportes cerrados salvo que se indique lo contrario.

**Nota (2026-11-05, spec 49):** «Indicadores» ya filtra por distrito y por varios municipios, con los filtros en la URL (`distrito`, `municipios=1,4,7`, `vacuna` por su código; `filtrosDeUrl` en `PaginaIndicadores.jsx` y el menú con casillas de `BarraFiltrosIndicadores.jsx`). El distrito se lee de `GET /distritos`, y desde este spec Epidemiología y la Autoridad tienen `DISTRITO_CONSULTAR`; la estadígrafa (REVISOR) todavía no.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 62 a `main` (`specs/informes/62-hu-45-generar-informes-con-filtros.md`). Pantalla «Informes» (`/informes`, permiso `INFORME_CONSULTAR` para el Revisor, Epidemiología y la Autoridad) con los tres informes como tabla vacuna × grupo de edad × dosis, sacada del esquema de captura. Rango de meses que puede cruzar años, nivel departamento, municipio, distrito o establecimiento, vacuna, municipios o red, y la casilla «Incluir aprobados sin cerrar» (preliminar). Botón «Generar» con los filtros en la URL. Por defecto solo cuentan los reportes `CERRADO` y `RECTIFICACION`; el Hospital de San Marcos no suma en el Excel 1 ni el 2 y sí en el 3. Endpoints `GET /informes/opciones` y `GET /informes/produccion`. Verificada contra la API real el 2026-11-12 con la estadígrafa, Epidemiología y la Autoridad nacional. La agrupación por sexo u otra dimensión es HU-46, y la exportación, HU-47 y HU-48.

**Nota (2026-11-25, spec 73, ajuste):** el filtro Vacuna de «Informes» elige varias vacunas con casillas y búsqueda (`SelectorMultipleConBusqueda`), con «Todas las vacunas» al inicio. El parámetro sigue siendo `vacuna`, ahora con códigos separados por comas (`vacuna=HEXA,NEUMO`; una URL con una sola vacuna funciona igual), en los cuatro informes y su Excel y PDF. Las columnas van en el orden del catálogo, el encabezado dice «Vacunas: Hexavalente, Rotavirus y Neumococo pediátrico» y la fila `EXPORTAR` guarda la lista. «Indicadores» sigue con una vacuna o todas. Verificado contra la API real el 2026-11-25 con la estadígrafa.

**Nota (2026-11-26, spec 76, ajuste):** el Administrador también tiene `INFORME_CONSULTAR` (en el `05`), así que ve «Informes» en el menú y genera y exporta a Excel y PDF los cuatro informes, solo de su DDRISS, como el Revisor y Epidemiología. Cambia la decisión del spec 62, que lo dejaba fuera. La descripción del rol pasó a «Gestiona usuarios, catálogos y configuraciones, y consulta informes». Verificado contra la API real el 2026-11-26 con el Administrador.

**Criterios de aceptación:**
- [x] Puedo generar los tres informes que hoy hace la estadígrafa: producción a la población propia (Excel 1), producción total con Migrantes (Excel 2) y dosis por municipio de residencia (Excel 3).
- [x] Puedo elegir mes inicial y final y uno o varios municipios.
- [x] Puedo elegir el nivel: departamento, municipio, distrito o establecimiento.
- [x] Los totales coinciden con la suma de los reportes cerrados del periodo.

#### HU-46. Agrupar el informe por una dimensión

> **Como** estadígrafa o revisor de la DDRISS, **quiero** agrupar los totales del informe por sexo u otra dimensión, **para** obtener, por ejemplo, el total de niñas y de niños sin perder el detalle guardado.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 5 | S5 | Andrea López |

**Cómo se hará:** Parámetro de agrupación en la consulta del informe sobre `v_produccion_dimension`; la agrupación por sexo aplica a las vacunas que registran sexo (VPH y Tdap de 10 años).

**Avance:** criterios cumplidos; queda terminada al integrar el spec 63 a `main` (`specs/informes/63-hu-46-agrupar-informe-por-dimension.md`). Selector «Agrupar por» sobre el informe ya generado, con «Sección del 5C» (la tabla de HU-45) y las dimensiones activas del catálogo sin el grupo de edad. Al agrupar, las columnas son vacuna × valor × dosis y cada valor suma todas las edades; solo salen las vacunas que registran la dimensión, con un aviso. Cambiarla escribe `agrupacion` en la URL y pide el informe otra vez sin pulsar «Generar». Parámetro `agrupacion` de `GET /informes/produccion` (lectura de `v_produccion_dimension`) y `dimensiones` en `GET /informes/opciones`. Verificada contra la API real el 2026-11-12 con la estadígrafa: septiembre y octubre de 2026 con aprobados, por Sexo (VPH), Estado de embarazo (Td) y Presentación (Polio), y cada suma coincide con la de «Sección del 5C». En la base de prueba, Tdap no registra sexo, así que con Sexo solo sale VPH.

**Criterios de aceptación:**
- [x] Al agrupar por sexo, el informe suma todas las edades de cada sexo (ejemplo: 5 + 6 + 3 niñas = 14).
- [x] Puedo cambiar la agrupación sin volver a generar el filtro.
- [x] El detalle original no se modifica.

#### HU-47. Exportar informes a Excel

> **Como** estadígrafa o integrante de Epidemiología, **quiero** descargar cualquier informe generado al formato Excel, **para** trabajar los datos como lo hago hoy y compartirlos.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / Epidemiología | 5 | S5 | Luis Suárez |

**Cómo se hará:** Generación de .xlsx en el backend con ExcelJS, respetando los permisos y la DDRISS del usuario; botón de exportación en cada informe.

**Nota (2026-11-26, spec 78):** el Excel de los informes de población propia, total y residencia trae, después de «Información», una hoja por cada mes del rango («Enero 2026», «Febrero 2026»…, también con un solo mes) y al final la hoja acumulada del rango, como el `consolidado` de los Excel de la DDRISS. Todas las hojas tienen las mismas columnas y filas (las del rango, con el esquema que cubre `hasta`), así que la suma de los meses es la acumulada, celda por celda, con valores y no fórmulas. Por eso, si el esquema cambió dentro del rango, una hoja mensual puede tener secciones distintas a las del informe de ese mes en la pantalla, con las mismas cantidades por dosis y grupo de edad. Un mes sin cerrar lleva su nota debajo de la tabla (o «Datos preliminares» con «Incluir aprobados»), y uno sin `cierre_periodo` sale en ceros con su nota. «Información» enlaza cada hoja. La pantalla, el PDF y el acumulado anual siguen sin meses. El botón que exporta (Excel o PDF) muestra un círculo de carga girando. Tiempo de población propia de enero a noviembre de 2026, todas las vacunas, por municipio, como Revisor desde la pantalla (promedio de 3): **1.49 s antes y 1.91 s después** (17 KB y 106 KB); no se pudo medir de enero a diciembre porque diciembre aún no tiene `cierre_periodo`. A pedido de la DDRISS, en el mismo spec, los cuatro informes (pantalla, Excel y PDF) muestran las dosis `D1` a `D10` como «1ra», «2da»… «10ma»; los refuerzos, `UNICA` y los demás códigos, como vienen. Con la autorización de la DDRISS, también en el mismo spec, todos los PDF y Excel del sistema (informes, acumulado anual, «Indicadores» y bitácora) llevan el logo del MSPAS en la esquina superior derecha, en lugar del renglón del Ministerio, con la Dirección y la DDRISS a su izquierda como antes; el encabezado no crece. El logo es de la DDRISS San Marcos (`DDRISS_SM`): otra DDRISS, o un archivo nacional, conserva los tres renglones.

**Nota (2026-11-12, spec 64):** exportar «Indicadores» a Excel no entra en esta historia: pasó a HU-64, con la nota del SPEC 49 que estaba aquí.

**Nota (2026-11-09, spec 55):** si los datos del informe salen de una corrida parcial (`Corrida.parcial`), el archivo lleva la leyenda «PRELIMINAR», como la marca de agua de las gráficas y del mapa.

**Criterios de aceptación:**
- [x] El archivo respeta los filtros y la agrupación elegidos.
- [x] Incluye encabezado con título, periodo y fecha de generación.
- [x] Los números se exportan como números, no como texto.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 64 a `main` (`specs/informes/64-hu-47-exportar-informes-a-excel.md`). Botón «Exportar Excel» en «Informes», junto a «Agrupar por», con el informe de la URL (también la agrupación). `GET /informes/produccion/excel` (mismos parámetros, permiso `INFORME_CONSULTAR` y errores que `GET /informes/produccion`) arma con ExcelJS una hoja con el título, «PRELIMINAR» cuando el informe es preliminar (meses sin cerrar con «Incluir aprobados sin cerrar»; los informes no usan `Corrida.parcial`), la DDRISS, los filtros, la fecha y hora de Guatemala con quien lo generó y los avisos de la pantalla; la tabla lleva el encabezado combinado, las cantidades como números con separador de miles y la fila «Total». Cada descarga deja `EXPORTAR` del módulo `REPORTES` en la bitácora, con los parámetros y sin cantidades. Verificada contra la API real el 2026-11-13 desde el navegador: el Revisor exportó los tres informes de enero a agosto de 2026 por municipio, uno por establecimiento y uno de septiembre a octubre con aprobados agrupado por Sexo, y Epidemiología todo 2026 por establecimiento con aprobados (31 filas × 73 columnas); en los seis archivos, cada una de las 9,897 cantidades coincide con la pantalla y es un número, cada descarga tardó menos de 2 s y dejó su fila `EXPORTAR`.

#### HU-48. Exportar informes a PDF

> **Como** integrante de Epidemiología o autoridad, **quiero** descargar un informe generado al formato PDF, **para** presentarlo o archivarlo en un formato que no se edita.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología / Autoridad | 3 | S5 | Christian Ramírez |

**Cómo se hará:** Generación de PDF en el backend con pdfmake, con la fuente Lato y el diseño de la plantilla `docs/mockups/SIRCOVA_informe_poblacion_propia_v2.pdf`.

**Nota (2026-11-24, corrección del diseño del PDF):** el PDF sigue la plantilla `docs/mockups/SIRCOVA_informe_poblacion_propia_v2.pdf` y usa Lato (Regular y Bold en `backend/src/modulos/informes/fuentes/`, licencia OFL) en lugar de IBM Plex Sans. Cada página repite el encabezado: SIRCOVA, el Ministerio y la DDRISS; el nombre del informe con el título de sus filas, el período («Enero – agosto de 2026») y la etiqueta «PRELIMINAR» si corresponde; la franja de filtros (vacuna, territorio, agrupación, si incluye aprobados) y los avisos. Cada bloque de vacunas va en su propia página («Bloque de vacunas 01 / 06»), con el encabezado de la tabla en azul marino, filas alternadas y el «TOTAL» en marino; el pie lleva SIRCOVA, la fecha de generación con quién lo generó y la página. El acumulado anual (HU-49) usa el mismo diseño y no parte un municipio entre páginas. Lo que dice «Avance» sobre la fuente, el encabezado y el pie describe la versión del 2026-11-13.

**Nota (2026-11-09, spec 55):** si los datos del informe salen de una corrida parcial (`Corrida.parcial`), el archivo lleva la leyenda «PRELIMINAR», como la marca de agua de las gráficas y del mapa.

**Criterios de aceptación:**
- [x] El PDF incluye título, filtros usados, tabla y fecha de generación.
- [x] El contenido coincide con el que se ve en pantalla.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 65 a `main` (`specs/informes/65-hu-48-exportar-informes-a-pdf.md`). Botón «Exportar PDF» en «Informes», junto a «Exportar Excel», con el informe de la URL (también la agrupación). `GET /informes/produccion/pdf` (mismos parámetros, permiso `INFORME_CONSULTAR` y errores que el Excel) arma con pdfmake 0.3 un PDF en carta horizontal con IBM Plex Sans (Regular y SemiBold en `backend/src/modulos/informes/fuentes/`, licencia OFL): el mismo encabezado que el Excel, «PRELIMINAR» como marca de agua y como línea cuando el informe es preliminar (los informes no usan `Corrida.parcial`), el pie con la página, y la tabla en tramos de vacunas enteras de hasta 12 columnas (10 con «Municipio»), cada uno con todas las filas y su «Total». Cada descarga deja `EXPORTAR` del módulo `REPORTES` con `formato: pdf`. Verificada contra la API real el 2026-11-13 desde el navegador: Epidemiología exportó población propia de enero a agosto de 2026 por municipio (7 páginas), producción total por establecimiento (11 páginas) y septiembre a octubre con aprobados agrupado por Sexo (2 páginas, con la marca de agua), y el Revisor residencia por distrito (10 páginas, con «Municipio» y encabezados repetidos al partir un tramo); las cantidades revisadas coinciden con la pantalla, cada PDF tardó unos 2 s, los dos botones quedan deshabilitados mientras se descarga y cada descarga dejó su fila `EXPORTAR`.

#### HU-49. Informe acumulado anual

> **Como** integrante de Epidemiología, **quiero** generar el reporte acumulado anual por vacuna y municipio, **para** presentar los resultados al cierre del año.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 3 | S5 | Kenneth García |

**Cómo se hará:** Informe que suma los 12 periodos cerrados y los compara con la población anual.

**Criterios de aceptación:**
- [x] Muestra dosis acumuladas, población, cobertura anual y brecha.
- [x] Advierte si algún periodo del año no está cerrado.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 66 a `main` (`specs/informes/66-hu-49-informe-acumulado-anual.md`). Cuarto informe «Acumulado anual» en «Informes», elegido por año (`anio` en la URL), por departamento, municipio o distrito, con vacuna, red, municipios y la casilla de aprobados. `GET /informes/acumulado-anual` (y `/excel`, `/pdf`, permiso `INFORME_CONSULTAR`) suma las dosis atribuidas por residencia de los meses del año con `cierre_periodo` (`CERRADO` y `RECTIFICACION`, más `APROBADO` con la casilla, como preliminar) y, por cada columna vacuna × grupo de edad × dosis, da cuatro cifras: dosis, población del año (`poblacion_objetivo` del grupo de edad de la sección), cobertura (un decimal) y brecha (⌈meta × población − dosis⌉, mínimo 0, con `dosisQueFaltan` del motor). La meta de cada columna es la del indicador `COBERTURA` que aplica, si no la del `BRECHA`, si no 95, y se edita como hoy (SPEC 43). Sin población, las tres últimas cifras salen «—». El aviso lista los meses del año que no están cerrados, también los que no tienen `cierre_periodo`. Verificada contra la API real el 2026-11-15 desde el navegador con Epidemiología: el acumulado de 2026 de Hexavalente por municipio coincide con `COB_ANUAL_HEXA3` de la corrida de agosto en Ayutla (55.3 %, brecha 421) y Catarina (60.0 %, brecha 77); el total departamental lleva 33 dosis más de D3 que el motor, las del reporte 228 en `RECTIFICACION`, que el informe cuenta como cerrado. Por distrito con la Red No. 1 y aprobados salió «Preliminar» con su aviso, y el Excel (cifras iguales a la pantalla) y el PDF (12 páginas) dejaron sus filas `EXPORTAR`.

#### HU-50. Alertas de reportes pendientes y de proceso

> **Como** estadígrafa o revisor de la DDRISS, **quiero** recibir alertas de establecimientos sin reporte, reportes sin revisar y el periodo actual por cerrar, **para** dar seguimiento a tiempo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Estadígrafa / revisor | 5 | S5 | Christian Ramírez |

**Cómo se hará:** Tarea programada (cron) en el backend que revisa fechas límite y estados y guarda en la tabla `alerta`.

**Nota (2026-11-05, spec 48):** el Inicio ya tiene las tarjetas de alertas («Alertas activas» de Epidemiología y «Alertas de calidad y de proceso» del Revisor), en «Sin datos todavía». Para llenarlas, agregar su `Datos` y sus `permisos` en `paginas/inicio/roles/` (`TarjetasDelInicio`); la columna «Alertas que requieren acción» de `Main.html` iría junto a «Avance del cierre» (`AvanceCierre.jsx`).

**Nota (2026-11-10, spec 57):** ya existe una alerta de proceso: «Rectificaciones frecuentes» (`tipo = 'PROCESO'`, `severidad = 'ADVERTENCIA'`, `rol_destino_id` del ADMINISTRADOR), que crea `solicitarRectificacion` (`modulos/revision/rectificaciones.service.js`) en la misma transacción que la 5.ª solicitud del mes de Guatemala de un establecimiento (`UMBRAL_RECTIFICACIONES_MES`), con su bitácora `CREAR` de `alerta`. No busca alertas anteriores: la crea solo cuando el conteo da exactamente 5, y un bloqueo de la fila de `establecimiento` ordena las solicitudes simultáneas. Las alertas de esta historia pueden seguir el mismo patrón (constante en el backend, bitácora con `entidad: 'alerta'`), pero el cron no tiene usuario: su bitácora va sin `usuarioId`, como la del cierre automático.

**Criterios de aceptación:**
- [x] Se genera una alerta cuando un establecimiento que envía el 5C no envió su reporte al vencer la fecha límite.
- [x] Se genera una alerta cuando un reporte lleva más de N días sin revisar; N es un valor fijo definido en el backend (pendiente de confirmar con la estadígrafa).
- [x] No se duplican alertas del mismo tipo para el mismo reporte.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 67 a `main` (`specs/revision/67-hu-50-alertas-de-reportes-pendientes-y-de-proceso.md`). Módulo nuevo `backend/src/modulos/alertas/`: una tarea que corre al arrancar la API y cada hora (`iniciarTareaDeAlertas`, desde `server.js`) descarta las alertas que ya no aplican (`DESCARTADA`) y genera tres clases, para todas las DDRISS: «Fecha límite próxima» (`INFO`, faltan 3 días o menos y el mes sigue `ABIERTO`; una para el REVISOR de la DDRISS y una para cada establecimiento obligado sin enviar), «Reporte sin enviar» (`CRITICA`, al vencer la fecha; una para el REVISOR y otra para el establecimiento, por cada uno con `reporta_5c` que no envió) y «Reporte sin revisar» (`PROCESO`/`ADVERTENCIA`, un reporte en `ENVIADO` por más de 3 días, N = 3 fijo en el backend; para el REVISOR, una por envío). No duplica: busca la misma alerta en cualquier estado, así que una atendida no reaparece; solo un reenvío permite otra «sin revisar». Cada alerta creada o descartada deja su bitácora sin usuario. Diferencia con la historia, decidida por el equipo: «el periodo actual por cerrar» se cubre con la alerta de fecha límite próxima, y el Personal del establecimiento también recibe las suyas. Se agregó `GET /alertas` básico (permiso nuevo `ALERTA_CONSULTAR`, REVISOR y ESTABLECIMIENTO; las activas de su rol y ámbito, por severidad y fecha, hasta 50, con `total` y `porSeveridad`) y la tarjeta del Inicio (`TarjetaAlertas.jsx`): «Alertas de calidad y de proceso» del Revisor y «Alertas» del Personal muestran el total, el desglose, la alerta de mayor severidad (la más reciente si empatan) y «Ver alertas». Verificada contra la API real el 2026-11-15: la primera corrida creó 78 «Reporte sin enviar» de septiembre (9 × 2) y octubre (30 × 2) de 2026 y 2 «Reporte sin revisar» de septiembre, sin duplicar al reiniciar; el Revisor ve 47 (39 críticas y 8 advertencias, igual que la base) y CS-1206 ve solo la suya.

#### HU-51. Alertas de cobertura y de calidad

> **Como** integrante de Epidemiología, **quiero** recibir alertas cuando un municipio queda bajo la meta o hay datos sospechosos, **para** actuar a tiempo en los municipios con problemas.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | 5 | S5 | Andrea López |

**Cómo se hará:** Se generan al terminar cada corrida de indicadores y se guardan en `alerta` con su DDRISS.

**Nota (2026-11-04, spec 44):** las corridas se guardan en `guardarCorrida` (`modulos/indicadores/corridas.service.js`), en una transacción por DDRISS, año y mes: las alertas pueden escribirse ahí con los resultados recién calculados (`resultado_indicador_id`). La configuración trae `alerta: { generar, tipo, rol_destino }`, que el motor todavía no usa. Una corrida `FALLIDA` no tiene resultados.

**Nota (2026-11-05, spec 48):** el Inicio ya tiene las tarjetas de alertas («Alertas activas» de Epidemiología y «Alertas de calidad y de proceso» del Revisor), en «Sin datos todavía». Para llenarlas, agregar su `Datos` y sus `permisos` en `paginas/inicio/roles/` (`TarjetasDelInicio`); la columna «Alertas que requieren acción» de `Main.html` iría junto a «Avance del cierre» (`AvanceCierre.jsx`).

**Nota (2026-11-08, spec 52):** cada resultado ya trae `mayorACien` (calculado al leer con `mayorACien` y `TIPOS_CON_TOPE` de `modulos/indicadores/calculadores.js`): la alerta «la cobertura supera el 100 %» puede crearse con esa misma función sobre las filas recién calculadas en `guardarCorrida`. Las pantallas ya muestran la marca (`paginas/indicadores/MarcaMayorACien.jsx`).

**Criterios de aceptación:**
- [x] Se crea una alerta cuando el avance de un municipio queda en el rango más bajo del semáforo (menos de 80 %, provisional).
- [x] Se crea una alerta cuando la cobertura supera el 100 %.
- [x] Cada alerta indica municipio, vacuna, periodo y valor.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 68 a `main` (`specs/indicadores/68-hu-51-alertas-de-cobertura-y-calidad.md`). Cada corrida de indicadores **no parcial** crea, dentro de la transacción de `guardarCorrida`, dos clases de alerta para los indicadores con `alerta.generar`, una fila por cada rol de su `alerta.rol_destino`: «Municipio bajo la meta» (`COBERTURA_BAJO_META`, `CRITICA`, el municipio en la franja `rojo` del semáforo, con la misma regla de color de la pantalla; la cobertura anual, contra lo esperado del mes) y «Cobertura mayor al 100 %» (`CALIDAD`, `ADVERTENCIA`, con `mayorACien` del SPEC 52). Solo filas municipales, sin proyecciones. El mensaje dice municipio, indicador, vacuna, mes y valor, y la alerta guarda `municipio_id`, `periodo_id` y `resultado_indicador_id`. Una corrida nueva del mismo mes actualiza el mensaje y el resultado de la activa, no recrea una atendida o descartada y descarta la que ya no aplica; si la generación falla, la corrida queda `FALLIDA`. Epidemiología recibe `ALERTA_CONSULTAR` y su tarjeta «Alertas activas» del Inicio usa `TarjetaAlertas`. Diferencias con la historia, decididas por el equipo: se alerta de todo indicador con `alerta.generar` (no solo el avance), también la deserción en rojo; «datos sospechosos» se limita a la cobertura mayor al 100 %; las alertas van también al Revisor si su `rol_destino` lo incluye. Verificada contra la API real el 2026-11-15 con Epidemiología: recalcular agosto de 2026 (corrida 725) creó 53 alertas en 2,8 s, con «mayor al 100 %» en San Marcos (100.9 %), El Rodeo (102.8 %) y Esquipulas Palo Gordo (106.1 %); recalcular otra vez (corrida 726) actualizó las 53 sin duplicar. El Inicio de Epidemiología mostró 37 activas (23 críticas, 13 advertencias, 1 informativa) y el del Revisor 73, iguales a la base.

#### HU-52. Consultar y atender alertas

> **Como** usuario del sistema, **quiero** ver mis alertas y marcarlas como atendidas, **para** llevar control de lo que ya revisé.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles (según permiso) | 2 | S5 | Luis Suárez |

**Cómo se hará:** Icono de alertas en la barra de navegación; endpoint `GET /alertas` filtrado por `rol_destino_id` y ámbito del usuario; acción para marcarlas.

**Nota (2026-11-05, spec 48):** el Inicio ya tiene las tarjetas de alertas («Alertas activas» de Epidemiología y «Alertas de calidad y de proceso» del Revisor), en «Sin datos todavía». Para llenarlas, agregar su `Datos` y sus `permisos` en `paginas/inicio/roles/` (`TarjetasDelInicio`); la columna «Alertas que requieren acción» de `Main.html` iría junto a «Avance del cierre» (`AvanceCierre.jsx`).

**Nota (2026-11-10, spec 57):** el Administrador ya recibe alertas «Rectificaciones frecuentes» (`tipo = 'PROCESO'`, `rol_destino_id` del ADMINISTRADOR), con `ddriss_id`, `municipio_id`, `establecimiento_id`, `periodo_id` (el mes de la solicitud, `NULL` si no está en `periodo`) y `reporte_id` de la 5.ª solicitud, que puede servir de enlace al reporte o a sus rectificaciones. Hasta esta historia solo existen en la tabla `alerta`; en pantalla, quien solicita y quien resuelve ven el conteo del mes («Nueva rectificación» y el detalle de la solicitud). En la base de prueba está la alerta 33 (CS-1206, noviembre de 2026).

**Nota (2026-11-15, spec 67):** ya existe la base de esta historia en `backend/src/modulos/alertas/` (notas en su `CLAUDE.md`). `GET /alertas` (permiso `ALERTA_CONSULTAR`, hoy solo REVISOR y ESTABLECIMIENTO; el Administrador, Epidemiología y la Autoridad lo necesitan para ver las suyas) devuelve las `ACTIVA` del rol y el ámbito del usuario con `filtroAlcance`, por severidad y fecha, hasta 50, con `total` y `porSeveridad`; no admite parámetros (cualquiera responde 400), así que esta historia agrega los filtros por tipo y estado al contrato y a `revisarParametros`, y la acción de atender (`ATENDIDA` con `atendida_por` y `atendida_en`). La tarea horaria pasa a `DESCARTADA` las alertas cuya condición desapareció y no vuelve a crear una alerta atendida. La opción «Alertas» del menú (`opcionesMenu.js`, `/alertas`) ya se ve para quien tiene el permiso y abre «En construcción»: falta su `pagina`. Las tarjetas del Inicio del Revisor y del Personal (`TarjetaAlertas.jsx`) ya enlazan a `/alertas` con «Ver alertas» (pedido del equipo), e `InsigniaSeveridad` y `desgloseDeSeveridades` se pueden reutilizar en la pantalla. En la base de prueba hay alertas de ejemplo de la semilla con otros títulos («Centro de Salud …: 5C de septiembre pendiente»…) que la tarea no descarta: se limpian atendiéndolas desde esta pantalla; si son muchas, conviene una acción para atender varias a la vez.

**Nota (2026-11-15, spec 68):** Epidemiología ya tiene `ALERTA_CONSULTAR` y ve en su tarjeta «Alertas activas» las alertas de cobertura y de calidad. Esas alertas (títulos «Municipio bajo la meta» y «Cobertura mayor al 100 %») no tienen `establecimiento_id` ni `reporte_id`: su enlace natural es el municipio y el resultado (`resultado_indicador_id`, de la corrida vigente del mes), por ejemplo a «Indicadores» del mes. Las crea, actualiza y descarta cada corrida no parcial, no la tarea horaria; una atendida a mano no se vuelve a crear. En la base de prueba hay 53 activas de agosto de 2026 (27 de Epidemiología y 26 del Revisor), además de las de ejemplo de la semilla.

**Criterios de aceptación:**
- [x] Veo solo las alertas dirigidas a mi rol, dentro de mi establecimiento o DDRISS.
- [x] Puedo filtrar por tipo y estado.
- [x] Al marcar una alerta como atendida, se guarda quién y cuándo.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 69 a `main` (`specs/plataforma/69-hu-52-consultar-y-atender-alertas.md`). Pantalla «Alertas» (`/alertas`, permiso `ALERTA_CONSULTAR`, que recibe también el Administrador) con las alertas del rol del usuario en su establecimiento o DDRISS, filtros por estado (Activas por defecto, Atendidas, Descartadas o Todas), tipo y severidad en la URL, lista paginada, el desglose de activas y un enlace «Ver» según los datos y los permisos (al reporte en revisión, al Registro del mes o a «Indicadores» del mes, indicador y municipio). «Marcar como atendida» (permiso nuevo `ALERTA_ATENDER`: Revisor, Personal, Epidemiología y Administrador) pide confirmación y guarda quién y cuándo, con su bitácora; es definitivo, una alerta que ya no está activa responde 409 y la generación no la vuelve a crear. El ícono de la historia es una campana con el total de activas en el encabezado (en rojo si hay críticas), que enlaza a la pantalla y baja al atender. Endpoints `GET /alertas` (ahora con filtros y paginado, con `activas`) y `POST /alertas/{id}/atender`. Diferencias con la historia, decididas por el equipo: se agrega el filtro por severidad, se atiende de a una (sin acción para varias) y la Autoridad no recibe el permiso (todavía no hay alertas para ella). Verificada contra la API real el 2026-11-16 con el Revisor, el Personal de CS-1206, Epidemiología y el Administrador: el Revisor atendió una alerta de ejemplo de la semilla y la campana bajó de 73 a 72; cada rol vio solo las suyas, iguales a la base.

#### HU-53. Registrar la bitácora de auditoría

> **Como** administrador, **quiero** que el sistema registre automáticamente cada acción importante, **para** tener evidencia de quién hizo qué y cuándo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 5 | S5 | Luis Suárez |

**Cómo se hará:** Función `registrarBitacora` del servicio de auditoría, que cada servicio llama dentro de la misma transacción del cambio, para que la fila se confirme o se revierta junto con él. Escribe en la tabla `bitacora` (usuario, acción, módulo, elemento, valores anteriores y nuevos, fecha, IP y agente). Módulos y acciones salen de constantes validadas. Los campos sensibles se quitan solos. Triggers de MySQL impiden modificar o borrar filas, y no hay rutas de edición ni de borrado.

**Criterios de aceptación:**
- [x] Se registran los inicios y cierres de sesión, toda escritura (usuarios, catálogos, producción, estados y configuración, incluida la de MongoDB), las exportaciones y los accesos denegados (403); cada historia registra sus propias escrituras.
- [x] Ninguna función del sistema ni ninguna sentencia SQL permite modificar o borrar la bitácora.
- [x] Cada registro guarda los valores anteriores y nuevos cuando aplica: el objeto creado al crear y solo los campos que cambiaron al actualizar.
- [x] Ningún registro contiene contraseñas, sus hashes ni tokens.

**Avance:** criterios cumplidos a nivel de mecanismo; queda terminada al integrar el spec 05 a `main`. Se adelantó del Sprint 5 para fijar la regla antes de crear endpoints. Está en `specs/acceso-y-seguridad/05-hu-53-bitacora-auditoria.md`: constantes `MODULOS` y `ACCIONES` validadas en `registrarBitacora`, limpieza automática de campos sensibles, `diferencias(antes, despues)`, `contextoAuditoria(req)` (login y logout ya lo usan), `enTransaccion(fn)` para "cambio + bitácora (+ MongoDB)", registro `SISTEMA`/`ACCESO_DENEGADO` en cada 403 de `requierePermiso` y triggers que impiden `UPDATE` y `DELETE` en `backend/db/06_bitacora_inmutable_mysql.sql`. Verificado contra la base de prueba el 2026-10-20: el 06 corrió dos veces sin error y los intentos de modificar o borrar fallan. Todavía no hay endpoints de escritura de negocio ni escrituras en MongoDB: cada historia que los cree registra los suyos con esta convención (criterios 1 y 3). La consulta de la bitácora es HU-54.

#### HU-54. Consultar la auditoría

> **Como** administrador, **quiero** acceder a la bitácora del sistema y utilizarla mediante filtros de búsqueda, **para** investigar cambios o problemas.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S5 | Christian Ramírez |

**Cómo se hará:** Pantalla de auditoría; endpoint `GET /auditoria/bitacora` con filtros y paginación.

**Nota (2026-11-05, spec 48):** el Inicio del Administrador tiene «Cambios en catálogos» y «Actividad de la bitácora» en «Sin datos todavía»: esperan `GET /auditoria/bitacora`. Para llenarlas, agregar su `Datos` y sus `permisos` en `paginas/inicio/roles/InicioAdministrador.jsx`.

**Criterios de aceptación:**
- [x] Puedo combinar filtros por usuario, rango de fechas, acción y módulo.
- [x] Puedo ver el detalle de un registro con sus valores anteriores y nuevos.
- [x] Puedo exportar el resultado a Excel.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 70 a `main` (`specs/acceso-y-seguridad/70-hu-54-consultar-auditoria.md`). Pantalla «Auditoría» (`/auditoria`, permiso nuevo `BITACORA_CONSULTAR` del módulo `SISTEMA`, solo para el Administrador) con la bitácora de su DDRISS: filtros por fechas (los últimos 30 días por defecto, o todo el historial), usuario (con búsqueda), módulo, acción y elemento afectado (entidad e id), aplicados con «Aplicar» y guardados en la URL, chips de filtros activos, accesos rápidos («Hoy», «Últimos 7 días», «Solo rectificaciones»), el resumen sobre la tabla (registros, usuarios y rectificaciones), lista paginada y cada registro desplegable a una tabla campo · valor anterior · valor nuevo con la IP y el agente. «Exportar resultados» descarga lo filtrado como .xlsx (`GET /auditoria/bitacora/excel`, hasta 10,000 filas) y deja su fila `EXPORTAR` en la bitácora. El Inicio del Administrador ya llena «Actividad de la bitácora» y «Cambios en catálogos» (los últimos 7 días). Diferencias con la historia y el mockup, decididas por el equipo:

- La tabla `bitacora` no guarda la DDRISS: se deduce del autor de cada fila (y de la cuenta contra la que fue un intento fallido). Las filas automáticas y los intentos con nombres que no existen no los ve nadie; no se agregó `ddriss_id` al modelo.
- «Elemento afectado» filtra por tabla o colección y su id exacto, no por texto libre (municipio, reporte o catálogo), y la tabla no arma textos como «Reporte agosto 2026, Malacatán» ni «En revisión → Aprobado»: el detalle muestra los campos que cambiaron.
- Solo Excel, sin PDF. Consultar la bitácora no deja registro; exportarla, sí.

Verificado contra la API real el 2026-11-16, como `admin.prueba`: «Actividad de la bitácora» dio 3,270 registros de 14 usuarios y 370 accesos fallidos o denegados, y «Cambios en catálogos», 208, los mismos que la pantalla y que una consulta SQL escrita aparte (1,263 intentos fallidos en todo el historial; 568 filas automáticas y 215 intentos sin cuenta fuera del alcance). Con usuario, módulo, acción, entidad e id combinados aparece el cambio de estado del reporte 255 de la semilla (`EN_REVISION` → `CORRECCION_SOLICITADA`). El Excel de los 1,263 intentos fallidos se descargó con su encabezado y dejó su fila `EXPORTAR`; sin filtros responde «El resultado tiene 27,905 registros; acote los filtros…». Como Revisor, «Auditoría» no está en el menú y `/auditoria` lleva al Inicio. A 390 px no hay desplazamiento horizontal.

#### HU-55. Historial de cambios de configuración

> **Como** administrador, **quiero** ver qué cambió en esquemas, reglas e indicadores, en qué versión y quién lo hizo, **para** entender por qué un resultado cambió entre periodos.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | S5 | Andrea López |

**Cómo se hará:** Consulta de las versiones guardadas en MongoDB junto con sus registros en la bitácora.

**Criterios de aceptación:**
- [x] Veo la lista de versiones de cada esquema, regla o indicador con fecha y autor.
- [x] Puedo comparar dos versiones de un esquema.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 71 a `main` (`specs/configuracion/71-hu-55-historial-de-cambios-de-configuracion.md`). Se ampliaron los historiales que ya existían, sin pantalla unificada ni endpoints nuevos. El Administrador tiene ahora `INDICADOR_CONFIG_CONSULTAR` (solo consulta, sin `INDICADOR_CONFIG_EDITAR`): ve «Configuración de indicadores» y el historial de cada indicador sin acciones de edición. En el historial de esquemas, cada versión salvo la primera tiene «Comparar», que abre `/administracion/esquemas/historial/{vacuna}/comparar?a=&b=` con la anterior ya elegida: dos selectores para elegir cualquier par de versiones de la vacuna (borradores incluidos), los datos de las dos (territorio, estado, vigencia, publicación y motivo) y la lista de diferencias de la captura (procedencia, desagregación, dosis, secciones e inclusión en reportes nuevos), marcadas como agregado, quitado o cambiado. Con `BITACORA_CONSULTAR`, cada versión de esquema, regla e indicador enlaza a sus registros en «Auditoría», que pasó del primer nivel del menú al final de «Administración» (`/administracion/auditoria`; `/auditoria` redirige con sus filtros).

- La comparación es solo de esquemas; reglas e indicadores muestran el contenido de cada versión en su historial.
- Una versión publicada sin secciones (Hexavalente v1) se compara con las secciones que deduce «Ver».
- Las versiones de la semilla se insertaron sin bitácora: su «Ver en la bitácora» abre la Auditoría vacía.

Verificado contra la API real el 2026-11-16, como `admin.prueba` y `revisor2`: Hexavalente v1 → v2 muestra el cambio de procedencia, el grupo de edad «De 1 a < 6 años» agregado y las secciones, igual que los documentos de MongoDB; v1 → v3 (borrador) agrega las etiquetas de D1 a D3. La bitácora de la regla RANGO_01 v3 trae su reactivación y su desactivación. El Revisor compara pero no ve «Ver en la bitácora» ni «Auditoría». A 390 px no hay desplazamiento horizontal.

### Fase final (13/11 – 30/11): Despliegue, pruebas y entrega (tareas)

> **Nota del equipo:** HU-56 a HU-60 son tareas de cierre, no historias de usuario, aunque conserven este formato. Describen el trabajo a realizar más que una actividad de un usuario del sistema.

#### HU-56. Desplegar el sistema con Docker

> **Como** integrante del equipo de desarrollo, **quiero** levantar frontend, backend, MySQL y MongoDB con Docker Compose, **para** que el sistema funcione igual en cualquier equipo y en el servidor.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Equipo de desarrollo | 5 | Fase final | Christian Ramírez |

**Cómo se hará:** Dockerfile para frontend y backend; `docker-compose.yml` con los cuatro servicios, volúmenes y variables de entorno.

**Criterios de aceptación:**
- [ ] Con un solo comando se levanta todo el sistema en local.
- [ ] Las bases de datos conservan sus datos al reiniciar los contenedores.
- [ ] Ninguna contraseña queda escrita en el repositorio.

#### HU-57. Desplegar en DigitalOcean

> **Como** integrante del equipo de desarrollo, **quiero** publicar el sistema en un Droplet de DigitalOcean con HTTPS, **para** que la DDRISS pueda usarlo desde cualquier establecimiento.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Equipo de desarrollo | 8 | Fase final | Kenneth García |

**Cómo se hará:** Droplet Linux con Docker; proxy inverso (por ejemplo, Nginx) con certificado HTTPS; verificación en producción.

**Criterios de aceptación:**
- [ ] El sistema responde por HTTPS con un dominio o IP pública.
- [ ] El endpoint `/salud` confirma que backend, MySQL y MongoDB están conectados.
- [ ] Solo los puertos necesarios están abiertos.

#### HU-58. Pruebas de carga y estrés

> **Como** integrante del equipo de desarrollo, **quiero** medir cómo responde el sistema con muchos usuarios a la vez, **para** asegurar que aguante el cierre de mes, cuando todos los establecimientos reportan.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Equipo de desarrollo | 5 | Fase final | Luis Suárez |

**Cómo se hará:** Scripts de carga (por ejemplo, k6 o JMeter) sobre inicio de sesión, captura, envío e informes; informe de resultados.

**Criterios de aceptación:**
- [ ] Se simulan al menos 195 establecimientos enviando reportes al mismo tiempo.
- [ ] Se documentan tiempos de respuesta y tasa de errores.
- [ ] Se corrigen los cuellos de botella encontrados.

#### HU-59. Respaldos automáticos de las bases de datos

> **Como** administrador, **quiero** que se hagan respaldos periódicos de MySQL y MongoDB, **para** recuperar la información si falla el servidor.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | 3 | Fase final | Andrea López |

**Cómo se hará:** Tarea programada con `mysqldump` y `mongodump`; copias con fecha y retención definida.

**Criterios de aceptación:**
- [ ] Se genera un respaldo diario de ambas bases.
- [ ] Se prueba al menos una restauración completa en un ambiente de prueba.

#### HU-60. Manual de usuario y capacitación

> **Como** usuario del sistema, **quiero** contar con un manual por rol y una capacitación, **para** usar el sistema sin depender del equipo de desarrollo.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Todos los roles | 3 | Fase final | Andrea López |

**Cómo se hará:** Manual de usuario con capturas de pantalla por rol; sesión de capacitación con la DDRISS.

**Criterios de aceptación:**
- [ ] Existe una sección del manual para cada uno de los 5 roles.
- [ ] Se realiza la capacitación y se registra la asistencia.
- [ ] El manual cita las fuentes de datos de terceros con su licencia (por ahora, los límites municipales de CONRED/OCHA en HDX, CC BY 3.0 IGO, según `frontend/public/geo/FUENTES.md`).

### Historias agregadas después de la planificación

> **Nota del equipo:** estas historias surgieron durante el desarrollo. Siguen la numeración después de HU-60 para no alterar la secuencia planificada; su sprint, sus story points y su responsable se asignan cuando se decida trabajarlas, y no cuentan en los totales de las secciones 3 y 4 hasta entonces.

#### HU-61. Gestionar los permisos de cada rol

> **Como** administrador, **quiero** ver los permisos del sistema y asignarlos o quitarlos a cada rol desde una pantalla, **para** ajustar las funciones de cada rol sin editar los scripts de la base de datos.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | Por estimar | Sin asignar | Sin asignar |

**Cómo se hará:** Pantalla de roles y permisos en React, solo para el Administrador; endpoints para listar los roles y los permisos y para asignar o quitar un permiso a un rol; tabla `rol_permiso`. Usa el mecanismo de permisos granulares de HU-06 (`specs/acceso-y-seguridad/04-hu-06-permisos-por-rol.md`).

**Criterios de aceptación:**
- [ ] Solo el Administrador puede ver la pantalla y usar sus endpoints, con un permiso propio.
- [ ] Puedo ver qué permisos tiene cada rol, agrupados por módulo.
- [ ] Puedo asignar o quitar un permiso a un rol, y el cambio aplica desde el siguiente inicio de sesión de los usuarios de ese rol.
- [ ] Desde la pantalla no se crean, renombran ni borran códigos de permiso; los códigos nuevos se crean con `backend/db/05_permisos_mysql.sql`.
- [ ] No se puede quitar al Administrador el permiso para gestionar permisos.
- [ ] Cada asignación o retiro queda registrado en la bitácora con el usuario que lo hizo.

#### HU-62. Desbloquear una cuenta

> **Como** administrador, **quiero** desbloquear una cuenta que quedó bloqueada por intentos fallidos, **para** que la persona pueda volver a entrar en una emergencia sin esperar a que el bloqueo venza.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | Por estimar | Sin asignar | Sin asignar |

**Cómo se hará:** Acción "Desbloquear" en la tabla de `/usuarios` (la pantalla de HU-05); endpoint `POST /usuarios/{id}/desbloquear` con su propio permiso, que pone `intentos_fallidos = 0` y `bloqueado_hasta = NULL` en `usuario`. El listado de cuentas indica si cada una está bloqueada, sin devolver la fecha del bloqueo. El bloqueo de 15 minutos por intentos fallidos (HU-01) se mantiene; esta acción solo evita esperar. Cuando la cuenta se bloquea, el login muestra un aviso en un modal que indica que debe contactar al administrador de su DDRISS o esperar los minutos del bloqueo, sin mostrar datos del administrador. Detalle en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`.

**Origen (propuesta A, asesoría del 2026-10-21):** HU-62 y HU-63 salieron de la "Propuesta para el spec A · Seguridad de cuentas", un documento de trabajo que el equipo escribió después de la asesoría y que ya no se conserva; lo vigente es el SPEC 10. La asesoría pidió tres cosas: que el usuario bloqueado sepa qué hacer, que el administrador resuelva una cuenta bloqueada o una contraseña olvidada sin esperar, y que la contraseña temporal no la invente el administrador. El equipo acordó mantener el bloqueo de 15 minutos con un modal en el login, separar "Desbloquear" y "Restablecer contraseña" en dos acciones con su propio permiso (solo Administrador), y que el sistema genere toda contraseña temporal, también al crear una cuenta (HU-04), y la muestre una sola vez. No cambia la estructura de la base: solo agrega dos permisos en el 05, dos acciones a la bitácora y `contrasenaTemporal` a los campos que la bitácora nunca guarda. La propuesta pedía 16 caracteres; al implementar se bajó a 12, el mínimo de la política de HU-03, para que sea fácil de dictar.

**Criterios de aceptación:**
- [x] Al quedar bloqueada mi cuenta, el login muestra un modal informativo: "Su usuario ha sido bloqueado. Contáctese con su administrador de DDRISS o intente de nuevo en N minutos", donde N sale de la misma constante del backend que define la duración del bloqueo, no de un texto fijo en el frontend. El modal no muestra datos del administrador.
- [x] En la tabla de usuarios veo cuáles cuentas están bloqueadas.
- [x] Puedo desbloquear una cuenta bloqueada de mi DDRISS; después, la persona puede iniciar sesión de inmediato con su contraseña.
- [x] Desbloquear una cuenta que no está bloqueada se rechaza (409).
- [x] Solo el Administrador puede desbloquear, con un permiso propio; una cuenta de otra DDRISS responde 404.
- [x] Cada desbloqueo queda en la bitácora con el usuario que lo hizo.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 10 a `main`. Backend y frontend en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`, junto con HU-63. `POST /usuarios/{id}/desbloquear` con el permiso `USUARIO_DESBLOQUEAR` (solo Administrador, en `05_permisos_mysql.sql`) y la acción de bitácora `DESBLOQUEAR`. Se permite desbloquear la cuenta propia; una desactivada responde 409 `CUENTA_DESACTIVADA`, porque "Restaurar" ya quita el bloqueo. El listado devuelve `bloqueada` (sin la fecha ni los intentos). En `/usuarios`, Badge "Bloqueada" y la opción "Desbloquear" en el menú "Más acciones" (un `DropdownMenu` de shadcn que ahora también tiene Desactivar y Restaurar; "Editar" sigue a la vista), solo en cuentas activas bloqueadas. El modal del login se describe en la nota de HU-01. Verificado contra la API real el 2026-10-22 con la cuenta "Prueba HU-62 Seguridad" (`prueba-hu62`, rol Revisor), que queda activa en la base de prueba.

#### HU-63. Restablecer la contraseña de una cuenta

> **Como** administrador, **quiero** restablecer la contraseña de una cuenta cuando la persona la olvidó, **para** que vuelva a entrar con una contraseña temporal y la cambie por una propia.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Administrador | Por estimar | Sin asignar | Sin asignar |

**Cómo se hará:** Acción "Restablecer contraseña" en la tabla de `/usuarios` (la pantalla de HU-05), separada de "Desbloquear"; endpoint `POST /usuarios/{id}/restablecer-contrasena` con su propio permiso. El backend genera una contraseña temporal aleatoria (con `crypto` de Node), guarda su hash con `debe_cambiar_contrasena = TRUE`, quita el bloqueo si lo hay y devuelve la contraseña una sola vez para que el administrador se la entregue a la persona. El cambio obligatorio al entrar lo resuelve HU-03. En el mismo trabajo, `POST /usuarios` (HU-04) deja de recibir la contraseña temporal escrita por el administrador y usa el mismo generador. Detalle en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`; el origen está resumido en HU-62.

**Criterios de aceptación:**
- [x] Puedo restablecer la contraseña de una cuenta activa de mi DDRISS; el sistema genera una contraseña temporal que cumple la política de fortaleza de HU-03 y me la muestra una sola vez, con un botón para copiarla.
- [x] La contraseña anterior deja de servir, y al entrar con la temporal el sistema obliga a cambiarla (HU-03).
- [x] Si la cuenta estaba bloqueada, también queda desbloqueada.
- [x] No puedo restablecer mi propia contraseña desde aquí (uso HU-03), ni la de una cuenta desactivada.
- [x] Solo el Administrador puede restablecer, con un permiso propio; una cuenta de otra DDRISS responde 404.
- [x] La contraseña temporal nunca se guarda en claro ni queda en la bitácora; el restablecimiento sí queda registrado con el usuario que lo hizo.
- [x] Al crear una cuenta (HU-04), la contraseña temporal también la genera el sistema y se muestra una sola vez.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 10 a `main`. Backend y frontend en `specs/acceso-y-seguridad/10-hu-62-63-seguridad-de-cuentas.md`, junto con HU-62. `POST /usuarios/{id}/restablecer-contrasena` con el permiso `USUARIO_RESTABLECER_CONTRASENA` (solo Administrador) responde `{ usuario, contrasenaTemporal }`. La contraseña la genera `generarContrasenaTemporal` (`backend/src/modulos/auth/contrasenaTemporal.service.js`): 12 caracteres con `crypto.randomInt`, de un alfabeto sin `0 O o 1 l I`, revisados con la política de HU-03; el largo es la constante `LARGO`. El mismo generador lo usa `POST /usuarios` (nota en HU-04). La acción de bitácora `RESTABLECER_CONTRASENA` se registra siempre, aunque ningún otro dato cambie, y `contrasenaTemporal` está en `CLAVES_SENSIBLES`. La sesión abierta de la cuenta recibe 403 `CAMBIO_CONTRASENA_REQUERIDO` y el frontend la lleva al login con el aviso "Su contraseña fue restablecida…". En `/usuarios`, opción "Restablecer contraseña" en el menú "Más acciones", con confirmación, y el diálogo `DialogoContrasenaTemporal` con el botón "Copiar". Verificado contra la API real el 2026-10-22 con la cuenta `prueba-hu62`.

#### HU-64. Exportar Indicadores a Excel

> **Como** integrante de Epidemiología, **quiero** descargar a Excel la tabla del indicador que estoy viendo en «Indicadores», **para** trabajar la cobertura, la brecha, la deserción o la proyección fuera del sistema y compartirla.

| Para quién | Story points | Sprint | Responsable |
|---|---|---|---|
| Epidemiología | Por estimar | Sin asignar | Sin asignar |

**Cómo se hará:** Botón «Exportar Excel» en cada pestaña de «Indicadores»; endpoint del backend que arma el .xlsx con ExcelJS, respetando los permisos y la DDRISS del usuario y registrando la exportación en la bitácora, como el de HU-47.

**Origen (2026-11-12, spec 64):** el «Exportar Excel» de `Indicadores.html` quedó fuera del SPEC 49 (HU-41), y la HU-47 solo exporta «Informes». Nota del SPEC 49: los filtros de esa pantalla ya están en la URL (`anio`, `mes`, `ddriss`, `vacuna`, `indicador`, `distrito`, `municipios`, y `vista` desde el SPEC 54) y pueden pasar tal cual al endpoint que genere el archivo. El de HU-47 (`backend/src/modulos/informes/informeExcel.service.js` y `descargar` de `frontend/src/api/cliente.js`) sirve de modelo.

**Avance:** criterios cumplidos; queda terminada al integrar el spec 72 a `main` (`specs/indicadores/72-hu-64-exportar-indicadores-a-excel.md`). Las siete pestañas (Avance, Brecha, Cobertura, Deserción, Proyección, Redes y Producción) tienen «Exportar Excel» junto al título, solo con la tabla a la vista. Dos rutas con `INDICADOR_CONSULTAR`, sin permiso nuevo: `GET /indicadores/resultados/excel` (`vista`, el indicador que se ve, red, distrito y municipios, que la pantalla manda ya resueltos) y `GET /indicadores/produccion/excel` (los parámetros de `GET /indicadores/produccion`). El backend recorta y ordena las filas como la pantalla (`tablaIndicadores.js`) y arma una hoja con ExcelJS: encabezado con título, DDRISS, mes de corte, indicador, territorio, fecha y quién lo generó, «PRELIMINAR» y los avisos de la pantalla; cantidades como números, porcentajes como fracción con formato de porcentaje, el excedente y «Más del 100 %» en su columna, «Sí»/«No» y el color de las insignias de la tabla. Cada descarga deja `EXPORTAR` del módulo `INDICADORES`, sin cantidades. **Diferencia con el mockup:** `Indicadores.html` muestra «Exportar PDF»; la historia pide Excel y el PDF de Indicadores queda fuera, sin historia por ahora. Verificada contra la API real el 2026-11-17 con Epidemiología: once archivos de Hexavalente (las siete pestañas en agosto de 2026, Cobertura con un distrito y con dos municipios, Brecha con la Red No. 1 y Avance de septiembre, parcial, con «PRELIMINAR») coinciden celda por celda con la tabla en pantalla (1381 celdas), y cada descarga dejó su fila `EXPORTAR`. En la prueba se vio que «Territorio» repetía la palabra («Red Red No. 1»): ahora lleva el nombre de la red o del distrito tal cual.

**Criterios de aceptación:**
- [x] El archivo trae la tabla de la pestaña elegida con los mismos filtros que la pantalla.
- [x] Incluye encabezado con título, corrida (mes de corte) y fecha de generación, y la leyenda «PRELIMINAR» si la corrida es parcial (`Corrida.parcial`).
- [x] Los números se exportan como números, no como texto.

## 6. Notas y pendientes

- Los umbrales del semáforo (HU-42) y las alertas de cobertura (HU-51) usan la propuesta 80/90 %, pendiente de confirmar con Epidemiología; por eso se definen en la configuración de indicadores (HU-35).
- El número de días para la alerta de reportes sin revisar (HU-50) debe confirmarse con la estadígrafa.
- Los informes y la cobertura por distrito (HU-41, HU-45) dependen de que la DDRISS aclare qué es un distrito de salud y cuántos hay por municipio.
- El registro de la población (HU-13, HU-14) se asignó al rol Administrador de forma provisional, según lo acordado el 10/10/2026.
- Los story points no cambiaron con las actualizaciones de la versión 4: los ajustes precisan datos y tecnologías, pero no agregan trabajo significativo.
- 2026-10-20: HU-06 pasó a seguridad granular (un permiso por función) y se agregó HU-61 (gestión de permisos por rol, solo Administrador), todavía sin estimar ni asignar. Los totales de las secciones 3 y 4 siguen contando 60 historias y 280 story points.
- 2026-10-21: ajustes de la asesoría. HU-03 incluye ahora el cambio obligatorio de la contraseña temporal, la política de fortaleza con zxcvbn y el campo para ver la contraseña, y se trabaja primero. Se agregaron HU-62 (desbloquear cuenta) y HU-63 (restablecer contraseña), todavía sin estimar ni asignar. También se acordó guardar en `empleado` solo una huella HMAC del CUI, en lugar de `codigo_empleado`, para impedir empleados repetidos, y validar el formato de los campos del personal; estos ajustes a HU-04 y HU-05 se describen en `docs/SPECS/PROPUESTA_SPEC_B_DATOS_DEL_EMPLEADO.md`. Los totales de las secciones 3 y 4 siguen contando 60 historias y 280 story points.
- 2026-10-20: los límites del mapa (HU-42) salen del COD-AB de Guatemala de CONRED/OCHA publicado en HDX (CC BY 3.0 IGO). La licencia obliga a dar crédito, enlazar la licencia, indicar los cambios y no sugerir respaldo de OCHA o de la ONU; por eso HU-42 y HU-60 tienen criterios de atribución. Si se cambia la fuente de los límites, hay que actualizar `frontend/public/geo/FUENTES.md` y el crédito del mapa.
- 2026-11-12: se agregó HU-64 (exportar «Indicadores» a Excel), que salió del SPEC 64 de HU-47, todavía sin estimar ni asignar; no cuenta en los totales de las secciones 3 y 4.
