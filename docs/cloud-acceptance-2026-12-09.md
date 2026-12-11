# Deployment 6 acceptance — December 9, 2026

December 11 evidence update: Feras confirmed sending the 18 screenshots to Darrell, approved the recorded video and confirmed its shared link works. See [approved delivery record](submission-evidence.md). The pending delivery labels below describe the December 9 state; this later update supersedes those labels only. Direct-route acceptance, reviewed main integration, final CI and exact release identity still need confirmation.

Darrell reported Amplify Deployment ID 6, SUCCEED, completed at 14:41:01 UTC on `chore/amplify-cloud-deployment`. GitHub independently confirms deployment PR dralodrec/flight-system-frontend#5 merged with SHA `0fed6658479bf5cc6c29ce9a781f7b02d26a0542`. The Amplify console/job was not independently inspected.

## Independent read-only cloud checks

- Root HTTP 200; backend `/actuator/health` HTTP 200 with status UP.
- About via internal navigation renders both founder names/roles, the academic notice, plain-text illustrative contacts (zero mailto/tel links), original logo asset and all five navigation icons. Desktop screenshot visually checked.
- At 390 and 320px, neither ticker overlaps the source heading/timestamp or pause control. No horizontal document overflow.
- Arrivals/departures load actual cloud airport choices without visible alerts. Administration displays the sign-in screen. No credentials entered and no cloud records changed.
- Direct `/about`, `/documentation`, `/arrivals` returned HTTP 404. Direct `/departures` and `/management/airports` returned 200. Nested-route acceptance therefore FAILED for the first three routes.
- Local captures/results: `test-results/cloud-acceptance-2026-12-09/` (ignored, not committed). These screenshots are evidence of this execution, not proof of authenticated CRUD or persistence.

## Feras's authenticated cloud acceptance

After the independent read-only checks above, Feras manually executed and confirmed the following against the cloud site, in the project conversation on December 9. These are user-reported manual outcomes, not automated API captures or independent assistant write tests. Deployment 6 is the reported release context; the live source SHA was not re-measured during each interaction.

| Scenario | Result |
|---|---|
| Administrator sign-in and dashboard display | Passed, Feras-confirmed |
| Airports: disposable create, edit, reload/re-login retention and delete | Passed, Feras-confirmed |
| Airlines: disposable create, edit, reload/re-login retention and delete | Passed, Feras-confirmed |
| Aircraft: disposable create, capacity edit, airline relationship retention and delete | Passed, Feras-confirmed |
| Gates: disposable create, edit, airport relationship retention and delete | Passed, Feras-confirmed |
| Flights: disposable create, status edit, reload/re-login retention and delete | Passed, Feras-confirmed |
| Flight status appears on both public boards; deleted temporary flight disappears after refresh | Passed, Feras-confirmed |
| Referenced airline deletion rejected; airline remains after refresh | Passed, Feras-confirmed |
| Sign out hides management actions; reload remains signed out; public boards still accessible | Passed, Feras-confirmed |

Retention here means reload/re-login persistence, not an RDS/EC2 restart, backup recovery or timed JWT expiry. No credentials or JWTs were collected. Actual temporary record IDs were not captured; suggested example names in the conversation are not asserted as independently observed records.

## Evidence ownership and remaining release gates

- **Feras:** capture final cloud screenshots (Home, Arrivals, Departures, empty login screen, five management pages, referenced-delete rejection and mobile layout). Screenshot delivery is pending; do not expose passwords, JWTs, environment files or developer storage panels.
- **Darrell:** record the demonstration video, capture the final frontend/backend source SHAs and deployment identifier, and provide the accessible video link/file. Video delivery and final backend SHA remain pending.
- **Routing:** PR #28 prepares the missing public rules. Applying them in Amplify and passing direct-link/reload checks remain pending confirmation; successful CRUD does not close this separate issue.
- Freeze the submission release after routing passes and the final identifiers are recorded. Capture final evidence against that version. No new screenshot/video delivery or route-fix success is claimed by this update.

## Rewrite handoff

`amplify-rewrites.json` was missing the three failing canonical routes. Added those and `/home` (the compatibility route) as explicit 200 rewrites to `/index.html`, retaining existing rules and leaving asset requests untouched. This file is a handoff artifact; committing it alone DOES NOT configure Amplify Hosting.

Darrell: review the correction, copy/import the updated rules into the actual Amplify application's rewrites/redirects settings while preserving other intentional rules, save and verify direct URLs and reloads. Record any new deployment/job identifier if a rebuild is performed. Authenticated CRUD/reload/reference acceptance is now Feras-confirmed above. Repeat the relevant smoke checks if another application version is deployed. Do not mark routing or the final submission complete until its remaining gates pass.
