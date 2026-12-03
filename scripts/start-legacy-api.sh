#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [ ! -f .env.mysql-dev ]; then
  printf 'Run bash scripts/start-mysql-dev.sh first.\n' >&2
  exit 1
fi
api_dir="${1:-$HOME/OneDrive/Desktop/Keyin/Semester 4/Mid Term/SDATDEVOPS/Flight & Airport Management/flight-network-api}"
if [ ! -f "$api_dir/pom.xml" ]; then
  printf 'API pom.xml not found. Pass the API directory as the first argument.\n' >&2
  exit 1
fi
set -a
source .env.mysql-dev
set +a
export DB_USERNAME=flight_dev
export DB_PASSWORD="$MYSQL_PASSWORD"
export SPRING_DATASOURCE_URL='jdbc:mysql://127.0.0.1:3307/flight_network?allowPublicKeyRetrieval=true&sslMode=DISABLED'
unset MYSQL_PASSWORD MYSQL_ROOT_PASSWORD
cd "$api_dir"
exec mvn spring-boot:run
