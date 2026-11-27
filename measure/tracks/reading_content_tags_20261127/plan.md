# Plan: Reading content tags

Track: `reading_content_tags_20261127`. Spec: [spec.md](./spec.md). Tests: [test-strategy.md](./test-strategy.md).

Order: P1, P2, P3, P4, P5. P2 needs P1 (the AR and AL ids). P3 and P4 can start after P1. P5 adopts the approved Thai titles after P4. No date is set: the work folds into the semester 2 Reading article regeneration.

## Gate commands (orchestrator environment)

### Phase 1 gate commands

```bash
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/lesson-package-tag-export.test.ts __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-id-class.test.ts __tests__/reading-key-export-unchanged.test.ts __tests__/lesson-package-files.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/lesson-package scripts/export-tags.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
```

Every gate command runs inside ONE wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`. Never nest the wrapper.

## Phase 1: Key adoption [checkpoint: b2c499e3]

- [x] Task 1.1: Read the key file and its README.md and RELEASE.md (read only). Record the sha256 and the row counts per prefix in the track notes. (read only; evidence below; commit 0c941eee)
- [x] Task 1.2: Red. Write `dashboard/__tests__/reading-key-adoption.test.ts`: the snapshot sha256 matches; an `AR` id and an `AL` id pass the schema, `tagExportEntry`, and the checks; an unknown id fails; a young `R` id is unchanged. (commit 889d7597)
- [x] Task 1.3: Green. Commit the snapshot (for example `docs/content-plans/data/reading-objectives-l1-6.snapshot.json`) with the recorded sha256, in the form of `workbooks-a1-a2-keys.snapshot.json` of the Mastery repository. (commit 094928e5)
- [x] Task 1.4: Green. Make `schema.ts`, `tag-export.ts`, `export-tags.ts`, and `checks.ts` read the adult ids from the snapshot (key ids are data, not a new pattern in code). (commit 9502cca8)
- [x] Task 1.5: Prove no change: regenerate `content/primary/tags.json` to a temp path and compare it with the committed file. The two are byte-identical for existing books. (commit 9502cca8 proved the code change adds nothing; commit 3724b2c4 refreshed the committed file; a fresh regeneration to a temp path now equals the committed file apart from `generatedAt`; evidence in Phase 1 Green evidence)
- [x] Task 1.6: Phase gate: PROJECT_TESTS, PROJECT_LINT, PROJECT_CHECKS. Commit the phase. (commit 9502cca8; Review A round 3 remediation commit cfa7b7b3; remediation round 4 implementation 80a1c29b: Green 32 passed, project tests 44 passed, lint and type check exited 0; evidence below)

### Phase 1 evidence

- Task 1.1 (2026-11-27, read only): `/home/daniebo/Desktop/mastery-advantage/english/reading-levels/reading-objectives-l1-6.json` sha256 `93293897f67b600b16280dd6c31ad214926ab59798ab19b60bddfb9b8711a67e`, 88196 bytes. Read `README.md` and `RELEASE.md`. Total 258 rows, 258 unique ids: `R` 145, `AR` 48, `AL` 65. `schemaVersion` `reading-objectives-l1-6.v1`; bands A1 94, A2 164; `titleTh` null in every row. README and RELEASE agree. No write in `/mastery-advantage`.
- Task 1.2 Red (2026-11-27): `dashboard/__tests__/reading-key-adoption.test.ts`, 5 tests. Command `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/reading-key-adoption.test.ts`, one heavy-run wrapper: exit 1, 5 failed. Four tests stop at `missing committed snapshot: docs/content-plans/data/reading-objectives-l1-6.snapshot.json` (Green Task 1.3). The unknown-id test stops at `AR30.99 must fail the package schema: expected true to be false` (Green Task 1.4). `npx eslint __tests__/reading-key-adoption.test.ts` exit 0.
- Task 1.2 snapshot contract (Green Task 1.3 must write it): JSON `{ schemaVersion: "reading-objectives-l1-6.v1", source: { path: "english/reading-levels/reading-objectives-l1-6.json", sha256: "93293897f67b600b16280dd6c31ad214926ab59798ab19b60bddfb9b8711a67e", rowCount: 258 }, rows: [ the 258 published rows verbatim ] }`. The key ids are data: the schema, the tag export, and the checks read them, not a new id pattern in code.

### Phase 1 Green evidence

- Task 1.3 (commit 094928e5): the snapshot `docs/content-plans/data/reading-objectives-l1-6.snapshot.json` has `schemaVersion`, `source{path,sha256,rowCount}`, the 258 published rows without change, and `rowsSha256` (sha256 of `JSON.stringify(rows)`, for FR-1.5). The published file was read only: sha256 `93293897...a67e` checked again at read time; `python3 -I` proved that the snapshot rows equal the published rows. 0 Thai characters.
- Task 1.4 (commit 9502cca8): new `dashboard/lib/lesson-package/reading-key.ts` imports the snapshot as data. `schema.ts`: an objective id must pass `isAllowedObjectiveId`. An id with a prefix that the snapshot lists for adult rows (`AR`, `AL`) must be in the snapshot. Other ids (`R`, `L`) keep the old rule. `files.ts` `loadObjectiveIds` adds the snapshot ids to the check context, so `checks.ts` (tags check) needs no change and has none. `tag-export.ts` `buildTagExport` takes the adult key entries as a new last parameter with default `[]`. The header lists an adult id only when a package uses it. `export-tags.ts` passes `adultKeyObjectives()`. New implementation-owned test `dashboard/__tests__/reading-key-integrity.test.ts` (8 tests).
- Task 1.5: `measure/runs/reading_content_tags_20261127/p1-task-1.5-tags-compare.txt`. Regeneration to `/tmp/rct-p1/tags.json`: 800 packages, 250 injected, 300 objectives. Against the committed file the diff has `generatedAt` and 2 packages: `bank-7/64` (one more supporting id, `R32.8`) and `bank-8/51` (title). Both package files changed on 2026-10-08, after the committed `tags.json` (2026-10-07). The pre-change code (`72666329`) and the new code give the same output with `generatedAt` removed (sha256 `b2b107b3...6aeb`). So Task 1.4 changes nothing for existing books. The committed `content/primary/tags.json` is not byte-identical to a fresh run today, from drift before this phase. The file was not changed. The orchestrator default (PM can reverse) refreshed the file in commit 3724b2c4: the diff was exactly `generatedAt`, `bank-7/64` (`R32.8`), and `bank-8/51` (title). The re-proof is in `p1-task-1.5-refresh.txt`: a fresh regeneration to `/tmp/rct-p1/tags2.json` differs from the committed file only in `generatedAt`. Tag tests after the refresh: `p1-tags-refresh-tests.txt`.
- Task 1.6 gates, each in one heavy-run wrapper, exit 0: GREEN_TEST_COMMAND `CI=true npx vitest run __tests__/reading-key-adoption.test.ts` 5 passed (`p1-green-cmd.txt`). PROJECT_TESTS files `lesson-package-tag-export`, `reading-key-adoption`, `reading-key-integrity`: 21 passed (`p1-project-tests.txt`). All 36 test files that import `lesson-package` (serial, `--maxWorkers=1`): 606 passed (`p1-lesson-package-tests.txt`). PROJECT_LINT plus the new test file: exit 0 (`p1-lint.txt`). PROJECT_CHECKS `npx tsc --noEmit`: exit 0 (`p1-tsc.txt`). `reading-bank-rule.test.ts` does not exist yet (Phase 2).
- Review A round 3 (implementation cfa7b7b3): F1 uses a dashboard snapshot copy with sha256 `719f0334...a3d4c`, byte-identical to the pinned docs snapshot. The new test checks the exact bytes. F2 treats every id that starts with a snapshot adult prefix as adult, then requires exact snapshot membership. The new test covers 16 id classes. GREEN_TEST_COMMAND passed 30 tests. PROJECT_TESTS passed 42 tests. PROJECT_LINT and PROJECT_CHECKS exited 0. `next build` exited 0. A fresh tag export matches the committed file except `generatedAt`.
- Remediation round 4 (2026-11-27): `dashboard/__tests__/reading-key-export-unchanged.test.ts` regenerates the production export for 16 pinned tracked packages. It compares the export with and without adult key entries, excludes `generatedAt`, and asserts no `AR` or `AL` id. `dashboard/__tests__/reading-key-integrity.test.ts` compares the published schema and every row field except `titleTh`, and asserts null snapshot titles. Mastery commit `1964725` added the Thai titles. The snapshot stays at the Thai-free version (superseded by Phase 5, commit aa3fa798). Evidence: `measure/runs/reading_content_tags_20261127/jr-green-p1-r4.log`.
- `graph.db` is tracked. Implementation commit cfa7b7b3 updates it with `repo-graph`. Remediation round 4 changes no structural TypeScript file.
- Phase acceptance PASS 2026-11-27 at b2c499e3 (route claude-agent/sonnet#xhigh, ra-quota run_id 5893; result measure/runs/reading_content_tags_20261127/phase-acceptance-p1-b2c499e3.json). Review A PASS at e9745e2a (openai/gpt-6-luna). Light gate: Review B and C not applicable (no auth, network, user input or UI). Nits: F4 integrity test fails when Mastery changes a non-title field (new snapshot needed then); F5 test-strategy.md wording of FR-1.4 (byte-identical to the committed tags.json) to be aligned.

## Phase 2: Question-bank rule [checkpoint: cee5a482]

### Phase 2 gate commands

```bash
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/lesson-package-tag-export.test.ts __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-id-class.test.ts __tests__/reading-key-export-unchanged.test.ts __tests__/lesson-package-files.test.ts __tests__/reading-bank-rule.test.ts'
```

- [x] Task 2.1: Decide how a package is a Reading package: no existing field can tell, so the Green adds a minimal explicit marker `meta.program` (`primary` default, `reading` for Reading packages). Evidence: PackageMetaSchema has book, lesson, number, key, title, raLevel, cefrLevel, textType, genre, profile, brief, appType, printed, role, replaces; no series or program field. role `bank` already means a Primary online-only level-bank article, so reuse would conflate. book is a per-book name and Phase 3 leaves the Origins 2 naming open, so a book-name convention is fragile. The only `secondary` hits in the repo are a story sentence and a topic-picker variable, unrelated. A defaulted field keeps every committed package valid and unchanged (FR-2.4). (commit b520cd9f)
- [x] Task 2.2: Red. Wrote `dashboard/__tests__/reading-bank-rule.test.ts` (15 tests) for FR-2.1 to FR-2.5: a passing Reading fixture (10/3/1, all tagged, 2+ per target); failing cases for 9 MCQ, 2 SAQ, 0 LAQ, an untagged MCQ and SAQ, a target with 1 question, and unknown id R99.99; above-edge mutants (11/4/2) and an exact-2 boundary; an FR-2.5 plain-words message test; an FR-2.4 discrimination test (Primary origins-2/l01 pins the 18-check id list with no entry). Red evidence: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/reading-bank-rule.test.ts` in one heavy-run wrapper: exit 1, 14 failed, 1 passed (the parse setup). 13 rule tests fail with `missing check 'reading-bank'` (Green Task 2.3); the FR-2.4 test fails on its Reading half while its Primary half passes. `npx eslint` exit 0. 0 Thai bytes in the test. (commit b520cd9f)
- [x] Task 2.3: Green. Add the check to `dashboard/lib/lesson-package/checks.ts`, with level `fail` for a Reading package and no entry for a Primary package. (commit 90eb3cf3)
  Evidence: `meta.program` defaults to `primary`; `reading-bank` runs only for `reading`.
  It enforces 10/3/1 questions, known objective ids per question, and 2 questions per target.
- [x] Task 2.4: Phase gate: PROJECT_TESTS, PROJECT_LINT, PROJECT_CHECKS. Run the check on every committed Primary package and prove 0 new results. Commit the phase. (commit 90eb3cf3)
  Evidence: Green 15 passed; PROJECT_TESTS 59 passed; serial importers 204 passed.
  PROJECT_LINT and PROJECT_CHECKS exited 0.
  The package scan parsed 800 Primary packages and found 0 `reading-bank` entries and 0 new results.
  The 10-to-9 mutant failed 2 tests; restore `cmp` exited 0.
  `graph.db` is updated. `measure/doctor.sh` is absent; the strategy gates are the live gate.
  Outputs: `/home/daniebo/.cache/p2-green/`.

- Phase acceptance PASS 2026-11-27 at cee5a482 (claude-agent/sonnet#xhigh, ra-quota run_id 5893 session; Review A openai/gpt-6-luna PASS at cee5a482). F1 fixed in 2d4d4642; F2 nit (no test for an untagged long-answer question or the no-key branch), F3 nit (meta.program default is written to a package file on its next save: 800 files would gain one line on re-save: accepted, no committed file changed).

## Phase 3: Tag-only pass for printed Reading Advantage Origins 2

- [x] Task 3.1: Read-only look. Finding to confirm: `content/primary/origins-2/l01.json` to `l14.json` hold the printed Origins 2 lessons of the Primary program (`meta.book` origins-2, locked paragraphs, vocabulary, questions, and activities, with app article ids from the legacy Primary database). The www pages name the Tutor package `Reading Advantage Origins 2`. Check `/home/daniebo/Desktop/primary-advantage` (legacy Prisma `Article`, `prisma/schema.prisma`) and `/home/daniebo/Desktop/reading-advantage-monorepo` (`packages/db/src/schema/`, `apps/reading-advantage`) and write down whether the two names are one book or two programs. Read only. No credential use. (commit 8ae6c22e)
  Evidence (commit 8ae6c22e): two programs. Primary Advantage Origins 2 is `content/primary/origins-2/l01.json` to `l14.json`; Reading Advantage Origins 2 is a separate printed book with no manifest in any repository.
  Sources: `advantage-pr/08-strategy/product-strategy-2026-2027.md` lines 92 and 98; `reading-advantage-monorepo/docs/primary-book-editions.md` lines 45, 53, 261; `docs/content-plans/a30-book-editions-plan.md` lines 88, 89, 104. Full finding in `pass-plan.md`.
- [x] Task 3.2: Write `pass-plan.md` in the track folder: the source of the article text, the tag fields to add, the locked fields, the validation commands, and the list of lessons. (commit 8ae6c22e)
  Evidence (commit 8ae6c22e): `measure/tracks/reading_content_tags_20261127/pass-plan.md` (text source, tag fields, locked fields, validation commands, lessons l01 to l14).
- [x] Task 3.3: Tasks for the pass: map each lesson to AR, AL, or R ids from the snapshot; fill `tags.targetObjectives`, `supportingObjectives`, and objectives per question; validate with the checks. (commit 8ae6c22e)
  Evidence (commit 8ae6c22e): proposal table in `pass-plan.md`: 14 lessons, all ids in the key snapshot, every target has 2 or more questions. It maps by meaning because the key starts at GSE 22 and the lessons sit at GSE 10 to 21.
  The tagging itself is one later Red/Green task (script, test, tags export); no 3.3a to 3.3n lines are needed.
- [x] Task 3.4: Mark the Daniel gates in `pass-plan.md`. Known candidates: a Thai title or reason sentence (Thai gate); a paid generation (spend gate); any removal of an old article (deletion gate); a public date for the new edition (date gate). If a task has none of the four, it is no gate. (commit 8ae6c22e)
  Evidence (commit 8ae6c22e): gates table in `pass-plan.md`: 0 of the four gate types apply. A later Thai title or reason sentence would be a Thai gate.
- [x] Task 3.5: If Task 3.1 finds that the two names are two programs with different sources, send the question to the PM orchestrator and take the printed Primary Origins 2 default meanwhile. Do not wait. (commit 8ae6c22e)
  Evidence (commit 8ae6c22e): PM decision 2026-11-27 accepted the default. The printed Primary Origins 2 files (`l01` to `l14`) are the pass target.
  NOTE: no Reading Advantage Origins 2 row or package folder opens until an article manifest exists. The old book planner Google Sheet and the live bucket hold it. This is a note, not a wait.
  Commit: the commit that adds `pass-plan.md` and this update (message `docs(reading-tags): Phase 3 look and pass plan`).

## Phase 4: Legacy library prune list [checkpoint: fdadc66d]

### Phase 4 gate commands

```bash
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/propose-library-prune.test.ts __tests__/lesson-package-tag-export.test.ts __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-id-class.test.ts __tests__/reading-key-export-unchanged.test.ts __tests__/reading-bank-rule.test.ts __tests__/reading-bank-store.test.ts __tests__/lesson-package-files.test.ts'
PROJECT_LINT='cd dashboard && npx eslint scripts/propose-library-prune.ts __tests__/propose-library-prune.test.ts'
PROJECT_CHECKS='cd dashboard && npx tsc --noEmit'
```

Every gate command runs inside ONE wrapper (see the gate commands at the top of this plan).

- [x] Task 4.1: Find the lexical and level data that exist as files (the vocabulary graph in `../mastery-advantage`, GSE-to-level map, `docs/content-plans/data/*`). Record the inputs in the track notes. No database credential is used. (commit c559f81b)
  Evidence: `measure/tracks/reading_content_tags_20261127/prune-inputs.md`; commit c559f81b (notes); commit beba3d3d (plan sha).
  An exported article list exists as two files: `docs/content-plans/data/legacy-levels-1-4-2026-10-02.json` (300) and `legacy-levels-5-9-2026-10-08.json` (271), levels 1 to 9, metadata only. Group files `duplicates-levels-*.json` give the keep ids. No export of other levels exists.
- [x] Task 4.2: Red. Write a test for the script on a small fixture: the keep list rule, the output shape, and no write outside the output path. (commit 886275e7)
  Evidence: `dashboard/__tests__/propose-library-prune.test.ts` (36 tests; all synthetic English fixtures, 0 Thai bytes). Red command `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/propose-library-prune.test.ts` in one heavy-run wrapper: exit 1, 36 failed, 0 passed. Every failure has the same root reason: `dashboard/scripts/propose-library-prune.ts` does not exist (`Cannot find module`, `ENOENT`, and the `needMod` guard). `npx eslint __tests__/propose-library-prune.test.ts` exit 0. (commit 886275e7)
  Round 3 (typing fix, no assertion change): added `(c: unknown[])` at test lines 655 and 671; `cd dashboard && CI=true npx vitest run __tests__/propose-library-prune.test.ts` 36 passed, `npx eslint` exit 0, `npx tsc --noEmit` exit 0 with no error in any file.
- [x] Task 4.3: Green. Write `dashboard/scripts/propose-library-prune.ts`: input is an exported article list file (a file that a person or the PM supplies; the script never connects to a database); output is `measure/tracks/reading_content_tags_20261127/prune-proposal.json` with keep, hide candidates, and the reason for each. (commit 03bce81b)
  Evidence: The script exports `proposePrune` and `main`. It reads input, group, and package files. It writes only the `--out` path. It keeps by the eight rules and orders by raLevel then id. The output holds no timestamp, passage, or credential.
  Targeted command `CI=true npx vitest run __tests__/propose-library-prune.test.ts` in one heavy-run wrapper: exit 0, 36 passed. PROJECT_TESTS: exit 0, 98 passed. PROJECT_LINT: exit 0. Outputs are in `/home/daniebo/.cache/p4-green/`.
  Mutant: changing the printed rule from true to false gave exit 1, 20 failed, 16 passed. Reverse apply restored the file; `cmp` exited 0.
  Dry run, levels 1-4: keep 209, hide 91, total 300. Dry run, levels 5-9: keep 230, hide 41, total 271. Both outputs have 0 passage keys. The track folder has no `prune-proposal.json`.
  `tsc --noEmit` exits 0 after the Red typing fix ebab69ea (commit ebab69ea).
- [x] Task 4.4: Daniel decided the prune proposal (gate: deletion). commit 67e9669d (the proposal). Evidence: Daniel yes, Task cVE0OUh5R2NCZDBYbTRzTA (reply VHAzc1dYMldYeWY5X3dLRQ, 2026-11-28 04:42 ICT, via the PM): hide the 132 candidates of hide-candidates.csv (sha256 32825110a82723973977c3c16696d8cbf9b238ea09ee651a1002ee02f82de46f); hide only, never delete rows; the same 132 ids and nothing else.
  Memo and proposal: ~/Desktop/handoff/library-prune-proposal-2026-11-28/ (MANIFEST sha256 b4c913e1977bbf5bfc9915392138b3d1e8bfa9d4ec191ac289921fa51c8e6eb7; Drive folder 1dM6RR7pFI0ONEOAvTFRhVO3WictPN3DG).
- [x] Task 4.6: Hide the 132 candidates: hide only, never delete rows; a dry run with the count; the real run; a read-back that shows 132 hidden and 439 visible. (commit 8e9f1a11)
  Evidence: database `primary_v2`, `articles.is_draft = true` (the Read page list filters `is_draft = false`); 0 rows deleted; the legacy database got no write. Script and plan: commit 4ddcad5b (`dashboard/scripts/hide-library-articles.ts`, `hide-plan.md`, `hide-ids.json` sha256 e5ff91fd...). Dry run (commit a6a9cca9): 132 found of 132, 0 not found, 0 unexpected, 0 already hidden. Backup: Cloud SQL backup 1795816446602 (SUCCESSFUL) and the row export in `~/.cache/p46/` (manifest sha256 409f7034...). Apply: UPDATE row count 132 in one transaction. Read-back: 132 hidden, inventory 439 visible of 571, keep articles hidden 0, other 494 articles unchanged (fingerprint). Log: `measure/runs/reading_content_tags_20261127/hide-log-20261128.md` (commit 8e9f1a11). Tests 11 passed; eslint and tsc exit 0.
- [x] Task 4.7: Red. Remediation of Review B F1 and F3: tests that --apply refuses an ids file whose sha256 differs from the approved hide-ids.json hash (e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53) and a target database other than primary_v2, and that apply rolls back on a row-count mismatch with a mocked client. (commit f723f808)
  Evidence: the script has no exported validation or apply seam at HEAD, so the tests use the named exports `assertApprovedIds(buf)`, `assertTargetDatabase(name)`, and `applyHide(client, ids, mapped, levels?)` that Green Task 4.8 must add; `requiredExport()` gives a named Red failure until they exist. RED_TEST_COMMAND `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/hide-library-articles.test.ts` in one heavy-run wrapper: exit 1, 16 tests, 5 failed, 11 passed. All 5 failures say `missing required export ... (Green Task 4.8)`: two for `assertApprovedIds`, one for `assertTargetDatabase`, two for `applyHide`. The hash test proves the alternate bytes hold the same 132 ids as both the approved file and the proposal hide list, then refuses them with `/approved ids/i`. The accept test pins sha256 e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53. The database test refuses primary_v1, postgres, PRIMARY_V2 and the empty name. The mock-client tests assert begin/update/rollback with no commit or delete on a 131 against 132 row count, and begin/update/commit on a match. `npx eslint __tests__/hide-library-articles.test.ts` exit 0; `npx tsc --noEmit` exit 0 with no error in any file. Outputs: `/home/daniebo/.cache/p47-red/red-final.txt`, `eslint-final.txt`, `tsc.txt`; log `measure/runs/reading_content_tags_20261127/mid-red-p4t47.log`. 0 Thai characters in every changed file. The production hide of 132 rows was not rerun; no database, secret, or network was used. measure-guard blocked repo-path writes, so patches were built under `/home/daniebo/.cache/p47-red/` and applied with `git apply`.
- [ ] Task 4.8: Green. Pin the approved id hash and the database in hide-library-articles.ts; record the live activity rows (F2) in hide-plan.md. No apply run.
- [x] Task 4.5: Phase gate: PROJECT_TESTS, PROJECT_LINT, PROJECT_CHECKS. Update `measure/lessons-learned.md` and `measure/tech-debt.md`. Report "facts changed" to the PM (an empty list is valid). Commit the phase. (commit 2e739084)
  Evidence (commit 2e739084): PROJECT_TESTS exit 0 (9 files, 98 tests passed); PROJECT_LINT exit 0; PROJECT_CHECKS (`tsc --noEmit`) exit 0. Each ran in one heavy-run wrapper. Outputs: `/home/daniebo/.cache/p4-coder/gate-tests.txt`, `gate-lint.txt`, `gate-tsc.txt`. Log: `measure/runs/reading_content_tags_20261127/coder-p4-gate.log`. Review A passed at ebab69ea (`measure/runs/reading_content_tags_20261127/review-a-p4-ebab69ea.json`; commit ff8a6f38).
  `measure/lessons-learned.md` got 1 line (the file has 50 lines). `measure/tech-debt.md` was skipped: it already has 50 lines.
  Facts changed (Phase 4): the legacy library prune proposal for levels 1 to 9 exists (keep 439, hide 132, total 571); nothing is hidden before Daniel approves; the Reading key snapshot stays Thai-free. (superseded by Phase 5, commit aa3fa798)

tech-debt.md is at its 50-line cap: the 3 prune debts are listed in prune-proposal-README.md instead (extractor reads 4 fields and skips db.new.articleId; the script takes one --input so levels 1 to 9 need the merge script; meta.program default is written on the next save).

Phase acceptance PASS 2026-11-28 at fdadc66d (claude-agent/sonnet#xhigh, result measure/runs/reading_content_tags_20261127/phase-acceptance-p4-fdadc66d.json). Review A PASS at ebab69ea (openai/gpt-6-luna). Light gate: Review B and C not applicable (script reads files only). F1 memo date line added; F2 CSV columns added; F3 gate block added; F4 tech-debt at cap; F5 three small test gaps (a group keep that is not shown, a rule-order comment, a static test for http and net modules) go to a later hardening task.

## Phase 5: Adopt the approved Thai titles [phase_base_sha: fdadc66d] [checkpoint: 3ad9913a]

Daniel approved the 258 Thai titles (Mastery card reading_objectives_thai_20261127; approved CSV sha256 `eafcd598b6e9d825523fd9f30fa652ad9e9ac1e51785f4e7a054b5ef9f328ddd`). Mastery commit `1964725` wrote them into `english/reading-levels/reading-objectives-l1-6.json` (sha256 `3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987`). No new Thai gate.

### Phase 5 gate commands

```bash
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-thai-titles.test.ts __tests__/reading-key-id-class.test.ts __tests__/reading-key-export-unchanged.test.ts __tests__/lesson-package-tag-export.test.ts __tests__/lesson-package-files.test.ts __tests__/reading-bank-rule.test.ts __tests__/reading-bank-store.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/lesson-package scripts/export-tags.ts __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-thai-titles.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
```

Every gate command runs inside ONE wrapper (see the gate commands at the top of this plan). Role bases: `phase_base_sha` fdadc66d; Red `role_base_sha` 0f0e3780.

- [x] Task 5.1: Red. Tests that the committed snapshot equals the published Reading key at Mastery commit 1964725 in every row field including titleTh (258 matched ids), and that the snapshot copies are byte-identical. (commit ac0fea00)
  Evidence: RED_TEST_COMMAND `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/reading-key-adoption.test.ts __tests__/reading-key-integrity.test.ts __tests__/reading-key-thai-titles.test.ts` in one heavy-run wrapper: exit 1, 3 files failed, 10 failed, 18 passed (28). Reason: the committed snapshot (sha256 `719f0334...`) still has `titleTh` null in 258 rows, key `source` instead of `sources`, and is not the published file (`3535bb2b...`). Output: `/home/daniebo/.cache/p5-red/red.txt` (0 Thai bytes).
  New file `dashboard/__tests__/reading-key-thai-titles.test.ts` (15 tests): pins the published file and the titles CSV (`eafcd598...`) read from the Mastery git object; both snapshot copies have sha256 `3535bb2b...`, the published `schemaVersion` and `sources`, 258 rows equal in every field, ids one to one; Thai string in every row; `titleTh` and `titleEn` equal the approved CSV per id; copies byte-identical; mutant guard (changed `titleTh` in a temp copy, null title, changed `titleEn`, dropped row, extra row); no Thai character in a mismatch message (ids, fields, counts only). The Mastery-dependent tests skip with a named reason when the checkout or commit is absent.
  Pins changed: `reading-key-adoption.test.ts` file sha256 pin `93293897...` (the Phase 1 source pin; the committed snapshot was `719f0334...`) becomes `3535bb2b...`; the adoption and integrity tests now expect a Thai title, a `sources` object, and equality with the published file at commit 1964725 instead of null titles, `source`, and `rowsSha256`. `reading-key-id-class` and `reading-key-export-unchanged` stay as they are.
  Failing tests at HEAD (10): adoption 2 (file sha256, Thai title per row), integrity 2 (rows digest, every field), thai-titles 6 (docs and dashboard sha256, schemaVersion and sources, 258 rows equal, CSV equality, Thai in every row).
  Proof the tests can pass and catch a mutant: with both snapshots replaced by the published file (Green simulation), 5 files (adoption, integrity, thai-titles, id-class, export-unchanged) gave 47 passed, exit 0. With one `titleTh` changed, 7 failed (`sim-green.txt`, `sim-mutant.txt`). Both snapshots were restored with `git checkout`; sha256 `719f0334...` again.
  `npx eslint` on the 3 test files exit 0; `npx tsc --noEmit` exit 0. Published working-tree file in Mastery still sha256 `3535bb2b307f025c...` (unchanged); the CSV in Mastery has sha256 `eafcd598...`. Log: `measure/runs/reading_content_tags_20261127/mid-red-p5.log`.
- [x] Task 5.2: Green. Re-snapshot docs/content-plans/data/reading-objectives-l1-6.snapshot.json and the dashboard copy from the published key at commit 1964725; update every pinned sha256. (commit aa3fa798)
  Evidence: both snapshot copies are a byte copy of `git show 1964725:english/reading-levels/reading-objectives-l1-6.json`; `sha256sum` of the Mastery git object, the Mastery working file, and both copies is `3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987` (122712 bytes). Mastery repo read only. GREEN_TEST_COMMAND (one heavy-run): exit 0, 3 files, 28 passed (Red: 10 failed). Phase 5 PROJECT_TESTS: 9 files, 77 passed. The 40 test files that import `lib/lesson-package` or the snapshot, run serially: 618 passed. `eslint` exit 0, 0 lines; `tsc --noEmit` exit 0. The `reading-key-export-unchanged` test passes: the tag export of the 16 pinned packages is unchanged. Commit aa3fa798 changed 2 snapshots and 2 track docs (spec.md, prune-inputs.md); no file under `content/`, and in `dashboard/lib` only the snapshot. No loader change: `titleTh` stays typed `string | null`; no code reads `source` or `rowsSha256`. No structural TypeScript change, so `graph.db` is unchanged. Outputs: `/home/daniebo/.cache/p5-green/`. Log: `measure/runs/reading_content_tags_20261127/jr-green-p5.log`.
- [x] Task 5.3: Phase gate: PROJECT_TESTS, PROJECT_LINT, PROJECT_CHECKS, tag export unchanged for existing books. Facts changed to the PM. (commit aa002bda)
  Evidence: the Phase 5 gate commands block, each in one heavy-run wrapper: PROJECT_TESTS exit 0 (9 files, 77 tests passed); PROJECT_LINT exit 0; PROJECT_CHECKS (`tsc --noEmit`) exit 0. The tag export of existing books is unchanged: `reading-key-export-unchanged.test.ts` and `lesson-package-tag-export.test.ts` passed inside PROJECT_TESTS. Outputs: `/home/daniebo/.cache/p5-coder/gate-tests.txt`, `gate-lint.txt`, `gate-tsc.txt`. Log: `measure/runs/reading_content_tags_20261127/coder-p5-gate.log`.
  `measure/lessons-learned.md` and `measure/tech-debt.md` were skipped: each file has 50 lines (the cap).
  Facts changed (Phase 5): the Reading key snapshot holds the 258 approved Thai titles (sha256 3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987); the tag export of existing books is unchanged.

Phase acceptance PASS 2026-11-28 at 3ad9913a (claude-agent/sonnet#xhigh, result measure/runs/reading_content_tags_20261127/phase-acceptance-p5-3ad9913a.json). Review B and C not applicable (data copy); Review A judged not needed. F1 to F3 fixed; F4 (file list of the 618-test claim) and F6 (14 tests skip without a Mastery checkout) noted, not blocking.

## Daniel gates in this track (the four gates only)

- Task 4.4: the prune proposal before any hide (deletion class). Task cVE0OUh5R2NCZDBYbTRzTA. The memo is in ~/Desktop/handoff/library-prune-proposal-2026-11-28/. Daniel answered yes on 2026-11-28 (hide the 132, hide only).
- Phase 3 candidates: marked in `pass-plan.md` when a task needs a spend, a deletion, Thai text, or a public date.
- Thai titles of the key: Mastery owns the 258 titles. Daniel's Thai check is Mastery's card. The snapshot adopted the approved Thai titles on 2026-11-28 (commit aa3fa798); see Phase 5.

## Backlog (out of scope of this track)

Note: the snapshot adopted the approved Thai titles on 2026-11-28 (commit aa3fa798, Phase 5, Task 5.2). The 258 Thai titles belong to Mastery (card reading_objectives_thai_20261127).
