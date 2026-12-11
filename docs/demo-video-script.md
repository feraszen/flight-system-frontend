# SkyLink demo video script

## Approved recording — December 11, 2026

[Watch the approved SkyLink demonstration](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing).

Darrell recorded the video; Feras approved the existing recording and confirmed the shared link works. The local recording is approximately 41 minutes 25 seconds, 853×480, with an audio track. Assistant review sampled frames across the recording; audio was not evaluated. Approval does not imply every requirement was independently verified from the video. See [submission evidence](submission-evidence.md) for release identity and remaining gates. The preparation and suggested timing below are historical planning, not a requirement to re-record the approved video.

## Final cloud recording ownership — December 9, 2026

**Darrell records the demonstration video; Feras captures the final screenshots.** Deliverables remain pending. Use the [cloud website](https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/) and actual deployed airport choices/records. Deployment 6 frontend SHA reported and GitHub merge verified: `0fed6658479bf5cc6c29ce9a781f7b02d26a0542`. Record any replacement deployment and the final backend SHA before recording.

Feras confirmed cloud login, all five CRUD/reload flows, public-board propagation, referenced-delete rejection and logout. Direct public-route 404s remain a separate release gate pending Amplify rewrite application and retest. See [December 9 acceptance](cloud-acceptance-2026-12-09.md). Finish that gate before capturing final submission evidence; no new feature work is needed for the recording.

Use disposable records for any recorded writes, retain original demonstration data, and show successful authentication without recording credential entry or JWTs. Demonstrate Home/About, boards, five management pages, CRUD persistence, reference protection, sign-out and mobile tickers. Use each developer's accurate role when narrating. The older local preparation/data/count examples below are historical alternatives; do not present their airport IDs/counts as current RDS data.

Suggested duration 7–9 minutes; confirm the assignment's exact limit before recording. Use actual results on recording day. If AWS is pending, label the recording a local integration demo and record the cloud segment later.

## Preparation

JWT update: open `/management/airports` and sign in with the locally configured administrator credentials before the CRUD segment. Keep the password/token out of the recording; show only successful sign-in and session controls. Reload requires signing in again. Include Sign out and demonstrate public boards remain accessible. See [authentication acceptance](admin-auth-integration.md); do not present pre-JWT manual checks as authenticated acceptance.

Record frontend and backend commits with `git rev-parse HEAD`. Start the existing backend using `docker compose --env-file .env -p skylink-final up -d --build`, wait for health, then start React using `npm run dev` in the frontend repository. Confirm YYZ/DXB/FRA and four demo flights; do not blindly reseed existing data. Prepare a disposable airport with a unique code. Close `.env`, credentials and personal windows. Do not delete database volumes.

| Time | Screen and action | English narration |
|---|---|---|
| 0:00–0:40 | Architecture and two repositories | “SkyLink manages airports, airlines, aircraft, gates and flights. I built the React interface; Darrell built the Spring Boot API and deployment infrastructure. The API persists records in MySQL.” |
| 0:40–1:50 | Arrivals/departures and airport selector | “These are actual final API records, filtered by airport IDs. Scheduled times are labelled UTC.” Show YYZ 2/1, DXB 1/2, FRA 1/1 only if the four-flight data still matches. |
| 1:50–3:10 | Connected airport CRUD | Create disposable airport, edit its name, reload, cancel deletion then confirm. “Reload demonstrates persistence beyond the browser session. Deletion requires confirmation.” |
| 3:10–4:15 | Other administration pages and flight editor | “Aircraft belong to the selected airline; gates belong to their airports. Relationships use actual API IDs.” Demonstrate invalid arrival before departure, correct it, then cancel without creating an unintended flight. |
| 4:15–5:00 | DEMO103 status propagation | Set DELAYED, refresh YYZ departures and DXB arrivals, then restore SCHEDULED. “The administrative change appears on both boards after refresh.” |
| 5:00–5:40 | Referenced-delete protection | Attempt AC or YYZ deletion and show rejection and retained record. “The API prevents removing a resource that is still referenced.” Do not remove dependencies to bypass protection. |
| 5:40–6:20 | Narrow browser viewport | Show public board and connected flight form at 320/390px. “Tables become labelled rows and forms adapt to the screen.” Explain this is emulation if no physical device was tested. |
| 6:20–7:20 | Actions, tests, PRs and Trello | “CI checks validation, UI states and isolated browser workflows. Manual database checks are documented separately. We use branches, PR reviews and automated checks before merging.” Show actual run status; do not imply CI is teammate approval. |
| 7:20–8:20 | Docker and cloud evidence | Show container status and restart evidence. If deployed, show HTTPS website, API calls, access control and cloud records. Otherwise say “Local Docker integration is verified; AWS integration is pending.” |
| 8:20–8:40 | Closing | State completed work and remaining tasks from the actual tracker. |

Retain video link/file, date, both commits, Actions run link and supporting screenshots. Explain decisions in your own words. Never present fixtures as MySQL/AWS data or claim pending deployment is complete.
