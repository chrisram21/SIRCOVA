#!/bin/bash
# Respaldo diario de las dos bases, para el cron del servidor (ver GUIA_SERVIDOR.md). Deja
# RAIZ_RESPALDOS/AAAA-MM-DD/ con vacunacion_ddriss.sql.gz y vacunacion_config.archive.gz, y borra las carpetas de
# más de 7 días. Solo lee las bases.
set -euo pipefail
# Git Bash en Windows: que no convierta las rutas de dentro de los contenedores.
export MSYS_NO_PATHCONV=1

RAIZ_RESPALDOS="${RAIZ_RESPALDOS:-/opt/sircova/respaldos}"
# La carpeta del docker-compose.yml, para que funcione igual desde el cron.
cd "$(dirname "$0")/.."

leer_env() { grep -E "^$1=" .env | cut -d= -f2- | tr -d '\r'; }
BASE_MYSQL=$(leer_env MYSQL_DATABASE)
BASE_MONGO=$(leer_env MONGO_DB)

hoy=$(date +%F)
destino="$RAIZ_RESPALDOS/$hoy"
mkdir -p "$destino"

# Primero a un .parcial: un respaldo cortado no queda con el nombre de uno bueno.
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot \
    --single-transaction --routines --triggers --databases "$0"' "$BASE_MYSQL" \
  | gzip > "$destino/$BASE_MYSQL.sql.gz.parcial"
mv "$destino/$BASE_MYSQL.sql.gz.parcial" "$destino/$BASE_MYSQL.sql.gz"

docker compose exec -T mongo sh -c 'mongodump --quiet -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
    --authenticationDatabase admin --db "$0" --archive --gzip' "$BASE_MONGO" \
  > "$destino/$BASE_MONGO.archive.gz.parcial"
mv "$destino/$BASE_MONGO.archive.gz.parcial" "$destino/$BASE_MONGO.archive.gz"

limite=$(date -d '7 days ago' +%F)
for carpeta in "$RAIZ_RESPALDOS"/????-??-??; do
  [ -d "$carpeta" ] && [[ "$(basename "$carpeta")" < "$limite" ]] && rm -rf "$carpeta"
done

echo "Respaldo de $hoy en $destino:"
ls -l "$destino"
