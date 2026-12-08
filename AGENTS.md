# Project working agreement

- The uploaded Semester 4 Final Sprint assignment is the primary requirement source. The user's lecture summary guides implementation; do not claim to have re-read lectures that are unavailable.
- Plan from the demonstration backwards. Build a working frontend/API/MySQL Version 0 before secondary features. Publish and agree the final API contract before substantial integration or CRUD development.
- Keep frontend and backend in separate repositories. Preserve working midterm functionality.
- Work on small, short-lived branches, never implement directly on main. Open PRs, require teammate review and passing GitHub Actions; do not invent reviews or successful remote runs.
- Use the shared Trello board as the task-state source. Link evidence to tasks. Keep estimates provisional until discussed by both developers and dates provisional until the deadline is confirmed.
- Test each meaningful behavior change. Use Vitest/Testing Library for logic and components, Playwright for browser checks, and separate real-service integration/manual evidence. Fixture-based tests do not prove MySQL or AWS integration.
- Run `npm run lint`, `npm test`, and `npm run build` for relevant changes. Run browser tests after building. Record the commands, outcome and limitations.
- Begin Docker/AWS preparation early, test Docker locally first. AWS remains the target for the Outstanding rubric unless a documented instructor clarification changes it.
- Use environment variables; never commit real `.env`, secrets or private keys. `VITE_*` values are public browser configuration.
- Darrell owns backend/DevOps; Feras owns frontend/UI. Both review and contribute to both repositories. Explain changes so both can demonstrate and maintain them.
- Only implement hand-written BST/sorting when explicitly required by the relevant DSA assignment. Do not impose that restriction on this application without evidence.
