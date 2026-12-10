# Flight updates and 24-hour weather

Branch: `feature/live-tickers`, based on `feature/green-identity-preview`. This follows Feras's request to connect the tickers; Feras confirmed that Aviationstack is not yet enabled and requested project flight updates temporarily with clear source labelling. Production Amplify is not changed.

## Sources and contract

| Ticker | Source | Refresh | Meaning |
|---|---|---|---|
| Flight updates | Existing configured `GET /api/flights` | 60 seconds after completion | Project API demo records, not worldwide operational aviation news. Displays up to eight records in API order, status and full UTC departure date/time. Historical schedules remain dated; no prediction or invented rescheduling event is added. |
| 24h weather | Open-Meteo HTTPS forecast API | 30 minutes after completion | Next 24 hourly model forecasts near YYZ, DXB and FRA. Temperature range, highest hourly precipitation probability and maximum hourly wind speed, with explicit UTC period. Not airport instrument observations. |

The inline source subtitles are removed at Feras's request. Weather attribution is in the footer; the flight content identifies project demo records. Both display last successful **fetch** time in the visitor browser timezone with a compact timezone abbreviation (for example NST/NDT) or GMT offset, kept beside the clock without wrapping it to another line (not model generation time). No geolocation permission or IP lookup is requested. The device/browser timezone settings determine the city/timezone; daylight saving and local date rollover are handled by Intl. Flight schedules and forecast periods remain explicitly UTC. Refresh failure preserves previous results with `STALE`; initial failure displays unavailable and automatically retries. Neither uses sample fallback data. Requests time out after 15 seconds, do not overlap, stop on unmount, pause in hidden tabs and refresh when the tab becomes visible. Pause/Resume controls pause the scrolling animation, not data retrieval. Reduced-motion support remains. The ticker scrolls through its full content in browsers supporting container query units.

Weather uses one batched request for three fixed airport locations. It sends no API key, administrator JWT, credentials or location permission. Coordinates are approximate airport vicinity locations, not navigational data. Provider responses must contain three locations, 24 consecutive hourly timestamps, finite values and expected units; malformed responses are rejected.

Provider request parameters: `hourly=temperature_2m,precipitation_probability,wind_speed_10m,weather_code`, `forecast_hours=24`, `timezone=GMT`, `timeformat=unixtime`, Celsius and km/h. Forecast periods start at the provider's current-hour boundary. Displayed precipitation is the highest hourly probability, not a cumulative 24-hour probability. Source attribution links to Open-Meteo in the footer.

Open-Meteo's free endpoint is for non-commercial use, is rate limited and has no uptime guarantee. Per-browser polling is suitable for this academic preview; shared server caching and an appropriate licence are required when scaling or commercializing. Do not assume a per-tab refresh interval enforces a global provider quota.

Weather condition symbols (clear, cloud, fog, rain, snow and thunderstorm) are mapped from the actual hourly WMO weather codes. The set shown describes conditions forecast within the 24-hour period, not a claim of current observations. Rain-chance and wind metrics have small illustrative icons alongside their labels. Flight icons follow the actual record status: scheduled, boarding, delay, departure, arrival or cancellation. All decorative glyphs are hidden from screen readers; descriptive text remains. Weather symbols are inline SVG for consistent colors: yellow sun, white clouds with gray outlines, blue rain/snow and cyan wind. Flight glyph appearance may differ across operating systems.

## Verification and handoff

| Task | Owner / repository | Status |
|---|---|---|
| Polling, formatting, weather integration and source labels | Feras / frontend | Implemented |
| Actual project API + Open-Meteo read-only browser check | Feras / frontend | Passed; forecast periods and five real API airports loaded, no page errors or cloud writes |
| Unit and isolated browser regression tests | Feras / frontend | Run locally; definitive results linked from the PR/CI |
| PR review and separate Amplify preview | Darrell + Feras / frontend | Pending review and deployment |
| Global flight provider endpoint | Darrell / backend | Pending; Aviationstack not yet enabled |

- Unit tests cover malformed/incomplete forecasts, units, credential omission, record limits, empty results, periodic refresh, stale retention and cancellation.
- Browser fixtures verify propagation after one minute, forecast refresh failure, source labels, pause controls and 320/1440px layouts without cloud writes or real provider calls in CI.
- Existing CRUD, authentication, board and Docker checks remain in GitHub Actions; PR checks include the preview base branch.
- Darrell reviews this separately from identity changes. To enable actual global flight data later, implement the provider-backed endpoint and server-side key/cache handling, then agree its response contract before changing this ticker's source label. No provider secret belongs in React or `VITE_*` variables.
- Confirm actual browser access to the weather endpoint and project API before deploying the branch preview. Do not claim successful cloud deployment from CI alone.

## Mobile layout correction — December 8, 2026

Feras reported overlapping moving text on a phone. At widths up to 700px, each ticker now uses two grid rows: its label/local timestamp above, and a clipped moving-text window beside a 44px pause/resume button below. This removes the narrow side-by-side source column that competed with the moving feed. Desktop styling and refresh behavior remain unchanged. Reduced-motion users still receive static wrapping content.

Regression: `e2e/mobile-tickers.spec.js` first failed against the prior one-row layout, then passed after the CSS change. It verifies source/feed separation, clipping, control separation, pause/resume, reduced motion and no document overflow at 320/390/700px. Together with `e2e/live-tickers.spec.js`, all four targeted browser scenarios passed their assertions, including local timestamps and stale/polling behavior. Screenshots are attached to Playwright evidence. These are browser-emulated fixture checks, not physical-phone or cloud acceptance.

Review `fix/mobile-ticker-layout` after its base `feature/about-academic-identity` (PR #26), then rebuild Amplify and repeat the check on the reported phone before closing the task.

## Reduced-motion correction — December 9, 2026

Feras's physical-phone screenshot showed static feeds wrapping to their full length and pushing Home below the viewport. This matches the reduced-motion CSS path; the device preference itself was not inspected. Reproduced with browser reduced-motion emulation before the fix (feed height approximately 244px).

Reduced-motion feeds now have a maximum height of 6.5rem and native vertical scrolling; all text remains in the DOM and readable. They remain unanimated, without overriding the device preference. The feed is labelled and keyboard-focusable so users can scroll it with the keyboard as well as touch/mouse. Normal animated mode, polling, timestamps and status colors are retained.

Regression checks cover 320/390/700px height/overflow, no animation and keyboard scrolling to additional content. Screenshots are in Playwright artifacts. Local lint, 181 unit/component tests, build and targeted browser checks passed. These are fixture/emulation results; the final phone screenshot requires Darrell to deploy this correction and Feras to repeat the physical-device check. The earlier desktop screenshots remain evidence of their captured release, not proof of this later deployment.

## References

- [Open-Meteo API documentation and weather variables](https://open-meteo.com/en/docs)
- [Open-Meteo terms](https://open-meteo.com/en/terms), [pricing and free-use limits](https://open-meteo.com/en/pricing)
- [Toronto Pearson coordinates, Canadian Transportation Agency](https://portail-portal.otc-cta.gc.ca/en/listing-world-airports/1033)
- Dubai/Frankfurt approximate coordinates are project forecast locations only; not a flight navigation reference.
