# AWS acceptance — December 7, 2026

Frontend: https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/

API: https://d1xef1cm8smnyi.cloudfront.net/api

Tester: Feras, executing the requested scenarios and reporting success in the project conversation. These manual confirmations are separate from isolated CI fixtures. Exact deployed frontend/backend commits must still be confirmed by Darrell; a branch URL alone does not prove what is merged into main.

| Scenario | Result and evidence |
|---|---|
| HTTPS frontend/API and public reads | Assistant observed frontend loading real API records; airports/flights GET 200; no browser page errors in the read check. |
| SPA direct routes/reload | Initially returned 404. After Darrell changed Hosting rules, assistant HTTP checks returned 200 for root, departures, admin, management/airports and management/flights; JS/CSS returned 200 with correct types. |
| Actual cloud administrator login | Feras confirmed successful login using cloud credentials. No password/token recorded. |
| Airport CRUD | Feras confirmed requested temporary-airport create, refresh/read, rename, reload/re-login verification and deletion. |
| Airline CRUD | Feras confirmed temporary-airline create/read/update, reload/re-login verification and deletion. |
| Aircraft CRUD | Feras confirmed temporary Air Canada aircraft create/read, capacity update, reload/re-login verification and deletion; no flight attached. |
| Gate CRUD | Feras confirmed temporary YYZ gate create/read, terminal update, reload/re-login verification and deletion; no flight attached. |
| Flight CRUD and board propagation | Feras confirmed AWST901 YYZ→YYT create/read, DELAYED update, YYZ departures and YYT arrivals refresh, reload/re-login persistence and deletion/removal from list and both boards. |
| Referenced airline deletion | Feras confirmed rejection of deleting referenced Air Canada, cancellation/refresh and retention of the company. No independently captured response code or SQL query is claimed. |

Reload/re-login confirms persistence beyond browser state. It does not establish cloud container/EC2 restart retention, RDS backup restore or Learner Lab session recovery. Temporary test values above describe requested scenarios; actual generated IDs were not captured, and no bulk cloud cleanup was performed by the assistant.

The cloud dataset differs from local YYZ/DXB/FRA: last read snapshot had YYT/YYZ/YHZ/YUL/YOW and 30 demonstration flights. The cloud test used available YYZ/YYT rather than importing the old local expected counts. Aviationstack and redesign remain on hold.

## Remaining delivery work

- Darrell teammate reviews, dependency-ordered PR merges and fresh CI after retargeting; confirm final deployed commits and production branch/domain.
- Record reproducible screenshots/video and build/deployment links without secrets.
- Actual timed JWT expiry, further relationship/duplicate/error cases, mobile physical-device checks, and recovery/backup evidence as required by the assignment.
- Confirm HTTPS/CORS/Authorization forwarding and appropriate cache behavior for the final frontend origin, and cloud credential handling with Darrell.
- Finish README/submission artifacts and demonstration recording; these acceptance results alone do not establish every grading criterion or a final grade.
