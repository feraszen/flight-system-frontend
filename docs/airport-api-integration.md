# Airport API integration

First final-contract vertical slice: `/management/airports`. The five `/admin` design previews stay available with temporary sample data. Public flight boards still use the legacy API; migration of their response shape is separate work.

Source: [Darrell's published proposed contract](https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS/blob/main/docs/api-contract.md), reviewed December 3, 2026, contract blob `164d297e74a161f074d4af71c7b2f2bd2762d133`. This frontend increment implements Airport request fields `name`, `iataCode`, `city`, `country`, `timezone`; numeric response `id`; GET collection; POST collection; PUT full replacement; DELETE by ID with 204. The client preserves 400 field errors and 409 conflict messages, rejects legacy response shapes, and does not send IDs in write bodies.

## Configure the final backend

Keep the existing legacy service separate. Set the ignored `.env` file's `VITE_ADMIN_API_BASE_URL` to the actual final API URL including `/api`. For example, **only if** Darrell's final API runs on port 8081:

```dotenv
VITE_ADMIN_API_BASE_URL=http://localhost:8081/api
```

Restart `npm run dev`; open `http://127.0.0.1:5173/management/airports`. Darrell must allow the frontend origin through `APP_CORS_ORIGINS` (including `http://127.0.0.1:5173` when using this URL). The setting is public, contains no password, and is separate from `VITE_API_BASE_URL`. Empty configuration disables the connected page. This switch is not access control; public deployment still requires the agreed backend admin protection or restricted demo access.

## Real-service acceptance scenario

Update December 3: Feras confirmed successful local create/read/update/cancel-delete/delete and browser reload checks. See [manual evidence](evidence/2026-12-03-airport-manual-crud.md). Real-service duplicate/reference rejection and container restart persistence remain separate follow-up checks.

1. Use a dedicated local test database and verify the configured final API URL.
2. Open the page; confirm airports come from GET, or a useful empty/error state appears.
3. Add an unused demo airport with all five fields; confirm POST 201, then refresh the list and reload the browser. The saved record must remain.
4. Edit its name; confirm PUT 200, reload and verify the change persists.
5. Submit a duplicate IATA code; confirm the server error appears and the draft remains. Fix it and retry.
6. Cancel deletion; verify no DELETE occurs. Confirm deletion for the disposable record; confirm DELETE 204 and absence after reload.
7. Try deleting an existing airport referenced by a gate/flight in that test database; expect 409 and a retained row. Do not remove the references merely to pass the test.
8. Stop the API temporarily; verify retry recovers without fabricated records. Check keyboard focus, mobile width, and disabled controls during a pending write.

## Automated evidence

`npm test`, `npm run lint`, and `npm run build` verify the source. For browser CRUD tests, explicitly build a test version with the intercepted API root:

```powershell
$env:VITE_ADMIN_API_BASE_URL='/api'
npm run build
$env:PLAYWRIGHT_CHANNEL='chrome'
npm run test:e2e
```

CI applies that environment value only to its browser-test build. The browser fixture simulates persistence across reload; it proves frontend HTTP behavior, **not** Spring Boot/MySQL or AWS persistence. Other previews assert zero API calls. Airport happy-path CRUD and reload evidence is recorded in the linked user-confirmed report. Remaining real-service error scenarios are listed above.

## Tracker

| Work | State |
|---|---|
| Airport final-contract client and connected UI | Implemented; awaiting teammate review |
| Unit/component and isolated browser verification | See PR/check results |
| Final-backend/MySQL CRUD verification | Happy-path CRUD/reload confirmed by Feras; real-service conflict/restart checks pending |
| Airline CRUD | Connected implementation prepared; real-service verification pending |
| Aircraft, Gate and Flight connected CRUD | Pending subsequent slices |
| Final public flight-board migration / AWS admin protection | Pending coordination with Darrell |
