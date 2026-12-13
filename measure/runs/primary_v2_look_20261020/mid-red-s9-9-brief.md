# The brief of the Red role of S9.9 (Adventure 9.2)

Track: primary_v2_look_20261020. Phase: Phase S9, task S9.9 (Adventure 9.2). Role: Red.
Repository: /home/daniebo/Desktop/Workbooks, branch master.

## The specification

The rows, the mutant sets, the registry rule, and the gates are in `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the part "Phase S9: Interiors of the other 10 Primary books" (the per-book table, "Red rows", "Mutant sets for Green", and "Registry change"). Read that part before you start. Read the fix round parts only for the kit rows: row S9-R11 allows the badge rules and the table of contents rules of the chibi-quest kit, and row S9-R15 holds the helper at three commits.

The table values of this book (the row S9.9 of the per-book table):

| Value | The value |
|---|---|
| Package folder | `adventure-9.2` (the 14 packages `content/primary/adventure-9.2/l01.json` to `l14.json`) |
| Project folder | `primary/adventure-9.2-a2` |
| `seriesName` | `Adventure` |
| `levelNumber` | `9.2` |
| `cefrLevel` | `A2+` |
| `PRINT_BOOKS` key | `adventure-9.2` |
| QR key | `a9-2` |
| Printed name | `Adventure 9.2` |
| Lessons | 14 |
| Delivery file (held, later) | `Primary-Advantage-Adventure-9.2_PDFX-1a.pdf` |

This book holds the CEFR sign in its level (`A2+`), unlike Adventure 8.1 and 8.3, which hold `A2`. The project holds the package value exactly, with the sign.

## What you write

Exactly one test file: `dashboard/__tests__/adventure-9.2-project.test.ts`. It is a short config in the style of `dashboard/__tests__/adventure-8.1-project.test.ts`: it calls `describeBookProject` from `./helpers/book-project-rows` with the table values above, `testFile: 'dashboard/__tests__/adventure-9.2-project.test.ts'`, and `redLog: 'measure/runs/primary_v2_look_20261020/mid-red-s9-9-<your commit sha>.log'`.

You write no other test file and no helper. The helper stays at its three commits, because row S9-R15 pins it, and a change of the helper is a new decision of the orchestrator. You do not add the `PRINT_BOOKS` line and you do not create the project folder: the Green role of this book does both. You write no product file.

## The Thai rule

Your model family is not Claude. Your first command must be a Thai filter script that drops every `th` key and every string with a character in the class U+0E00 to U+0E7F, and that proves 0 Thai characters in its output. Use the filter of the track: `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py`. Read the packages only through the filtered copies. The test file, the log, and every command output hold 0 Thai characters. Prove it with a count of the characters in the class U+0E00 to U+0E7F over your own files.

## The Red run

`RED_TEST_COMMAND`: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/adventure-9.2-project.test.ts`

It must exit 1 with 12 failed rows (S9-R01 to S9-R09, S9-R13, S9-R14, S9-R16), 4 passed rows (S9-R10, S9-R11, S9-R12, S9-R15), and 0 skipped. Another count is a defect of your test file: report it, do not adjust the row to fit.

Also run `npx eslint __tests__/adventure-9.2-project.test.ts --no-error-on-unmatched-pattern` and `npx tsc --noEmit`; both must exit 0.

Every heavy command runs in ONE heavy-run wrapper, never nested:
`HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`
Use `TMPDIR=/home/daniebo/.cache/tmp`.

## The mutant sweep

This book is the seventh Adventure book, so the FULL set applies. The sweep covers the 17 mutants of the Quest 6.1 Red run, the log `measure/runs/primary_v2_look_20261020/mid-red-s9-1-050e1264.log`, in the values of this book:

| Mutant | The change | The row that must fail |
|---|---|---|
| M1 | delete `project.json` | S9-R01 |
| M2 | delete the lesson 05 file | S9-R02 |
| M5 | the look becomes classic | S9-R03 |
| M6 | `levelNumber` becomes a number | S9-R03 |
| M8 | the look becomes classic | S9-R04 |
| M9 | one `article_url` to `/b/a9-2/15` | S9-R05 |
| M10 | one package `meta.key` to `a9-2/9` | S9-R06 |
| M11 | remove `article_url` from lesson 01 | S9-R07 |
| M12 | one word changed in lesson 01 | S9-R08 |
| M13 | `seriesName` becomes `Adventure 9.2` | S9-R09 |
| M14 | one key added to `primary/quest-4-a1/project.json` | S9-R10 |
| M27 | one line added to `dashboard/lib/document-wrapper/styles.ts` | S9-R11 |
| M31 | register `adventure-9.2` with no project folder | S9-R13 |
| M40 | a stray folder `primary/zz-stray-a2/` | S9-R10 |
| M47 | one picture path to a missing file | S9-R14 |
| M48 | one line added to the helper | S9-R15 |
| M49 | `seriesName` Quest with `cefrLevel` A2 | S9-R16 |

Each mutant must fail its named row, and the tree must be clean after each restore.

Three notes from the earlier Red runs hold here:

1. The note of the Quest 6.1 Red run on M11: `WorkbookLessonSchema` marks `article_url` optional, so the first form of S9-R07 passes with `article_url` removed. R05 catches that mutant. The row as it stands in the helper already asserts that each committed lesson holds `article_url` as a string. Do not change the helper. Report the mutant result as it comes.
2. The note of the Adventure 7.1 Red run on M49: the mutant must keep the form of the strategy, `seriesName` Quest with `cefrLevel` A2, and not the form of this book. The A2 preface is the Quest text, so the form `Adventure` with `A2` cannot fail the row. This book holds `A2+`, so the mutant sets the level to `A2` as the strategy says: that also breaks rows S9-R03 and S9-R09, which is expected. Report the result as it comes.
3. The note of the Adventure 8.1 Red run on M11: the helper asserts that each committed lesson holds `article_url` as a string, so the row fails that mutant in this book as well.

Run the sweep OUTSIDE the repository, in a scratch copy, as the Red role of Quest 6.1 did (the method is in the same log): a shallow working copy (`git clone --shared --no-checkout` then a sparse checkout of `primary`, `dashboard`, and `content/primary/adventure-9.2`) under `/home/daniebo/.cache/tmp/`, with `dashboard/node_modules` linked to the repository. In that copy, first build the correct state and show that the 16 rows pass with exit 0: the project folder `primary/adventure-9.2-a2/project.json` with the 5 keys of the table values, the 14 lesson files from `build-workbook-json.ts --media-base '/api/files?root=content&path='`, and the one `PRINT_BOOKS` line `'adventure-9.2': { project: 'adventure-9.2-a2' },`. Then run each mutant, record its exit code and its failing row, restore it, and show the clean state. Delete the scratch copy at the end.

## The log

Write `measure/runs/primary_v2_look_20261020/mid-red-s9-9-<your commit sha>.log`: the header (track, phase, task, role_base_sha, phase_base_sha, date), the Thai rule, the file list, the Red run with the exit code and the row map, the lint and type check results, the scratch proof with the 16 passed, the mutant table with the exit code and the failing row of each mutant, the proof that the repository is clean, and a final block that starts with MEASURE_AGENT_RESULT and ends with END_MEASURE_AGENT_RESULT. The block holds: role, run_id, status, track, phase, task, baseline_sha, role_base_sha, test_command, test_exit, tests, red_rows, pin_rows, lint_exit, tsc_exit, files, scratch_proof, remaining_failures.

## The commits

1. The test file alone: `git add dashboard/__tests__/adventure-9.2-project.test.ts`, subject `measure(red): phase S9 task S9.9 the Adventure 9.2 project tests (track_id: primary_v2_look_20261020)`.
2. Then the log alone, subject `measure(red): phase S9 task S9.9 the red run log (track_id: primary_v2_look_20261020)`.

Stage those paths only. Never `git add -A`. Never stage the untracked files of other roles: `dashboard/AGENTS.md`, `dashboard/raw.json`, `dashboard/l7-counts-pre.out*`, `dashboard/l8-counts-pre.out*`, `video/**`, and the files under `measure/runs/` that are not yours.

Another role may commit in the same repository while you work, and another role may hold the heavy slot. Commit with the path only, so that your commit never carries another role's staged file:
`git commit --only dashboard/__tests__/adventure-9.2-project.test.ts -m '<subject>'`
If the commit fails with a lock error, wait a few seconds and run it again. After each commit run `git show --stat HEAD` and check that it holds only your file.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. You run no build in this role.

## The handoff

The Green role of S9.9 adds the project folder `primary/adventure-9.2-a2` with its 14 lesson files, the `PRINT_BOOKS` line, and then builds the book. Facts changed: none for the company.
