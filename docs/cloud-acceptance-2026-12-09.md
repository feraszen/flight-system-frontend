# Deployment 6 acceptance — December 9, 2026

Darrell reported Amplify Deployment ID 6, SUCCEED, completed at 14:41:01 UTC on `chore/amplify-cloud-deployment`. GitHub independently confirms deployment PR dralodrec/flight-system-frontend#5 merged with SHA `0fed6658479bf5cc6c29ce9a781f7b02d26a0542`. The Amplify console/job was not independently inspected.

## Independent read-only cloud checks

- Root HTTP 200; backend `/actuator/health` HTTP 200 with status UP.
- About via internal navigation renders both founder names/roles, the academic notice, plain-text illustrative contacts (zero mailto/tel links), original logo asset and all five navigation icons. Desktop screenshot visually checked.
- At 390 and 320px, neither ticker overlaps the source heading/timestamp or pause control. No horizontal document overflow.
- Arrivals/departures load actual cloud airport choices without visible alerts. Administration displays the sign-in screen. No credentials entered and no cloud records changed.
- Direct `/about`, `/documentation`, `/arrivals` returned HTTP 404. Direct `/departures` and `/management/airports` returned 200. Nested-route acceptance therefore FAILED for the first three routes.
- Local captures/results: `test-results/cloud-acceptance-2026-12-09/` (ignored, not committed). These screenshots are evidence of this execution, not proof of authenticated CRUD or persistence.

## Correction and next steps

`amplify-rewrites.json` was missing the three failing canonical routes. Added those and `/home` (the compatibility route) as explicit 200 rewrites to `/index.html`, retaining existing rules and leaving asset requests untouched. This file is a handoff artifact; committing it alone DOES NOT configure Amplify Hosting.

Darrell: review the correction, copy/import the updated rules into the actual Amplify application's rewrites/redirects settings while preserving other intentional rules, save and verify direct URLs and reloads. Record any new deployment/job identifier if a rebuild is performed. Then repeat authenticated five-entity disposable CRUD/reference checks and reload persistence on this release. Do not freeze the submission version or mark all acceptance passed until routing and authenticated checks succeed.
