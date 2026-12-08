# Proposed PR: Establish React frontend with airport selection and CI

The final sprint needs a separate React frontend. This change establishes a runnable Vite app with arrivals/departures/admin navigation and an airport selector backed by `GET /api/airports`. It handles loading, empty results, connection failures and retry without substituting mock data in production.

The management sections are explicitly planned. Flight retrieval and CRUD await the agreed final sprint API contract; this PR does not claim those features or AWS integration are complete.

Verification: clean npm install; warning-free lint; 17 passing unit/component tests; production build; zero high-severity audit findings; three passing Chrome browser scenarios using intercepted fixtures. The Windows preview-server teardown workaround is documented. Workflow configuration runs equivalent checks on PR/feature pushes and uploads coverage/browser artifacts.

Links: Trello foundation cards 02, 07, 08, 10 on https://trello.com/b/WACY6XOu.

Reviewer: Darrell. Merge only after reviewing the implementation and seeing successful remote GitHub Actions. Branch protection settings still need configuring. Evidence is recorded in docs/evidence/2026-12-02-foundation.md.
