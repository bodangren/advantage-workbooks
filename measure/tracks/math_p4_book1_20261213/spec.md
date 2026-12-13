# Track: Math Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Author model: claude-agent/sonnet#xhigh (run_id 10975). Track setup 2026-12-13.

Source: PM card of 2026-12-13 23:40. The PM names the card `math_p4_book1_20261213`. The card is funded under the capacity outcome `workbooks-print` (F3).

## Overview

Math Advantage P3 Book 1 is written, printed and checked. The two P3 tracks `math_p3_b1_lesson1_20261205` and `math_p3_book1_lessons_2_14_20261207` fixed the Math lesson shape, the package shape, the checker, the print path, the batch script and the look check method. Only the publication question of Daniel (Task R2hqbW5pYmI1YUxKRU52Sw) still waits.

This card writes Math Advantage P4 Book 1: lessons 1 to 14 in one card. Each lesson is one package in the lesson shape of the P3 book. Each lesson takes the next P4 indicator in the strand order of the Mastery release `math-th-primary-20261205-r01`. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

**Start rule.** The card starts when Science P4 is half done, which means 7 of its 14 lessons are written and content reviewed (the stop rule record of `science_p4_book1_20261213`), or earlier when a Science step waits (PM rule, 2026-12-13). The order is Science, then Math (F2). The card stays at `[ ]` on the board until it starts.

The strategy names Math P3 Book 1 and P4 Book 1, demo-ready by the freeze 2027-01-22 (F1). The capacity plan gives the stop rule on 2027-02-19: if P4 Book 1 is not fully authored, P3 Book 1 prints in the March break (F2).

The Math renderer already prints the v2 look (F9). The fact finding of this setup found two code changes that the P4 lessons need:

1. **The grade pin.** The Math lesson schema pins the grade to the literal 3 (F6). A grade 4 package fails the schema row of the checker. The plan holds a Red round and a Green round for one line.
2. **The print of fractions and signs.** Three open Major print defects of the P3 card meet the content of the P4 rows (F17, F18). Four of the first 14 P4 rows name fractions or mixed numbers, two name decimals, and three name multiplication or division. The lesson learned of the P3 card says: check the type contract of the renderer before lesson 1, because a renderer change after the lessons forces a full reprint. The plan therefore holds a sign probe in Phase 1, and a Red round and a Green round that run only when the probe records a need. This is the one point where this card differs from the PM wording "no renderer change". The reason and the default are in the open questions.

The English text is written here. The Thai is not. Every Thai field keeps a `[TH: <hint>]` slot marker, exactly as in P3. Daniel checks the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the topic list, the ordered indicator list, the slot lists, the real snapshot and the PDFs stay outside the public repository. Nothing is published and nothing is pushed while the publication question stays with Daniel.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there. Every fact was probed on 2026-12-13 at HEAD `95903636` of this repository and at HEAD `8c9a2cc` of the Mastery repository. A count in this table comes from a probe of the named file. It is evidence of the setup day, not a gate value. The pre-flight task counts again and its log is the record.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy (version 1.26) names Math Advantage with P3 Book 1 and P4 Book 1, a lesson shape of 12 steps, demo-ready by the freeze 2027-01-22, print order by 2027-04-02. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:3` (version), `:117` |
| F2 | The capacity plan gives Math P3 and P4 Book 1 together 28 lessons, January to mid-March, 9 weeks, 3.9 hours of Daniel's review each week. The order is Science, then Math, then Zhongwen. The lanes split from 2027-01-04. The Math stop rule date is 2027-02-19. The print of Math is by 2027-04-02. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:29` (section 2), `:40`, `:45`, `:49`, `:52` (section 4) |
| F3 | The capacity outcome `workbooks-print` lists `science_p4_book1_20261213` and `math_p4_book1_20261213` among its tracks. Its `due` is null. | `../advantage-pr/measure/portfolio.json:51-62` (tracks at `:54-60`) |
| F4 | The P3 Math cards are finished except for publication. The board entry holds the status: final acceptance passed, the archive waits for Task R2hqbW5pYmI1YUxKRU52Sw. | `measure/tracks.md:143-146` |
| F5 | The Math lesson shape has 12 step ids in a fixed order, from `warm-up` to `lesson-reflection`, each with one fixed kind. The table of the shape is in the section "The Math lesson shape". | `dashboard/lib/workbook-schema.ts:443-472`; `measure/archive/math_p3_b1_lesson1_20261205/spec.md:62-76` |
| F6 | The Math lesson schema pins the grade to the literal 3. The Science lesson schema takes `z.number().int().min(1).max(6)`, and the Math package meta takes the same range. The Math package schema holds the lesson schema, so a package with `lesson.grade` 4 fails the `schema` row. No Math lesson test row pins the grade. This was read in the code at setup, not run. | `dashboard/lib/workbook-schema.ts:646` (Math), `:407` (Science); `dashboard/lib/math/package.ts:44`, `:52`; `dashboard/__tests__/math-lesson-schema.test.ts` (no row names the grade) |
| F7 | The Math checker has 25 rows in a fixed order: 15 rows can fail and 10 style rows only warn. The row `meta-agree` compares `indicator`, `lesson_number` and `grade` of the meta with the lesson. Four style rows warn as fixed `not applicable` rows. | `dashboard/lib/math/checks.ts:8-14`, `:457-469`; `measure/tech-debt.md:25` (Math addendum, item M1) |
| F8 | The Math renderer reads the grade and the lesson number from the package. The title is `Math Advantage Workbook - Lesson <number>: <title>`, and the series level is `Grade <grade>`. | `dashboard/lib/math/render.ts:139`, `:152` |
| F9 | The Math CSS prints the v2 look: body `14pt`, step title `18pt` (fixed at `204bfa5b`), step subtitle `15pt`, write space `12mm`. | `dashboard/lib/math/styles.ts:19`, `:43`, `:71`, `:81`, `:85`, `:209` |
| F10 | The batch print script holds three P3 pins: the list of lesson numbers 2 to 14, the usage text, and the PDF name `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`. The `--list` mode is the only reader of the list. The file name pattern `mNN.json` takes `m01`. The order mode and the plan mode read every package of the folder. | `dashboard/scripts/print/make-math-lessons-pdf.ts:13`, `:23`, `:265`, `:304`, `:487` |
| F11 | The batch tests pin the three P3 values: `EXPECTED_NUMBERS` 2 to 14, the `--list` row B1, the PDF name row, and the PDF name constant of the containment test. | `dashboard/__tests__/math-lesson-batch.test.ts:50`, `:206-234`, `:292`; `dashboard/__tests__/math-lesson-batch-containment.test.ts:35`, `:299` |
| F12 | The single-lesson print script holds no P3 string and no grade. | `dashboard/scripts/print/make-math-lesson-pdf.ts` (a search for `P3`, `grade` and `Book`, 2026-12-13) |
| F13 | The release folder holds three files. Their sha256 values equal the values of the MANIFEST. The knowledge space holds 84 nodes and 177 edges. The release scope is grades 3 and 4. | `~/Desktop/mastery-advantage/math/th-primary/versions/math-th-primary-20261205-r01/MANIFEST.txt`; `math-th-primary-knowledge-space.json` (`nodes`, `edges`); a sha256 probe of 2026-12-13 |
| F14 | The release holds 28 indicator nodes of grade 3 and 22 indicator nodes of grade 4. Every indicator is a node of kind `skill`. The P4 indicators sit in 3 strands: strand 1 holds 16, strand 2 holds 5 and strand 3 holds 1. | `math-th-primary-knowledge-space.json` (`nodes[].metadata.grade`, `.strand`, `.number`) |
| F15 | The snapshot in the P3 handoff folder holds the same 84 node ids as the release and every P4 indicator id. The P4 card writes its own snapshot with `math-release-snapshot.ts --write`. | `~/Desktop/handoff/math-p3-b1/snapshot/math-th-primary-20261205-r01.snapshot.json` (`nodes`); a probe of 2026-12-13 |
| F16 | The sort key (strand, standard code as two numbers, grade, indicator number) reproduces the P3 order file of Math line for line. The P4 indicators do not stand in numeric order in the release file, and 7 of the 22 P4 indicator numbers are above 9. The sort must be numeric and must not read the file order. | `~/Desktop/handoff/math-p3-b1/topics/p3-indicator-order.txt`; a probe of 2026-12-13; `measure/lessons-learned.md:33` |
| F17 | The first 14 P4 indicators in strand order all sit in strand 1 and in one standard. The rows name large numbers above one hundred thousand (4 lessons), fractions and mixed numbers (4 lessons), decimals (2 lessons), estimation and symbol sentences with multiplication and division (3 lessons) and problem solving. The release holds P4 indicators beyond lesson 14. Those belong to a later card and are out of scope. | a probe of the knowledge space with the F16 sort key, read on a Claude route, 2026-12-13 (`nodes[].metadata.textTh`; counts only) |
| F18 | Three print defects of the P3 card stay open as Major: fractions print on one line with a slash while the text says top number and bottom number (P3 Phase 2 F3); the division sign prints as an ASCII slash (Phase 3 F1); signs in running text print as a hyphen or a letter (Phase 3 F2). The P3 lessons did not need them fixed. The P4 rows need all three. | `measure/tech-debt.md:25` (the Math closeout segment) |
| F19 | The P3 Math card learned: a renderer change after the lessons forces a full reprint and a full re-read; check the type contract of the renderer before lesson 1; tune the layout after the renderer is final; scratch folders shared by parallel roles collide; one independent content review per phase, read before the next phase; the writer checks item logic together with the text, the reference, the reason and the hint. | `measure/lessons-learned.md:33` (Math closeout 2026-12-08) |
| F20 | The Math P3 card wrote three audit scripts outside the repository. They take `--packages <folder>` and read `mNN.json` packages. They need no change for P4. | `~/.cache/math-p3-audit/language_audit.py:153`, `duplicate_audit.py:45`, `log_copy_scan.py:32` |
| F21 | The folders `~/.cache/math-p4-contain` and `~/.cache/math-p4-verify` exist. They belong to the fourth phase of the P3 card. This card names its scratch folders `~/.cache/math-g4-*`, so that no folder collides. | `ls ~/.cache`, 2026-12-13 |
| F22 | The folder `~/Desktop/handoff/math-p4-b1/` does not exist at setup. The P3 folder holds the sub-folders `package`, `topics`, `slots`, `snapshot` and `pdf`. | `ls ~/Desktop/handoff/`, 2026-12-13 |
| F23 | The Math P3 card learned two content rules that P4 meets: an indicator that names Thai numerals cannot show them in a package with 0 Thai characters, and the Thai card decides the Thai form (M3); the student book prints no answer text, so the printed slot count is the `slots` label less the answer-reference slots (M6). The release names no process node for some rows, and the lesson invents no link (M5). | `measure/tech-debt.md:25` (Math addendum, items M3, M5, M6) |
| F24 | The base lint list is 6 problems, 2 errors and 4 warnings, in 4 files. The first task of the plan copies the live list before any file changes. | `measure/tracks/math_p3_book1_lessons_2_14_20261207/plan.md:176`, `:145` |
| F25 | The publication question: Task R2hqbW5pYmI1YUxKRU52Sw stays open. No push happens. | `measure/tracks/math_p3_book1_lessons_2_14_20261207/plan.md:229`; `measure/tracks.md:145` |
| F26 | The Math P3 content review blocking set: an answer reference that is wrong; a statement that is false or outside its row; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step. | `measure/tracks/math_p3_book1_lessons_2_14_20261207/spec.md:41` (F15 of that spec) |

## What the P3 harness hard-codes

The PM card asked for the exact list of the code that the P3 cards used, and what must change for P4 Book 1 lessons 1 to 14.

| What | Where | P3 value | Needed for P4 | Decision |
|---|---|---|---|---|
| The lesson grade | `dashboard/lib/workbook-schema.ts:646` | the literal 3 | grade 4 | **Change.** Take the range of the Science schema, `z.number().int().min(1).max(6)`. One changed line. Red and Green round in Phase 1. |
| The package meta grade | `dashboard/lib/math/package.ts:44` | `min(1).max(6)` | grade 4 | No change. |
| The checker rows and flags | `dashboard/lib/math/checks.ts:8-14`; `dashboard/scripts/check-math-package.ts` | no grade pin in a row; paths come from arguments | the P4 snapshot path | No change. The plan passes the P4 snapshot path. The row `schema` passes after the grade change. |
| The renderer title and level | `dashboard/lib/math/render.ts:139`, `:152` | read from the package | none | No change. |
| The v2 look | `dashboard/lib/math/styles.ts` | v2 sizes in force | none | No change for the look. |
| The print of fractions and signs | `dashboard/lib/math/render.ts`, `styles.ts`, the Math partials | open Major defects (F18) | stacked fractions, mixed numbers, the division sign, the plus, minus and times signs in running text | **Probe first.** A sign probe in Phase 1 renders synthetic strings. A Red round and a Green round run only when the probe records a defect. |
| The single-lesson print scripts | `make-math-lesson-pdf.ts`, `make-pdfx.ts` | no P3 string (F12) | none | No change. |
| The batch script: lesson numbers | `make-math-lessons-pdf.ts:13`, `:487` | 2 to 14, read by `--list` only | 1 to 14 | Not needed by any P4 gate. A debt item. |
| The batch script: PDF name and usage | `make-math-lessons-pdf.ts:23`, `:304` | `P3-Book-1` | `P4-Book-1` | Not needed by any P4 gate. A debt item. |
| The batch order mode | `make-math-lessons-pdf.ts:265` and the order mode | lesson N takes line N; `m01` is accepted; a wrong file number exits 2 | lessons 1 to 14 | No change. `INDICATOR_ORDER` runs as it is. |
| The batch test rows | `math-lesson-batch.test.ts:50`, `:206-234`, `:292`; `math-lesson-batch-containment.test.ts:35`, `:299` | pin the three P3 values | none | The frozen files stay as they are. |
| The synthetic fixtures | `dashboard/__tests__/fixtures/math-fixtures.ts:250`, `:365`, `:368` | `grade: 3`, book `math-p3-synthetic` | none | No change. The Red file builds its own grade 4 case from the fixture. |
| The handoff folder names | plan gate rows only | `math-p3-b1`, `p3-indicator-order.txt` | `math-p4-b1`, `p4-indicator-order.txt` | An argument change in the plan. |
| The scratch folders | plan gate rows only | `~/.cache/math-p3-*` | `~/.cache/math-g4-*` | An argument change in the plan. |
| The audit scripts | `~/.cache/math-p3-audit/` (F20) | take `--packages` | the P4 folder | Copy to `~/.cache/math-g4-audit/` and run the controls again. |

**Decision.** The lesson tasks run `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER`, `PRINT_COMPILE` and `LOOK_CHECK`. Only the grade pin blocks them: without the change, no P4 package passes the `schema` row. The batch print mode and the `--list` mode are not part of any lesson task, because `PRINT_COMPILE` names the single-lesson scripts. So the batch script needs no change.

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
- **No push.** No role of this track pushes. The push waits for the publication answer of Task R2hqbW5pYmI1YUxKRU52Sw.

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

## Functional Requirements

### (a) The grade pin

- The Math lesson schema takes the grade range of the Science lesson schema and of the Math package meta: an integer from 1 to 6 (F6). The change is one line in the Math block of `dashboard/lib/workbook-schema.ts`. No other line of the file changes.
- A grade 4 lesson parses. A grade 3 lesson still parses. A grade of 0, 7, 3.5, the string "3" and null fail with the issue at the path `grade`.
- A synthetic Math package with `meta.grade` 4 and `lesson.grade` 4 passes the checker with 0 FAIL. A package with `meta.grade` 4 and `lesson.grade` 3 fails the row `meta-agree`.
- A synthetic grade 4 package renders the series level `Grade 4` and the title `Math Advantage Workbook - Lesson N: <title>`.
- The Primary lesson and the Science lesson still do not parse as a Math lesson, and the Math lesson does not parse as a Primary or Science lesson. The existing rows pin this.
- The Math lesson shape, the step schemas, the checker rows and the package schema change in no other line.

### (b) The print of fractions and signs (conditional)

- The sign probe of Phase 1 renders synthetic ASCII strings through the real Math renderer: a fraction, a mixed number, a division sign, a times sign, and plus and minus signs in running text. The probe records for each class whether the print matches the words that a lesson uses. A fraction prints so that the words "top number" and "bottom number" are true. A mixed number prints a whole number and a fraction that pupils can read. Each sign prints as its own sign, and not as a hyphen, a letter or an ASCII slash (F18).
- When the probe records a defect, a Red round writes failing tests first, and a Green round fixes the Math CSS, the Math partials or the Math renderer. The round lands before lesson 1. The round holds a test row for each defect class, with a negative case that proves the test fails on the old print.
- When the probe records no defect, the two rounds are marked as not run, with the probe labels as evidence.
- The frozen files are `dashboard/lib/math/styles.ts`, `dashboard/lib/math/render.ts` and `dashboard/templates/partials/math/`. After the Phase 1 close, the guard of each later phase expects no diff. The Phase 1 guard expects exactly the files that the round changed.
- A change of the renderer after lesson 1 is a wrong-output finding, and it forces a full reprint (F19).

### (c) Each lesson is a package in the P3 lesson shape

- Lessons 1 to 14 of Math Advantage P4 Book 1. One package file for each lesson: `m01.json` to `m14.json`.
- Each package holds the 12 steps in the order of F5, with the kinds of F5. The step ids, the kinds and the step fields do not change.
- The package holds `meta.grade` 4 and `lesson.grade` 4. The `meta.book` value is `math-p4-book-1`.
- Each package holds the same bilingual fields as the P3 lessons. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]`.
- The hint is 2 to 8 English words. It names the role of the Thai line. It is not a translation.
- Every graded item holds its answer reference. A missing reference fails the package check.
- Each lesson holds three placeholder pictures. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief`. No picture holds a `file` key, and no lesson holds an audio key or a paid media key.
- The style defaults of the P3 book apply: 8 key words, 4 paragraphs of 35 to 60 words, 10 practice items, 6 check items with 3 options, 3 language questions, 3 reflection prompts and 3 pictures. A style row that warns needs a note by step number. The four fixed `not applicable` warns stay visible (F7).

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

- The Math renderer prints the v2 look (F9). Apart from the conditional round of section (b), this card changes no renderer file.
- The student book holds no answer key, no answer text and no answer reference value.
- The student book prints one `[TH:` marker for every printable slot. The printable count equals the `slots` label less the answer-reference slots (F23, M6).
- Each picture prints one labelled placeholder box that holds the slot id and the caption. The placeholder holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless the defect is a wrong output. A wrong-output defect blocks. A Green fix round with a failing-first test runs in that phase. Every printed lesson is then reprinted.

### (g) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p4-b1/pdf/`. The file of lesson N is named `Math-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`, outside the repository.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page. The look check reads every page of the PDF, not only the changed pages. The rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`. The placeholder rule is rule 9 of that file. It reads `not applicable`, never as a pass, because a labelled placeholder is the specified output.
- The look verdict belongs to the independent content review role of the phase. The lesson writer does not give the verdict on the lesson that the writer wrote.
- A wrong-output finding is fixed, the file is compiled again, and the content review role of the phase looks again at every page of each changed lesson. It writes the look check file again for that lesson and records the label `changed_pages`.

### (h) The content reviews

- One content review runs at the end of each lesson phase. The review role reads the real packages, the rows of the indicators and every page of every PDF of its phase. It writes the look check files of the phase.
- The blocking set of the content review is the set of F26. Every other finding goes to `measure/tech-debt.md`.
- A blocking finding is fixed in the same phase. The next phase starts after the review is read (F19).

### (i) The Thai text is not written here

- The Thai slots stay marked in every lesson.
- The Thai fill is Daniel's own later task, through his own gate. This card does not write Thai text.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (j) Nothing is published

- No push happens while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).
- No tracked file of this track holds a real node id, a real title or a lesson text. The rule covers the track folder and the runs folder.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase.

## Non-functional requirements

- **One line of schema:** the diff of `dashboard/lib/workbook-schema.ts` against the Phase 1 base is the grade line of the Math block and nothing else.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** A control file proves that the grep works.
- **No release data in the public repository.** `RELEASE_LEAK_CHECK` proves it.
- **Read-only on the other repositories.** The release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.
- **Logs hold no lesson text.** A role scans its own log against its package for shared runs of 6 or more words before its commit.

## Dates and the stop rule

| Date | What | Source |
|---|---|---|
| 2026-12-13 | Card opened, at `[ ]`. | PM card |
| Science P4 half done | Start rule. Earlier when a Science step waits. | PM card |
| 2027-01-04 | The lanes split. | F2 |
| 2027-01-22 | Demo-ready, the freeze. | F1 |
| 2027-02-19 | Stop rule: P4 Book 1 fully authored. | F2 |
| 2027-04-02 | Print order by this date. | F1 |

The plan holds three content reviews, one for each lesson phase, so that the last lesson and its review can end before 2027-02-19. If the card cannot meet the freeze, the orchestrator tells the PM. The card does not decide the demo scope.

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
- [ ] The package holds three placeholder pictures, each with a `forge_brief` and no `file` key.
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, and the file number of the package equals its lesson number.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p4-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The student book prints one `[TH:` marker per printable slot, and the count equals the `slots` label less the answer-reference slots.
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The look check file of lesson N reads the placeholder rule as `not applicable`, never as a pass.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.
- [ ] The content review of the phase holds no open finding from the blocking set of F26.

### The set for the card

- [ ] The Red test file of the grade pin exists, fails at the Red base, and passes at the Green head.
- [ ] The diff of `dashboard/lib/workbook-schema.ts` against the Phase 1 base is the one grade line of the Math block.
- [ ] The sign probe records its labels before lesson 1. A Red round and a Green round ran for each defect class that the probe recorded, or the plan records them as not run with the probe labels.
- [ ] The frozen renderer files hold no diff against the phase base in Phases 2 to 4. The Phase 1 diff equals the files of the sign fix round, or it is empty.
- [ ] The pre-flight reports the count of available P4 indicators before any lesson task. The P4 snapshot passes `RELEASE_VERIFY`, and its sha256 equals the sha256 of the P3 snapshot of the same release.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` pass at the end of Phase 1 and at the end of the card. The lint problem list equals the base list that the Phase 1 base task records.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, and the node id check of the plan holds no hit in the track folder.
- [ ] The audit scripts pass their controls before the first lesson task.
- [ ] The review pass gives no wrong-output finding.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no push happened.
- [ ] The archive line of the last phase names the owner `deferred:public Task R2hqbW5pYmI1YUxKRU52Sw`.

## Open questions for the PM (each has a default)

1. **The renderer scope.** The PM card says "no renderer change". The fact finding found three open Major print defects (F18) that four fraction lessons, three multiplication or division lessons and two decimal lessons meet. Default: a sign probe first, then a Red round and a Green round only when the probe records a defect, before lesson 1. The alternative is to write around the defects: name a fraction with words, and write each sign as a word. That keeps the renderer frozen, but the printed book then differs from the maths that a P4 teacher expects. The PM can order the alternative. The plan then marks the two rounds as not run.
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
13. **The push.** Default: no push. The orchestrator runs the leak check after the closeout and waits for the publication answer.
