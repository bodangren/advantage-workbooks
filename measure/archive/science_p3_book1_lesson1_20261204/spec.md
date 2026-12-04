# Track: Science Advantage P3 Book 1, the Science lesson shape and lesson 1

Author: claude-agent/sonnet, track setup, 2026-12-04. Source: PM assignment of 2026-12-03 23:45.

Amended after the spec review of `314de02d` (findings F1 to F9 of the review, written "review F1" and so on in this file). The orchestrator decisions are defaults. The PM can reverse them.

## Overview

Science Advantage needs its own lesson shape in the workbook schema. The strategy says this shape is decided once, before the first non-English book is authored (F1). Workbooks writes lesson 1 of each subject book first, so the style is fixed once (F3). Science goes first (F3).

This track does four things:

1. It adds the Science lesson shape of 12 steps to `dashboard/lib/workbook-schema.ts`. Eight steps come from the English lesson. Four steps are inquiry steps (F2, F5). The Primary shape stays unchanged. Every graded item carries an answer reference.
2. It tags each step to node IDs of the Mastery release `sci-th-primary-20261203-r01` (F7 to F11).
3. It writes lesson 1 of Science Advantage P3 Book 1 as a lesson package. The package compiles to a print PDF (PDF/X-1a) with placeholder pictures. Thai slots stay marked.
4. It keeps the release data internal until the PM records the license answer (see the publication rule).

The lesson text is English. Thai is a marked slot in every field. Any Thai draft goes to Daniel as one Google Task with a Drive link. The card does not wait for his answer.

## Publication rule (review F1)

The release is internal until the PM records the license answer (F10). The notice has no exception for ids, kinds, or titles. Option A is the default.

- **Public and pushed:** code, schema, checker, snapshot script, partials, and tests. The tests use synthetic fixtures with made-up node ids in the same id grammar, for example `sci.test.indicator.x.p3.1`. Public code and tests hold no id, title, or label of the real release.
- **Internal, never in the repository:** the real release snapshot, the tagged lesson 1 package, and any list of real node ids or titles. They live in `~/Desktop/handoff/science-p3-b1/` (`snapshot/` and `package/`).
- **Why outside the repository:** no stray `git add` can stage the folder. Every worktree sees the same copy. `git clean` cannot delete it. The same rule holds for test items in `~/Desktop/level-tests/`. A git-ignored path inside the repository has none of these three guards.
- **The PDF** stays outside the repository, in `~/Desktop/print-ready/science/`.
- **Real-release checks** (`RELEASE_VERIFY`, `PACKAGE_CHECK` on the real package, `PRINT_COMPILE`) run only in the orchestrator environment. They never run as a vitest test. They read the release folder read-only.
- **Track files:** the files in `measure/` name one indicator id as a pin, a few node ids, and counts. They hold no title list, no snapshot data, and no Thai. Open question 4 asks the PM to confirm this.
- **Hand-off:** the hand-off to the PM asks for the license answer. The lesson and the snapshot go public only after that answer.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in other repositories. Nothing in this track writes there.

| Id | Fact | Source |
|---|---|---|
| F1 | A non-English lesson needs its own shape in the workbook schema. The decision is made once, before the first such book is authored. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:106` |
| F2 | Science Advantage row: P3 Book 1 and P4 Book 1. Lesson shape: 12 steps, 8 from the English lesson plus 4 inquiry steps. Graph objectives: Thai 2560 science indicators, process skills, science vocabulary. Language: bilingual, Thai-first, with an English-first switch per school. Demo-ready by 2027-01-22. Print order by 2027-03-26. All dates are internal except the 2027 school year (line 112). | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:116` and `:112` |
| F3 | The workbooks lane writes lesson 1 of each book first, so the style is fixed once. The order is Science, then Math, then Zhongwen. The capacity note gives a Science stop rule date of 2027-01-15. The strategy lists the three stop rule dates as OPEN (Q-PR-28). | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:41`, `:49`, `:51`; `../advantage-pr/08-strategy/product-strategy-2026-2027.md:122` |
| F4 | Q-WB-10 is RESOLVED, Daniel, 2026-10-06: "all recommendations approved". (a) Science lesson shape is 12 steps. (b) Objective sets are Thai 2560 science indicators. (c) First titles are Science P3 Book 1 and P4 Book 1. The record does not name the 12 steps. | `../advantage-pr/99-archive/open-questions-resolved.md:462-464`; applied in `../advantage-pr/OPEN-QUESTIONS.md:1311` |
| F5 | The 12 step names are in decision D3: 1 Before You Explore, 2 Key Vocabulary, 3 Read the Article, 4 Collect Vocabulary, 5 Investigate, 6 Record Data, 7 Comprehension Check, 8 Explain, 9 Vocabulary Practice, 10 Apply, 11 Language Questions, 12 Lesson Reflection. D3 says: "Eight steps reuse the English shape; four add inquiry. The workbooks session confirms the final list and the schema fields." All items were approved as recommended on 2026-10-06 (night). | `../reading-advantage-monorepo/measure/tracks/science_advantage_relaunch_20261006/decisions.md:9` and `:3`; approval record `science_advantage_relaunch_20261006/plan.md:16` |
| F6 | D5: bilingual, Thai-first instructions, English science vocabulary, and an English article with Thai support. D12: Science uses the Chibi Quest skin with a science scene set. Workbooks gives the lesson shape fields in `workbook-schema.ts` and lesson 1 of each book. | `decisions.md:11`, `decisions.md:18`, `decisions.md:24` (same folder as F5) |
| F7 | The Mastery release folder is `~/Desktop/mastery-advantage/science/th-primary/versions/sci-th-primary-20261203-r01/`. It holds `MANIFEST.txt`, `id-map.json`, `sci-th-primary-knowledge-space.json`, and `source-notice.txt`. The label `sci-th-primary-20261203-r01` is in `source-notice.txt` line 8. The MANIFEST names the source commit `3de4dda0` (line 4). The release commit is `4b97811` (from the git log of the release folder). Read at setup: `origin/main` is `c862e275` ("docs(measure): record the science_th_p3_p4_domain_20261203 closeout"). | `source-notice.txt:8`; `MANIFEST.txt:4-5`; `git -C ~/Desktop/mastery-advantage log -1 origin/main` |
| F8 | The four files of the release have the same git blob ids at `origin/main` `c862e275` and in the work tree. The sha256 values match the MANIFEST: `id-map.json` `5cac3949...`, knowledge space `beb00b7d...`, `source-notice.txt` `b878b151...`. The local Mastery `HEAD` is `7b5089e8`, one commit ahead of `origin/main`. That commit does not touch `science/th-primary` (the diff against `origin/main` is empty). | `MANIFEST.txt:1-3`; setup check with `git hash-object`, `git ls-tree origin/main`, and `sha256sum` |
| F9 | The knowledge space holds 116 nodes (46 skill, 41 concept, 20 content_group, 8 standard, 1 domain) and 191 edges. The id map holds 99 entries. Edge types: `contains`, `aligned_to_standard`, `supports`, `prerequisite_for`. | `sci-th-primary-knowledge-space.json` (`nodes`, `edges`); `id-map.json` (`entries`) |
| F10 | The release limits its use: "internal until the PM records the license answer". The notice has no exception for ids, kinds, or titles. Vocabulary nodes cover glossary part B (technology terms) only. The classic named set of science process skills is deferred. | `source-notice.txt:5`, `:4`, `:3` |
| F11 | Strands are the content groups `sci.th-primary.strand.1` to `.4`: 1 biological science, 2 physical science, 3 earth and space science, 4 technology. The P3 rows are 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, and 4.2 (7 rows, 25 indicators). The release has no standard 1.1. The first P3 indicator in strand order is `sci.th-primary.indicator.1-2.p3.1` (code "1.2 P3/1", source page 25 of S1). It is also the first grade-3 skill in file order. | `sci-th-primary-knowledge-space.json` (`metadata.strand`, `metadata.grade`, `metadata.number`) |
| F12 | The first P3 indicator has these edges. `contains` from `sci.th-primary.row.1-2.p3`. `aligned_to_standard` to `sci.standard.th2560.1-2` (reviewed). `supports` from `sci.th-primary.process-term.describe` (status draft, derived, basis SR-LEADVERB). Its `vocabularyIds` list is empty. No strand 1 vocabulary node exists. | `sci-th-primary-knowledge-space.json` (`edges`) |
| F13 | The English lesson in code has 13 sections, not 8. `LESSON_SECTION_IDS` lists the 13 ids and two activity ids. `WorkbookLessonSchema` has no shape key. "8 steps of the English lesson" is a D3 term. | `dashboard/lib/workbook-schema.ts:75-81`, `:83-136` |
| F14 | The Primary print template has 13 partials, one for each section. Their first lines are comments such as `STEP 1: Introduction`. The renderer registers the partial groups `primary`, `secondary`, and `shared`, and it picks the template by `WorkbookType` (`'primary' | 'secondary'`). | `dashboard/templates/partials/primary/*.html:1`; `dashboard/lib/template-renderer.ts:12`, `:27-45`, `:62-85`, `:382` |
| F15 | A lesson package wraps one lesson. `meta.program` is `primary` or `reading`. Objective ids pass a reading key. The key enforces adult ids only: an adult id must be in the snapshot, and other ids pass. The reading key is a committed snapshot of a published Mastery file. The Science release is internal, so Science does not copy this pattern. The package folder `content/primary/` stays out of `primary/`, because Tutor Advantage imports every folder in `primary/`. | `dashboard/lib/lesson-package/schema.ts:16-20`, `:58`, `:264-288`; `dashboard/lib/lesson-package/reading-key.ts:1-27`, `:35-56`; `content/primary/README.md` ("Keep this folder out of `primary/`") |
| F16 | The print path today: `make-book-pdf.ts` makes the Chrome PDF of a book on the page 210 x 285 mm. `make-lesson-pdfs.ts` makes an A4 lesson PDF with the answer key on the last page. `make-pdfx.ts` converts to PDF/X-1a and checks it (PDF 1.3, output intent, TrimBox, no Type 3 font, every font embedded, no page that became one image). `wrapSingleLessonDocument` takes an explicit `pageSize` and defaults to A4. `renderPagedPdf` makes the PDF from an HTML file. | `dashboard/scripts/print/make-book-pdf.ts:12-28`; `dashboard/scripts/print/make-lesson-pdfs.ts:11-31,42`; `dashboard/scripts/print/make-pdfx.ts:7-35`; `dashboard/lib/workbook-document-wrapper.ts:64-74`; `dashboard/lib/print/render.ts:54-65` |
| F17 | Print PDF rules: use static OFL faces, solid colors, SVG icons, and no transparency. Check each print PDF with `make-pdfx.ts`. A look CSS can need `!important`, so check the rendered pages. Prove an old look unchanged with a sha256 of the rendered print HTML of every real lesson. | `measure/lessons-learned.md:18-19`; precedent `measure/tracks/primary_v2_look_20261020/plan.md:31` |
| F18 | Looks are `classic` and `chibi-quest`. A new Primary project without a `look` takes `chibi-quest`. | `dashboard/lib/look.ts:7-17`, `:58-60` |
| F19 | A non-Claude role must not see Thai text. A non-Claude role that can touch a week file runs its Thai filter first. Prior tracks hand Thai to Daniel as a hand-off folder with a `MANIFEST.txt`, then one Google Task. | `AGENTS.md` ("Thai filter first"); example `measure/archive/storytime_l2_unit2_20261106/plan.md:254` |
| F20 | The previous track proved "no change to the old output" with a before-and-after render of every real lesson (print HTML hashes, not PDF bytes) from `git archive <phase_base_sha>`. | `measure/archive/advanced_layout_component_customization_20260408/test-strategy.md:591` (section 6.7) |
| F21 | The Primary print template has a fixed header `Primary Advantage` and an unconditional translation section with Thai text. Science cannot reuse the template as it is. | `dashboard/templates/primary_template.html:1541-1565` (review F3) |

### The first P3 indicator

The indicator is `sci.th-primary.indicator.1-2.p3.1`. The spec writer read its Thai text in the release file and paraphrases it here in English. The Phase 2 writer reads the source again and does not rely on this paraphrase.

- Indicator 1.2 P3/1: describe what humans and animals need to live and grow, using information that the class collects.
- Core content of the row: humans and animals need food, water, and air to live and grow. Food helps the body grow and stay strong. Water helps the body work. Air is for breathing.
- Process term `describe`: give details of an event or a thing to other people by speaking or writing.
- Lesson 1 topic (default): what humans and animals need to live and grow.

The other indicators of the row (P3/2 to P3/4: caring for self and animals, animal life cycles) belong to later lessons. They are out of scope here.

## The 12 steps (default list, F5)

D3 says the workbooks session confirms the final list. This spec confirms the D3 list as the default. The PM can change a name before Phase 1 Green. The step ids are kebab-case, as in `LESSON_SECTION_IDS`.

| No. | Step id | Title | Kind | English section id it reuses | Fields of the step | Answer reference (review F2) |
|---|---|---|---|---|---|---|
| 1 | `before-you-explore` | Before You Explore | english | `before-you-read` | `question`, `prediction_prompt` | none: an open prompt, not graded |
| 2 | `key-vocabulary` | Key Vocabulary | english | `key-vocabulary` | `words` (word, definition) | none: not graded |
| 3 | `read-the-article` | Read the Article | english | `read-the-article` | `paragraphs` | none: not graded |
| 4 | `collect-vocabulary` | Collect Vocabulary | english | `collect-vocabulary` | `prompt`, `rows` | none: a write-in task, not graded |
| 5 | `investigate` | Investigate | inquiry | none (new) | `materials`, `safety`, `procedure`, `answer` | `answer`: a model answer or the flag `open` |
| 6 | `record-data` | Record Data | inquiry | none (new) | `mode` (table or drawing), `columns`, `rows`, `answer` | `answer`: a model answer or the flag `open` |
| 7 | `comprehension-check` | Comprehension Check | english | `comprehension-check` | `questions` (question, options with ids, `answer_option_id`) | each question: `answer_option_id` |
| 8 | `explain` | Explain | inquiry | none (new) | `claim_frame`, `evidence_frame`, `reasoning_frame`, `answer` | `answer`: a model answer or the flag `open` |
| 9 | `vocabulary-practice` | Vocabulary Practice | english | `vocabulary-practice` | `match` (items with ids), `definition_order`, `fill` (items with `answer_word`), `word_bank` | match: the key from `definition_order`; fill: `answer_word` |
| 10 | `apply` | Apply | inquiry | none (new) | `question`, `answer` | `answer`: a model answer or the flag `open` |
| 11 | `language-questions` | Language Questions | english | `language-questions` | `questions` (question, `model_answer`) | each question: `model_answer` |
| 12 | `lesson-reflection` | Lesson Reflection | english | `lesson-reflection` | `prompts` | none: a reflection, not graded |

The 8 English steps are the steps with kind `english`. The 4 inquiry steps are Investigate, Record Data, Explain, and Apply. Five English sections are not in the Science shape: `deep-reading-notes`, `collect-sentences`, `short-answer`, `sentence-practice`, and `writing-practice`.

**[PM] Mapping default.** "Before You Explore" is the Science form of "Before You Read". The Q-WB-10 record does not name the 8 English steps, so this mapping is a default. Reverse it by naming other steps.

## Functional Requirements

### (a) The Science lesson shape in the workbook schema

- Add to `dashboard/lib/workbook-schema.ts`, as additions only: `SCIENCE_STEP_IDS` (the 12 ids in the order above), `SCIENCE_STEP_KIND` (a map from each id to its kind), `BilingualSchema`, `InquiryAnswerSchema`, one schema for each step, `ScienceLessonSchema`, and the type `ScienceLesson`. Add JSDoc to each exported item.
- `ScienceLessonSchema` has `lesson_shape: "science-12"`, `lesson_number`, `lesson_title` (bilingual), `grade` (3), `indicator` (a node id), `steps` (exactly 12 entries, in the fixed order, each with its id, number, kind, title, `objectives`, and its own fields), and `pictures`.
- **Answer references (review F2).** Each graded item has an explicit reference:
  - Step 7: each question has `answer_option_id`. It equals the `id` of one option of that question.
  - Step 9: each match item has an `id`. The step has `definition_order`, a permutation of the match item ids. It is the printed order of the definitions column. Each fill item has `answer_word`, an entry of `word_bank`.
  - Step 11: each question has `model_answer` (bilingual).
  - Steps 5, 6, 8, and 10: `answer` is `{ kind: "model", text }` with a bilingual `text`, or `{ kind: "open" }` for a task with no single answer.
  - A missing reference fails with the path named. A reference that points to nothing fails with the path named.
- `WorkbookLessonSchema`, `LESSON_SECTION_IDS`, and every export that exists today stay unchanged. The diff of the file has no deleted line and no changed line.
- A Primary lesson does not parse as a Science lesson. A Science lesson does not parse as a Primary lesson.
- A step list with a missing step, a duplicate step, a step in the wrong place, a wrong kind, or an unknown step id fails with the path named.
- Field lengths and optional keys that the table does not name stay open. The Red role chooses them and records them in the test file. Review F7 (exact field types) stays as debt for this reason.
- Primary output is unchanged: the diff guard and the Phase 3 hash guard prove it (see Acceptance Criteria).

### (b) Step objectives as Mastery node IDs

- Every step has `objectives`: a list of at least 1 node id. A node id has the grammar `sci.<segment>(.<segment>)+`. A segment has lowercase letters, digits, and hyphens. The code does not name a release.
- Each id must exist in the release snapshot. Allowed kinds: `skill`, `concept`, `standard`, `content_group`. The kind `domain` fails with the id named (review F7).
- The snapshot is a JSON file. It holds the label, the source pins, the sha256 of the knowledge-space file, and for each node the id, the kind, and the generic English title. It holds no Thai text and no indicator text.
- The real snapshot is internal (publication rule). Default path: `~/Desktop/handoff/science-p3-b1/snapshot/sci-th-primary-20261203-r01.snapshot.json`. Unlike `reading-key.ts` (F15), the code does not import the snapshot. It loads the file from a path argument (`--snapshot`). Public tests build a synthetic snapshot in a temporary folder.
- A script `dashboard/scripts/science-release-snapshot.ts` writes and verifies the snapshot (read-only on the release):
  - `--write <release dir> --out <file>` writes the snapshot. It refuses an `--out` path inside the repository.
  - `--verify <release dir> --snapshot <file>` exits 1 when the sha256 or the id list differs. It exits 0 when both match.
  - It prints ASCII labels only: ok or differs, counts, and sha256 values. It prints no title and no Thai.
- The lesson holds `indicator = sci.th-primary.indicator.1-2.p3.1`. At least one step tags it.
- Default tag map for lesson 1. All 12 steps tag the indicator. Steps 5, 6, and 8 also tag `sci.th-primary.process-term.describe`. Step 12 also tags `sci.standard.th2560.1-2`. The Phase 2 writer may adjust this map and must record the reason.
- **Gap (F12).** The release has no strand 1 vocabulary node. The Key Vocabulary and Vocabulary Practice steps tag the indicator, and the words stay untagged. The PM sends the request for strand 1 vocabulary nodes to Mastery as a handoff (default).

### (c) Bilingual, Thai-first text fields

- A bilingual field is `{ th, en }`. In print, `th` comes first and `en` comes second.
- `en` is non-empty text with 0 Thai characters (U+0E00 to U+0E7F).
- `th` is either Thai text or a slot marker. A slot marker has the form `[TH: <English hint>]`. The hint is 1 to 80 characters, has no `]`, and has 0 Thai characters.
- In every file that this track commits or keeps in the internal folder, every `th` is a slot marker. The repository holds 0 Thai characters from this track. A test builds Thai text from code points in memory.
- A `th` value that is empty, or plain English without the marker form, fails the schema.
- The checker lists every slot with its path, its hint, and its English text. Daniel's Thai draft uses this list (see (f)). The list is internal, because the English text is the tagged lesson.
- The article follows D5 (F6): the article is English, and the `th` of each paragraph is the Thai support line.

### (d) Lesson 1 as a package that compiles to a print PDF

- The package file (default path): `~/Desktop/handoff/science-p3-b1/package/s01.json`. It is outside the repository (publication rule) and outside `primary/`, so Tutor Advantage does not import it (F15).
- The package wraps one `ScienceLesson` and adds `meta` (book, lesson number, title, grade, release label, the indicator id), a release pin (label and the sha256 of the knowledge-space file), and `approval` (each part defaults to `draft`). `LessonPackageSchema` and `lib/lesson-package/schema.ts` stay unchanged. Science has its own package schema in `dashboard/lib/science/`.
- The package check also confirms: `meta.indicator` equals `lesson.indicator`; at least one step tags it; the release pin equals the snapshot label and sha256 (review F7).
- Lesson 1 teaches the topic in the section above. The style set here is the style of the book. Defaults, as warnings in the checker and not as failures: 8 key words; 4 article paragraphs of 35 to 60 words; 4 multiple-choice questions with 3 options; 8 match items and 4 fill items; 3 language questions; 3 reflection prompts; 3 pictures; a `definition_order` that equals the identity order.
- The Investigate step uses safe classroom materials and one safety line. It collects information from the class (a survey or an observation), because the indicator says "using information collected".
- Pictures are placeholders. A picture entry has a slot id, a step, a bilingual caption, and an English `forge_brief` for the later Forge asset. It has no `file`. The print shows a labeled box. No image file and no paid generation is part of this track.
- **Answer key (review F2).** The last page prints from the answer references. Step 7 prints the letter of the correct option for each question. Step 9 prints the letter of each match item, derived from `definition_order`, and the fill words in item order. Step 11 prints the model answers. Steps 5, 6, 8, and 10 print the model answer, or "Answers vary" for the flag `open`. A test proves that the printed key equals the references, and that a changed reference changes the printed key. A package with a missing reference fails the package check.
- **Print shell (review F3).** The renderer reuses the print wrapper (`wrapSingleLessonDocument`), the style functions, and `renderPagedPdf` (F16). It does not reuse `primary_template.html` (F21). Science gets its own lesson markup: the partial group `science` in `dashboard/templates/partials/science/` with 12 partials, and a Science shell. The shell has the Science Advantage brand in its header and no translation section. The renderer passes an explicit `pageSize` of 210mm 285mm. It passes `null` as the wrapper answer key and appends the Science key section to the lesson HTML. Default: an isolated Handlebars environment, so no Primary partial changes. Green may choose another way that leaves the Primary output unchanged, and records why.
- **Document title (review F10).** The wrapper writes the title `Reading Advantage Workbook - <series>` (`workbook-document-wrapper.ts:45`, `document-wrapper/utils.ts:36-37`). The Science renderer replaces the `<title>` element, so the HTML title and the PDF `Title` read `Science Advantage ...`. A test pins the exact string.
- A script `dashboard/scripts/print/make-science-lesson-pdf.ts` (default name) builds the Chrome PDF from the package. `make-pdfx.ts` converts it to PDF/X-1a. The page is 210 x 285 mm, as the Primary book page (F16). The answer key is on the last page.
- The print uses the `chibi-quest` look (F6, F18). **[PM]** Default; the PM can switch to `classic` before Phase 3.
- Print files go to `~/Desktop/print-ready/science/`. They do not go into the repository.
- The render tests check body and answer content, not only headings. They check that the Science render has no `Primary Advantage` string and no `translation-section` element.

### (e) One look check

- One look check runs after the PDF/X-1a file passes. A Claude review role renders every page to an image (default 110 dpi) and looks at each page with the checklist below. The result goes to `measure/runs/science_p3_book1_lesson1_20261204/look-check.md`. The result holds findings by page and step number. It holds no lesson text and no real node id.
- Checklist: the 12 steps in order with the right numbers; no clipped or overlapping text; every placeholder box has its label; every write-in area is large enough to write in; the Thai slot markers are visible and in front of the English; the answer key is last.
- Only a wrong-output finding blocks (a missing or misplaced step, clipped text, a wrong number). Other findings go to `measure/tech-debt.md`.
- **[PM]** Default: the look check is a vision pass by a review role. Daniel does not check it.

### (f) Thai draft for Daniel (Thai gate) and hand-off

- A Claude route drafts Thai for each slot of lesson 1. No other route reads or writes it.
- The draft goes to a hand-off folder outside the repository: `~/Desktop/handoff/science-p3-b1-l1-thai-<date>/`. It holds a check sheet (slot path, English text, Thai draft) and a `MANIFEST.txt` with sha256 values.
- The folder goes to Drive. One Google Task for Daniel carries the Drive link (the pattern of F19). The Task is a `[b] deferred:thai` line in the plan. The card goes on without waiting.
- Applying Daniel's Thai to the package slots is a later card. **[PM]** Default: the PM names it after his answer.
- The hand-off to the PM carries: the request for strand 1 vocabulary nodes, the PDF path and sha256, the license question, and the "facts changed" list. The lesson and the snapshot go public only after the PM records the license answer.

## Non-Goals

- Thai text in the repository beyond the marked slots. A draft for Daniel lives outside the repository.
- Paid generation of any kind: images, speech, music, or text. Forge Science assets.
- Lessons 2 to 14 of Book 1, Book 2 (P4), and the other subjects.
- The app import, the injector, tags export, Tutor Advantage import, and the Primary app.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, or the Primary package schema.
- A cover, a book wrapper (title page, contents, glossary, certificate), a teacher book, and a digital twin for Science.
- A new text-profile or CEFR rule for Science.
- Publication of the real release snapshot, the real node tags, or the tagged lesson package before the license answer.

## Non-Functional Requirements

- **Primary unchanged:** the Primary output is unchanged from the base. The protected code and input paths show no diff from the track base. The Phase 3 hash guard compares the print HTML of every real lesson.
- **Determinism:** the same package gives the same PDF text and the same page count. `PRINT_COMPILE` renders twice and compares them. If the second render is not cheap, the check goes to `measure/tech-debt.md`.
- **No new npm dependency.**
- **No Thai in committed files:** every committed file has a Thai count of 0. A control file proves the grep works.
- **No release data in the public repository:** tracked files outside `measure/` hold no real node id, title, or label. `RELEASE_LEAK_CHECK` proves it.
- **Read-only on other repositories:** the release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

- [ ] `SCIENCE_STEP_IDS` holds the 12 ids in the table order. `SCIENCE_STEP_KIND` maps each of the 12 ids to the kind in the table. The shape tests pass: a valid lesson parses; a missing, duplicate, misplaced, or unknown step fails.
- [ ] `SCHEMA_DIFF_GUARD` passes: `git diff --numstat <track_base_sha> HEAD -- dashboard/lib/workbook-schema.ts` shows 0 deleted lines. The protected Primary code, templates, partials, `lib/lesson-package`, and the real lesson inputs show no diff from the track base.
- [ ] `PRIMARY_GUARD` gives `real_mismatch` 0 and `real_errors` 0 at the end of Phase 3, and its changed-hash control gives a different hash.
- [ ] A Primary lesson fixture does not parse with `ScienceLessonSchema`. A Science lesson fixture does not parse with `WorkbookLessonSchema`.
- [ ] A `th` value that is empty or plain English fails. A slot marker passes. An `en` value with a Thai character fails.
- [ ] Every graded item has an answer reference. A missing or dangling reference fails the schema and the package check. The printed answer key equals the references (a test).
- [ ] The synthetic snapshot tests pass, in the public suite. `--verify` exits 1 for a changed id list or sha256, and `--write` refuses a path inside the repository.
- [ ] `RELEASE_VERIFY` exits 0 for the real snapshot in the orchestrator environment.
- [ ] Every step of lesson 1 holds at least 1 node id. Every id is in the snapshot. The kind `domain` and an unknown id fail and name the id. `meta.indicator` equals `lesson.indicator`, and at least 1 step tags it.
- [ ] `PACKAGE_CHECK` on the internal `s01.json` exits 0 with 0 FAIL. Labels: `steps 12`, `unknown_ids 0`, `thai_chars 0`, and `slots` equal to the number of bilingual fields.
- [ ] The print of lesson 1 shows the 12 steps in order with numbers 1 to 12, a placeholder box for each picture, the slot markers before the English, and the answer key on the last page. It has the Science Advantage brand, no `Primary Advantage` string, and no translation section.
- [ ] `make-pdfx.ts --check` exits 0 on the PDF/X-1a file. `pdfinfo` shows 210 x 285 mm within 2 pt. `pdffonts` shows no Type 3 font and every font embedded. The repeat render has equal text and page count, or the check is in `measure/tech-debt.md`.
- [ ] The look check result file exists and lists every page. It has 0 blocking findings, or the blocking findings are fixed and the check ran again on the fixed file.
- [ ] The hand-off folder and one Google Task for the Thai draft exist, or the Task is recorded as `[b] deferred:thai` with its reason. The Thai count of every committed file is 0.
- [ ] `RELEASE_LEAK_CHECK` passes at the end of each phase and before the push.
- [ ] `PROJECT_TESTS` (the full suite, no `--exclude`), `PROJECT_TSC`, and `PROJECT_LINT` (equal to the base list) pass at the end of each phase.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold at most 50 lines each and 0 Thai characters.

## Open questions for the PM (each has a default)

1. **Step list and the 8 English steps (F5).** Default: the D3 list, with the mapping in the table above.
2. **Print look.** Default: `chibi-quest`.
3. **Package folder.** Default: `~/Desktop/handoff/science-p3-b1/package/`, outside the repository and outside `primary/` (Option A). After the license answer, the PM can name a folder in the repository, for example `content/science/p3-book-1/`, outside `primary/`.
4. **License and publication (F10, review F1).** May Workbooks publish the pinned release ids, kinds, generic English titles, and the real lesson tags before the license answer is recorded? Default, Option A: no. The real snapshot, the real node tags, and the tagged lesson package stay outside the public repository. Public tests use synthetic ids. The lesson goes public after the PM records the license answer. Option B: the PM names the exact fields that may go public. The track files in `measure/` name one indicator id as a pin and a few node ids. Default: they stay. The PM can order a redaction before the push.
5. **Look check.** Default: a vision pass by a review role, with no check by Daniel.
6. **Strand 1 vocabulary nodes (F12).** Default: the PM sends Mastery a request through the handoff channel (what, why, done when, date needed).
7. **After Daniel's Thai pass.** Default: a small follow-up card that applies the Thai to the slots.
8. **Push.** The done-when names "pushed". The roles of this track do not push. The orchestrator runs `RELEASE_LEAK_CHECK`, then safe-push after the closeout. The push holds code, schema, checker, partials, and synthetic tests, and no real release data.
