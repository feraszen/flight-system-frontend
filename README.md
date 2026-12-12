# Sky Link — Smart Airport & Travel Management

A full-stack academic Flight Management System built by **Feras Zen** and **Darrell Declaro** for the Semester 4 Final Sprint. This repository contains the React/Vite frontend; the Java Spring Boot backend is maintained separately.

**[Open the cloud application](https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/)** · **[Backend repository](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS)** · **[Shared Trello board](https://trello.com/b/WACY6XOu)**

> **Submission status — December 11, 2026:** Feras approved Darrell's recorded demonstration and confirmed access to the [shared video](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing). All [18 screenshots and their register](docs/evidence/cloud-screenshots/README.md) are available on the implementation branch, and Feras confirmed sending them to Darrell. [PR #34](https://github.com/feraszen/flight-system-frontend/pull/34) proposes integrating the complete application and evidence into `main`; **merge and post-merge Actions on main remain pending**. See [submission evidence and remaining gates](docs/submission-evidence.md).

Canonical `/arrivals`, `/about` and `/documentation` passed direct opening and browser reload after the Amplify Rewrite update. Use these URLs **without a trailing slash**; `/arrivals/` separately returned 404. Feras confirmed administrator login works. These results do not confirm the final deployed frontend/backend SHAs or Amplify deployment ID, which remain pending Darrell's confirmation.

Deployment 6 acceptance and the recording's display of Deployment 7 are historical evidence, not an inferred identifier for the current release. Deployment through Darrell's integration branch does not automatically update this repository's `main`.

## Features

- **Public flight boards:** arrivals and departures, API-loaded airport selection, search/status filtering, UTC schedules, gate assignments, airline logos and colored flight-status badges. Unassigned gates are identified clearly.
- **Connected administration:** protected dashboard and CRUD for Airport, Airline, Aircraft, Gate and Flight, with related-record selectors, validation, save-error recovery and deletion confirmation. The backend enforces authorization and reference protection.
- **Dashboard:** counts from the API, airport directory and flight records. Counts are labelled snapshots; use **Refresh dashboard** after changes.
- **Flight updates:** project flight records refresh every minute. These are demonstration records, not a worldwide operational flight feed. Aviationstack integration has not been enabled.
- **24-hour weather:** Open-Meteo forecasts near Toronto Pearson, Dubai and Frankfurt refresh every 30 minutes. Fetch timestamps use the visitor's browser timezone; flight schedules and forecast periods remain UTC. These are model forecasts, not aviation briefing products.
- **Responsive identity:** forest green and `#F5F7F6`, original Sky Link logo, compact sticky header, desktop/mobile layouts, keyboard focus styles, reduced-motion handling and ticker pause controls.
- **Information pages:** About us identifies the Semester 4 Final Sprint academic project and team roles. Illustrative contact details are plain text and clearly labelled for academic demonstration only; the actual project link uses AWS Amplify. Project documentation, external global flight tracking, copyright/footer and demo social buttons are included.

## Application routes

| Route | Purpose |
|---|---|
| `/` | Green Sky Link Home |
| `/arrivals` | Public arrivals board |
| `/departures` | Public departures board |
| `/management` | Protected administration overview |
| `/management/airports` | Airport management |
| `/management/airlines` | Airline management |
| `/management/aircraft` | Aircraft management |
| `/management/gates` | Gate management |
| `/management/flights` | Flight management |
| `/about` | Founders and academic contact details |
| `/documentation` | Project documentation and repository links |

Old public and connected `/preview/*` links redirect to the corresponding canonical routes, preserving query parameters and fragments. `/home` redirects to `/`. The explicit `/preview/admin-design/*` sandbox remains separate: its edits are temporary and never published. Historical `/admin/*` wireframes are also labelled, temporary and network-isolated.

See [default-route promotion and deployment steps](docs/default-green-routes.md).

## Team and architecture

| Developer | Responsibility |
|---|---|
| **Feras Zen** | Frontend, UI/UX, responsive layouts, REST integration, frontend tests and documentation |
| **Darrell Declaro** | Spring Boot API, MySQL, backend tests, Docker, AWS infrastructure and deployment |

```mermaid
flowchart LR
    Browser[React application in browser] -->|HTTPS static assets| Amplify[AWS Amplify]
    Browser -->|HTTPS REST requests| CloudFront[CloudFront API endpoint]
    CloudFront --> EC2[Spring Boot on EC2]
    EC2 --> RDS[MySQL on RDS]
```

The frontend uses React, Vite and React Router; tests use Vitest/Testing Library and Playwright. GitHub Actions runs quality checks and Docker smoke testing. The frontend Docker image uses Node 24 for building and unprivileged NGINX for serving.

## Run locally

Use **Node.js 24**, npm and Git. For the current green application before its full PR chain reaches `main`, clone the implementation branch:

```bash
git clone --branch docs/cloud-screenshot-evidence https://github.com/feraszen/flight-system-frontend.git
cd flight-system-frontend
npm ci
```

If you already have the repository, preserve your changes before switching branches. Use the reviewed integration branch once the team completes the merges.

### Option A — use the deployed API

In Git Bash on Windows:

```bash
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api \
VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api \
npm run dev -- --host 127.0.0.1 --port 5173
```

Open **http://127.0.0.1:5173/**. Connected administration writes affect the configured backend; use disposable test records for acceptance checks. Obtain administrator credentials through the team's private channel, never through this README.

### Option B — use Darrell's local backend

Run the backend/database using the instructions in the separate backend repository. The final local API uses port **8081**, separate from the older midterm API on 8080.

Create a local `.env` from `.env.example` without overwriting an existing configuration:

```bash
cp -n .env.example .env
npm run dev
```

The example contains:

```dotenv
VITE_API_BASE_URL=/api
VITE_ADMIN_API_BASE_URL=/api
```

Vite proxies `/api` to `http://localhost:8081`. Backend health is available at `http://localhost:8081/actuator/health`. Direct API URLs such as `http://localhost:8081/api` also require the frontend origin to be allowed by backend CORS.

Keep the dev server terminal open. Stop it with **Ctrl+C** before starting another Vite process for this project. Restart Vite after environment changes. Use port 5173 unless the backend's allowed origins have been updated accordingly.

### Configuration and administrator sessions

Both `VITE_*` values are **public browser configuration**, not secrets. Never put passwords, JWTs or provider keys in them, and never commit `.env`.

Administrator JWTs stay in memory. Signing out, browser reload, token expiry or an unauthorized response ends the session. Writes use the existing authenticated API client; the backend remains the authorization boundary. No password or token belongs in screenshots, videos, logs or repository evidence.

## Tests and GitHub Actions

```bash
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser fixtures expect a production build configured with `/api` for both API roots. PowerShell example:

```powershell
$env:VITE_API_BASE_URL='/api'
$env:VITE_ADMIN_API_BASE_URL='/api'
npm run build
npm run test:e2e
```

To use installed Chrome instead of Playwright Chromium, set `$env:PLAYWRIGHT_CHANNEL='chrome'` before the browser command. Windows runner cleanup can remain open after cases are reported; check the final CI result separately.

**Verified source-branch CI:** [Frontend CI #88](https://github.com/feraszen/flight-system-frontend/actions/runs/48895781254) passed lint, coverage tests, production build, dependency audit, browser tests and Docker smoke testing for `4687837a7de027f75ff57bebc2bb696de2cb999b`. The documented implementation has 181 unit/component tests. This result precedes the current documentation update and is not a successful post-merge `main` run. PR #34 review, merge and CI on the resulting main commit remain pending.

Fixture tests verify frontend behavior; they do not prove real MySQL persistence or cloud recovery. The optional real-service GET test requires the separately configured local API/demo data and is not part of routine CI:

```bash
SKYLINK_LIVE_API=1 PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

## Docker frontend

With Docker Desktop running:

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
curl http://localhost:8088/healthz
curl http://localhost:8088/api/airports
```

Open **http://localhost:8088/**. This Compose starts only the frontend; start the backend/database separately. NGINX serves on container port 8080, mapped to host port 8088. The runtime API upstream defaults to `http://host.docker.internal:8081`.

Set `API_UPSTREAM` to the actual backend service root **without `/api`** when using another Docker network or deployment. A healthy frontend container confirms serving readiness, not database health.

## AWS deployment and acceptance

- **Frontend:** [AWS Amplify application](https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/).
- **API:** `https://d1xef1cm8smnyi.cloudfront.net/api`.
- **Infrastructure:** Darrell reported the EC2/RDS/CloudFront backend deployment and Amplify integration. The exact final deployed frontend/backend SHAs and Amplify deployment ID must be recorded for submission.
- **Build:** `amplify.yml` installs dependencies, runs lint/tests and builds `dist`. Keep both API environment values pointing to the HTTPS API root including `/api`.
- **Routing:** retain the Amplify SPA rewrite for deep links. The application source now renders green Home at `/`; no hosting redirect to `/preview/home` is required.

Local CRUD, authentication, reference rejection and restart retention were confirmed by Feras. Earlier cloud CRUD acceptance is recorded separately in [December 7 evidence](docs/cloud-acceptance-2026-12-07.md). On December 8, Feras confirmed the redesigned deployed site opens successfully; that confirmation alone is not a repeat of every cloud CRUD scenario.

December 9 authenticated acceptance is Feras-confirmed for login, all five CRUD/reload flows, board propagation, referenced deletion and logout. See [Deployment 6 acceptance and limits](docs/cloud-acceptance-2026-12-09.md). Screenshots by Feras have been sent and Darrell's video is approved, with link access confirmed by Feras. Canonical direct-route reload acceptance has passed for `/arrivals`, `/about` and `/documentation` without trailing slashes. Reviewed `main` integration through PR #34, post-merge CI, exact release identifiers and individual submissions remain pending; `/arrivals/` is a separate unresolved variant. Keep final release acceptance open until those gates pass.

## Documentation

| Topic | Guide |
|---|---|
| Canonical routes and Darrell deployment steps | [Default green routes](docs/default-green-routes.md) |
| Approved About us, contact scope and shared navigation icons | [Academic identity](docs/about-academic-identity.md) |
| Protected administration layout | [Connected administration identity](docs/connected-admin-identity.md) |
| Temporary five-entity design sandbox | [Administration preview](docs/admin-design-preview-v2.md) |
| Authentication and manual acceptance | [JWT integration](docs/admin-auth-integration.md) |
| API compatibility | [Contract status](docs/api-contract-status.md) |
| Flight and weather sources | [Live tickers](docs/live-tickers.md) |
| Logos and flight status styling | [Flight board branding](docs/flight-board-branding.md) |
| Test evidence | [Acceptance register](docs/test-acceptance-register.md) |
| Cloud handoff | [Deployment handoff](docs/deployment-handoff.md) |
| Demonstration preparation | [Video script](docs/demo-video-script.md) · [Mobile readiness](docs/mobile-demo-readiness.md) |

Entity integration guides: [Airport](docs/airport-api-integration.md), [Airline](docs/airline-api-integration.md), [Aircraft](docs/aircraft-api-integration.md), [Gate](docs/gate-api-integration.md), [Flight](docs/flight-api-integration.md).

## Collaboration and project status

Use short-lived branches, small PRs, successful GitHub Actions and teammate review before merging. Keep frontend and backend repositories separate. See [CONTRIBUTING.md](CONTRIBUTING.md).

- [Local Version 0 milestone — Completed](https://trello.com/c/lkm4QKgy/16-local-version-0-integrate-react-api-and-mysql).
- [Redesigned cloud acceptance and evidence — Testing](https://trello.com/c/NqaWVTNv/18-sky-link-interactive-administration-redesign-five-management-pages).

© 2026 **Sky Link SMART AIRPORT & TRAVEL MANAGEMENT**. An academic software development project. The in-app contact details and social buttons are demonstration content; this project does not claim a commercial travel service.

