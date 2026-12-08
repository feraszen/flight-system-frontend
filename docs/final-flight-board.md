# Final API public-board migration — December 3, 2026

Arrivals `/` and departures `/departures` now use the same final backend as connected administration. Vite proxies `/api` to 8081; both browser API roots should target that backend. Existing `.env` files must be updated/restarted; the local ignored public URL was updated to `http://localhost:8081/api`. No secrets were added to tracked files.

The public client reuses the final Airport/Flight validators. It reads GET collections, filters by destinationAirportId for arrivals and originAirportId for departures, and sorts a copy by the appropriate timestamp. Shows actual flightNumber, other airport code, airline, aircraft model, arrival/departure gate, status and explicitly labelled UTC date/time. Null gates show Unassigned. No legacy fallback or fabricated status/time. Refresh retrieves current records; failed loads retain error/retry behavior. Production does not import test fixtures.

The frontend Docker build now configures both roots as `/api`, with host upstream 8081 by default. Its internal NGINX port remains 8080. This does not change Darrell's backend container port or old midterm services. The CI fixture was migrated to the final airport DTO.

## Local automated evidence

- 126 unit/component/model tests passed; existing state/error/refresh coverage was migrated to final DTOs and expanded with six airport/direction counts, sorting, UTC, status and optional gates.
- Lint and production build passed; Compose configuration validates.
- Chrome: 13 isolated browser scenarios passed, 1 optional actual-service test skipped. New board checks cover six counts, refresh after changed API status, no write requests/page errors and viewport fit at 1280/876/390 pixels. Screenshots attached to Playwright reports were visually reviewed.
- Existing CRUD browser checks remain passing. Fixture screenshots may show simulated CANCELLED/DELAYED records; they are not the user's actual demo statuses.

## User-confirmed real-service evidence

Feras confirmed successful Flight CRUD/reload/cancel-delete and then successful saving/reloading of all four demonstration flights, after previously confirming the other four entities. This is user-executed local final API/Docker MySQL evidence, not assistant HTTP capture, AWS evidence, or proof of persistence across container restart.

## Actual public-board acceptance

Feras subsequently confirmed “نجحت” after being asked to check both boards and all six airport/direction counts below. Record this as successful user-executed local acceptance. Before the computer-use tool stopped, the assistant also observed actual YYZ/DXB/FRA arrival rows and FRA departure rows in the running browser. It did not finish independently observing the other two departure selections. Actual API schedules differed from proposed fixture dates and were displayed without overwriting them.

Start the final backend and Vite; restart Vite after environment changes. Confirm:

| Airport | Arrivals | Departures |
|---|---:|---:|
| YYZ | 2 | 1 |
| DXB | 1 | 2 |
| FRA | 1 | 1 |

Counts apply to the agreed four demo flights only; additional records can change them. Additional real-service checks still to record separately: edit a disposable flight status in `/management/flights`, return to the board and refresh, verify the persisted change, then restore it. Real outage/retry, reference conflicts, container restart and AWS behavior are not inferred from the user's count confirmation. Automated fixture coverage of refresh/errors/mobile is recorded above.

The opt-in actual API browser test now targets 8081 and final DTOs, performs GET only and compares visible counts/flight numbers against responses. Run with `SKYLINK_LIVE_API=1` when actual API and Vite are reachable. CI deliberately uses isolated fixtures.

Next: dependency-ordered PR review/merge, remaining real refresh/reference/conflict checks, AWS HTTPS/CORS/admin protection and final demo evidence.


## Subsequent container-restart persistence check — passed (user-confirmed)

Feras ran `docker compose --env-file .env -p skylink-final restart` against the existing backend/MySQL containers. The supplied log shows MySQL ready for connections, HikariPool connection established, and the backend Started message after restart. After being asked to check health and retained records, Feras explicitly confirmed success. Record local data retention across this container restart as passed, based on supplied logs plus user confirmation. This is distinct from the earlier browser-reload tests.

This does not establish persistence after volume removal, a clean-machine restore, backup recovery or AWS deployment. No destructive volume operation was requested or performed. Remaining work: teammate PR review/merge, additional real reassignment/duplicate/error scenarios, AWS integration and delivery evidence.


## Subsequent status-refresh and referenced-delete checks — passed (user-confirmed)

Feras confirmed the requested real-service test: set DEMO103 from SCHEDULED to DELAYED, save, refresh YYZ departures and DXB arrivals, then restore SCHEDULED and refresh again. Record status propagation from connected administration to both public boards as passed based on the user's confirmation.

Feras also confirmed each requested referenced-delete check, followed by cancel/reload and verification that the record remained:

| Attempted deletion | Existing dependency | Outcome reported |
|---|---|---|
| Air Canada (AC) | Aircraft | Rejected; company and aircraft retained |
| Toronto Pearson (YYZ) | Gates/flights | Rejected; airport retained |
| DEMO-AC1 | Flights | Rejected; aircraft retained |
| YYZ terminal 1 gate A1 | Flights | Rejected; gate retained |

The user supplied the general message “Duplicate value or record referenced by another resource.” for the company deletion attempt. The association with reference protection follows the attempted delete and known dependencies; the message alone does not distinguish duplicates from references. HTTP status codes and SQL were not independently captured, so no measured 409 assertion is claimed here. These are user-executed manual checks, separate from intercepted automated tests. No dependent records were intentionally removed to bypass the rejection.

Additional live reassignment restrictions, duplicate-create handling, outage recovery, deployment access control, AWS validation, reviews and final delivery remain separate work.
