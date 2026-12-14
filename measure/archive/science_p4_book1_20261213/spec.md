# Track: Science Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Author model: claude-agent/sonnet#xhigh (run_id 10975). Track setup 2026-12-13. Revised 2026-12-14 after the spec review of 0fea860b (run_id 10982). Revised again 2026-12-14 after the second spec review of 0393f738 (run_id 10989). No third review follows (see the section "Spec review record"). Revised a third time 2026-12-14 after the two strategy roles (run_id 10997). The file `test-strategy.md` is the contract for the gates. Where this file and the strategy differ, this file follows the strategy.

Source: PM card of 2026-12-13 23:40. The PM names the card `science_p4_book1_20261213`. The card is funded under the capacity outcome `workbooks-print` (F3).

## Overview

Science Advantage P3 Book 1 is written, printed and checked. The two P3 tracks `science_p3_book1_lesson1_20261204` and `science_p3_book1_lessons_2_14_20261205` fixed the lesson shape, the package shape, the checker, the print path, the new look and the look check method. Only the publication question of Daniel (Task R2hqbW5pYmI1YUxKRU52Sw) still waits.

This card writes Science Advantage P4 Book 1: lessons 1 to 14 in one card. The P3 book needed one card for lesson 1 and one card for the 13 other lessons. The shape is fixed now, so lesson 1 of P4 needs no card of its own.

Each lesson is one package in the lesson shape of the P3 book. Each lesson takes the next P4 indicator in the strand order of the Mastery release `sci-th-primary-20261203-r01`. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

The strategy names Science P3 Book 1 and P4 Book 1, demo-ready by the freeze 2027-01-22 (F1). The capacity plan gives a stop rule on 2027-01-15: if P4 Book 1 is not half authored and reviewed, the Science demo keeps P4 only (F2). This card reads the rule as follows. By 2027-01-15, 7 of the 14 lessons are written, checked and content reviewed. The plan therefore holds one content review after lesson 7 and one at the end. A dated check on 2027-01-15 records the progress, also while an exception opening pauses the work. A dated check on 2027-01-22 records each unresolved freeze risk (section "Dates and the stop rule").

The English text is written here. The Thai is not. Every Thai field keeps a `[TH: <hint>]` slot marker, exactly as in P3. Daniel checks the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the topic list, the ordered indicator list, the slot lists, the real snapshot and the PDFs stay outside the public repository. Nothing is published, and no real data is pushed, while the publication question stays with Daniel.

The fact finding of this setup (section "What the P3 harness hard-codes") found no code change that every P4 lesson needs. The Science renderer already prints the v2 look. The Science schema and checker already accept grade 4. The plan therefore plans no product change. It holds one conditional exception phase with at most two openings, E1 and E2 (section "The controlled exception"). An opening runs only if a blocking print defect or a spec finding needs a product fix. The Math card has a real code delta: see `measure/tracks/math_p4_book1_20261213/spec.md`.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there. Every fact was probed on 2026-12-13 at HEAD `95903636` of this repository and at HEAD `8c9a2cc` of the Mastery repository. A source that names a probe is a read-only command of the setup day: a listing, a hash, or a count of JSON keys. The record of the same value in this run is the log of the pre-flight task. The release folders are immutable by their sha256 values (F16), so a count of the release is stable. A count of tests, lint problems or checker rows is volatile, so this table holds none.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy (version 1.26) names Science Advantage with P3 Book 1 and P4 Book 1, a lesson shape of 12 steps (8 from the English lesson and 4 inquiry steps), demo-ready by the freeze 2027-01-22, print order by 2027-03-26. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:3` (version), `:116` |
| F2 | The capacity plan gives Science P3 and P4 Book 1 together 28 lessons, December to January, 9 weeks, and 3.9 hours of Daniel's review each week. The order is Science, then Math, then Zhongwen. The Science stop rule date is 2027-01-15. The lanes split from 2027-01-04. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:28`, `:49`, `:50`, `:51` |
| F3 | The capacity outcome `workbooks-print` lists `science_p4_book1_20261213` and `math_p4_book1_20261213` among its tracks. Its `due` is null. | `../advantage-pr/measure/portfolio.json:51-62` (tracks at `:54-60`) |
| F4 | The P3 Science cards are finished except for publication. The board entry holds the status: final acceptance passed, the archive waits for Task R2hqbW5pYmI1YUxKRU52Sw. | `measure/tracks.md:138-141` |
| F5 | The Science lesson shape has 12 step ids in a fixed order, from `before-you-explore` to `lesson-reflection`. Eight steps are `english` and four are `inquiry`: `investigate`, `record-data`, `explain`, `apply`. | `dashboard/lib/workbook-schema.ts:154-158`, `:167-180` |
| F6 | The lesson schema is strict. The grade is `z.number().int().min(1).max(6)`, so grade 4 parses today. The package meta takes the same grade range. A test row already accepts grades 3 and 4 and rejects 0, 7, 3.5, the string "3" and null. | `dashboard/lib/workbook-schema.ts:407`; `dashboard/lib/science/package.ts:44`; `dashboard/__tests__/science-lesson-schema.test.ts:203-214` |
| F7 | The checker has one fixed list of row ids, `SCIENCE_CHECK_IDS`. The rows before `style-words` can fail. The `style-*` rows only warn. The row `meta-agree` compares `indicator`, `lesson_number` and `grade` of the meta with the lesson. Every row reads the raw JSON. The checker accepts the flag `open` at steps 8 and 10. It checks no hint length, and it warns only (row `style-pictures`) when the picture count is not 3. A synthetic package with open answers at steps 8 and 10, a one-word hint and one picture gave 0 FAIL in the spec review. | `dashboard/lib/science/checks.ts:7-14`, `:336` (`isAnswerShape`), `:445-457`, `:554-557` (the answer shape of steps 5, 6, 8 and 10), `:595-603` (`checkPictures`), `:666-669` (`stylePictures`); `measure/runs/science_p4_book1_20261213/spec-review-0fea860b.json` (F4) |
| F8 | The checker CLI needs `--snapshot` in check mode and takes `--release` as an option. It holds no path of a book. | `dashboard/scripts/check-science-package.ts:56-59` |
| F9 | The renderer reads the grade and the lesson number from the package. The title is `Science Advantage Workbook - Lesson <number>: <title>`, and the series level is `Grade <grade>`. | `dashboard/lib/science/render.ts:139`, `:152` |
| F10 | The Science CSS sets body `14pt`, step title `18pt`, write space `18mm` (min-height) and drawing space `70mm` (min-height). It also defines a `.step-subtitle` rule of `15pt`. No Science partial prints an element with that class, so the 15pt rule has no printed effect today. No renderer change is needed for the other sizes. | `dashboard/lib/science/styles.ts:19`, `:71`, `:82`, `:84-88`, `:211`, `:240`; probe: a search of `dashboard/templates/partials/science` for `step-subtitle` finds 0 matches, 2026-12-13 |
| F11 | The single-lesson print script and the look input script hold no P3 string and no grade. A search of both for the strings `P3`, `grade` and `Book` finds nothing. | `dashboard/scripts/print/make-science-lesson-pdf.ts`; `dashboard/scripts/print/science-look-inputs.ts` (probe: a case-insensitive search for the three strings, 2026-12-13) |
| F12 | The batch print script holds three P3 pins: the list of lesson numbers 2 to 14, the usage text, and the PDF name `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`. The `--list` mode is the only reader of the list. The plan and print modes read every `sNN.json` of the folder. | `dashboard/scripts/print/make-science-lessons-pdf.ts:13` (list), `:23` (usage), `:169` (name, in `planBatch`), `:334` (`--list`) |
| F13 | The order mode is `runOrderCheck`. It needs `--packages` and `--order` only. Its reader `readOrderPackages` loads every `.json` file of the folder and reads `meta.lesson_number` and `meta.indicator`. It does not read the file name. Lesson N takes line N of the order file. The file name pattern `sNN.json` and the check of the file number against the lesson number sit in the batch planner `planBatch` only. A renamed file therefore passes the order mode. The order mode writes nothing and needs no Chrome. | `dashboard/scripts/print/make-science-lessons-pdf.ts:140-169` (`planBatch`), `:194-215` (`readOrderPackages`), `:227-259` (`runOrderCheck`), `:244` (line N for lesson N); `measure/runs/science_p4_book1_20261213/spec-review-0fea860b.json` (F6) |
| F14 | The batch test pins the three P3 values: `EXPECTED_NUMBERS` 2 to 14 and the `--list` row B1, and the PDF name in the row B3. The row B5 checks the plan mode only. The rows B8 and B9 cover the order mode and do not cover lesson 1. | `dashboard/__tests__/science-lesson-batch.test.ts:42`, `:147-160` (B1), `:195-219` (B3), `:249` (B5), `:368` (B8), `:392` (B9) |
| F15 | No file of `dashboard/` names the handoff folder `science-p3-b1`, the file `p3-indicator-order.txt` or the file `lessons-2-14.tsv`. Only the plan gate rows name them, as arguments. Two synthetic fixtures hold the book label `science-p3-synthetic` and the id grammar of a P3 fixture. They are synthetic and need no change. | search of `dashboard/` for the three names, 2026-12-13; `dashboard/__tests__/fixtures/science-fixtures.ts:14`, `:229`, `:344` |
| F16 | The release folder holds three files. Their sha256 values equal the values of the MANIFEST, so the release is immutable. The knowledge space holds the node list and the edge list. The release scope is grades 3 and 4. | `~/Desktop/mastery-advantage/science/th-primary/versions/sci-th-primary-20261203-r01/MANIFEST.txt`; `sci-th-primary-knowledge-space.json` (`nodes`, `edges`); probe: `sha256sum` of the three files, 2026-12-13 |
| F17 | The release holds indicator nodes of grade 3 and of grade 4. Every indicator is a node of kind `skill`. The probe found 25 of grade 3 and 21 of grade 4. The P4 indicators sit in 4 strands: 5, 8, 3 and 5 indicators. | `sci-th-primary-knowledge-space.json` (`nodes[].metadata.grade`, `.strand`, `.number`); probe: a count by grade and strand, 2026-12-13. The record of this run is the `p4_indicators` label of `ORDER_PREFLIGHT`. |
| F18 | The snapshot in the P3 handoff folder holds the same node ids as the release and every P4 indicator id. It holds the id, the kind and the generic English title of each node, and no Thai text. The P4 card writes its own snapshot with `science-release-snapshot.ts --write`. | `~/Desktop/handoff/science-p3-b1/snapshot/sci-th-primary-20261203-r01.snapshot.json` (`nodes`); probe: a comparison of the two `nodes[].id` lists, 2026-12-13 |
| F19 | The sort key (strand, standard code as two numbers, grade, indicator number) reproduces the P3 order file of Science line for line. The P4 indicators of Science stand in numeric order in the release file. The Math release does not. The lessons learned say that a release can list indicator ten before indicator two. The sort must be numeric and must not read the file order. | `~/Desktop/handoff/science-p3-b1/topics/p3-indicator-order.txt`; a probe of 2026-12-13; `measure/lessons-learned.md:33` |
| F20 | The first 14 P4 indicators in strand order sit in strands 1, 2 and 3: 5, 8 and 1 lessons. The release holds P4 indicators beyond lesson 14. Those belong to a later card and are out of scope. | a probe of the knowledge space with the F19 sort key, 2026-12-13 |
| F21 | The Mastery domain card closed with its phase acceptance at 0 Blockers. The release is the one that the P3 book used. | `~/Desktop/mastery-advantage/measure/runs/science_th_p3_p4_domain_20261203/phase-acceptance-p3-d18227d.json`; `closeout-d18227d.json` (probe: the `status` key of each file, 2026-12-13) |
| F22 | The lesson 1 spec of P3 holds the lesson content rules: the style defaults (8 key words, 4 paragraphs of 35 to 60 words, 4 questions with 3 options, 8 match items, 4 fill items, 3 language questions, 3 reflection prompts, 3 pictures), the reading level (a sentence of 12 words or fewer, the present simple), the blocking set of the look check and the blocking set of the content review. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md:42-43`, `:46-47` (F14, F15, F18, F19 of that spec); `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:1053`, `:716` |
| F23 | The P3 lessons card learned these rules: a model answer that states a count needs a named set in the materials and in the student text; audit the duplicates across every English field; run `INDICATOR_ORDER` right after each package. | `measure/lessons-learned.md:33` |
| F24 | The Math P3 card wrote three audit scripts outside the repository. They read `mNN.json` packages of the Math shape. Science has no such script. A Science lesson of the P3 card used scratch scripts for each lesson. | `~/.cache/math-p3-audit/language_audit.py:153`, `duplicate_audit.py:45`, `log_copy_scan.py:32` (the `--packages` interface); probe: a listing of `~/.cache`, 2026-12-13 |
| F25 | The folders `~/.cache/sci-p4`, `~/.cache/sci-p5`, `~/.cache/sci-p3-*` and `~/.cache/math-p4-*` exist. They belong to the phases of the P3 cards. This card names its scratch folders `~/.cache/sci-g4-*`, so that no folder collides. | probe: a listing of `~/.cache`, 2026-12-13 |
| F26 | The folder `~/Desktop/handoff/science-p4-b1/` does not exist at setup. The P3 folder holds the sub-folders `package`, `topics`, `slots`, `snapshot` and `pdf`. | probe: a listing of `~/Desktop/handoff/`, 2026-12-13 |
| F27 | The base lint list is a live value. This spec pins no count. The first task of the plan copies the live list from one `npm run lint` run at the base, before any file changes. The log of that task is the record. | `plan.md`, Phase 1, the task "Record the Phase 1 base" |
| F28 | The publication question: Task R2hqbW5pYmI1YUxKRU52Sw stays open. No real data is pushed. A path that moves at the P3 archive is read from `measure/archive/` then. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/plan.md:304`; `measure/tracks.md:140` |
| F29 | The independent review rule: the look verdict belongs to an independent content review role, and the writer of a lesson does not give it. The look check reads every page of the PDF, not only the changed pages. After a fix, the review role looks again at every page of each changed lesson. | `measure/tracks/math_p3_book1_lessons_2_14_20261207/spec.md:156`, `:158`, `:160`; `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md:41`, `:194` |
| F30 | The step 4 partial prints no picture. The step 6 partial in the drawing mode prints no column. A picture on step 4, or a populated `columns` list with `mode: drawing`, therefore loses its printable slot under the frozen renderer. | `dashboard/templates/partials/science/collect-vocabulary.html:1-5`; `dashboard/templates/partials/science/record-data.html:3-12`; `dashboard/lib/science/render.ts:65` (`isTable`) |

## What the P3 harness hard-codes

The PM card asked for the exact list of the code that the P3 cards used, and what must change for P4 Book 1 lessons 1 to 14.

| What | Where | P3 value | Needed for P4 | Decision |
|---|---|---|---|---|
| The lesson grade | `dashboard/lib/workbook-schema.ts:407`; `dashboard/lib/science/package.ts:44` | `min(1).max(6)` | grade 4 | No change. Grade 4 parses (F6). |
| The checker rows and flags | `dashboard/lib/science/checks.ts:7-14`; `dashboard/scripts/check-science-package.ts:56-59` | no grade pin; paths come from arguments | the P4 snapshot path | No change. The plan passes the P4 snapshot path. |
| The renderer title and level | `dashboard/lib/science/render.ts:139`, `:152` | read from the package | none | No change. |
| The v2 look | `dashboard/lib/science/styles.ts` | v2 sizes in force | none | No change (F10). |
| The single-lesson print scripts | `make-science-lesson-pdf.ts`, `make-pdfx.ts`, `science-look-inputs.ts` | no P3 string | none | No change (F11). |
| The batch script: lesson numbers | `make-science-lessons-pdf.ts:13`, `:334` | 2 to 14, read by `--list` only | 1 to 14 | Not needed by any P4 gate. A debt item (see below). |
| The batch script: PDF name and usage | `make-science-lessons-pdf.ts:23`, `:169` | `P3-Book-1` | `P4-Book-1` | Not needed by any P4 gate. A debt item. |
| The batch order mode | `make-science-lessons-pdf.ts:194-215`, `:227-259`, `:244` | lesson N takes line N; the file name is not read (F13) | lessons 1 to 14 | No change. `INDICATOR_ORDER` runs as it is. `SHAPE_AUDIT` checks the file name set up to the expected final lesson number. |
| The batch test rows | `science-lesson-batch.test.ts:42`, `:147-160`, `:219` | pin the three P3 values | none | The frozen file stays as it is. |
| The handoff folder names | plan gate rows only (F15) | `science-p3-b1`, `p3-indicator-order.txt` | `science-p4-b1`, `p4-indicator-order.txt` | An argument change in the plan. |
| The scratch folders | plan gate rows only | `~/.cache/sci-p3-look` | `~/.cache/sci-g4-look` | An argument change in the plan. |
| The checker gaps (F7, F30) | `dashboard/lib/science/checks.ts:336`, `:595`, `:666` | not checked: the model kind of steps 8 and 10, the hint length, the picture count, the brief length, a picture on step 4, a column in the drawing mode, the file name set | checked | A scratch shape audit script. No product change. |
| The audit scripts | outside the repository (F24) | none for Science | four Science scripts and a control generator | One task in Phase 1, before any task that needs a script. Route: any. |

**Decision.** The PM rule is: plan a harness phase only for the real P3-to-P4 delta, and decide by the code. The lesson tasks run `PACKAGE_CHECK`, `SHAPE_AUDIT`, `SLOT_LIST`, `INDICATOR_ORDER`, `PRINT_COMPILE` and `LOOK_CHECK`. None of these reads a P3 value. The batch print mode and the `--list` mode are not part of any lesson task, because `PRINT_COMPILE` names the single-lesson scripts. The delta of Science is data, arguments and four scratch scripts. No product file changes in the base phases. The plan holds one conditional exception phase.

**Debt.** The batch print script keeps its P3 pins. If a later card needs a P4 batch print, that card adds a `--book` option with the default `P3-Book-1` and a new test file. The closeout task records this in `measure/tech-debt.md`.

## The controlled exception

The product files stay frozen at the immutable base. The base is `track_base_sha`, the parent of the first commit of this track. One exception exists. The plan names it Phase E. Phase E has at most two openings, E1 and E2.

- **The product files** are `dashboard/lib/science/`, `dashboard/templates/partials/science/`, `dashboard/scripts/check-science-package.ts`, `dashboard/scripts/science-release-snapshot.ts`, the two Science print scripts and the look input script, the tests and fixtures with a Science name, and the Science block of `dashboard/lib/workbook-schema.ts`.
- **When an opening runs.** An opening runs only if a blocking print defect or a spec finding needs a product fix. A blocking print defect is a blocking look finding of section (e) whose cause is the renderer, a template, the CSS or a print script. A spec finding is a wrong-output finding of the review pass. A content problem does not open Phase E. The content fix round repairs it in the package.
- **The two openings.** E1 opens at the first such defect. E2 opens only if a new product defect appears after E1 closed. E1 is closed when its verification task has committed. A product defect that the E1 look checks or the E1 Review A record, and that E1 does not fix, also opens E2. Each opening has its own base SHA (the HEAD when it opens). Each opening has its own Red test file with the opening number in its name. Each opening has its own section of the record. A third need stops the card. The orchestrator then writes the finding in the record and tells the PM.
- **What an opening holds.** A Red task with a failing test for the defect. A Green task by a different model family. A full reprint of every lesson already printed. A fresh look check of every page of every reprinted lesson, by a review role other than the Green role. A Review A of the exception diff. A reconcile task. A verification task.
- **The rule of the record.** The record is the run file `measure/runs/science_p4_book1_20261213/exception-record.md`. Every commit that touches a product file is an exception commit. The role that makes the commit writes its SHA and its file list into the record right after the commit. It does this in the same task. It commits the record. The guard task that follows reads the record. No guard needs a SHA that a later task records. The record lists the recorded commits. The reconcile task compares the record with `git log` and adds no commit line. `git log` only reconciles the record. A product file that differs from the base without a recorded commit is a blocking finding.
- **All openings together.** The guard compares the union of the records of all openings with the product diff since `track_base_sha`. It also compares each opening with its own base SHA.
- **The schema history.** The guard compares each commit that touches `dashboard/lib/workbook-schema.ts` with its parent. The Science block text of the commit must equal the Science block text of its parent, unless the commit is recorded. An edit and its reversal show as two changed commits, also when the net diff is empty.
- **The limit.** A fix that needs a file outside the product list is not in this exception. Such a file is a shared print file, the document wrapper, the shared print CSS, or the Math block of the schema. The role stops, and the orchestrator asks the PM. A recorded commit holds only files of the product list and the Science block of the schema. A recorded commit that also edits another file fails the guard (plan, gate rows `EXCEPTION_GUARD` and `RECORD_COMMIT_SCOPE`).
- **No exception, no change.** When Phase E does not run, no product file differs from the base. The plan then marks Phase E as not run, with the review results as evidence.

## The publication rule

Option A is in force, as in P3 (F28). The rule adds the P4 folder.

- **Public and tracked:** code, schema, checker, the batch print and look tooling, the tests, and synthetic fixtures with made-up node ids in the grammar `sci.test.`. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 1 to 14, the topic list, the ordered indicator list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/science-p4-b1/` with the sub-folders `package/`, `topics/`, `slots/`, `snapshot/` and `pdf/`.
- **Why outside the repository:** no stray `git add` can stage the folder. Every worktree sees the same copy. `git clean` cannot delete it.
- **The logs** of this track hold labels, counts, hashes, lesson numbers, step names, item numbers and file paths. They hold no lesson text and no node id.
- **No push of real data.** The real packages, the snapshots, the slot lists, the topic lists and the PDFs are outside the repository, so no push can carry them. The role that makes a commit of tracked labels and counts may push it, after the leak checks pass for its staged paths. On a rejected push, the role runs `git pull --rebase` and pushes again. It never uses a force push, an amend or a reset. The publication of the book waits for the publication answer of Task R2hqbW5pYmI1YUxKRU52Sw.

## The Thai rule

- A role that opens a real package, the real snapshot, a slot list, a PDF, a page image or the release folder runs on a Claude route.
- A non-Claude role never opens those files. A non-Claude role that opens any other file runs its Thai filter first. The filter drops every Thai code point (U+0E00 to U+0E7F) and proves that its output holds none.
- Every file that this track writes holds 0 Thai code points.
- No role of this track writes Thai text. The Thai field of every package holds a `[TH: <hint>]` marker only.
- The Thai fill is Daniel's own later task, through his own gate. This card does not wait for it.
- The `ra-quota pick <role>` route: every role of this plan takes the exact route that `ra-quota pick <role>` prints for its role name. A task that needs a Claude route says so, and the pick excludes every non-Claude family. A pick with no route means that the step waits. No task uses a fallback route.

## The lesson list and the internal topic list

The 14 lessons of this card are lessons 1 to 14 of Science Advantage P4 Book 1.

- **Strand order** means this sort key: the strand number first, then the Thai standard code as two numbers, then the grade, then the indicator number as a number. The sort is numeric, never by the text of the id and never by the order of the release file (F19). The same key gave the P3 order file, so the P4 order file follows the rule of the P3 book.
- Lesson N takes the Nth P4 indicator in the strand order. Lesson 1 takes the first and lesson 14 takes the fourteenth. The order comes from the release graph and the real snapshot.
- The ordered P4 indicator list is an internal file. It lives at `~/Desktop/handoff/science-p4-b1/topics/p4-indicator-order.txt`, one id per line, in ASCII. A Claude pre-flight writes it before the first lesson task.
- The topic list is a second internal file. It lives at `~/Desktop/handoff/science-p4-b1/topics/lessons-1-14.tsv`. The pre-flight writes one line for each lesson: the lesson number, the indicator id, the row id, the process term id when the release links one, and a short English topic. Each lesson task adds the key English words and corrects the topic when the row needs it. The file never enters a tracked file.
- The node tags of a lesson come only from the real snapshot. A tag that is not in the snapshot fails the package check (F7).
- The science content of a lesson stays inside the row of its indicator. The row of the indicator names the core content of the lesson. A statement beyond the row is a blocking finding of the content review.
- The release links no process term to some indicators. A lesson then carries the indicator only, and the lesson invents no link (Math addendum M5).
- If the release holds fewer than 14 P4 indicators, the lesson tasks stop at the last available indicator and the closeout records the shortfall. The setup probe shows no shortfall (F17).

## The indicator order check

- The batch script `make-science-lessons-pdf.ts` runs in order mode: `--packages <folder>` and `--order <file>`. It reads the `meta.indicator` of each package and compares it with the line of its lesson number. It prints `lesson: N indicator_order: ok` per lesson and `indicator_order_result: pass` at the end. A wrong, a repeated and a missing entry each exit non-zero (F13).
- The known gap F-V1 of the P3 card stays: the order mode does not read the file name (F13). A renamed file passes it. The shape audit script closes the gap without a product change. It takes the expected final lesson number as the required argument `--expected-last`. It compares the full expected file name set, `s01.json` up to that final lesson, with the file names. It also compares the lesson numbers of each package, `meta.lesson_number` and `lesson.lesson_number`. A removed last package then fails the check, also when the earlier lesson logs still exist. It runs in each lesson task, after each fix round, and at each phase verification.
- The check needs no `--out`, writes nothing, and needs no Chrome. The script prints the lesson number and the label, never an id.

## Functional Requirements

### (a) Each lesson is a package in the P3 lesson shape

- Lessons 1 to 14 of Science Advantage P4 Book 1. One package file for each lesson: `s01.json` to `s14.json`.
- Each package holds 12 steps in the order of F5, with the kinds of F5. The step ids, the kinds and the step fields do not change.
- The package holds `meta.grade` 4 and `lesson.grade` 4. The `meta.book` value is `science-p4-b1`.
- Each package holds the same bilingual fields as the P3 lessons. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]`.
- The hint is 2 to 8 English words. It names the role of the Thai line. It is not a translation. The shape audit counts the tokens between `[TH: ` and `]` of each hint (plan, decisions D1 and D6). A token is a run of non-space characters that holds a letter or a digit. The P3 rule is in `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md` line 161. The checker accepts 1 to 80 characters (`dashboard/lib/science/checks.ts` line 85), so the shape audit closes the gap.
- Every graded item holds its answer reference. Steps 5 and 6 carry the flag `open` or a model. Steps 8 and 10 carry a model answer, never the flag `open`. Steps 7, 9 and 11 carry their own references.
- Each lesson holds exactly three placeholder pictures with unique slot ids. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief` of one to three sentences. The audit counts sentences by the plan decision D2 (the P3 rule is in `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md` line 163). No picture holds a `file` key, and no lesson holds an audio key or a paid media key.
- No picture sits on step 4, and step 6 in the drawing mode holds an empty `columns` list (F30). Both rules keep every slot printable under the frozen renderer.
- The file name `sNN.json`, `meta.lesson_number` and `lesson.lesson_number` all equal the lesson number NN (F13).
- The style defaults of F22 apply. The lesson log lists each style row that warns, by row id and step number, with one note for each.

### (b) Each lesson takes the next P4 indicator, and the tags come from the snapshot

- Lesson N takes the Nth P4 indicator in the strand order.
- The node tags of a lesson come only from the real snapshot in `~/Desktop/handoff/science-p4-b1/snapshot/`. A tag that is not in the snapshot fails the package check.
- Every step of a lesson holds at least 1 node id. The lesson holds the indicator id, and at least 1 step tags it.
- The topic list and the ordered indicator list live in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (c) The science content stays inside the row, and the English stays at the P3 level

- The science content of a lesson stays inside the row of its indicator. The lesson makes no other science claim.
- The English is for P4 Thai learners of English. The limits of the P3 book hold: a sentence of 12 words or fewer, an instruction of 10 words or fewer, a question stem of 12 words or fewer, a choice of 6 words or fewer. The plan decisions D1 to D3 define the token, the sentence and the field classes: visible, answer, label, hint, brief, choice, instruction and stem. The gate row `LANGUAGE_AUDIT` lists the path of each class. The text uses the present simple, no passive and no idiom.
- A model answer that states a count names the set of objects in the materials and in the student text (F23).
- A fixed frame is an instruction sentence that the lesson template fixes word for word. It holds no lesson-specific word. The duplicate audit lists a fixed frame by step id, item number and count only. The frame-eligible paths are instruction frames only: step 1 `prediction_prompt.en`, step 4 `prompt.en` and the three frames of step 8 (plan, decision D5). No other field is frame-eligible, and a new path needs a plan change. A whole value of 4 tokens or more that two packages share is a duplicate, unless it is a listed frame (plan, decision D4).
- A lesson that uses a Thai numeral form, or any other Thai script form, in its row text holds an English form and a slot marker only. The Thai card decides the Thai form (Math addendum M3).
- Every investigate step uses safe classroom materials and holds one safety line.

### (d) The print follows the v2 look that already exists

- The Science renderer prints the v2 look (F10). The product files stay frozen at `track_base_sha`, with one controlled exception (section "The controlled exception").
- The frozen files are `dashboard/lib/science/styles.ts`, `dashboard/lib/science/render.ts` and `dashboard/templates/partials/science/`. A guard in the plan proves that they differ from the base only by recorded exception commits.
- The student book holds no answer key, no answer text and no answer reference value.
- The student book prints one Thai slot marker for every printable slot. The printable count equals the `slots` label less the answer-reference slots (Math addendum M6; the Science P3 logs hold the same rule).
- Each picture prints one labelled placeholder box that holds the slot id and the caption. The placeholder holds no image file. `PRINT_COMPILE` checks each printed box against the slot id and the caption of its picture (F30).
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless it is a blocking look finding or a wrong output. A blocking print defect opens Phase E. Every printed lesson is then reprinted and looked at again, by a reviewer other than the fixer.

### (e) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p4-b1/pdf/`. The file of lesson N is named `Science-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`, outside the repository.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page, with the 11 blocking rules and the 5 note rules of the archived look card (F22; the rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`). The blocking set of the P3 card holds these defects: a missing or misplaced step, a wrong step number, clipped or overlapping text, and a placeholder box without its label. It also holds a slot marker that is missing or after the English, an answer key in the book, a blank page, a write-in area with no height, and body text under 14 pt.
- The look check records the placeholder rules (rules 9 and 10) as `not applicable`, never as a pass. The Science shape holds no `file` key, and a labelled placeholder is the specified output.
- The look verdict belongs to the independent content review role of the phase. The lesson writer does not give the verdict on the lesson that the writer wrote (Math P3 rule).
- A blocking look finding goes by its cause. A content cause (the text, a tag, a picture entry) goes to the content fix round of the phase. A product cause (the renderer, a template, the CSS, a print script) goes to Phase E. After each fix, the file is compiled again. The content review role looks again at every page of each changed lesson. A lesson writer or a fixer never gives that verdict. A package edit always runs on a Claude route, through a content fix task. A task with Route: any writes records only and never edits a package. After every content fix, also a fix after the review pass, a fresh independent look verdict of every page of each changed lesson is required.

### (f) The content reviews

- One content review runs after lesson 7. It covers lessons 1 to 7. It reads the real packages, the rows of the indicators and every page of every PDF. It writes the look check files of those lessons.
- One content review runs at the end. It covers lessons 8 to 14 and the cross-lesson duplicates of all 14. It writes the look check files of lessons 8 to 14.
- The blocking set of the content review: an answer reference that is wrong; a statement that is false or outside the row; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step; and a blocking look finding of section (e). Every other finding goes to `measure/tech-debt.md`.
- A blocking finding is fixed in the same phase, by its cause (section (e)). The review role reads every page of each changed lesson again.

### (g) The Thai text is not written here

- The Thai slots stay marked in every lesson.
- The Thai fill is Daniel's own later task, through his own gate. This card does not write Thai text.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (h) Nothing is published

- No real data is pushed while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw). A commit of tracked labels and counts may be pushed by the role that makes it.
- No tracked file of this track holds a real node id, a real title or a lesson text. The rule covers the track folder and the runs folder.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase and at the verification task of each opening of Phase E.

## Non-functional requirements

- **Frozen product files, one controlled exception.** No product file differs from `track_base_sha`, except the files of the exception commits that the plan records (section "The controlled exception"). The net product diff is a subset of the union of the files of those commits, and nothing else changes. Every recorded commit is an ancestor of HEAD. A recorded commit that a later recorded commit reverts is allowed. The Science block of the schema is checked commit by commit, so an edit and its reversal show.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** A control proves that the grep works.
- **No release data in the public repository.** `RELEASE_LEAK_CHECK` proves it.
- **Read-only on the other repositories.** The release folder is read, never written.
- **Logs hold no lesson text.** A Claude role scans the logs and records against the real packages (`LOG_COPY_SCAN`). The scan finds runs of 6 or more words, and it finds whole titles and short fields of any length, one-word fields included. A one-word field counts when it stands alone in a record: in quotes, in a code span, or alone in a line or a table cell. A Claude role reads each such match in place and rewrites the record line. The whole-value scan matches only in the log and evidence files that this track writes. It also matches in the two memory files and in the commit message dump. It does not match in `spec.md`, `plan.md` or `test-strategy.md`. It runs with synthetic controls in Phase 1. It runs on the real records at the end of lesson 1, at each phase verification, at the final acceptance and at the closeout.
- **Independent verdicts.** The writer of a lesson never gives its look verdict. The reviewer of a reprint is never the fixer (F29). A content fix gets a fresh independent verdict of every affected page.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.

## Dates and the stop rule

| Date | What | Source |
|---|---|---|
| 2026-12-13 | Card opened. | PM card |
| 2027-01-04 | The lanes split. | F2 |
| 2027-01-15 | Stop rule: 7 of 14 lessons written and content reviewed. The dated check records the progress on this date, also while an opening of Phase E pauses the work. The orchestrator tells the PM of a shortfall at once. | F2 |
| 2027-01-22 | Demo-ready, the freeze. By this date the dated check records each unresolved freeze risk in the plan. | F1 |
| 2027-03-26 | Print order by this date. | F1 |

The plan orders the work so that lessons 1 to 7 and their content review end first. The stop rule record task of Phase 2 writes the date and the lesson count into the run folder. If the review of lessons 1 to 7 does not close by 2027-01-15, the orchestrator tells the PM. The card does not decide the demo scope. The two dated check tasks run on their dates, in any phase. An exception opening can pause Phase 2 before the stop rule record task. The dated check of 2027-01-15 then records the progress by itself. If the closeout runs before a date, the closeout task writes that dated check with its own date.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Science assets, the guide character, the step icons and the smiley faces.
- The teacher book, and the teacher book Science path.
- P3 Book 1, P4 Book 2 and every other subject. The P4 indicators beyond lesson 14 are for a later card.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Science lesson shape, the package schema or the checker rows. A change to the renderer is allowed only through Phase E.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, and the Primary package schema.
- A P4 batch print option (see the debt note above).
- A cover, a book wrapper, and a digital twin for Science.

## Acceptance Criteria

Each item has a command or a test in `plan.md`. No count is pinned here. A count in a log is evidence.

### One set for each lesson, for lessons 1 to 14

- [ ] The package file of lesson N is in `~/Desktop/handoff/science-p4-b1/package/sNN.json`, and no tracked file holds it.
- [ ] The package holds 12 steps in the order of F5, with the kinds of F5, `meta.grade` 4 and `lesson.grade` 4.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL. Its labels hold `steps: 12`, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0.
- [ ] Every `th` of the package holds a slot marker, and the count of Thai characters in the package is 0.
- [ ] Every graded item of the package holds its answer reference, and steps 8 and 10 hold a model answer (`SHAPE_AUDIT`).
- [ ] Every node id of the package is in the snapshot, and the indicator of the lesson is the Nth P4 indicator in strand order.
- [ ] The package holds exactly three placeholder pictures, none on step 4, each with an English `forge_brief` of one to three sentences and no `file` key. Every hint holds 2 to 8 words. Step 6 in the drawing mode holds no column (`SHAPE_AUDIT`).
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson. `SHAPE_AUDIT` runs with `--expected-last` set to the highest lesson number due. It confirms the full expected file name set up to that number and both lesson numbers of each package. A control that removes the last file fails.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite. Both run again after each content fix round.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p4-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The student book prints one `[TH:` marker per printable slot, and the count equals the `slots` label less the answer-reference slots. Each printed picture box matches the slot id and the caption of its picture.
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The look check file of lesson N reads rules 9 and 10 as `not applicable`, never as a pass.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.
- [ ] The content review of the phase holds no open finding from the blocking set of section (f).

### The set for the card

- [ ] The pre-flight writes the ordered P4 indicator list and the topic list, and it reports the count of available P4 indicators before any lesson task.
- [ ] The P4 snapshot passes `RELEASE_VERIFY`, and its sha256 equals the sha256 of the P3 snapshot of the same release.
- [ ] The net product diff against `track_base_sha` lists only files of the recorded exception commits of all openings: it is a subset of their union. Every recorded commit is an ancestor of HEAD, and a recorded commit that a later one reverts is allowed. Every commit that touches a product file is in the record. A recorded commit holds only files of the product list and the schema file. The record sits in a run file. The role writes each line right after its commit. The Science block of the schema changes only in a recorded commit, checked commit by commit. With no exception, the product diff is empty (`EXCEPTION_GUARD`). The guard runs after each recorded commit, at each phase verification, at the verification of each opening, at the final acceptance and at the closeout.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase. A fresh full run is required when `git diff --name-only <last_full_run_sha> HEAD -- dashboard` prints a file. The lint problem list equals the base list that the Phase 1 base task records.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] The handoff part of `THAI_GREP` fails on a missing folder and on an empty set of folders, and it has a control.
- [ ] The strategy gates of the plan pass, each with its control: `FRESH_VERDICT`, `INDEPENDENT_VERDICT`, `VERIFY_LABELS`, `EXCEPTION_TEST_ID_SCAN`, `RECORD_COMMIT_SCOPE`, `HYGIENE`, `MEMORY_LIMITS`, `SENTINEL`, `CONTROL_FIDELITY`, `ANSWER_COVERAGE`, `SCRIPT_PINS` and `GUARD_SCRIPT`.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its controls for both clauses, at the end of every phase, at the verification of each opening of Phase E and at the closeout. The node id check of the plan holds no hit in the track folder, the runs folder, `measure/tech-debt.md`, `measure/lessons-learned.md` and `measure/tracks.md`. The ids of the exception test files use the grammar `sci.test.` (`EXCEPTION_TEST_ID_SCAN`).
- [ ] The four audit scripts pass their synthetic controls before any task that needs them: the good package passes and each bad package fails with its own label. The scan controls include a one-word choice, a one-word title and a one-word caption. The scan of the real records runs at the end of lesson 1 and at each phase verification.
- [ ] The stop rule record names the number of lessons that are written and content reviewed, and its date.
- [ ] The dated check of 2027-01-15 records the lessons written and content reviewed, also while an opening of Phase E pauses the work. A shortfall is told to the PM and recorded. The dated check of 2027-01-22 records each unresolved freeze risk in the plan.
- [ ] The review pass gives no wrong-output finding. A wrong-output finding of product cause opens Phase E.
- [ ] Phase E ran (E1, or E1 and E2), or the plan marks it not run with the review results as evidence. When it ran, the plan holds the status lines and the run file holds the exception record of each opening. Each opening holds the full reprint of every printed lesson. Each opening holds a fresh independent look check of every page of every reprinted lesson. A third need stopped the card and told the PM.
- [ ] A fix of a package after the review pass runs on a Claude route. It gets a fresh independent look verdict of every page of each changed lesson.
- [ ] The closing scan: a Claude role runs `LOG_COPY_SCAN` and the node id check on all records up to the closeout, before any publication.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters. The Science card closes first. Its memory task shortens only Science rows and adds a row only after a merge frees a line, so the Math card finds room (`MEMORY_LIMITS`).
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no real data was pushed (`HYGIENE`, the leak checks).
- [ ] The archive line of the last phase names the owner `deferred:public Task R2hqbW5pYmI1YUxKRU52Sw`.

## Open questions for the PM (each has a default)

1. **The lesson count.** Default: 14 lessons, 1 to 14, in one card (PM card). The release holds P4 indicators beyond lesson 14 (F20). Those go to a later card.
2. **The indicator order.** Default: the strand order of the release, with the numeric sort key of this spec (F19). Lesson N takes the Nth P4 indicator.
3. **The reading level.** Default: the P3 limits hold for P4 (12 words, 10 words, 6 words). The limits keep the language audit valid. The PM can allow a higher limit for P4. That needs a new audit limit and a note in the spec.
4. **The topic list.** Default: one internal file, `~/Desktop/handoff/science-p4-b1/topics/lessons-1-14.tsv`. It never enters a tracked file.
5. **The package file names.** Default: `s01.json` to `s14.json` in `~/Desktop/handoff/science-p4-b1/package/`.
6. **The PDF file names.** Default: `Science-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero.
7. **The look check files.** Default: one file per lesson, `measure/runs/science_p4_book1_20261213/look-check-lesson-N.md`, written by the content review role of the phase.
8. **The stop rule reading.** Default: "half authored and reviewed" means 7 of 14 lessons written, checked and content reviewed by 2027-01-15. The PM can change the count.
9. **The harness.** Default: no Red round and no Green round in the base phases, because the delta is data and arguments. One conditional exception phase (Phase E) holds the only product fix that the card can make. The batch print script keeps its P3 pins and the closeout records the debt.
10. **The audit scripts.** Default: a Science twin of the three Math P3 audit scripts, plus a shape audit script and a control generator, written in a Phase 1 task and held outside the repository in `~/.cache/sci-g4-audit/`.
11. **The cross-book duplicate scan.** Default: the audits compare the lessons inside the P4 folder only. A scan against the P3 packages is a debt item. The PM can order it.
12. **The metadata key.** Default: `metadata.json` holds the key `capacity_outcome` with the value `workbooks-print`, as the Math P3 card does (F3).
13. **The push.** Default: no push of real data. A commit of tracked labels and counts may be pushed by the role that makes it, after the leak checks pass. The orchestrator runs the leak check after the closeout and waits for the publication answer.
14. **The exception rule.** Default: the controlled exception of section "The controlled exception". The alternative is to stop the card at the first blocking print defect and ask the PM. The PM can order the alternative.
15. **The number of openings.** Default: two (E1 and E2). A third need stops the card, and the orchestrator asks the PM.
16. **The audit script decisions D1 to D8.** Default: the plan section "The decisions of the audit scripts". The PM can change the limits.
17. **The whole-value threshold.** Default: 4 tokens (D4), the Math P3 rule.
18. **The frame-eligible paths.** Default: step 1 `prediction_prompt.en`, step 4 `prompt.en` and the three frames of step 8 (D5). A new path needs a plan change.
19. **The early look at lesson 1.** Default: not done. The first independent look comes with the content review of lessons 1 to 7.
20. **The guard script.** Default: `~/.cache/sci-g4-audit/guards.sh`, written by the Phase 1 verification task (`GUARD_SCRIPT`). The alternative is one hand-typed command for each guard run.
21. **The lint rule.** Default: no new problem against the base list.
22. **The heavy wait.** Default: `HEAVY_PREFLIGHT_WAIT_S=5400`, the orchestrator rule.
23. **The memory files.** Both files sit at 50 lines, and the Math card edits the same files. Default: Science closes first, shortens only Science rows and leaves room. When no room is possible, the memory task stops and the orchestrator tells the PM.


## Spec review record

- Round 1 failed. Run ids 10978 and 10979. Reviewed head 0fea860b.
- Round 2 failed. Run ids 10986 and 10987. Reviewed head 0393f738. The Science findings were F3, F12, F6, F8, F11, F13, F14, F15 and F16.
- The findings were revised in the commit that follows head 0393f738. No third review runs.
- The orchestrator accepted the residual risk under its default rule. This card does not claim that the findings are closed beyond the changes in the spec and the plan.
- Strategy review of 2026-12-14 (run_id 10991 for Science, run_id 10992 for Math). The strategy roles listed 16 defects of this card in `test-strategy.md` and `measure/runs/science_p4_book1_20261213/strategy-e83bf1ce.log`. The build revision (run_id 10997) fixed each defect in this file and in the plan, and it adopted the strategy additions S1 to S12. The strategy is the contract for the gates.
- Strategy and Review A re-check the design of the record, the guards and the dated checks.