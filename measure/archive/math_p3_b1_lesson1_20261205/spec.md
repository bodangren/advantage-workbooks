# Track: Math Advantage P3 Book 1, the Math lesson shape and lesson 1

Author: minimax-cn-coding-plan/MiniMax-M3.1-Flash, track setup, 2026-12-05. Source: PM card of 2026-12-05 14:40.

## Overview

Math Advantage needs its own lesson shape in the workbook schema. The strategy says this shape is decided once, before the first non-English book is authored. Science went first. Math goes second.

This track does four things:

1. It adds the Math lesson shape of 12 steps to `dashboard/lib/workbook-schema.ts`, as additions only. The Primary shape and the Science shape stay byte-unchanged.
2. It adds a Math package schema and a Math package checker in the same style as the Science checker.
3. It writes lesson 1 of Math Advantage P3 Book 1 as a lesson package, in English, with the Thai slots marked, on the first P3 indicator in the strand order of the Mastery release `math-th-primary-20261205-r01`.
4. It prints the lesson in the new look of the archived look card, and it runs one look check over every page.

The lesson text is English. Thai is a marked slot in every field. The Thai draft for Daniel is a later card. This card does not wait for it.

The tracked files of this card hold no Thai text, no real node id and no release title. The real snapshot, the tagged package, the slot list and the PDFs stay in `~/Desktop/handoff/math-p3-b1/`, outside the repository.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in other repositories. Nothing in this track writes there. A source file that holds Thai was read from a filtered copy with every Thai code point dropped. The track setup role never opened the knowledge-space file of the release.

| Id | Fact | Source |
|---|---|---|
| F1 | A non-English lesson needs its own lesson shape in the workbook schema. The decision is made once, before the first such book is authored. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:106` (read from a filtered copy; the file holds 4 Thai code points) |
| F2 | Math Advantage row: P3 Book 1 and P4 Book 1. Lesson shape: 12 steps. Graph objectives: Thai 2560 math indicators, with Common Core as metadata. Language: Thai-first. Demo-ready by the freeze, 2027-01-22. Print order by 2027-04-02. Mastery at launch: shadow mode `math-evidence.v1` plus FSRS for math facts. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:117` (filtered copy) |
| F3 | The workbooks lane writes lesson 1 of each book first, so the style is fixed once. Lesson 1 of the Math books is dated 2027-01-08. The order is Science, then Math, then Zhongwen. The stop rule for Math is 2027-02-19. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:41`, `:49`, `:52` |
| F4 | Math P3 and P4 Book 1 hold 28 lessons each, in a lane of 9 weeks from January to mid-March. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:29` |
| F5 | Decision M2 names the 12 Math steps: 1 Warm-Up (number talk), 2 Key Words (bilingual math vocabulary), 3 Learn (worked example), 4 Try Together (guided), 5 Practice (10 printed items), 6 Read the Problem (a short story problem in Thai with English key words), 7 Explain Your Thinking, 8 Check (6 items), 9 Play (game), 10 Challenge, 11 Language Questions (English math words), 12 Lesson Reflection. The decision status is Open. | `../reading-advantage-monorepo/measure/tracks/math_advantage_program_20261006/decisions.md:8` |
| F6 | The Mastery release folder is `~/Desktop/mastery-advantage/math/th-primary/versions/math-th-primary-20261205-r01/`. It holds `MANIFEST.txt`, `id-map.json`, `math-th-primary-knowledge-space.json` and `source-notice.txt`. The label is `math-th-primary-20261205-r01`. The source commit is `1de05050ad7a8e071bc86e2a019f816070556096`. The release date is 2026-12-05. | `source-notice.txt:9-11`; `MANIFEST.txt:4-5` |
| F7 | The three sha256 values of the release: `id-map.json` `8b471d09…`, `math-th-primary-knowledge-space.json` `8fa82471…`, `source-notice.txt` `c48a7c93…`. The MANIFEST names `files: 3`. The two source pins are S1 `4724c966…` (the Thai indicator document, retrieved 2026-12-03) and S2 `2d28ded2…` (the Common Core document, retrieved 2026-12-04). | `MANIFEST.txt:1-3`, `:8-9` |
| F8 | The release limits its use: "internal until the PM records the license answer". The links from the five skills and processes to the indicators are deferred. The Common Core codes are metadata only. The vocabulary scope is the glossary terms that occur in a grade 3 or grade 4 indicator text. | `source-notice.txt:4`, `:5`, `:7`, `:8` |
| F9 | The id map holds 71 entries: 50 of kind `skill`, 13 of kind `concept`, 5 of kind `standard` and 3 of kind `content_group`. Its meta holds the label, the schema name `math-th-idmap-v1` and the source sha256 of S1. The entry kinds are `concept`, `content_group`, `standard` and `skill`. The kind `indicator` does not exist in the release: an indicator is a node of kind `skill` (F25). | `id-map.json` (read from a filtered copy; the file holds 63 Thai code points) |
| F10 | The node id scheme of the release: the domain is `math.th-primary`; a strand is `math.th-primary.strand.<n>` with n from 1 to 3 and kind `content_group`; a row is `math.th-primary.row.<std>.p<g>`; an indicator is `math.th-primary.indicator.<std>.p<g>.<n>` with kind `skill`; a skill or process is `math.th-primary.process.<n>` with kind `concept`; a vocabulary term is `math.th-primary.term.g<nn>` with kind `concept`; a Thai standard is `math.standard.th2560.<std>` with kind `standard`. A segment holds lowercase letters, digits and hyphens. | `~/Desktop/mastery-advantage/measure/archive/math_th_p3_p4_domain_20261204/spec.md:844-851` (read from a filtered copy; the file holds 72 Thai code points) |
| F11 | The released graph holds 84 nodes (concept 13, content_group 15, domain 1, skill 50, standard 5) and 177 edges (SR-STRUCT 78, SR-CODE 50, SR-TERMMATCH 34, JD-GRADE 15). The scope is grades 3 and 4 of strands 1 to 3. Five standards hold an indicator. One row is a foundation row. | `~/Desktop/mastery-advantage/measure/archive/math_th_p3_p4_domain_20261204/index.md:48`; `plan.md:635-636`, `:644` (filtered copy) |
| F12 | The learning area has three strands: 1 number and algebra, 2 measurement and geometry, 3 statistics and probability. It has seven standards. The survey counted 50 numbered indicators: 28 at P3 and 22 at P4. It counted 14 grade rows: 9 of kind indicators, 1 of kind foundation and 4 of kind dash. | `~/Desktop/mastery-advantage/measure/archive/math_th_p3_p4_domain_20261204/spec.md:118-119`, `:129-140` (filtered copy) |
| F13 | In strand 1, the first standard holds P3 indicators and the second standard holds P3 indicators, and the third standard of strand 1 is a dash row at P3 and at P4. The first P3 indicator in strand order therefore sits in the first standard of strand 1, and its number is 1. | `~/Desktop/mastery-advantage/measure/archive/math_th_p3_p4_domain_20261204/spec.md:129-140` (filtered copy) |
| F14 | The Science lesson 1 pattern that this card follows: the 12-step shape, the bilingual fields with the `th` field first and a `[TH: hint]` marker, an answer reference on every graded item, the package schema, the 25 checker rows, the print path and the look check. | `measure/archive/science_p3_book1_lesson1_20261204/spec.md`; `measure/archive/science_p3_book1_lesson1_20261204/plan.md` |
| F15 | The schema file holds the Science shape as additions. `SCIENCE_STEP_IDS` holds the 12 ids, `SCIENCE_STEP_KIND` maps each id to its kind, `BilingualSchema` is a strict object of `th` and `en`, `InquiryAnswerSchema` is a discriminated union of `model` and `open`, and `ScienceLessonSchema` is a strict object with `lesson_shape: "science-12"` and a tuple of the 12 step schemas. `WorkbookLessonSchema` and `LESSON_SECTION_IDS` hold no change. | `dashboard/lib/workbook-schema.ts:154-180`, `:204-216`, `:403-435` |
| F16 | The Thai slot rules of the schema: the `th` field is either Thai text or a slot marker of the form `[TH: <hint>]` with a hint of 1 to 80 characters and no `]`; the `en` field holds no Thai character and is not empty; an empty `th` and a plain English `th` fail. | `dashboard/lib/workbook-schema.ts:150-151`, `:186-206` |
| F17 | The Science package schema is a strict object with `version`, `meta`, `release`, `lesson` and `approval`. The `meta` holds the book, the lesson number, the title, the grade, the release label and the indicator. The `release` holds the label and the sha256 of the knowledge-space file. The four approval parts are `text`, `thai`, `pictures` and `lesson`, and each one defaults to `draft`. The reader refuses a file above 1 MiB. | `dashboard/lib/science/package.ts:6-58` |
| F18 | The Science checker holds 25 row ids in a fixed order. The first 15 can fail: `schema`, `steps`, `kinds`, `objectives`, `node-ids`, `meta-agree`, `indicator-tagged`, `release-pin`, `answer-refs`, `en-text`, `th-slots`, `thai-chars`, `pictures`, `raw-keys`, `release-verify`. The 10 style rows only warn. Every row reads the raw JSON. The report holds 4 counts: `steps`, `unknown_ids`, `thai_chars` and `slots`. The CLI adds `fails`, `warns` and `result`. | `dashboard/lib/science/checks.ts:6-14`, `:31-37` |
| F19 | The print path of the Science lesson: `make-science-lesson-pdf.ts` needs `--out`, supports `--dry-run`, and refuses a path inside the repository with exit 2. The page size is 210mm 285mm. `make-pdfx.ts` converts the Chrome PDF to PDF/X-1a and checks it with `--check`. `checkOutputPath` and `scienceRepoRoot` hold the path rule. | `dashboard/scripts/print/make-science-lesson-pdf.ts:11-17`, `:60`; `dashboard/lib/science/render.ts:12`; `dashboard/lib/science/output-path.ts:13`, `:59` |
| F20 | The look check of the archived look card holds 11 blocking rules: a missing or misplaced step, a wrong step number, clipped or overlapping text, a placeholder box without its label, a Thai slot marker that is missing or after the English, the answer key in the wrong place, a blank page, a write-in area with no height, a placeholder picture in the render, a picture that the page references but that does not exist on disk, and body text under 14 pt. | `measure/archive/science_p3_look_20261205/look-check-rules.md:36-46` |
| F21 | The look conventions of the archived look card hold 12 rules: a big opening picture with one question, a guide character, few words and a body type of at least 14 pt, real pictures, colour-coded step bands with icons, big write-in boxes, drawing boxes, label-the-picture and tick tables, numbered picture steps, a small vocabulary box with pictures, a smiley self-check at the end, and the answer key in the teacher book. | `measure/archive/science_p3_look_20261205/look-conventions.md:133-188` |
| F22 | The base state of the lint gate: exit 1, 6 problems (2 errors and 4 warnings) in 4 files, measured 2026-12-04 at `5ef03827`. The last full-suite pass is 246 test files and 4452 tests, exit 0, at `a7e5140b` on 2026-12-05. | `measure/tracks/science_p3_book1_lessons_2_14_20261205/test-strategy.md:40-54`; `measure/runs/storytime_test_flake_20261205/closeout-a7e5140b.json` |
| F23 | A non-Claude role must not see Thai text. A role that can touch a lesson file runs its Thai filter first. Prior tracks hand Thai to Daniel as a hand-off folder with a `MANIFEST.txt` and then one Google Task. | `AGENTS.md` ("Thai filter first"); `measure/archive/science_p3_book1_lesson1_20261204/spec.md` F19 |
| F24 | The lesson package folder `content/primary/` stays out of `primary/`, because Tutor Advantage imports every folder in `primary/`. The math package of this card stays outside the repository for the same reason. | `content/primary/README.md`; `measure/archive/science_p3_book1_lesson1_20261204/spec.md` F15 |
| F25 | The release holds 84 nodes: 50 of kind `skill`, 15 of kind `content_group`, 13 of kind `concept`, 5 of kind `standard` and 1 of kind `domain`. Every node id is ASCII and every node title is ASCII. The id map holds 71 entries. An indicator is a node of kind `skill`; the kind `indicator` does not exist in the release. | `math-th-primary-knowledge-space.json`, `id-map.json`; three read-only probes, 2026-12-05 and 2026-12-06, and the Phase 1 snapshot task |

### The first P3 indicator of Math

The first P3 indicator in the strand order of the release sits in the first standard of strand 1, number and algebra, and it is indicator 1 of that row (F13). Its id follows the scheme of F10, so the id has the form `math.th-primary.indicator.<std>.p3.1` with the standard code of the first standard of strand 1.

The tracked files of this card name no real node id. The Phase 1 snapshot task reads the release, builds the real snapshot in the internal folder, and writes the id of the first P3 indicator into the internal topic file. The Phase 2 writer reads that id from the snapshot. The package holds the id, and the checker proves that the id is in the snapshot and that at least one step tags it.

## The 12 Math steps (default list, F5)

The decision M2 names the 12 steps and the workbooks session confirms the final list. This spec confirms the M2 list as the default. The PM can change a name or a kind before the Phase 1 Green role starts. The step ids are kebab-case, as in `SCIENCE_STEP_IDS`.

| No. | Step id | Title | Kind | Fields of the step | Answer reference |
|---|---|---|---|---|---|
| 1 | `warm-up` | Warm-Up | opening | `prompt`, `items` (each with `id` and `text`) | none: a talk prompt, not graded |
| 2 | `key-words` | Key Words | vocabulary | `words` (word, definition) | none: not graded |
| 3 | `learn` | Learn | teaching | `worked_example`, `steps` | `worked_example`: the model answer of the example |
| 4 | `try-together` | Try Together | guided | `prompt`, `items` (each with `id`, `text`, `answer`) | `answer` of each item |
| 5 | `practice` | Practice | practice | `items` (each with `id`, `prompt`, `answer`) | `answer` of each item |
| 6 | `read-the-problem` | Read the Problem | problem | `problem`, `question` | `answer` of the problem |
| 7 | `explain-your-thinking` | Explain Your Thinking | explain | `claim_frame`, `evidence_frame`, `reasoning_frame`, `answer` | `answer`: a model answer or the flag `open` |
| 8 | `check` | Check | check | `items` (each with `id`, `prompt`, `options` with ids, `answer_option_id`) | `answer_option_id` of each item |
| 9 | `play` | Play | game | `prompt`, `items` (each with `id` and `text`) | none: a game, not graded |
| 10 | `challenge` | Challenge | challenge | `prompt`, `items` (each with `id`, `text`, `answer`) | `answer` of each item |
| 11 | `language-questions` | Language Questions | language | `questions` (question, model_answer) | `model_answer` of each question |
| 12 | `lesson-reflection` | Lesson Reflection | reflection | `prompts` | none: a reflection, not graded |

The Math shape has its own step ids and its own kinds. It does not reuse the Science kinds `english` and `inquiry`. The Science shape stays byte-unchanged, and the Math shape does not change the Primary shape.

The fields that this table does not name stay open. The Red role chooses them and records them in the test file.

## Functional Requirements

### (a) The Math lesson shape in the workbook schema

- Add to `dashboard/lib/workbook-schema.ts`, as additions only: `MATH_STEP_IDS` (the 12 ids in the order above), `MATH_STEP_KIND` (a map from each id to its kind), `MathNodeIdSchema` (the grammar of F10, with the `math.` prefix), one schema for each step, `MathLessonSchema`, and the type `MathLesson`. Add JSDoc to each exported item.
- `MathLessonSchema` has `lesson_shape: "math-12"`, `lesson_number`, `lesson_title` (bilingual), `grade` (3), `indicator` (a math node id), `steps` (exactly 12 entries, in the fixed order, each with its id, number, kind, title, `objectives` and its own fields), and `pictures`.
- Every step has `objectives`: a list of at least 1 node id. The id grammar is the one of F10. The kind `domain` fails with the id named.
- **Answer references.** Every graded item carries an explicit reference, in the same way as the Science shape:
  - Step 4, 5, 6 and 10: each item carries `answer`, which is a bilingual text.
  - Step 7: `answer` is `{ kind: "model", text }` with a bilingual `text`, or `{ kind: "open" }`.
  - Step 8: each item carries `answer_option_id`, which equals the `id` of one option of that item.
  - Step 11: each question carries `model_answer`, which is bilingual.
  - A missing reference fails with the path named. A reference that points to nothing fails with the path named.
- The Math shape reuses `BilingualSchema` and `InquiryAnswerSchema` of the Science shape by import. It does not change them.
- `ScienceLessonSchema`, `SCIENCE_STEP_IDS`, `SCIENCE_STEP_KIND`, `WorkbookLessonSchema`, `LESSON_SECTION_IDS` and every other export of the file stay byte-unchanged. The diff of the file has no deleted line and no changed line.
- A Primary lesson does not parse as a Math lesson. A Math lesson does not parse as a Primary lesson. A Science lesson does not parse as a Math lesson, and a Math lesson does not parse as a Science lesson.
- A step list with a missing step, a duplicate step, a step in the wrong place, a wrong kind or an unknown step id fails with the path named.

### (b) The Math package schema and the Math package check

- Add `dashboard/lib/math/package.ts` with `MathPackageSchema`, the loader and the error kinds, in the same style as `dashboard/lib/science/package.ts` (F17). The `meta` holds the book, the lesson number, the title, the grade, the release label and the indicator. The `release` holds the label and the sha256 of the knowledge-space file. The four approval parts default to `draft`. The reader refuses a file above 1 MiB.
- Add `dashboard/lib/math/checks.ts` with the 25 row ids of the Science checker (F18), in the same order, with the same labels and the same counts: `steps`, `unknown_ids`, `thai_chars` and `slots`. The first 15 rows can fail. The 10 style rows only warn. Every row reads the raw JSON.
- The checker rows of Math:
  - `schema`: the package parses as a Math package.
  - `steps`: the lesson holds the 12 steps in the order of the table.
  - `kinds`: each step holds the kind of the table.
  - `objectives`: each step holds at least 1 node id.
  - `node-ids`: each id is in the snapshot. An unknown id fails and names the id. The kind `domain` fails and names the id.
  - `meta-agree`: `meta.lesson_number` equals `lesson.lesson_number`, and `meta.indicator` equals `lesson.indicator`.
  - `indicator-tagged`: at least 1 step tags the indicator.
  - `release-pin`: the release pin equals the label and the sha256 of the snapshot.
  - `answer-refs`: every graded item carries its answer reference.
  - `en-text`: every `en` is not empty and holds no Thai character.
  - `th-slots`: every `th` is a slot marker.
  - `thai-chars`: the package holds 0 Thai characters.
  - `pictures`: each picture carries a slot id, a step, a bilingual caption and an English `forge_brief`, and it has no `file`.
  - `raw-keys`: the package holds no `file` key, no audio key and no paid-media key.
  - `release-verify`: the release agrees with the snapshot. The row warns when no release is given, and it never fails on that path.
  - The 10 style rows: `style-words` (8 key words), `style-paragraphs` (4 paragraphs of 35 to 60 words), `style-mcq` (6 check items with 3 options), `style-match` (8 match items and 4 fill items), `style-fill`, `style-language` (3 language questions), `style-reflection` (3 reflection prompts), `style-pictures` (3 pictures), `style-order`, `style-numbering`. A style row warns. It never fails.
- Add `dashboard/scripts/check-math-package.ts` with the same CLI as the Science CLI: one package file, `--snapshot`, `--release`, `--slots`, `--json` and `--help`. The check mode needs `--snapshot`. `--slots` takes no other flag. The exit code is 0 when no row fails, 1 when a row fails and 2 on a usage or file error. The output is ASCII, and every control character in a row is escaped.
- Add `dashboard/lib/math/release.ts` and `dashboard/scripts/math-release-snapshot.ts` for the release snapshot:
  - `--write <release dir> --out <file>` writes the snapshot. It refuses an `--out` path inside the repository, and it refuses a path inside the release folder.
  - `--verify <release dir> --snapshot <file>` exits 1 when the sha256 or the id list differs, and exits 0 when both match. The label check fails when the labels of the id map, the source notice and the snapshot do not agree.
  - The script prints ASCII labels only: ok or differs, counts and sha256 values. It prints no title and no Thai.
  - The Math release module may import the generic helpers of `dashboard/lib/science/release.ts` by import. It changes no file of `dashboard/lib/science/`.
- The code holds no real id, title or label of the real release. The public tests use synthetic ids of the grammar `math.test.`.

### (c) Lesson 1 of Math Advantage P3 Book 1

- The package file is `~/Desktop/handoff/math-p3-b1/package/m01.json`. It is outside the repository and outside `primary/`.
- The lesson holds the 12 steps of the table, in English, with a `[TH: <hint>]` marker in every `th` field and 0 Thai characters. The `th` field comes first in every bilingual field.
- The lesson sits on the first P3 indicator in the strand order of the release (F13). The id comes from the real snapshot. At least one step tags it.
- The default tag map: every step tags the indicator. The Learn, Try Together, Practice and Explain steps also tag the process node of the release that the row names, when the release names one. The Lesson Reflection step also tags the Thai standard of the row. The Phase 2 writer may change the map and must record the reason.
- The style defaults of the lesson, as warnings in the checker and not as failures: 8 key words; 4 paragraphs of 35 to 60 words; 10 practice items; 6 check items with 3 options; 3 language questions; 3 reflection prompts; 3 pictures; the order of the match items equals the identity order.
- The math text of the lesson follows the rules of the Science lesson 1 content: each sentence holds one idea and 12 words or fewer, an instruction is an imperative of 10 words or fewer, a choice is 6 words or fewer, and the text uses the present simple with no passive and no idiom.
- The pictures are placeholders. A picture entry has a slot id, a step, a bilingual caption and an English `forge_brief`. It has no `file`. The print shows a labeled box. No image file and no paid generation is part of this track.
- **Answer key.** The printed student book holds no answer key, because convention 12 of the look card moves the key to the teacher book (F21). The answer references stay in the package, and the checker proves them. The teacher book of Math is out of scope.
- The package holds a `meta.indicator` that equals `lesson.indicator`, and at least one step tags the indicator.

### (d) The new look

- The Math lesson prints in the look of the archived look card, so it prints in the picked look once Daniel picks it.
- The Math print shell reuses the print wrapper, the style functions and `renderPagedPdf` (F19). It does not reuse `primary_template.html`. The Math partials sit in `dashboard/templates/partials/math/`, with 12 step partials, a shell, a bilingual partial and a picture partial. The Math CSS sits in `dashboard/lib/math/styles.ts`.
- The page size is 210mm 285mm, as the Primary book page. The document title is `Math Advantage Workbook - Lesson <lesson_number>: <meta.title>`, and the HTML title and the PDF `Title` hold it.
- The look conventions of F21 apply where they fit a math lesson: a big opening picture with one question, few words and a body type of at least 14 pt, real pictures and never a placeholder, colour-coded step bands with icons, big write-in boxes, a drawing box, tick tables, numbered picture steps, a small vocabulary box with pictures and a smiley self-check at the end. The guide character convention does not apply, because the Math book has no guide character yet. The Phase 2 writer records the conventions that do not apply and the reason.
- The answer key convention of F21 applies: the student book holds no key.
- The pictures of the Math lesson are the Thai cast art of the look v2 card, when that art exists. The Phase 2 writer records each picture file it uses.

### (e) One look check

- One look check runs after the PDF/X-1a file passes. A Claude review role renders every page to an image at 110 dpi and looks at each page.
- The check uses the 11 blocking rules of F20, and the 5 note rules of the same file. The result goes to `measure/runs/math_p3_b1_lesson1_20261205/look-check.md`, with one row for each page and the label `pages_listed` equal to the page count. The result holds no lesson text and no node id.
- Only a wrong-output finding blocks. Every other finding goes to `measure/tech-debt.md`.

### (f) No Thai text and no publication

- Every file that this track commits holds 0 Thai characters. Every `th` field is a slot marker.
- The Thai draft for Daniel is a later card. This card does not wait for it, and it writes no Thai.
- The release stays internal until the PM records the license answer. The real snapshot, the tagged package, the slot list and the PDFs stay in `~/Desktop/handoff/math-p3-b1/`. No tracked file holds a real node id, a real title or a real release label.
- No role of this track pushes. The push waits for the publication gate of the PM.

## Non-Goals

- Thai text in the repository beyond the marked slots. The Thai draft for Daniel is a later card.
- Paid generation of any kind: images, speech, music or text. Forge Math assets.
- The look v2 mock spreads. That card is `science_p3_look_v2_20261205`.
- Lessons 2 to 28 of Math Book 1, Book 2 (P4), and the other subjects.
- The app import, the injector, the tags export, the Tutor Advantage import and the Primary app.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, the Primary package schema, the Science lesson shape, the Science partials or the Science CSS.
- A cover, a book wrapper, a teacher book and a digital twin for Math.
- A change to the Science release code, the Science checker or the Science print scripts.

## Non-Functional Requirements

- **The schema is additive:** the Science shape and the Primary shape are byte-unchanged. The guard of `plan.md` proves it.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them.
- **No new npm dependency.**
- **No Thai in a committed file:** every committed file has a Thai count of 0. A control file proves that the grep works.
- **No release data in the public repository:** no tracked file outside `measure/` holds a real node id, a title or a release label. `RELEASE_LEAK_CHECK` proves it.
- **Read-only on the other repositories:** the release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

- [ ] `MATH_STEP_IDS` holds the 12 ids of the table in order. `MATH_STEP_KIND` maps each of the 12 ids to the kind of the table. The shape tests pass: a valid lesson parses; a missing, duplicate, misplaced or unknown step fails; a wrong kind fails.
- [ ] `SCHEMA_DIFF_GUARD` passes: the diff of `dashboard/lib/workbook-schema.ts` shows 0 deleted lines, the base lines of the file are unchanged, and the protected paths show no diff from the track base.
- [ ] A Primary lesson fixture does not parse with `MathLessonSchema`. A Math lesson fixture does not parse with `WorkbookLessonSchema`. A Science lesson fixture does not parse with `MathLessonSchema`, and a Math lesson fixture does not parse with `ScienceLessonSchema`.
- [ ] A `th` value that is empty or plain English fails. A slot marker passes. An `en` value with a Thai character fails.
- [ ] Every graded item holds its answer reference. A missing or dangling reference fails the schema and the package check.
- [ ] The synthetic snapshot tests pass in the public suite. `--verify` exits 1 for a changed id list, a changed sha256 or a label that does not agree, and `--write` refuses a path inside the repository.
- [ ] Every step of lesson 1 holds at least 1 node id. Every id is in the snapshot. The kind `domain` and an unknown id fail and name the id. `meta.indicator` equals `lesson.indicator`, and at least 1 step tags it.
- [ ] `PACKAGE_CHECK` on the internal `m01.json` exits 0 with 0 FAIL. The labels: `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, and `slots` equal to the number of bilingual fields. The checker prints the 25 row ids in the order of the table.
- [ ] `SLOT_LIST` prints one line per slot, and the line count equals the `slots` label. The Thai count of the slot list is 0.
- [ ] The print of lesson 1 shows the 12 steps in order with the numbers 1 to 12, a labeled placeholder box for each picture, the slot marker before the English, and no answer key. It has the Math Advantage brand and no `Primary Advantage` string.
- [ ] `make-pdfx.ts --check` exits 0 on the PDF/X-1a file. `pdfinfo` shows 210 x 285 mm within 2 pt. `pdffonts` shows no Type 3 font and every font embedded. The repeat render has equal text and an equal page count.
- [ ] The look check result file exists and lists every page. It has 0 blocking findings, or the blocking findings are fixed and the check runs again on the fixed file.
- [ ] `THAI_GREP` is clean over every path of this track, and its control prints a count of 1 or more.
- [ ] `RELEASE_LEAK_CHECK` passes at the end of each phase: no real release data outside `measure/`, and no real node id in the track folder. Its control prints a count of 1 or more.
- [ ] `PROJECT_TESTS` (the full suite, no `--exclude`), `PROJECT_TSC` and `PROJECT_LINT` (equal to the base list) pass at the end of each phase.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold at most 50 lines each and 0 Thai characters.

## Open questions for the PM (each has a default)

1. **The step list and the kinds.** Default: the 12 steps of decision M2 (F5), with the ids and the kinds of the table above. The PM can change a name or a kind before the Phase 1 Green role starts.
2. **The first P3 indicator.** Default: the first indicator of the first standard of strand 1, number and algebra, taken from the real snapshot (F13). The tracked files name no real node id.
3. **The answer key.** Default: the student book holds no answer key, because convention 12 of the look card moves the key to the teacher book (F21). The answer references stay in the package, and the teacher book of Math is a later card.
4. **The look.** Default: the conventions of the archived look card (F21), with the guide character convention left out. The Math print uses its own partials and its own CSS, so the pick of Daniel changes the Math CSS and the Math partials only.
5. **License and publication (F8).** May Workbooks publish the pinned release ids, kinds, generic English titles and the real lesson tags before the license answer is recorded? Default: no. The real snapshot, the real node tags and the tagged package stay outside the public repository, and the public tests use synthetic ids.
6. **The Thai draft.** Default: the PM names the Thai card after this card lands. The card does not wait for it.
7. **Push.** The done-when names a pushed result. The roles of this track do not push. The orchestrator runs `RELEASE_LEAK_CHECK` and then a safe push after the closeout, and the push holds code, schema, checker, partials and synthetic tests, and no real release data.
