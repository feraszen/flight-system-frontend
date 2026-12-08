# Connected gate management

Route `/management/gates`, linked from `/admin`. Uses the same explicit `VITE_ADMIN_API_BASE_URL` as the other connected pages. Loads `/gates` and final-contract `/airports`, and submits their actual numeric IDs.

Writable fields: `gateNumber`, `terminal`, `airportId`. Responses also contain `id` and `airportCode`. Both text fields are required: the local final backend's `GateRequest.java` declares `@NotBlank @Size(max = 255)` for each; `airportId` is positive/non-null. The Gate model's uniqueness constraint is airport + terminal + gate number. The old sample preview's optional terminal is not the connected contract. Duplicate/reference errors remain server-authoritative.

Create/read/PUT/delete, search, empty/error/retry states and confirmed deletion are implemented. No airports means creation is disabled with a link to airport management. Save errors keep the draft; delete conflicts retain the row. Row actions and confirmation identify airport/terminal/gate, avoiding ambiguity across airports. Referenced gates cannot be reassigned to another airport; the backend rejects this.

## Real-service acceptance

December 3: Feras confirmed the requested Gate create/read/update/reload/cancel-delete/delete tests succeeded and then confirmed the demonstration gates were added successfully. Real-service duplicate/reference conflicts and container-restart persistence remain separate follow-up checks. This is manual user evidence, not assistant-executed HTTP capture.

1. Add a disposable gate TEST1, terminal TEST, choosing YYZ from the real dropdown.
2. Save and reload; verify the gate's airport and terminal persist.
3. Change terminal to TEST2; save and reload. Try a missing terminal and a duplicate airport/terminal/gate combination; verify useful errors and preserved input.
4. Cancel deletion and verify the record remains; then confirm deletion and reload.
5. When a disposable flight references a gate, verify deletion/airport reassignment is rejected. Do not delete existing references merely to make this check pass.
6. Retain demonstration gates only after the disposable test: YYZ / terminal 1 / A1; DXB / terminal 3 / B2; FRA / terminal 1 / C3. These are project fixtures, not a claim about real airport gate assignments. Reuse existing records.

## Evidence and tracker

Feras confirmed Aircraft real-service CRUD/reload/cancel-delete tests succeeded in chat, following the disposable-aircraft checklist. This is manual user evidence, not assistant-executed HTTP capture. It does not establish live reference conflicts, container restart persistence or AWS behavior. Airport/Airline acceptance was previously confirmed in the same way.

Gate automated boundary/component and intercepted browser tests cover typed airport IDs, terminal requiredness, CRUD/reload, cancellation and referenced-record rejection. These are frontend evidence, separate from the user-confirmed real-service checks above. Flight real-service acceptance, final public-board migration, PR reviews and AWS verification remain pending.
