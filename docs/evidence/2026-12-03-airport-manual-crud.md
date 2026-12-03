# Airport real-service manual verification

Reported and confirmed by Feras on December 3, 2026, using the local React page `/management/airports`, final Spring Boot API on port 8081 and the Docker MySQL database. This evidence is distinct from intercepted browser fixtures and from Darrell's tests on his own machine.

| Scenario | Evidence / outcome |
|---|---|
| Create and read | YYZ was added and appeared after browser reload; screenshot supplied in chat. |
| Demonstration records | YYZ, DXB and FRA appear with their expected cities, countries and time zones in supplied screenshots. |
| Update and reload | Disposable ZZZ record renamed to Updated Test Airport; screenshot supplied, and user confirmed the requested tests succeeded. |
| Cancel deletion | User confirmed the requested cancellation test succeeded. |
| Confirm deletion and reload | Earlier supplied screenshot shows the empty result after reload; final disposable-record cleanup was confirmed by the user. |

The final instruction was to retain YYZ/DXB/FRA and delete only the separate ZZZ test record. User replied “نجحت الاختبارات” (the tests succeeded). No claim is made that the assistant executed or captured HTTP traffic for these manual operations.

Browser reload demonstrates retrieval through the real backend. It does not by itself prove persistence across container recreation, backend restart or AWS deployment. No local 400/409 or referenced-delete scenario is claimed here; those have separate automated coverage and remain real-service follow-up checks. PR review/merge remains pending.
