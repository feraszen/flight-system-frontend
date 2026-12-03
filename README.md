# SkyLink — Flight Management Frontend

React/Vite frontend for the Semester 4 Final Sprint. Owner: Feras; reviewer and integration partner: Darrell.

## Current increment

Implemented: responsive starter layout; arrivals/departures/admin routes; airport selection using a real HTTP client; loading, empty and error/retry states; runtime response validation; unit/component tests; browser smoke tests; GitHub Actions workflow.

Not implemented: live flight retrieval, five entity CRUD pages, full integration with MySQL, Docker verification, AWS deployment. Administration sections are clearly marked Planned. No mock-data fallback is shipped in the app. Test fixtures are used only in automated tests.

## Run locally (Node 24)

```bash
cd "$HOME/Documents/Codex/flight-system-frontend"
npm ci
cp .env.example .env
npm run dev
```

Open http://127.0.0.1:5173. The API should run separately at http://localhost:8080. Vite proxies `/api` to that API during development. The starter consumes `GET /api/airports`, verified in the user-provided midterm source. If the server is unavailable, a connection error is expected; do not interpret it as a working full stack.

For a separately hosted HTTPS backend, set the browser-visible `VITE_API_BASE_URL` including `/api`; restart development or rebuild production. Never put passwords in `VITE_*` or commit `.env`.

## Verify

```bash
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

To use an already installed Google Chrome on Windows Git Bash instead of downloading Chromium:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

PowerShell equivalent: `$env:PLAYWRIGHT_CHANNEL='chrome'; npm run test:e2e`.

Browser tests start the production preview themselves on port 4173 and intercept the airport endpoint with explicit test fixtures. They verify the UI, not a real Spring Boot/MySQL deployment.

In restricted Windows sessions, automatic preview-server teardown can hang after successful tests. Start `npm run preview` in a separate terminal first; the tests reuse it and return normally. Stop that preview terminal with Ctrl+C when finished. This workaround was verified locally; Ubuntu CI manages its own server.

## Files and responsibilities

- `src/App.jsx`: routes, layout, airport selection and management scope.
- `src/lib/api.js`: HTTP and airport response boundary.
- `src/index.css`: responsive styles and visible keyboard focus.
- `src/**/*.test.*`: Vitest and Testing Library checks.
- `e2e/foundation.spec.js`: browser scenarios against the built app.
- `.github/workflows/ci.yml`: clean install, lint, unit coverage, build, audit and browser tests on PRs and branch pushes.
- `docs/api-contract-status.md`: verified endpoint and pending final contract.
- `docs/implementation-plan.md`: task dependencies and Trello index.
- `docs/manual-tests.md`: manual acceptance scenarios.
- `docs/deployment-handoff.md`: Docker/AWS integration steps and ownership.
- `docs/evidence/2026-12-02-foundation.md`: verification results and limitations.

## Docker increment

For a separate local MySQL with newly generated credentials on port 3307, run `bash scripts/start-mysql-dev.sh`, then `bash scripts/start-legacy-api.sh` in another terminal. See [local MySQL instructions](docs/local-mysql.md). Existing host MySQL on port 3306 is preserved.

Branch `feature/frontend-docker` is based on the unmerged `feature/frontend-foundation` branch. Review foundation first; the Docker increment should become a separate PR after foundation merges.

```bash
docker compose config --quiet
docker compose up --build -d
docker compose ps
curl http://localhost:8088/healthz
curl http://localhost:8088/departures
curl http://localhost:8088/api/airports
docker compose logs frontend
```

Open http://localhost:8088. The image builds Vite with Node 24 and serves the static result with unprivileged NGINX on container port 8080. SPA routes fall back to index.html. Compose binds only localhost port 8088. NGINX forwards `/api/` to the separately running host API at `http://host.docker.internal:8080`; an unavailable API produces a real connection error. The `/healthz` endpoint checks frontend serving, not database availability.

When integrating with Darrell's Compose network, set `API_UPSTREAM` to the confirmed backend service URL, for example `http://api:8080` only if its service is actually named `api`. A proxy needs the server root, without a trailing `/api`; the browser already sends `/api/...`. Do not put credentials into this value. Amplify uses the separately configured HTTPS API URL; it does not run this local NGINX proxy.

`docker compose stop` stops this frontend service. Its configuration does not start or modify MySQL.

Compose configuration validation passed locally. Docker engine calls from the assistant session returned pipe access denied even after Docker Desktop opened, so image build and container execution remain unverified. A separate GitHub Actions job is configured to build and smoke-test health, SPA routing and API proxy using an isolated API fixture. Remote workflow execution remains pending repository creation.

## Team and Git workflow

Keep frontend and backend in separate repositories. The local implementation branch is `feature/frontend-foundation`. The `flight-system-frontend` branch in the old API/CLI repository is not an independent frontend repository.

Use short-lived branches, small PRs, teammate review and passing Frontend CI before merging. Main protection and review requirements must be configured in GitHub; a YAML file alone cannot enforce them. See [CONTRIBUTING.md](CONTRIBUTING.md).

Tracking: [shared Trello board](https://trello.com/b/WACY6XOu). Existing cards 02, 07, 08 and 10 cover foundation work. Do not mark them complete before the separate repository, reviewed PR and remote workflow evidence exist.

## Next integration checkpoint

Darrell publishes the final five-entity API and contract; both developers review it. Then select an actual airport, display real arrivals/departures from MySQL, and retain proof before expanding CRUD. The repository supplied on Dec 2 still contains the midterm API/CLI structure at commit `15755b282d01234785746e8858f28c778b4170d7`.

## Official references

- [Vite guide](https://vite.dev/guide/)
- [Vitest features](https://vitest.dev/guide/features.html)
- [GitHub Actions Node.js builds](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [Playwright web server configuration](https://playwright.dev/docs/test-webserver)

## Published review status

- [Foundation PR #1](https://github.com/feraszen/flight-system-frontend/pull/1)
- [Separate Docker PR #2](https://github.com/feraszen/flight-system-frontend/pull/2), stacked on foundation
- [Initial successful PR CI](https://github.com/feraszen/flight-system-frontend/actions/runs/47009197792)

Check the latest PR status after subsequent commits; initial success does not replace checks on the current head. Both PRs await teammate review. Docker local engine permissions remain separate from GitHub or registry login.
