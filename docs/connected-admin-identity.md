# Approved administration identity — connected rollout

Owner: Feras / frontend. Branch: `feature/connected-admin-identity`, stacked after PR #21. Feras accepted the five-page design on 2026-12-08.

## What changes

The branded application's protected `/preview/management` area now uses the accepted sidebar, overview, snapshot metric cards, responsive forms/tables, airline logos and status badges. Existing `AirportManagement`, `AirlineManagement`, `AircraftManagement`, `GateManagement` and `FlightManagement` still use their real API adapters. No preview store is injected into connected routes.

- Open `/preview/management/airports` and sign in with the backend administrator account. Do not share its password or token.
- The sidebar's **Overview** opens `/preview/management`; the other five links remain in this protected route group.
- **Refresh dashboard** reloads all five GET collections. Counts are explicitly labelled snapshots and refresh on navigation; refresh after a save/delete to verify counts. Page-level **Refresh list** still reloads its persisted records.
- Failed dashboard collections show unavailable counts, not zeros or invented data. They do not replace the CRUD page's own retry/error behavior. Reads abort after 15 seconds or when unmounted.
- The workspace is rendered only after the existing AdminAccess session check. Sign-out, token expiry and browser reload retain the existing memory-only JWT behavior. No session/token is added to storage, logs or URLs.
- The authenticated fetch client, API request fields, backend authorization, CORS and delete rules are unchanged. A `branded` display prop adds logos/status badges without enabling preview mode.
- `/preview/admin-design/*` remains a separate, public, memory-only design sandbox. It cannot publish its local edits. The original `/management/*` routes retain their earlier layout and behavior.

## Start locally

Git Bash, in `flight-system-frontend` (stop another Vite process first):

```sh
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api npm run dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173/preview/management/airports`. This is connected administration: saves/deletes affect the configured backend. Use a new temporary test record for manual CRUD verification.

## Validation and release

Run lint, unit/component tests, build and browser checks. The connected browser scenario uses intercepted API fixtures and verifies sign-in gating, Bearer-authenticated POST/DELETE, API-save notices, refreshed counts, protected overview, responsive widths, logout and reload. It does not use real credentials or claim RDS persistence. Existing browser cases continue to cover navigation across all five connected pages.

Before deployment: teammate review, passing Actions, dependency-ordered merges, Darrell's separate Amplify preview, then cloud smoke testing. No automatic merge or AWS console change is part of this rollout.

| Task | State |
|---|---|
| Five-page design acceptance | Accepted by Feras |
| Apply identity to protected branded administration | Implemented |
| Keep API/session behavior intact | Automated checks |
| PR review and dependency merges | Pending Darrell/Feras |
| Amplify preview and real cloud smoke test | Pending after review |

Trello: https://trello.com/c/NqaWVTNv/18-sky-link-interactive-administration-redesign-five-management-pages

## Default-route promotion

The follow-up [default green routes](default-green-routes.md) promotes this connected layout to `/management/*` and redirects its old `/preview/management/*` links. Read that document for the current deployment paths.
