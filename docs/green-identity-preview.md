# Sky Link interactive identity preview

Status: implemented on `feature/green-identity-preview`, awaiting teammate review and user visual acceptance. Existing public and administration routes remain available. No production Amplify configuration is changed by this work.

## Try locally

From this repository in Git Bash, after installing dependencies with `npm ci`:

```sh
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api npm run dev
```

Open `http://127.0.0.1:5173/preview/home`. These command-scoped public URLs do not overwrite `.env`. Cloud availability depends on the academic AWS environment. Stop another Vite instance on port 5173 before starting this one. Administrator operations use the configured actual API; use only disposable test records, preserve referenced demonstration records, and never share credentials or JWTs.

## Included

- Flight information headings on both boards are approximately 10% smaller, including eyebrow, responsive title and description. The redundant top-level UTC TIME badge is removed; schedule columns and individual times retain explicit UTC labels.

- Compact sticky header: logo scales from 160×132 to 128×106px on desktop and 104×86px on small screens. The opaque #F5F7F6 header stays at the top while page content scrolls underneath. A ResizeObserver updates the anchor/keyboard scroll offset to match its actual wrapped height. Duplicate Home buttons in page content and the not-found page are removed; Home remains in the header.

- Desktop mouse cursor uses a 32px green airplane (`#064E3B`) with a white outline and a 45-degree upper-left tilt (10:30 direction) and a tip hotspot at 6,6. A native CSS cursor is used throughout the site on this branch, without tracking scripts. Text fields, disabled/busy controls and forced-color mode preserve their standard cursor behavior. Touch interfaces are unaffected; unsupported custom cursors fall back to the browser default.

- Browser favicon uses the green bird/globe/airplane emblem without lettering (`public/favicon-skylink.png`), extracted from the supplied logo with a transparent background and minimal margins for a larger tab appearance. The site-wide HTML icon reference replaces the old arrow icon on this branch.

- Header and hero background share `#F5F7F6` (RGB 245, 247, 246); the transparent logo blends into this background.
- Forest green / white responsive Home, arrivals and departures, administrator shell, About us and documentation pages under `/preview`.
- The supplied bird, globe and plane logo is retained as a source reference; a separate AI-edited PNG changes the Sky lettering to green. The original supplied file is untouched. The displayed `public/brand-preview/skylink-transparent.png` removes the background so the header shows through; the earlier green PNG is retained. Check the rendered result before final acceptance.
- Airport choices and flight tables reuse the existing API client and board. Airport shortcuts select the actual returned ID. The YYZ/DXB/FRA network illustration is decorative and explicitly labelled; it does not invent API records.
- Existing protected CRUD components and memory-only administrator authentication are reused, with navigation contained within `/preview/management/*`.
- About us credits Feras Zen (Frontend & UI/UX) and Darrell Declaro (Backend & DevOps). Supplied email, website and phone are labelled academic demo details.
- Footer includes the requested copyright wording, repository/documentation links, demo-only social buttons, Home navigation only in the header and Back to top.
- Black/white flight updates poll the project API every minute and are labelled demo records. Blue/black weather uses actual 24-hour Open-Meteo forecasts, refreshed every 30 minutes. See [live ticker contract](live-tickers.md). Both have pause/resume buttons, pause on hover/focus and respect reduced motion. External traffic tracking links to `https://globe.airplanes.live/` in a separate tab.

## Validation and review

Run `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e`. New tests cover navigation, pause/resume, founder details, safe external links, real airport selection IDs, original route preservation, protected preview navigation and responsive overflow at 320/390/768/1440px. Browser screenshots are attached to the Playwright report and uploaded by GitHub Actions. Isolated browser fixtures never write to the cloud API; optional live API tests require explicit configuration.

The existing Frontend CI workflow runs lint, coverage, build, dependency audit, browser tests and a Docker smoke test on `feature/**` pushes. This change also adds PR checks for the current stacked deployment base branch. No quality gate or existing test is removed.

Darrell: review this PR after its base PRs, then configure a separate Amplify branch preview if needed. Import the `/preview` SPA rules from `amplify-rewrites.json` for that preview environment. Do not replace the submission site's deployment branch until visual acceptance, passing CI and teammate review. The original tested route set remains the fallback. Aviationstack remains outside this change. Weather source and live ticker scope are documented in [live tickers](live-tickers.md).
