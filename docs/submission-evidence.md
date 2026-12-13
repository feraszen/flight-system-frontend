# Final submission evidence — December 13, 2026

## Submission baseline and repository integration

The complete application and screenshot evidence are integrated through [PR #34](https://github.com/feraszen/flight-system-frontend/pull/34), merged at `7b887cfb423d7f8108da8534f15c16a8ca07f944`. Feras explicitly authorized that merge without waiting for teammate review; no formal teammate approval is claimed.

At final verification, both frontend main branches resolved to the submission baseline `9641bfdbf103efff050af93e5b4f61ae77a109cb`. [Frontend CI #95](https://github.com/feraszen/flight-system-frontend/actions/runs/48924711295) completed successfully on that exact commit: quality, coverage, build, dependency audit, browser tests and Docker smoke checks passed. [CI #92](https://github.com/feraszen/flight-system-frontend/actions/runs/48923418525) and [MySQL authentication/persistence #8](https://github.com/feraszen/flight-system-frontend/actions/runs/48923418480) passed on the preceding integration commit.

Subsequent documentation commits have separate Actions results. They do not replace the preserved production identifiers or imply the two repositories remain synchronized after this documentation-only update.

## Production release — Deployment 8

| Field | Recorded value |
|---|---|
| Website | https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/ |
| Deployed frontend SHA | `f17782c2aae73a7e28b1208faba66b1e5a29bdc2` |
| Backend EC2 source SHA | `224ab90d8c8328ec4bbace30edc9f35cf039a614` |
| Amplify deployment ID | **8** |
| Status | **SUCCEED** |
| Completed | **December 11, 2026, 22:10:38 UTC** |
| Deployment branch | `chore/amplify-cloud-deployment` in Darrell's frontend fork |

Darrell supplied the production identifiers and confirmed the deployment branch matches the Amplify frontend SHA. His console screenshot supports the Amplify SHA, deployment ID, success and completion timestamp. The backend EC2 SHA is attributed to his confirmation; EC2 was not independently inspected.

The official repository baseline differs from the deployed frontend SHA. Preserve both identifiers separately. Deployment 6 and the recording's visible Deployment 7 remain historical records. This documentation change does not modify source behavior, backend/database configuration, AWS settings or the deployment branch, and requests no new deployment.

## Approved demonstration

[Watch the approved Sky Link demo video](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing).

Darrell recorded the demonstration on a version described by Feras as stable. Feras approved it and confirmed the shared link works. Anonymous/instructor access and correspondence between the Drive upload and local recording have not been independently established. The supplied local recording is approximately 41:25, 853×480, with an audio track. A visual review sampled frames; audio was not evaluated. Approval is Feras's decision.

## Completed screenshots

Feras confirmed saving, organizing, sending and reviewing screenshots 01–18. The [18 original images and capture register](evidence/cloud-screenshots/README.md) are included in main and in the dated individual submission package. Coverage includes public pages, empty login, dashboard, five management pages, referenced-delete rejection and mobile layouts.

The register matches all 18 filenames and records image dimensions and SHA-256 fingerprints. Exact capture timestamps and the historical release associated with each image remain unknown where marked. Do not assign Deployment 8 to earlier captures or the recording retrospectively. Static screenshots cannot establish ticker animation, every CRUD operation or server restart recovery. Image pixel dimensions are not verified CSS viewport sizes.

Feras confirmed reviewing the final Word document and images. The [screenshot task](https://trello.com/c/fpXW15kB/19-final-cloud-screenshots-feras) is completed. The individual reflection is intended for Teams submission and is not published in this repository.

## Acceptance and remaining submission action

Canonical Arrivals, About us and Documentation passed independent direct opening and browser reload without trailing slashes. Feras confirmed cloud login, CRUD/reload flows, board propagation, referenced-record protection and sign-out. Darrell reports seven tested routes returned HTTP 200. The earlier `/arrivals/` trailing-slash failure was not independently retested during final verification; no additional variant coverage is claimed.

The [release tracking task](https://trello.com/c/CtY7GIBQ/21-final-cloud-routing-and-release-freeze-darrell-feras) is completed with the final-main CI and Darrell-confirmed release identifiers recorded. Preserve the agreed cloud version.

Each student must still check instructor access, attach the required individual document/evidence to Teams and confirm **Turned in**. Uploading attachments alone does not establish submission. Feras supplied a screenshot showing Teams attachments; no final Turned in confirmation has been supplied.

## Record history

- December 11, 2026: recorded video approval, screenshot delivery and then-pending release checks.
- December 13, 2026: replaced superseded pending-main/release statements with verified PR #34 integration, CI #95, Deployment 8 evidence and completed screenshot/release tasks. Historical capture and route-variant limitations are retained.
