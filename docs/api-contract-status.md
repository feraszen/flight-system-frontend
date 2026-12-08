# API contract status

The current frontend implements Darrell's published [five-entity contract](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS/blob/main/docs/api-contract.md), originally read at blob `164d297e74a161f074d4af71c7b2f2bd2762d133`. That document still calls itself proposed. Darrell explicitly supplied runtime port 8081 and instructed integration; local DTO/service sources were also reviewed. Team PR review remains required.

## Current endpoints

- GET `/api/airports`: final Airport records with `id`, `name`, `iataCode`, `city`, `country`, `timezone`.
- GET `/api/flights`: final flat FlightResponse records with actual relationship IDs, `flightNumber`, UTC timestamps, status, airline/aircraft/airport descriptions and nullable gates.
- All five `/management/...` pages use the corresponding CRUD endpoints. Exact DTO fields, numeric IDs and response shapes are validated; unexpected legacy responses are rejected.
- The public boards read the collections, filter by numeric origin/destination airport IDs and order by departure/arrival timestamp. The server also offers arrivals/departures endpoints; using those with pagination can be a future scaling increment.

Development `/api` proxies to `http://localhost:8081`. Public `VITE_API_BASE_URL` and explicit `VITE_ADMIN_API_BASE_URL` must both target the final API. CORS allows local 5173 origins per Darrell; deployed origins/admin protection still need verification.

## Acceptance evidence

Feras confirmed real local manual CRUD/reload/cancel-delete for Airport, Airline, Aircraft, Gate and Flight, plus retained demo records. These are user-executed checks, not assistant HTTP captures. Public-board migration is implemented and fixture-tested; its actual-service verification is separate. No AWS, restart persistence or real reference-conflict evidence is inferred from browser reload alone.

## Legacy history

Earlier increments read the midterm API on 8080 (`code`, nested departureAirport/arrivalAirport/aircraft and Record IDs). That implementation and its evidence remain in previous Git commits and docs/evidence/2026-12-02-live-flight-board.md. It is not the current public-board contract; do not point this version at that API. The old API/database source was not modified by this migration.

## Remaining work

Review and merge dependent PRs; verify final public boards against actual services, real conflict/reference errors and container restart persistence; configure/verify AWS HTTPS, CORS and admin access; complete deployment/demo evidence.