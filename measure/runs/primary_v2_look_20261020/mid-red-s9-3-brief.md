# The brief of the Red role of S9.3 (Adventure 7.1)

Track: primary_v2_look_20261020. Phase: Phase S9, task S9.3 (Adventure 7.1). Role: Red.
Repository: /home/daniebo/Desktop/Workbooks, branch master.

## The specification

The rows, the mutant sets, the registry rule, and the gates are in `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the part "Phase S9: Interiors of the other 10 Primary books" (the per-book table, "Test files", "Red rows (for each book, in `<book>-project.test.ts`", "Mutant sets for Green", and "Registry change"). Read that part before you start. Read the two fix round parts only for the kit rows: row S9-R11 now allows the badge rules and the table of contents rules of the chibi-quest kit, and row S9-R15 now holds the helper at three commits.

The table values of this book (the row S9.3 of the per-book table):

| Value | The value |
|---|---|
| Package folder | `adventure-7.1` (the 14 packages `content/primary/adventure-7.1/l01.json` to `l14.json`) |
| Project folder | `primary/adventure-7.1-a2` |
| `seriesName` | `Adventure` |
| `levelNumber` | `7.1` |
| `cefrLevel` | `A2-` |
| `PRINT_BOOKS` key | `adventure-7.1` |
| QR key | `a7-1` |
| Printed name | `Adventure 7.1` |
| Lessons | 14 |
| Delivery file (held, later) | `Primary-Advantage-Adventure-7.1_PDFX-1a.pdf` |

## What you write

Exactly one test file: `dashboard/__tests__/adventure-7.1-project.test.ts`. It is a short config in the style of `dashboard/__tests__/quest-6.2-project.test.ts`: it calls `describeBookProject` from `./helpers/book-project-rows` with the table values above, `testFile: 'dashboard/__tests__/adventure-7.1-project.test.ts'`, and `redLog: 'measure/runs/primary_v2_look_20261020/mid-red-s9-3-<your commit sha>.log'`.

You write no other test file and no helper. The helper stays at its three commits, because row S9-R15 pins it, and a change of the helper is a new decision of the orchestrator. You do not add the `PRINT_BOOKS` line and you do not create the project folder: the Green role of this book does both. You write no product file.

## The Thai rule

Your model family is not Claude. Your first command must be a Thai filter script that drops every `th` key and every string with a character in the class U+0E00 to U+0E7F, and that proves 0 Thai characters in its output. Read the packages only through the filtered copies. The test file, the log, and every command output hold 0 Thai characters.

## The Red run

`RED_TEST_COMMAND`: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/adventure-7.1-project.test.ts`

It must exit 1 with 12 failed rows (S9-R01 to S9-R09, S9-R13, S9-R14, S9-R16), 4 passed rows (S9-R10, S9-R11, S9-R12, S9-R15), and 0 skipped. Another count is a defect of your test file: report it, do not adjust the row to fit.

Also run `npx eslint __tests__/adventure-7.1-project.test.ts --no-error-on-unmatched-pattern` and `npx tsc --noEmit`; both must exit 0.

Every heavy command runs in ONE heavy-run wrapper, never nested:
`HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`
Use `TMPDIR=/home/daniebo/.cache/tmp`.

## The mutant sweep

This book is the first of the Adventure series, so the FULL set applies: M1 to M14, M27, M31, M38 (five runs), M40 to M49. Each mutant must fail its named row, and you must show that the tree is clean after each restore.

Run the sweep OUTSIDE the repository, in a scratch copy, as the Red role of Quest 6.1 did (the log `measure/runs/primary_v2_look_20261020/mid-red-s9-1-050e1264.log` describes the method): a shallow working copy (`git clone --shared --no-checkout` then a sparse checkout of `primary`, `dashboard`, and `content/primary/adventure-7.1`) under `/home/daniebo/.cache/tmp/`, with `dashboard/node_modules` linked to the repository. In that copy, first build the correct state and show that the 16 rows pass with exit 0: the project folder `primary/adventure-7.1-a2/project.json` with the 5 keys of the table values, the 14 lesson files from `build-workbook-json.ts --media-base '/api/files?root=content&path='`, and the one `PRINT_BOOKS` line `'adventure-7.1': { project: 'adventure-7.1-a2' },`. Then run each mutant, record its exit code and its failing row, restore it, and show the clean state. Delete the scratch copy at the end.

## The log

Write `measure/runs/primary_v2_look_20261020/mid-red-s9-3-<your commit sha>.log`: the header (track, phase, task, role_base_sha, phase_base_sha, date), the Thai rule, the file list, the Red run with the exit code and the row map, the lint and type check results, the scratch proof with the 16 passed, the mutant table with the exit code and the failing row of each mutant, the proof that the repository is clean, and a final block that starts with MEASURE_AGENT_RESULT and ends with END_MEASURE_AGENT_RESULT. The block holds: role, run_id, status, track, phase, task, baseline_sha, role_base_sha, test_command, test_exit, tests, red_rows, pin_rows, lint_exit, tsc_exit, files, scratch_proof, remaining_failures.

## The commits

1. The test file alone: `git add dashboard/__tests__/adventure-7.1-project.test.ts`, subject `measure(red): phase S9 task S9.3 the Adventure 7.1 project tests (track_id: primary_v2_look_20261020)`.
2. Then the log alone, subject `measure(red): phase S9 task S9.3 the red run log (track_id: primary_v2_look_20261020)`.

Stage those paths only. Never `git add -A`. Never stage the untracked files of other roles: `dashboard/AGENTS.md`, `dashboard/raw.json`, `dashboard/l7-counts-pre.out*`, `dashboard/l8-counts-pre.out*`, `video/**`, and the files under `measure/runs/` that are not yours.

## The delivery rule

No print order, no spend, no deploy, no database write, no dated line. You run no build in this role.

## The handoff

The Green role of S9.3 adds the project folder `primary/adventure-7.1-a2` with its 14 lesson files, the `PRINT_BOOKS` line, and then builds the book. Facts changed: none for the company.
