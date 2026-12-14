# Track: Math Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Author model: opencode/tinsel-alpha-free (run_id 8868). Track setup 2026-12-07.

Source: PM card of 2026-12-07 18:40.

## Overview

Lesson 1 of Math Advantage P3 Book 1 exists. It fixed the Math lesson shape, the package shape, the checker, the print path and the look check method. The track `math_p3_b1_lesson1_20261205` closed, and its files sit in `measure/archive/math_p3_b1_lesson1_20261205/`.

This card writes the next 13 lessons of the same book. Each lesson is one package in the lesson 1 shape. Each lesson takes the next P3 indicator in the strand order of the Mastery release `math-th-primary-20261205-r01`. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

The Math renderer already prints the v2 look. This card changes no renderer file. A lesson printed on the first day already carries the correct look.

The English text is written here. The Thai is not. Every Thai field keeps a `[TH: <hint>]` slot marker, exactly as in lesson 1. The Thai fill is Daniel's own later task. The English lessons do not wait for it.

The real packages, the topic list, the slot lists, the ordered indicator list and the PDFs stay outside the public repository. Nothing is published and nothing is pushed while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).

The capacity plan gives Math P3 and P4 Book 1 together from January to mid-March, over 9 weeks (F1). Thirteen lessons fit that window, with room. The capacity outcome of this card is `workbooks-print`, taken from the PM card (F21). No `measure/portfolio.json` file exists in this repository.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there.

| Id | Fact | Source |
|---|---|---|
| F1 | The capacity file lists 28 lessons for Math P3 and P4 Book 1 together, in a lane of 9 weeks from January to mid-March. The source gives no per-book split. This card sets no total for the P3 book. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:29` |
| F2 | The Math lesson shape has 12 step ids in a fixed order, from `warm-up` to `lesson-reflection`. Each id has one fixed kind, from `opening` to `reflection`. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:62-76` |
| F3 | Steps 4, 5, 6 and 10 carry an `answer` per item. Step 7 carries an `answer` of kind `model` or `open`. Step 8 carries an `answer_option_id` per item. Step 11 carries a `model_answer` per question. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:88-94` |
| F4 | Every step holds `objectives`, a list of at least 1 node id. The lesson holds `lesson_shape` `math-12`, `grade` 3, the indicator, exactly 12 steps and the pictures. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:85-87` |
| F5 | A bilingual field holds `th` first and `en` second. The `th` hold a `[TH: <hint>]` marker or Thai text. The `en` holds no Thai character and is not empty. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:131`; `dashboard/lib/workbook-schema.ts:150-151`, `:186-206` |
| F6 | The style defaults of lesson 1 are warnings, not failures: 8 key words, 4 paragraphs of 35 to 60 words, 10 practice items, 6 check items with 3 options, 3 language questions, 3 reflection prompts and 3 pictures. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:134` |
| F7 | The content rules of lesson 1: each sentence holds one idea and 12 words or fewer; an instruction is an imperative of 10 words or fewer; a choice is 6 words or fewer; the text uses the present simple, no passive and no idiom. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:135` |
| F8 | The package of lesson 1 is `~/Desktop/handoff/math-p3-b1/package/m01.json`. The slot list is `~/Desktop/handoff/math-p3-b1/slots/m01.txt`. The snapshot name carries the release label `math-th-primary-20261205-r01`. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:130`; `measure/archive/math_p3_b1_lesson1_20261205/plan.md:21`, `:39` |
| F9 | The topic file of lesson 1 is `~/Desktop/handoff/math-p3-b1/topics/lesson-01.tsv`. It holds the indicator id, the row id and the English topic. | `measure/archive/math_p3_b1_lesson1_20261205/plan.md:61` |
| F10 | The checker CLI takes one package file and the flags `--snapshot`, `--release`, `--slots` and `--json`. It exits 0 with no FAIL, and 1 with a FAIL. The labels are `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails`, `warns` and `result`. | `measure/archive/math_p3_b1_lesson1_20261205/plan.md:38` |
| F11 | The single lesson print script needs `--out`, supports `--dry-run`, and exits 0 on success, 1 on a render failure and 2 on a usage, file or output path error. | `dashboard/scripts/print/make-math-lesson-pdf.ts:16-23` |
| F12 | The output path check refuses a path inside the repository. It resolves `..` and symbolic links and compares path segments. | `dashboard/lib/math/output-path.ts:17-27`; `dashboard/scripts/print/make-math-lesson-pdf.ts:131-135` |
| F13 | The document title is `Math Advantage Workbook - Lesson <lesson_number>: <meta.title>`. The PDF `Title` holds the same text. | `dashboard/lib/math/render.ts:139`; `measure/archive/math_p3_b1_lesson1_20261205/plan.md:40` |
| F14 | The print labels of lesson 1 count the `[TH:` markers as the `slots` label less the answer-reference slots, because the student book prints no answer text. | `measure/archive/math_p3_b1_lesson1_20261205/plan.md:40`; `measure/tech-debt.md:48` (item M6) |
| F15 | The blocking set of the content review: an answer reference that is wrong; a statement that is false or outside its row; a step that pupils cannot do; an unsafe activity; Thai in the file; a tag that does not fit its step. Every other finding goes to `measure/tech-debt.md`. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/spec.md:43` |
| F16 | The publication rule of lesson 1: the real snapshot, the tagged package, the slot list and the PDFs stay in `~/Desktop/handoff/math-p3-b1/`. No tracked file holds a real node id, a real title or a real release label outside `measure/`. | `measure/archive/math_p3_b1_lesson1_20261205/spec.md:159-160` |
| F17 | The Science batch script is the model of the Math batch script. Its order mode prints `lesson: N indicator_order: ok` per lesson and `indicator_order_result: pass` at the end. A wrong case exits non-zero. | `dashboard/scripts/print/make-science-lessons-pdf.ts:18-31` |
| F18 | The Science order mode accepts a package whose file number differs from its lesson number. Finding F-V1 records that gap. This card does not repeat that gap. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/plan.md:149`; `measure/runs/science_p3_book1_lessons_2_14_20261205/closeout.md:93` |
| F19 | The Science batch test holds the rows B8 and B9 for the order check: a matching entry passes, and a wrong, repeated or missing entry exits non-zero. | `dashboard/__tests__/science-lesson-batch.test.ts:368`, `:392` |
| F20 | The Math look check of lesson 1 recorded the placeholder rule as `not applicable`, because a labelled placeholder is the specified output and paid generation is out of scope. | `measure/runs/math_p3_b1_lesson1_20261205/look-check.md:54` |
| F21 | The capacity outcome of this card is `workbooks-print`. The PM card of 2026-12-07 18:40 ranks that outcome. No `measure/portfolio.json` file exists in this repository. | PM card of 2026-12-07 18:40 |
| F22 | The Math renderer holds the v2 type sizes already: the body rules are `14pt`, the step title rule is `18pt` and the step subtitle rule is `15pt`. The partials folder holds 15 files: 12 step partials, `bilingual`, `picture` and `shell`. | `dashboard/lib/math/styles.ts:19`, `:43`, `:78`; the listing of `dashboard/templates/partials/math/` |
| F23 | Four Math style rows warn as fixed `not applicable` rows. The warns stay visible in the checker output. | `measure/tech-debt.md:48` (item M1) |

## The Math lesson shape

The 12 steps, the kinds and the answer references are the ones of lesson 1 (F2, F3). The fields of each step are the fields of the table in the archived lesson 1 spec. This card changes no step, no kind and no field.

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

Option A is in force, as in lesson 1 (F16). The rule of this card adds two items to the list of files that stay out of the repository: the topic list and the ordered indicator list.

- **Public and tracked:** code, schema, checker, the batch print tooling, the tests, and synthetic fixtures with made-up node ids in the `math.test.` grammar. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 2 to 14, the topic list, the ordered indicator list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/math-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`).
- **Why outside the repository:** no stray `git add` can stage the folder. Every worktree sees the same copy. `git clean` cannot delete it.
- **The logs** of this track hold labels, counts, hashes, lesson numbers, step names, item numbers and file paths. They hold no lesson text and no node id.
- **No push.** No role of this track pushes. The push waits for the publication answer of Task R2hqbW5pYmI1YUxKRU52Sw.

## The Thai rule

- Every file that this track opens runs the Thai filter first. The filter counts the code points from U+0E00 to U+0E7F. A count above 0 stops the read.
- Every file that this track writes holds 0 Thai code points.
- No role of this track writes Thai text. The Thai field of every package holds a `[TH: <hint>]` marker only (F5).
- The Thai fill is Daniel's own later task. This card does not wait for it.
- A non-Claude role never opens a real package, the real snapshot, a slot list, a PDF, a page image, the release folder, a week file, a Primary lesson or a Primary template file.

## The lesson list and the internal topic list

The 13 lessons of this card are lessons 2 to 14 of Math Advantage P3 Book 1.

- Lesson N takes the Nth P3 indicator in the strand order of the release `math-th-primary-20261205-r01`. Lesson 1 took the first, so lesson 2 takes the second and lesson 14 takes the fourteenth.
- **Strand order** means this sort key: strand 1, then strand 2, then strand 3. Inside a strand, the standard order comes next. Inside a standard, the row order comes next. Inside a row, the indicator number `n` comes last. The release holds three strands (`measure/archive/math_p3_b1_lesson1_20261205/spec.md:37`). The first standard of strand 1 holds the first P3 indicator (`measure/archive/math_p3_b1_lesson1_20261205/spec.md:38`). **Standard order** means the numeric order of the Thai standard code. **Row order** means ascending P grade, then ascending row number inside the standard. The pre-flight reads strand, standard and row membership from the release graph. It sorts the P3 indicators by that key. The same sort gave lesson 1 its first indicator, so the order file and lesson 1 agree on line 1.
- If the release holds fewer P3 indicators than the plan needs, the lesson tasks stop at the last available indicator. The `ORDER_PREFLIGHT` counts the indicators before any lesson task. The closeout records the shortfall.
- The topic list holds one line for each lesson: the lesson number, the indicator id, the row id, the English topic, and the key English words. It lives in `~/Desktop/handoff/math-p3-b1/topics/lessons-2-14.tsv`. It never enters a tracked file.
- The ordered P3 indicator list is a second internal file. It lives at `~/Desktop/handoff/math-p3-b1/topics/p3-indicator-order.txt`, one id per line, in ASCII. A Claude pre-flight writes it before the first lesson task.
- The node tags of a lesson come only from the real snapshot. A tag that is not in the snapshot fails the package check (F10).
- The math content of a lesson stays inside the row of its indicator. The row of the indicator names the core content of the lesson. A statement beyond the row is a blocking finding under F15.

## The indicator order check

- The batch print script `dashboard/scripts/print/make-math-lessons-pdf.ts` is the Math twin of the Science batch script (F17). It exports the constant `MATH_LESSON_NUMBERS`.
- The script modes are these: `--list` prints the lesson numbers of this card. The plan mode takes `--packages <folder>`, `--out <folder>` and the switch `--dry-run`. The print mode takes `--packages <folder>` and `--out <folder>` only. The order mode takes `--packages <folder>` and `--order <file>` only.
- The exit codes follow the Science script (`dashboard/scripts/print/make-science-lessons-pdf.ts:30`): 0 on success, 1 on a write failure or a failed order check, and 2 on a usage, file or output path error. A refused file number, a refused size and a refused repository path exit 2. A wrong, repeated or missing order entry exits 1.
- The print mode has no unit test in this card. It needs Chrome. Its proof is `PRINT_COMPILE` in each lesson task. The Red test covers the plan mode, the order mode and every refusal.
- With the flag, the script reads the `meta.indicator` of each package of `--packages` and compares it with the entry for its lesson number in the order file.
- The script prints `lesson: N indicator_order: ok` for a lesson and `indicator_order_result: pass` at the end. A wrong indicator prints `mismatch`, a repeated indicator prints `repeated`, and a missing entry prints `missing`. Each wrong case exits non-zero.
- The script also refuses a package whose file number differs from its `meta.lesson_number`, in order mode and in print mode. Finding F-V1 of the Science card records that gap (F18). This card closes that gap in the Red test.
- The script refuses an order file above the size limit and a package file above the size limit. The plan names the limits. The test pins the refusal cases.
- The check needs `--packages` and `--order` only. It takes no `--out`, writes nothing, and needs no Chrome and no PDF. The script prints the lesson number and the label, never an id.
- The `--out` folder sits outside every repository path. The script writes one PDF name per package, in lesson order.

## Functional Requirements

### (a) Each lesson is a package in the lesson 1 shape

- Lessons 2 to 14 of Math Advantage P3 Book 1. One package file for each lesson.
- Each package holds the 12 steps in the order of F2, with the kinds of F2. The step ids, the kinds and the step fields do not change.
- Each package holds the same bilingual fields as lesson 1. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]` (F5).
- The hint is 2 to 8 English words. It names the role of the Thai line. It is not a translation.
- Every graded item holds its answer reference (F3). A missing reference fails the package check.
- Each lesson holds three placeholder pictures. Each picture holds a slot id, a step, a bilingual caption and an English `forge_brief`. No picture holds a `file` key, and no lesson holds an audio key or a paid media key.
- The style defaults of lesson 1 apply (F6). A style row that warns needs a note by step number. The four fixed `not applicable` warns stay visible (F23).

### (b) Each lesson takes the next P3 indicator, and the tags come from the snapshot

- Lesson N takes the Nth P3 indicator in the strand order of the release `math-th-primary-20261205-r01`.
- The node tags of a lesson come only from the real snapshot in `~/Desktop/handoff/math-p3-b1/snapshot/`. A tag that is not in the snapshot fails the package check.
- Every step of a lesson holds at least 1 node id. The lesson holds the indicator id, and at least 1 step tags it.
- The topic list and the ordered indicator list live in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (c) The math content stays inside the row, and the English stays at the lesson 1 level

- The math content of a lesson stays inside the row of its indicator. The lesson makes no other math claim.
- The English is for P3 Thai learners of English. Each sentence holds one idea and 12 words or fewer (F7).
- An instruction is an imperative of 10 words or fewer. A choice is 6 words or fewer.
- The text uses the present simple, no passive and no idiom.
- **Fixed frame** means an instruction sentence that the lesson template fixes verbatim. Every lesson holds the fixed frames word for word. A fixed frame holds no lesson-specific word. The duplicate audit lists a fixed frame by step id, item number and count only. It holds no frame text in a log.
- A model answer that states a count names the set of objects in the materials and in the student text.
- A procedure that needs a named set of objects names that set in the materials and in the student text.

### (d) The print follows the v2 look that lesson 1 built

- The Math renderer already prints the v2 look (F22). This card changes no renderer file.
- The frozen files are `dashboard/lib/math/styles.ts`, `dashboard/lib/math/render.ts` and `dashboard/templates/partials/math/`. A guard in the plan proves that the files hold no diff.
- The student book holds no answer key, no answer text and no answer reference value.
- The student book prints one `[TH:` marker for every printable slot. The printable count equals the `slots` label less the answer-reference slots (F14).
- Each picture prints one labelled placeholder box that holds the slot id and the caption. The placeholder holds no image file.
- A look defect that comes from the renderer goes to `measure/tech-debt.md`, unless the defect is a wrong output. A wrong-output defect blocks. A Green fix round with a failing-first test runs in that phase. Every printed lesson is then reprinted.

### (e) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p3-b1/pdf/`. The file of lesson N is named `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page. The look check reads every page of the PDF, not only the changed pages.
- The archived look card for Math is `measure/archive/math_p3_b1_lesson1_20261205/`. Its rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`. The look check uses the blocking rules of that file. The placeholder rule is rule 9 of that file. It reads `not applicable`, never as a pass (F20).
- The look verdict belongs to the independent content review role of the phase. The lesson writer does not give the verdict on the lesson that the writer wrote.
- A wrong-output finding is fixed, the file is compiled again, and the changed pages are looked at again. One fix round runs per lesson.
- After a fix round, the content review role of the phase looks again at every page of each changed lesson. It writes the look check file again for that lesson. It records the label `changed_pages` in its result log. The fix role gives no look verdict.

### (f) The Thai text is not written here

- The Thai slots stay marked in every lesson.
- The Thai fill is Daniel's own later task, exactly as with lesson 1. This card does not write Thai text.
- The English lessons do not wait for the Thai card.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (g) Nothing is published

- No push happens while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).
- No tracked file of this track holds a real node id, a real title or a lesson text. This rule covers the track folder and the runs folder. The look check files and the review results sit in the runs folder, so the rule covers them too.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase.

## Non-functional requirements

- **No renderer change:** the frozen files hold no diff in any phase, unless a wrong-output finding blocks the card. The guard of the plan proves it.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file.** A control file proves that the grep works.
- **No release data in the public repository.** `RELEASE_LEAK_CHECK` proves it.
- **Read-only on the other repositories.** The release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.
- **Logs hold no lesson text.** A role scans its own log against its package for shared runs of 6 or more words before its commit.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Math assets and the guide character.
- The teacher book, and the teacher book Math path.
- The rest of Math P3 Book 1 after lesson 14, Book 2 (P4), and every other subject.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Math lesson shape, the Math package schema, or the Math checker rows.
- A change to the Science shape, the Science renderer, the Primary shape and the Primary templates.
- A cover, a book wrapper, and a digital twin for Math.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

### One set for each lesson, for lessons 2 to 14

- [ ] The package file of lesson N is in `~/Desktop/handoff/math-p3-b1/package/`, and no tracked file holds it.
- [ ] The package holds the 12 steps in the order of F2, with the kinds of F2.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL. Its labels hold the step count of the shape, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0.
- [ ] Every `th` of the package holds a slot marker, and the count of Thai characters in the package is 0.
- [ ] Every graded item of the package holds its answer reference (F3).
- [ ] Every node id of the package is in the snapshot, and the indicator of the lesson is the Nth P3 indicator in strand order.
- [ ] The package holds three placeholder pictures, each with a `forge_brief` and no `file` key.
- [ ] `INDICATOR_ORDER` prints `ok` for the lesson, and the file number of the package agrees with its lesson number.
- [ ] The language audit passes before the first compile. The duplicate audit holds no repeat that needs a rewrite.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/math-p3-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The student book prints one `[TH:` marker per printable slot, and the count equals the `slots` label less the answer-reference slots (F14).
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The look check file of lesson N reads the placeholder rule as `not applicable`, never as a pass.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.
- [ ] The content review of the phase holds no open finding from the blocking set of F15.

### The set for the card

- [ ] The Red test file of the batch harness exists, fails at the Red base, and passes at the Green head.
- [ ] The batch script refuses a package whose file number differs from its lesson number, in order mode and in print mode.
- [ ] The frozen renderer files hold no diff against the phase base in any phase.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` pass at the end of every phase. The lint problem list equals the base list that the Phase 1 base task records.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, and the node id check of the plan holds no hit in the track folder.
- [ ] The order pre-flight reports the count of available P3 indicators before any lesson task.
- [ ] The review pass gives no wrong-output finding.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no push happened.
- [ ] The archive line of the last phase names the owner `deferred:public Task R2hqbW5pYmI1YUxKRU52Sw`.

## Open questions for the PM (each has a default)

1. **The lesson count of the card.** Default: 13 lessons, 2 to 14. The capacity plan gives 9 weeks for the lane (F1). The pre-flight stops the lessons at the last available indicator, if the release holds fewer.
2. **The indicator order.** Default: the strand order of the release `math-th-primary-20261205-r01`. Lesson N takes the Nth P3 indicator.
3. **The topic list.** Default: one internal file, `~/Desktop/handoff/math-p3-b1/topics/lessons-2-14.tsv`, with one line per lesson. The PM can name another place for it. It never enters a tracked file.
4. **The package file names.** Default: `m02.json` to `m14.json`, in the `package/` folder of lesson 1. The pattern extends the name of lesson 1 (F8).
5. **The PDF file names.** Default: `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero, in `~/Desktop/handoff/math-p3-b1/pdf/`.
6. **The look check files.** Default: one file per lesson, `measure/runs/math_p3_book1_lessons_2_14_20261207/look-check-lesson-N.md`. The pattern follows the Science card.
7. **The Thai card.** Default: one later card for the Thai draft of all 13 lessons, in the hand-off pattern of lesson 1. This card does not write it.
8. **The batch harness.** Default: one Red test file and one batch print script. The harness holds no real data.
9. **The push.** Default: no push. The orchestrator runs the leak check after the closeout and waits for the publication answer.
