# Administrator JWT integration — December 4, 2026

Contract: Darrell's backend `docs/admin-authentication.md` on main (224ab90). The frontend uses POST `<VITE_ADMIN_API_BASE_URL>/auth/login` with username/password and accepts `{accessToken, tokenType: "Bearer", expiresIn: 900}`. Do not put passwords or JWT secrets in frontend environment variables.

## Behavior and trust boundaries

- The main Administration navigation opens `/management/airports`. All five connected management routes require sign-in and share navigation plus Sign out. Historical `/admin/*` sample design previews remain separate.
- The token exists only in module memory. No localStorage, sessionStorage, cookie, URL or log persistence. Reload, expiry or sign-out requires another login and discards unsaved forms. Navigation between management pages retains the in-memory session.
- The five default administration clients send Bearer authorization only for writes under the authenticated API root. Unauthenticated writes and writes to another host/API path are refused before fetch. Public reads carry no token. Requests omit cookies and reject redirects so credentials cannot follow an API redirect.
- Remote login requires HTTPS; HTTP is permitted only for localhost/loopback development. The API still enforces authorization; the frontend gate is not a security boundary.
- An empty/non-JSON 401 clears the session; 403 stays a permission error. Login 401/403/503 have controlled messages. Password fields clear after each attempt. Tokens expire after the server's returned lifetime (maximum 900 seconds); there is no refresh token.
- The server validates JWT signatures/claims/scope. The browser does not substitute client decoding for server validation. Backend rate limiting, cloud HTTPS and secret management remain Darrell deployment work.

## Verification and limits

Local `npm test`: 138 tests passed, including ten session cases covering token routing, anonymous refusal, another host/path, expiry, logout, 401/403/503, malformed response and pending-login cancellation, plus two sign-in component cases. Lint, build and dependency audit passed (zero vulnerabilities). Browser fixtures reported 20 passing isolated cases and one skipped optional live-read test; local runner cleanup required interruption after case reporting. The updated login screenshot test also passed separately. Fixtures cover login gate, password failure/retry, logout/reload and all five existing CRUD suites with Bearer assertions. These isolated fixtures do not prove successful real administrator authentication; use exact-head CI evidence for a completed remote run.

Actual backend health returned UP from the assistant's local HTTP probe. An unauthenticated POST with an empty invalid airport body returned 401 and created no record. A login using values resolved from the local Compose configuration returned HTTP 401; credentials and response contents were withheld. No authenticated real CRUD success is claimed. The running container may differ from the current shell/configuration; verify credentials in the browser and recreate the backend if configuration changed. Do not weaken backend checks or share secrets to bypass this.

Security regression experiment: temporarily inverted the API-target guard; the cross-host test failed as expected. Restored the original source before final verification. No guard or test assertion was removed to obtain passing results.

## Run and accept locally

1. Keep the final backend healthy on 8081. Both `VITE_API_BASE_URL` and `VITE_ADMIN_API_BASE_URL` must identify that final API (development `/api` through the proxy, or `http://localhost:8081/api`). Restart Vite after environment changes.
2. Open `/management/airports`; use the administrator username/password configured in the backend `.env`. The frontend never needs `APP_JWT_SECRET`.
3. Confirm sign-in and entity navigation, then repeat disposable Airport CRUD using actual returned IDs. Check Network for Authorization presence without publishing the token.
4. Sign out: management must show login. Reload: login is required again. Public arrivals/departures should continue to work signed out.
5. Repeat the five CRUD acceptance flows with authentication. Prior December 3 manual CRUD passes were before JWT protection and are not new authenticated acceptance evidence.

Never export tokens in Postman collections, screenshots or recordings. Add the actual tester/date/commits/result to the acceptance register after real-service checks.

## Subsequent actual-service acceptance — December 4

After the earlier 401 probe, Feras explicitly confirmed successful sign-in at `http://127.0.0.1:5173/management/airports` and visibility of the saved airports. Record real administrator login and authenticated management-page access as user-confirmed passes on frontend bf6c2bb / local backend main. The earlier assistant probe remains historical, not evidence that the user's later login failed. No password/token was supplied in chat. Public airport IDs previously returned were YYZ 2, DXB 3 and FRA 4.

Subsequent user-executed acceptance passed on December 4 (frontend d903447; local backend main):

| Check | Reported result |
|---|---|
| Airport disposable CRUD | Deletion success screenshot while signed in; subsequent user confirmation of the requested sequence. Creation/edit are user-reported, not independently captured HTTP evidence. |
| Sign out, sign in again, reload | Passed; reload requires a fresh login. |
| Airline CRUD | User confirmed create, refresh, edit and delete of a disposable company. |
| Aircraft CRUD | User confirmed disposable Air Canada aircraft creation, capacity edit and deletion. |
| Gate CRUD | User confirmed disposable YYZ gate creation, terminal edit and deletion. |
| Flight CRUD and public propagation | User confirmed disposable JWT901 creation, DELAYED update, YYZ departure/DXB arrival refresh, deletion and removal from lists/boards. |
| Referenced Air Canada deletion | Rejected with error; user separately confirmed the company remained after cancellation/refresh. No measured HTTP status or independent database query is claimed for this manual rejection. |

These are manual confirmations from the project conversation against the local Docker API, separate from intercepted automated tests. Browser snapshots and chat confirmations do not prove AWS deployment. The exact running backend commit was not captured during these individual steps. Actual timed token expiry, all other post-JWT reference/reassignment cases, cloud validation and teammate reviews remain pending. No production records or dependent demo records were intentionally deleted.
