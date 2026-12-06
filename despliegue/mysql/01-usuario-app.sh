#!/bin/bash
# Lo corre la imagen de MySQL solo en el primer arranque (volumen vacío). Es .sh y no .sql para leer las variables.
# Permisos sobre toda la base: bitacora (06) e historial_estado_reporte (09) los protegen sus triggers, no los permisos.
MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot <<SQL
CREATE DATABASE IF NOT EXISTS \`$APP_MYSQL_BASE\`;
CREATE USER '$APP_MYSQL_USUARIO'@'%' IDENTIFIED BY '$APP_MYSQL_CONTRASENA';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON \`$APP_MYSQL_BASE\`.* TO '$APP_MYSQL_USUARIO'@'%';
SQL
