# Submission evidence — December 11, 2026

## Approved demonstration

[Watch the approved SkyLink demo video](https://drive.google.com/file/d/1krbcV38looweu-BqmkK5VOZJC9i5ZA_8/view?usp=sharing).

Darrell recorded the demonstration on a version described by Feras as stable. Feras approved the existing video and confirmed the Drive link works. This is user-confirmed access; the assistant has not independently verified anonymous/instructor access or correspondence between the Drive upload and the local recording. Each member should include this link in their individual Teams submission and verify instructor access.

The supplied local recording is approximately 41:25, 853×480, with an audio track. A visual review sampled frames throughout; audio was not evaluated. Approval is Feras's decision, not a claim of a complete independent acceptance test.

## Screenshots

Feras confirmed saving and sending screenshots 01–18 to Darrell. The local evidence folder and ZIP were inspected during the project review and each contained 18 images. The images cover public pages, sign-in/dashboard, five management pages, referenced-delete rejection and mobile views. The originals are now included in the [cloud screenshot evidence index](evidence/cloud-screenshots/README.md), with a reconciled 18-row capture register. Darrell's receipt has not been independently checked.

The capture register matches all 18 filenames and records image dimensions and file hashes. Unverified capture details and all release identifiers remain explicitly pending. Do not assign a later SHA/deployment to older screenshots without evidence. Static screenshots do not prove ticker motion, all CRUD operations or server restart recovery.

## Release identity and gates

The video visually shows Amplify Deployment 7 as deployed. This is recording evidence, not a fresh AWS console verification or an exact source-SHA match. The earlier Deployment 6 SHA `0fed6658479bf5cc6c29ce9a781f7b02d26a0542` remains historical; do not relabel the video or all screenshots with it automatically.

- Darrell: confirm the recorded/final frontend and backend commit SHAs, deployment branch and Amplify job ID.
- Both: complete teammate-reviewed integration into `feraszen/flight-system-frontend` main and verify the final merged CI. Deployment from Darrell's fork does not complete this merge.
- Darrell: confirm the actual Amplify rewrite rules are saved; both retest direct opening and reload of Arrivals, About us and Documentation. The December 9 independent review found 404s. Video navigation alone does not close this gate.
- Both: confirm whether PR #30's reduced-motion correction is in the final deployment; normal-mode mobile screenshots do not prove it.
- Each member: submit a separate document with names, repository links, Trello, accessible video link, personal contribution and reflection, as required by the assignment.

## Ownership

Feras owns screenshots and frontend evidence; Darrell owns the video and AWS deployment evidence. Recording/delivery can be marked complete separately from the final release freeze. No new cloud test result, merge, deployment or instructor access is claimed by this documentation update.
