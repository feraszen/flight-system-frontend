# Administration design verification — 2026-12-03

Branch: `feature/admin-design-preview`, stacked on `feature/live-flight-board`.

Five proposed entity forms and searchable tables support temporary sample create/edit/delete. Shared sample relationships, required fields, duplicates, positive capacity, UTC chronology, gate membership and referenced-delete protection are covered. Review controls simulate loading, empty, list errors and rejected saves. Unknown routes render a safe not-found page.

Verified locally: 56 Vitest tests passed; lint and production build passed; Chrome Playwright 7 passed, 1 skipped. The skipped test is the opt-in developer-machine live API check, previously verified separately. Three new browser scenarios cover five responsive forms, sample CRUD/error recovery/reset, and flight chronology/gates. Administration tests assert zero API requests. No actual database writes or final API CRUD integration are claimed.

Manual scenarios: [AD-01–AD-13](../admin-design.md). Sample state resets on reload or leaving administration. Proposed DTOs and validation need review against Darrell's final contract.

![Airport desktop form](admin-airports-1280.png)

![Flight mobile form](admin-flights-390.png)
