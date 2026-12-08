# Team workflow

Feras owns the frontend implementation. Darrell reviews frontend changes and contributes integration fixes and tests. Both developers should make meaningful, explainable contributions to both repositories.

1. Link a small task to the shared [Trello board](https://trello.com/b/WACY6XOu).
2. Branch from the current `main`: `git switch -c feature/short-description`.
3. Write a failing test for new behavior; implement the smallest working increment.
4. Run `npm run lint`, `npm test`, `npm run build` and relevant browser tests.
5. Commit only the intended files and push the feature branch.
6. Open a small PR into `main`, linking the task and verification evidence.
7. The other developer reviews it; require passing Frontend CI before merging.

Recommended GitHub protection for `main`: require a PR, one approval, and the `Lint, test and build` check; prevent force pushes. These are repository settings and are not enabled by checking in a workflow.

Do not commit `.env`, credentials, private keys, `node_modules`, `dist`, coverage output, or raw browser traces. Browser-visible `VITE_*` values must contain no secrets.

Story points are team estimates of complexity and uncertainty. Confirm estimates together. Keep the seven-day schedule provisional until the actual assignment deadline is verified.
