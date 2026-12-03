# Final Sprint execution plan

Primary requirements: the uploaded Semester 4 Final Sprint assignment. Target: satisfy the Outstanding rubric through a working React/Spring Boot/MySQL application, Docker, AWS, tests, team contributions and evidence. No grade is guaranteed.

## Repository structure

```text
Backend repository (Darrell)
  main + short-lived feature branches + reviewed PRs + Backend CI
  Spring Boot / MySQL / Docker / EC2 / RDS

Frontend repository (Feras): flight-system-frontend
  main + short-lived feature branches + reviewed PRs + Frontend CI
  React / Vite / Amplify

Shared Trello board and an agreed API contract
```

The old API/CLI midterm repository stays available. A frontend branch inside that repository is not a separate frontend repository.

## Proposed domain

Airport, Airline, Aircraft, Gate, Flight. An airline owns aircraft; an airport has gates; a flight references an aircraft and departure/arrival airports and gates. Document exact cardinalities, optional gates, validation and timestamps with Darrell before building management forms.

Demonstration airports: Toronto Pearson (YYZ), Dubai (DXB), Frankfurt (FRA). Existing passenger itinerary examples belong to midterm data. Passenger CRUD and manual BST/sorting are not added as unverified final sprint requirements.

## Tracker index and checkpoints

The [Trello board](https://trello.com/b/WACY6XOu) is the source of task state. Status below describes this branch's deliverables and unresolved dependencies; it does not change Trello cards or mark work complete for the team.

| Stage | Owner | Linked cards / work | Acceptance and verification |
|---|---|---|---|
| Baseline and scope | Both | 01, 03, 04, 06 | Confirm backend repository/commit and deadline; review ERD against five entities. Existing Completed labels require evidence. |
| API contract | Darrell writes; Feras reviews | [05](https://trello.com/c/2B79rojN) | Push contract, agree examples and filters, review/merge PR. Blocked on final contract publication. |
| Frontend foundation | Feras; Darrell reviews | 02, 07, 08, 10 | This branch: runnable routes, responsive starter layout, airport API client, tests and CI configuration. Repository and PR #1 now exist; initial CI passed. Teammate review remains pending. |
| Backend verification | Darrell; Feras reviews | [12](https://trello.com/c/lWsI1xyw), [13](https://trello.com/c/1g7DpYti), [14](https://trello.com/c/hpOio1Jr), 09 | Preserve Maven/Postman reports; confirm actual assertions; pass PR CI. Trello reports 41 Maven tests and a separate 41-request Postman run. Not reverified here. |
| Version 0 | Both | Proposed new integration card | Local read-only slice verified: browser selects actual MySQL airports and filters real legacy flight records in all six combinations. Evidence in docs/evidence/2026-12-02-live-flight-board.md. Final scheduled-flight contract and CRUD still pending. |
| Docker | Darrell API/DB; Feras frontend | Proposed Docker/Compose card | Frontend image/Compose/NGINX configuration prepared on feature/frontend-docker; Compose validates. Local engine access denied to assistant; image/run verification pending. API/DB Compose remains Darrell's responsibility. |
| Early AWS | Darrell infrastructure; Feras frontend | 11 + deployment cards | RDS + EC2 HTTPS API + Amplify; repeat Version 0 using published URLs. |
| Airport CRUD | Feras UI; Darrell API | Proposed entity card | Create/read/update/delete from UI; persist and reload; test invalid input and references. |
| Airline CRUD | Feras UI; Darrell API | Proposed entity card | Same checks; complete before aircraft assignment. |
| Aircraft CRUD | Feras UI; Darrell API | Proposed entity card | Same checks; valid airline relationship and capacity validation. |
| Gate CRUD | Feras UI; Darrell API | Proposed entity card | Same checks; correct airport membership. |
| Flight CRUD | Both | Split create/list and update/delete if needed | Valid route/times/status/aircraft/gates, error handling and arrivals/departures refresh. |
| Final testing | Both | Proposed quality card | Unit/API/integration tests plus mobile/desktop/manual user stories on AWS. |
| Documentation and demo | Both, individual submissions separately | Proposed delivery card | README in each repo, accessible video, evidence, board/repo links and individual reflection. |

Checkpoints: local Version 0; AWS Version 0; five real CRUD flows; final demonstration rehearsal. Each checkpoint uses actual services, not only fixtures.

## Provisional days

1. Repositories, planning, contract, foundation and early infrastructure preparation.
2. First real frontend/API/MySQL integration and local Docker.
3. First AWS integration.
4. Complete core CRUD in small vertical slices.
5. Deploy the complete app and verify relationships/errors.
6. Tests, documentation, usability and fixes.
7. Video, verification of access, individual submissions.

Days are relative and require the real deadline. Review already completed work instead of rebuilding it. Add proposed tasks to Trello without duplicating current cards.

## Definition of done

December 3 integration update: Airport real-service manual CRUD passed per Feras; evidence in docs/evidence/2026-12-03-airport-manual-crud.md. Airline connected UI/client and automated verification are the next slice; real-service acceptance pending. PR review and AWS remain outstanding.

Small feature branch; meaningful test; clean build; successful CI; teammate review; updated documentation; evidence linked to the task. Retrospectives record an action, owner and due date, without personal blame.

## Administration design checkpoint - 2026-12-03

Card 08: five interactive sample form/table workflows and AD-01 through AD-13 scenarios prepared for review on feature/admin-design-preview. Actual CRUD integration and final contract-compatible fixtures depend on card 05.
