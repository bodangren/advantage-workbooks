# Track: Science Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Author model: minimax-cn-coding-plan/MiniMax-M3.1-Flash. Track setup 2026-12-05. Refreshed 2026-12-07 by the strategy role, after the PM took the card off the shelf at 09:35 ICT.

Source: PM card of 2026-12-05 04:05. Refresh source: PM order of 2026-12-07 09:35 ICT.

## Overview

Lesson 1 of Science Advantage P3 Book 1 exists. It fixed the lesson shape, the package shape, the checker, the print path and the look check method. The track `science_p3_book1_lesson1_20261204` closed on 2026-12-05.

This card writes the next 13 lessons of the same book. Each lesson is one package in the lesson 1 shape. Each lesson takes the next P3 indicator in the strand order of the Mastery release. Each lesson passes the package check, compiles to its own PDF/X-1a, and gets one look check over every page.

The card was shelved on 2026-12-05, because Daniel's look review of the lesson 1 PDF found the pages weak: small black type, grey "Picture pic-1" placeholders, no colour, and the answer key inside the student book. The look cards that answered that review are archived now. The PM decided on 2026-12-06 07:00 ICT that the new full-colour look with the v2 type fixes goes ahead. The PM took this card off the shelf on 2026-12-07 09:35 ICT.

So the card reopens with a new-look phase before any lesson task. The Science renderer still prints the old look. A lesson printed today would be wrong. The new-look phase fixes the renderer, the CSS, the partials and the student document first. The deferred indicator order work returns with the same phase.

The English text is written here. The Thai is not. Every Thai field keeps a slot marker, exactly as in lesson 1, and the Thai fill is Daniel's own later task. The English lessons do not wait for it.

The real packages, the topic list, the slot lists and the PDFs stay outside the public repository. Nothing is published while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).

The capacity plan gives Science P3 and P4 Book 1 from December to January, over 9 weeks, at 3.9 hours of Daniel's review each week (F24). Thirteen lessons at about 4 lessons a week fit that window, with room.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in another repository. Nothing in this track writes there. Every fact was probed on 2026-12-07 at HEAD `00903db3`.

| Id | Fact | Source |
|---|---|---|
| F1 | The Science lesson shape has 12 step ids in a fixed order: `before-you-explore`, `key-vocabulary`, `read-the-article`, `collect-vocabulary`, `investigate`, `record-data`, `comprehension-check`, `explain`, `vocabulary-practice`, `apply`, `language-questions`, `lesson-reflection`. | `dashboard/lib/workbook-schema.ts:154-158` |
| F2 | The kind of each step id is fixed. Eight steps are `english` and four are `inquiry`: `investigate`, `record-data`, `explain`, `apply`. | `dashboard/lib/workbook-schema.ts:167-180` |
| F3 | The lesson schema is strict. `lesson_shape` is the literal `science-12`, the steps are a tuple of exactly 12 step schemas in order, and every step holds at least 1 node id. The grade is `z.number().int().min(1).max(6)`, so it is 1 to 6 and not a fixed 3. No checker row pins the grade. | `dashboard/lib/workbook-schema.ts:239`, `:403-408`, `:407` |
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
| F22 | The last full-suite pass ran the whole suite in one run with exit 0. The run holds the counts, and they are evidence, not gate values. | `measure/runs/science_p3_book1_lesson1_20261204/final-acceptance-aa77b34f-r2.json` (the `PROJECT_TESTS` evidence item) |
| F23 | The Playwright capture fault of the full suite is an environment fault of the Storytime track. It is not a fault of this track. | `measure/lessons-learned.md:37`; `measure/tech-debt.md:50` |
| F24 | The capacity plan gives Science P3 and P4 Book 1, Dec to Jan, 9 weeks, 28 lessons, and 3.9 hours of Daniel's review each week. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:28` |
| F25 | Lesson 1 keeps the Thai draft as a hand-off to Daniel, in one Google Task, and the card goes on without waiting. Applying the Thai to the slots is a later card. | `measure/archive/science_p3_book1_lesson1_20261204/spec.md:159-165`; `measure/archive/science_p3_book1_lesson1_20261204/plan.md:100-102` |
| F26 | The Science CSS prints the old look today. The body rule `.science-lesson` is `10.5pt`, the rule `.bl-en` is `10.5pt`, the rule `.science-step h2` is `12pt`, the write space `[data-write-row] .write-space` has `min-height: 10mm`, the rule `.drawing-space` has `min-height: 45mm`, and the rule `.picture-placeholder` has the grey background `#f3f4f6`. | `dashboard/lib/science/styles.ts:17`, `:55`, `:69`, `:188`, `:220`, `:234` |
| F27 | The student book holds the answer key today. The shell partial holds the marker `<!--science:key-->` on line 20, the renderer holds `KEY_MARKER` on line 21, calls `scienceAnswerKey` on line 132 and replaces the marker on line 134. | `dashboard/templates/partials/science/shell.html:20`; `dashboard/lib/science/render.ts:21`, `:132`, `:134` |
| F28 | The key builder and the key partial sit in the repository, and the teacher book has no Science path. The folder `dashboard/lib/teacher-manual/` holds no Science file. | `dashboard/lib/science/answer-key.ts`; `dashboard/templates/partials/science/answer-key.html`; the listing of `dashboard/lib/teacher-manual/` |
| F29 | The Science picture shape holds no `file` key. The fields are `slot_id`, `step`, `caption` and `forge_brief`. A lesson package therefore cannot point at a picture file. | `dashboard/lib/workbook-schema.ts:219-224` |
| F30 | The look cards are archived and hold the rules of the new look. The 12 conventions sit in `look-conventions.md`, the 11 blocking rules and the 5 note rules sit in `look-check-rules.md`, and the v2 type sizes sit in `look-type.md` of the v2 folder. | `measure/archive/science_p3_look_20261205/look-conventions.md`; `measure/archive/science_p3_look_20261205/look-check-rules.md`; `measure/archive/science_p3_look_v2_20261205/look-type.md` |
| F31 | The v2 type sizes are the target of the new look. The body is `14pt` or more, the step title is `18pt`, and the step subtitle is `15pt`. | `measure/archive/science_p3_look_v2_20261205/look-type.md:22-29` |
| F32 | The look check gained 3 rules over the lesson 1 set. Rule 9 blocks a placeholder picture in the render, rule 10 blocks a picture that the page names but the disk holds not, and rule 11 blocks body text under 14 pt. | `measure/archive/science_p3_look_20261205/look-check-rules.md:44-46` |
| F33 | Two Paged.js findings constrain the new look. A page break needs the attribute `data-break-before="page"` when the CSS sits in a style element inside the body, and a running element is copied into the margin box of the first page only. | `measure/archive/science_p3_look_20261205/look-check-rules.md:73-74` |
| F34 | The Math card already built a new-look render. It holds `dashboard/lib/math/render.ts`, `dashboard/lib/math/styles.ts`, `dashboard/lib/math/output-path.ts`, 15 partials under `dashboard/templates/partials/math/` and `dashboard/scripts/print/make-math-lesson-pdf.ts`. Its body is `14pt`, its step title `18pt`, its step subtitle `15pt`, and its write space `12mm`. | `dashboard/lib/math/styles.ts:19`, `:43`, `:78`, `:202`; the listing of `dashboard/templates/partials/math/` |
| F35 | The Math look check recorded rule 9 as `not applicable`, never as a pass, because a labeled placeholder is the specified output and paid generation is out of scope. Its 4 style warns stay visible. | `measure/runs/math_p3_b1_lesson1_20261205/look-check.md:54`; `measure/tech-debt.md` (the Math addendum, items M1 and M6) |
| F36 | The Math print label for the slot markers counts the slots minus the answer-reference slots, because the student book prints no answer text. | `measure/tech-debt.md` (the Math addendum, item M6) |
| F37 | The Math checker read a field path the Math shape did not use, so a correct lesson drew a false warning. The Science checker rows read the real Science field paths: `read-the-article.paragraphs[].text.en` where the shape holds `text: BilingualSchema`, `key-vocabulary.words`, `comprehension-check.questions[].options`, `vocabulary-practice.match`, `vocabulary-practice.fill`, `vocabulary-practice.definition_order`, `language-questions.questions`, `lesson-reflection.prompts` and `lesson.pictures`. A Science checker row must still be probed against a real Science package field. | `measure/runs/math_p3_b1_lesson1_20261205/review-c-72a5692c.json` (finding F1); `dashboard/lib/science/checks.ts:637-758`; `dashboard/lib/workbook-schema.ts:251-402` |
| F38 | The frozen Red files of the closed Science card are three files. Their blobs at HEAD are `c81a0cee1419185c990b08beea21b189f4b7f072` for `science-render.test.ts`, `87449e6b4529b32a0403c3c0c33ca33656c03545` for `science-render-cli.test.ts` and `9db0d6286df8a1ae1e6e38cffd855bf6961d9312` for `fixtures/science-fixtures.ts`. | `git hash-object` on 2026-12-07; `measure/archive/science_p3_book1_lesson1_20261204/plan.md:93` |
| F39 | Ten rows of `science-render.test.ts` pin the old look. They are the RN3 key numbers row, the 2 RN5 key structure rows, the 2 RN6 key value rows, the RN7 key letter row, the 3 RN8 changed reference rows and the RN14 key text row. | `dashboard/__tests__/science-render.test.ts:179`, `:223`, `:236`, `:249`, `:273`, `:291`, `:333`, `:349`, `:361`, `:541` |
| F40 | The row `PR1` of `section-order-print-rules.test.ts` counts the Primary groups only. It holds 28 files, 13 primary, 13 secondary and 2 shared. The science and the math groups sit outside that count. The row `PR2` scans every partial, the science group included. | `dashboard/__tests__/section-order-print-rules.test.ts:60-79` |
| F41 | The batch print script holds no `--order` flag today. Its flags are `--list`, `--packages`, `--out` and `--dry-run`. | `dashboard/scripts/print/make-science-lessons-pdf.ts:18-23`, `:72-93` |
| F42 | The harness commits of this card landed. The Red test commit is `e4de66d2c9745a5125ccbef2649d0cb5a45254d3` and the Green commit is `3af9695b9fc3795fcc7c6162062295f28af709c1`. | `git log -1 --format=%s` on both commits |
| F43 | The Science answer-reference fields hold bilingual text in 4 steps and in step 11. Steps 5, 6, 8 and 10 hold `answer`, which is a model with a bilingual text or the open flag. Step 11 holds `model_answer` per question. Step 7 holds `answer_option_id` and step 9 holds `answer_word`, both plain strings. | `dashboard/lib/workbook-schema.ts:281`, `:290`, `:333`, `:383`, `:392` |
| F44 | The checker counts every bilingual field in the `slots` label, so the label holds the answer-reference fields too. | `dashboard/lib/science/checks.ts:775-786`, `:849` |
| F45 | The Science step kind holds only `english` or `inquiry`. The 12 steps hold 8 of `english` and 4 of `inquiry`. There is no band field and no `observe`, `predict`, `test` or `record` value in the shape. | `dashboard/lib/workbook-schema.ts:245`, `:252`, `:261`, `:270`, `:277`, `:286`, `:299`, `:329`, `:338`, `:381`, `:388`, `:398` |
| F46 | Nine rows of the frozen test file pin the answer key inside the student document. They are the second row of RN3, both rows of RN5, both rows of RN6, RN7 and the three rows of RN8. The other rows of the file survive the new look: RN10 wants a labelled placeholder, RN16 wants a write row of 9 mm or more, and RN17 calls the key builder directly. | `dashboard/__tests__/science-render.test.ts:179`, `:223`, `:236`, `:249`, `:273`, `:291`, `:333`, `:349`, `:361`; `:419`, `:612`, `:627` |
| F47 | The answer-reference bilingual fields sit at five paths: the `answer.text` of steps 5, 6, 8 and 10 when the kind is `model`, and the `model_answer` of every question of step 11. The other answer references are plain strings. | `dashboard/lib/workbook-schema.ts:212-216`, `:281`, `:290`, `:333`, `:383`, `:392` |
| F48 | The batch print script holds no `--order` flag today. Its flags are `--list`, `--packages`, `--out` and `--dry-run`. | `dashboard/scripts/print/make-science-lessons-pdf.ts:18-23`, `:72-93` |
| F49 | The lesson 1 package and PDF of the internal folder keep their names after the reprint. The package is `~/Desktop/handoff/science-p3-b1/package/s01.json` and the PDF is `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`. | `measure/archive/science_p3_book1_lesson1_20261204/plan.md:22`, `:41` |

## The publication rule

Option A is in force, as in lesson 1 (F16). The rule of this card adds one item to the list of files that stay out of the repository: the topic list.

- **Public and tracked:** code, schema, checker, the batch print and look tooling, the tests, and synthetic fixtures with made-up node ids in the same id grammar. No tracked file of this track holds a real node id or a lesson text.
- **Internal and never tracked:** the real lesson packages of lessons 2 to 14, the topic list, the ordered indicator list, the slot lists, the real snapshot, and the PDF files. They live in `~/Desktop/handoff/science-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`).
- **Why outside the repository:** no stray `git add` can stage the folder. Every worktree sees the same copy. `git clean` cannot delete it.
- **The logs** of this track hold labels, counts, hashes, lesson numbers and file paths. They hold no lesson text and no node id.
- **No push.** No role of this track pushes. The push waits for the publication answer of Task R2hqbW5pYmI1YUxKRU52Sw.

## The new look

The new look is the look of the archived look cards. The Science print follows the 12 conventions of `look-conventions.md` and the 11 blocking rules of `look-check-rules.md` (F30, F32).

### The type and the colour

- The body rules `.science-lesson` and `.bl-en` hold `14pt` or more. The rule `.science-step h2` holds `18pt`. The step subtitle rule holds `15pt` (F31).
- Every step of the lesson prints a colour band. The 12 steps hold 12 different band colours, and no band colour is a grey.
- The CSS holds no `rgba(`, no `hsla(`, no `opacity`, no `box-shadow`, no `text-shadow`, no `gradient`, no `filter`, no `backdrop-filter`, no `mix-blend-mode`, no `@import` and no `url(`. PDF/X-1a rejects the first four, and the print rule `PR2` scans every partial.
- The write space `[data-write-row] .write-space` holds `min-height: 18mm` or more. The rule `.drawing-space` holds `min-height: 70mm` or more.
- The fonts stay in the list that the row `RN16` of the closed Science card allows. The list is `Merriweather`, `Open Sans`, `Sarabun`, `Fredoka`, `Mitr`, `Quicksand`, `serif`, `sans-serif` and `monospace`.

### The picture box

- The picture box is a labelled placeholder. It holds the slot id and the caption of its picture. It is never a grey box with no label.
- The placeholder holds no `img` element, no `src` and no `url(`. The Science picture shape holds no `file` key (F29), so the lesson cannot name a picture file. The real pictures are Forge work, and paid generation is out of scope.

### The answer key

- The student book holds no answer key. It holds no `data-answer-key` element and no `Answer Key` heading, and it holds no key page.
- The key moves to the teacher book. The teacher book is out of scope, and it has no Science path today (F28).
- The key builder and the key partial stay in the repository, unused by the student render. The archived answer-key card says the same, and the teacher book needs them later.

### The conventions that the Science shape cannot carry

Each convention below is recorded as `not applicable` in the look check, never as a pass. The reason sits beside it.

| # | The convention | The Science decision |
|---|---|---|
| 1 | A big opening picture with one question | Not applicable. The shape holds no opening picture field, so the opening partial has nothing to print. Step 1 carries its own pictures and its two prompt lines, so the one-question test cannot hold either. |
| 2 | A guide character from the Advantage cast | Not applicable. The shape holds no guide field, and the cast art is Forge work. |
| 3 | Few words per page, body type at least 14 pt | In scope. The body holds 14 pt or more, and rule 11 blocks a smaller body. |
| 4 | Real pictures, never a placeholder | Not applicable. The shape holds no `file` key. Rule 9 reads `not applicable`, and rule 4 passes, because the placeholder is labelled and carries its caption. |
| 5 | Colour-coded step bands with icons | Partial. The band colour is in scope. The icons are Forge work, so they are not applicable. The `data-band` values of observe, predict, test and record are not applicable, because the Science step kind holds only `english` or `inquiry` (F45). The band colour comes from the step id, and the 12 steps hold 12 different colours. |
| 6 | Big write-in boxes | In scope. The write space holds 18 mm or more. |
| 7 | Drawing boxes | In scope. The drawing space holds 70 mm or more. |
| 8 | Label-the-picture and tick tables | Not applicable. The shape holds no tick table and no label line field. |
| 9 | Numbered picture steps for the investigation | Partial. The procedure numbers print 1 to n by position. The shape gives the pictures of step 5 at the end of the step, not one per item. |
| 10 | A small vocabulary box with pictures | Not applicable. The shape gives three pictures for the whole lesson, and no picture field per word. |
| 11 | A smiley self-check at the end | Not applicable. The shape holds no face or self-check field. |
| 12 | The answer key goes to the teacher book | In scope. The student book holds no key. |

### The lesson 1 reprint

- Lesson 1 of the book holds an old-look PDF in the internal folder. It is reprinted in the new look, and it gets one look check with the 11 blocking rules.
- The reprint is the proof that the new look prints a correct book. It runs before the first lesson of this card.
- Daniel fills the Thai himself, in his own later task. This card prints the English package with the Thai slots marked.

## The lesson list and the internal topic list

The 13 lessons of this card are lessons 2 to 14 of Science Advantage P3 Book 1.

- Lesson N takes the Nth P3 indicator in the strand order of the snapshot (F20). Lesson 1 took the first, so lesson 2 takes the second and lesson 14 takes the fourteenth. The order comes from the snapshot alone.
- The topic list holds one line for each lesson: the lesson number, the indicator id, the row id, the English topic, and the key English words. It lives in `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`. It never enters a tracked file.
- The ordered P3 indicator list is a second internal file. It lives at `~/Desktop/handoff/science-p3-b1/topics/p3-indicator-order.txt`, one id per line, in ASCII. A Claude pre-flight writes it before the first lesson task.
- The node tags of a lesson come only from the real snapshot. A tag that is not in the snapshot fails the package check (F7).
- The science content of a lesson stays inside the row of its indicator. The row of the indicator names the core content of the lesson.

## The indicator order check

- The batch print script gains the flag `--order <file>`. With the flag, the script reads the `meta.indicator` of each package of `--packages` and compares it with the entry for its lesson number in the order file.
- The script prints `indicator_order: ok` for a lesson and `indicator_order_result: pass` at the end. A wrong indicator prints `indicator_order: mismatch`, a repeated indicator prints `indicator_order: repeated`, and a missing entry prints `indicator_order: missing`. Each wrong case exits non-zero.
- The check needs `--packages` and `--order` only. It takes no `--out`, writes nothing, and needs no Chrome and no PDF. The script prints the lesson number and the label, never an id.
- The pre-flight confirms the lesson count before lesson 2. When the release holds fewer than 13 P3 indicators after the indicator of lesson 1, the lesson tasks stop at the last available indicator, and the card records the shortfall in its closeout note. The count never comes from a tracked file.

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
- The topic list and the ordered indicator list live in the internal folder. The tracked repository holds no real node id and no lesson text of this card.

### (c) The science content stays inside the row, and the English stays at the lesson 1 level

- The science content of a lesson stays inside the row of its indicator. The lesson makes no other science claim.
- The English is for P3 Thai learners of English. Each sentence holds one idea and 12 words or fewer (F19).
- An instruction is an imperative of 10 words or fewer. A question stem is 12 words or fewer. A choice is 6 words or fewer.
- The words come from the Starters list, the glossed science words of the lesson, and the names of the objects the lesson uses.

### (d) The print follows the new look

- The Science CSS and the Science partials hold the type, the colour, the picture box and the key placement of the section "The new look".
- The student book holds no answer key, no answer text and no answer reference value.
- The student book holds one Thai slot marker for every bilingual field, less every answer-reference field (F43, F44, F47). The count of the answer-reference fields comes from a scratch script, because the checker rows change in no line.
- The key builder and the key partial stay in the repository. The teacher book needs them later, and a test calls the builder directly (F28, F46).
- The renderer keeps its shape. The lesson shape stays byte-unchanged, and the package schema and the checker rows change in no line.
- The student document contract changes on purpose. Nine rows of the frozen test file pin the key inside the student book, and they change (F46). No other row of that file changes.

### (e) Each lesson passes its package check, compiles to its own PDF, and gets one look check

- `PACKAGE_CHECK` on the package of the lesson exits 0 with 0 FAIL.
- The lesson compiles to its own PDF/X-1a file in `~/Desktop/handoff/science-p3-b1/pdf/`. The file of lesson N is named `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero.
- `make-pdfx.ts --check` exits 0 on that file.
- The lesson gets one look check pass over every page, with the checklist and the blocking set of F13, F14 and F32.
- The look check records the conventions that the Science shape cannot carry as `not applicable`, never as a pass.
- A wrong-output finding is fixed, the file is compiled again, and the changed pages are looked at again.

### (f) The Thai text is not written here

- The Thai slots stay marked in every lesson (F17).
- The Thai fill is Daniel's own later task, exactly as with lesson 1 (F25). This card does not write Thai text.
- The English lessons do not wait for the Thai card.
- The slot list of a lesson is written after its package check passes. It is the input of the later Thai card. It stays in the internal folder.

### (g) Nothing is published

- No push happens while the publication question stays with Daniel (Task R2hqbW5pYmI1YUxKRU52Sw).
- No tracked file of this track holds a real node id, a real title or a lesson text.
- The `RELEASE_LEAK_CHECK` of the plan passes at the end of every phase.

## Out of scope

- The Thai text of any slot, and the work of applying Thai to the slots.
- Paid generation of any kind: images, speech, music, or text.
- The Forge Science assets, the guide character, the step icons and the smiley faces.
- The teacher book, and the teacher book Science path.
- P4 Book 1, and every other subject.
- The app import, the injector, the tags export, and the Tutor Advantage import.
- The publication of any release id, of the real node tags, of the topic list, or of any lesson package.
- A change to the Science lesson shape, the package schema, or the checker rows.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, and the Primary package schema.
- A cover, a book wrapper, and a digital twin for Science.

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
- [ ] The look check file of lesson N reads rule 9 as `not applicable`, never as a pass, and it holds the 11 blocking rules and the 5 note rules of the archived look card.
- [ ] The topic list holds one line for lesson N, and the line stays outside the repository.
- [ ] The slot list of lesson N is written after the package check passes, and it stays outside the repository.

### The set for the new look

- [ ] The Science CSS holds the body at 14 pt or more, the step title at 18 pt and the step subtitle at 15 pt.
- [ ] The 12 steps hold 12 different band colours, and no band colour is a grey.
- [ ] The write space holds 18 mm or more, and the drawing space holds 70 mm or more.
- [ ] The CSS holds none of the forbidden tokens of the section "The new look".
- [ ] The student book holds no `data-answer-key` element, no `Answer Key` heading, no answer text and no answer reference value.
- [ ] Each picture prints one labelled box that holds the slot id and the caption.
- [ ] The student book prints one Thai slot marker per printable slot, and the printable slot count equals the `slots` label less the answer-reference slot count (F47).
- [ ] The key builder still returns a key section, and the key partial still holds the key steps.
- [ ] The lesson 1 reprint holds the same new look, and its look check holds no open blocking finding.
- [ ] The lesson shape, the package schema and the checker rows hold no diff against the phase base.
- [ ] The 9 rows of the frozen test file that change are named in the plan, and no other row of that file changes.

### The set for the card

- [ ] The Red test file of the shared harness exists, fails at the Red base, and passes at the Green head.
- [ ] `PROJECT_TESTS` (the full suite, one run, no filter), `PROJECT_TSC` and `PROJECT_LINT` (equal to the base list of F21) pass at the end of every phase.
- [ ] `THAI_GREP` is clean over the files of this track, with its control.
- [ ] `RELEASE_LEAK_CHECK` is clean, with its control, and the node id check of the plan holds no hit in the track folder.
- [ ] The order check exits 0 for every lesson of the card, and the pre-flight reports the count of available indicators.
- [ ] The review pass gives no wrong-output finding.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold 50 lines or fewer and 0 Thai characters.
- [ ] The publication Task R2hqbW5pYmI1YUxKRU52Sw stays open, and no push happened.

## Open questions for the PM (each has a default)

1. **The lesson count of the card.** Default: 13 lessons, 2 to 14. The capacity plan gives about 4 lessons a week over 9 weeks (F24).
2. **The indicator order.** Default: the strand order of the snapshot. Lesson N takes the Nth P3 indicator (F20).
3. **The topic list.** Default: one internal file, `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`, with one line per lesson. The PM can name another place for it. It never enters a tracked file.
4. **The package file names.** Default: `s02.json` to `s14.json`, in the `package/` folder of lesson 1.
5. **The PDF file names.** Default: `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero, in `~/Desktop/handoff/science-p3-b1/pdf/`.
6. **The look check files.** Default: one file per lesson, `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md`.
7. **The Thai card.** Default: one later card for the Thai draft of all 13 lessons, in the hand-off pattern of lesson 1 (F25). This card does not write it.
8. **The shared harness.** Default: one Red test file, one batch print script, one look input script. The harness holds no real data.
9. **The review pass.** Default: one pass at the end of the card, on the harness and on a sample of the lessons, plus one content review on a Claude route.
10. **The push.** Default: no push. The orchestrator runs the leak check after the closeout and waits for the publication answer.
11. **The teacher book.** Default: out of scope. The student book holds no key, the key builder stays in the repository, and the teacher book arrives in a later card.
12. **The new-look scope.** Default: the new look changes the CSS, the partial markup and the student document. It adds no lesson field and no new partial, because the Science shape carries no field for the parts that the conventions name.
