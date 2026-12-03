# Track: Science Advantage P3 Book 1, the Science lesson shape and lesson 1

Author: claude-agent/sonnet, track setup, 2026-12-04. Source: PM assignment of 2026-12-03 23:45.

## Overview

Science Advantage needs its own lesson shape in the workbook schema. The strategy says this shape is decided once, before the first non-English book is authored (F1). Workbooks writes lesson 1 of each subject book first, so the style is fixed once (F3). Science goes first (F3).

This track does three things:

1. It adds the Science lesson shape of 12 steps to `dashboard/lib/workbook-schema.ts`. Eight steps come from the English lesson. Four steps are inquiry steps (F2, F5). The Primary shape stays unchanged.
2. It tags each step to node IDs of the Mastery release `sci-th-primary-20261203-r01` (F7 to F11).
3. It writes lesson 1 of Science Advantage P3 Book 1 as a lesson package. The package compiles to a print PDF (PDF/X-1a) with placeholder pictures. Thai slots stay marked.

The lesson text is English. Thai is a marked slot in every field. Any Thai draft goes to Daniel as one Google Task with a Drive link. The card does not wait for his answer.

## Facts and sources

Each fact has a path and a line. Paths that start with `../` are read-only sources in other repositories. Nothing in this track writes there.

| Id | Fact | Source |
|---|---|---|
| F1 | A non-English lesson needs its own shape in the workbook schema. The decision is made once, before the first such book is authored. | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:106` |
| F2 | Science Advantage row: P3 Book 1 and P4 Book 1. Lesson shape: 12 steps, 8 from the English lesson plus 4 inquiry steps. Graph objectives: Thai 2560 science indicators, process skills, science vocabulary. Language: bilingual, Thai-first, with an English-first switch per school. Demo-ready by 2027-01-22. Print order by 2027-03-26. All dates are internal except the 2027 school year (line 112). | `../advantage-pr/08-strategy/product-strategy-2026-2027.md:116` and `:112` |
| F3 | The workbooks lane writes lesson 1 of each book first, so the style is fixed once. The order is Science, then Math, then Zhongwen. The Science stop rule date is 2027-01-15. | `../reading-advantage-monorepo/measure/subject-programs-2027-capacity.md:41`, `:49`, `:51` |
| F4 | Q-WB-10 is RESOLVED, Daniel, 2026-10-06: "all recommendations approved". (a) Science lesson shape is 12 steps. (b) Objective sets are Thai 2560 science indicators. (c) First titles are Science P3 Book 1 and P4 Book 1. The record does not name the 12 steps. | `../advantage-pr/99-archive/open-questions-resolved.md:462-464`; applied in `../advantage-pr/OPEN-QUESTIONS.md:1311` |
| F5 | The 12 step names are in decision D3: 1 Before You Explore, 2 Key Vocabulary, 3 Read the Article, 4 Collect Vocabulary, 5 Investigate, 6 Record Data, 7 Comprehension Check, 8 Explain, 9 Vocabulary Practice, 10 Apply, 11 Language Questions, 12 Lesson Reflection. D3 says: "Eight steps reuse the English shape; four add inquiry. The workbooks session confirms the final list and the schema fields." All items were approved as recommended on 2026-10-06 (night). | `../reading-advantage-monorepo/measure/tracks/science_advantage_relaunch_20261006/decisions.md:9` and `:3`; approval record `science_advantage_relaunch_20261006/plan.md:16` |
| F6 | D5: bilingual, Thai-first instructions, English science vocabulary, and an English article with Thai support. D12: Science uses the Chibi Quest skin with a science scene set. Workbooks gives the lesson shape fields in `workbook-schema.ts` and lesson 1 of each book. | `decisions.md:11`, `decisions.md:18`, `decisions.md:24` (same folder as F5) |
| F7 | The Mastery release folder is `~/Desktop/mastery-advantage/science/th-primary/versions/sci-th-primary-20261203-r01/`. It holds `MANIFEST.txt`, `id-map.json`, `sci-th-primary-knowledge-space.json`, and `source-notice.txt`. Label `sci-th-primary-20261203-r01`. The MANIFEST names source commit `3de4dda0`. Release commit `4b97811`. Read at setup: `origin/main` is `c862e275` ("docs(measure): record the science_th_p3_p4_domain_20261203 closeout"). | `MANIFEST.txt:4-5`; `source-notice.txt:8`; `git -C ~/Desktop/mastery-advantage log -1 origin/main` |
| F8 | The four files of the release have the same git blob ids at `origin/main` `c862e275` and in the work tree. The sha256 values match the MANIFEST: `id-map.json` `5cac3949...`, knowledge space `beb00b7d...`, `source-notice.txt` `b878b151...`. The local Mastery `HEAD` is `7b5089e8`, one commit ahead of `origin/main`. That commit does not touch `science/th-primary` (the diff against `origin/main` is empty). | `MANIFEST.txt:1-3`; setup check with `git hash-object`, `git ls-tree origin/main`, and `sha256sum` |
| F9 | The knowledge space holds 116 nodes (46 skill, 41 concept, 20 content_group, 8 standard, 1 domain) and 191 edges. The id map holds 99 entries. Edge types: `contains`, `aligned_to_standard`, `supports`, `prerequisite_for`. | `sci-th-primary-knowledge-space.json` (`nodes`, `edges`); `id-map.json` (`entries`) |
| F10 | The release limits its use: "internal until the PM records the license answer". Vocabulary nodes cover glossary part B (technology terms) only. The classic named set of science process skills is deferred. | `source-notice.txt:5`, `:4`, `:3` |
| F11 | Strands are the content groups `sci.th-primary.strand.1` to `.4`: 1 biological science, 2 physical science, 3 earth and space science, 4 technology. The P3 rows are 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, and 4.2 (7 rows, 25 indicators). The release has no standard 1.1. The first P3 indicator in strand order is `sci.th-primary.indicator.1-2.p3.1` (code "1.2 P3/1", source page 25 of S1). It is also the first grade-3 skill in file order. | `sci-th-primary-knowledge-space.json` (`metadata.strand`, `metadata.grade`, `metadata.number`) |
| F12 | The first P3 indicator has these edges. `contains` from `sci.th-primary.row.1-2.p3`. `aligned_to_standard` to `sci.standard.th2560.1-2` (reviewed). `supports` from `sci.th-primary.process-term.describe` (status draft, derived, basis SR-LEADVERB). Its `vocabularyIds` list is empty. No strand 1 vocabulary node exists. | `sci-th-primary-knowledge-space.json` (`edges`) |
| F13 | The English lesson in code has 13 sections, not 8. `LESSON_SECTION_IDS` lists the 13 ids and two activity ids. `WorkbookLessonSchema` has no shape key. "8 steps of the English lesson" is a D3 term. | `dashboard/lib/workbook-schema.ts:75-81`, `:83-136` |
| F14 | The Primary print template has 13 partials, one for each section. Their first lines are comments such as `STEP 1: Introduction`. The renderer registers the partial groups `primary`, `secondary`, and `shared`, and it picks the template by `WorkbookType` (`'primary' | 'secondary'`). | `dashboard/templates/partials/primary/*.html:1`; `dashboard/lib/template-renderer.ts:12`, `:27-45`, `:62-85`, `:382` |
| F15 | A lesson package wraps one lesson. `meta.program` is `primary` or `reading`. Objective ids pass a reading key. The reading key is a committed snapshot of a published Mastery file, so a new id needs a new snapshot and no code change. The package folder `content/primary/` stays out of `primary/`, because Tutor Advantage imports every folder in `primary/`. | `dashboard/lib/lesson-package/schema.ts:16-20`, `:58`, `:264-288`; `dashboard/lib/lesson-package/reading-key.ts:1-27`; `content/primary/README.md` ("Keep this folder out of `primary/`") |
| F16 | The print path today: `make-book-pdf.ts` makes the Chrome PDF of a book on the page 210 x 285 mm. `make-lesson-pdfs.ts` makes an A4 lesson PDF with the answer key on the last page. `make-pdfx.ts` converts to PDF/X-1a and checks it (PDF 1.3, output intent, TrimBox, no Type 3 font, every font embedded, no page that became one image). | `dashboard/scripts/print/make-book-pdf.ts:12-28`; `dashboard/scripts/print/make-lesson-pdfs.ts:11-31,42`; `dashboard/scripts/print/make-pdfx.ts:7-35` |
| F17 | Print PDF rules: use static OFL faces, solid colors, SVG icons, and no transparency. Check each print PDF with `make-pdfx.ts`. A look CSS can need `!important`, so check the rendered pages. Prove an old look unchanged with a sha256 snapshot of every print output. | `measure/lessons-learned.md:18-19`; precedent `measure/tracks/primary_v2_look_20261020/plan.md:31` |
| F18 | Looks are `classic` and `chibi-quest`. A new Primary project without a `look` takes `chibi-quest`. | `dashboard/lib/look.ts:7-17`, `:58-60` |
| F19 | A non-Claude role must not see Thai text. A non-Claude role that can touch a week file runs its Thai filter first. Prior tracks hand Thai to Daniel as a hand-off folder with a `MANIFEST.txt`, then one Google Task. | `AGENTS.md` ("Thai filter first"); example `measure/archive/storytime_l2_unit2_20261106/plan.md:254` |
| F20 | The previous track proved "no change to the old output" with a before-and-after render of every real lesson from `git archive <phase_base_sha>`. | `measure/archive/advanced_layout_component_customization_20260408/test-strategy.md:591` (section 6.7) |

### The first P3 indicator

The indicator is `sci.th-primary.indicator.1-2.p3.1`. The spec writer read its Thai text in the release file and paraphrases it here in English. The Phase 2 writer reads the source again and does not rely on this paraphrase.

- Indicator 1.2 P3/1: describe what humans and animals need to live and grow, using information that the class collects.
- Core content of the row: humans and animals need food, water, and air to live and grow. Food helps the body grow and stay strong. Water helps the body work. Air is for breathing.
- Process term `describe`: give details of an event or a thing to other people by speaking or writing.
- Lesson 1 topic (default): what humans and animals need to live and grow.

The other indicators of the row (P3/2 to P3/4: caring for self and animals, animal life cycles) belong to later lessons. They are out of scope here.

## The 12 steps (default list, F5)

D3 says the workbooks session confirms the final list. This spec confirms the D3 list as the default. The PM can change a name before Phase 1 Green. The step ids are kebab-case, as in `LESSON_SECTION_IDS`.

| No. | Step id | Title | Kind | English section id it reuses | Fields of the step |
|---|---|---|---|---|---|
| 1 | `before-you-explore` | Before You Explore | english | `before-you-read` | `question`, `prediction_prompt` |
| 2 | `key-vocabulary` | Key Vocabulary | english | `key-vocabulary` | `words` (word, definition) |
| 3 | `read-the-article` | Read the Article | english | `read-the-article` | `paragraphs` |
| 4 | `collect-vocabulary` | Collect Vocabulary | english | `collect-vocabulary` | `prompt`, `rows` |
| 5 | `investigate` | Investigate | inquiry | none (new) | `materials`, `safety`, `procedure` |
| 6 | `record-data` | Record Data | inquiry | none (new) | `mode` (table or drawing), `columns`, `rows` |
| 7 | `comprehension-check` | Comprehension Check | english | `comprehension-check` | `questions` (question, options) |
| 8 | `explain` | Explain | inquiry | none (new) | `claim_frame`, `evidence_frame`, `reasoning_frame` |
| 9 | `vocabulary-practice` | Vocabulary Practice | english | `vocabulary-practice` | `match`, `fill`, `word_bank` |
| 10 | `apply` | Apply | inquiry | none (new) | `question` |
| 11 | `language-questions` | Language Questions | english | `language-questions` | `questions` |
| 12 | `lesson-reflection` | Lesson Reflection | english | `lesson-reflection` | `prompts` |

The 8 English steps are the steps with kind `english`. The 4 inquiry steps are Investigate, Record Data, Explain, and Apply. Five English sections are not in the Science shape: `deep-reading-notes`, `collect-sentences`, `short-answer`, `sentence-practice`, and `writing-practice`.

**[PM] Mapping default.** "Before You Explore" is the Science form of "Before You Read". The Q-WB-10 record does not name the 8 English steps, so this mapping is a default. Reverse it by naming other steps.

## Functional Requirements

### (a) The Science lesson shape in the workbook schema

- Add to `dashboard/lib/workbook-schema.ts`, as additions only: `SCIENCE_STEP_IDS` (the 12 ids in the order above), `SCIENCE_STEP_KIND` (the kind of each id), `BilingualSchema`, one schema for each step, `ScienceLessonSchema`, and the type `ScienceLesson`. Add JSDoc to each exported item.
- `ScienceLessonSchema` has `lesson_shape: "science-12"`, `lesson_number`, `lesson_title` (bilingual), `grade` (3), `indicator` (a node id), `steps` (exactly 12 entries, in the fixed order, each with its id, number, kind, title, `objectives`, and its own fields), and `pictures`.
- `WorkbookLessonSchema`, `LESSON_SECTION_IDS`, and every export that exists today stay unchanged. The diff of the file has no deleted line and no changed line.
- A Primary lesson does not parse as a Science lesson. A Science lesson does not parse as a Primary lesson.
- A step list with a missing step, a duplicate step, a step in the wrong place, a wrong kind, or an unknown step id fails with the path named.
- Primary output is byte-equal to the base for every real lesson file (the guard, see Acceptance Criteria).

### (b) Step objectives as Mastery node IDs

- Every step has `objectives`: a list of at least 1 node id.
- Each id must exist in the release `sci-th-primary-20261203-r01`. Allowed kinds: `skill`, `concept`, `standard`, `content_group`.
- The repository holds a committed snapshot of the release, in the pattern of `reading-key.ts` (F15). Path (default): `dashboard/lib/science/sci-th-primary-20261203-r01.snapshot.json`. It holds the label, the source pins, the sha256 of the knowledge-space file, and for each node the id, the kind, and the generic English title. It holds no Thai text and no indicator text.
- A script `dashboard/scripts/science-release-snapshot.ts` makes the snapshot and verifies it against the live release folder (read-only on the release). A verify run exits 1 when the sha256 or the id list differs.
- The lesson holds `indicator = sci.th-primary.indicator.1-2.p3.1`. At least one step tags it.
- Default tag map for lesson 1. All 12 steps tag the indicator. Steps 5, 6, and 8 also tag `sci.th-primary.process-term.describe`. Step 12 also tags `sci.standard.th2560.1-2`. The Phase 2 writer may adjust this map and must record the reason.
- **Gap (F12).** The release has no strand 1 vocabulary node. The Key Vocabulary and Vocabulary Practice steps tag the indicator, and the words stay untagged. The PM sends the request for strand 1 vocabulary nodes to Mastery as a handoff (default).

### (c) Bilingual, Thai-first text fields

- A bilingual field is `{ th, en }`. In print, `th` comes first and `en` comes second.
- `en` is non-empty text with 0 Thai characters (U+0E00 to U+0E7F).
- `th` is either Thai text or a slot marker. A slot marker has the form `[TH: <English hint>]`. The hint is 1 to 80 characters, has no `]`, and has 0 Thai characters.
- In every file that this track commits, every `th` is a slot marker. The repository holds 0 Thai characters from this track.
- A `th` value that is empty, or plain English without the marker form, fails the schema.
- The checker lists every slot with its path, its hint, and its English text. Daniel's Thai draft uses this list (see (f)).
- The article follows D5 (F6): the article is English, and the `th` of each paragraph is the Thai support line.

### (d) Lesson 1 as a package that compiles to a print PDF

- The package file (default path): `content/science/p3-book-1/s01.json`. It is outside `primary/`, so Tutor Advantage does not import it (F15).
- The package wraps one `ScienceLesson` and adds `meta` (book, lesson number, title, grade, release label, the indicator id), a release pin, and `approval` (each part defaults to `draft`). `LessonPackageSchema` and `lib/lesson-package/schema.ts` stay unchanged. Science has its own package schema in `dashboard/lib/science/`.
- Lesson 1 teaches the topic in the section above. The style set here is the style of the book. Defaults, as warnings in the checker and not as failures: 8 key words; 4 article paragraphs of 35 to 60 words; 4 multiple-choice questions with 3 options; 8 match items and 4 fill items; 3 language questions; 3 reflection prompts; 3 pictures.
- The Investigate step uses safe classroom materials and one safety line. It collects information from the class (a survey or an observation), because the indicator says "using information collected".
- Pictures are placeholders. A picture entry has a slot id, a step, a bilingual caption, and an English `forge_brief` for the later Forge asset. It has no `file`. The print shows a labeled box. No image file and no paid generation is part of this track.
- A script `dashboard/scripts/print/make-science-lesson-pdf.ts` (default name) builds the Chrome PDF from the package. `make-pdfx.ts` converts it to PDF/X-1a. The page is 210 x 285 mm, as the Primary book page (F16). The answer key is on the last page.
- The print uses the `chibi-quest` look (F6, F18). **[PM]** Default; the PM can switch to `classic` before Phase 3.
- The renderer reuses the Primary print shell and CSS. Science gets its own partial group `science` with 12 partials. The Primary templates and the 13 Primary partials stay unchanged. The mechanism is a default. Green may choose another way that leaves the Primary output byte-equal, and records why.
- Print files go to `~/Desktop/print-ready/science/`. They do not go into the repository.

### (e) One look check

- One look check runs after the PDF/X-1a file passes. A review role renders every page to an image (default 110 dpi) and looks at each page with the checklist below. The result goes to `measure/runs/science_p3_book1_lesson1_20261204/look-check.md`.
- Checklist: the 12 steps in order with the right numbers; no clipped or overlapping text; every placeholder box has its label; every write-in area is large enough to write in; the Thai slot markers are visible and in front of the English; the answer key is last.
- Only a wrong-output finding blocks (a missing or misplaced step, clipped text, a wrong number). Other findings go to `measure/tech-debt.md`.
- **[PM]** Default: the look check is a vision pass by a review role. Daniel does not check it.

### (f) Thai draft for Daniel (Thai gate)

- A Claude route drafts Thai for each slot of lesson 1. No other route reads or writes it.
- The draft goes to a hand-off folder outside the repository: `~/Desktop/handoff/science-p3-b1-l1-thai-<date>/`. It holds a check sheet (slot path, English text, Thai draft) and a `MANIFEST.txt` with sha256 values.
- The folder goes to Drive. One Google Task for Daniel carries the Drive link (the pattern of F19). The Task is a `[b] deferred:thai` line in the plan. The card goes on without waiting.
- Applying Daniel's Thai to the package slots is a later card. **[PM]** Default: the PM names it after his answer.

## Non-Goals

- Thai text in the repository beyond the marked slots. A draft for Daniel lives outside the repository.
- Paid generation of any kind: images, speech, music, or text. Forge Science assets.
- Lessons 2 to 14 of Book 1, Book 2 (P4), and the other subjects.
- The app import, the injector, tags export, Tutor Advantage import, and the Primary app.
- A change to the Primary lesson shape, the Primary templates, the Primary partials, or the Primary package schema.
- A cover, a book wrapper (title page, contents, glossary, certificate), a teacher book, and a digital twin for Science.
- A new text-profile or CEFR rule for Science.

## Non-Functional Requirements

- **Primary unchanged:** the Primary output is byte-equal to the base. The guard runs at the end of Phase 1 and again at the end of Phase 3.
- **Determinism:** the same package gives the same PDF text and the same page count.
- **No new npm dependency.**
- **No Thai in committed files:** every committed file has a Thai count of 0. A control file proves the grep works.
- **Read-only on other repositories:** the release folder is read, never written.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.

## Acceptance Criteria

Each item has a command or a test in `plan.md`.

- [ ] `SCIENCE_STEP_IDS` holds the 12 ids in the table order. `SCIENCE_STEP_KIND` marks 8 `english` and 4 `inquiry`. The shape tests pass: a valid lesson parses; a missing, duplicate, misplaced, or unknown step fails.
- [ ] `git diff --numstat <phase_base_sha> HEAD -- dashboard/lib/workbook-schema.ts` shows 0 deleted lines. The Primary templates, the 13 Primary partials per group, and `lib/lesson-package/schema.ts` show no diff.
- [ ] `PRIMARY_GUARD` gives `real_mismatch` 0 and `real_errors` 0 at the end of Phase 1 and Phase 3.
- [ ] A Primary lesson fixture does not parse with `ScienceLessonSchema`. A Science lesson fixture does not parse with `WorkbookLessonSchema`.
- [ ] A `th` value that is empty or plain English fails. A slot marker passes. An `en` value with a Thai character fails.
- [ ] The snapshot verify run against `sci-th-primary-20261203-r01` exits 0. A changed id list or sha256 exits 1.
- [ ] Every step of lesson 1 holds at least 1 node id. Every id is in the snapshot. At least 1 step tags `sci.th-primary.indicator.1-2.p3.1`. An unknown id fails and names the id.
- [ ] `PACKAGE_CHECK` on `content/science/p3-book-1/s01.json` exits 0 with 0 FAIL. Labels: `steps 12`, `unknown_ids 0`, `thai_chars 0`, and `slots` equal to the number of bilingual fields.
- [ ] The print of lesson 1 shows the 12 steps in order with numbers 1 to 12, a placeholder box for each picture, the slot markers before the English, and the answer key on the last page.
- [ ] `make-pdfx.ts --check` exits 0 on the PDF/X-1a file. `pdfinfo` shows 210 x 285 mm within 2 pt. `pdffonts` shows no Type 3 font and every font embedded.
- [ ] The look check result file exists and lists every page. It has 0 blocking findings, or the blocking findings are fixed and the check ran again on the fixed file.
- [ ] The hand-off folder and one Google Task for the Thai draft exist, or the Task is recorded as `[b] deferred:thai` with its reason. The Thai count of every committed file is 0.
- [ ] `PROJECT_TESTS` (the full suite, no `--exclude`), `PROJECT_TSC`, and `PROJECT_LINT` (equal to the base list) pass at the end of each phase.
- [ ] `measure/tech-debt.md` and `measure/lessons-learned.md` hold at most 50 lines each and 0 Thai characters.

## Open questions for the PM (each has a default)

1. **Step list and the 8 English steps (F5).** Default: the D3 list, with the mapping in the table above.
2. **Print look.** Default: `chibi-quest`.
3. **Package folder.** Default: `content/science/p3-book-1/`, outside `primary/`.
4. **Release snapshot in a public repository (F10).** Default: ids, kinds, and generic English titles only. No Thai, no indicator text. The PM can veto until the license answer is recorded.
5. **Look check.** Default: a vision pass by a review role, with no check by Daniel.
6. **Strand 1 vocabulary nodes (F12).** Default: the PM sends Mastery a request through the handoff channel (what, why, done when, date needed).
7. **After Daniel's Thai pass.** Default: a small follow-up card that applies the Thai to the slots.
8. **Push.** The done-when names "pushed". The roles of this track do not push. The orchestrator runs safe-push after the closeout.
