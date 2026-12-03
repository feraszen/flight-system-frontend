# SkyLink — Flight Management Frontend

React/Vite frontend for the Semester 4 Final Sprint. Owner: Feras; reviewer and integration partner: Darrell.

## Current increment

Implemented: responsive layout; arrivals/departures/admin routes; airport selection; real flight-record retrieval with airport/direction filtering; loading, empty, error/retry and refresh states; runtime response validation; unit/component tests; browser tests; GitHub Actions workflow.

Administration includes interactive design previews for Airport, Airline, Aircraft, Gate and Flight: forms, search, sample create/edit/delete, relationship validation and reviewable error states. Open `/admin`. Sample changes reset on reload or when leaving administration; they never call the API. Proposed fields await contract approval. Airport and Airline connected CRUD are separate routes described below. All five connected management routes are implemented; Flight real-service acceptance, final public-board migration and AWS deployment remain pending. The public board continues to use the actual legacy API without a sample-data fallback. See [administration design and test scenarios](docs/admin-design.md).

## Run locally (Node 24)

Connected flight management is at `/management/flights`, using existing companies/aircraft/airports/gates and explicit UTC schedules. See [flight integration, manual acceptance and four proposed demo routes](docs/flight-api-integration.md). Feras confirmed Gate manual CRUD/reload testing and demo gate creation succeeded. Flight real-service acceptance is pending; public arrivals/departures still use the legacy API.

Connected gate management is at `/management/gates`, using actual airports and required terminal/gate fields. See [gate integration and acceptance](docs/gate-api-integration.md). Feras confirmed Aircraft CRUD/reload manual tests succeeded; Feras confirmed Gate real-service CRUD/reload and demo creation succeeded.

Connected aircraft management is available at `/management/aircraft`, with airline dropdowns populated from the real API and positive-integer capacity validation. See [aircraft setup and manual scenarios](docs/aircraft-api-integration.md). Feras confirmed the Airline CRUD/reload manual tests succeeded; Feras confirmed Aircraft real-service CRUD and reload checks succeeded.

Connected airline management is available at `/management/airlines` using the same explicit admin API URL. See [airline integration and acceptance scenarios](docs/airline-api-integration.md). Airport CRUD against the real local backend was [manually verified and confirmed by Feras](docs/evidence/2026-12-03-airport-manual-crud.md); Feras confirmed airline real-service CRUD and reload checks succeeded.

Connected Airport CRUD is available at `/management/airports` after setting `VITE_ADMIN_API_BASE_URL` to Darrell's final API root and restarting Vite. It uses `iataCode` and `timezone`, not the legacy DTO. See [configuration and real-service test checklist](docs/airport-api-integration.md). The five sample previews remain at `/admin`; the public board still uses the legacy API. Airport local real-service acceptance was confirmed by Feras; see the linked evidence.

```bash
cd "$HOME/Documents/Codex/flight-system-frontend"
npm ci
cp .env.example .env
npm run dev
```

Open http://127.0.0.1:5173. The API should run separately at http://localhost:8080. Vite proxies `/api` to that API during development. The app reads `GET /api/airports` and `GET /api/flights`, verified in the existing midterm source. Flight records are filtered by arrival/departure airport IDs. Record IDs are explicitly labelled as records, not airline flight numbers. If a service is unavailable, the relevant error state is shown.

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

To run the connected-airport browser scenario, build with `VITE_ADMIN_API_BASE_URL=/api` first. Its network calls are intercepted by the test. Normal development leaves that setting empty until the final API is configured. See the PowerShell commands in [airport integration](docs/airport-api-integration.md).

To use an already installed Google Chrome on Windows Git Bash instead of downloading Chromium:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

PowerShell equivalent: `$env:PLAYWRIGHT_CHANNEL='chrome'; npm run test:e2e`.

Browser tests start the production preview themselves on port 4173 and intercept the airport endpoint with explicit test fixtures. They verify the UI, not a real Spring Boot/MySQL deployment.

An additional opt-in live test uses the actual API/MySQL and Vite on ports 8080/5173. With those running and `npm run build` completed, run in Git Bash:

```bash
SKYLINK_LIVE_API=1 PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

This verifies all six arrival/departure airport combinations and captures desktop/mobile evidence. It expects YYZ, DXB, FRA and nonempty flights. It sends only reads. CI skips this developer-machine-specific check explicitly and runs the isolated browser tests. Detailed evidence: [live flight board](docs/evidence/2026-12-02-live-flight-board.md).

In restricted Windows sessions, automatic preview-server teardown can hang after successful tests. Start `npm run preview` in a separate terminal first; the tests reuse it and return normally. Stop that preview terminal with Ctrl+C when finished. This workaround was verified locally; Ubuntu CI manages its own server.

## Files and responsibilities

- `src/App.jsx`: routes, layout, airport selection and management scope.
- `src/lib/api.js`: HTTP and airport response boundary.
- `src/features/flights/FlightList.jsx`: flight retrieval, filtering, refresh and table rendering.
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

Compose configuration validation passed locally. Docker engine calls from the assistant session returned pipe access denied even after Docker Desktop opened. The image build/runtime and proxy checks subsequently passed on GitHub Actions in [run 47009571655](https://github.com/feraszen/flight-system-frontend/actions/runs/47009571655); this does not establish local Docker access or AWS deployment.

## Team and Git workflow

Keep frontend and backend in separate repositories. The local implementation branch is `feature/frontend-foundation`. The `flight-system-frontend` branch in the old API/CLI repository is not an independent frontend repository.

Use short-lived branches, small PRs, teammate review and passing Frontend CI before merging. Main protection and review requirements must be configured in GitHub; a YAML file alone cannot enforce them. See [CONTRIBUTING.md](CONTRIBUTING.md).

Tracking: [shared Trello board](https://trello.com/b/WACY6XOu). Existing cards 02, 07, 08 and 10 cover foundation work. Do not mark them complete before the separate repository, reviewed PR and remote workflow evidence exist.

## Next integration checkpoint

The local read-only flight board now uses actual records from the midterm API/MySQL and has browser evidence. Next Darrell publishes the final five-entity API and both developers approve its contract before extending scheduled flights and CRUD. The repository supplied on Dec 2 contains the midterm API/CLI structure at commit `15755b282d01234785746e8858f28c778b4170d7`.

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
