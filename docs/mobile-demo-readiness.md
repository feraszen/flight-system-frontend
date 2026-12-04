# Mobile and demonstration readiness — December 3, 2026

Branch: feature/mobile-demo-evidence, based on final board head 90fd715. Retains the existing SkyLink design: wrapping navigation, single-column forms and labelled table rows on narrow screens. Administration input/select controls now explicitly allow shrinking and stay within their parent width; this prevents intrinsic control sizes from forcing narrow grid cells wider. No data/API contract changes.

## Verification

- `npm run lint`: passed.
- `npm test`: 126 tests passed across 16 files.
- `npm run build`: passed.
- Chrome Playwright: all 18 isolated scenarios passed; optional live API scenario skipped. The five new scenarios exercise arrivals, departures and the connected flight editor at widths 320, 390, 768, 1024 and 1440. Narrow controls are checked for viewport bounds and readable computed font size of at least 16px.
- Flight-form screenshot at 320px visually inspected: navigation wraps, controls stay inside the screen, action buttons wrap, and flight rows retain labels. This is desktop Chrome emulation with isolated API responses, not a physical phone, Safari or cloud test.

Initial test setup omitted required aircraft/airline records, so the Add flight button correctly stayed disabled. The fixture was corrected. An overlapping test-run server shutdown also interrupted a trial; final verification used one complete run with two workers. Neither failure established an application regression. No timeout thresholds or product prerequisite checks were weakened.

Reproduce with Node 24: `npm ci`, `npm run lint`, `npm test`, `npm run build`, then `npm run test:e2e`. For installed Chrome on Windows, set `PLAYWRIGHT_CHANNEL=chrome` in your terminal environment first. CI installs Chromium and runs the same browser suite through the existing Frontend CI workflow; a local result does not establish a successful new remote run.

Screenshots are attached by the new mobile tests under `test-results/`; CI uploads the browser evidence artifact. They use demonstration fixtures, not the user's actual database dates/statuses. Generated reports remain ignored by Git.

## Remaining manual checks

Use a physical phone or the actual target browser to check text entry, date controls, native dropdowns, keyboard focus/skip link and zoom. Record tester, date, both commits, device/browser and outcome in the acceptance register. This work does not claim a full WCAG audit.

Use [test acceptance register](test-acceptance-register.md) for real-service results and [demo video script](demo-video-script.md) for the recording. AWS integration, deployed admin protection and teammate review remain pending; the video has been scripted, not recorded.
