#!/bin/bash
# Wordt eenmalig uitgevoerd bij een nieuwe database (docker-entrypoint-initdb.d).
# Maakt een databasegebruiker voor de applicatie met alleen de rechten die nodig
# zijn. Migraties draaien met MYSQL_USER, die alle rechten op de database heeft.
set -eo pipefail

mysql --protocol=socket -uroot -p"${MYSQL_ROOT_PASSWORD}" <<SQL
CREATE USER IF NOT EXISTS '${DB_APP_USERNAME}'@'%' IDENTIFIED BY '${DB_APP_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE ON \`${MYSQL_DATABASE}\`.* TO '${DB_APP_USERNAME}'@'%';
FLUSH PRIVILEGES;
SQL
