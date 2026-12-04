# Track: Science Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Author: minimax-cn-coding-plan/MiniMax-M3.1-Flash, track setup, 2026-12-05. Source: PM card of 2026-12-05 04:05.

## Overview

Lesson 1 of Science Advantage P3 Book 1 exists. It fixed the lesson shape, the package shape, the checker, the print path and the look check method. The track `science_p3_book1_lesson1_20261204` closed on 2026-12-05.

This card writes the next 13 lessons of the same book. Each lesson is one package in the lesson 1 shape. Each lesson takes the next P3 indicator in the strand order of the Mastery release. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

The English text is written here. The Thai is not. Every Thai field keeps a slot marker, exactly as in lesson 1, and the Thai draft for Daniel is a separate later card. The English lessons do not wait for it.

The real packages, the topic list, the slot lists and the PDFs stay outside the public repository. Nothing is published while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).

The capacity plan gives Science P3 and P4 Book 1 from December to January, over 9 weeks, at 3.9 hours of Daniel's review each week (F24). Thirteen lessons at about 4 lessons a week fill that window.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there.

| Id | Fact | Source |
|---|---|---|
| F1 | The Science lesson shape has 12 step ids in a fixed order: `before-you-explore`, `key-vocabulary`, `read-the-article`, `collect-vocabulary`, `investigate`, `record-data`, `comprehension-check`, `explain`, `vocabulary-practice`, `apply`, `language-questions`, `lesson-reflection`. | `dashboard/lib/workbook-schema.ts:154-158` |
| F2 | The kind of each step id is fixed. Eight steps are `english` and four are `inquiry`: `investigate`, `record-data`, `explain`, `apply`. | `dashboard/lib/workbook-schema.ts:167-180` |
| F3 | The lesson schema is strict. `lesson_shape` is the literal `science-12`, the grade is 3, the steps are a tuple of exactly 12 step schemas in order, and every step holds at least 1 node id. | `dashboard/lib/workbook-schema.ts:239`, `:403-408` |
| F4 | A bilingual field is a strict object with `th` first and `en` second. The `th` is a slot marker `[TH: <hint>]` or Thai text. The `en` holds one non-space character and no Thai character. | `dashboard/lib/workbook-schema.ts:148-151`, `:192-207` |
| F5 | The answer reference rule: step 7 holds `answer_option_id`, which names one option of its question; step 9 holds `definition_order`, a permutation of the match ids, and `answer_word`, an entry of `word_bank`; step 11 holds `model_answer`; steps 5, 6, 8 and 10 hold `answer`, which is a model or the flag `open`. | `dashboard/lib/workbook-schema.ts:281`, `:290`, `:307-315`, `:333`, `:345-376`, `:383`, `:391` |
| F6 | The package schema and the loader: `SciencePackageSchema` is strict, `readPackageFile` caps the file at 1 MiB, and `loadSciencePackage` reads the package. | `dashboard/lib/science/package.ts:38`, `:84`, `:113` |
| F7 | The checker has 25 rows in a fixed order. Fifteen rows can fail and ten style rows only warn. Every row reads the raw JSON, so a strict schema cannot hide a skipped row. | `dashboard/lib/science/checks.ts:7-14`, `:787-790` |
| F8 | The CLI takes one package file and the flags `--snapshot`, `--release`, `--slots` and `--json`. It exits 0 when no row fails, 1 when a row fails, and 2 for a usage error. | `dashboard/scripts/check-science-package.ts:10-11`, `:44-59` |
| F9 | The renderer reads its partials from `dashboard/templates/partials/science/`. The folder holds 16 partials: 12 step partials, `bilingual`, `picture`, `answer-key` and `shell`. | `dashboard/lib/science/render.ts:113-114`, `:126-129`; the folder listing of `dashboard/templates/partials/science/` |
| F10 | The answer key prints by position. Every printed number is the position of its item and every letter is the position of its option. The key is the last section of the lesson. | `dashboard/lib/science/answer-key.ts:26-31`, `:54-58`, `:103`; `dashboard/lib/science/render.ts:119-120`, `:132-134` |
| F11 | The document title is `Science Advantage Workbook - Lesson <number>: <title>`. The renderer replaces the title of the wrapped HTML, so the PDF `Title` reads the same. | `dashboard/lib/science/render.ts:142-143`, `:162-163` |
| F12 | The print path: `make-science-lesson-pdf.ts` needs `--out`, supports `--dry-run`, and refuses a path inside the repository. `make-pdfx.ts` converts the Chrome PDF to PDF/X-1a and checks it. | `dashboard/scripts/print/make-science-lesson-pdf.ts:11-16`, `:60`; `dashboard/lib/science/output-path.ts:59-70`; `dashboard/scripts/print/make-pdfx.ts:10-11`, `:31` |
| F13 | The look check method: `pdftoppm` at 110 dpi writes the page images outside the repository, one vision pass covers every page, and the result file holds one row per page with the label `pages_listed`. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:1048-1052` |
| F14 | The blocking set of the look check: a missing or misplaced step, a wrong step number, clipped or overlapping text, a placeholder box without its label, a slot marker that is missing or after the English, the answer key not last, a blank page, a write-in area with no height. Every other finding goes to `measure/tech-debt.md`. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:1053` |
| F15 | The blocking set of the content review: an answer reference that is wrong, a statement that is false or outside the row, a step that pupils cannot do, an unsafe activity, Thai in the file, a tag that does not fit its step. Every other finding goes to `measure/tech-debt.md`. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:716` |
| F16 | The publication rule, Option A: the real lesson packages, the real snapshot and the PDFs stay outside the public repository. The repository holds only code, schema, checker and synthetic fixtures. | `measure/archive/science_p3_book1_lesson1_20261204/spec.md:20-30` |
| F17 | The Thai slot rule: the `th` field comes first, every `th` holds a `[TH: hint]` marker, and the slot list is written only after a passing package check. | `dashboard/lib/workbook-schema.ts:151`, `:205`; `measure/archive/science_p3_book1_lesson1_20261204/spec.md:133`; `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:1059` |
| F18 | The style defaults of lesson 1: 8 key words, 4 paragraphs of 35 to 60 words, 4 questions with 3 options, 8 match items, 4 fill items, 3 language questions, 3 reflection prompts, 3 pictures, and an identity `definition_order`. The ten style rows only warn. | `measure/archive/science_p3_book1_lesson1_20261204/spec.md:141`; `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:510-523` |
| F19 | The reading level of lesson 1: the English is for P3 Thai learners of English. Each sentence holds one idea and 12 words or fewer. The text uses the present simple, no passive and no idiom. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:711` |
| F20 | The release holds 25 P3 indicators. Lesson 1 took the first one in strand order. The snapshot holds the id, the kind and a generic English title of every node, and no Thai text. | `~/Desktop/handoff/science-p3-b1/snapshot/sci-th-primary-20261203-r01.snapshot.json` (the `nodes` list); `measure/archive/science_p3_book1_lesson1_20261204/spec.md:48` |
| F21 | The base lint list holds 6 problems, 2 errors and 4 warnings, in 4 files. It is the base of the lint gate. | `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md:57-69` |
| F22 | The last full-suite pass ran 244 test files and 4439 tests in one run with exit 0. The counts are evidence, not gate values. | `measure/runs/science_p3_book1_lesson1_20261204/final-acceptance-aa77b34f-r2.json` (the `PROJECT_TESTS` evidence item) |
| F23 | The Playwright capture fault of the full suite is an environment fault of the Storytime track. It is not a fault of this track. | `measure/lessons-learned.md:37`; `measure/tech-debt.md:50` |
| F24 | The capacity plan gives Science P3 and P4 Book 1, Dec to Jan, 9 weeks, 28 lessons, and 3.9 hours of Daniel's review each week. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:28` |
| F25 | Lesson 1 keeps the Thai draft as a hand-off to Daniel, in one Google Task, and the card goes on without waiting. Applying the Thai to the slots is a later card. | `measure/archive/science_p3_book1_lesson1_20261204/spec.md:159-165`; `measure/archive/science_p3_book1_lesson1_20261204/plan.md:100-102` |

## The publication rule

Option A is in force, as in lesson 1 (F16). The rule of this card adds one item to the list of files that stay out of the repository: the topic list.

- **Public and tracked:** code, schema, checker, the batch print and look tooling, the tests, and synthetic fixtures with made-up node ids in the same id grammar. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 2 to 14, the topic list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/science-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`).
- **Why outside the repository:** no stray `git add` can stage the folder. Every worktree sees the same copy. `git clean` cannot delete it.
- **The logs** of this track hold labels, counts, hashes, lesson numbers and file paths. They hold no lesson text and no node id.
- **No push.** No role of this track pushes. The push waits for the publication answer of Task R2hqbW5pYmI1YUxKRU52Sw.

## The lesson list and the internal topic list

The 13 lessons of this card are lessons 2 to 14 of Science Advantage P3 Book 1.

- Lesson N takes the Nth P3 indicator in the strand order of the snapshot (F20). Lesson 1 took the first, so lesson 2 takes the second and lesson 14 takes the fourteenth. The order comes from the snapshot alone.
- The topic list holds one line for each lesson: the lesson number, the indicator id, the row id, the English topic, and the key English words. It lives in `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`. It never enters a tracked file.
- The node tags of a lesson come only from the real snapshot. A tag that is not in the snapshot fails the package check (F7).
- The science content of a lesson stays inside the row of its indicator. The row of the indicator names the core content of the lesson.

## Functional Requirements

### (a) Each lesson is a package in the lesson 1 shape

- Lessons 2 to 14 of Science Advantage P3 Book 1. One package file for each lesson.
- Each package holds 12 steps in the order of F1, with the kinds of F2. The step ids, the kinds and the step fields do not change.
- Each package holds the same bilingual fields as lesson 1. The `th` field comes first in every bilingual field, and every `th` holds a slot marker of the form `[TH: <hint>]` (F4, F17).
- The hint is 2 to 8 English words. It names the role of the Thai line, for example an instruction to pupils, the support line of a paragraph, or a model answer. It is not a translation.
- Every graded item holds its answer reference (F5). Steps 5 and 6 carry the flag `open`. Steps 8 and 10 carry a model answer. Steps 7, 9 and 11 carry their own references.
- Each lesson holds three placeholder pictures. Each picture holds a slot id, a step, a bilingual caption, and an English `forge_brief` of one to three sentences. No picture holds a `file` key, and no lesson holds an audio key or a paid media key (F7).
- The style defaults of lesson 1 apply (F18). A style row that warns needs a note by step number.

### (b) Each lesson takes the next P3 indicator, and the tags come from the snapshot

- Lesson N takes the Nth P3 indicator in the strand order of the snapshot (F20).
- The node tags of a lesson come only from the real snapshot at `~/Desktop/handoff/science-p3-b1/snapshot/sci-th-primary-20261203-r01.snapshot.json`. A tag that is not in the snapshot fails the package check.
- Every step of a lesson holds at least 1 node id. The lesson holds the indicator id, and at least 1 step tags it.
- The topic list lives in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (c) The science content stays inside the row, and the English stays at the lesson 1 level

- The science content of a lesson stays inside the row of its indicator. The lesson makes no other science claim.
- The English is for P3 Thai learners of English. Each sentence holds one idea and 12 words or fewer (F19).
- An instruction is an imperative of 10 words or fewer. A question stem is 12 words or fewer. A choice is 6 words or fewer.
- The words come from the Starters list, the glossed science words of the lesson, and the names of the objects the lesson uses.

### (d) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p3-b1/pdf/`. The file of lesson N is named `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page, with the checklist and the blocking set of F13 and F14.
- A wrong-output finding is fixed, the file is compiled again, and the changed pages are looked at again.

### (e) The Thai text is not written here

- The Thai slots stay marked in every lesson (F17).
- The Thai draft for Daniel is a separate later card, exactly as with lesson 1 (F25). This card does not write Thai text.
- The English lessons do not wait for the Thai card.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (f) Nothing is published

- No push happens while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).
- No tracked file of this track holds a real node id, a real title or a lesson text.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Science assets.
- P4 Book 1, and every other subject.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Science lesson shape, the package schema, the checker rows, the renderer, the print path, or the look check method.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, and the Primary package schema.
- A cover, a book wrapper, a teacher book, and a digital twin for Science.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

### One set for each lesson, for lessons 2 to 14

- [ ] The package file of lesson N is in `~/Desktop/handoff/science-p3-b1/package/sNN.json`, and no tracked file holds it.
- [ ] The package holds 12 steps in the order of F1, with the kinds of F2.
- [ ] `PACKAGE_CHECK` exits 0 with 0 FAIL, and its labels hold `steps: 12`, `unknown_ids: 0`, `thai_chars: 0` and a `slots` count above 0.
- [ ] Every `th` of the package holds a slot marker, and the count of Thai characters in the package is 0.
- [ ] Every graded item of the package holds its answer reference. Steps 5 and 6 carry `open`. Steps 8 and 10 carry a model answer.
- [ ] Every node id of the package is in the snapshot, and the indicator of the lesson is the Nth P3 indicator in strand order.
- [ ] The package holds three placeholder pictures, each with a `forge_brief` and no `file` key.
- [ ] The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p3-b1/pdf/`, and `make-pdfx.ts --check` exits 0 on it.
- [ ] The look check file of lesson N lists every page of its PDF, its `pages_listed` label equals the page count, and it holds no open blocking finding.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.

### The set for the card

- [ ] The Red test file of the shared harness exists, fails at the Red base, and passes at the Green head.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` (equal to the base list of F21) pass at the end of every phase.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, and the node id check of the plan holds no hit in the track folder.
- [ ] The review pass gives no wrong-output finding.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no push happened.

## Open questions for the PM (each has a default)

1. **The lesson count of the card.** Default: 13 lessons, 2 to 14. The capacity plan gives about 4 lessons a week over 9 weeks (F24).
2. **The indicator order.** Default: the strand order of the snapshot. Lesson N takes the Nth P3 indicator (F20).
3. **The topic list.** Default: one internal file, `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`, with one line per lesson. The PM can name another place for it. It never enters a tracked file.
4. **The package file names.** Default: `s02.json` to `s14.json`, in the `package/` folder of lesson 1.
5. **The PDF file names.** Default: `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, in `~/Desktop/handoff/science-p3-b1/pdf/`.
6. **The look check files.** Default: one file per lesson, `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md`.
7. **The Thai card.** Default: one later card for the Thai draft of all 13 lessons, in the hand-off pattern of lesson 1 (F25). This card does not write it.
8. **The shared harness.** Default: one Red test file, one batch print script, one look input script. The PM can name another shape. The harness holds no real data.
9. **The review pass.** Default: one pass at the end of the card, on the harness and on a sample of the lessons, plus one content review on a Claude route.
10. **The push.** Default: no push. The orchestrator runs the leak check after the closeout and waits for the publication answer.
