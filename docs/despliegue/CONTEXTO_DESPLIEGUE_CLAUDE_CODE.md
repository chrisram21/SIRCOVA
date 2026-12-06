# Contexto de despliegue de SIRCOVA (para Claude Code)

Actualizado: 2026-12-05. Plan completo para personas: `plan_despliegue_docker_digitalocean.md` (v2). Este archivo resume lo decidido y las reglas. Si algo de aquí contradice `AGENTS.md`, `CLAUDE.md` o los scripts de `backend/db/`, mandan ellos: detente y pregunta.

## 1. Decisiones tomadas (no reabrir sin que el equipo lo pida)

- Un solo **Droplet de DigitalOcean** (Ubuntu 24.04, Basic 2 GB, con swap de 2 GB) con **Docker Compose** y cuatro servicios: `web` (Caddy), `backend`, `mysql` (8.4) y `mongo` (7).
- **Caddy** sirve el frontend compilado y hace de proxy de `/api/*` hacia `backend:3000`. Frontend y API en el **mismo dominio**: el frontend se compila con `VITE_API_URL=/api/v1`. No hay CORS entre dominios.
- **Cloudflare Free** delante (DNS y proxy, nube naranja), modo SSL **Full (strict)** con **certificado de origen de Cloudflare** en Caddy (no Let's Encrypt).
- Dominio `sircova.net.gt` (comprado). Preproducción: `pre.sircova.net.gt` (propuesto). Producción: `sircova.net.gt` y `www.sircova.net.gt`.
- Bases en contenedores del mismo Droplet, sin puertos públicos (a lo sumo `127.0.0.1:` para el túnel SSH). No se usan bases gestionadas.
- Fechas: preproducción lista el **11/12/2026** para mostrarla a la DDRISS; producción real en **enero de 2027**.
- Actualizaciones: manuales, `cd /opt/sircova && git pull && docker compose up -d --build`. CI con GitHub Actions, quizá en enero.

## 2. Reglas que no se rompen

- El repo es **público**. Nunca subir `.env`, `certs/`, `*.pem`, el certificado o la llave de origen de Cloudflare, el keyfile de Mongo ni `backend/scripts/historico/datos/`. Los secretos viven en `/opt/sircova/.env` y `/opt/sircova/certs/` del servidor (permiso 600).
- Nunca correr `01`, `02`, `03` ni `04` contra la base del servidor: borran o siembran datos ficticios. No existe un script para reiniciar los datos del servidor (ver §7). Nunca usar `docker compose down -v` en el servidor: borra los volúmenes de las bases. Los cambios de esquema en producción van con scripts idempotentes que no borran (como `14` a `19`).
- Una sola copia del contenedor `backend`: las tareas de cierre y de alertas corren con `setInterval` dentro del proceso; dos copias las duplicarían.
- No agregar dependencias de npm para el despliegue. Todo se resuelve con Docker, Caddy y configuración.
- Sin datos personales de pacientes en ningún log ni archivo (`AGENTS.md`).

## 3. Puntos técnicos ya analizados

| Tema | Qué pasa | Qué se hace |
|---|---|---|
| Certificado de MySQL | `src/config/mysql.js` siempre lee `MYSQL_SSL_CA` (necesario para Aiven). Con MySQL en la red interna de Docker no hay CA válida | Si `MYSQL_SSL_CA` está vacía, conectar sin SSL; ajustar `entorno.js` y `.env.example` |
| IP en la bitácora | `auditoria.service.js` guarda `req.ip`; detrás de Cloudflare y Caddy sería una IP de proxy | `app.set('trust proxy', 1)` en `app.js`. En Caddy: `trusted_proxies` con los rangos de `cloudflare.com/ips`, `client_ip_headers CF-Connecting-IP` y `header_up X-Forwarded-For {client_ip}` |
| Transacciones de MongoDB | `modulos/configuracion/mongoBitacora.js` (`escribirEnTransaccionConBitacora`) y `db/19` usan `withTransaction`; exigen un conjunto de réplicas | Mongo como réplica de un nodo: `--replSet rs0 --keyFile /etc/mongo/keyfile --bind_ip_all --wiredTigerCacheSizeGB 0.25`; `rs.initiate` la primera vez con host `mongo:27017`; URI con `authSource=admin&replicaSet=rs0` |
| Cookie de sesión | `cookieRefresh.js`: `secure: true`, `sameSite: 'strict'`, `path: /api/v1/auth` | Exige HTTPS y mismo sitio; no cambiar |
| Arranque | `npm start` usa `--env-file=.env`; en Docker las variables las pone el compose | `CMD ["node", "src/server.js"]`; scripts con `node scripts/...` o `node db/...` dentro del contenedor |
| `bcrypt` | Módulo nativo | Imagen `node:24-bookworm-slim`, no alpine |
| Rutas de React | Recargar `/administracion/...` debe devolver `index.html` | `try_files {path} /index.html` en Caddy |
| Cloudflare | Corta peticiones de más de 100 s (error 524); límite de subida de 100 MB (HU-14 sube hasta 2 MB) | Medir los informes PDF y Excel más pesados; regla de caché *Bypass* para `/api/*`; Rocket Loader apagado |
| Memoria | MySQL y Mongo en reposo ~810 MB | `innodb-buffer-pool-size=256M`, caché de Mongo 0.25 GB; pasar a 4 GB si la prueba de carga lo pide |

## 4. Tarea pendiente: spec de plataforma

Un spec en `specs/plataforma/` (numeración global según `AGENTS.md`) con:

1. `mysql.js` y `entorno.js`: SSL de MySQL opcional (vacío = sin SSL). Actualizar `backend/.env.example`.
2. `app.js`: `trust proxy`.
3. `backend/Dockerfile` + `backend/.dockerignore` (`node_modules`, `.env*`, `certs`, `tests`): `npm ci --omit=dev`, copiar `src`, `scripts`, `db` y `openapi.yaml`, `USER node`, `EXPOSE 3000`, *healthcheck* contra `GET /api/v1/salud` (200 o 503).
4. `frontend/Dockerfile` (etapa de compilación con `VITE_API_URL=/api/v1`, luego `caddy:2` con `dist/` en `/srv`) y `frontend/Caddyfile` con `{$DOMINIO}` y `tls {$CADDY_TLS}` (local: `localhost` + `internal`; servidor: certificado de origen montado en `/certs`).
5. `docker-compose.yml` en la raíz: `web` (80 y 443, volumen `caddy_data`), `backend` (`env_file: .env`, sin puertos), `mysql` y `mongo` (volúmenes con nombre, `restart: unless-stopped`).
6. `.env.produccion.example` en la raíz, sin valores: `DOMINIO`, `CADDY_TLS`, `MYSQL_ROOT_PASSWORD`, `MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD` y las 15 variables del backend.
7. README: corregir la estructura (menciona un `backend/docker-compose.yml` que no existe) y agregar los comandos de despliegue. `backend/CLAUDE.md`: nota de que producción no admite `01`, `02`, `03`, `04` ni `docker compose down -v`.
8. Verificar en local con Docker Desktop: `docker compose up -d --build`, login, recarga con sesión, publicar un esquema (prueba la réplica), importar población desde Excel, exportar Excel y PDF, mapa y `/api/v1/salud`.

No cambia el modelo de datos.

## 5. Datos

- **Preproducción:** copia de las bases de prueba. MySQL con `mysqldump --single-transaction --set-gtid-purged=OFF --routines --triggers` desde Aiven (quitar `DEFINER=` de los triggers del 06 y del 09 antes de cargar); Mongo con `mongodump`/`mongorestore --drop` desde Atlas. Usuario de la app `app_backend` con `SELECT, INSERT, UPDATE, DELETE, EXECUTE` en MySQL y `readWrite` en `vacunacion_config`. `CUI_HMAC_CLAVE` igual a la de pruebas. Cambiar las contraseñas de prueba de las cuentas de la demostración.
- **Producción (enero):** base limpia. MySQL `01` (v0.13) + `05` + `06` + `09`; Mongo `02`. Sin `03`, `04`, `11`, `13`. Población con HU-14; histórico con `backend/scripts/historico/` (archivo copiado por `scp`, primero sin `--escribir`).

## 6. Preguntas abiertas (si una tarea depende de ellas, preguntar al equipo)

1. ¿Producción en enero en el mismo Droplet (borrando preproducción) o en uno nuevo?
2. ¿Swagger (`/api/docs`) público en producción?
3. `db/19` (SPR v2 nacional) en una base limpia: ¿se corre o lo cubre el `02`?

## 7. Ajustes del 2026-12-05 (revisión de Claude Code, aceptados)

Estos puntos reemplazan lo que digan las secciones anteriores o el plan v2.

- **Archivos de `despliegue/`.** Viven en la carpeta del proyecto, no en el repo. Entran al spec 83 dentro del repo, en `despliegue/`:
  - `usuarios.sql`: **solo** `app_backend`, sin cuentas de integrantes. Permisos derivados del `01`: `SELECT, INSERT, UPDATE, DELETE, EXECUTE` en general, pero **solo `SELECT, INSERT` en `bitacora`** (comentario del `01`) y en las tablas que los triggers del `06` y el `09` vuelven inmutables.
  - `usuarios_mongo.js`: solo `app_backend` con `readWrite` en `vacunacion_config`, creado en `admin`.
  - `respaldar.sh`: `mysqldump --single-transaction --routines --triggers` + `mongodump --archive --gzip`, carpeta `/opt/sircova/respaldos/AAAA-MM-DD/`, conserva 7 días.
  - `GUIA_SERVIDOR.md`: crear el Droplet, usuario no root, SSH sin contraseña, firewall de DigitalOcean (22, 80 y 443), swap, `unattended-upgrades`, zona horaria e instalación de Docker.
  - **No** se incluye `reiniciar_datos.sh`: borra todo y no debe existir en el servidor de producción. Quitar sus menciones.
- **Primer usuario en base limpia:** `docker compose exec -it backend node scripts/crear-usuario.js` (interactivo). Documentarlo en el README.
- **Keyfile de Mongo:** el contenedor lo copia a una ruta interna y le pone `chmod 400` y `chown 999:999` al arrancar, antes de `docker-entrypoint.sh mongod ...`. Así funciona igual en Docker Desktop (Windows) y en el Droplet.
- **`.dockerignore` del backend:** `node_modules`, `.env*`, `certs`, `tests` y **`scripts/historico/datos/`** (datos reales).
- **Importador del histórico en enero:** montar la carpeta del servidor como volumen de solo lectura en un `docker compose run --rm`, o copiarla con `docker compose cp`. Documentarlo.
- **Healthcheck:** con `node -e "fetch(...)"`; la imagen no trae `curl`.
- **MySQL:** `mysql:8.4` (LTS; la 8.0 ya no tiene soporte desde abril de 2026). Verificarlo en la prueba local: login de `app_backend` sin SSL (plugin `caching_sha2_password`, que `mysql2` soporta), triggers del `06` y el `09` y carga del volcado de Aiven. Si algo falla, cambiar a `mysql:8.0` (una línea) y anotarlo.
- **Variables:** el backend usa 15 en producción. `PRUEBA_USUARIO` y `PRUEBA_CONTRASENA` solo sirven para `npm test` y no van en `.env.produccion.example`.
- **AGENTS.md:** actualizar la versión del modelo a MySQL v0.13.
- **`db/19` en base limpia:** no aplica (el `02` no siembra SPR). Pregunta para enero: cómo se cargan los esquemas reales validados con la DDRISS y si Administración puede crear un esquema nacional cuando no existe ninguno. No bloquea la preproducción.

### Ajustes del SPEC 83 (`specs/plataforma/83-despliegue-docker.md`, probado en Docker Desktop el 2026-12-05)

Reemplazan lo que digan los puntos anteriores de esta sección o el plan v2.

- **`app_backend`** no sale de `usuarios.sql` ni de `usuarios_mongo.js`: lo crean los scripts de arranque `despliegue/mysql/01-usuario-app.sh` (un `.sql` no lee el `.env`) y `despliegue/mongo/01-usuario-app.js`, montados como `docker-entrypoint-initdb.d`. Solo corren con el volumen vacío.
- **Permisos de `app_backend` sobre toda la base** (`SELECT, INSERT, UPDATE, DELETE, EXECUTE`), no tabla por tabla: MySQL no quita un permiso de una sola tabla si se dio sobre la base. `bitacora` e `historial_estado_reporte` los protegen los triggers del `06` y el `09` (probado: un `UPDATE bitacora` de `app_backend` falla).
- **`mysql` y `mongo` reciben sus variables una por una**, no el `.env`: con `MYSQL_USER` la imagen crearía `app_backend` con todos los permisos.
- **La réplica `rs0` la inicia el *healthcheck* de `mongo`**, no un script de arranque ni un paso a mano. `backend` espera a que `mysql` y `mongo` estén sanos. El keyfile se monta en `/run/llave/` y el contenedor lo copia a `/etc/mongo-keyfile`.
- **Puertos de las bases:** solo `127.0.0.1:3307` (MySQL) y `127.0.0.1:27018` (Mongo), para no chocar con XAMPP en local. Compass necesita `directConnection=true`.
- **Certificado de origen:** en `/opt/sircova/certs/origen/origen.pem` y `origen-key.pem` (se monta `certs/origen` en `/certs`).
- **Logs de Docker:** `json-file` con 10 MB × 3 archivos por servicio.
- **MySQL 8.4 funcionó:** `app_backend` sin SSL con `caching_sha2_password`, triggers y carga del volcado de Aiven. No hace falta pasar a 8.0.
- **Copia de datos:** `despliegue/copiar_datos_prueba.sh`. Además de quitar los `DEFINER=`, quita el `;` que los triggers de Aiven guardan al final de su cuerpo (mysqldump lo deja dentro de `/*!50003 … */` y la carga falla). Los respaldos de las bases de Docker ya no lo necesitan: se restauran directo.
- **Respaldo:** `despliegue/respaldar.sh`; cron, copia semanal fuera del servidor y restauración en `despliegue/GUIA_SERVIDOR.md`.
- **`/salud` da 200 con las bases vacías** (solo hace `SELECT 1` y `ping`), así que `backend` sale sano aunque falten las tablas.
- **Tiempos medidos en local** (datos de prueba): informe de enero a agosto en Excel 1.7 s y en PDF 2.9 s; acumulado anual en PDF 7.2 s. Lejos de los 100 s de Cloudflare.
