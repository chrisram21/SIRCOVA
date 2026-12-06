# SPEC 83 — Despliegue con Docker en DigitalOcean

> **Estado:** Implementado
> **Historia:** ninguna (fase de despliegue, plan del equipo del 2026-12-05)
> **Origen:** correccion
> **Depende de:** SPEC 20, SPEC 27 y SPEC 29
> **Fecha:** 2026-12-05
> **Objetivo:** Que SIRCOVA corra completo con `docker compose up -d --build` (Caddy con el frontend, backend, MySQL y MongoDB en réplica) igual en Docker Desktop que en el Droplet de DigitalOcean detrás de Cloudflare, con los scripts para crear el usuario de la app, copiar los datos de prueba y respaldar.

## Por qué existe este spec

La preproducción (`pre.sircova.net.gt`) debe estar lista el **11/12/2026** para mostrarla a la DDRISS, y producción sale en enero de 2027. Hoy el sistema solo corre en las máquinas del equipo, contra Aiven y Atlas, y el repositorio no tiene ningún archivo de Docker.

La base del spec son `docs/despliegue/plan_despliegue_docker_digitalocean.md` (v2) y `docs/despliegue/CONTEXTO_DESPLIEGUE_CLAUDE_CODE.md`, cuya §7 manda sobre el plan. En la revisión con Chris del 2026-12-05 se cerraron además estos puntos:

- `app_backend` recibe permisos a nivel de base; la bitácora y el historial los protegen los triggers del `06` y el `09`.
- `app_backend` lo crean scripts de arranque de las imágenes (`docker-entrypoint-initdb.d`), que leen las contraseñas del `.env` y solo corren con el volumen vacío.
- La réplica de Mongo **no** se inicia en esos scripts, porque corren sobre un Mongo temporal que solo escucha en `localhost` y `rs.initiate` con `mongo:27017` falla. La inicia el *healthcheck* del servicio `mongo`, que es idempotente.
- La prueba local usa una copia de Aiven y Atlas (el mismo procedimiento del martes), con un script.
- El *healthcheck* del backend solo da sano con 200.
- MySQL y Mongo se publican solo en `127.0.0.1`, en los puertos 3307 y 27018.
- Swagger (`/api/docs`) queda público en preproducción; producción se decide en enero.

**Diferencias con los documentos de despliegue:**

- El plan nombra `despliegue/servidor/usuarios.sql`, y la §7 del contexto, `usuarios.sql` y `usuarios_mongo.js`. Un `.sql` no puede leer el `.env`, así que el de MySQL es un `.sh`; los dos van en `despliegue/mysql/` y `despliegue/mongo/`, que se montan como `docker-entrypoint-initdb.d`.
- La §7 pide permisos tabla por tabla para `bitacora`. Se cambió a permisos por base (decisión de Chris), porque MySQL no permite quitar un permiso de una sola tabla si se dio sobre la base, y mantener 38 tablas a mano rompería el backend con cada tabla nueva.
- `.env.produccion.example` lleva los valores que no son secretos (`MYSQL_HOST=mysql`, `PORT=3000`…); los secretos quedan vacíos.

## Alcance

**Entra:**

- `backend/src/config/entorno.js` y `mysql.js`: `MYSQL_SSL_CA` opcional; vacía = conexión sin SSL.
- `backend/src/app.js`: `app.set('trust proxy', 1)`.
- `backend/Dockerfile` y `backend/.dockerignore`.
- `frontend/Dockerfile`, `frontend/.dockerignore` y `frontend/Caddyfile`.
- `docker-compose.yml` en la raíz, con `web`, `backend`, `mysql` y `mongo`.
- `.env.produccion.example` en la raíz y la excepción `!.env.produccion.example` en `.gitignore`.
- `.gitattributes`: `*.sh text eol=lf`, para que los scripts no lleguen con CRLF a los contenedores ni a Git Bash.
- Límite de los logs de Docker en los cuatro servicios.
- `despliegue/`:
  - `mysql/01-usuario-app.sh` y `mongo/01-usuario-app.js` (scripts de arranque);
  - `copiar_datos_prueba.sh` (Aiven y Atlas → contenedores);
  - `respaldar.sh` (respaldo diario en el servidor);
  - `GUIA_SERVIDOR.md` (Droplet, primer despliegue, actualizaciones, respaldos).
- `docs/despliegue/` (los dos documentos) entra a Git en esta rama.
- Documentación:
  - `README.md`: corregir la estructura y agregar «Despliegue con Docker»;
  - `AGENTS.md` §2: MySQL v0.13;
  - notas en `CLAUDE.md`, `backend/CLAUDE.md` y `frontend/CLAUDE.md`;
  - §7 del documento de contexto: los ajustes de este spec.
- Verificación en local con Docker Desktop y los datos copiados de Aiven y Atlas.

**Fuera de alcance (para otros specs o tareas):**

- Crear el Droplet, configurar Cloudflare, el primer despliegue en `pre.sircova.net.gt` y sus pruebas de humo: son tareas del equipo del 7 y el 8 de diciembre, guiadas por `GUIA_SERVIDOR.md` y el plan v2.
- La base limpia de producción de enero y la carga de esquemas reales validados con la DDRISS.
- Cómo se corren en producción los scripts idempotentes futuros de `backend/db/` (necesitan root, no `app_backend`).
- Bloquear Swagger en producción.
- CI con GitHub Actions.
- Más de una copia del backend o separar las tareas de `setInterval`.
- Cambiar el modelo de datos, los permisos de la app, `transicion_estado` o las dependencias de npm.

## Modelo de datos

Este spec no cambia la base de datos ni las estructuras de la API.

### Servicios (`docker-compose.yml`)

| Servicio | Imagen | Puertos | Volúmenes | Notas |
|---|---|---|---|---|
| `web` | `frontend/Dockerfile` (`caddy:2`) | `80`, `443` | `caddy_data`, `./certs/origen:/certs:ro` | `depends_on: backend` (iniciado) |
| `backend` | `backend/Dockerfile` | ninguno | ninguno | `env_file: .env`, `TZ=America/Guatemala`, `depends_on` `mysql` y `mongo` sanos |
| `mysql` | `mysql:8.4` | `127.0.0.1:3307:3306` | `mysql_data`, `./despliegue/mysql:/docker-entrypoint-initdb.d:ro` | `--innodb-buffer-pool-size=256M` |
| `mongo` | `mongo:7` | `127.0.0.1:27018:27017` | `mongo_data`, `./despliegue/mongo:/docker-entrypoint-initdb.d:ro`, `./certs/mongo-keyfile:/run/llave/mongo-keyfile:ro` | réplica `rs0`, caché 0.25 GB |

Todos con `restart: unless-stopped`, y una sola copia de `backend` (las tareas de cierre y de alertas corren con `setInterval`).

Todos llevan también un límite a sus logs. Sin él, Docker los guarda completos y en unos meses pueden llenar el disco de 50 GB del Droplet:

```yaml
logging:
  driver: json-file
  options: { max-size: "10m", max-file: "3" }
```

**Variables de los servicios de base.** `mysql` y `mongo` **no** reciben el `.env` completo. La imagen de MySQL interpreta `MYSQL_USER`/`MYSQL_PASSWORD` y crearía `app_backend` con todos los permisos sobre la base. Cada servicio recibe solo:

```yaml
mysql:
  environment:
    MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    APP_MYSQL_BASE: ${MYSQL_DATABASE}
    APP_MYSQL_USUARIO: ${MYSQL_USER}
    APP_MYSQL_CONTRASENA: ${MYSQL_PASSWORD}
mongo:
  environment:
    MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER}
    MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
    APP_MONGO_URI: ${MONGO_URI}   # el script saca usuario, contraseña y base de la URI
```

**Mongo en réplica.**

- El `entrypoint` copia el keyfile de `/run/llave/` a una ruta interna, le pone `chmod 400` y `chown 999:999`, y sigue con `docker-entrypoint.sh mongod --replSet rs0 --keyFile … --bind_ip_all --wiredTigerCacheSizeGB 0.25`. Así funciona igual en Windows, donde la carpeta montada no admite esos permisos.
- El *healthcheck* entra con el usuario root y corre `rs.status()`. Si la réplica no existe, corre `rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'mongo:27017' }] })` y da no sano hasta que el nodo es primario.

**Healthchecks.**

- `backend`: `node -e "fetch('http://localhost:3000/api/v1/salud')…"`, sano solo con 200 (la imagen no trae `curl`).
- `mysql`: `mysqladmin ping`.
- `mongo`: el de la réplica.

### Variables (`.env.produccion.example`, en la raíz)

| Grupo | Variables | Valor en el ejemplo |
|---|---|---|
| Caddy | `DOMINIO`, `CADDY_TLS` | `localhost` e `internal`, con un comentario con los valores del servidor |
| Bases | `MYSQL_ROOT_PASSWORD`, `MONGO_ROOT_USER`, `MONGO_ROOT_PASSWORD` | vacías (`MONGO_ROOT_USER=admin`) |
| Backend (15) | `PORT`, `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_SSL_CA`, `MONGO_URI`, `MONGO_DB`, `JWT_SECRET`, `JWT_EXPIRACION`, `SESION_DURACION_MAXIMA`, `SESION_INACTIVIDAD`, `CORS_ORIGEN`, `CUI_HMAC_CLAVE` | `3000`, `mysql`, `3306`, `app_backend`, vacía, `vacunacion_ddriss`, vacía, plantilla con `mongo:27017/…?authSource=admin&replicaSet=rs0`, `vacunacion_config`, vacía, `2h`, `8h`, `30m`, `https://localhost`, vacía |

- Sin `PRUEBA_USUARIO` ni `PRUEBA_CONTRASENA`: solo sirven para `npm test`.
- Las contraseñas se generan con `openssl rand -hex 32`. En hexadecimal no hace falta codificarlas dentro de `MONGO_URI`.
- El archivo real es `/opt/sircova/.env` en el servidor y `.env` en la raíz en local. Los dos están en `.gitignore`.

### `MYSQL_SSL_CA` opcional

- `entorno.js`: sale de `obligatorias`. `mysql.rutaCertificado` es `null` si está vacía o no existe.
- `mysql.js`: `ssl` solo si hay ruta (`{ ca: fs.readFileSync(ruta) }`); sin ruta, conexión sin SSL.
- `backend/.env.example`: un comentario dice que vacía = sin SSL, solo para la base del mismo Docker.

### Caddy (`frontend/Caddyfile`)

- Opciones globales: `trusted_proxies static` con los rangos IPv4 e IPv6 de `cloudflare.com/ips` (con la fecha de consulta en un comentario) y `client_ip_headers CF-Connecting-IP`.
- Sitio `{$DOMINIO}`:
  - `tls {$CADDY_TLS}`;
  - `encode gzip`;
  - `handle /api/*` → `reverse_proxy backend:3000` con `header_up X-Forwarded-For {client_ip}`;
  - `handle` → `root * /srv`, `try_files {path} /index.html`, `file_server`.
- En local: `DOMINIO=localhost`, `CADDY_TLS=internal`.
- En el servidor: `DOMINIO=pre.sircova.net.gt`, `CADDY_TLS=/certs/origen.pem /certs/origen-key.pem`.

### Imágenes

- `backend/Dockerfile`:
  - `node:24-bookworm-slim` (no alpine, por `bcrypt`);
  - `npm ci --omit=dev`;
  - copia `src/`, `scripts/`, `db/` y `openapi.yaml`;
  - `USER node`, `EXPOSE 3000`, `HEALTHCHECK`, `CMD ["node", "src/server.js"]`.
- `backend/.dockerignore`: `node_modules`, `.env*`, `certs`, `tests`, `scripts/historico/datos/`, `vitest.config.js`, `CLAUDE.md`.
- `frontend/Dockerfile`:
  - etapa `node:24-bookworm-slim` con `npm ci` y `npm run build`, con `ARG VITE_API_URL=/api/v1`;
  - etapa `caddy:2` con `dist/` en `/srv` y el `Caddyfile` en `/etc/caddy/Caddyfile`.
- `frontend/.dockerignore`: `node_modules`, `dist`, `.env*` (si no, las credenciales de acceso rápido de `.env.local` quedarían dentro del JavaScript público), `CLAUDE.md`.

### Scripts de `despliegue/`

| Archivo | Qué hace |
|---|---|
| `mysql/01-usuario-app.sh` | `CREATE DATABASE IF NOT EXISTS`, `CREATE USER '<usuario>'@'%'` y `GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON <base>.*`. Una nota explica que `bitacora` (`06`) e `historial_estado_reporte` (`09`) los protegen sus triggers |
| `mongo/01-usuario-app.js` | Lee `APP_MONGO_URI` con `new URL()` y crea el usuario en `admin` con `readWrite` sobre la base de la URI |
| `copiar_datos_prueba.sh` | Copia Aiven → `mysql` y Atlas → `mongo` del compose de la carpeta actual (detalle abajo) |
| `respaldar.sh` | `mysqldump --single-transaction --routines --triggers` y `mongodump --archive --gzip`, los dos con `docker compose exec`, en `/opt/sircova/respaldos/AAAA-MM-DD/`; borra los de más de 7 días |
| `GUIA_SERVIDOR.md` | Droplet, usuario no root, SSH solo con llave, firewall (22, 80, 443), swap, `unattended-upgrades`, zona horaria, Docker, `/opt/sircova` (`.env`, `certs/`, keyfile, permisos 600), primer arranque, primer usuario, copia de datos, actualización (con *snapshot* del Droplet antes de cada actualización grande), `cron` del respaldo, copia semanal de los respaldos fuera del servidor (`scp` a una PC del equipo), cómo restaurarlos y el túnel SSH para Compass y Workbench |

**`copiar_datos_prueba.sh`.**

- Lee el origen de variables de entorno: `ORIGEN_MYSQL_HOST`, `ORIGEN_MYSQL_PUERTO`, `ORIGEN_MYSQL_USUARIO` y `ORIGEN_MYSQL_CA`. Del destino usa las del `.env` de la carpeta.
- La contraseña de Aiven y la URI de Atlas (que lleva la contraseña) **se piden con `read -s`** y no se aceptan como variables ni como argumentos. Así no quedan en el historial de la terminal del servidor. Se pasan a los contenedores con `-e` (`MYSQL_PWD`) y se borran de las variables del script al terminar.
- Usa el `mysqldump` de `mysql:8.4` y el `mongodump` de `mongo:7` con `docker run --rm`, así que no hay que instalar nada.
- Lleva `--single-transaction --set-gtid-purged=OFF --no-tablespaces --routines --triggers --databases vacunacion_ddriss`, y `sed` quita los `DEFINER=` antes de cargar con `docker compose exec -T mysql mysql`.
- Mongo: `mongodump --db vacunacion_config --archive --gzip`, cargado con `mongorestore --archive --gzip --drop`.
- Antes de escribir muestra el destino y pide escribir `copiar` para seguir, porque reemplaza los datos del destino. Al origen solo lo lee.
- Al final imprime los conteos de `usuario`, `reporte_produccion` y `bitacora`, y de `esquemas_captura`.

### Archivos que aparecen o cambian

| Archivo | Cambio |
|---|---|
| `backend/src/config/entorno.js`, `backend/src/config/mysql.js` | `MYSQL_SSL_CA` opcional (se confirma con Chris antes de editar: es la conexión a la base) |
| `backend/src/app.js` | `trust proxy` |
| `backend/.env.example` | Comentario de `MYSQL_SSL_CA` |
| `backend/Dockerfile`, `backend/.dockerignore` | Nuevos |
| `frontend/Dockerfile`, `frontend/.dockerignore`, `frontend/Caddyfile` | Nuevos |
| `docker-compose.yml`, `.env.produccion.example` | Nuevos, en la raíz |
| `.gitignore` | `!.env.produccion.example` |
| `.gitattributes` | `*.sh text eol=lf` |
| `despliegue/` | Los cinco archivos de la tabla anterior |
| `docs/despliegue/` | Entra a Git; §7 del contexto con los ajustes de este spec |
| `README.md` | Estructura y «Despliegue con Docker» |
| `AGENTS.md` | §2: MySQL v0.13 |
| `CLAUDE.md`, `backend/CLAUDE.md`, `frontend/CLAUDE.md` | Notas de contexto |

## Plan de implementación

Antes de empezar: Docker Desktop encendido, y Apache de XAMPP apagado si ocupa el 80 o el 443. Las pruebas corren por paso, solo las afectadas. Este spec no cambia el código del frontend.

1. **SSL opcional y `trust proxy`.**
   - Confirmar con Chris y editar `entorno.js`, `mysql.js` y el comentario de `.env.example`; luego `app.js`.
   - Comprobación: con el `backend/.env` de siempre (con CA), `npm run dev` arranca, `GET /salud` da `mysql: ok` y `mongo: ok` contra Aiven y Atlas, y pasan `npx vitest run tests/autenticar.test.js tests/auth.login.test.js`.

2. **Imagen del backend.**
   - `backend/Dockerfile` y `backend/.dockerignore`.
   - Comprobación: `docker build -t sircova-backend backend` termina. `docker run --rm sircova-backend ls scripts/historico` no muestra `datos`, y `ls -a` en `/app` no muestra `.env` ni `certs`.

3. **Imagen del frontend.**
   - `frontend/Dockerfile`, `frontend/.dockerignore` y `frontend/Caddyfile`, con los rangos de Cloudflare consultados ese día.
   - Comprobación:
     - `docker build -t sircova-web frontend` termina;
     - en el JavaScript de `/srv` no aparece `VITE_ACCESO_RAPIDO` ni el nombre de ninguna cuenta de `.env.local`;
     - `caddy validate` pasa dentro de la imagen.

4. **Compose, variables y scripts de arranque.**
   - `docker-compose.yml` (con el límite de logs), `.env.produccion.example`, la excepción en `.gitignore`, `*.sh text eol=lf` en `.gitattributes`, `despliegue/mysql/01-usuario-app.sh` y `despliegue/mongo/01-usuario-app.js`.
   - Después de agregar la regla de `.gitattributes`: `git add --renormalize` sobre los `.sh` y `git ls-files --eol '*.sh'` muestra `i/lf w/lf` en todos.
   - Chris crea su `.env` local en la raíz desde el ejemplo y genera `certs/mongo-keyfile` con `openssl rand -base64 756`.
   - Comprobación:
     - `docker compose up -d --build` deja los cuatro servicios arriba y `mysql` y `mongo` sanos;
     - `rs.status()` muestra `rs0` con un primario;
     - `app_backend` existe en MySQL con los cinco permisos sobre `vacunacion_ddriss` y en Mongo con `readWrite`;
     - `backend` queda sano aunque las bases estén vacías (`/salud` solo hace `SELECT 1` y `ping`; los errores de tablas inexistentes salen en sus logs) y `git status` no muestra `.env` ni `certs/`.

5. **Copia de los datos de prueba (con autorización de Chris).**
   - `despliegue/copiar_datos_prueba.sh`. Chris lo corre o autoriza correrlo contra los contenedores locales.
   - Comprobación:
     - los conteos del final coinciden con los de Aiven y Atlas;
     - los triggers `trg_bitacora_sin_update`, `trg_bitacora_sin_delete` y `trg_historial_sin_update` existen;
     - `backend` pasa a sano y `https://localhost/api/v1/salud` da 200 con `mysql: ok` y `mongo: ok`.

6. **Prueba en el navegador (Playwright, contra `https://localhost`).**
   - En la imagen no hay acceso rápido: el login se hace con usuario y contraseña. Chris los escribe, o los pasa para esta prueba.
   - Comprobación: los puntos de «Criterios de aceptación» marcados como prueba local.

7. **Respaldo.**
   - `despliegue/respaldar.sh`.
   - Comprobación: corrido en local, con `RAIZ_RESPALDOS` apuntando a una carpeta temporal, deja el `.sql.gz` y el `.archive.gz` del día.

8. **Documentación.**
   - `despliegue/GUIA_SERVIDOR.md`, `README.md`, `AGENTS.md` §2, las tres notas de `CLAUDE.md` y la §7 del documento de contexto.
   - `node scripts/mapa-obsidian.mjs --revisar` dice que `mapa/` está al día.

## Criterios de aceptación

**Código y archivos:**

- [ ] Con `MYSQL_SSL_CA` vacía, el backend conecta a MySQL sin SSL. Con la ruta de la CA, conecta a Aiven como antes y pasan `autenticar.test.js` y `auth.login.test.js`.
- [ ] `app.js` tiene `app.set('trust proxy', 1)`.
- [ ] Ni la imagen del backend ni la del frontend contienen `.env*`, `certs/`, `tests/` ni `scripts/historico/datos/`.
- [ ] El JavaScript compilado de la imagen `web` no contiene `VITE_ACCESO_RAPIDO` ni credenciales.
- [ ] `git check-ignore .env.produccion.example` no lo ignora, y `.env` y `certs/` siguen ignorados.
- [ ] `.gitattributes` tiene `*.sh text eol=lf`, y `git ls-files --eol '*.sh'` muestra `i/lf w/lf` en todos los `.sh`.
- [ ] Los cuatro servicios del compose tienen `logging` con `max-size: "10m"` y `max-file: "3"` (`docker inspect` lo muestra en `HostConfig.LogConfig`).
- [ ] Ningún `package.json` ni `package-lock.json` cambia.

**Prueba local (Docker Desktop, datos copiados):**

- [ ] `docker compose up -d --build` deja `web`, `backend`, `mysql` y `mongo` arriba, con `backend`, `mysql` y `mongo` sanos.
- [ ] `https://localhost/api/v1/salud` responde 200 con `mysql: ok` y `mongo: ok`.
- [ ] El login funciona, y al recargar `/inicio` la sesión sigue abierta (cookie `sircova_refresh`).
- [ ] Recargar una ruta interna (por ejemplo `/configuracion`) carga la app, no un 404.
- [ ] Publicar un esquema de prueba en Administración funciona (transacción de Mongo en la réplica).
- [ ] Importar la población desde Excel (HU-14) muestra la vista previa.
- [ ] Un informe se descarga en Excel y en PDF, y el acumulado anual en PDF; se anota cuánto tardan.
- [ ] El mapa muestra los 30 municipios.
- [ ] La bitácora de una acción de la prueba guarda la IP del navegador (en local, la de la red de Docker hacia el anfitrión), no la del contenedor `web`.
- [ ] `docker compose exec backend node -e "console.log(new Date().toString())"` muestra la hora de Guatemala.
- [ ] `docker compose restart` deja todo sano sin pasos manuales, y `docker compose down` + `up -d` conserva los datos.
- [ ] MySQL responde en `127.0.0.1:3307` y Mongo en `127.0.0.1:27018` desde el anfitrión, y no en la IP de la red local.
- [ ] Compass se conecta a `127.0.0.1:27018` con `directConnection=true` en la URI.

**Scripts y documentación:**

- [ ] `copiar_datos_prueba.sh` pide escribir `copiar` antes de escribir, no escribe en Aiven ni en Atlas, y los conteos coinciden.
- [ ] `copiar_datos_prueba.sh` pide la contraseña de Aiven y la URI de Atlas sin mostrarlas (`read -s`), y no aparecen en el historial de la terminal.
- [ ] `respaldar.sh` deja los dos archivos del día y borra los de más de 7 días.
- [ ] `GUIA_SERVIDOR.md` cubre:
  - el Droplet y el primer despliegue;
  - el primer usuario (`docker compose exec -it backend node scripts/crear-usuario.js`);
  - la copia de datos;
  - la actualización, con el *snapshot* previo;
  - el respaldo, su copia semanal fuera del servidor y su restauración;
  - el túnel SSH para Compass (con `directConnection=true`) y Workbench.
- [ ] `README.md` ya no menciona `backend/docker-compose.yml` y tiene la sección «Despliegue con Docker», con la advertencia de que `docker compose down -v` solo se usa en local y la nota de `directConnection=true` para Compass.
- [ ] `AGENTS.md` §2 dice MySQL v0.13.
- [ ] `backend/CLAUDE.md` dice que en el servidor no se corren `01`, `02`, `03` ni `04`, ni `docker compose down -v`.
- [ ] `node scripts/mapa-obsidian.mjs --revisar` dice que `mapa/` está al día.
- [ ] La base, los permisos de la app, `transicion_estado` y las dependencias no cambian.

## Decisiones

- **Sí:** permisos de `app_backend` a nivel de base, con la nota de los triggers (decisión de Chris). **No:** permisos tabla por tabla, que obligan a tocar el script con cada tabla nueva y rompen el backend si se olvida.
- **Sí:** `app_backend` en scripts de arranque que leen el `.env` (decisión de Chris). **No:** un `.sql` con un marcador que se reemplaza a mano en el servidor.
- **Sí:** la réplica la inicia el *healthcheck* de `mongo`, y `backend` espera a que esté sano (revisión con otro agente, aceptada). **No:** `rs.initiate` en los scripts de arranque, que corren sobre un Mongo temporal en `localhost` y fallan. **No:** un paso manual después del primer arranque.
- **Sí:** el MySQL de los scripts de arranque es un `.sh`, porque un `.sql` no lee variables.
- **Sí:** `mysql` y `mongo` reciben variables una por una. **No:** `env_file: .env`, porque la imagen de MySQL crearía `app_backend` con todos los permisos.
- **Sí:** el keyfile se copia y se le ponen permisos dentro del contenedor. **No:** montarlo directo, porque en Windows no admite `chmod 400`.
- **Sí:** la prueba local usa una copia de Aiven y Atlas (decisión de Chris), y así ensaya el martes. **No:** sembrar con `01`/`03`/`02`/`04`.
- **Sí:** un script para la copia que pide confirmación (decisión de Chris). **No:** comandos sueltos en la guía, más fáciles de equivocar en el servidor.
- **Sí:** el backend sano solo con 200 en `/salud` (decisión de Chris). Así `docker compose ps` muestra cuándo se cae una base. `web` no espera a que el backend esté sano, para que el sitio cargue aunque falle una base.
- **Sí:** MySQL y Mongo solo en `127.0.0.1:3307` y `127.0.0.1:27018` (decisión de Chris). **No:** 3306 y 27017, que chocan con XAMPP en local. **No:** sin puertos, que deja sin Compass ni Workbench.
- **Sí:** Swagger público en preproducción (decisión de Chris). Cada endpoint exige token. Producción se decide en enero.
- **Sí:** `mysql:8.4` (§7 del contexto). Si falla en la prueba local, se pasa a `mysql:8.0`, que es una línea del compose, y se anota aquí.
- **Sí:** `TZ=America/Guatemala` en `backend`, para que Node maneje las fechas igual que en las máquinas del equipo. MySQL queda en UTC, como Aiven.
- **Sí:** `.dockerignore` del frontend con `.env*`. **No:** dejar que Vite lea `.env.local`, que metería las credenciales de acceso rápido en el JavaScript público.
- **Sí:** `.env.produccion.example` con los valores que no son secretos. **No:** dejarlo todo vacío, que obliga a adivinar `MYSQL_HOST=mysql` y el formato de `MONGO_URI`.
- **Sí:** `*.sh text eol=lf` en `.gitattributes` (revisión con otro agente, aceptada). Con `core.autocrlf=true`, un `.sh` con CRLF falla en el contenedor (`$'\r': command not found`) y `app_backend` nunca se crea.
- **Sí:** límite de logs de 10 MB × 3 archivos por servicio (revisión con otro agente, aceptada). **No:** dejar el valor por defecto de Docker, que no tiene límite.
- **Sí:** contraseñas del origen con `read -s` en `copiar_datos_prueba.sh` (revisión con otro agente, aceptada). **No:** variables de entorno o argumentos, que quedan en el historial del servidor.
- **Sí:** respaldos copiados fuera del servidor cada semana y *snapshot* antes de cada actualización grande (revisión con otro agente, aceptada). Un respaldo que solo existe en el Droplet se pierde con él.
- **Sí:** `respaldos/` en `.gitignore` (ajuste al implementar, decisión de Chris): `respaldar.sh` los deja en `/opt/sircova/respaldos/`, dentro del clon del repo público, y traen los datos del personal. **No:** guardarlos fuera del clon, que obliga a cambiar el script, la guía y el `cron`.
- **Sí:** origen `correccion` (decisión de Chris). No hay historia de usuario de despliegue.
- **No:** `reiniciar_datos.sh` (§7 del contexto): borraría todo y no debe existir en el servidor.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La 8.4 rechaza el login de `app_backend` sin SSL (`caching_sha2_password`) | Se prueba en el paso 4; si falla, `mysql:8.0` |
| La carga del volcado falla por `DEFINER` o por GTID | `sed` quita los `DEFINER=` y el volcado lleva `--set-gtid-purged=OFF` |
| Git Bash convierte las rutas de `docker exec` (`/docker-entrypoint…` → `C:/Program Files/Git/…`) | El script fija `MSYS_NO_PATHCONV=1` |
| `copiar_datos_prueba.sh` se corre sobre producción en enero y borra los datos reales | Muestra el destino y pide escribir `copiar`; `GUIA_SERVIDOR.md` dice que en producción no se usa |
| `docker compose down -v` en el servidor borra las bases | Advertencia en el README, la guía y `backend/CLAUDE.md` |
| Un `.env`, el certificado de origen o el keyfile se suben al repositorio público | `.gitignore` ya cubre `.env` y `certs/`; el paso 4 lo revisa con `git status` |
| Los rangos de Cloudflare cambian | Comentario con la fecha de consulta en el `Caddyfile`; se revisan antes de enero |
| El informe más pesado tarda más de 100 s (Cloudflare corta con 524) | Se mide en la prueba local y otra vez el martes |
| Con 2 GB de memoria no alcanza | Cachés limitadas; `docker stats` en la prueba local; si no alcanza, 4 GB |
| XAMPP ocupa el 80 o el 443 en local | Apagar Apache antes del paso 4 |
| Un `.sh` llega con CRLF y el contenedor no lo ejecuta | `*.sh text eol=lf` en `.gitattributes` y la comprobación con `git ls-files --eol` del paso 4 |
| Los logs de Docker llenan el disco del Droplet | `logging` con `max-size` y `max-file` en los cuatro servicios |
| Se pierde el Droplet junto con sus respaldos | Copia semanal fuera del servidor y *snapshot* antes de cada actualización grande |
| Compass no se conecta a la réplica por el túnel (busca `mongo:27017`) | `directConnection=true` en la URI, anotado en la guía y el README |

## Lo que **no** entra en este spec

- Crear el Droplet, configurar Cloudflare, desplegar en `pre.sircova.net.gt` y sus pruebas de humo (tareas del 7 y el 8 de diciembre).
- La base limpia de producción y los esquemas reales de enero.
- Cómo se corren en producción las migraciones futuras de `backend/db/`.
- Bloquear Swagger en producción.
- CI con GitHub Actions.
- Más de una copia del backend.
- Cambios al modelo de datos, a los permisos de la app, a `transicion_estado` o a las dependencias.

Cada uno, si se hace, va en su propia tarea o spec.
