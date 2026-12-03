# Deployment handoff

This foundation is not deployed. No AWS resources or charges were created.

1. Darrell: first verify API/MySQL locally using Docker Compose, isolated test records and persistent storage.
2. Darrell: deploy MySQL to RDS with restricted access, API container to EC2 and configure HTTPS. Preserve health-check and DB connection evidence.
3. Feras with Darrell: connect the separate frontend repository to AWS Amplify Hosting. Use Node 24, `npm ci`, `npm run build`, and artifact directory `dist`.
4. Configure both `VITE_API_BASE_URL` and `VITE_ADMIN_API_BASE_URL` to the actual HTTPS API root including `/api`, then rebuild. Vite variables are build-time, browser-visible values, never secrets.
5. Configure an SPA rewrite to `index.html` for client routes while preserving static asset requests. Verify direct navigation and refresh on `/departures`, `/admin` and all `/management/...` routes. Vite's development proxy is not included in the production build.
6. Allow the actual Amplify origin in backend CORS, verify HTTPS, and agree appropriate access control for administration writes before exposing them.
7. Repeat the real integration/manual scenarios; save evidence and identify a previously working commit for rollback.

AWS reference: [Amplify Hosting rewrites](https://docs.aws.amazon.com/amplify/hosting/userguide/redirect-rewrite-examples.html).
