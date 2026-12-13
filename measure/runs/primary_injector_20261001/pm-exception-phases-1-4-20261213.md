# Exception record: Phases 1 to 4 of primary_injector_20261001

Date: 2026-12-13
Author: Build session, run 10783
Source of the finding: F1 of `measure/runs/primary_injector_20261001/final-acceptance-fd1ebd2e.json` (run 10778).

## What the role-gate contract requires

Each phase of this track needs a passing phase-acceptance result named `phase-acceptance-p<N>-<sha8>.json` in `measure/runs/primary_injector_20261001/`.

## What exists for Phases 1 to 4

No file named `phase-acceptance-p1-*`, `phase-acceptance-p2-*`, `phase-acceptance-p3-*`, or `phase-acceptance-p4-*` exists. No `review-a-p1-*` to `review-a-p4-*` file exists. The track opened on 2026-10-01 before the phase gates of this track began.

| Phase | Acceptance or review evidence that exists | Missing |
|---|---|---|
| 1: Field map | Plan lines 11 and 12 (Phase 1). Commits `46689a71` (field map `docs/content-plans/primary-db-field-map.md`) and `21c53d7a` (C10 read-only verify of 250 packages: 248 match, 2 differ). File `verify-new-c10-20261127.txt`. Plan line 12 cites `21c53d7`. | `phase-acceptance-p1-*.json` |
| 2: Contract and tests | Plan lines 20 and 21 (Phase 2). Commit `46689a71` (mapping functions, 13 tests). Commit `91c27852` (integration tests on PGlite with the legacy schema). | `phase-acceptance-p2-*.json` |
| 3: Implement | Plan lines 25 to 27 (Phase 3). Commit `46689a71` (`inject-lessons.ts` and `verify-lessons.ts`). Commit `d5a116a9` (E12 decision and the production verify result). Files `verify-new-c10-20261127.txt` and `inject-dry-run-new-e12-20261127.txt`. | `phase-acceptance-p3-*.json` |
| 4: Cutover support | Plan lines 31 and 32 (Phase 4). Closed on 2026-12-08 by the strategy role: log `strategy-p4-3b0a8310.log`, file `state-p4-20261208.txt`, commits `c706b9ae` and `14c65497`. Commits `a6f6dbbe` (verify `--target new`), `fe85772c` (rehearsal 1 verify), `0ec566b2` (CNT-01 result of rehearsal 3), and `21c53d7a`. File `verify-new-c10-20261127.txt`. | `phase-acceptance-p4-*.json` |

The strategy log of Phase 4 is a strategy record. It is not a phase-acceptance result.

## Exception

Orchestrator default 2026-12-13, reversible by the PM: Phases 1 to 4 predate the phase acceptance gate of this track; the evidence above is the record; the PM accepts or reverses this exception.

This file does not record an approval. The PM has not yet accepted the exception.

## Other record gaps for the PM

- Five passing results for Phases 5 to 9 omit the key `track_base_sha`:
  - `phase-acceptance-p5-7b0e9477.json`
  - `phase-acceptance-p6-597d2e55.json`
  - `phase-acceptance-p7-e08571f7.json`
  - `phase-acceptance-p8-d13d9c95.json`
  - `phase-acceptance-p9-16f05e83.json`
- These files are audit results. A build role cannot edit them. The PM or an audit role decides how to complete or replace them.
- Phase 10 has no phase-acceptance result either (F1 of the final acceptance). This exception record does not cover Phase 10.
