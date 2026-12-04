#!/bin/sh
# Opstartscript voor de app- en scheduler-container.
set -e

cd /app

# De map storage staat op een Docker-volume. Bij een nieuw volume maken we de
# mappen aan die Laravel nodig heeft.
mkdir -p storage/app/public storage/app/backups \
    storage/framework/cache/data storage/framework/sessions storage/framework/views \
    storage/logs

# Zonder APP_KEY maken we eenmalig een sleutel en bewaren die op het volume,
# zodat de app- en scheduler-container dezelfde sleutel gebruiken en sessies
# een herstart overleven.
if [ -z "${APP_KEY:-}" ]; then
    KEY_FILE=storage/app/.app_key
    if [ ! -s "$KEY_FILE" ]; then
        php -r 'echo "base64:".base64_encode(random_bytes(32));' > "$KEY_FILE"
        chmod 600 "$KEY_FILE"
    fi
    APP_KEY="$(cat "$KEY_FILE")"
    export APP_KEY
fi

php artisan oudegracht:wacht-op-database

if [ "${CONTAINER_ROLE:-app}" = "app" ]; then
    # Migraties draaien met de beheerdersgebruiker van de database; de app zelf
    # gebruikt een gebruiker met alleen SELECT, INSERT, UPDATE en DELETE.
    php artisan migrate --force --database="${DB_MIGRATE_CONNECTION:-mysql_migrate}"
    php artisan oudegracht:installeer
fi

php artisan optimize

exec docker-php-entrypoint "$@"
