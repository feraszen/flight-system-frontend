# Sky Link — Smart Airport & Travel Management

An academic Semester 4 Final Sprint full-stack application by **Feras Zen** (Frontend & UI/UX) and **Darrell Declaro** (Backend & DevOps).

[Cloud website](https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/) · [Approved video](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing) · [Backend repository](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS) · [Trello](https://trello.com/b/WACY6XOu)

## Features

- Public arrivals/departures with airport selection, UTC schedules, airline logos, gates and status badges.
- Protected dashboard and CRUD for airports, airlines, aircraft, gates and flights.
- Responsive green identity, original logo, shared navigation, About us and footer.
- Project flight updates and Open-Meteo 24-hour forecasts with pause/reduced-motion controls.

Flight records are project demo data, not worldwide operational flight news. Contact details and social buttons are academic demonstration content.

## Run locally

Use Node.js 24 and npm:

```bash
git clone --branch main https://github.com/feraszen/flight-system-frontend.git
cd flight-system-frontend
npm ci
cp -n .env.example .env
npm run dev
```

Open **http://127.0.0.1:5173/**. The default `/api` proxy targets the final backend at **http://localhost:8081**; run its database/backend separately. Stop an existing Vite server before starting another.

To use the cloud API from Git Bash:

```bash
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api \
VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api \
npm run dev -- --host 127.0.0.1 --port 5173
```

Both `VITE_*` values are public configuration. Never include passwords, provider keys or JWT secrets. Administrator credentials come from the team's private channel; sessions are memory-only and reload requires sign-in again. Connected writes affect the configured backend.

## Routes

| Page | Route |
|---|---|
| Home | `/` |
| Arrivals / Departures | `/arrivals`, `/departures` |
| Administration overview | `/management` |
| Five management pages | `/management/airports`, `/management/airlines`, `/management/aircraft`, `/management/gates`, `/management/flights` |
| About / Documentation | `/about`, `/documentation` |

Use canonical URLs without trailing slashes. Separate design sandboxes use temporary in-memory changes; they do not prove database persistence.

## Validation and Docker

```bash
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

GitHub Actions runs quality, browser and Docker smoke checks. Fixture tests do not establish real database or AWS acceptance. For Docker frontend serving:

```bash
docker compose up -d --build
curl http://localhost:8088/healthz
```

Open **http://localhost:8088/**. This starts only the frontend; `API_UPSTREAM` defaults to `http://host.docker.internal:8081` without `/api`.

## Preserved submission release

| Identifier | Value |
|---|---|
| Verified source baseline | `9641bfdbf103efff050af93e5b4f61ae77a109cb` |
| Baseline CI | [Frontend CI #95 — passed](https://github.com/feraszen/flight-system-frontend/actions/runs/48924711295) |
| Deployed frontend | `f17782c2aae73a7e28b1208faba66b1e5a29bdc2` |
| Backend EC2 source | `224ab90d8c8328ec4bbace30edc9f35cf039a614` |
| Amplify | **Deployment 8 — SUCCEED**, December 11, 2026, 22:10:38 UTC |

AWS identifiers come from Darrell; the supplied console screenshot supports Amplify success/SHA/ID, while EC2 was not independently inspected. The source baseline differs from the deployed SHA. Later documentation commits have their own CI results and do not replace these preserved production identifiers.

Feras confirmed cloud acceptance, video approval and review of all 18 screenshots. Final Teams **Turned in** confirmation remains a separate student action.

## Project documentation

[**Unified project guide**](docs/PROJECT-GUIDE.md) — architecture/API, authentication, data sources, local setup, testing, AWS operations, release evidence, all 18 screenshot links, team workflow and asset provenance. Original images remain in `docs/evidence/cloud-screenshots/`; their CSV/TXT capture records are supplied in the individual submission package. Exact historical capture metadata stays unresolved where indicated.

© 2026 Sky Link SMART AIRPORT & TRAVEL MANAGEMENT. Academic software development project.
