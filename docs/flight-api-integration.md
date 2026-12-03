# Connected flight management

Route `/management/flights`, linked from `/admin`. Uses `VITE_ADMIN_API_BASE_URL` and reads the final API's flights, airlines, aircraft, airports and gates. No hard-coded IDs or sample fallback. Public arrivals/departures now use the same final contract; see [board migration](final-flight-board.md).

The exact FlightRequest fields are flightNumber, airlineId, aircraftId, originAirportId, destinationAirportId, nullable departureGateId/arrivalGateId, scheduledDeparture/scheduledArrival and status. Local FlightRequest/FlightResponse/FlightService/FlightStatus sources were reviewed. IDs are numeric; times are ISO 8601 UTC; statuses are SCHEDULED, BOARDING, DELAYED, DEPARTED, ARRIVED, CANCELLED.

The editor labels all schedule inputs UTC and sends a Z timestamp without applying the Windows local timezone. Editing preserves timestamp seconds/milliseconds. Aircraft options belong to the selected airline. Gate options belong to the relevant airport. Changing a parent clears incompatible choices. Empty gates serialize as null. Validation rejects unavailable relationships, identical airports, invalid/calendar-overflow dates and arrival at/before departure. Backend errors preserve input and can still reject stale selections. Create is disabled until two airports and an aircraft assigned to an existing airline are available. Failed lookup loading offers retry.

## Real-service acceptance

December 3: Feras explicitly confirmed successful requested Flight CRUD/reload/cancel-delete tests, then confirmed the four proposed demo flights were saved successfully. This is manual user evidence. Real-service conflict/reference and container-restart/AWS checks remain separate.

1. Add disposable flight TEST01: Air Canada, DEMO-AC1, YYZ to DXB, optional A1/B2 gates, departure 2030-01-01 10:00 UTC, arrival 2030-01-01 23:00 UTC, SCHEDULED. Use returned dropdown records, not assumed IDs.
2. Save, refresh and reload; verify route, UTC times and company.
3. Edit status to BOARDING; save/reload and verify it persists.
4. Exercise airline/aircraft filtering, airport/gate reset, same airports and reversed times; invalid input must not be submitted. Gates may be left unassigned.
5. Cancel deletion; confirm the flight remains. Then confirm deleting TEST01 and reload. Retain all prerequisite airports/airlines/aircraft/gates.
6. Verify real-service duplicate/server errors retain input. Automated fixture checks do not establish this real-service result.

## Proposed demonstration flights (after acceptance)

All dates/times below are fictional UTC project examples. Reuse existing records and choose actual IDs.

| Flight | Company / aircraft | Route | Gates | Departure | Arrival |
|---|---|---|---|---|---|
| DEMO101 | Emirates / DEMO-EK1 | DXB → FRA | B2 → C3 | 2030-01-01 09:00 | 2030-01-01 16:00 |
| DEMO102 | Lufthansa / DEMO-LH1 | FRA → YYZ | C3 → A1 | 2030-01-02 09:00 | 2030-01-02 17:00 |
| DEMO103 | Air Canada / DEMO-AC1 | YYZ → DXB | A1 → B2 | 2030-01-03 09:00 | 2030-01-03 22:00 |
| DEMO104 | Emirates / DEMO-EK1 | DXB → YYZ | B2 → A1 | 2030-01-04 09:00 | 2030-01-04 23:00 |

Passengers are not part of this five-entity final contract; the old Ahmed/Sara/Omar story does not imply passenger CRUD or booking persistence in this increment.

## Evidence and tracker

Feras explicitly confirmed Gate CRUD/reload/cancel-delete tests succeeded, followed by successful retention of the proposed demonstration gates. This is user-executed local final API/MySQL evidence, not independently captured assistant HTTP traffic or proof of container-restart/AWS persistence. Airport, Airline and Aircraft acceptance was previously confirmed similarly.

Flight unit/component/model and intercepted browser tests cover exact payloads, optional gates, real-ID option filtering, calendar dates, UTC conversion, chronology, conflicts, pending saves, create/update/reload/delete and mobile width. Real-service happy-path flight acceptance was confirmed by Feras above. Next: actual final-API public board verification, real-service reference/conflict and restart checks, teammate review/merge of stacked PRs, AWS validation and final demo.
