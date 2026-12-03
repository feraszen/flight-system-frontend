# Isolated local MySQL for the midterm API

From the frontend repository in Windows Git Bash:

```bash
bash scripts/start-mysql-dev.sh
```

This creates random local credentials in ignored `.env.mysql-dev`, starts a separate MySQL 8.4 service on **127.0.0.1:3307**, waits for an authenticated SELECT health check, then verifies the connection. Database: `flight_network`; application user: `flight_dev`. Root and application passwords are different. No existing port-3306 database is changed. Do not share or commit the credentials file.

Then in another terminal:

```bash
bash scripts/start-legacy-api.sh
```

The launcher points only that process at the isolated database using Spring environment overrides; it does not edit the old API source or credentials. The optional first argument is an alternative API directory. The localhost-only JDBC connection disables TLS and allows public-key retrieval for this isolated development instance; do not reuse this URL for AWS/production.

Run `npm run dev` in a third terminal and open http://127.0.0.1:5173. If GET /api/airports returns an empty list, the connection works but the new database needs seed records. The old data.sql is not automatically forced to run: it uses non-idempotent inserts and must not be enabled blindly on every startup.

To stop without deleting data:

```bash
docker compose --env-file .env.mysql-dev -f compose.mysql-dev.yaml stop
```

The named volume preserves records. Keep `.env.mysql-dev`: changing its contents does not reset passwords in an already initialized volume. Do not use `down -v` to troubleshoot credentials.

If the assistant session cannot access the Docker engine, run the scripts from your normal VS Code terminal. Validation of Compose syntax alone does not prove the container was started. CI separately verifies authentication and persistence using a disposable database.
