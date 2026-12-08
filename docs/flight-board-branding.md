# Flight board badges and airline logos

Branch: `feature/flight-board-branding`, based on the live ticker preview. Feras requested status labels styled like the supplied board reference and airline logos next to names.

Public arrivals and departures reuse the same components: scheduled/arrived are pale green, delayed amber, cancelled red, boarding blue and departed light blue. The exact status text remains visible, so meaning does not depend on color. Unknown statuses use a neutral badge; forced-color mode adds an outline. The Flight updates ticker reuses the same badge component and exact color rules for all six statuses, with compact inline padding. Its motion, source, polling and UTC schedule text remain unchanged.

Badges size to their text with small padding; they have no fixed minimum width and do not stretch across a grid cell. Wide boards use automatic table columns. When the flight panel is at most 1050px wide, a CSS container query switches the records to labelled cards, using two columns where space allows and a single column on narrow screens. This avoids squeezing seven columns and breaking company names into letters. Logo and name remain horizontally adjacent in both layouts. Header/background color is unchanged at `#F5F7F6` in the preview.

Airline names are matched against an explicit name-to-IATA allowlist, not numeric database IDs or flight number prefixes. Known logos are local 64px PNG assets displayed at 32px with the airline name alongside. An unknown airline or failed image keeps the name and a generic airplane placeholder. These changes do not modify the API, stored records, schedule times or status values.

## Asset provenance

Original PNG assets were retrieved without alteration from Kiwi.com's airline image service:

| Airline | Code | Source |
|---|---|---|
| Air Canada | AC | https://images.kiwi.com/airlines/64/AC.png |
| Lufthansa | LH | https://images.kiwi.com/airlines/64/LH.png |
| Emirates | EK | https://images.kiwi.com/airlines/64/EK.png |
| WestJet | WS | https://images.kiwi.com/airlines/64/WS.png |
| Porter Airlines | PD | https://images.kiwi.com/airlines/64/PD.png |
| Air Transat | TS | https://images.kiwi.com/airlines/64/TS.png |
| Sunwing Airlines | WG | https://images.kiwi.com/airlines/64/WG.png |

Logos remain their owners' trademarks and identify airlines in the academic demonstration; no affiliation, endorsement or commercial licence is claimed. The source URLs record provenance, not a grant of rights. Refer to airline brand policies before external reuse. Images are self-hosted so visitors do not contact the image supplier.

## Verification

Unit tests cover all status labels, a known logo, image-failure fallback and unknown names. Browser checks verify actual PNG decoding, visible badges, unchanged board data, status refresh and responsive layouts. Existing CRUD, authentication, ticker and Docker checks remain in CI. No production Amplify deployment is made by this branch.
