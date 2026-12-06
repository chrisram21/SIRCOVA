#!/bin/bash
# Copia los datos de prueba de Aiven (MySQL) y Atlas (MongoDB) a los contenedores del docker-compose.yml de la carpeta
# actual. Reemplaza los datos del destino; al origen solo lo lee. Nunca se corre contra la base de producción.
#
# Uso, desde la carpeta del docker-compose.yml y con los contenedores arriba:
#   ORIGEN_MYSQL_HOST=… ORIGEN_MYSQL_PUERTO=… ORIGEN_MYSQL_USUARIO=… ORIGEN_MYSQL_CA=/ruta/ca.pem \
#     bash despliegue/copiar_datos_prueba.sh
# La contraseña de Aiven y la URI de Atlas se piden al correrlo, para que no queden en el historial de la terminal.
set -euo pipefail
# Git Bash en Windows: que no convierta las rutas de dentro de los contenedores.
export MSYS_NO_PATHCONV=1

: "${ORIGEN_MYSQL_HOST:?Falta ORIGEN_MYSQL_HOST}"
: "${ORIGEN_MYSQL_PUERTO:?Falta ORIGEN_MYSQL_PUERTO}"
: "${ORIGEN_MYSQL_USUARIO:?Falta ORIGEN_MYSQL_USUARIO}"
: "${ORIGEN_MYSQL_CA:?Falta ORIGEN_MYSQL_CA}"
[ -f "$ORIGEN_MYSQL_CA" ] || { echo "No existe el certificado $ORIGEN_MYSQL_CA" >&2; exit 1; }
[ -f docker-compose.yml ] && [ -f .env ] || { echo "Correrlo desde la carpeta del docker-compose.yml y su .env" >&2; exit 1; }

leer_env() { grep -E "^$1=" .env | cut -d= -f2- | tr -d '\r'; }
BASE_MYSQL=$(leer_env MYSQL_DATABASE)
BASE_MONGO=$(leer_env MONGO_DB)

trap 'unset CONTRASENA_ORIGEN URI_ORIGEN' EXIT

echo "Origen:  MySQL $ORIGEN_MYSQL_HOST:$ORIGEN_MYSQL_PUERTO y MongoDB Atlas (solo se leen)"
echo "Destino: contenedores mysql ($BASE_MYSQL) y mongo ($BASE_MONGO) de $(pwd)"
echo "Se reemplazan los datos del destino."
read -r -p "Escribe copiar para seguir: " respuesta
[ "$respuesta" = "copiar" ] || { echo "Cancelado."; exit 1; }

read -r -s -p "Contraseña de MySQL de origen: " CONTRASENA_ORIGEN; echo
read -r -s -p "URI de MongoDB de origen: " URI_ORIGEN; echo

echo "Copiando MySQL…"
# Sin DEFINER (el usuario de Aiven no existe aquí), y sin el ; que los triggers guardan al final de su cuerpo: mysqldump
# lo deja dentro del comentario /*!50003 … */ y MySQL lo rechaza.
# La CA va en una variable y no montada: así funciona igual desde Git Bash en Windows.
MYSQL_PWD="$CONTRASENA_ORIGEN" CA_ORIGEN="$(cat "$ORIGEN_MYSQL_CA")" docker run --rm -e MYSQL_PWD -e CA_ORIGEN mysql:8.4 \
  sh -c 'printf "%s\n" "$CA_ORIGEN" > /tmp/ca.pem && mysqldump -h "$0" -P "$1" -u "$2" \
    --ssl-ca=/tmp/ca.pem --ssl-mode=VERIFY_CA \
    --single-transaction --set-gtid-purged=OFF --no-tablespaces --routines --triggers --databases "$3"' \
    "$ORIGEN_MYSQL_HOST" "$ORIGEN_MYSQL_PUERTO" "$ORIGEN_MYSQL_USUARIO" "$BASE_MYSQL" \
  | sed -E 's#/\*!50017 DEFINER=`[^`]+`@`[^`]+`\*/##g; s/DEFINER=`[^`]+`@`[^`]+`//g' \
  | sed -E '/^\/\*!50003 CREATE\*\/ .* TRIGGER /s#; \*/;;$# */;;#' \
  | docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'

echo "Copiando MongoDB…"
URI_ORIGEN="$URI_ORIGEN" docker run --rm -e URI_ORIGEN mongo:7 \
  sh -c 'mongodump --quiet --uri "$URI_ORIGEN" --db "$0" --archive --gzip' "$BASE_MONGO" \
  | docker compose exec -T mongo sh -c 'mongorestore --quiet -u "$MONGO_INITDB_ROOT_USERNAME" \
      -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --archive --gzip --drop'

unset CONTRASENA_ORIGEN URI_ORIGEN

echo "Conteos en el destino:"
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -t "$0" -e "
  SELECT (SELECT COUNT(*) FROM usuario) AS usuario, (SELECT COUNT(*) FROM reporte_produccion) AS reporte_produccion,
         (SELECT COUNT(*) FROM bitacora) AS bitacora"' "$BASE_MYSQL"
docker compose exec -T mongo sh -c 'mongosh --quiet -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin --eval "print(\"esquemas_captura: \" + db.getSiblingDB(\"$0\").esquemas_captura.countDocuments())"' "$BASE_MONGO"
