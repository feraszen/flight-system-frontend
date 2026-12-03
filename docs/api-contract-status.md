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

## Published final-sprint proposal — December 3, 2026

Darrell has published [docs/api-contract.md](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS/blob/main/docs/api-contract.md), blob `164d297e74a161f074d4af71c7b2f2bd2762d133`. The connected airport page implements its Airport CRUD fields and HTTP behavior. See [configuration, tests and remaining integration work](airport-api-integration.md). Contract team review, the actual local final-API URL and real database verification remain pending. The legacy public board is intentionally separate.

## Remaining coordination

- Confirm the final backend startup URL/port and review the published contract together.
- Approve CRUD request/response examples for Airport, Airline, Aircraft, Gate and Flight.
- Confirm IDs, required/optional fields, response status codes and errors.
- Confirm flight number, departure/arrival timestamps and time-zone rules, status values and allowed transitions.
- Confirm arrival/departure filters, sorting and pagination shapes.
- Confirm airline/aircraft and airport/gate relationships and conflict behavior.
- Agree CORS for the Amplify origin and local development; agree how administration writes are protected during public deployment.

## Verified legacy flight read contract

`GET /api/flights` returns an array with numeric `id`, `departureAirport` and `arrivalAirport` objects (`id`, `code`, `name`), and an `aircraft` object (`id`, `type`, `airlineName`). The current frontend validates this shape and filters arrival/departure airport IDs locally. It uses the selected airport to display the other end of the route, airline and aircraft. Passenger details returned by the legacy API are not rendered on the public board.

This is a verified compatibility slice of the existing API, not approval of Darrell's final sprint contract. Legacy records have no flight number, scheduled times, status or gates. The UI labels database IDs as `Record #...` and does not invent unavailable fields. There is no date filter or claim of a live airline feed.

The public UI does not fabricate records or silently switch to mocks when a request fails. Airport has a separate connected CRUD implementation; the other four connected entity workflows remain pending. Sample design previews do not count as database CRUD evidence.

## Proposed administration design

The five forms in [admin-design.md](admin-design.md) remain isolated sample workflows. `/management/airports` is a separate final-contract client with real HTTP writes when explicitly configured. Real backend persistence has not yet been verified in this increment.
