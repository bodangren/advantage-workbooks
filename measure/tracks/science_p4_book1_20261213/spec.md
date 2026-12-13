# Track: Science Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Author model: claude-agent/sonnet#xhigh (run_id 10975). Track setup 2026-12-13.

Source: PM card of 2026-12-13 23:40. The PM names the card `science_p4_book1_20261213`. The card is funded under the capacity outcome `workbooks-print` (F3).

## Overview

Science Advantage P3 Book 1 is written, printed and checked. The two P3 tracks `science_p3_book1_lesson1_20261204` and `science_p3_book1_lessons_2_14_20261205` fixed the lesson shape, the package shape, the checker, the print path, the new look and the look check method. Only the publication question of Daniel (Task R2hqbW5pYmI1YUxKRU52Sw) still waits.

This card writes Science Advantage P4 Book 1: lessons 1 to 14 in one card. The P3 book needed one card for lesson 1 and one card for the 13 other lessons. The shape is fixed now, so lesson 1 of P4 needs no card of its own.

Each lesson is one package in the lesson shape of the P3 book. Each lesson takes the next P4 indicator in the strand order of the Mastery release `sci-th-primary-20261203-r01`. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

The strategy names Science P3 Book 1 and P4 Book 1, demo-ready by the freeze 2027-01-22 (F1). The capacity plan gives a stop rule on 2027-01-15: if P4 Book 1 is not half authored and reviewed, the Science demo keeps P4 only (F2). This card reads the rule as follows. By 2027-01-15, 7 of the 14 lessons are written, checked and content reviewed. The plan therefore holds one content review after lesson 7 and one at the end.

The English text is written here. The Thai is not. Every Thai field keeps a `[TH: <hint>]` slot marker, exactly as in P3. Daniel checks the Thai later through his own gate. The English lessons do not wait for it.

The real packages, the topic list, the ordered indicator list, the slot lists, the real snapshot and the PDFs stay outside the public repository. Nothing is published and nothing is pushed while the publication question stays with Daniel.

The fact finding of this setup (section "What the P3 harness hard-codes") found no code change for Science. The Science renderer already prints the v2 look, and the Science schema and checker already accept grade 4. The plan therefore holds no Red round and no Green round. The Math card has a real code delta: see `measure/tracks/math_p4_book1_20261213/spec.md`.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there. Every fact was probed on 2026-12-13 at HEAD `95903636` of this repository and at HEAD `8c9a2cc` of the Mastery repository. A count in this table comes from a probe of the named file. It is evidence of the setup day, not a gate value. The pre-flight task counts again and its log is the record.

| Id | Fact | Source |
|---|---|---|
| F1 | The strategy (version 1.26) names Science Advantage with P3 Book 1 and P4 Book 1, a lesson shape of 12 steps (8 from the English lesson and 4 inquiry steps), demo-ready by the freeze 2027-01-22, print order by 2027-03-26. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:3` (version), `:116` |
| F2 | The capacity plan gives Science P3 and P4 Book 1 together 28 lessons, December to January, 9 weeks, and 3.9 hours of Daniel's review each week. The order is Science, then Math, then Zhongwen. The Science stop rule date is 2027-01-15. The lanes split from 2027-01-04. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:28`, `:49`, `:50`, `:51` |
| F3 | The capacity outcome `workbooks-print` lists `science_p4_book1_20261213` and `math_p4_book1_20261213` among its tracks. Its `due` is null. | `../advantage-pr/measure/portfolio.json:51-62` (tracks at `:54-60`) |
| F4 | The P3 Science cards are finished except for publication. The board entry holds the status: final acceptance passed, the archive waits for Task R2hqbW5pYmI1YUxKRU52Sw. | `measure/tracks.md:138-141` |
| F5 | The Science lesson shape has 12 step ids in a fixed order, from `before-you-explore` to `lesson-reflection`. Eight steps are `english` and four are `inquiry`: `investigate`, `record-data`, `explain`, `apply`. | `dashboard/lib/workbook-schema.ts:154-158`, `:167-180` |
| F6 | The lesson schema is strict. The grade is `z.number().int().min(1).max(6)`, so grade 4 parses today. The package meta takes the same grade range. A test row already accepts grades 3 and 4 and rejects 0, 7, 3.5, the string "3" and null. | `dashboard/lib/workbook-schema.ts:407`; `dashboard/lib/science/package.ts:44`; `dashboard/__tests__/science-lesson-schema.test.ts:203-214` |
| F7 | The checker has 25 rows in a fixed order: 15 rows can fail and 10 style rows only warn. The row `meta-agree` compares `indicator`, `lesson_number` and `grade` of the meta with the lesson. Every row reads the raw JSON. | `dashboard/lib/science/checks.ts:7-14`, `:450-453` |
| F8 | The checker CLI needs `--snapshot` in check mode and takes `--release` as an option. It holds no path of a book. | `dashboard/scripts/check-science-package.ts:56-59` |
| F9 | The renderer reads the grade and the lesson number from the package. The title is `Science Advantage Workbook - Lesson <number>: <title>`, and the series level is `Grade <grade>`. | `dashboard/lib/science/render.ts:139`, `:152` |
| F10 | The Science CSS already prints the v2 look: body `14pt`, step title `18pt`, step subtitle `15pt`, write space `18mm`, drawing space `70mm`. No renderer change is needed. | `dashboard/lib/science/styles.ts:19`, `:71`, `:82`, `:87`, `:211`, `:240` |
| F11 | The single-lesson print script and the look input script hold no P3 string and no grade. A search of both for the strings `P3`, `grade` and `Book` finds nothing. | `dashboard/scripts/print/make-science-lesson-pdf.ts`; `dashboard/scripts/print/science-look-inputs.ts` |
| F12 | The batch print script holds three P3 pins: the list of lesson numbers 2 to 14, the usage text, and the PDF name `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`. The `--list` mode is the only reader of the list. The plan and print modes read every `sNN.json` of the folder. | `dashboard/scripts/print/make-science-lessons-pdf.ts:13`, `:23`, `:169`, `:334` |
| F13 | The order mode needs `--packages` and `--order` only. Lesson N takes line N of the order file. The file name pattern `sNN.json` takes `s01`. The mode writes nothing and needs no Chrome. | `dashboard/scripts/print/make-science-lessons-pdf.ts:150`, `:227-259`, `:244` |
| F14 | The batch test pins the three P3 values: `EXPECTED_NUMBERS` 2 to 14, the `--list` row B1 and the PDF name row. | `dashboard/__tests__/science-lesson-batch.test.ts:42`, `:147-151`, `:219` |
| F15 | No file of `dashboard/` names the handoff folder `science-p3-b1`, the file `p3-indicator-order.txt` or the file `lessons-2-14.tsv`. Only the plan gate rows name them, as arguments. Two synthetic fixtures hold the book label `science-p3-synthetic` and the id grammar of a P3 fixture. They are synthetic and need no change. | search of `dashboard/` for the three names, 2026-12-13; `dashboard/__tests__/fixtures/science-fixtures.ts:14`, `:229`, `:344` |
| F16 | The release folder holds three files. Their sha256 values equal the values of the MANIFEST. The knowledge space holds 116 nodes and 191 edges. The release scope is grades 3 and 4. | `~/Desktop/mastery-advantage/science/th-primary/versions/sci-th-primary-20261203-r01/MANIFEST.txt`; `sci-th-primary-knowledge-space.json` (`nodes`, `edges`); a sha256 probe of 2026-12-13 |
| F17 | The release holds 25 indicator nodes of grade 3 and 21 indicator nodes of grade 4. Every indicator is a node of kind `skill`. The P4 indicators sit in 4 strands. Strand 1 holds 5, strand 2 holds 8, strand 3 holds 3 and strand 4 holds 5. | `sci-th-primary-knowledge-space.json` (`nodes[].metadata.grade`, `.strand`, `.number`) |
| F18 | The snapshot in the P3 handoff folder holds the same 116 node ids as the release and every P4 indicator id. It holds the id, the kind and the generic English title of each node, and no Thai text. The P4 card writes its own snapshot with `science-release-snapshot.ts --write`. | `~/Desktop/handoff/science-p3-b1/snapshot/sci-th-primary-20261203-r01.snapshot.json` (`nodes`); a probe of 2026-12-13 |
| F19 | The sort key (strand, standard code as two numbers, grade, indicator number) reproduces the P3 order file of Science line for line. The P4 indicators of Science stand in numeric order in the release file. The Math release does not. The lessons learned say that a release can list indicator ten before indicator two. The sort must be numeric and must not read the file order. | `~/Desktop/handoff/science-p3-b1/topics/p3-indicator-order.txt`; a probe of 2026-12-13; `measure/lessons-learned.md:33` |
| F20 | The first 14 P4 indicators in strand order sit in strands 1, 2 and 3: 5, 8 and 1 lessons. The release holds P4 indicators beyond lesson 14. Those belong to a later card and are out of scope. | a probe of the knowledge space with the F19 sort key, 2026-12-13 |
| F21 | The Mastery domain card closed with its phase acceptance at 0 Blockers. The release is the one that the P3 book used. | `~/Desktop/mastery-advantage/measure/runs/science_th_p3_p4_domain_20261203/phase-acceptance-p3-d18227d.json`; `closeout-d18227d.json` |
| F22 | The lesson 1 spec of P3 holds the lesson content rules: the style defaults (8 key words, 4 paragraphs of 35 to 60 words, 4 questions with 3 options, 8 match items, 4 fill items, 3 language questions, 3 reflection prompts, 3 pictures), the reading level (a sentence of 12 words or fewer, the present simple), the blocking set of the look check and the blocking set of the content review. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md:42-43`, `:46-47` (F14, F15, F18, F19 of that spec); `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:1053`, `:716` |
| F23 | The P3 lessons card learned these rules: a model answer that states a count needs a named set in the materials and in the student text; audit the duplicates across every English field; run `INDICATOR_ORDER` right after each package; the content review after a phase reads every page; the writer does not give the look verdict (Math card). | `measure/lessons-learned.md:33` |
| F24 | The Math P3 card wrote three audit scripts outside the repository. They read `mNN.json` packages of the Math shape. Science has no such script. A Science lesson of the P3 card used scratch scripts for each lesson. | `~/.cache/math-p3-audit/language_audit.py:153`, `duplicate_audit.py:45`, `log_copy_scan.py:32`; `ls ~/.cache`, 2026-12-13 |
| F25 | The folders `~/.cache/sci-p4`, `~/.cache/sci-p5`, `~/.cache/sci-p3-*` and `~/.cache/math-p4-*` exist. They belong to the phases of the P3 cards. This card names its scratch folders `~/.cache/sci-g4-*`, so that no folder collides. | `ls ~/.cache`, 2026-12-13 |
| F26 | The folder `~/Desktop/handoff/science-p4-b1/` does not exist at setup. The P3 folder holds the sub-folders `package`, `topics`, `slots`, `snapshot` and `pdf`. | `ls ~/Desktop/handoff/`, 2026-12-13 |
| F27 | The base lint list is 6 problems, 2 errors and 4 warnings, in 4 files. The first task of the plan copies the live list before any file changes. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/plan.md:208`, `:255` |
| F28 | The publication question: Task R2hqbW5pYmI1YUxKRU52Sw stays open. No push happens. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/plan.md:304`; `measure/tracks.md:140` |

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
| The batch order mode | `make-science-lessons-pdf.ts:150`, `:244` | lesson N takes line N; `s01` is accepted | lessons 1 to 14 | No change. `INDICATOR_ORDER` runs as it is. |
| The batch test rows | `science-lesson-batch.test.ts:42`, `:147-151`, `:219` | pin the three P3 values | none | The frozen file stays as it is. |
| The handoff folder names | plan gate rows only (F15) | `science-p3-b1`, `p3-indicator-order.txt` | `science-p4-b1`, `p4-indicator-order.txt` | An argument change in the plan. |
| The scratch folders | plan gate rows only | `~/.cache/sci-p3-look` | `~/.cache/sci-g4-look` | An argument change in the plan. |
| The audit scripts | outside the repository (F24) | none for Science | a Science twin | One new task, Route: any, as in the Math P3 card. |

**Decision.** The PM rule is: plan a harness phase only for the real P3-to-P4 delta, and decide by the code. The lesson tasks run `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER`, `PRINT_COMPILE` and `LOOK_CHECK`. None of these reads a P3 value. The batch print mode and the `--list` mode are not part of any lesson task, because `PRINT_COMPILE` names the single-lesson scripts. The delta of Science is data and arguments only. The plan holds no Red round and no Green round.

**Debt.** The batch print script keeps its P3 pins. If a later card needs a P4 batch print, that card adds a `--book` option with the default `P3-Book-1` and a new test file. The closeout task records this in `measure/tech-debt.md`.

**If the pre-flight finds a P4 fault.** A P4 package that the checker refuses for a reason outside this table is a wrong-output finding. The plan then opens a Red round and a Green round in the phase of the finding. The plan does not hold them now.

## The publication rule

Option A is in force, as in P3 (F28). The rule adds the P4 folder.

- **Public and tracked:** code, schema, checker, the batch print and look tooling, the tests, and synthetic fixtures with made-up node ids in the grammar `sci.test.`. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 1 to 14, the topic list, the ordered indicator list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/science-p4-b1/` with the sub-folders `package/`, `topics/`, `slots/`, `snapshot/` and `pdf/`.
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
- The known gap F-V1 of the P3 card stays: the order mode accepts a package whose file number differs from `meta.lesson_number`. The lesson task checks the file number against the lesson number by hand, and the verification task of each phase repeats the check.
- The check needs no `--out`, writes nothing, and needs no Chrome. The script prints the lesson number and the label, never an id.

## Functional Requirements

### (a) Each lesson is a package in the P3 lesson shape

- Lessons 1 to 14 of Science Advantage P4 Book 1. One package file for each lesson: `s01.json` to `s14.json`.
- Each package holds 12 steps in the order of F5, with the kinds of F5. The step ids, the kinds and the step fields do not change.
- The package holds `meta.grade` 4 and `lesson.grade` 4. The `meta.book` value is `science-p4-b1`.
- Each package holds the same bilingual fields as the P3 lessons. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]`.
- The hint is 2 to 8 English words. It names the role of the Thai line. It is not a translation.
- Every graded item holds its answer reference. Steps 5 and 6 carry the flag `open` or a model. Steps 8 and 10 carry a model answer. Steps 7, 9 and 11 carry their own references.
- Each lesson holds three placeholder pictures. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief` of one to three sentences. No picture holds a `file` key, and no lesson holds an audio key or a paid media key.
- The style defaults of F22 apply. A style row that warns needs a note by step number.

### (b) Each lesson takes the next P4 indicator, and the tags come from the snapshot

- Lesson N takes the Nth P4 indicator in the strand order.
- The node tags of a lesson come only from the real snapshot in `~/Desktop/handoff/science-p4-b1/snapshot/`. A tag that is not in the snapshot fails the package check.
- Every step of a lesson holds at least 1 node id. The lesson holds the indicator id, and at least 1 step tags it.
- The topic list and the ordered indicator list live in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (c) The science content stays inside the row, and the English stays at the P3 level

- The science content of a lesson stays inside the row of its indicator. The lesson makes no other science claim.
- The English is for P4 Thai learners of English. The limits of the P3 book hold: a sentence of 12 words or fewer, an instruction of 10 words or fewer, a question stem of 12 words or fewer, a choice of 6 words or fewer. The text uses the present simple, no passive and no idiom.
- A model answer that states a count names the set of objects in the materials and in the student text (F23).
- A fixed frame is an instruction sentence that the lesson template fixes word for word. It holds no lesson-specific word. The duplicate audit lists a fixed frame by step id, item number and count only.
- A lesson that uses a Thai numeral form, or any other Thai script form, in its row text holds an English form and a slot marker only. The Thai card decides the Thai form (Math addendum M3).
- Every investigate step uses safe classroom materials and holds one safety line.

### (d) The print follows the v2 look that already exists

- The Science renderer prints the v2 look (F10). This card changes no renderer file.
- The frozen files are `dashboard/lib/science/styles.ts`, `dashboard/lib/science/render.ts` and `dashboard/templates/partials/science/`. A guard in the plan proves that they hold no diff.
- The student book holds no answer key, no answer text and no answer reference value.
- The student book prints one Thai slot marker for every printable slot. The printable count equals the `slots` label less the answer-reference slots (Math addendum M6; the Science P3 logs hold the same rule).
- Each picture prints one labelled placeholder box that holds the slot id and the caption. The placeholder holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless the defect is a wrong output. A wrong-output defect blocks the card and the plan opens a Red round and a Green round for it. Every printed lesson is then reprinted.

### (e) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p4-b1/pdf/`. The file of lesson N is named `Science-Advantage-P4-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero. The compile writes only under `--out`, outside the repository.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page, with the 11 blocking rules and the 5 note rules of the archived look card (F22; the rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`). The blocking set of the P3 card holds these defects: a missing or misplaced step, a wrong step number, clipped or overlapping text, and a placeholder box without its label. It also holds a slot marker that is missing or after the English, an answer key in the book, a blank page, a write-in area with no height, and body text under 14 pt.
- The look check records the placeholder rules (rules 9 and 10) as `not applicable`, never as a pass. The Science shape holds no `file` key, and a labelled placeholder is the specified output.
- The look verdict belongs to the independent content review role of the phase. The lesson writer does not give the verdict on the lesson that the writer wrote (Math P3 rule).
- A wrong-output finding is fixed, the file is compiled again, and the content review role looks again at every page of each changed lesson.

### (f) The content reviews

- One content review runs after lesson 7. It covers lessons 1 to 7. It reads the real packages, the rows of the indicators and every page of every PDF. It writes the look check files of those lessons.
- One content review runs at the end. It covers lessons 8 to 14 and the cross-lesson duplicates of all 14. It writes the look check files of lessons 8 to 14.
- The blocking set of the content review: an answer reference that is wrong; a statement that is false or outside the row; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step. Every other finding goes to `measure/tech-debt.md`.
- A blocking finding is fixed in the same phase, and the review role reads every page of each changed lesson again.

### (g) The Thai text is not written here

- The Thai slots stay marked in every lesson.
- The Thai fill is Daniel's own later task, through his own gate. This card does not write Thai text.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (h) Nothing is published

- No push happens while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).
- No tracked file of this track holds a real node id, a real title or a lesson text. The rule covers the track folder and the runs folder.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase.

## Dates and the stop rule

| Date | What | Source |
|---|---|---|
| 2026-12-13 | Card opened. | PM card |
| 2027-01-04 | The lanes split. | F2 |
| 2027-01-15 | Stop rule: 7 of 14 lessons written and content reviewed. | F2 |
| 2027-01-22 | Demo-ready, the freeze. | F1 |
| 2027-03-26 | Print order by this date. | F1 |

The plan orders the work so that lessons 1 to 7 and their content review end first. The stop rule record task of Phase 2 writes the date and the lesson count into the run folder. If the review of lessons 1 to 7 does not close by 2027-01-15, the orchestrator tells the PM. The card does not decide the demo scope.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Science assets, the guide character, the step icons and the smiley faces.
- The teacher book, and the teacher book Science path.
- P3 Book 1, P4 Book 2 and every other subject. The P4 indicators beyond lesson 14 are for a later card.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Science lesson shape, the package schema, the checker rows or the renderer.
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
- [ ] Every graded item of the package holds its answer reference.
- [ ] Every node id of the package is in the snapshot, and the indicator of the lesson is the Nth P4 indicator in strand order.
- [ ] The package holds three placeholder pictures, each with a `forge_brief` and no `file` key.
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, and the file number of the package equals its lesson number.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p4-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The student book prints one `[TH:` marker per printable slot, and the count equals the `slots` label less the answer-reference slots.
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The look check file of lesson N reads rules 9 and 10 as `not applicable`, never as a pass.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.
- [ ] The content review of the phase holds no open finding from the blocking set of section (f).

### The set for the card

- [ ] The pre-flight writes the ordered P4 indicator list and the topic list, and it reports the count of available P4 indicators before any lesson task.
- [ ] The P4 snapshot passes `RELEASE_VERIFY`, and its sha256 equals the sha256 of the P3 snapshot of the same release.
- [ ] The frozen renderer files, the schema, the package schema and the checker hold no diff against the phase base in any phase.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase that changes a file outside `measure/`. The lint problem list equals the base list that the Phase 1 base task records.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, and the node id check of the plan holds no hit in the track folder.
- [ ] The audit scripts pass their controls before the first lesson task.
- [ ] The stop rule record names the number of lessons that are written and content reviewed, and its date.
- [ ] The review pass gives no wrong-output finding.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no push happened.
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
9. **The harness.** Default: no Red round and no Green round, because the delta is data and arguments only. The batch print script keeps its P3 pins and the closeout records the debt.
10. **The audit scripts.** Default: a Science twin of the three Math P3 audit scripts, written in a task of Phase 1 and held outside the repository in `~/.cache/sci-g4-audit/`.
11. **The cross-book duplicate scan.** Default: the audits compare the lessons inside the P4 folder only. A scan against the P3 packages is a debt item. The PM can order it.
12. **The metadata key.** Default: `metadata.json` holds the key `capacity_outcome` with the value `workbooks-print`, as the Math P3 card does (F3).
13. **The push.** Default: no push. The orchestrator runs the leak check after the closeout and waits for the publication answer.
