#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
if [ ! -f .env.mysql-dev ]; then
  node --input-type=module <<'NODE'
import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const password = () => randomBytes(24).toString('hex')
writeFileSync('.env.mysql-dev', `MYSQL_PASSWORD=${password()}\nMYSQL_ROOT_PASSWORD=${password()}\n`, { flag: 'wx', mode: 0o600 })
NODE
  printf 'Created local credentials in .env.mysql-dev (ignored by Git).\n'
fi
docker compose --env-file .env.mysql-dev -f compose.mysql-dev.yaml config --quiet
docker compose --env-file .env.mysql-dev -f compose.mysql-dev.yaml up -d --wait --wait-timeout 240
docker compose --env-file .env.mysql-dev -f compose.mysql-dev.yaml exec -T mysql \
  sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql --protocol=TCP -h 127.0.0.1 -u "$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT DATABASE() AS database_name, 1 AS connection_ok"'
printf '\nDevelopment MySQL is ready on 127.0.0.1:3307 (user: flight_dev).\n'
