# Administration design proposal

Scope: interactive UI wireframes and test scenarios for Airport, Airline, Aircraft, Gate and Flight. This is deliberately an isolated, labelled design preview. It makes no API calls, changes no database records, keeps edits only in memory and resets on reload. Existing public arrivals/departures remain connected to the real legacy API.

## Proposed fields — for contract review, not approved DTOs

| Page | Proposed form inputs |
|---|---|
| Airports | Name, IATA code, city, country, IANA time zone |
| Airlines | Name, airline code, country |
| Aircraft | Registration, type/model, passenger capacity, airline |
| Gates | Gate code, airport, optional terminal |
| Flights | Flight number, aircraft, departure/arrival airports, optional compatible gates, UTC departure/arrival times, status |

Draft statuses: Scheduled, Boarding, Departed, Arrived, Delayed, Cancelled. Final names, transitions, constraints, optionality, field lengths and JSON shapes must be agreed with Darrell. Airport city/country are proposed text fields here, not an added City entity requirement. No guessed endpoint or payload is sent.

## Interaction contract

- `/admin` overview links to five entity pages, each with a table, search, create/edit form and explicit delete confirmation.
- A persistent banner identifies sample-only preview mode and reset-on-reload behavior.
- Fields have visible labels, associated errors and keyboard focus. Cancel discards draft edits. Invalid submission preserves input and focuses the first invalid field.
- Relationship selects use preview records. Gate options follow the chosen airport, and an incompatible gate is cleared when the airport changes.
- Preview validation: required fields, positive integer capacity, code/registration duplicates, distinct flight airports, valid UTC times in chronological order and matching gate airports. Referenced records cannot be removed in the preview.
- Reviewer controls demonstrate loading, empty and error states and successful/rejected/conflicting/failed saves. These simulate UI feedback only.
- Successful preview changes update only the sample list. No real CRUD completion or backend validation is claimed.

## Delivery slices and checks

1. Proposed fields, sample data and validation with focused tests.
2. Five navigable table/form pages, search, edit/cancel/delete and simulated feedback; component tests.
3. Responsive browser checks, keyboard/form behavior and zero API writes, plus desktop/mobile evidence.
4. README, manual user stories, reviewed PR and passing GitHub Actions; update Trello card 08 to review-ready only after design acceptance criteria are covered. Contract approval remains a separate task.

## Scenarios

| ID | Scenario | Acceptance |
|---|---|---|
| AD01 | Open each page/deep link | Correct fields, sample table and preview banner |
| AD02 | Create and edit sample data | Valid changes appear in memory; cancel preserves original |
| AD03 | Submit incomplete/invalid data | Field errors; first invalid field focused; draft retained |
| AD04 | Duplicate code/registration | Conflict shown without duplicate insertion |
| AD05 | Change flight airports | Correct gate choices; incompatible selection cleared |
| AD06 | Reverse times or identical airports | Submission rejected with targeted messages |
| AD07 | Delete a referenced record | Blocked with explanation |
| AD08 | Cancel/confirm deletion of an unused record | Cancel preserves it; confirm removes only sample data |
| AD09 | Search and empty result | Correct subset or no-results state |
| AD10 | Preview loading/error/save failure | Accessible status/error; retry and correction work |
| AD11 | Reload/reset preview | Initial sample data restored |
| AD12 | Mobile and keyboard | No horizontal page overflow; labels, focus and actions usable |
| AD13 | Observe network during all preview interactions | No API calls or real writes |

After final contract approval, replace preview data operations with API integration in separate vertical slices, starting with Airport CRUD. Retain this design and its tests as evidence, not as proof of real CRUD.
