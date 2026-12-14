# Track: Math Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Author model: claude-agent/sonnet#xhigh (run_id 10975). Track setup 2026-12-13. Revised 2026-12-14 after the spec review of 0fea860b (run_id 10982). Revised again 2026-12-14 after the second spec review of 0393f738 (run_id 10989). No third review follows (see the section "Spec review record"). Revised a third time 2026-12-14 after the two strategy roles (run_id 10997). The file `test-strategy.md` is the contract for the gates. Where this file and the strategy differ, this file follows the strategy.

Source: PM card of 2026-12-13 23:40. The PM names the card `math_p4_book1_20261213`. The card is funded under the capacity outcome `workbooks-print` (F3).

## Overview

Math Advantage P3 Book 1 is written, printed and checked. The two P3 tracks `math_p3_b1_lesson1_20261205` and `math_p3_book1_lessons_2_14_20261207` fixed the Math lesson shape, the package shape, the checker, the print path, the batch script and the look check method. Only the publication question of Daniel (Task R2hqbW5pYmI1YUxKRU52Sw) still waits.

This card writes Math Advantage P4 Book 1: lessons 1 to 14 in one card. Each lesson is one package in the lesson shape of the P3 book. Each lesson takes the next P4 indicator in the strand order of the Mastery release `math-th-primary-20261205-r01`. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

**Start rule.** The card starts when Science P4 is half done, which means 7 of its 14 lessons are written and content reviewed (the stop rule record of `science_p4_book1_20261213`), or earlier when a Science step waits (PM rule, 2026-12-13). The order is Science, then Math (F2). The card stays at `[ ]` on the board until it starts.

The strategy names Math P3 Book 1 and P4 Book 1, demo-ready by the freeze 2027-01-22 (F1). The capacity plan gives the stop rule on 2027-02-19: if P4 Book 1 is not fully authored, P3 Book 1 prints in the March break (F2). Two dated checks record the schedule: one on 2027-01-22 (the freeze) and one on 2027-02-19 (the stop rule). An exception opening records its schedule impact when it opens and before the paused phase resumes.

The Math renderer already prints the v2 look (F9). The fact finding of this setup found two code changes that the P4 lessons need:

1. **The grade pin.** The Math lesson schema pins the grade to the literal 3 (F6). A grade 4 package fails the schema row of the checker. The plan holds a Red round and a Green round for it.
2. **The print of fractions and signs.** Three open Major print defects of the P3 card meet the content of the P4 rows (F17, F18). The setup probe found four rows that name fractions or mixed numbers, two that name decimals, and three that name multiplication or division. The lesson learned of the P3 card says: check the type contract of the renderer before lesson 1, because a renderer change after the lessons forces a full reprint. Section (b) fixes one input form for each class. The plan holds a sign probe in Phase 1, and a Red round and a Green round that run only when the probe records a need. This is the one point where this card differs from the PM wording "no renderer change". The reason and the default are in the open questions.

**The controlled exception.** The product files stay at the immutable base `track_base_sha`. The planned changes are the grade pin and, when the probe asks for it, the sign round, both in Phase 1. A later blocking print defect opens Phase E, a conditional phase with at most two openings, E1 and E2 (section "The controlled exception"). Every planned and every exception commit is recorded right after it is made. No other product file changes.

The English text is written here. The Thai is not. Every Thai field keeps a `[TH: <hint>]` slot marker, exactly as in P3. Daniel checks the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the topic list, the ordered indicator list, the slot lists, the real snapshot and the PDFs stay outside the public repository. Nothing is published, and no real data is pushed, while the publication question stays with Daniel.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there. Every fact was probed on 2026-12-13 at HEAD `95903636` of this repository and at HEAD `8c9a2cc` of the Mastery repository. A source that names a probe is a read-only command of the setup day: a listing, a hash, or a count of JSON keys. The record of the same value in this run is the log of the pre-flight task. The release folders are immutable by their sha256 values (F13), so a count of the release is stable. A count of tests, lint problems or checker rows is volatile, so this table holds none.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy (version 1.26) names Math Advantage with P3 Book 1 and P4 Book 1, a lesson shape of 12 steps, demo-ready by the freeze 2027-01-22, print order by 2027-04-02. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:3` (version), `:117` |
| F2 | The capacity plan gives Math P3 and P4 Book 1 together 28 lessons, January to mid-March, 9 weeks, 3.9 hours of Daniel's review each week. The order is Science, then Math, then Zhongwen. The lanes split from 2027-01-04. The Math stop rule date is 2027-02-19. The print of Math is by 2027-04-02. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:29` (section 2), `:40`, `:45`, `:49`, `:52` (section 4) |
| F3 | The capacity outcome `workbooks-print` lists `science_p4_book1_20261213` and `math_p4_book1_20261213` among its tracks. Its `due` is null. | `../advantage-pr/measure/portfolio.json:51-62` (tracks at `:54-60`) |
| F4 | The P3 Math cards are finished except for publication. The board entry holds the status: final acceptance passed, the archive waits for Task R2hqbW5pYmI1YUxKRU52Sw. | `measure/tracks.md:143-146` |
| F5 | The Math lesson shape has 12 step ids in a fixed order, from `warm-up` to `lesson-reflection`, each with one fixed kind. The table of the shape is in the section "The Math lesson shape". | `dashboard/lib/workbook-schema.ts:443-472`; `measure/archive/math_p3_b1_lesson1_20261205/spec.md:62-76` |
| F6 | The Math lesson schema pins the grade to the literal 3. The Science lesson schema accepts an integer from 1 to 6, and the Math package meta takes the same range. The Math package schema holds the lesson schema, so a package with `lesson.grade` 4 fails the `schema` row. No Math lesson test row pins the grade. A synthetic in-memory probe in the spec review (run 10979) showed that, with the pin widened, a grade 4 package passes the checker, and grades 1, 3, 4 and 6 parse. | `dashboard/lib/workbook-schema.ts:646` (Math), `:407` (Science); `dashboard/lib/math/package.ts:44`, `:52`; `dashboard/__tests__/math-lesson-schema.test.ts` (no row names the grade); `dashboard/__tests__/math-package-checks.test.ts:83-88`; `measure/runs/math_p4_book1_20261213/spec-review-0fea860b.json` (F1) |
| F7 | The Math checker has one fixed list of row ids, `MATH_CHECK_IDS`. The rows before `style-words` can fail. The `style-*` rows only warn. The row `meta-agree` compares `indicator`, `lesson_number` and `grade` of the meta with the lesson. Four style rows warn as fixed `not applicable` rows. The checker accepts a hint of 1 to 80 characters, and it only warns (row `style-pictures`) when the picture count is not 3. | `dashboard/lib/math/checks.ts:8-14`, `:85-86` (the marker), `:249-253` (`slotHint`), `:457-469`, `:670-673` (`stylePictures`); `measure/tech-debt.md:25` (Math addendum, item M1) |
| F8 | The Math renderer builds the title `Math Advantage Workbook - Lesson <number>: <title>` and passes the series level `Grade <grade>` to the document wrapper as an argument. The single-lesson wrapper prints the title and the lesson. It does not print the series level. The printed lesson shows no grade today, as in P3. | `dashboard/lib/math/render.ts:139` (title), `:152` (level argument); `dashboard/lib/workbook-document-wrapper.ts:42-74` (head and single-lesson wrapper, no level); `dashboard/lib/document-wrapper/sections/title-page.ts:13` (the printer of the level, in the book wrapper only) |
| F9 | The Math CSS prints the v2 look: body `14pt`, step title `18pt` (fixed at `204bfa5b`), step subtitle `15pt`, write space `12mm`. | `dashboard/lib/math/styles.ts:19`, `:43`, `:71`, `:81`, `:85`, `:209` |
| F10 | The batch print script holds three P3 pins: the list of lesson numbers 2 to 14, the usage text, and the PDF name `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`. The `--list` mode is the only reader of the list. The file name pattern `mNN.json` takes `m01`. The order mode and the plan mode read every package of the folder. | `dashboard/scripts/print/make-math-lessons-pdf.ts:13`, `:23`, `:265`, `:304`, `:487` |
| F11 | The batch tests pin the P3 list `EXPECTED_NUMBERS` 2 to 14 (row B1) and the P3 PDF name (row B3 and the containment test). They do not pin the usage text: the help row checks flags and exit codes only. | `dashboard/__tests__/math-lesson-batch.test.ts:50`, `:206-234` (B1), `:292` (PDF name), `:800-814` (help); `dashboard/__tests__/math-lesson-batch-containment.test.ts:35` (name constant), `:337`, `:375` (name asserted) |
| F12 | The single-lesson print script holds no P3 string and no grade. | `dashboard/scripts/print/make-math-lesson-pdf.ts` (a search for `P3`, `grade` and `Book`, 2026-12-13) |
| F13 | The release folder holds three files. Their sha256 values equal the values of the MANIFEST, so the release is immutable. The knowledge space holds the node list and the edge list. The release scope is grades 3 and 4. | `~/Desktop/mastery-advantage/math/th-primary/versions/math-th-primary-20261205-r01/MANIFEST.txt`; `math-th-primary-knowledge-space.json` (`nodes`, `edges`); probe: `sha256sum` of the three files, 2026-12-13 |
| F14 | The release holds 28 indicator nodes of grade 3 and 22 indicator nodes of grade 4. Every indicator is a node of kind `skill`. The P4 indicators sit in 3 strands: strand 1 holds 16, strand 2 holds 5 and strand 3 holds 1. | `math-th-primary-knowledge-space.json` (`nodes[].metadata.grade`, `.strand`, `.number`) |
| F15 | The snapshot in the P3 handoff folder holds the same node ids as the release and every P4 indicator id. The P4 card writes its own snapshot with `math-release-snapshot.ts --write`. | `~/Desktop/handoff/math-p3-b1/snapshot/math-th-primary-20261205-r01.snapshot.json` (`nodes`); probe: a comparison of the two `nodes[].id` lists, 2026-12-13 |
| F16 | The sort key (strand, standard code as two numbers, grade, indicator number) reproduces the P3 order file of Math line for line. The P4 indicators do not stand in numeric order in the release file, and 7 of the 22 P4 indicator numbers are above 9. The sort must be numeric and must not read the file order. | `~/Desktop/handoff/math-p3-b1/topics/p3-indicator-order.txt`; a probe of 2026-12-13; `measure/lessons-learned.md:33` |
| F17 | The first 14 P4 indicators in strand order all sit in strand 1 and in one standard. The setup probe estimated the row classes: large numbers above one hundred thousand (4 lessons), fractions and mixed numbers (4 lessons), decimals (2 lessons), estimation and symbol sentences with multiplication and division (3 lessons), and problem solving. The estimate justifies the sign probe. It does not prove that every class occurs, and nothing checked the counts independently. `ORDER_PREFLIGHT` records the lesson numbers of each class. The release holds P4 indicators beyond lesson 14. Those belong to a later card and are out of scope. | probe: the knowledge space with the F16 sort key, read on a Claude route, 2026-12-13 (`nodes[].metadata.textTh`; counts only) |
| F18 | Three print defects of the P3 card stay open as Major: fractions print on one line with a slash while the text says top number and bottom number (P3 Phase 2 F3); the division sign prints as an ASCII slash (Phase 3 F1); signs in running text print as a hyphen or a letter (Phase 3 F2). The P3 lessons did not need them fixed. The P4 rows need all three. | `measure/tech-debt.md:25` (the Math closeout segment) |
| F19 | The P3 Math card learned: a renderer change after the lessons forces a full reprint and a full re-read; check the type contract of the renderer before lesson 1; tune the layout after the renderer is final; scratch folders shared by parallel roles collide; one independent content review per phase, read before the next phase; the writer checks item logic together with the text, the reference, the reason and the hint. | `measure/lessons-learned.md:33` (Math closeout 2026-12-08) |
| F20 | The Math P3 card wrote three audit scripts and a control generator outside the repository. The scripts take `--packages <folder>` and read `mNN.json` packages. Five limits need a change for P4. The language audit treats an item text as a sentence, so an item instruction of 11 words passes. The duplicate audit treats a repeated value at the same path as a frame, so a repeated title or a repeated worked example passes. Both audits split a sentence at every point, so a decimal point cuts an instruction in two parts and neither part exceeds 10 words. The log scan checks a short field of 2 or more words only, so a one-word field passes. The log scan stops at an empty package folder, and its control generator writes to the P3 folder. | `~/.cache/math-p3-audit/language_audit.py:87-96`, `:153`; `duplicate_audit.py:45`, `:179-212`; `log_copy_scan.py:32`, `:83-87`; `make_controls.py:9`, `:17`, `:238-241`; `measure/runs/math_p4_book1_20261213/spec-review-0fea860b.json` (F2, F5, F6); `measure/runs/math_p4_book1_20261213/spec-review-0393f738.json` (F14, F15, F16) |
| F21 | The folders `~/.cache/math-p4-contain` and `~/.cache/math-p4-verify` exist. They belong to the fourth phase of the P3 card. This card names its scratch folders `~/.cache/math-g4-*`, so that no folder collides. | probe: a listing of `~/.cache`, 2026-12-13 |
| F22 | The folder `~/Desktop/handoff/math-p4-b1/` does not exist at setup. The P3 folder holds the sub-folders `package`, `topics`, `slots`, `snapshot` and `pdf`. | probe: a listing of `~/Desktop/handoff/`, 2026-12-13 |
| F23 | The Math P3 card learned two content rules that P4 meets: an indicator that names Thai numerals cannot show them in a package with 0 Thai characters, and the Thai card decides the Thai form (M3); the student book prints no answer text, so the printed slot count is the `slots` label less the answer-reference slots (M6). The release names no process node for some rows, and the lesson invents no link (M5). | `measure/tech-debt.md:25` (Math addendum, items M3, M5, M6) |
| F24 | The base lint list is a live value. This spec pins no count. The first task of the plan copies the live list from one `npm run lint` run at the base, before any file changes. The log of that task is the record. | `plan.md`, Phase 1, the task "Record the Phase 1 base" |
| F25 | The publication question: Task R2hqbW5pYmI1YUxKRU52Sw stays open. No real data is pushed. The cited P3 plan path moves at the P3 archive, and a reader then finds it under `measure/archive/` (DEF-15). | `measure/tracks/math_p3_book1_lessons_2_14_20261207/plan.md:229`; `measure/tracks.md:145` |
| F26 | The Math P3 content review blocking set: an answer reference that is wrong; a statement that is false or outside its row; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step. | `measure/tracks/math_p3_book1_lessons_2_14_20261207/spec.md:41` (F15 of that spec) |

## What the P3 harness hard-codes

The PM card asked for the exact list of the code that the P3 cards used, and what must change for P4 Book 1 lessons 1 to 14.

| What | Where | P3 value | Needed for P4 | Decision |
|---|---|---|---|---|
| The lesson grade | `dashboard/lib/workbook-schema.ts:646` | the literal 3 | grade 4 | **Change.** Accept the Science range. A Red round and a Green round in Phase 1. The plan holds the exact edit. |
| The package meta grade | `dashboard/lib/math/package.ts:44` | `min(1).max(6)` | grade 4 | No change. |
| The checker rows and flags | `dashboard/lib/math/checks.ts:8-14`; `dashboard/scripts/check-math-package.ts` | no grade pin in a row; paths come from arguments | the P4 snapshot path | No change. The plan passes the P4 snapshot path. The row `schema` passes after the grade change. |
| The renderer title and level | `dashboard/lib/math/render.ts:139`, `:152` | the title is read from the package; the level is passed as an argument and not printed (F8) | none | No change. A visible grade is a non-goal (open question 14). |
| The v2 look | `dashboard/lib/math/styles.ts` | v2 sizes in force | none | No change for the look. |
| The print of fractions and signs | `dashboard/lib/math/render.ts`, `styles.ts`, the Math partials | open Major defects (F18); `bilingual.html` prints plain escaped text | the input forms of section (b): stacked fractions and mixed numbers (grade 4 only), and the division, times, minus and plus signs | **Probe first.** A sign probe in Phase 1 renders synthetic packages. It checks every visible field kind, the absence of every answer field, and grade 3. A Red round and a Green round run only when the probe records a defect. |
| The single-lesson print scripts | `make-math-lesson-pdf.ts`, `make-pdfx.ts` | no P3 string (F12) | none | No change. |
| The batch script: lesson numbers | `make-math-lessons-pdf.ts:13`, `:487` | 2 to 14, read by `--list` only | 1 to 14 | Not needed by any P4 gate. A debt item. |
| The batch script: PDF name and usage | `make-math-lessons-pdf.ts:23`, `:304` | `P3-Book-1` | `P4-Book-1` | Not needed by any P4 gate. A debt item. |
| The batch order mode | `make-math-lessons-pdf.ts:265` and the order mode | lesson N takes line N; `m01` is accepted; a wrong file number exits 2 | lessons 1 to 14 | No change. `INDICATOR_ORDER` runs as it is. |
| The batch test rows | `math-lesson-batch.test.ts:50`, `:206-234`, `:292`; `math-lesson-batch-containment.test.ts:35`, `:337`, `:375` | pin the P3 list and the P3 PDF name | none | The frozen files stay as they are. |
| The synthetic fixtures | `dashboard/__tests__/fixtures/math-fixtures.ts:250`, `:365`, `:368` | `grade: 3`, book `math-p3-synthetic` | none | No change. The Red file builds its own grade 4 case from the fixture. |
| The handoff folder names | plan gate rows only | `math-p3-b1`, `p3-indicator-order.txt` | `math-p4-b1`, `p4-indicator-order.txt` | An argument change in the plan. |
| The scratch folders | plan gate rows only | `~/.cache/math-p3-*` | `~/.cache/math-g4-*` | An argument change in the plan. |
| The audit scripts | `~/.cache/math-p3-audit/` (F20) | take `--packages`; three limits (F20) | the P4 folder, with the controls of the spec review | Copy to `~/.cache/math-g4-audit/`, redirect the control generator, add the new controls, add a shape audit, and run the controls again. |

**Decision.** The lesson tasks run `PACKAGE_CHECK`, `SHAPE_AUDIT`, `SLOT_LIST`, `INDICATOR_ORDER`, `PRINT_COMPILE` and `LOOK_CHECK`. Only the grade pin blocks them: without the change, no P4 package passes the `schema` row. The batch print mode and the `--list` mode are not part of any lesson task, because `PRINT_COMPILE` names the single-lesson scripts. So the batch script needs no change.

**Debt.** The batch print script keeps its P3 pins. If a later card needs a P4 batch print, that card adds a `--book` option with the default `P3-Book-1` and a new test file. The closeout task records this in `measure/tech-debt.md`.

## The Math lesson shape

The 12 steps, the kinds and the answer references are the ones of the P3 book (F5). This card changes no step, no kind and no field. It changes the grade range only.

| No. | Step id | Kind | Answer reference |
|---|---|---|---|
| 1 | `warm-up` | `opening` | none |
| 2 | `key-words` | `vocabulary` | none |
| 3 | `learn` | `teaching` | the worked example model |
| 4 | `try-together` | `guided` | `answer` of each item |
| 5 | `practice` | `practice` | `answer` of each item |
| 6 | `read-the-problem` | `problem` | `answer` of the problem |
| 7 | `explain-your-thinking` | `explain` | `answer`: `model` or `open` |
| 8 | `check` | `check` | `answer_option_id` of each item |
| 9 | `play` | `game` | none |
| 10 | `challenge` | `challenge` | `answer` of each item |
| 11 | `language-questions` | `language` | `model_answer` of each question |
| 12 | `lesson-reflection` | `reflection` | none |

## The publication rule

Option A is in force, as in P3 (F25). The rule adds the P4 folder.

- **Public and tracked:** code, schema, checker, the batch print tooling, the tests, and synthetic fixtures with made-up node ids in the grammar `math.test.`. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 1 to 14, the topic list, the ordered indicator list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/math-p4-b1/` with the sub-folders `package/`, `topics/`, `slots/`, `snapshot/` and `pdf/`.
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

The 14 lessons of this card are lessons 1 to 14 of Math Advantage P4 Book 1.

- **Strand order** means this sort key: strand 1, then strand 2, then strand 3. Inside a strand, the standard order comes next. Inside a standard, the row order comes next. Inside a row, the indicator number `n` comes last. **Standard order** means the numeric order of the Thai standard code, with each part read as a number. **Row order** means ascending grade, then ascending row number inside the standard. The sort is numeric, never by the text of the id and never by the order of the release file (F16). The same key gave the P3 order file, so the P4 order file follows the rule of the P3 book.
- Lesson N takes the Nth P4 indicator in the strand order of the release `math-th-primary-20261205-r01`. Lesson 1 takes the first and lesson 14 takes the fourteenth.
- The ordered P4 indicator list is an internal file. It lives at `~/Desktop/handoff/math-p4-b1/topics/p4-indicator-order.txt`, one id per line, in ASCII. A Claude pre-flight writes it before the first lesson task.
- The topic list is a second internal file. It lives at `~/Desktop/handoff/math-p4-b1/topics/lessons-1-14.tsv`. The pre-flight writes one line for each lesson: the lesson number, the indicator id, the row id, the process node id when the release links one, and a short English topic. Each lesson task adds the key English words and corrects the topic when the row needs it. The file never enters a tracked file.
- The node tags of a lesson come only from the real snapshot. A tag that is not in the snapshot fails the package check.
- The math content of a lesson stays inside the row of its indicator. The row of the indicator names the core content of the lesson. A statement beyond the row is a blocking finding of the content review.
- The release names no process node for some rows. A lesson then carries the indicator only, and the lesson invents no link (F23, M5).
- If the release holds fewer than 14 P4 indicators, the lesson tasks stop at the last available indicator and the closeout records the shortfall. The setup probe shows no shortfall (F14).

## The indicator order check

- The batch script `make-math-lessons-pdf.ts` runs in order mode: `--packages <folder>` and `--order <file>`. It reads the `meta.indicator` of each package and compares it with the line of its lesson number. It prints `lesson: N indicator_order: ok` per lesson and `indicator_order_result: pass` at the end. A wrong, a repeated and a missing entry each exit 1. A package whose file number differs from its lesson number exits 2 (F10).
- The check needs no `--out`, writes nothing, and needs no Chrome. The script prints the lesson number and the label, never an id.

## The controlled exception

The product files stay frozen at the immutable base. The base is `track_base_sha`, the parent of the first commit of this track. Two kinds of change exist. The plan records each commit in a run file right after the commit.

- **Planned changes (Phase 1).** The grade pin (section (a)). The sign round of section (b), only when the probe records a defect, before lesson 1.
- **The late exception (Phase E).** The plan names this conditional phase Phase E. It runs only if a blocking print defect or a spec finding needs a product fix after lesson 1. A blocking print defect is a blocking look finding of section (g) whose cause is the renderer, a template, the CSS or a print script. A spec finding is a wrong-output finding of the review pass. A content problem does not open Phase E. The content fix round repairs it in the package.
- **The two openings.** Phase E has at most two openings, E1 and E2. E1 opens at the first such defect. E2 opens only if a new product defect appears after E1 closed. E1 is closed when its verification task has committed. A product defect that the E1 look checks or the E1 Review A record, and that E1 does not fix, also opens E2. Each opening has its own base SHA (the HEAD when it opens). Each opening has its own Red test file with the opening number in its name (`math-exception-fix-e1.test.ts`, `math-exception-fix-e2.test.ts`). Each opening has its own section of the record. A third need stops the card. The orchestrator then writes the finding in the record and tells the PM.
- **What an opening holds.** A Red task with a failing test for the defect. A Green task by a different model family. A full reprint of every lesson already printed. A fresh look check of every page of every reprinted lesson, by a review role other than the Green role. A Review A of the exception diff. A reconcile task. A verification task. The base task and the verification task record the schedule impact (section "Dates and the stop rule").
- **The product files** are `dashboard/lib/math/`, `dashboard/templates/partials/math/`, `dashboard/scripts/check-math-package.ts`, `dashboard/scripts/math-release-snapshot.ts`, the two Math print scripts, the tests and fixtures with a Math name, and the Math block of `dashboard/lib/workbook-schema.ts`.
- **The rule of the record.** The record is the run file `measure/runs/math_p4_book1_20261213/exception-record.md`. Every commit that touches a product file is a recorded commit: a planned change or an exception commit. The role that makes the commit writes its SHA and its file list into the record right after the commit. It does this in the same task. It commits the record. This holds for the grade Red, grade Green, sign Red and sign Green commits of Phase 1 and for every Red and Green commit of Phase E. The guard task that follows reads the record. No guard needs a SHA that a later task records. The verification task of Phase 1 and the reconcile task of an opening compare the record with `git log` and add no commit line. A product file that differs from the base without a recorded commit is a blocking finding.
- **The permitted paths.** The guard checks the whole path list of each recorded commit, not only the product-list part. Each recorded commit holds the paths of its round and role only. The grade Red commit holds the grade test file. The grade Green commit holds the schema file. The sign Red commit holds the sign test file. The sign Green commit holds the files that the sign Red log names. An exception commit holds its test file or the files that its Red log names. A shared print file or the document wrapper in a recorded commit is a blocking finding.
- **The schema history.** The guard compares each commit that touches `dashboard/lib/workbook-schema.ts` with its parent. The Math block changes only in the recorded grade Green commit, by one deleted line and one added line that name `grade`. The Science block changes only in a commit of the Science record. The rest of the file never changes. A change and its reversal show as two changed commits, also when the net diff is empty.
- **The limit.** Phase E does not change the schema, the package schema, the checker or the release reader. A fix that needs one of them, or a file outside the product list, is not in this exception. A file outside the list is a shared print file, the document wrapper, or the Science block of the schema. The role stops, and the orchestrator asks the PM.
- **The Science card.** The Science card `science_p4_book1_20261213` can record exception commits at the same time. The Math guards read the Science record, read only, and account for its commits. They do not treat a recorded Science commit as a Math change.
- **No exception, no change.** When Phase E does not run, the product diff holds the planned changes only. The plan then marks Phase E as not run, with the review results as evidence.

## Functional Requirements

### (a) The grade pin

- The Math lesson schema accepts an integer grade from 1 to 6, as the Science lesson schema and the Math package meta do (F6). A grade 4 lesson parses. A grade 3 lesson still parses. A grade of 0, 7, -1, 8, 3.5, 4.5, the string "3", the string "4", null and a missing key fail with the issue at the path `grade`. The plan rows G2 and G3 pin the range at both ends.
- A synthetic Math package with `meta.grade` 4 and `lesson.grade` 4 passes the checker with 0 FAIL. A package with `meta.grade` 4 and `lesson.grade` 3 fails the row `meta-agree`.
- The renderer passes the series level of the package to the document wrapper: `Grade 4` for a grade 4 package and `Grade 3` for a grade 3 package. The printed document title stays `Math Advantage Workbook - Lesson N: <title>`.
- **Non-goal.** The printed lesson shows no grade today (F8), as in P3. This card adds no visible grade text. A visible grade is a separate decision of the PM (open question 14).
- The Primary lesson and the Science lesson still do not parse as a Math lesson, and the Math lesson does not parse as a Primary or Science lesson. The existing rows pin this.
- The Math lesson shape, the step schemas, the checker rows and the package schema change in no other way.

### (b) The print of fractions and signs (conditional)

The renderer prints a bilingual field as plain escaped text (`dashboard/templates/partials/math/bilingual.html:1`). The same slash can mean a fraction or a division, and a hyphen can mean a minus or a range. This section fixes one input form for each class, so that the probe, the Red tests and the writers use the same notation.

**Input forms for the P4 rows.**

| Class | Input form in an English text field | Example |
|---|---|---|
| Fraction | digits, the slash U+002F, digits, no space | `1/2` |
| Mixed number | a whole number, one space, a fraction | `2 1/3` |
| Division | the sign U+00F7 with one space on each side | `12 ÷ 4` |
| Multiplication | the sign U+00D7 with one space on each side | `3 × 4` |
| Minus | the sign U+2212 with one space on each side | `9 − 5` |
| Plus | the sign U+002B with one space on each side | `4 + 5` |
| Decimal | digits, the point U+002E, digits | `0.75` |
| Large number | digits, with a comma before every group of three digits from the right, no space | `125,000` |
| Hyphen | the hyphen-minus U+002D, in prose and in ranges only | `well-known`, `10-20` |

- The ASCII slash is never a division sign. The letter x is never a times sign. The hyphen-minus is never a minus sign in an expression. A comma is never a decimal mark. A comma followed by exactly three digits is a thousands mark, and it prints as typed. A space is never a thousands mark. The shape audit checks these rules in every package (`SHAPE_AUDIT`, strategy SA1): the labels `expr_ascii_division`, `expr_letter_times`, `expr_hyphen_minus`, `expr_comma_decimal` and `expr_in_forbidden_field`.
- **Scope: grade 4 only.** The print of a fraction and of a mixed number applies to a package of grade 4 only. The shared bilingual partial also renders the P3 book, where a numeric slash can mean a division. A package of grade 3 prints every input form as typed, and its HTML does not change. A Red row and the probe label `grade3_unchanged` check this.
- **Visible fields.** The `en` text of these fields prints in the student book through the shared bilingual partial. An expression may occur in each of them. The sign probe checks the print outcome in every one of them. The probe label `visible_fields_probed` equals the number of rows of this list.
  - V1 `warm-up` prompt. V2 `warm-up` item text.
  - V3 `key-words` definition.
  - V4 `learn` worked example. V5 `learn` step.
  - V6 `try-together` prompt. V7 `try-together` item text.
  - V8 `practice` item prompt.
  - V9 `read-the-problem` problem. V10 `read-the-problem` question.
  - V11 `explain-your-thinking` claim frame. V12 evidence frame. V13 reasoning frame.
  - V14 `check` item prompt. V15 `check` option text.
  - V16 `play` prompt. V17 `play` item text.
  - V18 `challenge` prompt. V19 `challenge` item text.
  - V20 `language-questions` question.
  - V21 `lesson-reflection` prompt.
- **Answer fields.** An answer or a model answer may hold an expression in the same input forms, because the writer and the checker read it. These fields print nowhere, by design (section (f)). They are the `answer` of each `try-together`, `practice` and `challenge` item and the `answer` of `read-the-problem`. They are also the model `answer` of `explain-your-thinking` and the `model_answer` of each `language-questions` question. The `answer_option_id` of each `check` item is an id that equals an option id. It never holds an expression, and the probe puts the sentinel in that id and in the option id. The probe puts a unique sentinel and the input forms into these fields, and it puts only the sentinel into an id. It asserts that no value of these fields appears in the student HTML or in the PDF text.
- **Fields where expressions must not occur:** every id (`id`, `slot_id`, option `id`, `answer_option_id`, `indicator`), every `th` slot marker and its hint, the step titles, the lesson title, the `word` of a key word, the picture captions and the `forge_brief`.
- **The probe outcomes.** The sign probe of Phase 1 renders synthetic packages through the real Math renderer. It runs three checks.
  - **Check 1, the visible expression check.** The probe puts each input form into every visible field kind V1 to V21 of a grade 4 package. It records `ok` or `defect` for each class:
    - Fraction: the print shows a numerator and a denominator in separate elements, one above the other, with a rule between them. The plain text of the input form does not stay as text.
    - Mixed number: the print shows the whole number and then such a fraction on one baseline.
    - Division, multiplication, minus and plus: the print shows the sign of the input form, and not a hyphen, a letter or an ASCII slash.
    - Unchanged text, a guard against over-conversion: prose with a slash or a hyphen (`km/h`, `and/or`, `well-known`, `10-20`) and decimals print as typed, with no added element and no changed code point.
    - Escape and round trip: text such as `<img src=x onerror=alert(1)>` in a field prints as escaped text, and no element is built from the input (`escape_ok`). The PDF text holds each of U+00F7, U+00D7 and U+2212 as often as the HTML text does, and it holds no U+FFFD (`pdf_sign_roundtrip`).
  - **Check 2, the answer exclusion check.** The probe puts a unique sentinel and the input forms into every answer field. The label `answer_exclusion` reads `ok` when no sentinel and no answer marker appears in the student HTML or in the PDF text.
  - **Check 3, the grade 3 check.** The probe renders the same text in a grade 3 package and in a grade 5 package. The label `grade3_unchanged` reads `ok` when no fraction element appears and every character prints as typed. The label `grade5_unchanged` reads the same for grade 5.
- **Which outcomes need a round.** A `defect` in any class of check 1 opens the sign Red round and the sign Green round of Phase 1. The same holds for a `defect` in `pdf_fraction_print`, `pdf_sign_print`, `pdf_sign_roundtrip`, `grade3_unchanged`, `grade5_unchanged` or `escape_ok` (decision P1-D5, DEF-4). A defect that only the PDF shows needs a testable cause in the markup or the CSS string. The Red role names that cause. A PDF-only defect with no testable cause stops the task, and the orchestrator asks the PM. A `defect` for unchanged text opens them too, because the fix must not change prose. A `defect` of check 3 after the Green round is a regression, and it fails the round. An `answer_exclusion: defect` is not a sign class. It is a wrong output of the base renderer. The sign round does not fix it. The task stops, and the orchestrator asks the PM. When every class reads `ok`, the plan marks the two rounds as not run, with the probe labels as evidence.
- **HTML does not prove the print.** An HTML check does not prove the vertical placement of a fraction in the PDF. The print check looks at the PDF pages. The probe looks at the PDF pages of the synthetic package. The content review role records `fraction_print: ok|defect` on every page that holds a fraction, in the look check file of each lesson whose row names fractions or mixed numbers. The pre-flight label `fraction_lessons` names those lessons. A fraction that prints on one line with a slash is a blocking look finding of product cause.
- A change of the renderer after lesson 1 is not part of Phase 1. It follows the controlled exception (F19).

### (c) Each lesson is a package in the P3 lesson shape

- Lessons 1 to 14 of Math Advantage P4 Book 1. One package file for each lesson: `m01.json` to `m14.json`.
- Each package holds the 12 steps in the order of F5, with the kinds of F5. The step ids, the kinds and the step fields do not change.
- The package holds `meta.grade` 4 and `lesson.grade` 4. The `meta.book` value is `math-p4-book-1`.
- Each package holds the same bilingual fields as the P3 lessons. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]`.
- The hint is 2 to 8 English words. It names the role of the Thai line. It is not a translation. The shape audit counts the words of each hint.
- Every graded item holds its answer reference. A missing reference fails the package check.
- Each lesson holds exactly three placeholder pictures with unique slot ids. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief`. No picture holds a `file` key, and no lesson holds an audio key or a paid media key.
- The style defaults of the P3 book apply: 8 key words, 4 paragraphs of 35 to 60 words, 10 practice items, 6 check items with 3 options, 3 language questions, 3 reflection prompts and 3 pictures. The lesson log lists each style row that warns, by row id and step number, with one note for each. The four fixed `not applicable` warns stay visible (F7).

### (d) Each lesson takes the next P4 indicator, and the tags come from the snapshot

- Lesson N takes the Nth P4 indicator in the strand order.
- The node tags of a lesson come only from the real snapshot in `~/Desktop/handoff/math-p4-b1/snapshot/`. A tag that is not in the snapshot fails the package check.
- Every step of a lesson holds at least 1 node id. The lesson holds the indicator id, and at least 1 step tags it.
- The topic list and the ordered indicator list live in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (e) The math content stays inside the row, and the English stays at the P3 level

- The math content of a lesson stays inside the row of its indicator. The lesson makes no other math claim.
- The English is for P4 Thai learners of English. The limits of the P3 book hold: a sentence of 12 words or fewer, an instruction of 10 words or fewer, a choice of 6 words or fewer. The text uses the present simple, no passive and no idiom.
- A fixed frame is an instruction sentence that the lesson template fixes word for word. It holds no lesson-specific word. The duplicate audit lists a fixed frame by step id, item number and count only.
- A model answer that states a count names the set of objects in the materials and in the student text. A procedure that needs a named set of objects names that set in the materials and in the student text.
- The writer checks every graded answer by computation and by hand, and every clue item for one answer. The writer reads the text, the reference, the reason and the Thai hint together (F19).
- A lesson whose row names Thai numerals holds the English form and a slot marker only. The Thai card decides the Thai form (F23, M3).

### (f) The print follows the v2 look that the P3 card built

- The Math renderer prints the v2 look (F9). The product files stay frozen at `track_base_sha`, with the controlled exception (section "The controlled exception").
- The student book holds no answer key, no answer text and no answer reference value.
- The student book prints one `[TH:` marker for every printable slot. The printable count equals the `slots` label less the answer-reference slots (F23, M6).
- Each picture prints one labelled placeholder box that holds the slot id and the caption. The placeholder holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless it is a blocking look finding or a wrong output. A blocking print defect opens Phase E. Every printed lesson is then reprinted and looked at again, by a reviewer other than the fixer.

### (g) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p4-b1/pdf/`. The file of lesson N is named `Math-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`, outside the repository.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page. The look check reads every page of the PDF, not only the changed pages. The rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`. The placeholder rule is rule 9 of that file. It reads `not applicable`, never as a pass, because a labelled placeholder is the specified output.
- The look verdict belongs to the independent content review role of the phase. The lesson writer does not give the verdict on the lesson that the writer wrote.
- A blocking look finding goes by its cause. A content cause (the text, a tag, a picture entry) goes to the content fix round of the phase. A product cause (the renderer, a template, the CSS, a print script) goes to Phase E. After each fix, the file is compiled again. The content review role of the phase looks again at every page of each changed lesson. It writes the look check file again for that lesson and records the label `changed_pages`. A lesson writer or a fixer never gives that verdict.

### (h) The content reviews

- One content review runs at the end of each lesson phase. The review role reads the real packages, the rows of the indicators and every page of every PDF of its phase. It writes the look check files of the phase.
- **The blocking set** of the content review is the set of F26 and every blocking look finding of section (g). Every other finding goes to `measure/tech-debt.md`.
- **One routing rule.** The review task sends every blocking finding of this set to the fix task of its cause. A content cause goes to the content fix round. A product cause goes to Phase E. The review task never sends a blocking look finding to the debt file.
- **One criterion.** The result of the review holds one row for each blocking finding, with its id, its cause and its status. The label `blocking_findings_found` is the count of the original findings. It never goes down. After the fixes and the fresh look check of each changed lesson, the criterion is `blocking_findings_open: 0`. That is zero open wrong-output findings. It is not zero original findings. The original findings stay in the review record. A fix round or Phase E never erases them.
- The next phase starts after the review is read (F19).


### (i) The Thai text is not written here

- The Thai slots stay marked in every lesson.
- The Thai fill is Daniel's own later task, through his own gate. This card does not write Thai text.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (j) Nothing is published

- No real data is pushed while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw). A commit of tracked labels and counts may be pushed by the role that makes it.
- No tracked file of this track holds a real node id, a real title or a lesson text. The rule covers the track folder and the runs folder.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase and at the verification task of each opening of Phase E.
- A Claude role runs the closing scan on all records up to the closeout, before any publication.

## Non-functional requirements

- **Frozen product files, one controlled exception.** The net product diff against `track_base_sha` is a subset of the union of the recorded commits (the planned changes and the exception commits), and nothing else changes. A recorded commit that a later recorded commit reverts is allowed, so the net diff can be smaller than the union. Each recorded commit holds only the paths of its round and role. The schema is checked commit by commit. The Math block changes in the recorded grade Green commit only, by one line. The rest of the file never changes.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** A control file proves that the grep works. The check covers the changed schema file and the board text of this card.
- **No release data in the public repository.** `RELEASE_LEAK_CHECK` proves it. Its node patterns include the shorter forms that the release loader accepts (`dashboard/lib/math/release.ts:58`).
- **Read-only on the other repositories.** The release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.
- **Logs hold no lesson text.** A Claude role scans the logs and records against the real packages (`LOG_COPY_SCAN`). The scan finds runs of 6 or more words, and it finds whole titles and short fields of any length, one-word fields included. A one-word field counts when it stands alone in a record: in quotes, in a code span, or alone in a line or a table cell. A Claude role reads each such match in place and rewrites the record line. The whole-value scan matches only in the log and evidence files that this track writes. It also matches in the two memory files and in the commit message dump. It does not match in `spec.md`, `plan.md` or `test-strategy.md` (DEF-9). It runs with synthetic controls in Phase 1. It runs on the real records at the end of lesson 1, at each phase verification, at the final acceptance and at the closeout.
- **Independent verdicts.** The writer of a lesson never gives its look verdict. The reviewer of a reprint is never the fixer.

## Dates and the stop rule

| Date | What | Source |
|---|---|---|
| 2026-12-13 | Card opened, at `[ ]`. | PM card |
| Science P4 half done | Start rule. Earlier when a Science step waits. | PM card |
| 2027-01-04 | The lanes split. | F2 |
| 2027-01-22 | Demo-ready, the freeze. The dated check records the progress and the warning, where the card has started. | F1 |
| 2027-02-19 | Stop rule: P4 Book 1 fully authored. The dated check records the authorship decision and the March fallback for P3 Book 1. | F2 |
| 2027-04-02 | Print order by this date. | F1 |

The plan holds three content reviews, one for each lesson phase, so that the last lesson and its review can end before 2027-02-19. If the card cannot meet the freeze, the orchestrator tells the PM. The card does not decide the demo scope. The two dated check tasks run on their dates, in any phase. An exception opening records its schedule impact when it opens and before the paused phase resumes. The record names the days left to the freeze and to the stop rule. When the freeze or the stop rule is at risk, the orchestrator tells the PM at once. When P4 Book 1 is not fully authored on 2027-02-19, the record names the March fallback: P3 Book 1 prints in the March break (F2). If the closeout runs before a date, the closeout task writes that dated check with its own date.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Math assets and the guide character.
- The teacher book, and the teacher book Math path.
- P3 Book 1, P4 Book 2 and every other subject. The P4 indicators beyond lesson 14 are for a later card.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Math lesson shape other than the grade range, the Math package schema other than as F6 says, or the Math checker rows.
- A change to the Science shape, the Science renderer, the Primary shape and the Primary templates.
- A P4 batch print option (see the debt note above).
- A cover, a book wrapper, and a digital twin for Math.

## Acceptance Criteria

Each item has a command or a test in `plan.md`. No count is pinned here. A count in a log is evidence.

### One set for each lesson, for lessons 1 to 14

- [ ] The package file of lesson N is in `~/Desktop/handoff/math-p4-b1/package/`, and no tracked file holds it.
- [ ] The package holds the 12 steps in the order of F5, with the kinds of F5, `meta.grade` 4 and `lesson.grade` 4.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL. Its labels hold the step count of the shape, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0.
- [ ] Every `th` of the package holds a slot marker, and the count of Thai characters in the package is 0.
- [ ] Every graded item of the package holds its answer reference.
- [ ] Every node id of the package is in the snapshot, and the indicator of the lesson is the Nth P4 indicator in strand order.
- [ ] The package holds exactly three placeholder pictures with unique slot ids, each with an English `forge_brief` and no `file` key. Every hint holds 2 to 8 words (`SHAPE_AUDIT`).
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, and the file number of the package equals its lesson number.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite. Both run again after each content fix round. The topic list holds no repeated topic.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p4-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The student book prints one `[TH:` marker per printable slot, and the count equals the `slots` label less the answer-reference slots.
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The look check file of lesson N reads the placeholder rule as `not applicable`, never as a pass.
- [ ] For a lesson whose row names fractions or mixed numbers, the look check file records `fraction_print: ok` on every page that holds a fraction.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.
- [ ] The content review of the phase lists every blocking finding of its set (F26 and the blocking look findings) with its id, its cause and its status. After the fixes and the fresh look check, `blocking_findings_open` is 0. The label `blocking_findings_found` keeps the original count, and no fix round or Phase E erases a finding from the record.

### The set for the card

- [ ] The Red test file of the grade pin exists, fails at the Red base, and passes at the Green head. The task that makes each commit records it right after the commit.
- [ ] The schema history holds the grade change and nothing else. The check goes commit by commit from the grade Green commit onward, and the Science block changes only in a commit of the Science record (`SCHEMA_DIFF_GUARD`).
- [ ] The sign probe records its labels before lesson 1, with the input forms of section (b). Check 1 covers every visible field kind V1 to V21. Check 2 asserts that no answer field prints. Check 3 holds grade 3 unchanged. The PDF part runs on a Claude route. A Red round and a Green round ran for each defect class that the probe recorded, or the plan records them as not run with the probe labels. The early Review A of the sign Green diff ran before lesson 1, or the plan records it as not run (decision P1-D9).
- [ ] The net product diff against `track_base_sha` is a subset of the union of the files of the recorded commits, the planned changes and the exception commits of all openings. A recorded commit that a later commit reverts is allowed, so the net diff can be smaller than the union. Every commit that touches a product file is in the record, and the task that makes it writes its record line right after it. Each recorded commit holds only the paths of its round and role (`EXCEPTION_GUARD`). A phase without a recorded commit holds an empty phase diff. The Science record is read, and its commits are not counted as Math changes (`SCIENCE_FREEZE_GUARD`).
- [ ] The pre-flight reports the count of available P4 indicators before any lesson task. The P4 snapshot passes `RELEASE_VERIFY`, and its sha256 equals the sha256 of the P3 snapshot of the same release.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase. `PROJECT_TESTS` passes when the set of failing test files equals the base set that the Phase 1 base task records (decision P1-D4, DEF-8). The suite is not assumed clean. A fresh full run is required when `git diff --name-only <full_run_sha> HEAD -- dashboard` prints a file. The lint problem list equals the base list that the Phase 1 base task records.
- [ ] `THAI_GREP` is clean over the files of this track, the changed schema file and the board text, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, at the end of every phase, at the verification of each opening of Phase E and at the closeout. Its node patterns include the shorter forms, and the node id check of the plan holds no hit in the track folder.
- [ ] The audit scripts pass their synthetic controls before any task that needs them: the good package passes and each bad package fails with its own label. The controls include a decimal point inside an instruction, a repeated worked example at one path, and a one-word field that is not a title or a caption. The scan of the real records runs at the end of lesson 1 and at each phase verification.
- [ ] The strategy additions SA1 to SA9 and the decisions P1-D1 to P1-D13 of the plan hold, each with its control. `guards.py --selftest` passes the scenarios K1 to K22. The shape audit labels `expr_*` are 0 for every package. The grade rows G1 to G10 pass at the Green head. `SHARED_PRINT_GUARD` finds no commit of this track on a shared print file.
- [ ] The review pass gives no wrong-output finding. A wrong-output finding of product cause opens Phase E.
- [ ] Phase E ran (E1, or E1 and E2), or the plan marks it not run with the review results as evidence. When it ran, the run file holds the exception record of each opening. Each opening holds the full reprint of every printed lesson. Each opening holds a fresh independent look check of every page of every reprinted lesson. A third need stopped the card and told the PM.
- [ ] The dated check of 2027-01-22 records the progress and the demo warning, and the dated check of 2027-02-19 records the authorship decision and the March fallback. The orchestrator told the PM of each risk at once. An exception opening recorded its schedule impact when it opened and before the paused phase resumed.
- [ ] The closing scan: a Claude role runs `LOG_COPY_SCAN` and the node id check on all records up to the closeout, before any publication.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters. The Math card closes after the Science card. Its memory task shortens only Math rows and keeps each file at 50 lines or fewer (risk R-6).
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no real data was pushed (the leak checks).
- [ ] The archive line of the last phase names the owner `deferred:public Task R2hqbW5pYmI1YUxKRU52Sw`.

## Open questions for the PM (each has a default)

1. **The renderer scope.** The PM card says "no renderer change". The fact finding found three open Major print defects (F18) that the fraction, the multiplication or division and the decimal lessons meet. Default: a sign probe first, with the input forms of section (b), then a Red round and a Green round only when the probe records a defect, before lesson 1. The alternative is to write around the defects: name a fraction with words, and write each sign as a word. That keeps the renderer frozen, but the printed book then differs from the maths that a P4 teacher expects. The PM can order the alternative. The plan then marks the two rounds as not run. The fraction print is limited to grade 4, so the P3 book prints as before.
2. **The grade pin.** Default: take the Science range, an integer from 1 to 6, with a Red round and a Green round in Phase 1. A narrower range, for example 3 and 4 only, is possible. It would reject a later grade 5 card.
3. **The lesson count.** Default: 14 lessons, 1 to 14, in one card (PM card). The release holds P4 indicators beyond lesson 14 (F17). Those go to a later card.
4. **The indicator order.** Default: the strand order of the release, with the numeric sort key of this spec (F16). Lesson N takes the Nth P4 indicator.
5. **The reading level.** Default: the P3 limits hold for P4 (12 words, 10 words, 6 words). The limits keep the language audit valid.
6. **The start.** Default: the card starts when the Science stop rule record reads 7 of 14 lessons written and content reviewed, or earlier when a Science step waits. The PM can start it at once.
7. **The topic list.** Default: one internal file, `~/Desktop/handoff/math-p4-b1/topics/lessons-1-14.tsv`. It never enters a tracked file.
8. **The package and PDF file names.** Default: `m01.json` to `m14.json`, and `Math-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf` with no leading zero.
9. **The look check files.** Default: one file per lesson, `measure/runs/math_p4_book1_20261213/look-check-lesson-N.md`, written by the content review role of the phase.
10. **The batch script.** Default: no change. The script keeps its P3 pins and the closeout records the debt (F10).
11. **The audit scripts.** Default: copy the three Math P3 scripts to `~/.cache/math-g4-audit/` and run their controls again. The audits compare the lessons inside the P4 folder only. A scan against the P3 packages is a debt item.
12. **The metadata key.** Default: `metadata.json` holds the key `capacity_outcome` with the value `workbooks-print`, as the Math P3 card does (F3).
13. **The push.** Default: no push of real data. A commit of tracked labels and counts may be pushed by the role that makes it, after the leak checks pass. The orchestrator runs the leak check after the closeout and waits for the publication answer.
14. **A visible grade.** The printed book shows no grade today, as in P3 (F8). Default: this card adds no visible grade, and the grade test checks the argument that the renderer passes. A visible grade needs a change of the document wrapper, a shared file. That is a separate decision of the PM.
15. **The exception rule.** Default: the controlled exception of section "The controlled exception". The alternative is to stop the card at the first blocking print defect and ask the PM. The PM can order the alternative.
16. **The number of openings.** Default: two (E1 and E2). A third need stops the card, and the orchestrator asks the PM.
17. **The early Review A (P1-D9).** Default: yes, only when the sign round ran.
18. **The guard script (P1-D10).** Default: yes, `~/.cache/math-g4-audit/guards.py` with `--selftest`.
19. **The strategy additions SA1 to SA9.** Default: all in.
20. **The suite gate (P1-D4).** Default: the set of failing test files equals the base set.
21. **A defect that only the PDF shows (P1-D5).** Default: a testable markup or CSS cause, else the PM decides.
22. **The verification route (P1-D12).** Default: Claude for every verification task.
23. **The golden hash of grade 3 (row S8).** Default: pin the sha256 of the body with its style block removed, taken at the sign Red base.
24. **The technique of row SC3.** Default: the Red role chooses between the two listed techniques and logs the choice.
25. **The product commit tag.** Default: `(track_id: math_p4_book1_20261213)` in every product commit subject.
26. **Large numbers (DEF-18).** Default: digits with a comma before every group of three digits from the right, printed as typed. The form audit does not flag a three-digit group.
27. **The memory files.** Both files sit at 50 lines, and the Science card edits the same files. Default: the Science card closes first. The Math memory task shortens only Math rows. When no room is possible, the task stops and the orchestrator tells the PM.


## Spec review record

- Round 1 failed. Run ids 10978 and 10979. Reviewed head 0fea860b.
- Round 2 failed. Run ids 10986 and 10987. Reviewed head 0393f738. The Math findings were F3, F4, F11, F12, F13, F14, F15, F16, F17, F18, F19 and F20.
- The findings were revised in the commit that follows head 0393f738. No third review runs.
- The orchestrator accepted the residual risk under its default rule. This card does not claim that the findings are closed beyond the changes in the spec and the plan.
- Strategy review of 2026-12-14 (run_id 10992 for Math, run_id 10991 for Science). The strategy roles listed 18 defects of this card (DEF-1 to DEF-18) in `test-strategy.md`, section 14.1. The build revision (run_id 10997) fixed each defect in this file and in the plan. It adopted the strategy additions SA1 to SA9 and the decisions P1-D1 to P1-D13. The strategy is the contract for the gates.
- Where two findings conflicted, the stricter rule applies. The review criterion (F4) uses one set that holds F26 and the blocking look findings. The guards (F11, F12, F20) use the per-commit check and read the Science record.
- Strategy and Review A re-check the design of the record, the guards, the sign probe and the dated checks.