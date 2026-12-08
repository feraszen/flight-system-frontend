# SkyLink — Flight Management Frontend

React/Vite frontend for the Semester 4 Final Sprint. Feras owns frontend/UI; Darrell owns backend/DevOps and reviews integration.

## Current application

- `/`: approved green Home; `/arrivals`: arrivals; `/departures`: departures. Both flight boards read the configured final API (local port 8081 by default), select actual airports, filter by destination/origin ID and sort by the relevant scheduled time. Tables show flight number, other airport, airline, aircraft model, UTC schedule, gate and status. Missing gates show Unassigned. Refresh reads current API data; errors never fall back to sample records.
- `/management/airports`, `/management/airlines`, `/management/aircraft`, `/management/gates`, `/management/flights`: connected CRUD, relationship selection, validation, error recovery and confirmed deletion.
- `/admin`: labelled historical design preview with links to connected pages. Sample changes there are temporary and do not call the API.

Feras confirmed successful local manual CRUD/reload/cancel-delete tests for all five entities, retention of the demonstration records, and the public boards' six airport/direction counts. These are user-executed tests, distinct from automated HTTP fixtures. A subsequent backend/MySQL container restart retained the data, confirmed by Feras. Status-edit refresh and referenced-delete protection were also confirmed by Feras. Additional real reassignment/duplicate/error cases, teammate reviews and AWS verification remain pending. See [board migration and evidence](docs/final-flight-board.md).

## Run locally (Node 24)

Start Darrell's final backend separately at `http://localhost:8081`, with health at `/actuator/health`. Keep its database separate from the old midterm setup.

```bash
cd "$HOME/Documents/Codex/flight-system-frontend"
npm ci
cp -n .env.example .env
npm run dev
```

Open `http://127.0.0.1:5173`. The example config uses `/api` for both public and admin clients; Vite proxies it to port 8081. If `.env` already exists, update its URLs to the final API and restart Vite. A direct browser URL may be `http://localhost:8081/api` for both `VITE_API_BASE_URL` and `VITE_ADMIN_API_BASE_URL`; backend CORS must permit the frontend origin. Do not point this version at the incompatible legacy API on 8080.

For Amplify use the actual HTTPS API root including `/api` in both variables and rebuild. All `VITE_*` values are public; never put passwords in them or commit `.env`. An empty admin variable disables connected write pages. This configuration is not authentication; backend admin protection/restricted demo access still requires agreement before public deployment.

## Verify

```bash
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser fixtures expect a build using `/api` for both API variables. In PowerShell:

```powershell
$env:VITE_API_BASE_URL='/api'
$env:VITE_ADMIN_API_BASE_URL='/api'
npm run build
$env:PLAYWRIGHT_CHANNEL='chrome'
npm run test:e2e
```

Chrome is optional; omit its channel to use Playwright Chromium. CI installs Chromium, runs coverage/lint/build/audit/browser checks, then builds and smoke-tests the frontend Docker image. The optional actual-service browser check requires final API on 8081, Vite on 5173, and YYZ/DXB/FRA with nonempty flights:

```bash
SKYLINK_LIVE_API=1 PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

That check uses only GET. CI explicitly skips it; fixture tests do not establish MySQL or AWS persistence. On restricted Windows sessions, start `npm run preview` separately if automatic server teardown hangs; reuse it for testing and stop it afterward.

## Docker frontend

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
curl http://localhost:8088/healthz
curl http://localhost:8088/api/airports
```

Open `http://localhost:8088`. Node 24 builds the UI and unprivileged NGINX serves it on container port 8080, with localhost host port 8088. `/api` defaults to `http://host.docker.internal:8081`. Both public/admin roots are built as `/api`. This Compose starts only the frontend, not the backend/database. Its health check checks frontend serving, not database readiness.

For a shared backend network, set `API_UPSTREAM` to the actual service root, without `/api`, e.g. `http://backend:8080` only if that service/network is configured. Local Docker engine access from the assistant session was denied; remote image/runtime evidence comes from GitHub Actions. The old isolated midterm scripts on port 3307 are retained for historical use in [local MySQL notes](docs/local-mysql.md); they are not required for this final application.

## Documentation and workflow

- AWS handoff: `amplify.yml` builds against `https://d1xef1cm8smnyi.cloudfront.net/api`; see [deployment handoff](docs/deployment-handoff.md) for review gates, SPA rules and cloud acceptance. Local `.env` remains independent.

- [Administrator login and JWT setup / acceptance](docs/admin-auth-integration.md)

- [Current test acceptance register](docs/test-acceptance-register.md), [demo video script](docs/demo-video-script.md) and [mobile readiness](docs/mobile-demo-readiness.md)

- [Current contract status](docs/api-contract-status.md)
- [Airport](docs/airport-api-integration.md), [Airline](docs/airline-api-integration.md), [Aircraft](docs/aircraft-api-integration.md), [Gate](docs/gate-api-integration.md), [Flight](docs/flight-api-integration.md) setup and acceptance checklists
- [Implementation plan](docs/implementation-plan.md), [manual scenarios](docs/manual-tests.md), [deployment handoff](docs/deployment-handoff.md)
- [Shared Trello board](https://trello.com/b/WACY6XOu)

Use small feature branches, PRs, successful GitHub Actions and teammate review before merge. Current PRs are stacked; review/merge their dependencies in order. Do not claim a review, branch protection or AWS deployment merely because CI passes. Keep frontend and backend repositories separate; see [CONTRIBUTING.md](CONTRIBUTING.md).

Official references: [Vite](https://vite.dev/guide/), [Vitest](https://vitest.dev/guide/features.html), [Playwright web servers](https://playwright.dev/docs/test-webserver).

- [Sky Link interactive identity preview and testing guide](docs/green-identity-preview.md)

- [Flight updates and real 24-hour weather: sources, refresh and tests](docs/live-tickers.md)

- [Flight board status badges and airline logo sources](docs/flight-board-branding.md)

- [Interactive administration design preview: setup, scope and tests](docs/admin-design-preview-v2.md)

Approved connected administration layout: [rollout and validation](docs/connected-admin-identity.md).

Default green interface and deployment routing: [canonical routes, compatibility redirects and Darrell deployment steps](docs/default-green-routes.md).
