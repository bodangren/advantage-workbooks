# Test strategy: Science Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Track: `science_p3_book1_lessons_2_14_20261205`. Written 2026-12-05. Revised 2026-12-05 after the plan check of `e077ab8a`, which found two wrong-output defects, and after the PM decision of 2026-12-05, which shelved the card behind a look pick. Reopened and revised 2026-12-07 by the strategy role, after the PM took the card off the shelf at 09:35 ICT. Runner: Vitest 5.1 in `dashboard/`. This file covers the shared harness of Phase 1 (section 3), the new look and the indicator order of Phase 2 (section 5), and the per-lesson checks of every lesson task (section 4).

The PM light gates apply (PM card of 2026-12-05 04:05, plan.md line 3). One Red/Green round for the shared harness, then one content task per lesson with its package check, print compile and look check, one review pass at the end of the card, and a closeout. Only a wrong-output finding blocks the card. All other findings go to `measure/tech-debt.md`.

The reopening adds one more Red/Green round and one pre-flight task. The new look comes first, because the Science renderer still prints the old look, so a lesson printed today would be wrong.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition: a mutant of section 3.4 or 5.5, or a named control.

## 1. Track facts

### 1.1 Facts

| Item | Value |
|---|---|
| Track and short id | `science_p3_book1_lessons_2_14_20261205`; `science_p3_book1_lessons_2_14` |
| Role base | The parent of the commit that adds this track folder. It predates the strategy commit, so it is not the phase base. |
| Goal | 13 lesson packages of Science Advantage P3 Book 1, in English with the Thai slots marked, each with its package check, print PDF and look check, printed in the new look. |
| Lessons | Lessons 2 to 14. Lesson N takes the Nth P3 indicator in the strand order of the snapshot (`spec.md` F20). |
| Publication | Option A is in force (`spec.md`, the publication rule). The real packages, the topic list, the slot lists and the PDFs stay in `~/Desktop/handoff/science-p3-b1/`. No role of this track pushes. |
| Where real data lives | `~/Desktop/handoff/science-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`). No test reads it. |
| Node id rule | No tracked file of this track holds a real node id and no lesson text. The rule of this card is stronger than the rule of lesson 1. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |
| Routes | Every lesson task is Claude, because a lesson reads the release topic and writes the marked Thai slots. The harness tasks and the new-look tasks are any, because their fixtures are synthetic and ASCII. |
| Plan check | The spec review of `e077ab8a` found two wrong-output defects: the PDF name with a leading zero, and no check of the Nth-indicator rule. This revision fixes both. | `measure/runs/science_p3_book1_lessons_2_14_20261205/spec-review-e077ab8a.json` |
| Card state | The PM replaced this card on 2026-12-05 and took it off the shelf on 2026-12-07 at 09:35 ICT. The card reopens with the new look and the indicator order first. | the dated notes of `plan.md`, Phase 1 and Phase 2 |
| Phase count | 5 phases. Phase 1 landed. Phase 2 is the new look and the order work. Phases 3, 4 and 5 hold the lessons. | `plan.md` |

### 1.2 Phase map, risk, and review applicability

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 The shared lesson harness | medium | The harness is the only automated check of the batch print and look tooling that all 13 lessons use. A batch tool that writes into the repository publishes real lesson data. | Narrow: the output path rule of the batch print script, the image path rule of the look input script, and no real data in a committed file | Yes: the lesson list, the file names, the CLI exit codes and the labels | No separate role. The hostile rows are in Red. | No browser tool. The look check is the visual pass over the page images (`LOOK_CHECK`). |
| 2 The new look and the indicator order | high | The phase changes the printed book of every lesson of the card. A small body type, a grey band or a leaked answer key goes to a printer. It also changes the CLI contract of the batch print script. | Narrow: the CLI argument handling of `--order`, the output path rule, no real data in a committed file, and no answer text in the student document | Yes: the type sizes, the band colours, the picture box, the key placement, the new labels and the exit codes | No separate role. The hostile rows are in Red (the mutants MV1 to MV10 and MB12 to MB16). | No browser tool. The look check of the lesson 1 reprint is the visual pass over the page images (`LOOK_CHECK`). |
| 3 Lessons 2 to 6 | medium | The checker is the only automated gate on the content, and the content has no other oracle. A skipped row passes a wrong lesson. | Narrow: the CLI argument handling, no write by the checker, and no Thai in the output | Yes: the check labels and the exit codes | No separate role. The hostile rows are in Red. | No |
| 4 Lessons 7 to 10 | medium | The same as Phase 3. A wrong lesson in the middle of the book is as wrong as a wrong lesson at the start. | Narrow: the same as Phase 3 | Yes: the same as Phase 3 | No separate role. The hostile rows are in Red. | No |
| 5 Lessons 11 to 14, the memory, the review pass and the closeout | high | A wrong brand, document title or answer key goes to a printer. The memory files and the closeout note leave the machine. | Narrow: the `--out` containment, no node id in the PDF, the one upload of the later Thai card | Yes: the render labels, the title and the CLI exit codes | No separate role. The hostile rows are in Red. | No browser tool. The look check is the visual pass over the page images (`LOOK_CHECK`). |

No phase is `critical`. The track has no auth, no secret, no money, and no database write.

### 1.3 The base state (measured 2026-12-04, HEAD `5ef03827`, `TMPDIR=/home/daniebo/.cache/tmp`)

- **`PROJECT_LINT`**: exit 1, `6 problems (2 errors, 4 warnings)` in 4 files. It is the base list:

| File | Line:col | Level | Rule |
|---|---|---|---|
| `__tests__/plan-level-bank-5-9.test.ts` | 7:58 | warning | `@typescript-eslint/no-unused-vars` (`LEVEL_BOOKS`) |
| `__tests__/quest-cover-template.test.ts` | 1710:15 | warning | `@typescript-eslint/no-unused-vars` (`quest`) |
| `app/review/sheet/[book]/page.tsx` | 55:19 | warning | unused `eslint-disable` directive (`@next/next/no-img-element`) |
| `vitest-jest-dom.d.ts` | 7:13 | error | `@typescript-eslint/no-empty-object-type` |
| `vitest-jest-dom.d.ts` | 7:25 | warning | `@typescript-eslint/no-unused-vars` (`T`) |
| `vitest-jest-dom.d.ts` | 7:59 | error | `@typescript-eslint/no-explicit-any` |

The list is the base of the lint gate of this card. The Storytime card of 2026-12-05 measured the same list at its base (`measure/tracks/storytime_test_flake_20261205/spec.md` F13). The Phase 1 log of this card copies the list and confirms it with one `npm run lint` run.

- **`PROJECT_TSC`**: exit 0 at the base.
- **`PROJECT_TESTS`**: the last full pass is `measure/runs/science_p3_book1_lesson1_20261204/final-acceptance-aa77b34f-r2.json` (2026-12-05, `aa77b34f`): exit 0, 244 test files and 4439 tests passed, in one run, 1002 s. The counts are evidence, not gate values.
- **Leak and Thai greps at the base:** `RELEASE_LEAK_CHECK` is clean outside `measure/`. `THAI_GREP` exits 1 with no output. The node id check of the plan prints nothing over the track folder, because the folder does not exist yet. Section 3.7 replaces that vacuous pass with a `track_files` label.
- Untracked, never staged: `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, and the paths of other tracks.

## 2. Shared rules

- Stage by explicit path.
- A test file that Red wrote does not change between the Red commit and the Green commit.
- At each closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- Fixtures are English, ASCII, and synthetic. The harness holds no id, title, or label of the real release.
- The lesson task template of `plan.md` holds the five steps of every lesson task. The roles of this file hold the checks of each step.
- The internal folder counts of `THAI_GREP` cover `package/`, `topics/` and `slots/`. Every count is 0.
- Every count in a row is read from a labeled line and parsed as a labeled integer. A pattern that matches any digit is banned (A3).

## 3. Phase 1: the shared lesson harness (risk: medium)

Phase 1 holds one Red/Green round for the harness. The harness is the only automated check of the batch print and look tooling that all 13 lessons of the card use. A batch tool that writes into the repository publishes real lesson data. The risk of this phase is `medium`, as section 1.2 holds.

**Scope note 2026-12-05.** The PM replaced this card, because Daniel's look review of the lesson 1 PDF found the pages not engaging enough for a primary science book. The new light card `science_p3_look_20261205` came first. The track was shelved after its Phase 1 harness landed.

**Scope note 2026-12-07.** The PM took the card off the shelf. The heading of Phase 1 and its `phase_base_sha` stay exactly as they are. The lesson tasks of lessons 2 to 6 moved to Phase 3. The three tasks of Phase 1 stay in this phase, because they landed in this phase. The indicator order work moved to Phase 2, as P1-D13 to P1-D16 and as the dated deferral of `plan.md` hold.

### 3.1 Probe facts (measured 2026-12-05, HEAD `00592306`; source reads and folder listings only)

| Fact | Value | Source |
|---|---|---|
| The renderer | `renderScienceLesson` registers the 12 step partials plus `bilingual` and `picture`, then reads `shell` and `answer-key`. The document title is `Science Advantage Workbook - Lesson <n>: <title>`, and the renderer replaces the title of the wrapped HTML. | `dashboard/lib/science/render.ts:113-114`, `:126-129`, `:142-143`, `:162-163` |
| The partials | The folder holds 16 files: 12 step partials, `bilingual`, `picture`, `answer-key` and `shell`. | the listing of `dashboard/templates/partials/science/` |
| The package schema | `SciencePackageSchema` is a strict object: `version` literal 1, `meta` strict with `book`, `lesson_number`, `title`, `grade`, `release_label` and `indicator`; `release` strict with `label` and `knowledge_space_sha256`; `lesson`; `approval` with a default. | `dashboard/lib/science/package.ts:38-55` |
| The loader | `readPackageFile` refuses a file above 1 MiB. `loadSciencePackage` parses the file and reports the first errors. | `dashboard/lib/science/package.ts:9`, `:84`, `:92`, `:113` |
| The lesson number | The number is written twice: `meta.lesson_number` and `lesson.lesson_number`. The `meta-agree` row fails when the two differ. | `dashboard/lib/science/package.ts:42`, `dashboard/lib/workbook-schema.ts:405`, `dashboard/lib/science/checks.ts:445-457` |
| The checker rows | 25 row ids in a fixed order. The first 15 can fail: `schema`, `steps`, `kinds`, `objectives`, `node-ids`, `meta-agree`, `indicator-tagged`, `release-pin`, `answer-refs`, `en-text`, `th-slots`, `thai-chars`, `pictures`, `raw-keys`, `release-verify`. The 10 style rows only warn. Every row reads the raw JSON. | `dashboard/lib/science/checks.ts:8-14`, `:792`, `:810-836` |
| The counts | The report holds 4 counts: `steps`, `unknown_ids` (null without a snapshot), `thai_chars` and `slots`. The CLI adds `fails`, `warns` and `result`. | `dashboard/lib/science/checks.ts:31-37`, `dashboard/scripts/check-science-package.ts:100-115` |
| The CLI flags | One package file; `--snapshot`, `--release`, `--slots`, `--json`, `--help`. The check mode needs `--snapshot`. `--slots` takes no other flag. Exit 0 when no row fails, 1 when a row fails, 2 on a usage or file error. The output is ASCII with escapes. | `dashboard/scripts/check-science-package.ts:8-11`, `:30-58`, `:123-138`, `:160-176` |
| The release row | With no `--release`, the `release-verify` row warns with `release not given`. It never fails on that path. | `dashboard/lib/science/checks.ts:629-634` |
| The print script | `make-science-lesson-pdf.ts` needs `--out`, supports `--dry-run`, and refuses a path inside the repository with exit 2. It launches real Chrome only after the path check. The dry run prints `package: ok`, `out: ok`, `result: dry-run` and writes nothing. | `dashboard/scripts/print/make-science-lesson-pdf.ts:11-16`, `:60`, `:78`, `:118`, `:123-126` |
| The path rule | `checkOutputPath` resolves `..` and symbolic links, refuses a path inside the repository, and refuses a folder. `scienceRepoRoot` finds the root from `WORKBOOKS_ROOT` or the parent of `dashboard/`. | `dashboard/lib/science/output-path.ts:13-17`, `:59-70` |
| `make-pdfx.ts` | The flags are `--out`, `--outline` (the default), `--keep-fonts`, `--k-only` and `--check`. The script reads `pdfinfo`, `pdffonts` and Ghostscript. | `dashboard/scripts/print/make-pdfx.ts:7-22`, `:75-77` |
| The look check method | `pdftoppm` at 110 dpi writes the page images outside the repository, one vision pass covers every page, and the result file holds one row per page with the label `pages_listed`. | `spec.md` F13 |
| The lesson 1 package | 12 steps, 88 slots, 25 rows PASS, `result: pass`, `unknown_ids: 0`, `thai_chars: 0`. The slot list held 88 lines, equal to the `slots` label. | `measure/runs/science_p3_book1_lesson1_20261204/jr-green-p2-content-2412e9e3.log:28`, `:32` |
| The lesson 1 PDF | 7 pages, `page_size_ok: yes`, `chrome_type3: 0`, `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `title_ok: yes`, `titles_found: 12`, `titles_in_order: yes`, `key_heading_count: 1`, `key_start_page: 7`, `thai_chars: 0`, `pdf_node_ids: 0`, `th_markers: 88`, `repeat_text_equal: yes`, `repeat_pages_equal: yes`, `pdf_paths_in_repo: 0`, `port_3127_closed: yes`. | `measure/runs/science_p3_book1_lesson1_20261204/jr-green-p3-print-fb6c6ea7.log:24-46` |
| The look check blocking set | A missing or misplaced step, a wrong step number, clipped or overlapping text, a placeholder box without its label, a slot marker that is missing or after the English, the answer key not last, a blank page, a write-in area with no height. Every other finding goes to `measure/tech-debt.md`. | `spec.md` F14 |
| The node id grammar | `ScienceNodeIdSchema` is `/^sci\.[a-z0-9-]+(\.[a-z0-9-]+)+$/`. The synthetic ids of the fixture module all start with `sci.test.`. | `dashboard/lib/workbook-schema.ts:210`, `dashboard/__tests__/fixtures/science-fixtures.ts:14-21` |
| The fixture module | `dashboard/__tests__/fixtures/science-fixtures.ts` exports `buildSciencePackage`, `buildScienceLesson`, `buildStyledLesson`, `slot`, `makeSyntheticSnapshot`, `makeSyntheticRelease`, `writeSyntheticPackage`, `writeSyntheticSnapshot` and `SYN_STEP_IDS`. | the file |
| The CLI test pattern | The existing Science CLI tests spawn a script with `spawnSync(process.execPath, ['--import', 'tsx', SCRIPT, ...args])` in `dashboard/`, and they assert on the exit code and the ASCII output. | `dashboard/__tests__/science-package-cli.test.ts:49`, `dashboard/__tests__/science-render-cli.test.ts:23` |
| The guard flag order | `git grep --cached` needs the flag right after `git grep`. Any other position makes the command read `--cached` as a revision, and it exits 128. | the guard runs of this role |
| The graph | `graph.db` was built on 2025-11-30 and holds no Science symbol. The strategy uses direct source reads. | `repo-graph files graph.db science` returns 0 rows |

### 3.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

**P1-D1 The harness shape.** Default: three new files and no other new file. The Red test file is `dashboard/__tests__/science-lesson-batch.test.ts`. The batch print script is `dashboard/scripts/print/make-science-lessons-pdf.ts`. The look input script is `dashboard/scripts/print/science-look-inputs.ts`. The harness adds no npm dependency. It holds no real node id, no lesson text and no Thai.

**P1-D2 The lesson list.** Default: one exported constant `SCIENCE_LESSON_NUMBERS` in the batch print script. It holds the numbers 2 to 14 in order. The constant is the only list of the card, so a lesson cannot drop out of the batch by accident. The CLI prints it with `--list`, so the test reads it as a black box.

**P1-D3 The batch print script contract.** Default: `make-science-lessons-pdf --list` and `make-science-lessons-pdf --packages <dir> --out <dir> [--dry-run]`. `--list` prints the lesson numbers, one per line, and exits 0. The plan mode prints one line per package of the folder, in lesson order, and writes nothing. Each planned line holds `lesson`, `package`, `chrome_out` and `pdfx_out`. The real run writes `chrome/sNN.pdf` and `Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf` per package through the two existing print scripts. The PDF name carries no leading zero, because the lesson 1 file carries none. The script prints one summary line per lesson with the page count and the sha256. The lesson number of a package comes from `meta.lesson_number`, and the number in the file name must equal it. The script refuses an `--out` path inside the repository, and it prints no lesson text and no node id.

**P1-D4 The look input script contract.** Default: `science-look-inputs <pdf> --out <dir> [--pages <n> --dry-run]`. The real run reads the page count with `pdfinfo` and writes the images with `pdftoppm` at 110 dpi into `--out`. It prints one line per page with the page number and the image path. The image names are `page-<n>.png`. The plan mode takes `--pages <n>` with `--dry-run`, prints the same lines for that count, and writes nothing. The script accepts `--pages` only with `--dry-run`. It refuses an `--out` path inside the repository, and it never reads the text of the PDF.

**P1-D5 The internal topic list.** Default: `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`. It holds one line per lesson: the lesson number, the indicator id, the row id, the English topic and the key English words. It never enters a tracked file.

**P1-D6 The internal slot list.** Default: `~/Desktop/handoff/science-p3-b1/slots/sNN.txt`, where NN is the lesson number with a leading zero. The orchestrator writes it only after the package check of that lesson passes. It stays outside the repository.

**P1-D7 The PDF and the look check file names.** Default: one name form per artifact, and every gate, task line and file uses it.

| Artifact | Name | Form |
|---|---|---|
| The package of lesson N | `~/Desktop/handoff/science-p3-b1/package/sNN.json` | NN with two digits, from `s02.json` to `s14.json`. |
| The slot list of lesson N | `~/Desktop/handoff/science-p3-b1/slots/sNN.txt` | NN with two digits. |
| The Chrome PDF of lesson N | `~/Desktop/handoff/science-p3-b1/pdf/chrome/sNN.pdf` | NN with two digits. |
| The PDF/X-1a file of lesson N | `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf` | N with no leading zero, from 1 to 14. |
| The look check file of lesson N | `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md` | N with no leading zero. |
| The log of lesson N | `measure/runs/science_p3_book1_lessons_2_14_20261205/lesson-NN.log` | NN with two digits. |

The PDF name carries no leading zero, because the lesson 1 file carries none. The look check file is the one tracked file of a lesson, and it holds no lesson text and no node id.

**P1-D8 The node id rule.** Default: no tracked file of this track holds a real node id and no lesson text. The second clause of `RELEASE_LEAK_CHECK` is the guard, and it runs over the track folder after every phase commit. The harness files sit outside that folder, so row B7 of section 3.3 covers them.

**P1-D9 The lesson task template.** Default: the five steps of `plan.md`. Find the indicator, write the English package, take the node tags from the snapshot, run `PACKAGE_CHECK` then `INDICATOR_ORDER` then `SLOT_LIST`, then run `PRINT_COMPILE` and `LOOK_CHECK`. The checks of each step sit in section 4.

**P1-D10 The reading level and the science scope of a lesson.** Default: the science content of a lesson stays inside the row of its indicator. Each sentence holds one idea and 12 words or fewer. An instruction is an imperative of 10 words or fewer, a question stem is 12 words or fewer, and a choice is 6 words or fewer. The words come from the Starters list, the glossed science words of the lesson, and the names of the objects the lesson uses. The text uses the present simple, no passive and no idiom.

**P1-D11 The Thai slot rule.** Default: the `th` field comes first in every bilingual field, and every `th` holds a `[TH: <hint>]` marker. The hint runs 2 to 8 English words and names the role of the Thai line. It is not a translation. The package holds 0 Thai characters.

**P1-D12 The answer reference rule.** Default: step 7 holds `answer_option_id`, which names one option of its question. Step 9 holds `definition_order`, a permutation of the match ids, and `answer_word`, an entry of `word_bank`. Step 11 holds `model_answer`. Steps 5, 6, 8 and 10 hold `answer`, which is a model or the flag `open`.

**P1-D13 to P1-D16 are the design of Phase 2.** They moved from Phase 1 to the reopened card on 2026-12-05, and the dated deferral sits in `plan.md`. The Green role of Phase 1 implemented the committed rows B1 to B7 only. Phase 2 implements the rows B8 and B9 and the mutants MB12 to MB16.

**P1-D13 The indicator order pre-flight.** Default: a Claude-route task, the first task of Phase 2, before any lesson task. It reads the release and the real snapshot, and it writes the ordered P3 indicator ids of strand order to `~/Desktop/handoff/science-p3-b1/topics/p3-indicator-order.txt`, one id per line, ASCII, never tracked. The log holds labels and counts only: `p3_indicators`, `p3_indicators_after_lesson_1`, `order_file_sha256` and `lessons_that_can_be_written`. No id goes into a tracked file or a log.

**P1-D14 The mechanical indicator order check.** Default: the batch print script gains the flag `--order <file>`. With the flag, the script reads the `meta.indicator` of each package of `--packages` and compares it with the entry for its lesson number in the order file. It prints `indicator_order: ok` for a lesson, and it prints `indicator_order_result: pass` at the end. A wrong indicator prints `indicator_order: mismatch`, a repeated indicator prints `indicator_order: repeated`, and a missing entry prints `indicator_order: missing`. Each case exits non-zero. The check mode needs `--packages` and `--order` only. It takes no `--out`, writes nothing, and needs no Chrome and no PDF. The script prints the lesson number and the label, never an id.

**P1-D15 The Red round 2 rows.** Default: the Red round 2 extends the existing test file `dashboard/__tests__/science-lesson-batch.test.ts` with rows B8 and B9 of section 3.3 and the mutants MB12 to MB16 of section 3.4. The order file of the test holds synthetic ids only. The scratch reference gains the same behaviour. The test file does not change after the Red round 2 commit, and the Green round 2 commit does not change it.

**P1-D16 The lesson count and a shortfall.** Default: the pre-flight confirms the lesson count before lesson 2. When `p3_indicators_after_lesson_1` is below 13, the lesson tasks stop at the last available indicator, and the card records the shortfall in its closeout note. The count never comes from a tracked file.

### 3.3 The Red rows

One new file: `dashboard/__tests__/science-lesson-batch.test.ts`. The Red role writes only this file. It uses the existing fixture module of section 3.1 for the shape, and it holds no real node id.

| Row | Assert |
|---|---|
| B1 | `make-science-lessons-pdf.ts --list` prints the numbers 2 to 14, one per line, in order, with no gap and no repeat. The count of lines equals 13. |
| B2 | For the lessons 2, 8 and 14, a synthetic package with that lesson number passes `check-science-package.ts --snapshot <synthetic snapshot>`: exit 0, `fails: 0`, `result: pass`, `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, and `slots` above 0. The 25 row ids equal the literal list of the test, in order. |
| B3 | `make-science-lessons-pdf.ts --packages <dir> --out <dir> --dry-run` prints one planned line per package of the folder, in lesson order, and the name of each planned PDF/X output holds the number of its lesson. |
| B4 | The same command with an `--out` path inside the repository exits non-zero, writes nothing, and names the refusal. |
| B5 | The same command refuses a package whose file number differs from its `meta.lesson_number`, exits non-zero, and writes nothing. |
| B6 | `science-look-inputs.ts <pdf> --out <dir> --pages 3 --dry-run` prints 3 image paths in order, named `page-1.png` to `page-3.png`, and the folder sits outside the repository. The same command with an `--out` path inside the repository exits non-zero and writes nothing. |
| B7 | The harness files hold no node id of the grammar `sci.<segment>.<segment>`, except the synthetic ids that start with `sci.test.`. The row scans this test file and the two new scripts. |
| B8 | With an order file whose entry for the lesson number of a package holds the indicator of that package, `make-science-lessons-pdf.ts --packages <dir> --order <file>` exits 0 and prints `indicator_order: ok` for that lesson. |
| B9 | With an order file whose entry for the lesson number of a package holds a different indicator, holds an indicator that another lesson already holds, or holds no entry at all, the same command exits non-zero and prints `indicator_order: mismatch`, `indicator_order: repeated` or `indicator_order: missing`. It writes nothing. |

Rows B8 and B9 landed in Phase 2, as P1-D15 holds. They extend the same test file, and they use the same helpers. The order file of the test holds synthetic ids only, and it sits in a temp folder.

Every count in a row is read from a labeled line and parsed as a labeled integer. A pattern that matches any digit is banned (A3).

The rows run in a node environment. They spawn a script with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, and a bounded timeout. The test writes to temporary folders only. It needs no Chrome, no PDF, no release and no real lesson.

### 3.4 Mutants the Red role must kill

Each mutant is a change to the scratch reference implementation of the harness. The matching row must fail.

| Id | Mutant | Row that must fail |
|---|---|---|
| MB1 | The lesson list skips lesson 9. | B1 |
| MB2 | The lesson list holds lesson 1 as well. | B1 |
| MB3 | The lesson list runs 2 to 13. | B1 |
| MB4 | The batch print script plans the outputs in the order of the folder, not in lesson order. | B3 |
| MB5 | The batch print script names every planned output after the first package. | B3 |
| MB6 | The batch print script plans no output for the second package. | B3 |
| MB7 | The batch print script skips its output path check. | B4 |
| MB8 | The batch print script accepts a package whose file number differs from its meta lesson number. | B5 |
| MB9 | The look input script drops the last page. | B6 |
| MB10 | The look input script writes its image folder inside the repository. | B6 |
| MB11 | The harness holds one node id outside the `sci.test.` grammar. | B7 |
| MB12 | The script ignores the `--order` flag and prints `indicator_order: ok` for every package. | B9 |
| MB13 | The script compares every package with the first entry of the order file. | B8 |
| MB14 | The script compares the package with the entry one position after its lesson number. | B8 |
| MB15 | The script passes when the order file holds no entry for a lesson. | B9 |
| MB16 | The script passes when the order file holds the same indicator twice. | B9 |

The mutants MB12 to MB16 land in Phase 2. The mutants MB1 to MB11 landed with Phase 1.

### 3.5 The proof protocol

1. The Red commit holds the new test file and no other change to the product tree.
2. At the Red base, `RED_TEST_COMMAND` exits 1, and the first failure names a missing export or a missing command of the harness.
3. The reference proof: a scratch implementation of the harness, outside the repository, passes every row. The proof prints one label per row.
4. The mutant proof: each mutant MB1 to MB11 is applied to the scratch copy in turn, and the matching row fails. The proof prints one line per mutant. The mutants MB12 to MB16 land with Phase 2.
5. The Red file does not change between the Red commit and the Green commit of the same round: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing. The Red commit of this card is `e4de66d2`, and the Phase 1 Green commit does not change the file.
6. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped.

### 3.6 The commands, the window, and the excludes

| Name | Command |
|---|---|
| `RED_TEST_COMMAND` (Phase 1) | `cd dashboard && CI=true npx vitest run __tests__/science-lesson-batch.test.ts --maxWorkers=1`. At the Red base, the file fails on the missing exports of the harness. |
| `GREEN_TEST_COMMAND` (Phase 1) | The same command as the Phase 1 `RED_TEST_COMMAND`. |

The command window runs exactly one test file. It excludes the rest of the suite and the browser. The full suite is the gate, and it never uses `--changed`.

The change window and its excludes:

- The Red role adds only `dashboard/__tests__/science-lesson-batch.test.ts`. Its commit of this card is `e4de66d2`.
- The Green role adds only `dashboard/scripts/print/make-science-lessons-pdf.ts` and `dashboard/scripts/print/science-look-inputs.ts`.
- Neither role changes the Red file of its round, the contract files of section 3.10, `dashboard/package.json`, `dashboard/package-lock.json`, or a file of another track.
- The inner loop of a role runs `npx vitest run --changed <role_base_sha> __tests__/science-lesson-batch.test.ts` in `dashboard/`. The test reads files with `fs`, so the file name must stay in the command.
- `TMPDIR` is `/home/daniebo/.cache/tmp` for every run of the phase.

### 3.7 The guards with controls

Each guard has a control that must trip. A guard without a control is not a guard.

| Guard | Command and pass | Control |
|---|---|---|
| `SCHEMA_DIFF_GUARD` | Repo root. `git diff --name-only <phase_base_sha> HEAD -- dashboard/lib/workbook-schema.ts dashboard/lib/science/package.ts dashboard/lib/science/checks.ts dashboard/lib/science/release.ts dashboard/scripts/check-science-package.ts` prints nothing. The log holds `schema_diff_files: 0` and `track_files: <n>` with `n` above 0. | `git diff --name-only e077ab8a HEAD -- dashboard/lib/science/styles.ts` prints a count of 1 or more, because Phase 2 changed that file and no later phase changes it again. |
| `RELEASE_LEAK_CHECK` first clause | Repo root. `git grep -n -I -e 'th-primary' -e 'sci\.standard\.' -e 'sci-th-primary-2026' HEAD -- . ':(exclude)measure'` prints nothing, and `git ls-files -- content/science content-internal` prints nothing. The `--cached` flag goes right after `git grep`. | The first clause with `-c` on the track spec of lesson 1 prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` second clause | Repo root. `git ls-files -- measure/tracks/science_p3_book1_lessons_2_14_20261205` gives `track_files: <n>` with n above 0. Then `git grep -n -I -E '\bsci\.[a-z0-9-]+\.[a-z0-9-]+' HEAD -- measure/tracks/science_p3_book1_lessons_2_14_20261205` prints nothing. When `track_files` is 0, the result is `not applicable`, never `pass`. | The second clause with `-c` on `measure/archive/science_p3_book1_lesson1_20261204/spec.md` prints a count of 1 or more, because that file holds a pin. |
| `THAI_GREP` | Repo root. The command of `plan.md` with the two new script paths added. Pass: exit 1 and no output. A pathspec error exits 128, so the guard fails on any exit other than 1. The `--cached` flag goes right after `git grep`. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| The handoff Thai counts | `LC_ALL=C.UTF-8 grep -rcP '[\x{0E00}-\x{0E7F}]' ~/Desktop/handoff/science-p3-b1/package ~/Desktop/handoff/science-p3-b1/topics ~/Desktop/handoff/science-p3-b1/slots`. The log holds one labeled count per folder. Every count is 0. | The same command with `-c` on a file of the release holds Thai. The count is above 0, so the probe can see a hit. |
| `PACKAGE_PATHS` | Orchestrator environment, Claude route. The package of lesson N is `~/Desktop/handoff/science-p3-b1/package/sNN.json`. The log holds `package_path`, `package_exists: yes`, `package_bytes: <n>` and `package_tracked: 0`. The tracked count comes from `git ls-files -- '*.json'` piped to a count of the names that hold `sNN.json`. | The same tracked-count probe on `measure/tracks/science_p3_book1_lessons_2_14_20261205/metadata.json` prints a count of 1 or more. |
| `PDF_PATHS` | Orchestrator environment, Claude route. The PDF of lesson N is `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, where N carries no leading zero. The log holds `pdf_path`, `pdf_exists: yes`, `pdf_bytes: <n>` and `pdf_tracked: 0`. The tracked count comes from the same probe as `PACKAGE_PATHS`. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `INDICATOR_ORDER` | Orchestrator environment, Claude route. `npx tsx scripts/print/make-science-lessons-pdf.ts --packages <package folder> --order <order file>` writes nothing and needs no Chrome and no PDF. Pass: exit 0, `indicator_order: ok` for every lesson of the folder, and `indicator_order_result: pass`. A wrong indicator prints `indicator_order: mismatch`, a repeated indicator prints `indicator_order: repeated`, and a missing entry prints `indicator_order: missing`. Each case exits non-zero. The log holds the lesson number and the label, never an id. | The same command on a package whose indicator differs from the entry for its lesson number exits non-zero and names the lesson. |
| `PROJECT_TESTS` | The full suite in one run, no filter. | A run with the storytime capture fault of the full suite is a fault of that track (`spec.md` F23), not a fault of this card. The log names the fault. |
| `PROJECT_LINT` | The problem list equals the base list of section 1.3. The scoped eslint of each file this phase adds exits 0 with `--max-warnings 0`. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | Exit 0. | A scratch file with one type error exits non-zero. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing. | A scratch commit that changes one byte prints a line. |

### 3.8 The per-lesson contract of lessons 2 to 14

Every lesson task of Phases 3, 4 and 5 runs the same contract. The detail of each step sits in section 4.

| Step | Command or action | Pass | Where |
|---|---|---|---|
| 1 Find the indicator | Read the release row of the indicator, then write one line of the topic list. | One line in `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`, outside the repository. | 4.1, P1-D5 |
| 2 Write the English package | Write `~/Desktop/handoff/science-p3-b1/package/sNN.json`. | 12 steps in order, the kinds of F2, a slot marker in every `th`, the answer references of P1-D12, and 3 pictures with a `forge_brief`. | 4.1 |
| 3 Add the node tags | Read the snapshot only. | Every id is in the snapshot, and at least 1 step tags the indicator. | 4.1 |
| 4 Check the package | `PACKAGE_CHECK`, then `INDICATOR_ORDER`, then `PACKAGE_PATHS`, then `SLOT_LIST`. | Exit 0, 0 FAIL, `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `indicator_order: ok`, and `package_tracked: 0`. | 3.7, 4.1 |
| 5 Compile and look | `PRINT_COMPILE`, then `PDF_PATHS`, then `LOOK_CHECK`. | Every label of section 4.2 holds, `pdf_tracked: 0`, every page is listed, and no blocking finding stays open. | 3.7, 4.2, 4.3 |

Each lesson task writes its labels to `measure/runs/science_p3_book1_lessons_2_14_20261205/lesson-NN.log`, where NN carries two digits. The log holds the labels of the package check, the order check, the slot list, the print compile and the look check. It holds no lesson text and no node id. The review pass reads that log, so it never opens a real package.

The indicator of lesson N comes from the order file of the pre-flight task, and `INDICATOR_ORDER` proves it. When the pre-flight reports fewer than 13 P3 indicators after the indicator of lesson 1, the lesson tasks stop at the last available indicator, and the card records the shortfall in its closeout note.

The English of a lesson follows P1-D10. The science content stays inside the row of its indicator. The checker proves the form. The content review of section 4.4 is the acceptance test for the meaning.

Every lesson task must satisfy these guard rows of section 3.7: `PACKAGE_PATHS` in step 4, `PDF_PATHS` in step 5, the two clauses of `RELEASE_LEAK_CHECK` after the phase commit, and `THAI_GREP` with the handoff Thai counts over the new files. The Red rows B1 to B9 hold for the card as a whole, and the Green gate of the harness proves them before the first lesson task starts.

### 3.9 Fixtures, mocks, and the live-behavior proof

- **Fixtures:** `dashboard/__tests__/fixtures/science-fixtures.ts` stays unchanged. The Red test builds a package with `buildSciencePackage()`, then sets `meta.lesson_number` and `lesson.lesson_number` to the lesson number under test, and writes the file with `writeSyntheticPackage()`. The snapshot comes from `writeSyntheticSnapshot()`. The order file of rows B8 and B9 holds synthetic ids of the `sci.test.` grammar, one per line, and it sits in a temp folder.
- **Mocks:** none. The test spawns the real scripts as child processes, the pattern of `science-package-cli.test.ts`. No module is stubbed, and no network call runs.
- **Temp files:** every fixture file goes to a folder made with `fs.mkdtempSync(path.join(os.tmpdir(), ...))`, and the test removes it at the end. The `--out` folder of the batch print script is a temp folder outside the repository. Nothing is written inside the repository.
- **The look input script** is tested in its plan mode, so the test holds no PDF and no page image.
- **The live-behavior proof** is `PRINT_COMPILE` and `LOOK_CHECK`, on a Claude route, over the real packages. It prints the labels of section 4.2 and lists every page of the PDF.

### 3.10 Architecture guardrails and changed-contract risks

**Guardrails.**

- The batch print script reuses `checkOutputPath` and `scienceRepoRoot` from `dashboard/lib/science/output-path.ts`. It never writes its own path check.
- The batch print script reuses `make-science-lesson-pdf.ts` and `make-pdfx.ts`. It never opens Chrome itself and never writes a PDF/X file by hand.
- The batch print script reads a package with `loadSciencePackage`. It never parses a package by hand.
- The new files sit outside `dashboard/lib/`, so the Science library and its schema stay unchanged in Phase 1.
- The harness adds no npm dependency and changes no template.
- The look input script writes only into a folder outside the repository.

**Changed-contract risks.**

- The batch print script adds a new CLI contract. Its flags and its labels are fixed by P1-D3, and the `--order` flag is fixed by P1-D14. A lesson task that calls it by another name fails.
- The indicator order file can drift from the topic list. `INDICATOR_ORDER` compares the package with the order file, and the content review reads the release row of the indicator. A wrong indicator stops the card.
- The lesson list can drift from the plan. Row B1 and the `--list` output catch the drift at the test. The board of `measure/tracks.md` catches it at the plan.
- A package whose file number differs from its meta lesson number puts a lesson in the wrong file name. Row B5 catches it before any render.
- The look input script can drift from the look check method. The strategy fixes 110 dpi and the `page-<n>.png` names, and `spec.md` F13 stays the source.
- The Red file can drift between the Red commit and the Green commit. The byte rule of section 3.7 catches it.
- Phase 2 changes the student document contract on purpose. Section 5.2 names the changed rows and the files. The guard `LOOK_CONTRACT_GUARD` catches a file that changes outside the named set.

### 3.11 The intentionally-red aggregate suite

The Red commit adds a failing test file, so the full suite is red between the Red commit and the Green commit. The handling is:

- The Red base records the expected failure list. Only the new file fails. Every other test file passes.
- The full suite is not a gate at the Red base. The Red gate is `RED_TEST_COMMAND`.
- The Green gate runs the full suite once, with the new file green, and no other failure.
- A failure outside the new file at the Red base is a fault of the base. The Red log names it.
- No plan line and no log line calls the red state a pass (A5).
- The Red round 2 of Phase 2 changes one existing file, so its window is wider. Section 5.6 holds the rule for that window.

### 3.12 Artifact tests and live behavior tests

The harness test is an artifact test. It proves the contract of the tooling over synthetic fixtures. It never opens a browser, a PDF, a package of a real lesson, or the release.

The live behavior of a lesson is proved by `PRINT_COMPILE` and `LOOK_CHECK` on a Claude route. There, the real package renders to a real PDF and a vision pass reads every page.

A green harness test proves no live output. The card keeps the two kinds of evidence apart. A lesson task records both.

### 3.13 Anti-pattern coverage of Phase 1

Every row of section 3.3 and every guard of section 3.7 defends against a named anti-pattern of `measure/anti-patterns.md`.

| Id | Class | The defense of Phase 1 | Where |
|---|---|---|---|
| A3 | Digit-only as a labeled count | Every count is read from a labeled line and parsed as a labeled integer. The test parses `steps: 12` with an anchored pattern and compares the integer. The look check compares `pages_listed` with `pages` as two labeled integers. A pattern that matches any digit is banned. | B2, 3.7, 3.8, 4.3 |
| A4 | Vacuous pass on nothing done | Every guard prints a labeled count and passes only on the expected value. The second clause of `RELEASE_LEAK_CHECK` prints `track_files` first, and a count of 0 gives `not applicable`, never `pass`. The `THAI_GREP` guard fails on any exit other than 1, so a pathspec error never passes. Row B1 fails on an empty list. The tracked-count probes of `PACKAGE_PATHS` and `PDF_PATHS` have a control that prints a count above 0. The indicator order check fails on an order file with no entry for a lesson, and it fails on an empty list. | B1, B8, B9, 3.7 |
| A5 | False-claim text vs test reality | Every log line names its command and the exit code of that command. The lint base list of section 1.3 is copied by one run. The red state of section 3.11 is never called a pass. | 1.3, 3.11 |
| A6 | Registry-note overstatement | The board entry and the review note name the open findings. A wrong-output finding blocks the card. Every other finding is a debt row. | 3.14, 7 |
| A7 | Over-broad filter swallowing real hits | The filters of the guards are path globs and code point ranges. The first clause of `RELEASE_LEAK_CHECK` excludes by path, never by English words. The Thai filter is a code point range, not a word list. Each guard has a control that prints a count above 0. | 3.7 |
| A2 | Consent-blind publish gate | No publish gate runs in this card. The substitute is the leak check plus the open publication task. The track never pushes, and the publication Task R2hqbW5pYmI1YUxKRU52Sw stays open. | 3.7, 3.15 |
| A9 | Pre-existing test references archived track paths | Every reference to a lesson 1 path resolves through the archive-or-tracks rule. The rule prefers `measure/archive/<id>/` and falls back to `measure/tracks/<id>/`. The control path of the second clause uses that rule. | 3.1, 3.7 |
| A10 | Generated-facts drift after a structural change | Not applicable. The project holds no `measure/generate.sh` and no `measure/generated/` folder. The audit looks for neither. | 3.13 |
| A1, A8 | Retired entries | No action. The numbers stay reserved. | — |
| A11 | Reserved | The catalog of the project names A11 as the first project entry, and the file holds no A11 entry yet. No defense is defined for a class that does not exist. | — |

## 4. The per-lesson check design

Every lesson task runs the five steps of the template in `plan.md`. This section holds the checks of each step. It copies the design of lesson 1 (`measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md` sections 4.8, 4.9 and 7.8).

### 4.1 The package check (step 4)

The run happens in the orchestrator environment, after the package is written. It is never a vitest test.

1. `PACKAGE_CHECK`: exit 0 with 0 FAIL. Record the labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails`, `warns` and `result`. Expected: `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`.
2. Cross-check `slots` with an independent walk: a scratch `python3 -I` script counts the objects that have a `th` or `en` key in the real JSON and prints one label, `slots_independent`. It equals `slots`. The record gives both numbers.
3. `INDICATOR_ORDER`: exit 0 with `indicator_order: ok` for this lesson and `indicator_order_result: pass` for the folder.
4. `SLOT_LIST`: the line count equals `slots`. The Thai count of the slot list is 0. The slot list runs only after the package check passes.
5. `RELEASE_VERIFY` exits 0. The `PACKAGE_CHECK` row `release-verify` passes with `--release`.
6. The style rows: the ten rows pass. A WARN needs a note by step number.
7. A scratch script prints labeled counts: `objectives_per_step` as 12 integers, `pictures` (3), `approval_parts_draft` (4).
8. `grep -cP` for Thai on the package: 0. `git status --short` shows no new path.
9. The record holds labels, counts and hashes only: no lesson text and no node id.

### 4.2 The print compile (step 5)

The role reads the real package, so the route is Claude. It never prints PDF text. A scratch script prints labels only.

1. Preflight, with labels: `PACKAGE_CHECK` exit 0 with `result: pass`. `make-science-lesson-pdf.ts <package-NN> --out <chrome pdf> --dry-run` exit 0. `ss -ltn` shows 0 listeners on port 3127.
2. One heavy-run job runs a scratch script with `set -e`, in `dashboard/`: (a) the print script writes `~/Desktop/handoff/science-p3-b1/pdf/chrome/sNN.pdf`; (b) `make-pdfx.ts` converts it to `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`; (c) `make-pdfx.ts <that file> --check`; (d) the print script writes `chrome/sNN-repeat.pdf`. The folders are outside the repository. No port opens, because Chrome loads a `file://` URL.
3. Labels, each from `pdfinfo`, `pdffonts` and `pdftotext` through a scratch script:
   - `pages: <n>` and `page_size_ok: yes` (every page 595.28 x 807.87 pt within 2 pt, from `pdfinfo -f 1 -l <n> -box`).
   - `chrome_type3: 0` (the Chrome PDF, before conversion), `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `make_pdfx_check_exit: 0`.
   - `title_ok: yes` for both PDFs: the `Title:` line holds `Science Advantage` and neither `Primary Advantage` nor `Reading Advantage`.
   - `titles_found: 12` and `titles_in_order: yes`: the English title of each step, read from the package by the script, found in order in the text of the PDF/X file.
   - `key_heading_count: 0`: the student book holds no key. A count above 0 is a wrong output.
   - `thai_chars: 0` and `pdf_node_ids: 0` (no string of the form `sci.` with two more dotted segments) in the text.
   - `printable_slots: <n>` and `answer_reference_slots: <n>`. The second number is the count of the bilingual fields under the answer-reference paths of `spec.md` F47, computed by a scratch script over the real JSON. The first number is the `slots` label of `PACKAGE_CHECK` less the second number.
   - `th_markers: <n>` equal to `printable_slots` (`th_markers_equal_printable_slots: yes`). Every printable bilingual field prints once, so a missing slot is a wrong output. The count is not the `slots` label, because the student book prints no answer marker.
   - `pdf_sha256`, the file size, `repeat_text_equal: yes` and `repeat_pages_equal: yes` (the `pdftotext` outputs of the two Chrome PDFs are equal by `cmp`, and the page counts are equal).
   - `pdf_paths_in_repo: 0` and `port_3127_closed: yes` after the job.
4. The log holds labels, counts, hashes and paths. It holds no lesson text and no node id.

### 4.3 The look check (step 5)

- Input: the PDF/X-1a file that the print compile passed. `pdftoppm -r 110 -png <file> ~/.cache/sci-p3-look/lesson-NN/page` writes the images outside the repository. They hold the lesson text and never go into a commit.
- One Claude review role looks at every page image once, with the 11 blocking rules and the 5 note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`. It also checks the checklist of `spec.md` (d): the 12 steps in order with the right numbers; no clipped or overlapping text; every placeholder box has its label; every write-in area has room to write; the Thai slot markers are visible and before the English; the header reads `Science Advantage`; no page is blank.
- The result file `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md` has a table with one row for each page (page number, step numbers seen, finding ids or `ok`, blocking yes or no) and the label `pages_listed` equal to `pages`. It holds findings by page and step number, no lesson text, and no node id.
- Blocking (a wrong output): a missing or misplaced step; a wrong step number; clipped or overlapping text; a placeholder box without its label; a slot marker that is missing or after the English; a key in the student book; a blank page; a write-in area with no height; body text under 14 pt. Everything else (spacing, taste, an orphan heading, a tight write-in area) goes to `measure/tech-debt.md`.
- **Rule 9 reads `not applicable`, never `pass`.** The Science picture shape holds no `file` key, so the page must hold a labelled placeholder. The reason sits beside the rule, as the Math card did in its own look check. **Rule 10 reads `not applicable` for the same reason**, because the student page holds no image reference to check. A rule that cannot pass is never recorded as a pass.
- One fix round. For a blocking finding, the role fixes the package (then `PACKAGE_CHECK` runs again and the new package sha256 is recorded) or the partials and CSS (then `LOOK_GREEN_TEST_COMMAND` runs again). The print compile runs again. The role looks only at the changed pages: the pages whose `pdftotext` hash differs from the first compile (label `changed_pages`) and their neighbours. A blocking finding that remains becomes a `[b]` line with its reason and a debt row. The card goes on.
- If the fix changes the meaning of package text, the content review of section 4.4 reads the changed items inside the same review pass.

### 4.4 The content review (blocking set)

The checker proves form. The review pass is the acceptance test for meaning. The role reads the real package of the lesson and the release row of its indicator.

- A finding blocks only when it is wrong output: (1) an answer reference or model answer that is scientifically wrong or does not fit its question; (2) a statement that is false or outside the row; (3) a step that pupils cannot do (a missing material, or a missing picture they must use); (4) an unsafe activity; (5) Thai in the file; (6) a tag that does not fit its step. Everything else goes to `measure/tech-debt.md`.
- The reading level of the lesson: P3 Thai learners of English, about age 8 to 9, Starters level. These are defaults, checked by an advisory scratch script (not a gate). The script prints labeled counts only: `sentence_max_words` and `non_starters_words`.
  - Article and questions: one idea in each sentence, 12 words or fewer, present simple, no passive, no idiom.
  - Instructions: an imperative of 10 words or fewer. A question stem: 12 words or fewer. A choice: 6 words or fewer.
  - Words come from the Starters list, the 8 glossed science words, and the names of the objects the lesson uses. The role lowers `non_starters_words` before it stops. The log gives the final number and no word.
- The log holds findings by step and item number. It holds no lesson text and no node id.

### 4.5 Anti-pattern coverage of Phases 3, 4 and 5

The three lesson phases run the same checks, so the same anti-patterns apply to each of them. The table names the phase that owns each defense.

| Id | Class | The defense of Phases 3, 4 and 5 | Phase |
|---|---|---|---|
| A3 | Digit-only as a labeled count | Every count of a lesson task comes from a labeled line and is parsed as a labeled integer. The `slots`, `printable_slots`, `answer_reference_slots` and `th_markers` numbers are compared as integers, never as digit strings. | 3, 4, 5 |
| A4 | Vacuous pass on nothing done | `PACKAGE_CHECK` must print `result: pass` and `fails: 0`; a package with no rows is a fail. `LOOK_CHECK` must print `pages_listed` equal to `pages`; a look file with no page row fails. `INDICATOR_ORDER` must print `indicator_order_result: pass`; an empty folder fails. `PACKAGE_PATHS` and `PDF_PATHS` print a tracked count of 0 and a control that prints a count above 0. | 3, 4, 5 |
| A5 | False-claim text vs test reality | The log of a lesson task holds the exit code of each command. The look check of a lesson names the blocking findings that stayed open. The closeout note names the shortfall against the 13 lessons. | 3, 4, 5 |
| A6 | Registry-note overstatement | The board entry of `measure/tracks.md` names the card state, and the review note names the open findings. A wrong-output finding blocks the card. | 3, 4, 5 |
| A7 | Over-broad filter swallowing real hits | The Thai filter is a code point range. The leak check excludes by path, never by English words. The content review filters findings by step and item number, not by a word list. | 3, 4, 5 |
| A2 | Consent-blind publish gate | No publish gate runs. The substitute is the leak check and the open publication Task R2hqbW5pYmI1YUxKRU52Sw. The track never pushes. | 3, 4, 5 |
| A9 | Pre-existing test references archived track paths | The review pass reads the logs by path, and the paths of this card live in `measure/tracks/`. The archive-or-tracks rule of section 3.13 applies to any lesson 1 path. | 3, 4, 5 |
| A10 | Generated-facts drift after a structural change | Not applicable. The project holds no `measure/generate.sh` and no `measure/generated/` folder. | 3, 4, 5 |
| A1, A8, A11 | Retired or reserved | No action. The numbers stay reserved. | — |

## 5. Phase 2: the new look and the indicator order (risk: high)

Phase 2 changes the printed book of every lesson of the card, and it changes the CLI contract of the batch print script. A small body type, a grey band or a leaked answer key goes to a printer. The risk of this phase is `high`, as section 1.2 holds.

### 5.1 Probe facts (measured 2026-12-07, HEAD `00903db3`; source reads and folder listings only)

| Fact | Value | Source |
|---|---|---|
| The old body type | `.science-lesson` holds `10.5pt` and `.bl-en` holds `10.5pt`. The Thai line `.bl-th` holds `10pt`. The step heading `.science-step h2` holds `12pt`. The lesson title holds `18pt`. | `dashboard/lib/science/styles.ts:17`, `:51`, `:55`, `:69` |
| The old write space | `[data-write-row] .write-space` holds `min-height: 10mm`. | `dashboard/lib/science/styles.ts:188` |
| The old drawing space | `.drawing-space` holds `min-height: 45mm`. | `dashboard/lib/science/styles.ts:220` |
| The old picture box | `.picture-placeholder` holds `height: 40mm`, the grey background `#f3f4f6` and a `0.8pt` border. | `dashboard/lib/science/styles.ts:228-236` |
| The old key rule | `section[data-answer-key]` holds `page-break-before: always`. The key text `.science-key` holds `8.5pt`. | `dashboard/lib/science/styles.ts:242`, `:247`, `:254` |
| The key in the student book | The shell partial holds the marker `<!--science:key-->` on line 20. The renderer holds `KEY_MARKER` on line 21, calls `scienceAnswerKey` on line 132 and replaces the marker on line 134. | `dashboard/templates/partials/science/shell.html:20`; `dashboard/lib/science/render.ts:21`, `:132`, `:134` |
| The key builder stays | `dashboard/lib/science/answer-key.ts` holds the builder, and `dashboard/templates/partials/science/answer-key.html` holds the partial. The teacher book has no Science path, so both stay in the repository for a later card. A test calls the builder directly, so the builder must keep working. | `dashboard/lib/science/answer-key.ts`; `dashboard/templates/partials/science/answer-key.html`; `dashboard/__tests__/science-render.test.ts:627` |
| The frozen rows that break | Nine rows of the frozen test file pin the key inside the student document: the second row of RN3, both rows of RN5, both rows of RN6, RN7 and the three rows of RN8. | `dashboard/__tests__/science-render.test.ts:179`, `:223`, `:236`, `:249`, `:273`, `:291`, `:333`, `:349`, `:361` |
| The frozen rows that survive | RN10 wants a labelled placeholder that holds the slot id and the caption, and no `img`. RN16 wants a write row of 9 mm or more and the allowed font list. RN17 calls the key builder. RN11 wants the brand and no Primary string. | `dashboard/__tests__/science-render.test.ts:419`, `:612`, `:627`, `:451` |
| The Primary file count | The row `PR1` counts the Primary groups only: 28 files, 13 primary, 13 secondary and 2 shared. The science group and the math group sit outside that count, so a change of the Science partials does not move it. | `dashboard/__tests__/section-order-print-rules.test.ts:60-79` |
| The partial scan | The row `PR2` scans every partial, the science group included, for the forbidden CSS tokens. A new Science partial enters that scan. | `dashboard/__tests__/section-order-print-rules.test.ts` |
| The step kinds | The Science step kind holds only `english` or `inquiry`. There is no band field, and no `observe`, `predict`, `test` or `record` value in the shape. | `dashboard/lib/workbook-schema.ts:245`, `:277`, `:398` |
| The answer-reference paths | The `answer.text` of steps 5, 6, 8 and 10 when the kind is `model`, and the `model_answer` of every question of step 11. The other answer references are plain strings. | `dashboard/lib/workbook-schema.ts:212-216`, `:281`, `:290`, `:333`, `:383`, `:392` |
| The slots count | The checker counts every bilingual field, so the `slots` label holds the answer-reference fields too. | `dashboard/lib/science/checks.ts:775-786`, `:849` |
| The batch script today | Its flags are `--list`, `--packages`, `--out` and `--dry-run`. There is no `--order` flag. | `dashboard/scripts/print/make-science-lessons-pdf.ts:18-23`, `:72-93` |
| The v2 type | The body holds `14pt` or more, the step title holds `18pt`, and the step subtitle holds `15pt`. The figure captions and the table head hold `14pt`. Only the page number and the key are smaller. | `measure/archive/science_p3_look_v2_20261205/look-type.md:22-29` |
| The 11 blocking rules | A missing or misplaced step, a wrong step number, clipped or overlapping text, a placeholder box without its label, a missing or misplaced Thai slot marker, a key in the wrong place, a blank page, a write-in area with no height, a placeholder picture in the render, a picture the page names but the disk holds not, and body text under 14 pt. | `measure/archive/science_p3_look_20261205/look-check-rules.md:34-46` |
| The rule 9 conflict | Rule 4 asks for the label of a placeholder box. Rule 9 asks that the page holds no placeholder at all. The Science shape holds no `file` key, so a labelled placeholder is the specified output. Rule 9 reads `not applicable`, never `pass`. | `measure/archive/science_p3_look_20261205/look-check-rules.md:44-49`; `measure/runs/math_p3_b1_lesson1_20261205/look-check.md:54` |
| The two Paged.js findings | A page break needs the attribute `data-break-before="page"` when the CSS sits in a style element inside the body. A running element is copied into the margin box of the first page only. | `measure/archive/science_p3_look_20261205/look-check-rules.md:73-74` |
| The lesson 1 package and PDF | `~/Desktop/handoff/science-p3-b1/package/s01.json` and `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`. The old file held 7 pages. | `measure/archive/science_p3_book1_lesson1_20261204/plan.md:22`, `:41`; `measure/archive/science_p3_look_20261205/look-conventions.md:107-112` |

### 5.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

**N2-D1 The scope of the new look.** Default: the CSS, the student document and two partials change. The files are `dashboard/lib/science/styles.ts`, `dashboard/lib/science/render.ts`, `dashboard/templates/partials/science/shell.html` and `dashboard/templates/partials/science/picture.html`. No new partial, no new lesson field, no new package field, and no change to the lesson shape, the package schema or the checker rows. The reason: the Science shape carries no field for the parts that the conventions name, so a new partial would have nothing to print.

**N2-D2 The type.** Default: `.science-lesson` and `.bl-en` hold `14pt`, `.bl-th` holds `14pt`, `.science-step h2` holds `18pt`, and the subtitle rule holds `15pt`. The step badge holds `14pt`. Every rule of the compiled CSS that holds a `font-size` under `14pt` belongs to a key rule or to the page-number rule. The reason: the v2 target says that only the page number and the key are smaller, and the Thai line of a field is body text of the pupil.

**N2-D3 The key rules stay in the CSS.** Default: the key rules stay in `dashboard/lib/science/styles.ts`, because the teacher book needs them later and the new look adds no file. The rule of N2-D2 counts a small type as a fault only when the rule is not a key rule and not the page-number rule.

**N2-D4 The band colours.** Default: each of the 12 step ids holds its own colour, and no colour is a grey. The CSS sets the colour on the top rule of the step and on the badge of the step, keyed by `data-step-id`. A colour is a grey when the largest and the smallest colour channel differ by less than 16. The reason: the Science kind holds only `english` or `inquiry`, so the band colour cannot come from the kind, and the 12 steps must read apart at a glance.

**N2-D5 The picture box.** Default: the placeholder stays, because the shape holds no `file` key and the real art is Forge work. The box holds the slot id, the word `Picture` and the caption. It gets a colour of its own instead of the grey, and it keeps the border. The reason: the RN10 row of the frozen file wants a labelled placeholder that holds the slot id and the caption.

**N2-D6 The key leaves the student book.** Default: the marker `<!--science:key-->` goes from `shell.html`, and `render.ts` stops inserting the key. The student document holds no `data-answer-key` element, no `Answer Key` heading, no answer text and no answer reference value. The key builder and the key partial stay in the repository, unused by the student render. The reason: convention 12 of the look card and rule 6 of the look rules.

**N2-D7 The changed contract of the frozen file.** Default: the Red role of this phase rewrites the 9 rows named in section 5.1 to the new contract, and it changes no other row of that file. The log holds the blob before the change, `c81a0cee1419185c990b08beea21b189f4b7f072`, and the blob after it. The reason: the student document changes on purpose, and a test that pins the old contract cannot stay green.

**N2-D8 The Red file of the new-look round.** Default: the new file `dashboard/__tests__/science-look-v2.test.ts` holds the rows LV1 to LV13. The Red role writes that file and amends the frozen file in the same commit. Neither file changes between the Red commit and the Green commit.

**N2-D9 The order flag.** Default: P1-D14 holds, with the labels `indicator_order: ok`, `indicator_order: mismatch`, `indicator_order: repeated`, `indicator_order: missing` and `indicator_order_result: pass` or `fail`. The check mode needs `--packages` and `--order` only. It takes no `--out`, writes nothing, and needs no Chrome and no PDF. The script prints the lesson number and the label, never an id.

**N2-D10 The order pre-flight.** Default: P1-D13 holds. The pre-flight is a Claude task, because it reads the release and the real snapshot.

**N2-D11 The lesson 1 reprint.** Default: the lesson 1 package is recompiled with the new look, and the file keeps its name. The reprint is the proof that the new look prints a correct book, so it runs before the first lesson of the card. The look check of the reprint uses the 11 blocking rules and the 5 note rules.

**N2-D12 The printable slot count.** Default: `printable_slots` is the `slots` label of `PACKAGE_CHECK` less the count of the answer-reference bilingual fields, and the count comes from a scratch script over the real JSON, because the checker rows change in no line. The student PDF prints one Thai slot marker per printable slot. The reason: the student book prints no answer, so the answer markers are gone with the key. This is the Math finding M6, carried over.

**N2-D13 The page break and the page header.** Default: when the new look needs a page break, the element carries the attribute `data-break-before="page"`, because Paged.js ignores a `break-before` rule in a style element inside the body. The page header sits in the flow of the page, because Paged.js copies a running element into the margin box of the first page only. Neither rule is a vitest row; both are checked in the look check of the reprint.

**N2-D14 The look rules that the Science shape cannot carry.** Default: rule 9 and rule 10 read `not applicable`, never `pass`. The conventions 2, 8, 10 and 11 read `not applicable`, and the convention 5 reads `partial`. The reason sits beside each rule in the look check file.

### 5.3 The Red rows of the new-look round

One new file: `dashboard/__tests__/science-look-v2.test.ts`. The Red role writes that file and amends the 9 rows of the frozen file, as N2-D7 holds.

| Row | Assert |
|---|---|
| LV1 | The compiled CSS holds a `font-size` of `14pt` or more for `.science-lesson` and for `.bl-en`. The row reads the two values, parses them as labeled integers in points, and takes the smaller. The label `body_pt_min` holds that value. |
| LV2 | The compiled CSS holds `18pt` for `.science-step h2` and `15pt` for the subtitle rule `.step-subtitle`. The two values are parsed as labeled integers in points. |
| LV3 | Every rule of the compiled CSS that holds a `font-size` under `14pt` is a key rule or the page-number rule. The row prints `small_type_rules: <n>` and `small_type_faults: 0`. The step badge holds `14pt`. |
| LV4 | The CSS holds 12 band colours, one per step id, and the 12 colours are different from each other. The row prints `band_colors: 12` and `band_colors_distinct: 12`. |
| LV5 | No band colour is a grey. The row parses each colour, takes the largest and the smallest channel, and prints `band_greys: 0`. A colour is a grey when the difference of the channels is under 16. |
| LV6 | `[data-write-row] .write-space` holds a `min-height` of `18mm` or more, and `.drawing-space` holds a `min-height` of `70mm` or more. The two values are parsed as labeled integers in millimetres. |
| LV7 | The CSS holds none of the forbidden tokens of the RN16 list, and every font family stays in the RN16 allowed list. |
| LV8 | The student document holds no `data-answer-key` element, no `Answer Key` heading and no key text. The row renders the synthetic fixture with `renderScienceDocument` and reads the document. |
| LV9 | The student document holds no answer reference value: no `answer_option_id` value, no `answer_word` value, no model answer text, and no `definition_order` id in the printed text. |
| LV10 | Each picture prints one box that holds the slot id and the caption, and the page holds no `img` and no `src`. |
| LV11 | The shell partial holds no `<!--science:key-->` marker, and the renderer holds no key marker. The row reads the two files with `fs` and counts the markers. The label `key_markers: 0`. |
| LV12 | The key builder still returns a key that holds one `data-answer-key` section and the 7 graded steps in order. The teacher book needs it later. |
| LV13 | The number of Thai slot markers in the student document equals `slots - answer_reference_slots` of the synthetic fixture. The row counts both as labeled integers. The label `printable_slots` holds the number. |

Every count in a row is read from a labeled line and parsed as a labeled integer. A pattern that matches any digit is banned (A3).

The rows run in a node environment. They render the synthetic fixture with the real renderer, and they read the CSS and the two partials with `fs`. They need no Chrome, no PDF, no release and no real lesson.

### 5.4 The rows of the order round

Rows B8 and B9 of section 3.3, with the mutants MB12 to MB16 of section 3.4. They extend `dashboard/__tests__/science-lesson-batch.test.ts`, and they use the same helpers.

### 5.5 Mutants the Red roles of Phase 2 must kill

| Id | Mutant | Row that must fail |
|---|---|---|
| MV1 | `.bl-en` falls back to `10.5pt`. | LV1 |
| MV2 | `.science-step h2` falls back to `12pt`. | LV2 |
| MV3 | The step badge holds `10pt`. | LV3 |
| MV4 | Two step ids share one band colour. | LV4 |
| MV5 | One band colour is a grey. | LV5 |
| MV6 | The write space falls back to `10mm`. | LV6 |
| MV7 | The drawing space falls back to `45mm`. | LV6 |
| MV8 | The CSS holds one forbidden token, for example `box-shadow`. | LV7 |
| MV9 | The renderer still inserts the key. | LV8, LV9 |
| MV10 | The shell keeps the marker `<!--science:key-->`. | LV11 |
| MV11 | The picture box drops the caption. | LV10 |
| MV12 | The key builder returns an empty string. | LV12 |
| MV13 | The student document prints one slot marker per bilingual field, so the answer markers come back. | LV13 |

Each mutant is a change to the scratch reference implementation of the new look. The scratch copy sits outside the repository, and the proof prints one line per mutant.

### 5.6 The proof protocol of Phase 2

1. The Red commit of the new-look round holds the new test file and the amended frozen file, and no other change to the product tree.
2. At the Red base, `LOOK_TEST_COMMAND` exits 1. The first failure names the old body type or the key that is still in the student document.
3. The reference proof: a scratch copy of the Science CSS, the two partials and the renderer, outside the repository, passes every row LV1 to LV13 and every row B8 and B9. The proof prints one label per row.
4. The mutant proof: each mutant MV1 to MV13 and each mutant MB12 to MB16 is applied to the scratch copy in turn, and the matching row fails. The proof prints one line per mutant.
5. The Red files do not change between the Red commit and the Green commit: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-look-v2.test.ts dashboard/__tests__/science-render.test.ts dashboard/__tests__/science-lesson-batch.test.ts` prints nothing.
6. At the Green head, `LOOK_GREEN_TEST_COMMAND` and `ORDER_GREEN_TEST_COMMAND` exit 0 with 0 skipped.
7. The `LOOK_CONTRACT_GUARD` set of changed files equals the expected set of N2-D1.

### 5.7 Fixtures, mocks, and the live-behavior proof of Phase 2

- **Fixtures:** the fixture module of section 3.1 stays unchanged. The new-look rows build the base synthetic package with `buildSciencePackage()` and the permuted one with `buildPermutedScienceLesson()`. The order file of rows B8 and B9 holds synthetic ids of the `sci.test.` grammar, one per line, in a temp folder.
- **Mocks:** none. The rows render the real document with the real renderer and read the real CSS and the real partials. The order rows spawn the real script as a child process.
- **Temp files:** every fixture file goes to a folder made with `fs.mkdtempSync(path.join(os.tmpdir(), ...))`, and the test removes it at the end. Nothing is written inside the repository.
- **The live-behavior proof** is the lesson 1 reprint and its look check. It runs on a Claude route, over the real package of lesson 1, and it reads every page image.

### 5.8 Architecture guardrails and changed-contract risks of Phase 2

**Guardrails.**

- The new look changes no file of `dashboard/lib/lesson-package/`, no file of the Primary group, and no file of the Math group.
- The new look adds no npm dependency and no new file outside the one test file.
- The key builder and the key partial stay in the repository. Nothing deletes them.
- The checker rows and the package schema stay byte-unchanged, and the `SCHEMA_DIFF_GUARD` proves it.
- The picture placeholder holds no `img` element and no `url(`, because the print rule `PR2` scans every partial and PDF/X-1a rejects a remote file.

**Changed-contract risks.**

- The student document changes on purpose. The 9 rows of section 5.1 change, and the log holds the blob before and the blob after.
- The batch print script gains the `--order` flag. A lesson task that calls it by another name fails.
- The `PRINT_COMPILE` labels change: the key labels go, and the slot count changes to `printable_slots`. A log of an earlier phase that still holds `key_heading_count: 1` is a fault of that phase, not a fault of this one.
- The band colour can drift from the step list. Row LV4 counts the colours and the step ids, so a new step without a colour fails.
- The type can drift below the floor. Rows LV1, LV2 and LV3 read the compiled CSS, so a scratch CSS counts too.
- The key can come back through another path. Rows LV8 and LV9 read the rendered document, not the CSS, so a key that enters by a partial fails.

### 5.9 Anti-pattern coverage of Phase 2

| Id | Class | The defense of Phase 2 | Where |
|---|---|---|---|
| A3 | Digit-only as a labeled count | Every count of a new-look row is parsed as a labeled integer: the type in points, the height in millimetres, the colours, the slots and the markers. The row prints the label `small_type_faults: 0` and `band_greys: 0` and compares the integers. A pattern that matches any digit is banned. | LV1 to LV13, 5.3 |
| A4 | Vacuous pass on nothing done | The band count is 12 and the distinct count is 12, so a CSS with no band rule fails instead of passing. The small-type count is printed before the comparison, so a CSS with no rule at all cannot pass. The slot row prints both numbers, so a document with no marker fails. The order rows fail on an empty order file and on an empty folder. | LV1 to LV13, B8, B9 |
| A5 | False-claim text vs test reality | The Red log names the failing rows and the reason. The Green log holds the exit codes of the two commands and the guard results. The look check of the reprint names the rules that read `not applicable`, so no rule is claimed as a pass without a proof. | 5.6, 4.3 |
| A6 | Registry-note overstatement | The board entry names the card state and the new look. The look check names the open findings. A rule that cannot pass reads `not applicable`, never `pass`. | 5.2, 4.3 |
| A7 | Over-broad filter swallowing real hits | The forbidden-token scan of the CSS reads a fixed list of tokens, and it reads the whole rule, not a filtered line. The leak check excludes by path only. The `not applicable` records name their rule number, so no finding is dropped by a word filter. | LV7, 4.3 |
| A2 | Consent-blind publish gate | No publish gate runs. The substitute is the leak check and the open publication Task R2hqbW5pYmI1YUxKRU52Sw. | 3.7 |
| A9 | Pre-existing test references archived track paths | The rules and the conventions are read from `measure/archive/science_p3_look_20261205/` and `measure/archive/science_p3_look_v2_20261205/`. The archive-or-tracks rule of section 3.13 applies to any path of a closed card. | 5.1 |
| A10 | Generated-facts drift after a structural change | Not applicable. The project holds no `measure/generate.sh` and no `measure/generated/` folder. | 5.13 |
| A1, A8 | Retired entries | No action. The numbers stay reserved. | — |
| A11 | Reserved | The catalog names A11 as the first project entry, and the file holds no A11 entry yet. No defense is defined for a class that does not exist. | — |

### 5.10 Review applicability of Phase 2

| Review | Applies | Scope of Phase 2 |
|---|---|---|
| A (record and spec accuracy) | Yes | The Red log of the order round with the mutants MB12 to MB16, the Red log of the new-look round with the mutants MV1 to MV13, the blob before and the blob after the frozen file, the guards of section 6 with their controls, and the set of the changed files of `LOOK_CONTRACT_GUARD`. |
| Security (B) | Narrow | The argument handling of `--order`, the output path rule of the batch print script, no write inside the repository, no real data in a committed file or a log, and no answer text in the student document. |
| UX/API (C) | Yes | The type sizes, the band colours, the picture box, the key placement, the labels of the new-look rows, the labels of the order check, the exit codes and the `PRINT_COMPILE` labels. |
| Adversarial testing | No separate role | The hostile rows are the mutants of section 5.5, and they run in Red. |
| Browser | No | The new-look rows open no browser. The look check of the lesson 1 reprint is the visual pass over the page images. |
| Content review | No | The phase changes no lesson text. The content review of the lessons runs at the end of the card. |

### 5.11 The routes of Phase 2

| Task | Route | Rule |
|---|---|---|
| The base task | any | It reads the spec, the plan and this file. |
| The order pre-flight | Claude | It reads the release and the real snapshot. |
| The order Red round 2 | any, a family different from the Green round 2 role | Synthetic and ASCII. It opens the spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture module. |
| The order Green round 2 | any, a family different from the Red round 2 role | The same file rule. The `--order` flag reads a file that the role receives as a path. |
| The new-look Red round | any, a family different from the Green round role | It opens the same files, and it opens the archived look cards under `measure/archive/`. |
| The new-look Green round | any, a family different from the Red round role | The same file rule. It never opens a handoff folder. |
| The lesson 1 reprint | Claude | It reads the real package of lesson 1. |
| The look check of the reprint | Claude review role | It reads the page images, which hold the lesson text. |

A non-Claude role of this phase never opens the release folder, a handoff folder, the real snapshot, a real package, the topic list, a slot list, a week file, a Primary lesson, `primary_template.html`, or `lib/lesson-package/checks.ts`. It runs the Thai filter first on any other file it opens.

## 6. Guards with controls

Each guard has a control that must trip. A guard without a control is not a guard. The commands of the Phase 1 guards sit in section 3.7. The commands of the Phase 2 guards sit here.

| Guard | What it proves | Control |
|---|---|---|
| `THAI_GREP` | No Thai character in the files of this track, and none in the internal folder. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` | No release id, standard id or release label outside `measure/`, and no tracked file of this track holds a real node id. | The first clause with `-c` on the track spec of lesson 1 prints a count of 1 or more. The second clause with `-c` on `measure/archive/science_p3_book1_lesson1_20261204/spec.md` prints a count of 1 or more, because that file holds a pin. |
| `SCHEMA_DIFF_GUARD` | The lesson shape, the package schema, the checker rows and the release script did not change in the phase. | `git diff --name-only e077ab8a HEAD -- dashboard/lib/science/styles.ts` prints a count of 1 or more, because Phase 2 changed that file and no later phase changes it again. |
| `LOOK_CONTRACT_GUARD` | The set of the files that the new look changed equals the expected set of N2-D1. A file outside the set, for example the key builder, makes the count larger and the guard fails. | A scratch set that adds `dashboard/lib/science/answer-key.ts` to the expected set fails the equality. |
| `PACKAGE_PATHS` | The package of the lesson sits in the internal folder and no tracked file holds it. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `PDF_PATHS` | The PDF of the lesson sits in the internal folder and no tracked file holds it. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `INDICATOR_ORDER` | The indicator of each package is the entry for its lesson number in the order file of the pre-flight. | The same command on a package whose indicator differs from the entry for its lesson number exits non-zero. |
| `ORDER_PREFLIGHT` | The order file holds the P3 indicators in strand order, and the file stays outside the repository. | The same probe on a copy of the file inside the repository gives `order_file_tracked: 1`. |
| `RELEASE_VERIFY` | The snapshot still matches the release. | The same command with a copy of the release that holds one changed id exits 1. |
| `PACKAGE_CHECK` | The package of the lesson has no FAIL row. | The same command on a copy of the package with one step removed exits 1 and names the step. |
| `SLOT_LIST` | The slot list of the lesson holds one line per bilingual field, and no Thai. | The same command on a package with one Thai code point exits 1 and prints nothing. |
| `PRINT_COMPILE` | The PDF/X-1a file of the lesson passes every label, and the student book holds no key. | The same job with one changed label in the scratch script must fail the label check. |
| `LOOK_CHECK` | Every page of the lesson is listed, and no blocking finding stays open. | The look file of a lesson with a missing page row holds a `pages_listed` label below the page count, and the check fails. |
| `PROJECT_TESTS` | The full suite passes in one run. | A run with the storytime capture fault of the full suite is a fault of that track (`spec.md` F23), not a fault of this card. The log names the fault. |
| `PROJECT_LINT` | The problem list equals the base list of section 1.3. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | The types are sound. | A scratch file with one type error exits non-zero. |
| The Red byte rule | The Red files of a round do not change between the Red commit and the Green commit. | `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing. A scratch commit that changes one byte prints a line. |

## 7. Review applicability

One review pass covers the card, at the end of it. No second round follows. Only a wrong-output finding blocks.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red logs of the two rounds (the reference proofs and the mutants), the guards of section 6 with their controls, the blob before and the blob after the frozen test file, and the no-hard-coding check of the harness. |
| Security (B) | Narrow | The output path rule of the batch print script, the image path rule of the look input script, the argument handling of `--order`, no write by the checker, no lesson text and no Thai in the output, no answer text in the student document, and no real data in a committed file or a log. |
| UX/API (C) | Yes | The lesson list, the file names, the check ids, the labels, the exit codes, the `--json` keys and the `--slots` format, the type sizes, the band colours and the new `PRINT_COMPILE` labels. |
| Content review | Yes, on a Claude route, in the same pass | Section 4.4: the blocking set. It reads the real packages of a sample of the lessons. Its log holds findings by lesson, step and item number, no lesson text, and no node id. |
| Adversarial testing | No separate role | The hostile rows are in Red (the mutants of sections 3.4 and 5.5). |
| Browser | No | No rendered page in a browser. The look check is the visual pass over the page images. |

The sample of the lessons for the content review: lessons 2, 8 and 14. The PM can name another sample. The reason for the default: the first lesson of the card, one lesson of the middle, and the last lesson of the card.

## 8. Routes per task

| Task | Route | Rule |
|---|---|---|
| The order Red round 2 and the Green round 2 | any, on different model families | Synthetic and ASCII. They open the spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture module. |
| The new-look Red round and the Green round | any, on different model families | The same file rule, and the archived look cards under `measure/archive/`. |
| The order pre-flight | Claude | It reads the release and the real snapshot. |
| Lesson 2 to lesson 14 | Claude | Reads the release row of its indicator and writes the real package, the topic list line and the slot list. |
| `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER`, `ORDER_PREFLIGHT`, `PRINT_COMPILE`, `PDF_PATHS`, `LOOK_CHECK` | Claude | A FAIL detail names real node ids. The slot list holds the lesson text. The page images hold the lesson text. |
| Project memory | any | Reads the logs and the memory files. |
| The review pass | any independent role | Reads the logs and the committed diff. It never opens a real package. |
| The content review | Claude | Reads the real packages of the sample. |

A non-Claude role never opens: the release folder, a handoff folder (the real snapshot, a real package, the topic list, a slot list), a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts`, or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

## 9. The phase_base_sha capture points

- The orchestrator runs `git rev-parse HEAD` right after the strategy commit of a phase lands, with no other commit between.
- That value is `phase_base_sha` of the phase. The orchestrator writes it into the phase heading as `[phase_base_sha: <sha>]`. It is immutable. The heading edit changes `plan.md` only, and it does not move the base.
- The capture comes before the base task of the phase, before any file outside `measure/` changes, and before any folder under `~/Desktop/handoff/` changes.
- `track_base_sha` is the parent of the first commit of the track. It is the base of the leak checks of the card.
- **Phase 1** captured its base at `e077ab8a2e354e8ede4cc69103bde41576fe01ae`, right after the Phase 1 strategy commit landed. The heading and the base never move.
- **Phase 2** captures its base right after this strategy commit lands, with no other commit between. This value is the base of the new-look phase and of the order work. It must not be a sha that predates this strategy commit.
- **Phase 3** captures its base right after the Phase 2 closeout commit lands. **Phase 4** captures its base right after the Phase 3 closeout commit. **Phase 5** captures its base right after the Phase 4 closeout commit.
- The role base of a round is the head after the previous round commit. The orchestrator captures it the same way, and it is separate from the phase base.
