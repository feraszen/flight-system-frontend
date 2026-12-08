# Interactive administration design preview

Branch: `feature/admin-design-preview-v2`, based on `feature/compact-sticky-header`. Scope is visual acceptance of the overview and airport management before changing the connected administration pages.

## Open

From this repository in Git Bash:

```sh
npm ci
VITE_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api VITE_ADMIN_API_BASE_URL=https://d1xef1cm8smnyi.cloudfront.net/api npm run dev
```

- Overview: `http://127.0.0.1:5173/preview/admin-design`
- Airport forms: `http://127.0.0.1:5173/preview/admin-design/airports`

No administrator password is needed for the design preview: it only reads the existing public GET collections. Real administration remains protected at `/preview/management/*`. Other sidebar sections explicitly link to those existing pages; they have not received this new layout yet.

## Behavior and boundaries

- Shared green/white identity, compact sticky header, colored status badges, left navigation, responsive metric cards, airport directory and four flight records in API order.
- Counts and initial records come from a snapshot of the configured API's five collections. Failed collections show unavailable, never invented counts or silent sample replacements. Reload retries the public reads and replaces local preview changes. Requests abort on unmount and after 15 seconds.
- Airport search, add, edit and delete reuse the current validated form/table, injected with a memory-only store. No POST/PUT/DELETE requests are made by the preview. Changes update the airport metric/directory and survive navigation between its two views until reset, reload or leaving the prototype.
- Duplicate codes and invalid fields are rejected. Referenced airports are protected from local deletion using the flight/gate snapshot. If reference collections are unavailable, all original airports are conservatively protected; new temporary airports can still be deleted.
- Reset local changes restores the last successful airport snapshot without calling a write endpoint. Data is not saved to localStorage, the database or the cloud. User-facing notices explicitly say preview-only rather than claiming API persistence.
- No authentication/CORS/backend change and no production Amplify deployment. The preview is not a replacement for connected CRUD acceptance or security testing.

## Task tracker and validation

| Task | Owner / repository | Status |
|---|---|---|
| Overview, sidebar, metrics and airport prototype | Feras / frontend | Implemented |
| Snapshot reads, partial failures and local store validation | Feras / frontend | Unit tests |
| Add/edit/delete, reference rejection, reset and no-write browser checks | Feras / frontend | Automated browser checks |
| Desktop/tablet/phone visual verification | Feras / frontend | Playwright screenshots at 1440/1073/768/390/320px |
| User design acceptance | Feras | Pending |
| Teammate review and separate Amplify preview | Darrell + Feras | Pending |
| Apply accepted design to all five connected admin pages | Feras / frontend | Subsequent work after acceptance |

Run `npm run lint`, `npm test`, `npm run build`, then `npm run test:e2e`. GitHub Actions retains coverage, dependency audit, full browser evidence and Docker smoke testing. Fixture-based checks do not prove cloud writes or persistence; this prototype deliberately performs neither.
