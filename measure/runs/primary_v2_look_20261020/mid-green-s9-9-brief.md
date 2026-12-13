# The brief of the Green role of S9 task S9.9 (Adventure 9.2)

Track: primary_v2_look_20261020. Phase: Phase S9, the interiors of the other 10 Primary books.
Task: S9.9 (Adventure 9.2). Role: Green (the build role of this book). Route: the Green family, the
`deepseek/deepseek-flash#high` pick of the S9.9 route. Mode: implement and prove.

The Red role of this task is done. Its test file and its log are committed: `acd5ad48` (the test file
`dashboard/__tests__/adventure-9.2-project.test.ts`) and `ef614b4a` (the log
`measure/runs/primary_v2_look_20261020/mid-red-s9-9-8610e584.log`). The Red run at its base exited 1
with 12 failed, 4 passed, 0 skipped. eslint and `tsc --noEmit` exited 0. The 17 mutants of the sweep
each failed their named row in a scratch copy outside the repository. You turn that red into green and
you build the book.

Read first:

1. `measure/tracks/primary_v2_look_20261020/plan.md`, the task S9.9 and the decisions D-S9-1 to D-S9-16.
2. `measure/tracks/primary_v2_look_20261020/test-strategy.md`, the part "Phase S9: Interiors of the other
   10 Primary books" (the rows S9-R01 to S9-R16, the gates S9-V01 to S9-V15) and the part "Phase S9: fix
   round 2" (the decisions D-S9-8 to D-S9-16 and the gate P21).
3. `measure/runs/primary_v2_look_20261020/proof-s5/s6lib.py`, the table BOOKS. The row of
   `adventure-9.2` already exists: project `adventure-9.2-a2`, series Adventure, level 9.2, CEFR A2+,
   QR key `a9-2`, 14 lessons, work folder `primary-v2-look/s9-adventure-9.2`, gates
   `s9-adventure-9.2-gates`, manifest `s9-adventure-9.2-manifest.txt`, look folder
   `~/.cache/s9-adventure-9.2-look`, delivery file `Primary-Advantage-Adventure-9.2_PDFX-1a.pdf`, and the
   S5 proof of this book `primary-v2-look/proof-s5-r11/adventure92-l09.pdf` with the lesson number 9.
   You change no driver file.
4. The log of the last book of the same kind: `measure/runs/primary_v2_look_20261020/jr-green-s9-3-e65a147a.log`
   (Adventure 7.1). Use its method and its gate table.

## The values of this book

| What | Value |
|---|---|
| Package folder | `content/primary/adventure-9.2`, the files `l01.json` to `l14.json` |
| Project folder | `primary/adventure-9.2-a2` |
| `project.json` | exactly five keys: `seriesName` Adventure, `levelNumber` 9.2, `cefrLevel` A2+, `type` primary, `look` chibi-quest |
| The 14 lesson files | `01-<name>.json` to `14-<name>.json` in the project folder, each built from its package |
| The print key | `'adventure-9.2': { project: 'adventure-9.2-a2' }` in `dashboard/lib/print/book-lessons.ts`, with no `name` key |
| The delivery file | `~/Desktop/print-ready/Primary-Advantage-Adventure-9.2_PDFX-1a.pdf`, held, with no date |

The packages of this book hold `meta.cefrLevel` A2+ and the keys `a9-2/1` to `a9-2/14`. The project holds
the level with its sign, `A2+`, exactly as the packages read it. The printed level text keeps the sign.

## Step 1: the Red file turns green

1. Write `primary/adventure-9.2-a2/project.json` with the five keys above and nothing else.
2. Build the 14 lesson files into the project folder, one command per lesson, in one heavy wrapper:
   `cd dashboard && npx tsx scripts/build-workbook-json.ts ../content/primary/adventure-9.2/l<n>.json --media-base '/api/files?root=content&path=' --out ../primary/adventure-9.2-a2/<nn>-<name>.json`.
   The name of each file starts with its two-digit number, `01-` to `14-` (row S9-R05). Use the name
   that the build gives, and keep the names unique.
3. Add the one line of the print key to `dashboard/lib/print/book-lessons.ts`. You change no other line
   of that file (row S9-R13).
4. Run the Red file: `cd dashboard && CI=true npx vitest run __tests__/adventure-9.2-project.test.ts`.
   It must exit 0 with 16 rows passed and 0 skipped. If a row fails, fix the project, not the test.
5. Also run `cd dashboard && npx eslint __tests__/adventure-9.2-project.test.ts __tests__/helpers/book-project-rows.ts`
   and `cd dashboard && npx tsc --noEmit`; both must exit 0.

You edit no test file and no helper. You change no other product file than the one registry line and the
new project folder.

Note on the whole test suite: the Red role of Adventure 9.2 (task S9.9) is done, so its test file passes
after your step 4. Another book may have a red test file in the repository while you work; a failing row
of another book's file is not a fault of this book. Do not change another book's file.

## Step 2: the build

Every heavy command runs in ONE heavy-run wrapper, never nested:
`HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`.
`TMPDIR` is `/home/daniebo/.cache/tmp`; the Ghostscript steps (v03, v04, v07 and the check P16) use
`TMPDIR=/tmp`. The pipeline and the check scripts hold their own wrapper per stage. Never nest a wrapper
inside a wrapper.

1. The pipeline, with the `filter` stage first:
   `S6_BOOK=adventure-9.2 bash measure/runs/primary_v2_look_20261020/proof-s5/s6-pipeline.sh filter html v01 v02 v03 v04 v05 v06 v07`.
   The pipeline stops at the first failed stage. Record the exit code of every stage.
   The `filter` stage is not optional. The Adventure 7.1 run left it out, and the first run of the 21
   checks then failed 6 (P6, P10, P11, P12, P17, P20), because the filtered packages were absent.
2. The kit guard: `bash measure/runs/primary_v2_look_20261020/proof-s5/s9-fix2-kit-check.sh ~/Desktop/print-ready/primary-v2-look/s9-adventure-9.2`.
   It must print `kit guard: PASS`: the built book HTML holds the three table of contents rules, the two
   badge rules, and exactly one rule with `padding-bottom: 17mm`.
3. The look inputs for the judge, in one wrapper each:
   `S6_BOOK=adventure-9.2 S6_LOOK=~/.cache/s9-adventure-9.2-look python3 -I -B proof-s5/make-s6-look.py`,
   then `make-s6-thai-input.py` and `s9-blank-table.py` with the same two env names.
4. The manifest and the checks: `S6_BOOK=adventure-9.2 bash proof-s5/s6-checks-run.sh manifest checks v09 qr`.
5. Then, one wrapper each: `checks-s6.py --v15`, `s9-census.py`, `s6-v06-v13-recheck.py`, and
   `S6_BOOK=adventure-9.2 bash proof-s5/s6-v12-live.sh`.

The head of the branch moves while you work, because another orchestrator commits in the same repository.
The manifest and the checks read the head at the moment they run, so read the `git_head` line of the
manifest and the `same_head` line of P8 and report both. If the head moves after your last run, re-run
the manifest, the 21 checks, the page map and the QR scans at the new head and commit that refresh as its
own commit (as the Adventure 7.1 run did in `bd1ed883`). The record must name the head it ran at.

## What the gates must read

- The record of the checks: `checks run 21, failures 0`. Every check exits 0.
- P21: the table of contents prints one line per lesson: `toc_entries 14 of 14` and
  `target_equals_start_page 14 of 14`. Record the table of contents pages, the tracker page, the entries
  per table of contents page, the page count and the lesson ranges. If P21 fails, stop and report
  `toc_entries` and the lesson that is lost. Do not change the kit (decision D-S9-12).
- P10: 14 of 14 chips, with the printed name Adventure 9.2 and the CEFR A2+.
- P20: 14 of 14 on the same page. The tool of this check changed under decision D-S9-15 and again under
  decision D-S9-16, so run P20 with the tool in the working tree at the moment you run the checks and
  record the commit of that tool (`git log -1 --format=%h -- measure/runs/primary_v2_look_20261020/proof-s5/checks-s6.py`).
  You change no tool. If P20 fails for the book, report the lesson number, the hero page, the count of
  occurrences and the tool commit. You do not change the product to make the check pass.
- V09: the page map of the book. This book holds the S5 proof file, so V09 also compares the map of
  lesson 9 of the book with the map of the proof file `primary-v2-look/proof-s5-r11/adventure92-l09.pdf`.
  Report the count of the differing pages and the line `same_start_pages`. The proof file is read only.
- V11: the 3 QR scans of lessons 1, 8 and 14; each payload equals `https://primary.reading-advantage.com/b/a9-2/<n>`.
- V12: the 3 live reads; each first GET returns 307 to `/th/b/a9-2/<n>`, the second returns 200 with the
  title Primary Advantage.
- V15: 0 prefaces, 14 keep containers, 14 of 14 same page.
- V13: the digest of the delivered file equals the digest in the manifest.
- V06 re-check: the 14 lesson files, each A4, 0 Type 3, 0 not embedded, Answer Key on the last page, and
  the 14 `-pdfx1a.pdf` counterparts.
- V05 census: the face set and the characters, compared with the Quest 5 book.

## The delivery files stay held

- `~/Desktop/print-ready/Primary-Advantage-Adventure-9.2_PDFX-1a.pdf` is the new file of this book. It
  stays held, with no date.
- Do not touch the held files of the other books. Record the digest of each before the build and after
  it, and show that they are unchanged: Quest 5 `b2f2f26dc9c5a4546ff7bbae0f36c88c449b64ff10df3ac76682fd7e991ebec0`,
  Quest 6.1 `e477f55d3c836acac1dbe8c41d4ef9216e41645d1a790a9e600db9a05e46a0fd`,
  Quest 6.2 `8f806a32dce779101a622fed4e8011987d834098ceabdd8ed41b0de791020a14`,
  Adventure 7.1 `80ef41bb39d54c7f26aecd70b1ff1003cae8f013698f4b9af9973c532fd2034c`.
- The held files of Adventure 8.1 and Adventure 8.3 may appear while you work, because the other
  sessions build those books now. Record their digests at the end of your run and show that they do not
  change during your run.
- No print order, no spend, no deploy, no database write, no dated line. No Thai page leaves the build.

## The Thai rule

Your model family is not Claude. The packages hold Thai text. Run the Thai filter
`measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` first, before any read of a package, and
read the packages only through the filtered copies. Your log and your committed files hold 0 Thai
characters. Prove it with a script and report the count.

## The output

- One log: `measure/runs/primary_v2_look_20261020/jr-green-s9-9-<head_sha>.log`. It holds the header, the
  two commands of step 1, the stage table of the build, the gate table with the numbers, the digest
  table of the delivery files, the Thai count, and the faults.
- Two commits:
  1. `measure(green): phase S9 task S9.9 the project folder and the print key of Adventure 9.2 (track_id: primary_v2_look_20261020)`
     with the project folder and the one registry line.
  2. `measure(green): phase S9 task S9.9 the build and the gates of Adventure 9.2 (track_id: primary_v2_look_20261020)`
     with the log, the gate records under `measure/runs/primary_v2_look_20261020/s9-adventure-9.2-gates/`,
     and the manifest `measure/runs/primary_v2_look_20261020/s9-adventure-9.2-manifest.txt`.
- Stage only the owned paths. Never use `git add -A`. Never stage the files of the never-stage list:
  `measure/runs/primary_v2_look_20261020/review-b-s5-d2c2304c.json` and `.log`,
  `measure/runs/primary_v2_look_20261020/strategy-s5-8b27c9ea.log`, `video/storytime-song/scripts/render.mjs`,
  `dashboard/AGENTS.md`, `dashboard/raw.json`, `dashboard/l7-counts-pre.out*`, `dashboard/l8-counts-pre.out*`,
  the root `node_modules/`, the `--help` file and the `-.png` file, and the scratch files
  `measure/runs/primary_v2_look_20261020/proof-s5/check-P*-r*.txt`.
- Another role commits in this repository while you work. Use `git commit --only <paths> -m '<subject>'`
  so that your commit never carries another role's staged file, and check `git show --stat HEAD` after
  each commit.

The registry file `dashboard/lib/print/book-lessons.ts` is shared with the other session. Write your line
with an edit that touches only the line you add. Before you commit, read `git diff --cached -- dashboard/lib/print/book-lessons.ts`:
it must show exactly one added line, yours. If it shows that a line of another book is gone, restore that
line first. After you commit, read `git show HEAD -- dashboard/lib/print/book-lessons.ts` and confirm that
the file still holds the lines of the other books.

The look judge of this book is a separate Claude role after your build. You do not run it. Reply with the
commit shas, the gate table, the numbers of the book (pages, table of contents pages, tracker page,
lesson ranges, delivered digest), the Thai count, and the faults.
