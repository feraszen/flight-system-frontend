# Local real-service flight board — 2026-12-02

Branch: feature/live-flight-board, based on feature/local-mysql. No main merge or AWS deployment claimed.

## Verification

- TDD: new flight endpoint/board acceptance tests failed before implementation; 29 unit/component tests passed afterwards.
- `npm run lint` and `npm run build`: passed.
- Five Chrome browser scenarios passed locally: four isolated fixture-based scenarios and one opt-in actual-service integration scenario.
- Actual-service scenario: Vite 127.0.0.1:5173 → Spring Boot 127.0.0.1:8080 → developer's isolated MySQL database initialized earlier on port 3307. The running API returned the four user-created flight records.
- All six airport/direction combinations matched the records returned by the real API. No POST/PUT/DELETE requests were sent; no demonstration records were changed.
- Desktop 1280px and mobile 390px screenshots captured from actual records; no horizontal page overflow and no unhandled browser errors.
- Fixture scenarios also verify a flight-fetch failure/retry without disabling airport selection.

| Airport | Arrival record IDs | Departure record IDs |
|---|---|---|
| YYZ | 2, 4 | 3 |
| DXB | 3 | 1, 4 |
| FRA | 1 | 2 |

The UI displays route, airline, aircraft type and labelled database record ID only. Schedule, status, gates and airline flight numbers do not exist in the legacy response. Passenger personal details are not displayed.

## Reproduce

Keep actual API and Vite running; start a separate production preview first in restricted Windows sessions if automatic preview shutdown hangs.

```bash
npm test
npm run lint
npm run build
SKYLINK_LIVE_API=1 PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

CI runs four isolated browser checks and explicitly skips the opt-in developer-machine test; these have different evidence scopes. Check the PR's current workflow result before merging.
