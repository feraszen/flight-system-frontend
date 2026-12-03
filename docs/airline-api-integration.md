# Connected airline management

Route: `/management/airlines`, also linked from `/admin`. Uses the same explicit `VITE_ADMIN_API_BASE_URL=http://localhost:8081/api` configuration as the connected airport page. Restart Vite after changing `.env`.

Contract: `/airlines` with numeric IDs and writable fields `name`, `iataCode`, `country`. GET lists records, POST creates, PUT replaces all writable fields, DELETE removes by the actual returned ID. Forms trim text and uppercase the code. Server validation/conflict messages preserve the draft; referenced-delete errors preserve the row. Pending writes disable conflicting actions. No sample fallback is used. The isolated `/admin/airlines` design preview remains labelled and separate.

## Real-service manual checklist — pending

1. Add a disposable airline (e.g. ZZ / CRUD Test Airline / Canada), choosing a code not already present.
2. Refresh and reload; verify it remains.
3. Edit its name to Updated Test Airline, save and reload; verify the new name.
4. Cancel deletion and verify no removal; then confirm deletion and reload.
5. Submit a duplicate code and verify server error retention/retry. For an airline referenced by an aircraft, verify deletion is rejected without removing the aircraft.
6. Add demonstration airlines only after the disposable test: AC / Air Canada / Canada; EK / Emirates / United Arab Emirates; LH / Lufthansa / Germany. Reuse existing records rather than creating duplicates. Retain the actual returned IDs for aircraft assignment.

Unit/component and browser HTTP-fixture tests cover the new implementation. Fixture reload persistence is not real database evidence. Airport real-service tests were separately [confirmed by the user](evidence/2026-12-03-airport-manual-crud.md). Airline real-service CRUD remains pending execution.

## Task tracker

| Area | State |
|---|---|
| Airport local CRUD acceptance | User-confirmed pass; teammate PR review remains pending |
| Airline client/UI and automated checks | Implemented on feature/airline-api-crud; see PR checks |
| Airline real-service manual verification | Pending |
| Aircraft, Gate, Flight connected CRUD | Pending |
| Public board final-API migration / AWS | Pending |
