# Promote approved Sky Link design to default routes

Owner: Feras / frontend. Branch: `feature/default-green-routes`, based on `feature/connected-admin-identity` (PR #22).

## Root cause and outcome

Darrell successfully deployed the integrated source, but `App.jsx` still selected the old layout for `/`, `/departures` and `/management/*`. The green public/connected application was gated behind `/preview/*`. Re-deploying the same source could not change that route selection.

The approved green shell is now the default application. The site root opens Home; arrivals have their own canonical URL. The legacy outer layout is no longer selected. This change does not require another backend or different API contract.

| Canonical route | Content |
|---|---|
| `/` | Green Sky Link Home |
| `/arrivals` | Public arrivals board |
| `/departures` | Public departures board |
| `/management` | Protected administration overview |
| `/management/airports` | Protected airport CRUD |
| `/management/airlines` | Protected airline CRUD |
| `/management/aircraft` | Protected aircraft CRUD |
| `/management/gates` | Protected gate CRUD |
| `/management/flights` | Protected flight CRUD |
| `/about` | Founders and academic contact details |
| `/documentation` | Project documentation and repositories |

Header, logo, Home cards, airport shortcuts and footer links use these canonical routes. The Home link uses exact matching so it is not highlighted on every page. The production-facing pages no longer display DESIGN PREVIEW.

## Compatibility and boundaries

- `/home`, `/preview`, `/preview/home` redirect to `/` using history replacement.
- Other `/preview/*` public/management URLs redirect to the equivalent canonical path, preserving the query string and fragment. Arrival/departure `?airport=<actual-id>` links retain airport selection.
- `/preview/admin-design/*` is explicitly exempt: it stays the clearly labelled five-entity memory-only sandbox. Its local mutations still never write to the API.
- Historical `/admin/*` wireframes remain clearly labelled and network-isolated, including no live tickers. They do not replace protected `/management/*`.
- Real administration remains behind AdminAccess. Existing real API adapters, JWT/session handling and write authorization are unchanged.

## Validation

The new regression tests exercise Home at `/`, canonical navigation, green header styling, old-link redirects, query preservation, deep-link reload, auth gating and mobile/desktop screenshots. Existing flight tests now open `/arrivals` and scope flight assertions to the board because the independent ticker repeats flight numbers. No assertions or cases were disabled.

Run `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e`. Fixture tests do not claim real AWS persistence. Local Windows Playwright may remain running after all cases are reported; GitHub Actions provides the final full-suite result.

## Darrell deployment steps after review

1. Review/merge this branch after the connected identity changes in your integration/deployment branch. In the Feras repository the relevant PR chain is #20 → #21 → #22 → this follow-up; an equivalent already-merged fork history does not require re-merging duplicate changes.
2. Deploy the resulting integration commit through the existing Amplify pipeline. Keep both public environment values ending in `/api`:
   ```text
   VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api
   VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api
   ```
3. Keep the existing SPA rewrite for client-side deep links. No AWS root redirect to `/preview/home` is required; `/` now renders Home in application source.
4. Verify the root displays the green Home without a preview badge, then open arrivals, departures, about and documentation. Reload a nested route. Confirm the old `/preview/arrivals?airport=<id>` link redirects correctly.
5. Sign in to administration and smoke-test all five pages, temporary-record CRUD and referenced-delete rejection against the cloud. Capture final evidence without credentials/JWT.
6. Send Feras the deployed commit SHA, Amplify job/result and final URL. Source changes are not evidence of a completed AWS deployment.

Trello review task: https://trello.com/c/NqaWVTNv/18-sky-link-interactive-administration-redesign-five-management-pages
