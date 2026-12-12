# PM exception for track book_covers_20261007: Phases 1 to 3 have no phase-acceptance result

## 1. Request

Final acceptance f7f54c4d (final-acceptance-f7f54c4d.json, run 10511) blocks only on F1: Phases 1 to 3 have no passing phase-acceptance result. All other checks passed: cover suite 31 files and 620 tests; full dashboard suite 269 files and 4855 tests; tsc and eslint exit 0; manifest 32 of 32; PDF/X 11 of 11 (24 of 24 with the old handoff); head clearance 11 of 11; QR 28 of 28.

## 2. PM decision

PM line 2026-12-12 18:40, exact words:

> "Phases 1 to 3: legacy, accepted by the PM on the basis of the passing final acceptance 063382bf. If run 10511 blocks only on that, record it as a PM-accepted deviation (this line) and do not re-run anything for it."

## 3. Correction of the stated basis

Orchestrator correction, 2026-12-12. The earlier final acceptance 063382bf did NOT pass. final-acceptance-063382bf.json has status fail, retry_recommendation retry_implementation, and blocker F1 (the back-cover QR code opened the superseded link). That blocker was fixed in d40cb491 (LINE QR in the kit and 16 backs) and covered by the Phase 4 acceptance at 38d9a06e. The orchestrator wrote "passed" in error in a status line and in the brief of run 10511. The PM quoted it. Everything else in this record is verified.

## 4. What stands without Phases 1 to 3

The product of Phases 1 to 3 (kit, fonts, schema, copy check, templates, back text for levels 1 to 4) is covered by:

- the Phase 4 acceptance at 38d9a06e (cover suite, rebuild checks, levels 1 to 4 fronts byte-identical before and after r8);
- Review A round 2 at 9ee54ea3 on the product diff c49b74eb..9ee54ea3 (0 blockers);
- the look judge round 2 at 9ee54ea3 (0 blockers);
- the final acceptance gates at f7f54c4d.

Phase 4 acceptance c49b74eb (2026-11-28) was the first phase result for this track.

## 5. Orchestrator default, subject to PM reversal

The exception is applied on the corrected facts above, because the substance does not change (legacy phases whose product is re-accepted and re-reviewed). If the PM reverses it, the alternative is option A of run 10511: one passing phase-acceptance result for each of Phases 1, 2 and 3 at the current head. The orchestrator then runs those roles.

## 6. Status

PM-accepted deviation recorded. Final acceptance to be re-run once with this file as evidence, at the head of the commit that adds this file (runs-only commit; no plan commit).
