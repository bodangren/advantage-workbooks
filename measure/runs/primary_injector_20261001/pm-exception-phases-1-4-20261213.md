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
- Phase 10 has no passing phase-acceptance result either (F1 of the final acceptance). The section "Phase 10 (added 2026-12-13)" below covers Phase 10.

## Phase 10 (added 2026-12-13)

Source of the finding: run 10784, `phase-acceptance-p10-32e859f0.json` and `.log`. The role gave status `fail` on prerequisites and ran no test gate.

### What the Phase 10 record holds

Phase 10 was planned with one Review A in three rounds (Task 10.4), a rehearsal on a copy (Task 10.5), and the real run (Task 10.6). The risk class is high (test-strategy.md, Phase 10, section 4). Section 9 of that part names one review, Task 10.4.

| Item | File and commit |
|---|---|
| Review A round 1, FAIL, findings F1 to F6 | `review-a-p10-5c9d86db.json`, audited SHA `5c9d86db7dc474bf604e31f890ff72527cd60e3e` |
| Review A round 2, FAIL, findings F14 to F21 | `review-a-p10-77ec8ef7.json`, audited SHA `77ec8ef725ee1952a202fc20881645dde20852c0` |
| Review A round 3, PASS, 0 blockers, nonblocking F26 to F29, 26 tests pass | `review-a-p10-6b4ee88f.json`, audited SHA `6b4ee88fd36a9d74ab96b03e21e60f6464a4b818` (run 10329) |
| Plan record of the three rounds | commit `d29ac65a` (Task 10.4) |
| Red logs | `mid-red-p10-5e9ef20c.log`, `mid-red-p10-r2-88b4da0e.log`, `mid-red-p10-r3-77ec8ef7.log`. Commits `84c39a25`, `98dc0460`, `0c020acf` |
| Green logs | `jr-green-p10-84c39a25.log`, `jr-green-p10-r2-98dc0460.log`, `jr-green-p10-r3-0c020acf.log`. Commits `fa02802d`, `31d3a00b`, `bc766d7b` |
| Rehearsal on a copy | `delete-new-articles-copy-20261212.txt` and `jr-green-p10-t105-3360f645.log`. Commit `a9a0a540` |
| Production deletion | `delete-new-articles-prod-20261213.txt` and `jr-green-p10-t106-60f6d3d9.log`. Commit `50368547` |

The mutants M10-1 to M10-12 are in `green-10-3-mutants-84c39a25.txt`. The mutants of the two fix rounds are in `green-10-4b-mutants-98dc0460.txt` and `green-10-4d-mutants-0c020acf.txt`.

### What the phase-acceptance role found missing

- F1 [Blocker]: Review A round 3 passed at `6b4ee88f`, not at the SHA of the run. The range holds non-test changes (plan and registry), so the test-only exception did not apply.
- F2 [Blocker]: No Review B or Review C result targets the SHA of the run. The strategy marks the security and CLI API reviews as applicable.
- F3 [Blocker]: No adversarial result binds the matrix M10-1 to M10-12 to the SHA of the run.
- F4 [Blocker]: HEAD moved during preflight, from `32e859f0` to `0ce3d20d`.

### Path check run on 2026-12-13

Command: `git diff --stat 6b4ee88f..HEAD -- dashboard/scripts/delete-new-articles.ts dashboard/__tests__/delete-new-articles.test.ts dashboard/lib/inject`

Output: empty (exit 0). HEAD was `0ce3d20d81aaa7ab3b71c93b6204ea2ac2363385`. The script, its test, and `dashboard/lib/inject` did not change after the Review A PASS at `6b4ee88f`.

### Exception

Orchestrator default 2026-12-13, reversible by the PM: the production deletion is done and its read-only checks pass (861 rows of 41 articles deleted, 21 rows kept, student answers 0 changes). The one Review A in three rounds, the rehearsal and the real run are the record of Phase 10. The orchestrator does not start a second review chain for a script that has run. The PM accepts or reverses this exception; the final acceptance judges it with the full suite.

This section does not record an approval. The PM has not yet accepted the exception.
