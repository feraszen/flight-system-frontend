# Sky Link project guide

This is the single detailed companion to the [main README](../README.md). It consolidates the former implementation plans, integration notes, preview proposals, test records, deployment handoffs, contribution guide and screenshot index. Earlier documents remain available in Git history at [the pre-consolidation revision](https://github.com/feraszen/flight-system-frontend/tree/87aa14e180a762b471e1384bad500bd68e0fde95). Historical pending labels do not override the final release record below.

## Contents

- [Architecture and API](#architecture-and-api)
- [Authentication](#authentication)
- [Interface and data sources](#interface-and-data-sources)
- [Local development and Docker](#local-development-and-docker)
- [Testing and acceptance](#testing-and-acceptance)
- [AWS operations](#aws-operations)
- [Release and submission record](#release-and-submission-record)
- [Screenshot evidence](#screenshot-evidence)
- [Team workflow](#team-workflow)
- [Asset provenance](#asset-provenance)

## Architecture and API

React/Vite and React Router provide the browser application. A Java Spring Boot REST API uses MySQL; frontend and backend have separate repositories. Cloud requests use HTTPS: Amplify serves static frontend assets, CloudFront fronts the EC2 API, and the API uses RDS. Feras Zen owns frontend/UI, integration tests and screenshots; Darrell Declaro owns backend/DevOps, AWS and the video.

The current API contract is documented in the [backend repository](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS). The final local API uses port **8081**. The older midterm API on 8080 has incompatible nested flight/airport fields and is retained only as historical development support.

| Collection | Purpose and relationships |
|---|---|
| `/api/airports` | Airport name, IATA code, city, country and timezone |
| `/api/airlines` | Airline name, IATA code and country |
| `/api/aircraft` | Registration, manufacturer/model, capacity and airline |
| `/api/gates` | Gate number, terminal and airport |
| `/api/flights` | Flight number, airline/aircraft/airport relationship IDs, UTC timestamps, status and nullable gates |

The connected management pages use the corresponding CRUD endpoints and real numeric IDs returned by the API. Public boards read airport and flat flight collections, filter by origin/destination IDs and sort by schedule. Unexpected legacy response shapes are rejected. The backend remains authoritative for validation, relationships, scheduling constraints and deletion conflicts. Unassigned gates are displayed explicitly.

Create/edit forms validate required data and relationship selections, preserve usable error feedback, and confirm deletion. A referenced parent such as Air Canada may be rejected and must remain in the list. Use disposable records for manual CRUD; preserve demonstration records.

## Authentication

Login posts username/password to `<VITE_ADMIN_API_BASE_URL>/auth/login`. The client expects an access token, Bearer type and expiry; the lifetime is limited to the returned value up to 900 seconds. Credentials are configured in the backend and shared privately.

JWTs stay only in module memory, never browser storage, URLs or logs. Reload, logout, expiry or a 401 ends the session and discards unsaved forms; navigation within the session retains it. A 403 remains a permission error. Password fields clear after login attempts.

Authenticated writes are constrained to the configured administration API root. Public reads send no token; requests omit cookies and reject redirects. Remote login requires HTTPS; loopback HTTP is allowed for local development. The server validates signatures and permissions; the frontend gate is not the security boundary. There is no refresh-token flow.

Never put passwords, JWT secrets or provider keys in `VITE_*` variables, screenshots, recordings, traces or the repository. Those environment values are public browser configuration.

## Interface and data sources

The default routes use the approved green Sky Link identity, original emblem with Sky in green, `#F5F7F6` header/background, shared navigation icons, sticky header and responsive boards. Airline identities and status text remain readable without relying on color alone.

Scheduled/arrived use green badges, delayed amber, cancelled red, boarding blue and departed light blue; unknown values are neutral. Badges size to text. Narrow flight panels become labelled cards instead of squeezing seven table columns. Known airline logos use an explicit name/code mapping, with a generic fallback for unknown or failed images.

| Feature | Source and behavior |
|---|---|
| Flight updates | Configured project `GET /api/flights`, refreshed every minute; up to eight demo records, not worldwide operational flight news |
| 24h weather | Open-Meteo hourly model forecasts near YYZ/DXB/FRA; refreshed every 30 minutes |
| Visitor clock | Browser timezone and compact abbreviation/offset; no geolocation or IP lookup |
| Schedules and forecast period | Explicit UTC, including full dates |
| Pause controls | Pause animation, not data retrieval |
| Reduced motion | Unanimated content in a bounded, keyboard-focusable scroll area |

Weather shows temperature range, maximum hourly rain probability, maximum hourly wind and mapped forecast conditions. These are forecasts, not airport instrument observations or aviation briefing products. Forecast requests specify 24 hourly values, GMT, Celsius and km/h; malformed/missing values are rejected. Weather calls carry no administrator credentials or keys. Attribution links to [Open-Meteo](https://open-meteo.com/); consult its [terms](https://open-meteo.com/en/terms) before changing usage.

Requests time out, avoid overlap, abort on unmount and pause retrieval in hidden tabs. Failed refreshes retain prior results as stale; initial failures show unavailable. No sample fallback is silently presented as live data. Aviationstack has not been enabled.

About us identifies the Semester 4 Final Sprint project and both developers. The illustrative domain, email and phone are plain-text academic demonstration contacts. The actual project link is Amplify. Social buttons are demonstration links.

Old connected/public `/preview/*` links redirect to canonical pages. The separate `/preview/admin-design/*` sandbox uses public reads and in-memory edits only; reset/reload discards changes and it performs no server writes. Historical `/admin/*` wireframes are temporary and network-isolated. Their behavior is not proof of connected administration persistence.

## Local development and Docker

Use Node.js 24. The [README](../README.md) contains the normal clone, configuration and test commands. The two public API roots must target the same final backend. Restart Vite after environment changes. Use port 5173 unless backend CORS is updated. Stop the existing Vite process before launching another; do not bypass its project lock to run duplicates.

| Service | Local address |
|---|---|
| React/Vite | `http://127.0.0.1:5173` |
| Final backend | `http://localhost:8081/api` |
| Backend health | `http://localhost:8081/actuator/health` |
| Final Docker MySQL mapping used during integration | Host 3308 |
| Frontend Docker | `http://localhost:8088`, container 8080 |

Frontend Compose starts the frontend only. The backend/database must already be running. NGINX defaults to `API_UPSTREAM=http://host.docker.internal:8081`; an alternate upstream is a service root without `/api`. A healthy frontend container proves serving readiness, not database health.

For historical midterm isolation only:

```bash
bash scripts/start-mysql-dev.sh
bash scripts/start-legacy-api.sh
```

The helper database uses MySQL 8.4 on loopback 3307, database `flight_network`, app user `flight_dev`, and generated credentials in ignored `.env.mysql-dev`. The launcher overrides that legacy API process without changing source or the existing 3306 database. Do not reuse the localhost JDBC TLS settings in AWS.

```bash
docker compose --env-file .env.mysql-dev -f compose.mysql-dev.yaml stop
```

The named volume retains data. Keep the generated credentials file; editing it does not reset passwords in an initialized volume. Do not delete volumes to troubleshoot authentication or blindly enable non-idempotent seed inserts.

## Testing and acceptance

Routine commands:

```bash
npm ci
npm run lint
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser fixtures expect both build API roots to be `/api`. In PowerShell set `$env:VITE_API_BASE_URL='/api'` and `$env:VITE_ADMIN_API_BASE_URL='/api'` before building. Installed Chrome can be selected with `PLAYWRIGHT_CHANNEL=chrome`. The optional `SKYLINK_LIVE_API=1` scenario requires separately configured real services; it is not routine CI.

The documented implementation has 181 unit/component tests. A prior reviewed coverage run reported 95.13% lines and 82.41% branches; these figures describe that frontend run, not Java or infrastructure coverage. GitHub Actions runs lint, coverage, build, audit, browser checks and Docker smoke testing, retaining coverage/browser artifacts. MySQL CI separately verifies authenticated access and restart persistence in an isolated disposable database.

| Evidence | Recorded outcome and limits |
|---|---|
| Local five-entity CRUD, reload/re-login, cancellation and deletion | Passed, Feras-confirmed against the final Docker API |
| Public flight propagation after status update/deletion | Passed, Feras-confirmed |
| Referenced Air Canada deletion | Rejected, company retained; screenshot shows generic conflict, not an independently measured HTTP status |
| Local container restart retention | Passed, user-confirmed; not volume deletion or backup restore |
| Cloud login, five CRUD flows, reload retention and sign-out | Passed, Feras-confirmed |
| Canonical direct routes | Arrivals/About/Documentation independently passed direct opening and reload without trailing slash |
| Responsive and reduced-motion regressions | Fixture/browser-emulation checks; static photos do not prove animation |
| Cloud restart/backup recovery, timed live token expiry, full accessibility audit | Not established by these results |

Earlier failures and pending plans remain in Git history, including the initial login 401 followed by successful Feras login and later canonical-route 404 fixes. Do not present fixtures as database or AWS evidence, or older test counts as the final suite.

For future manual checks, record tester, time, environment, source commits, expected/actual outcome and evidence. Check empty login, keyboard navigation, mobile layout, search, temporary create/edit/delete and reference rejection. Do not expose passwords or tokens.

## AWS operations

The preserved submission deployment uses the identifiers below. Source `amplify.yml` builds `dist` with Node 24 and both HTTPS API roots; it does not apply console rewrite rules. Hosting rules must be saved in Amplify itself. Canonical SPA paths rewrite to `/index.html` with status 200; keep static asset requests and backend configuration intact.

Changing README or this guide does not request a new deployment. The production branch remains `chore/amplify-cloud-deployment` in Darrell's fork. Do not change AWS settings or redeploy during submission freeze without team coordination. HTTPS/CORS, EC2/RDS, secrets and cloud operations are Darrell's responsibility.

## Release and submission record


### Submission baseline and repository integration

The complete application and screenshot evidence are integrated through [PR #34](https://github.com/feraszen/flight-system-frontend/pull/34), merged at `7b887cfb423d7f8108da8534f15c16a8ca07f944`. Feras explicitly authorized that merge without waiting for teammate review; no formal teammate approval is claimed.

At final verification, both frontend main branches resolved to the submission baseline `9641bfdbf103efff050af93e5b4f61ae77a109cb`. [Frontend CI #95](https://github.com/feraszen/flight-system-frontend/actions/runs/48924711295) completed successfully on that exact commit: quality, coverage, build, dependency audit, browser tests and Docker smoke checks passed. [CI #92](https://github.com/feraszen/flight-system-frontend/actions/runs/48923418525) and [MySQL authentication/persistence #8](https://github.com/feraszen/flight-system-frontend/actions/runs/48923418480) passed on the preceding integration commit.

Subsequent documentation commits have separate Actions results. They do not replace the preserved production identifiers or imply the two repositories remain synchronized after this documentation-only update.

### Production release — Deployment 8

| Field | Recorded value |
|---|---|
| Website | https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/ |
| Deployed frontend SHA | `f17782c2aae73a7e28b1208faba66b1e5a29bdc2` |
| Backend EC2 source SHA | `224ab90d8c8328ec4bbace30edc9f35cf039a614` |
| Amplify deployment ID | **8** |
| Status | **SUCCEED** |
| Completed | **December 11, 2026, 22:10:38 UTC** |
| Deployment branch | `chore/amplify-cloud-deployment` in Darrell's frontend fork |

Darrell supplied the production identifiers and confirmed the deployment branch matches the Amplify frontend SHA. His console screenshot supports the Amplify SHA, deployment ID, success and completion timestamp. The backend EC2 SHA is attributed to his confirmation; EC2 was not independently inspected.

The official repository baseline differs from the deployed frontend SHA. Preserve both identifiers separately. Deployment 6 and the recording's visible Deployment 7 remain historical records. This documentation change does not modify source behavior, backend/database configuration, AWS settings or the deployment branch, and requests no new deployment.

### Approved demonstration

[Watch the approved Sky Link demo video](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing).

Darrell recorded the demonstration on a version described by Feras as stable. Feras approved it and confirmed the shared link works. Anonymous/instructor access and correspondence between the Drive upload and local recording have not been independently established. The supplied local recording is approximately 41:25, 853×480, with an audio track. A visual review sampled frames; audio was not evaluated. Approval is Feras's decision.

### Completed screenshots

Feras confirmed saving, organizing, sending and reviewing screenshots 01–18. The [18 original images](#screenshot-evidence) are included in main and in the dated individual submission package; the CSV capture register is supplied in the submission package. Coverage includes public pages, empty login, dashboard, five management pages, referenced-delete rejection and mobile layouts.

The register matches all 18 filenames and records image dimensions and SHA-256 fingerprints. Exact capture timestamps and the historical release associated with each image remain unknown where marked. Do not assign Deployment 8 to earlier captures or the recording retrospectively. Static screenshots cannot establish ticker animation, every CRUD operation or server restart recovery. Image pixel dimensions are not verified CSS viewport sizes.

Feras confirmed reviewing the final Word document and images. The [screenshot task](https://trello.com/c/fpXW15kB/19-final-cloud-screenshots-feras) is completed. The individual reflection is intended for Teams submission and is not published in this repository.

### Acceptance and remaining submission action

Canonical Arrivals, About us and Documentation passed independent direct opening and browser reload without trailing slashes. Feras confirmed cloud login, CRUD/reload flows, board propagation, referenced-record protection and sign-out. Darrell reports seven tested routes returned HTTP 200. The earlier `/arrivals/` trailing-slash failure was not independently retested during final verification; no additional variant coverage is claimed.

The [release tracking task](https://trello.com/c/CtY7GIBQ/21-final-cloud-routing-and-release-freeze-darrell-feras) is completed with the final-main CI and Darrell-confirmed release identifiers recorded. Preserve the agreed cloud version.

Each student must still check instructor access, attach the required individual document/evidence to Teams and confirm **Turned in**. Uploading attachments alone does not establish submission. Feras supplied a screenshot showing Teams attachments; no final Turned in confirmation has been supplied.

### Record history

- December 11, 2026: recorded video approval, screenshot delivery and then-pending release checks.
- December 13, 2026: replaced superseded pending-main/release statements with verified PR #34 integration, CI #95, Deployment 8 evidence and completed screenshot/release tasks. Historical capture and route-variant limitations are retained.

## Screenshot evidence

All 18 original images remain in `docs/evidence/cloud-screenshots`. The CSV capture register and TXT inventory checklist in the dated individual submission package record filenames, dimensions, fingerprints and unresolved metadata; they are not repository files. Do not replace unknown capture times with app Updated/Loaded timestamps or assign Deployment 8 retrospectively.

| # | Screenshot |
|---|---|
| 01 | [Home](evidence/cloud-screenshots/01-Public/01-home.png) |
| 02 | [Arrivals](evidence/cloud-screenshots/01-Public/02-arrivals.png) |
| 03 | [Departures](evidence/cloud-screenshots/01-Public/03-departures.png) |
| 04 | [About us](evidence/cloud-screenshots/01-Public/04-about-us.png) |
| 05 | [Documentation](evidence/cloud-screenshots/01-Public/05-documentation.png) |
| 06 | [Login](evidence/cloud-screenshots/02-Administration/06-login.png) |
| 07 | [Dashboard](evidence/cloud-screenshots/02-Administration/07-dashboard.png) |
| 08 | [Airports](evidence/cloud-screenshots/02-Administration/08-airports.png) |
| 09 | [Airlines](evidence/cloud-screenshots/02-Administration/09-airlines.png) |
| 10 | [Aircraft](evidence/cloud-screenshots/02-Administration/10-aircraft.png) |
| 11 | [Gates](evidence/cloud-screenshots/02-Administration/11-gates.png) |
| 12 | [Flights](evidence/cloud-screenshots/02-Administration/12-flights.png) |
| 13 | [Referenced deletion rejected](evidence/cloud-screenshots/03-Validation/13-referenced-delete-rejected.png) |
| 14 | [Phone Home](evidence/cloud-screenshots/04-Mobile/14-mobile-home.jpg) |
| 15 | [Mobile administration](evidence/cloud-screenshots/04-Mobile/15-mobile-administration.png) |
| 16 | [Mobile airlines](evidence/cloud-screenshots/04-Mobile/16-mobile-airlines.png) |
| 17 | [Mobile arrivals](evidence/cloud-screenshots/04-Mobile/17-mobile-arrivals.png) |
| 18 | [Mobile departures](evidence/cloud-screenshots/04-Mobile/18-mobile-departures.png) |

## Team workflow

Keep frontend and backend repositories separate. Link work to [Trello](https://trello.com/b/WACY6XOu), use short-lived branches and PRs, explain the concrete result and API dependencies, and obtain teammate review with passing Actions before merging. PR #34's owner-authorized review exception is historical, not a standing approval.

A useful PR description states the problem, resulting behavior, linked task, validation and material limitations. Check README/current guide when setup changes. Never commit real environment files, credentials, node_modules, dist or raw browser traces. Git history preserves earlier plans and evidence without keeping duplicate current documents.

## Asset provenance


Original PNG assets were retrieved without alteration from Kiwi.com's airline image service:

| Airline | Code | Source |
|---|---|---|
| Air Canada | AC | https://images.kiwi.com/airlines/64/AC.png |
| Lufthansa | LH | https://images.kiwi.com/airlines/64/LH.png |
| Emirates | EK | https://images.kiwi.com/airlines/64/EK.png |
| WestJet | WS | https://images.kiwi.com/airlines/64/WS.png |
| Porter Airlines | PD | https://images.kiwi.com/airlines/64/PD.png |
| Air Transat | TS | https://images.kiwi.com/airlines/64/TS.png |
| Sunwing Airlines | WG | https://images.kiwi.com/airlines/64/WG.png |

Logos remain their owners' trademarks and identify airlines in the academic demonstration; no affiliation, endorsement or commercial licence is claimed. The source URLs record provenance, not a grant of rights. Refer to airline brand policies before external reuse. Images are self-hosted so visitors do not contact the image supplier.


## Consolidation history

- December 13, 2026: consolidated 35 secondary Markdown files into this guide, including contribution/PR guidance, while retaining the main README and all repository screenshot images. The CSV/TXT capture records remain in the individual submission package. Superseded proposals and historical pending states remain in Git history. No application, API, workflow or deployment configuration change is included.
