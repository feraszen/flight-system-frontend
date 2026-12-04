# Manual user stories

Current final-system results are maintained in [the acceptance register](test-acceptance-register.md). The table below is the original planning baseline; its pending labels are historical and must not override the newer register.

These are planned acceptance checks. Automated fixture-based browser checks are recorded separately. Do not mark live backend checks passed without running them.

| ID | User story and steps | Expected result | Live status |
|---|---|---|---|
| M01 | Open the app with a running API and select YYZ/DXB/FRA | Airport names from MySQL; selected code updates | Pending live API |
| M02 | Stop API, load arrivals, then restore API and retry | Clear error; retry restores the selector | Pending live API; fixture scenario automated |
| M03 | Open `/departures` directly and refresh | Departures route loads without a hosting 404 | Local preview automated; hosting pending |
| M04 | Use 390px mobile viewport and keyboard Tab | No horizontal overflow; skip link and navigation usable | Browser automation passed locally |
| M05 | Create/edit/delete each of the five entities and reload | Stored data and relationship errors behave per contract | Pending CRUD |
| M06 | Change airport on the board | Real arrivals/departures filtered correctly | Passed locally for all six combinations against legacy API/MySQL; final schedules/status contract still pending |
| M07 | Repeat M01/M03/M05 on AWS | Browser/API/DB all function with HTTPS | Pending deployment |

For each manual execution record date, environment, commit, result and evidence. Never use production secrets or personal records in screenshots.

## Administration design preview

Follow [AD-01 through AD-13](admin-design.md). Preview changes are temporary; verify no API requests from administration. Real API persistence tests remain pending contract approval.
