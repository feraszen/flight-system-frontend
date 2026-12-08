# Interactive administration design preview

Branch: `feature/admin-all-pages-preview`, stacked on `feature/admin-design-preview-v2` (PR #20). The overview/airport direction was accepted by Feras; this follow-up extends the same identity to all five management pages before changing connected administration.

## Open

From this repository in Git Bash:

```sh
npm ci
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api npm run dev -- --host 127.0.0.1 --port 5173
```

Use port 5173: the agreed backend CORS origins include localhost:5173 and 127.0.0.1:5173. Stop any existing dev server with Ctrl+C before launching another one. If a Vite project lock names a process, stop that project server rather than bypassing its lock.

| Page | Local route |
|---|---|
| Overview | `/preview/admin-design` |
| Airports | `/preview/admin-design/airports` |
| Airlines | `/preview/admin-design/airlines` |
| Aircraft | `/preview/admin-design/aircraft` |
| Gates | `/preview/admin-design/gates` |
| Flights | `/preview/admin-design/flights` |

No administrator password is needed for the design preview: it only reads existing public GET collections. Real administration remains protected at `/preview/management/*`, reached through the separate **Open connected administration** link. The main header's Administration link still opens that protected area.

## Behavior and boundaries

- Shared forest green/white identity, compact sticky header, sidebar active state, responsive metric cards, airport directory and first four flight records. Airline logos above names and the existing colored flight status badges appear in the preview tables.
- Counts and initial records come from the configured API's five collections. Failed collections show unavailable, never invented counts or silent sample replacements. A page requiring an unavailable lookup remains unavailable. Reload retries the public reads and replaces local preview changes. Requests abort on unmount and after 15 seconds.
- Search, add, edit and delete reuse the current forms/tables with explicit `preview` copy and injected local adapters. The store contains no network/write client. No POST/PUT/DELETE requests are made by this preview. The existing connected defaults remain unchanged.
- All five adapters share one in-memory snapshot: a newly added airline can be assigned to a new aircraft; a new gate can be selected for a flight at its airport. Relationship labels resolve from current local records on listing. Metrics and overview update after local mutations. Navigation within the prototype preserves changes.
- Validation covers required fields, duplicate codes/registrations, positive capacity, available foreign IDs, aircraft/airline consistency, distinct flight airports, UTC schedule ordering and gate/airport consistency. This is a UI design prototype, not a reimplementation of every backend scheduling rule.
- Deletion rejects referenced airports, airlines, aircraft and gates. If a dependent collection is unavailable, deletion is conservatively rejected because references cannot be verified. Remove or reassign related local records before deleting their parent.
- **Reset local changes** restores all five collections from the last loaded snapshot. Reload, leaving the prototype or refreshing the browser discards edits. Nothing is saved to localStorage, MySQL or AWS. Notices explicitly say preview-only.
- No authentication/CORS/backend changes or production Amplify deployment. This preview does not prove connected CRUD, cloud persistence or security behavior.

## Task tracker and validation

Trello: https://trello.com/c/NqaWVTNv/18-sky-link-interactive-administration-redesign-five-management-pages

| Task | Owner / repository | Status |
|---|---|---|
| Overview, sidebar, metrics and airport prototype | Feras / frontend | Implemented; initial direction accepted |
| Extend identity and local CRUD to Airlines, Aircraft, Gates and Flights | Feras / frontend | Implemented |
| Shared local relationships, references and source failure handling | Feras / frontend | Unit/component checks |
| CRUD across pages, reference rejection, reset and GET-only requests | Feras / frontend | Playwright checks |
| Desktop/tablet/phone evidence for new pages | Feras / frontend | Screenshots at 1440/768/320px |
| User acceptance of all five pages | Feras | Accepted 2026-12-08 |
| Teammate PR review, dependency merges and Amplify preview | Darrell + Feras | Pending |
| Apply accepted layout to protected connected administration | Feras / frontend | Follow-up: [connected rollout](connected-admin-identity.md) |

Validation for this follow-up: `npm run lint`, 168 passing unit/component tests, and production build. The two prototype Playwright scenarios passed locally, including shared local CRUD across all five entities and responsive screenshots. The local Windows Playwright runner can remain open after reporting completed cases; GitHub Actions is the authoritative full-suite exit result.

GitHub Actions retains coverage, dependency audit, full browser evidence and Docker smoke testing. Fixture-based checks do not prove cloud writes or persistence; this prototype deliberately performs neither. Live user acceptance and teammate review remain separate evidence.
