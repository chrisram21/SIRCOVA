# Plan de despliegue de SIRCOVA: Docker, DigitalOcean y Cloudflare

Versión 2 · 5 de diciembre de 2026 · Propuesta: no se ha cambiado nada en el repositorio.

Base revisada: rama `main` de `github.com/chrisram21/sircova`, commit `d324a2e` (5/12/2026, "Arreglos importar produccion historica"). La v1 (19/11) se basaba en `0faee32`.

**Decisiones ya tomadas:** opción A (un Droplet con Docker Compose), Caddy, Cloudflare gratuito, dominio `sircova.net.gt`.
**Fechas:** preproducción lista para mostrarla a la DDRISS el **viernes 11/12**; producción real en **enero de 2027**.

---

## 1. Qué cambió en el repo desde el 19/11 y qué afecta al plan

Entraron 12 PR (#86 a #97): HU-14 (importar población desde Excel), importación de la producción histórica (SPEC 81), plantilla de los PDF y Excel, departamentos del INE y correcciones varias.

| Cambio | ¿Afecta al despliegue? |
|---|---|
| Modelo MySQL **v0.13** (26/11). El `01` ya incluye departamentos, grupos de población, producción histórica y catálogo histórico | Sí: simplifica la instalación limpia (sección 6) |
| Scripts nuevos `14` a `19` en `backend/db/` | Solo para bases creadas antes; en una base nueva **no** hacen falta, salvo revisar el `19` (pregunta 4) |
| `backend/scripts/historico/`: importa los meses anteriores al sistema. Sus datos reales van en `datos/`, **fuera de git** | Sí: en producción hay que copiar esos archivos al servidor a mano (sección 6) |
| HU-14 sube el Excel de población como archivo de hasta **2 MB** | No: Caddy y Cloudflare (límite 100 MB) lo aceptan |
| Fuentes Lato y logo de la DDRISS dentro de `src/modulos/informes/` | No: el Dockerfile copia `src/` completo |
| Variables de entorno | Sin cambios: las mismas 15 |
| Dockerfiles, compose, `trust proxy`, SSL opcional de MySQL | **Siguen pendientes**: ninguno de los ajustes de la v1 se ha hecho todavía |

**Hallazgo nuevo e importante (ya existía el 19/11 y no lo vi en la v1):** el backend usa **transacciones de MongoDB** (`configuracion/mongoBitacora.js`, al publicar esquemas, reglas e indicadores, y en el script `19`). Las transacciones solo funcionan si MongoDB es un **conjunto de réplicas** (*replica set*). Atlas lo es; un contenedor `mongo:7` normal **no**, y esas pantallas fallarían. Solución: arrancar el contenedor como réplica de un solo nodo (sección 5.4). Es poco trabajo, pero sin eso Administración no publica esquemas.

---

## 2. Arquitectura

```
Usuario ──HTTPS──▶ Cloudflare (DNS + proxy + protección, gratis)
                         │ HTTPS con certificado de origen
                         ▼
               Droplet 2 GB · Ubuntu 24.04 · Docker Compose
               [Caddy :443] ── /api/* ──▶ [backend :3000] ──▶ [mysql]
                    │                                    └──▶ [mongo, réplica rs0]
                    └── /* frontend compilado (archivos estáticos)
```

- Un solo origen: el frontend en `/` y la API en `/api/v1`. Sin CORS entre dominios y la cookie `secure` + `SameSite=strict` funciona sin cambios.
- **Preproducción:** `pre.sircova.net.gt`. **Producción (enero):** `sircova.net.gt` y `www.sircova.net.gt`.
- Solo Caddy publica puertos. Las bases no son accesibles desde internet; se administran por túnel SSH.

**Costo mensual:** Droplet 2 GB USD 12 + respaldos semanales USD 2.40 = **USD 14.40**. Cloudflare Free y el certificado de origen no cuestan nada. El dominio ya está pagado. Si las pruebas de carga lo piden, se pasa a 4 GB (USD 24 + 4.80).

---

## 3. Cloudflare con Caddy

### 3.1 Pasos en Cloudflare

1. Crear la cuenta en Cloudflare, **Add a domain** → `sircova.net.gt` → plan **Free**.
2. Cloudflare muestra **dos nameservers**. En el panel donde compraron el dominio `.net.gt`, reemplazar los nameservers por esos dos. **Hacerlo hoy:** el cambio de un `.gt` puede tardar de unas horas a 1–2 días.
3. Cuando exista el Droplet, crear en **DNS** los registros `A`:
   - `pre` → IP del Droplet, **Proxied** (nube naranja).
   - `@` y `www` → misma IP, Proxied. Pueden crearse desde ya; en enero solo se agrega el sitio en Caddy.
4. **SSL/TLS → Overview:** modo **Full (strict)**. Nunca "Flexible": haría que Cloudflare hable con el servidor sin cifrar y crearía bucles de redirección.
5. **SSL/TLS → Origin Server → Create Certificate:** RSA, nombres `sircova.net.gt` y `*.sircova.net.gt`, validez 15 años. Guardar el certificado y la llave privada en dos archivos (`origen.pem` y `origen-key.pem`). **La llave solo se muestra una vez y nunca va al repo.**
6. **SSL/TLS → Edge Certificates:** activar **Always Use HTTPS** y TLS mínimo 1.2.
7. **Caching → Cache Rules:** una regla "URI Path empieza con `/api/`" → **Bypass cache**, para que ninguna respuesta de la API (datos, Excel, PDF) quede guardada en Cloudflare.
8. **Speed → Optimization:** dejar **Rocket Loader apagado** (reescribe los scripts y puede romper la aplicación React).

### 3.2 Por qué certificado de origen y no Let's Encrypt

Con la nube naranja, Caddy no siempre logra validar el certificado de Let's Encrypt a través de Cloudflare. El certificado de origen de Cloudflare dura 15 años, no depende de renovaciones y Caddy lo lee de dos archivos. Solo es válido para Cloudflare, así que si algún día se apaga el proxy (nube gris) habría que volver a Let's Encrypt.

### 3.3 Tres detalles que cambian con Cloudflare

| Detalle | Qué hacer |
|---|---|
| **IP real en la bitácora.** El servidor ve la IP de Cloudflare, no la del usuario | En Caddy: confiar en los rangos de Cloudflare y leer `CF-Connecting-IP`; en Express: `app.set('trust proxy', 1)` (sección 5.3). Verificarlo en la prueba de humo |
| **Tiempo máximo de 100 segundos** por petición en el plan gratuito | Si un informe (por ejemplo, el acumulado anual en PDF) tarda más, Cloudflare corta con error 524. Medirlo en la prueba de humo |
| **Firewall** | Opcional pero recomendado: en el firewall de DigitalOcean, permitir 80 y 443 **solo** desde los rangos de `cloudflare.com/ips`, para que nadie entre directo por la IP |

---

## 4. Calendario hasta el 11/12

| Día | Trabajo | Quién |
|---|---|---|
| **Sáb 5** | Cambiar nameservers a Cloudflare. Crear la cuenta de DigitalOcean y la alerta de gasto. Pedir a Claude Code el spec de plataforma (sección 8) | Chris |
| **Dom 6** | Revisar e integrar el spec. Probar todo con Docker Desktop en local: login, recarga, Excel, PDF, mapa, **publicar un esquema** (prueba la réplica de Mongo) | Equipo |
| **Lun 7** | Crear el Droplet, endurecerlo (sección 5.1), Docker, firewall. Certificado de origen y registros DNS | Chris |
| **Mar 8** | Primer despliegue en `pre.sircova.net.gt`. Copiar los datos de Aiven y Atlas (sección 6.1). Pruebas de humo (sección 7) | Chris + 1 |
| **Mié 9** | Respaldos automáticos y una restauración de prueba. Prueba de carga ligera | Equipo |
| **Jue 10** | Margen para errores. Ensayo completo de la demostración con cada rol | Equipo |
| **Vie 11** | **Demostración a la DDRISS** | Equipo |

Regla para la semana: después del martes, cualquier cambio de código se prueba primero en local y se despliega con un solo comando (sección 5.6). El jueves por la noche se congela el código hasta después de la demostración.

---

## 5. Pasos técnicos

### 5.1 Servidor (lunes)

Sigue `despliegue/guia_despliegue_bd_droplet.md` (pasos 1 a 3), con estos cambios:

1. Droplet: Ubuntu 24.04, Basic Regular **2 GB**, región NYC o SFO, nombre `sircova`, autenticación **solo llave SSH**, **Backups semanales** marcados.
2. Firewall de DigitalOcean, entrantes: **22**, **80** y **443** (estos dos, idealmente solo desde los rangos de Cloudflare). No se usa solo `ufw`, porque Docker se salta sus reglas.
3. Usuario no root con `sudo` y `docker`. En `/etc/ssh/sshd_config`: `PermitRootLogin no` y `PasswordAuthentication no`. Probar el ingreso con el usuario nuevo **antes** de cerrar la sesión de root.
4. Swap de 2 GB, `unattended-upgrades` para parches automáticos, zona horaria `America/Guatemala` (`timedatectl set-timezone`).
5. Docker: `curl -fsSL https://get.docker.com | sh`.

### 5.2 Archivos que van en el repo (los prepara Claude Code)

- `backend/Dockerfile` y `backend/.dockerignore` (imagen `node:24-bookworm-slim`, `npm ci --omit=dev`, usuario `node`, *healthcheck* contra `/api/v1/salud`, arranque `node src/server.js`).
- `frontend/Dockerfile` (compila con `VITE_API_URL=/api/v1` y copia `dist/` a una imagen `caddy:2`) y `frontend/Caddyfile`.
- `docker-compose.yml` en la raíz con `web`, `backend`, `mysql` (8.4, `innodb-buffer-pool-size=256M`) y `mongo` (7, réplica `rs0`, caché 0.25 GB).
- `.env.produccion.example` en la raíz, sin valores.

El detalle de cada archivo está en la versión 1 de este plan (repetido en el prompt de la sección 8); solo cambian el Caddyfile y Mongo.

### 5.3 Caddyfile con Cloudflare

```
{
    servers {
        trusted_proxies static <rangos IPv4 e IPv6 de cloudflare.com/ips>
        client_ip_headers CF-Connecting-IP
    }
}

{$DOMINIO} {
    tls {$CADDY_TLS}
    encode gzip
    handle /api/* {
        reverse_proxy backend:3000 {
            header_up X-Forwarded-For {client_ip}
        }
    }
    handle {
        root * /srv
        try_files {path} /index.html
        file_server
    }
}
```

- En local: `DOMINIO=localhost` y `CADDY_TLS=internal`.
- En el servidor: `DOMINIO=pre.sircova.net.gt` y `CADDY_TLS=/certs/origen.pem /certs/origen-key.pem`, con `/opt/sircova/certs/` montada en el contenedor como solo lectura (permiso 600, fuera del repo).
- En enero, `DOMINIO="sircova.net.gt, www.sircova.net.gt"`.

### 5.4 MongoDB como réplica de un nodo

```yaml
mongo:
  image: mongo:7
  command: ["--replSet", "rs0", "--keyFile", "/etc/mongo/keyfile", "--bind_ip_all", "--wiredTigerCacheSizeGB", "0.25"]
  volumes: [mongo_data:/data/db, ./certs/mongo-keyfile:/etc/mongo/keyfile:ro]
```

- El *keyfile* se genera una vez en el servidor: `openssl rand -base64 756 > certs/mongo-keyfile`, luego `chmod 400` y `sudo chown 999:999` (el usuario de Mongo en la imagen). Es obligatorio cuando hay réplica y contraseña.
- La primera vez se inicia la réplica: `docker compose exec mongo mongosh -u ADMIN -p --authenticationDatabase admin --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"mongo:27017"}]})'`.
- `MONGO_URI=mongodb://app_backend:CLAVE@mongo:27017/vacunacion_config?authSource=admin&replicaSet=rs0`.
- Desde Compass por túnel SSH se agrega `&directConnection=true`.

### 5.5 Variables de producción (`/opt/sircova/.env`, permiso 600)

`MYSQL_HOST=mysql`, `MYSQL_PORT=3306`, `MYSQL_USER=app_backend`, `MYSQL_SSL_CA=` vacía, `MONGO_URI` (arriba), `CORS_ORIGEN=https://pre.sircova.net.gt`, un `JWT_SECRET` nuevo (`openssl rand -hex 32`) y contraseñas nuevas para root y `app_backend`. `CUI_HMAC_CLAVE` debe ser **la misma** que la de pruebas si se copian esos datos; si no, los CUI guardados dejan de coincidir.

### 5.6 Desplegar y actualizar

```bash
cd /opt/sircova && git pull && docker compose up -d --build && docker compose ps
```

Antes de cada actualización importante: *snapshot* del Droplet desde el panel. CI con GitHub Actions queda para enero, si sobra tiempo.

---

## 6. Datos

### 6.1 Preproducción (11/12): copia de la base de pruebas

Recomiendo mostrar a la DDRISS los mismos datos ficticios con los que se probó todo, avisando que son de prueba.

1. Congelar escrituras en Aiven y Atlas mientras se copia (avisar al equipo).
2. MySQL: `mysqldump --single-transaction --set-gtid-purged=OFF --routines --triggers --databases vacunacion_ddriss` con `--ssl-ca` desde Aiven. Quitar los `DEFINER=` de los triggers (de los scripts 06 y 09) antes de cargarlo, o la carga falla.
3. Mongo: `mongodump --uri "<URI de Atlas>" --db vacunacion_config --archive --gzip` y `mongorestore --archive --gzip --drop` en el contenedor, ya iniciada la réplica.
4. Crear el usuario `app_backend` (MySQL: `SELECT, INSERT, UPDATE, DELETE, EXECUTE`; Mongo: `readWrite` en `vacunacion_config`), con `despliegue/servidor/usuarios.sql` como base.
5. Cambiar la contraseña de prueba (`Prueba#2026`) de las cuentas que se usarán en la demostración, porque el sitio ya es público.

### 6.2 Producción (enero): instalación limpia

- MySQL: `01` (v0.13), luego `05`, `06` y `09`. Los demás scripts solo sirven para bases viejas.
- Mongo: `02`.
- **No** van `03`, `04`, `11` ni `13` (datos ficticios).
- Población real con HU-14 (pantalla Población), catálogos y usuarios reales desde Administración.
- Producción histórica: copiar `historico-AAAA.json` al servidor por `scp` (nunca por git) y correr el importador dentro del contenedor, primero sin `--escribir` y luego con él, según `backend/scripts/historico/README.md`.
- Nunca correr `01`, `02` ni `reiniciar_datos.sh` sobre producción: borran todo.

---

## 7. Pruebas de humo (después de cada despliegue)

| Prueba | Resultado esperado |
|---|---|
| `https://pre.sircova.net.gt/api/v1/salud` | 200, `mysql: ok`, `mongo: ok` |
| Abrir el sitio | Candado válido; carga el login |
| Iniciar sesión con los 5 roles | Cada uno ve su menú |
| Recargar con la sesión abierta | Sigue dentro (cookie bien) |
| Crear, enviar y aprobar un reporte | Cambia de estado; la bitácora muestra la **IP real**, no una de Cloudflare |
| Publicar un esquema o una regla en Administración | Se publica (confirma la réplica de Mongo) |
| Importar población desde Excel (HU-14) | Muestra la vista previa y guarda |
| Exportar informes Excel y PDF, incluido el acumulado anual | Se descargan en menos de 100 s |
| Abrir el mapa | Se ven los 30 municipios |
| `curl -vk https://IP_DEL_DROPLET` desde fuera | Rechazado si el firewall limita a Cloudflare |
| `nc -vz IP 3306` y `nc -vz IP 27017` | Rechazado |
| Reiniciar el Droplet | Todo vuelve solo |

---

## 8. Tareas para Claude Code (spec de plataforma)

Un solo spec en `specs/plataforma/`, con este alcance:

1. `mysql.js`: si `MYSQL_SSL_CA` está vacía, conectar sin SSL. Ajustar `entorno.js` para que la deje vacía y actualizar `.env.example`.
2. `app.js`: `app.set('trust proxy', 1)`.
3. Dockerfiles, `.dockerignore`, `Caddyfile` y `docker-compose.yml` de las secciones 5.2 a 5.4, con Mongo en réplica `rs0`.
4. `.env.produccion.example` sin valores.
5. README: sección de estructura (quitar `backend/docker-compose.yml`, que no existe) y comandos de despliegue.
6. `backend/CLAUDE.md`: nota de que producción no admite `01`, `02` ni `reiniciar_datos.sh`.
7. Verificación: `docker compose up -d --build` en local con `DOMINIO=localhost`, y las pruebas de humo de la sección 7 que apliquen.

Nada de esto cambia el modelo de datos ni agrega dependencias de npm.

---

## 9. Riesgos y preguntas abiertas

**Preguntas**

1. ¿Confirman el subdominio `pre.sircova.net.gt` para preproducción y `sircova.net.gt` para producción?
2. En enero, ¿producción va en el **mismo** Droplet (se borran los datos de prueba y se instala limpio) o en uno nuevo, dejando preproducción para capacitación? Lo primero cuesta USD 14.40 al mes; lo segundo, el doble.
3. ¿Swagger (`/api/docs`) queda público? Para la DDRISS no hace falta; se puede bloquear en Caddy.
4. El `19` (esquema SPR v2 nacional) dice que en producción el esquema se crea desde Administración, pero también que Administración no reemplaza un esquema nacional vigente. Confirmar con Claude Code qué se hace en una base limpia de enero.

**Riesgos**

| Riesgo | Cómo se reduce |
|---|---|
| Los nameservers de `.gt` tardan en cambiar | Cambiarlos hoy; mientras, probar con la IP o con `sslip.io` |
| Mongo sin réplica: fallan las publicaciones de configuración | Sección 5.4 y su prueba de humo |
| Se sube un `.env`, el certificado de origen o el *keyfile* al repo público | Todo vive en `/opt/sircova` del servidor, fuera del repo; si se filtra, revocar el certificado en Cloudflare y cambiar las claves |
| Memoria con 2 GB | Swap + cachés limitadas; pasar a 4 GB si la carga lo pide |
| Informe que tarda más de 100 s | Medirlo el martes; si pasa, generar ese informe con menos alcance o ajustarlo con Claude Code |
| Perder datos | Respaldo diario (`respaldar.sh`) + semanal de DigitalOcean + copia fuera del servidor + restauración probada |
| Cambios de última hora rompen la demostración | Congelar el código el jueves 10 por la noche |
