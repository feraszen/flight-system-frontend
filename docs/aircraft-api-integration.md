# Connected aircraft management

Route `/management/aircraft`, linked from `/admin`; uses `VITE_ADMIN_API_BASE_URL` (local final API: `http://localhost:8081/api`). Reads `/aircraft` and `/airlines`. Options use the actual numeric airline IDs returned by the server; no guessed IDs or sample fallback. An empty airline list blocks creation and links to airline management.

Writable fields: `registrationNumber`, `manufacturer`, `model`, numeric positive integer `capacity`, numeric `airlineId`. Responses also contain numeric `id` and `airlineName`. POST creates, PUT fully replaces writable fields, DELETE uses the returned ID. Server 400/409 messages preserve the draft or existing row. Backend reference restrictions remain authoritative.

## Real-service acceptance

December 3: Feras explicitly confirmed successful requested Aircraft create/read/update/reload/cancel-delete/delete tests on the local final backend. Real-service duplicate/reference conflict and container-restart tests remain separate follow-up checks. This is manual user evidence, not independent assistant execution.

1. Ensure at least one airline exists; use a disposable registration such as DEMO-TEST, manufacturer Boeing, model 737 MAX, capacity 180, and select the real airline from the dropdown.
2. Create, refresh and reload; verify registration, capacity and company remain correct.
3. Edit the model, save and reload. Try empty fields, zero/fractional capacity and duplicate registration; verify useful errors and no loss of the draft.
4. Cancel deletion, verify the record remains; then confirm deletion and reload.
5. Once a test flight references an aircraft, verify rejected deletion/reassignment keeps the record intact. Do not remove real references to make the check pass.
6. Retain demonstration aircraft only after testing: DEMO-AC1 / Boeing / 737 MAX / 180 / Air Canada; DEMO-EK1 / Airbus / A380 / 500 / Emirates; DEMO-LH1 / Airbus / A350 / 300 / Lufthansa. These are fictional demonstration records, not operational airline fleet data. Reuse existing records.

## Evidence and tracker

Airport and Airline local CRUD/reload/cancel-delete were manually confirmed successful by Feras in chat. These are user-executed checks, not independent assistant captures or AWS/container-restart evidence. Airport details: [manual report](evidence/2026-12-03-airport-manual-crud.md).

Aircraft unit/component and intercepted browser checks exercise payload types, actual-ID selection, required relationships, capacity, conflicts, reload and confirmation. Fixture reload is not real database persistence. Happy-path real aircraft acceptance was confirmed by Feras above. Gate real-service acceptance, Flight connected CRUD, final public-board migration, PR review and AWS verification remain pending.
