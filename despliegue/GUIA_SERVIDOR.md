# Guía del servidor de SIRCOVA

Cómo se prepara el Droplet de DigitalOcean, se despliega SIRCOVA con Docker Compose y se mantiene (actualizaciones y respaldos). El porqué de cada decisión está en `docs/despliegue/` y en el SPEC 83 (`specs/plataforma/83-despliegue-docker.md`).

En los comandos, `deploy` es el usuario no root del servidor e `IP_DEL_DROPLET`, su IP pública: cámbienlos por los reales.

**Reglas que no se rompen en el servidor:**

- Nunca `docker compose down -v`: borra los volúmenes, es decir, las bases. `docker compose down` (sin `-v`) sí se puede.
- Nunca correr `01`, `02`, `03` ni `04` de `backend/db/`: borran la base o siembran datos ficticios.
- Los secretos (`.env`, `certs/`) viven solo en `/opt/sircova` del servidor, con permiso 600, y nunca se suben al repositorio, que es público.
- Una sola copia del servicio `backend` (las tareas de cierre y de alertas corren dentro del proceso).

## 1. Droplet

En el panel de DigitalOcean, **Create → Droplets**:

- Ubuntu 24.04 LTS, Basic Regular, **2 GB**, región NYC o SFO, nombre `sircova`.
- Autenticación **solo con llave SSH** (subir la llave pública de quien administra).
- Marcar **Backups** semanales.

**Networking → Firewalls**, un firewall para el Droplet con estas reglas de entrada: **22** (SSH), **80** y **443** (idealmente, estos dos solo desde los rangos de `cloudflare.com/ips`). No basta con `ufw`: Docker se salta sus reglas al publicar puertos.

## 2. Endurecer el servidor

Entrar como root (`ssh root@IP_DEL_DROPLET`) y crear el usuario de trabajo:

```bash
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

**Antes de cerrar la sesión de root**, probar desde otra terminal que `ssh deploy@IP_DEL_DROPLET` entra y que `sudo -v` funciona. Después, en `/etc/ssh/sshd_config`:

```
PermitRootLogin no
PasswordAuthentication no
```

y `sudo systemctl restart ssh`.

Swap de 2 GB, parches automáticos y zona horaria:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

sudo apt update && sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

sudo timedatectl set-timezone America/Guatemala
```

## 3. Docker

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker deploy
```

Salir y volver a entrar para que el grupo `docker` aplique, y comprobar con `docker compose version`.

## 4. Proyecto en `/opt/sircova`

```bash
sudo mkdir -p /opt/sircova && sudo chown deploy:deploy /opt/sircova
git clone https://github.com/chrisram21/sircova.git /opt/sircova
cd /opt/sircova
```

**Variables.** Copiar el ejemplo y llenarlo:

```bash
cp .env.produccion.example .env
chmod 600 .env
```

- `DOMINIO=pre.sircova.net.gt` y `CADDY_TLS=/certs/origen.pem /certs/origen-key.pem`.
- `CORS_ORIGEN=https://pre.sircova.net.gt`.
- `MYSQL_ROOT_PASSWORD`, `MONGO_ROOT_PASSWORD`, `MYSQL_PASSWORD`, `JWT_SECRET` y la contraseña dentro de `MONGO_URI`: cada una con su propio `openssl rand -hex 32`.
- `CUI_HMAC_CLAVE`: la misma del equipo (la de `backend/.env`) si se copian los datos de prueba; con otra, los CUI guardados ya no coinciden.

**Certificados.** El certificado de origen de Cloudflare (SSL/TLS → Origin Server) va en `certs/origen/`, con estos nombres exactos, y el keyfile de Mongo en `certs/`:

```bash
mkdir -p certs/origen
nano certs/origen/origen.pem          # pegar el certificado
nano certs/origen/origen-key.pem      # pegar la llave privada (Cloudflare la muestra una sola vez)
openssl rand -base64 756 > certs/mongo-keyfile
chmod 600 certs/origen/*.pem certs/mongo-keyfile
```

## 5. Primer arranque

```bash
cd /opt/sircova
docker compose up -d --build
docker compose ps
```

Al primer arranque, con los volúmenes vacíos, MySQL y Mongo corren los scripts de `despliegue/mysql/` y `despliegue/mongo/`, que crean `app_backend` con los datos del `.env`. El *healthcheck* de `mongo` inicia la réplica `rs0`, y `backend` arranca cuando las dos bases están sanas. En uno o dos minutos, `docker compose ps` muestra `mysql`, `mongo` y `backend` como `healthy`.

Comprobar: `https://pre.sircova.net.gt/api/v1/salud` responde `{"estado":"ok","mysql":"ok","mongo":"ok"}`.

Si se cambia una contraseña de `app_backend` en el `.env` después del primer arranque, los scripts ya no vuelven a correr: hay que cambiarla también a mano en la base.

## 6. Datos

### Preproducción: copia de las bases de prueba

Copia Aiven y Atlas a los contenedores. Avisar al equipo que no escriba en Aiven ni en Atlas mientras se copia. Subir antes el certificado de Aiven desde una PC del equipo:

```bash
scp backend/certs/ca.pem deploy@IP_DEL_DROPLET:/opt/sircova/certs/aiven-ca.pem
```

En el servidor:

```bash
cd /opt/sircova
ORIGEN_MYSQL_HOST=<host de Aiven> ORIGEN_MYSQL_PUERTO=<puerto> ORIGEN_MYSQL_USUARIO=<usuario> \
  ORIGEN_MYSQL_CA=certs/aiven-ca.pem bash despliegue/copiar_datos_prueba.sh
```

El script muestra el origen y el destino, pide escribir `copiar` y después la contraseña de Aiven y la URI de Atlas, sin mostrarlas. Al final imprime los conteos de `usuario`, `reporte_produccion`, `bitacora` y `esquemas_captura`, que deben coincidir con los de Aiven y Atlas. Después:

- borrar el certificado: `rm certs/aiven-ca.pem`;
- **cambiar la contraseña de prueba de las cuentas que se usarán en la demostración** (la del `03`, que está en el repositorio público), porque el sitio es público.

### Base limpia: primer usuario

En una base sin datos (producción en enero), el primer Administrador se crea dentro del contenedor, con un script interactivo:

```bash
docker compose exec -it backend node scripts/crear-usuario.js
```

## 7. Actualizar

Antes de cada actualización grande (cambios en la base, en el compose o en varias pantallas), tomar un **snapshot** del Droplet desde el panel (Droplet → Snapshots) y esperar a que termine. Después:

```bash
cd /opt/sircova && git pull && docker compose up -d --build && docker compose ps
```

Solo se reconstruyen las imágenes que cambiaron; los datos quedan en los volúmenes.

## 8. Respaldos

### Diario, en el servidor

`despliegue/respaldar.sh` deja `/opt/sircova/respaldos/AAAA-MM-DD/` con `vacunacion_ddriss.sql.gz` (MySQL) y `vacunacion_config.archive.gz` (Mongo), y borra las carpetas de más de 7 días. Se programa con `crontab -e`:

```
30 2 * * * bash /opt/sircova/despliegue/respaldar.sh >> /opt/sircova/respaldos/respaldo.log 2>&1
```

Probarlo una vez a mano (`bash despliegue/respaldar.sh`) y revisar que deje los dos archivos.

### Semanal, fuera del servidor

Un respaldo que solo existe en el Droplet se pierde con él. Una vez por semana, desde una PC del equipo:

```bash
scp -r deploy@IP_DEL_DROPLET:/opt/sircova/respaldos/ ./respaldos-sircova/
```

Guardarlo en una carpeta privada (no en el repositorio: tiene los datos del personal).

### Restaurar

Con los contenedores arriba, desde `/opt/sircova` (cambiar la fecha). Reemplaza los datos actuales:

```bash
gunzip -c respaldos/AAAA-MM-DD/vacunacion_ddriss.sql.gz \
  | docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'

docker compose exec -T mongo sh -c 'mongorestore -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin --archive --gzip --drop' < respaldos/AAAA-MM-DD/vacunacion_config.archive.gz

docker compose restart backend
```

## 9. Compass y Workbench por túnel SSH

Las bases solo escuchan en `127.0.0.1` del servidor (MySQL en 3307 y Mongo en 27018). Desde una PC del equipo, abrir el túnel y dejar la terminal abierta:

```bash
ssh -N -L 3307:127.0.0.1:3307 -L 27018:127.0.0.1:27018 deploy@IP_DEL_DROPLET
```

- **Compass:** `mongodb://admin:<MONGO_ROOT_PASSWORD>@127.0.0.1:27018/?authSource=admin&directConnection=true`. Sin `directConnection=true`, Compass intenta conectarse a `mongo:27017` (el nombre del nodo dentro de Docker) y falla.
- **Workbench:** host `127.0.0.1`, puerto `3307`, usuario `root` (o `app_backend`) con su contraseña del `.env`.

Con el usuario root se puede borrar o cambiar cualquier dato: usarlo solo para consultar, y las escrituras, desde la aplicación.
