# Final Sprint test acceptance register — December 3, 2026

December 9 cloud acceptance supersedes earlier pending authenticated checks for the reported Deployment 6 context: Feras confirmed administrator login/dashboard, all five disposable CRUD flows with reload/re-login retention, flight status/deletion propagation on the public boards, referenced-airline delete rejection/retention, and sign-out/reload/public access. These are user-executed results, not assistant write probes. Direct `/about`, `/documentation` and `/arrivals` reloads previously returned 404; applying the PR #28 rewrite handoff and retesting remain separate pending work. Final screenshots: **Feras**; demonstration video: **Darrell**. Neither deliverable is complete yet. See [Deployment 6 detailed evidence and limits](cloud-acceptance-2026-12-09.md).

December 8 About/identity update: the approved academic About us content and plain-text demo contacts have 181 passing unit/component tests, a successful production build, and five targeted browser scenarios with passing assertions. About screenshots cover 1440/768/390/320px. Shared header navigation and protected management routes were checked with fixtures; cloud deployment/acceptance of this specific update is pending. See [About identity evidence and deployment handoff](about-academic-identity.md).

December 7 cloud update: Feras confirmed AWS administrator login, all five disposable CRUD flows including reload/re-login checks, flight status propagation/removal on public boards, and referenced Air Canada deletion rejection with retention after refresh. SPA route HTTP 200 and static asset checks were independently verified after Darrell's rewrite fix. See [AWS acceptance](cloud-acceptance-2026-12-07.md) for scope and limitations. Cloud server restart/backup recovery and timed expiry remain separate.

December 4 update: Darrell added JWT protection. Earlier December 3 passes below predate authentication. Feras has now confirmed real sign-in, disposable CRUD for all five entities, flight-status propagation, sign-out/re-login/reload behavior and rejection of referenced Air Canada deletion with the company retained after refresh. [Administrator integration](admin-auth-integration.md) records detailed manual evidence and its limits. Timed expiry and cloud validation remain pending. The earlier assistant login probe returned 401 and is retained as historical evidence, superseded by later successful user login.

This register supersedes historical pending labels in manual-tests.md. Environment: final API localhost:8081, Docker MySQL host 3308, React/Vite. The midterm API on 8080 is separate. Passes below are Feras's manual confirmations and supplied screenshots/logs in the project conversation, not independent assistant HTTP captures. Exact commit pairs were not recorded during those manual executions.

| Scenario | Local result | Evidence / limitation |
|---|---|---|
| CRUD for Airport, Airline, Aircraft, Gate and Flight; reload; cancel and confirm deletion | Passed, user-confirmed | Connected `/management/*` pages; design previews are separate |
| Four demo flights and six public board counts | Passed, user-confirmed | YYZ arrivals/departures 2/1; DXB 1/2; FRA 1/1; extra data changes counts |
| DEMO103 SCHEDULED → DELAYED → SCHEDULED and refresh both boards | Passed, user-confirmed | YYZ departures and DXB arrivals |
| Referenced deletion: AC, YYZ, DEMO-AC1, YYZ/A1 | Passed, user-confirmed | Rejected, records retained after reload; generic conflict text, no independently measured HTTP status |
| Restart existing Docker containers and retain data | Passed, user-confirmed | Supplied Docker/startup logs; not volume deletion, backup restoration or AWS |
| API outage/retry, duplicate creates and full reassignment restrictions | Pending live execution | Isolated automated coverage must not be presented as real database evidence |
| Physical phone, assistive technology and manual keyboard walkthrough | Pending manual execution | Browser emulation is separate |
| AWS HTTPS, deployed CORS, admin login, five CRUD flows and reload persistence | Passed to documented scope, December 7 | User-executed cloud acceptance plus assistant read/route checks; not inferred from CI, server restart or backup restore |

Automated baseline on prior head 90fd715: 126 unit/component/model tests; 13 isolated browser tests passed and one optional actual-API test skipped. New mobile regression results are recorded separately in mobile-demo-readiness.md. GitHub Actions results must be tied to the current commit/run before final submission.

For every new execution record scenario, tester, date, environment, frontend/backend commits (`git rev-parse HEAD` in each repo), expected/actual result and screenshot/log path. Keep credentials, tokens and personal data out of evidence. Preserve original demo records; use disposable records for destructive CRUD.

See [detailed board evidence](final-flight-board.md) and [manual scenarios](manual-tests.md). Repeat core CRUD, direct route reload, six board counts and status propagation against the deployed environment before marking cloud integration passed.
