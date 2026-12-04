# syntax=docker/dockerfile:1.7
#
# Ontmoet de Oudegracht – webapplicatie en CMS
#
# Stappen:
#   base       FrankenPHP met PHP 8.4 en de benodigde extensies
#   toolchain  base + Composer + Node.js (alleen om te bouwen en te testen)
#   build      PHP-pakketten installeren en de frontend bouwen
#   app        klein productie-image zonder Node.js en zonder ontwikkelpakketten

ARG PHP_VERSION=8.4
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-slim AS node

FROM dunglas/frankenphp:1-php${PHP_VERSION} AS base

RUN install-php-extensions pdo_mysql gd intl zip bcmath exif pcntl opcache

COPY docker/php/oudegracht.ini $PHP_INI_DIR/conf.d/zz-oudegracht.ini

WORKDIR /app

# ---------------------------------------------------------------------------
FROM base AS toolchain

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

ENV COMPOSER_ALLOW_SUPERUSER=1

# ---------------------------------------------------------------------------
FROM toolchain AS build

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

RUN mkdir -p bootstrap/cache storage/app/public storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs \
    && composer dump-autoload --optimize --classmap-authoritative --no-dev \
    && php artisan package:discover --ansi \
    && npm run build \
    && rm -rf node_modules tests \
    && ln -sfn ../storage/app/public public/storage

# ---------------------------------------------------------------------------
FROM base AS app

ARG UID=1000
ARG GID=1000

RUN groupadd --gid ${GID} oudegracht \
    && useradd --uid ${UID} --gid ${GID} --create-home oudegracht \
    # Geen root nodig: we luisteren op poort 8080, dus geen extra capabilities.
    && setcap -r /usr/local/bin/frankenphp \
    && mkdir -p /data/caddy /config/caddy \
    && chown -R oudegracht:oudegracht /data/caddy /config/caddy

COPY docker/Caddyfile /etc/frankenphp/Caddyfile
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/oudegracht-entrypoint
COPY --from=build --chown=oudegracht:oudegracht /app /app

USER oudegracht

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SERVER_NAME=:8080

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
    CMD curl -fsS http://127.0.0.1:8080/up > /dev/null || exit 1

ENTRYPOINT ["oudegracht-entrypoint"]
CMD ["--config", "/etc/frankenphp/Caddyfile", "--adapter", "caddyfile"]
