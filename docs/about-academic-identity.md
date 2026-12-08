# Approved About us and shared identity — December 8, 2026

Feras approved the About us proposal following Darrell's feedback: identify the Semester 4 Final Sprint academic full-stack project, retain the two developer roles, use the existing Amplify URL and display illustrative contact details as plain text. The academic-purpose notice is sufficient; no additional flight/travel-decision warning is added to About us.

## Implementation

- `/about`: responsive founder cards for Feras Zen (Frontend & UI/UX) and Darrell Declaro (Backend & DevOps), academic demonstration notice and the real Amplify project link.
- `skylink.ca`, `info@skylink.com` and `+1 (709) 999-9999` are illustrative, inactive project contact channels. They are not mailto, tel or custom-domain links.
- The shared header adds decorative SVG icons beside the existing Home, Arrivals, Departures, Administration and About us text. Text labels, keyboard focus, active state and compact sticky behavior remain available across all pages.
- The existing `public/brand-preview/skylink-transparent.png` is reused without changing its pixels. It already contains green Sky lettering. The footer displays its emblem in white using CSS on the dark green surface. No generated mockup replaces the source asset.
- Header and page background remain `#F5F7F6`; accent remains `#064E3B`. Documentation includes the real project URL and the same contact scope. Existing flight/weather feeds, authentication, CRUD clients and backend contracts are unchanged.

## Verification

- `npm run lint`, `npm test`: 181 unit/component tests passed.
- Production build with `VITE_API_BASE_URL=/api` and `VITE_ADMIN_API_BASE_URL=/api` passed.
- Five targeted Playwright scenarios passed their assertions: About/contact behavior and shared navigation, sticky header/keyboard anchors, default routes, responsive navigation and all five connected management routes.
- About screenshots are attached to Playwright evidence at 1440, 768, 390 and 320px. Tests use isolated API/weather fixtures; they do not establish deployed AWS or database behavior.
- Windows Playwright server cleanup can remain open after cases finish; the final complete browser-suite and Docker result must be checked in GitHub Actions separately.

## Darrell handoff

Review `feature/about-academic-identity` after its base `feature/readme-cloud-release` (PR #25). Integrate the reviewed source into the existing Amplify deployment branch and rebuild. Keep the current domain, API variables and SPA rewrites. Verify `/about`, `/documentation`, header navigation, mobile layout and protected management after deployment. Record the deployment ID and exact source SHA; this document does not claim a new cloud deployment.
