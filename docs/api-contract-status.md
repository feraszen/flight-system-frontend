# API contract status

Status: final sprint contract not yet approved. This document records verified compatibility, not a replacement contract for Darrell's work.

## Verified source

User-provided current project: [Flight-Airport-Passenger-Management-System](https://github.com/feraszen/Flight-Airport-Passenger-Management-System), commit `15755b282d01234785746e8858f28c778b4170d7`.

The repository currently contains the midterm Java API and CLI. `AirportController` defines `GET /api/airports`, returning an array of Airport entities. Airport includes numeric `id`, `name`, `code`, and `city`. The UI consumes only `id`, `name`, and `code` and rejects incompatible payloads.

Example test fixture (not live backend evidence):

```json
[{ "id": 1, "code": "YYZ", "name": "Toronto Pearson International Airport" }]
```

The frontend uses an environment-based API root and appends `/airports`. Development defaults to `/api`, proxied by Vite to `http://localhost:8080`. Production must use an HTTPS API root or an explicitly configured same-origin proxy.

## Needed from Darrell before substantial integration

- Push the final sprint implementation and `docs/api-contract.md`; identify the agreed branch/commit and open a PR.
- Approve CRUD request/response examples for Airport, Airline, Aircraft, Gate and Flight.
- Confirm IDs, required/optional fields, response status codes and errors.
- Confirm flight number, departure/arrival timestamps and time-zone rules, status values and allowed transitions.
- Confirm arrival/departure filters, sorting and pagination shapes.
- Confirm airline/aircraft and airport/gate relationships and conflict behavior.
- Agree CORS for the Amplify origin and local development; agree how administration writes are protected during public deployment.

The UI does not fabricate flight records or silently switch to mock data when a server request fails. Arrivals/departures routes currently provide navigation and airport selection; flight retrieval and all CRUD remain pending. Five planned management sections do not count as implemented CRUD.
