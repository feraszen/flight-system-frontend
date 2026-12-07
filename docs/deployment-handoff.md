# Deployment handoff

## Current cloud handoff — December 6, 2026

December 7 status: Amplify frontend is deployed; route rewrite checks now return 200. Feras confirmed cloud administrator login, five authenticated CRUD flows, public status propagation and referenced-delete protection. [Cloud acceptance record](cloud-acceptance-2026-12-07.md) supersedes the earlier pending checks below within its stated scope. Final deployed SHAs, reviews/merges, recovery evidence and final submission remain pending.

Darrell supplied `https://d1xef1cm8smnyi.cloudfront.net`. The browser API root is **https://d1xef1cm8smnyi.cloudfront.net/api**, including `/api` for both public and administration clients. Backend deployment is separate from frontend deployment; Amplify has not been independently verified yet. No AWS resources were created by the assistant.

Read-only cloud probes succeeded: health UP; GET airports/airlines/aircraft/gates/flights all HTTP 200, with counts 5/5/10/20/30. Airport codes were YYT, YYZ, YHZ, YUL and YOW, so DXB/FRA are absent in this cloud snapshot. Existing local YYZ/DXB/FRA IDs and expected demo counts must not be applied to RDS. There is also a placeholder airline named `string`; agree demo cleanup/data selection with Darrell rather than silently modifying cloud records.

CORS preflight from `http://127.0.0.1:5173` for POST with authorization/content-type returned 200 with that origin and GET/POST/PUT/DELETE/OPTIONS allowed. This does not establish CORS for the future Amplify hostname, cloud login/CRUD, authorization forwarding or safe caching of protected requests. No cloud credentials used and no cloud records written during these checks.

### Darrell: deploy the reviewed frontend

1. Complete teammate reviews and dependency-ordered merges. `main` still contains only the initial README until these merges finish. GitHub rejected requesting `dralodrec` review because he is not currently recognized as a collaborator: accept the repository invitation before requesting review. CI success is not teammate approval.
2. Use `amplify.yml` from the final reviewed branch: Node 24, clean install, lint/tests/build, artifact directory `dist`. Both public browser-visible API URLs are configured to the supplied HTTPS backend. No passwords, JWT secret, AWS keys or Aviationstack key belong in Amplify frontend variables. Console/branch overrides must match these URLs; rebuild after any change.
3. For **Amplify Hosting**, import the rules from `amplify-rewrites.json` into its rewrites/redirects configuration. This JSON is a handoff artifact, not automatically applied merely by committing it. Rules target only client routes and leave `/assets/*` alone. Preserve other intentional rules and test direct reloads. If using the newer Amplify product instead of Amplify Hosting, use its documented `spa_fallback` equivalent; do not assume the Hosting console rules apply there.
4. Send the deployed frontend origin to the backend CORS allowlist. On CloudFront, verify allowed methods/preflight headers and Authorization forwarding for writes. Do not cache login responses or authenticated writes; review any cache behavior that varies by Origin/Authorization. Existing localhost preflight success does not prove this configuration.
5. Record frontend/backend deployed SHAs, Amplify build URL, website URL, health endpoint and CloudFront behavior/configuration evidence. Agree a rollback commit and confirm Learner Lab session availability.

### Final acceptance after deployment

- Load `/`, `/departures`, `/management/airports` and each management route directly and after reload; static JS/CSS must retain correct content types.
- Select actual RDS airports and compare displayed counts with actual API responses; do not expect the local three-airport dataset.
- Confirm JWT login/logout/reload and all five disposable CRUD flows, board status propagation, reference protection and persistence. Use cloud administrator credentials supplied privately by Darrell; local credentials are not assumed valid in AWS.
- Record origin, frontend/backend commits, tester/date and screenshots/network status without secrets. Manual local results remain separate from these cloud results.
- Aviationstack and the proposed redesign remain on hold; this change contains deployment configuration/documentation only.

Sources: [Amplify build specification](https://docs.aws.amazon.com/amplify/latest/userguide/yml-specification-syntax.html), [Amplify Hosting SPA rewrites](https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html).

Preparation verification: lint passed; 138 unit/component tests passed; production build passed with both environment roots explicitly set to the CloudFront `/api` URL; the emitted JavaScript contains that URL. Parsed Amplify YAML and rewrite JSON validated. No React functionality changed. This is a local production build, not evidence of an Amplify build or completed browser-to-cloud JWT CRUD. GitHub Actions must pass on this deployment-config PR before teammate review/merge.

## Original deployment sequence (historical planning)

1. Darrell: first verify API/MySQL locally using Docker Compose, isolated test records and persistent storage.
2. Darrell: deploy MySQL to RDS with restricted access, API container to EC2 and configure HTTPS. Preserve health-check and DB connection evidence.
3. Feras with Darrell: connect the separate frontend repository to AWS Amplify Hosting. Use Node 24, `npm ci`, `npm run build`, and artifact directory `dist`.
4. Configure both `VITE_API_BASE_URL` and `VITE_ADMIN_API_BASE_URL` to the actual HTTPS API root including `/api`, then rebuild. Vite variables are build-time, browser-visible values, never secrets.
5. Configure an SPA rewrite to `index.html` for client routes while preserving static asset requests. Verify direct navigation and refresh on `/departures`, `/admin` and all `/management/...` routes. Vite's development proxy is not included in the production build.
6. Allow the actual Amplify origin in backend CORS, verify HTTPS, and agree appropriate access control for administration writes before exposing them.
7. Repeat the real integration/manual scenarios; save evidence and identify a previously working commit for rollback.

AWS reference: [Amplify Hosting rewrites](https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html).
