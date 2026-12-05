# Test strategy: Science Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Track: `science_p3_book1_lessons_2_14_20261205`. Written 2026-12-05. Revised 2026-12-05 after the plan check of `e077ab8a`, which found two wrong-output defects, and after the PM decision of 2026-12-05, which shelved the card behind a look pick. Runner: Vitest 5.1 in `dashboard/`. This file covers the shared harness of Phase 1 (section 3) and the per-lesson checks of every lesson task (section 4).

The PM light gates apply (PM card of 2026-12-05 04:05, plan.md line 3). One Red/Green round for the shared harness, then one content task per lesson with its package check, print compile and look check, one review pass at the end of the card, and a closeout. Only a wrong-output finding blocks the card. All other findings go to `measure/tech-debt.md`.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition: a mutant of section 3.4, or a named control.

## 1. Track facts

### 1.1 Facts

| Item | Value |
|---|---|
| Track and short id | `science_p3_book1_lessons_2_14_20261205`; `science_p3_book1_lessons_2_14` |
| Role base | The parent of the commit that adds this track folder. It predates the strategy commit, so it is not the phase base. |
| Goal | 13 lesson packages of Science Advantage P3 Book 1, in English with the Thai slots marked, each with its package check, print PDF and look check. |
| Lessons | Lessons 2 to 14. Lesson N takes the Nth P3 indicator in the strand order of the snapshot (`spec.md` F20). |
| Publication | Option A is in force (`spec.md`, the publication rule). The real packages, the topic list, the slot lists and the PDFs stay in `~/Desktop/handoff/science-p3-b1/`. No role of this track pushes. |
| Where real data lives | `~/Desktop/handoff/science-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`). No test reads it. |
| Node id rule | No tracked file of this track holds a real node id and no lesson text. The rule of this card is stronger than the rule of lesson 1. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |
| Routes | Every lesson task is Claude, because a lesson reads the release topic and writes the marked Thai slots. The harness tasks are any, because their fixtures are synthetic and ASCII. |
| Plan check | The spec review of `e077ab8a` found two wrong-output defects: the PDF name with a leading zero, and no check of the Nth-indicator rule. This revision fixes both. | `measure/runs/science_p3_book1_lessons_2_14_20261205/spec-review-e077ab8a.json` |
| Card state | The PM replaced this card on 2026-12-05. The card waits for a look pick, the new light card `science_p3_look_20261205` comes first, and this track reopens after its Phase 1 harness lands. | the dated notes of `plan.md`, Phase 1 |

### 1.2 Phase map, risk, and review applicability

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 The shared harness and lessons 2 to 6 | medium | The harness is the only automated check of the batch print and look tooling that all 13 lessons use. A batch tool that writes into the repository publishes real lesson data. | Narrow: the output path rule of the batch print script, the image path rule of the look input script, and no real data in a committed file | Yes: the lesson list, the file names, the CLI exit codes and the labels | No separate role. The hostile rows are in Red. | No browser tool. The look check is the visual pass over the page images (`LOOK_CHECK`). |
| 2 Lessons 7 to 10 | medium | The checker is the only automated gate on the content, and the content has no other oracle. A skipped row passes a wrong lesson. | Narrow: the CLI argument handling, no write by the checker, and no Thai in the output | Yes: the check labels and the exit codes | No separate role. The hostile rows are in Red. | No |
| 3 Lessons 11 to 14, the memory and the closeout | high | A wrong brand, document title, or answer key goes to a printer. The Thai card and the publication card leave the machine. | Narrow: the `--out` containment, no node id in the PDF, the one upload of the later Thai card | Yes: the render labels, the key text, the title and the CLI exit codes | No separate role. The hostile rows are in Red. | No browser tool. The look check is the visual pass over the page images (`LOOK_CHECK`). |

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

## 3. Phase 1: the shared lesson harness and lessons 2 to 6 (risk: medium)

Phase 1 holds one Red/Green round for the harness, then one lesson task for each of lessons 2 to 6. The harness is the only automated check of the batch print and look tooling that all 13 lessons of the card use. A batch tool that writes into the repository publishes real lesson data. The risk of this phase is `medium`, as section 1.2 holds.

**Scope note 2026-12-05.** The PM replaced this card, because Daniel's look review of the lesson 1 PDF found the pages not engaging enough for a primary science book. The new light card `science_p3_look_20261205` comes first. This track is shelved after its Phase 1 harness lands, and it reopens when Daniel picks the look. The Phase 1 scope is therefore the harness alone, and the Green scope is exactly the committed rows B1 to B7. The lesson tasks of every phase wait for the reopening. The indicator order work is deferred with them, as P1-D13 to P1-D16 and as the dated deferral of `plan.md`.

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
| The PDF/X-1a file of lesson N | `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf` | N with no leading zero, from 2 to 14. |
| The look check file of lesson N | `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md` | N with no leading zero. |
| The log of lesson N | `measure/runs/science_p3_book1_lessons_2_14_20261205/lesson-NN.log` | NN with two digits. |

The PDF name carries no leading zero, because the lesson 1 file carries none. The look check file is the one tracked file of a lesson, and it holds no lesson text and no node id.

**P1-D8 The node id rule.** Default: no tracked file of this track holds a real node id and no lesson text. The second clause of `RELEASE_LEAK_CHECK` is the guard, and it runs over the track folder after every phase commit. The harness files sit outside that folder, so row B7 of section 3.3 covers them.

**P1-D9 The lesson task template.** Default: the five steps of `plan.md`. Find the indicator, write the English package, take the node tags from the snapshot, run `PACKAGE_CHECK` then `SLOT_LIST`, then run `PRINT_COMPILE` and `LOOK_CHECK`. The checks of each step sit in section 4.

**P1-D10 The reading level and the science scope of a lesson.** Default: the science content of a lesson stays inside the row of its indicator. Each sentence holds one idea and 12 words or fewer. An instruction is an imperative of 10 words or fewer, a question stem is 12 words or fewer, and a choice is 6 words or fewer. The words come from the Starters list, the glossed science words of the lesson, and the names of the objects the lesson uses. The text uses the present simple, no passive and no idiom.

**P1-D11 The Thai slot rule.** Default: the `th` field comes first in every bilingual field, and every `th` holds a `[TH: <hint>]` marker. The hint runs 2 to 8 English words and names the role of the Thai line. It is not a translation. The package holds 0 Thai characters.

**P1-D12 The answer reference rule.** Default: step 7 holds `answer_option_id`, which names one option of its question. Step 9 holds `definition_order`, a permutation of the match ids, and `answer_word`, an entry of `word_bank`. Step 11 holds `model_answer`. Steps 5, 6, 8 and 10 hold `answer`, which is a model or the flag `open`.

**P1-D13 to P1-D16 are the design of the reopened lessons card.** They are deferred from Phase 1 on 2026-12-05, and the dated deferral sits in `plan.md`. The Green role of Phase 1 implements the committed rows B1 to B7 only.

**P1-D13 The indicator order pre-flight.** Default: a Claude-route task, the first task of the reopened card, before any lesson task. It reads the release and the real snapshot, and it writes the ordered P3 indicator ids of strand order to `~/Desktop/handoff/science-p3-b1/topics/p3-indicator-order.txt`, one id per line, ASCII, never tracked. The log holds labels and counts only: `p3_indicators`, `p3_indicators_after_lesson_1`, `order_file_sha256` and `lessons_that_can_be_written`. No id goes into a tracked file or a log.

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

Rows B8 and B9 are deferred to the reopened card on 2026-12-05, as P1-D15. They are not part of the Phase 1 scope, and the Green role of Phase 1 does not implement them. They extend the same test file, and they use the same helpers. The order file of the test holds synthetic ids only, and it sits in a temp folder.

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

The mutants MB12 to MB16 are deferred to the reopened card on 2026-12-05. The Phase 1 scope is the mutants MB1 to MB11.

### 3.5 The proof protocol

1. The Red commit holds the new test file and no other change to the product tree.
2. At the Red base, `RED_TEST_COMMAND` exits 1, and the first failure names a missing export or a missing command of the harness.
3. The reference proof: a scratch implementation of the harness, outside the repository, passes every row. The proof prints one label per row.
4. The mutant proof: each mutant MB1 to MB11 is applied to the scratch copy in turn, and the matching row fails. The proof prints one line per mutant. The mutants MB12 to MB16 come with the reopened card.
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
- The Red round 2 and the Green round 2 of the indicator order work are deferred to the reopened card, as P1-D15.
- The inner loop of a role runs `npx vitest run --changed <role_base_sha> __tests__/science-lesson-batch.test.ts` in `dashboard/`. The test reads files with `fs`, so the file name must stay in the command.
- `TMPDIR` is `/home/daniebo/.cache/tmp` for every run of the phase.

### 3.7 The guards with controls

Each guard has a control that must trip. A guard without a control is not a guard.

| Guard | Command and pass | Control |
|---|---|---|
| `SCHEMA_DIFF_GUARD` | Repo root. `git diff --name-only <phase_base_sha> HEAD -- dashboard/lib/workbook-schema.ts dashboard/lib/science dashboard/templates/partials/science dashboard/scripts/check-science-package.ts dashboard/scripts/print/make-science-lesson-pdf.ts` prints nothing. The log holds `schema_diff_files: 0`. | The same command with `dashboard/scripts/print/make-science-lessons-pdf.ts` added prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` first clause | Repo root. `git grep -n -I -e 'th-primary' -e 'sci\.standard\.' -e 'sci-th-primary-2026' HEAD -- . ':(exclude)measure'` prints nothing, and `git ls-files -- content/science content-internal` prints nothing. The `--cached` flag goes right after `git grep`. | The first clause with `-c` on the track spec of lesson 1 prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` second clause | Repo root. `git ls-files -- measure/tracks/science_p3_book1_lessons_2_14_20261205` gives `track_files: <n>` with n above 0. Then `git grep -n -I -E '\bsci\.[a-z0-9-]+\.[a-z0-9-]+' HEAD -- measure/tracks/science_p3_book1_lessons_2_14_20261205` prints nothing. When `track_files` is 0, the result is `not applicable`, never `pass`. | The second clause with `-c` on `measure/archive/science_p3_book1_lesson1_20261204/spec.md` prints a count of 1 or more, because that file holds a pin. |
| `THAI_GREP` | Repo root. The command of `plan.md` with the two new script paths added. Pass: exit 1 and no output. A pathspec error exits 128, so the guard fails on any exit other than 1. The `--cached` flag goes right after `git grep`. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| The handoff Thai counts | `LC_ALL=C.UTF-8 grep -rcP '[\x{0E00}-\x{0E7F}]' ~/Desktop/handoff/science-p3-b1/package ~/Desktop/handoff/science-p3-b1/topics ~/Desktop/handoff/science-p3-b1/slots`. The log holds one labeled count per folder. Every count is 0. | The same command with `-c` on a file of the release holds Thai. The count is above 0, so the probe can see a hit. |
| `PACKAGE_PATHS` | Orchestrator environment, Claude route. The package of lesson N is `~/Desktop/handoff/science-p3-b1/package/sNN.json`. The log holds `package_path`, `package_exists: yes`, `package_bytes: <n>` and `package_tracked: 0`. The tracked count comes from `git ls-files -- '*.json'` piped to a count of the names that hold `sNN.json`. | The same tracked-count probe on `measure/tracks/science_p3_book1_lessons_2_14_20261205/metadata.json` prints a count of 1 or more. |
| `PDF_PATHS` | Orchestrator environment, Claude route. The PDF of lesson N is `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, where N carries no leading zero. The log holds `pdf_path`, `pdf_exists: yes`, `pdf_bytes: <n>` and `pdf_tracked: 0`. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `INDICATOR_ORDER` | Orchestrator environment, Claude route. Deferred to the reopened card on 2026-12-05. `npx tsx scripts/print/make-science-lessons-pdf.ts --packages <package folder> --order <order file>` writes nothing and needs no Chrome and no PDF. Pass: exit 0, `indicator_order: ok` for every lesson of the folder, and `indicator_order_result: pass`. A wrong indicator prints `indicator_order: mismatch`, a repeated indicator prints `indicator_order: repeated`, and a missing entry prints `indicator_order: missing`. Each case exits non-zero. The log holds the lesson number and the label, never an id. | The same command on a package whose indicator differs from the entry for its lesson number exits non-zero and names the lesson. |
| `PROJECT_TESTS` | The full suite in one run, no filter. | A run with the storytime capture fault of the full suite is a fault of that track (`spec.md` F23), not a fault of this card. The log names the fault. |
| `PROJECT_LINT` | The problem list equals the base list of section 1.3. The scoped eslint of each file this phase adds exits 0 with `--max-warnings 0`. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | Exit 0. | A scratch file with one type error exits non-zero. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing. | A scratch commit that changes one byte prints a line. |

### 3.8 The per-lesson contract of lessons 2 to 6

Every lesson task of this phase runs the same contract. The detail of each step sits in section 4.

| Step | Command or action | Pass | Where |
|---|---|---|---|
| 1 Find the indicator | Read the release row of the indicator, then write one line of the topic list. | One line in `~/Desktop/handoff/science-p3-b1/topics/lessons-2-14.tsv`, outside the repository. | 4.1, P1-D5 |
| 2 Write the English package | Write `~/Desktop/handoff/science-p3-b1/package/sNN.json`. | 12 steps in order, the kinds of F2, a slot marker in every `th`, the answer references of P1-D12, and 3 pictures with a `forge_brief`. | 4.1 |
| 3 Add the node tags | Read the snapshot only. | Every id is in the snapshot, and at least 1 step tags the indicator. | 4.1 |
| 4 Check the package | `PACKAGE_CHECK`, then `INDICATOR_ORDER`, then `PACKAGE_PATHS`, then `SLOT_LIST`. | Exit 0, 0 FAIL, `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `indicator_order: ok`, and `package_tracked: 0`. | 3.7, 4.1 |
| 5 Compile and look | `PRINT_COMPILE`, then `PDF_PATHS`, then `LOOK_CHECK`. | Every label of section 4.2 holds, `pdf_tracked: 0`, every page is listed, and no blocking finding stays open. | 3.7, 4.2, 4.3 |

Each lesson task writes its labels to `measure/runs/science_p3_book1_lessons_2_14_20261205/lesson-NN.log`, where NN carries two digits. The log holds the labels of the package check, the slot list, the print compile and the look check. It holds no lesson text and no node id. The review pass reads that log, so it never opens a real package.

The indicator of lesson N comes from the order file of the pre-flight task, and `INDICATOR_ORDER` proves it. The pre-flight and the order check return with the reopened lessons card, so neither is a Phase 1 gate. When the pre-flight reports fewer than 13 P3 indicators after the indicator of lesson 1, the lesson tasks stop at the last available indicator, and the card records the shortfall in its closeout note.

The English of a lesson follows P1-D10. The science content stays inside the row of its indicator. The checker proves the form. The content review of section 4.4 is the acceptance test for the meaning.

Every lesson task of this phase must satisfy these guard rows of section 3.7: `PACKAGE_PATHS` in step 4, `PDF_PATHS` in step 5, the two clauses of `RELEASE_LEAK_CHECK` after the phase commit, and `THAI_GREP` with the handoff Thai counts over the new files. The Red rows B1 to B7 hold for the card as a whole, and the Green gate of the harness proves them before the first lesson task starts.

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
- The new files sit outside `dashboard/lib/`, so the Science library and its schema stay unchanged.
- The harness adds no npm dependency and changes no template.
- The look input script writes only into a folder outside the repository.

**Changed-contract risks.**

- The batch print script adds a new CLI contract. Its flags and its labels are fixed by P1-D3, and the `--order` flag is fixed by P1-D14. A lesson task that calls it by another name fails.
- The indicator order file can drift from the topic list. `INDICATOR_ORDER` compares the package with the order file, and the content review reads the release row of the indicator. A wrong indicator stops the card.
- The lesson list can drift from the plan. Row B1 and the `--list` output catch the drift at the test. The board of `measure/tracks.md` catches it at the plan.
- A package whose file number differs from its meta lesson number puts a lesson in the wrong file name. Row B5 catches it before any render.
- The look input script can drift from the look check method. The strategy fixes 110 dpi and the `page-<n>.png` names, and `spec.md` F13 stays the source.
- The Red file can drift between the Red commit and the Green commit. The byte rule of section 3.7 catches it.

### 3.11 The intentionally-red aggregate suite

The Red commit adds a failing test file, so the full suite is red between the Red commit and the Green commit. The handling is:

- The Red base records the expected failure list. Only the new file fails. Every other test file passes.
- The full suite is not a gate at the Red base. The Red gate is `RED_TEST_COMMAND`.
- The Green gate runs the full suite once, with the new file green, and no other failure.
- A failure outside the new file at the Red base is a fault of the base. The Red log names it.
- No plan line and no log line calls the red state a pass (A5).

### 3.12 Artifact tests and live behavior tests

The harness test is an artifact test. It proves the contract of the tooling over synthetic fixtures. It never opens a browser, a PDF, a package of a real lesson, or the release.

The live behavior of a lesson is proved by `PRINT_COMPILE` and `LOOK_CHECK` on a Claude route. There, the real package renders to a real PDF and a vision pass reads every page.

A green harness test proves no live output. The card keeps the two kinds of evidence apart. A lesson task records both.

### 3.13 Anti-pattern coverage

Every row of section 3.3 and every guard of section 3.7 defends against a named anti-pattern of `measure/anti-patterns.md`.

| Id | Class | The defense of Phase 1 | Where |
|---|---|---|---|
| A3 | Digit-only as a labeled count | Every count is read from a labeled line and parsed as a labeled integer. The test parses `steps: 12` with an anchored pattern and compares the integer. The look check compares `pages_listed` with `pages` as two labeled integers. A pattern that matches any digit is banned. | B2, 3.7, 3.8, 4.3 |
| A4 | Vacuous pass on nothing done | Every guard prints a labeled count and passes only on the expected value. The second clause of `RELEASE_LEAK_CHECK` prints `track_files` first, and a count of 0 gives `not applicable`, never `pass`. The `THAI_GREP` guard fails on any exit other than 1, so a pathspec error never passes. Row B1 fails on an empty list. The tracked-count probes of `PACKAGE_PATHS` and `PDF_PATHS` have a control that prints a count above 0. The indicator order check fails on an order file with no entry for a lesson, and it fails on an empty list. | B1, B8, B9 (deferred), 3.7 |
| A5 | False-claim text vs test reality | Every log line names its command and the exit code of that command. The lint base list of section 1.3 is copied by one run. The red state of section 3.11 is never called a pass. | 1.3, 3.11 |
| A6 | Registry-note overstatement | The board entry and the review note name the open findings. A wrong-output finding blocks the card. Every other finding is a debt row. | 3.14, 6 |
| A7 | Over-broad filter swallowing real hits | The filters of the guards are path globs and code point ranges. The first clause of `RELEASE_LEAK_CHECK` excludes by path, never by English words. The Thai filter is a code point range, not a word list. Each guard has a control that prints a count above 0. | 3.7 |
| A2 | Consent-blind publish gate | No publish gate runs in this card. The substitute is the leak check plus the open publication task. The track never pushes, and the publication Task R2hqbW5pYmI1YUxKRU52Sw stays open. | 3.7, 3.15 |
| A9 | Pre-existing test references archived track paths | Every reference to a lesson 1 path resolves through the archive-or-tracks rule. The rule prefers `measure/archive/<id>/` and falls back to `measure/tracks/<id>/`. The control path of the second clause uses that rule. | 3.1, 3.7 |
| A10 | Generated-facts drift after a structural change | Not applicable. The project holds no `measure/generate.sh` and no `measure/generated/` folder. The audit looks for neither. | 3.13 |
| A1, A8 | Retired entries | No action. The numbers stay reserved. | — |

### 3.14 Review applicability

| Review | Applies | Scope of Phase 1 |
|---|---|---|
| A (record and spec accuracy) | Yes | The Red log of the harness, the reference proof and the mutants of section 3.4, the guards of section 3.7 with their controls, and the no-hard-coding check of the harness. The harness hard-codes contracts, not data: the 25 row ids and the 12 step ids are contracts, and a real node id or lesson text is data. The proof of rows B8 and B9 comes with the reopened card. |
| Security (B) | Narrow | The output path rule of the batch print script, the image path rule of the look input script, the CLI argument handling, no write inside the repository, and no real data in a committed file or a log. The order file is internal, and the order check prints no id. |
| UX/API (C) | Yes | The lesson list, the file names, the CLI flags, the labels, the exit codes, the `--json` keys and the `--slots` format. The `--order` flag and its labels are part of the contract. |
| Adversarial testing | No separate role | The hostile rows are the mutants of section 3.4, and they run in Red. |
| Browser | No | The harness test opens no browser. The look check is the visual pass over the page images. |
| Content review | Yes, on a Claude route, in the review pass at the end of the card | Section 4.4. It reads the real packages of lessons 2, 8 and 14. |

### 3.15 Roles and routes

| Task | Route | Rule |
|---|---|---|
| Harness Red | any, family A | Synthetic and ASCII. It opens the spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture module. |
| Harness Green | any, a family different from Red | The same file rule. The Green role never opens the release folder, a handoff folder or a real package. |
| Harness Red round 2 | any, a family different from the Green round 2 role | Deferred to the reopened card on 2026-12-05. The order file of the test holds synthetic ids only. |
| Harness Green round 2 | any, a family different from the Red round 2 role | Deferred to the reopened card on 2026-12-05. The `--order` flag reads a file that the role receives as a path. |
| The indicator order pre-flight | Claude | Deferred to the reopened card on 2026-12-05. It reads the release and the real snapshot, and it writes the order file in the internal folder. |
| Lessons 2 to 6 | Claude | Reads the release row of its indicator and writes the real package, the topic list line and the slot list. |
| `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER`, `PACKAGE_PATHS`, `PRINT_COMPILE`, `PDF_PATHS`, `LOOK_CHECK` | Claude | A FAIL detail names real node ids. The slot list holds the lesson text. The page images hold the lesson text. |
| The review pass | any independent role | Reads the logs and the committed diff. It never opens a real package. |
| The content review | Claude | Reads the real packages of the sample. |

A non-Claude role never opens the release folder, a handoff folder, the real snapshot, a real package, the topic list, a slot list, a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts`, or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

### 3.16 The phase_base_sha capture point

- The Phase 1 base was captured at `e077ab8a2e354e8ede4cc69103bde41576fe01ae`, right after the Phase 1 strategy commit landed, with no other commit between.
- That value is `phase_base_sha` of Phase 1. The orchestrator wrote it into the Phase 1 heading as `[phase_base_sha: <sha>]`. It is immutable.
- The fix of the plan check lands inside the phase, so the base does not move. Every commit of this phase sits in `e077ab8a..HEAD`.
- The capture came before the base task of the phase, before the Red role edited a file outside `measure/`, and before any folder under `~/Desktop/handoff/` was created.
- The heading edit changes `plan.md` only. It does not move the base.
- The role base of the Red round 2 is the head after the Green round 1 commit. The orchestrator captures it in the same way, and it is separate from the phase base.

## 4. The per-lesson check design

Every lesson task runs the five steps of the template in `plan.md`. This section holds the checks of each step. It copies the design of lesson 1 (`measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md` sections 4.8, 4.9 and 7.8).

### 4.1 The package check (step 4)

The run happens in the orchestrator environment, after the package is written. It is never a vitest test.

1. `PACKAGE_CHECK`: exit 0 with 0 FAIL. Record the labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails`, `warns` and `result`. Expected: `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`.
2. Cross-check `slots` with an independent walk: a scratch `python3 -I` script counts the objects that have a `th` or `en` key in the real JSON and prints one label, `slots_independent`. It equals `slots`. The record gives both numbers.
3. `SLOT_LIST`: the line count equals `slots`. The Thai count of the slot list is 0. The slot list runs only after the package check passes.
4. `RELEASE_VERIFY` exits 0. The `PACKAGE_CHECK` row `release-verify` passes with `--release`.
5. The style rows: the ten rows pass. A WARN needs a note by step number.
6. A scratch script prints labeled counts: `objectives_per_step` as 12 integers, `pictures` (3), `approval_parts_draft` (4).
7. `grep -cP` for Thai on the package: 0. `git status --short` shows no new path.
8. The record holds labels, counts and hashes only: no lesson text and no node id.

### 4.2 The print compile (step 5)

The role reads the real package, so the route is Claude. It never prints PDF text. A scratch script prints labels only.

1. Preflight, with labels: `PACKAGE_CHECK` exit 0 with `result: pass`. `make-science-lesson-pdf.ts <package-NN> --out <chrome pdf> --dry-run` exit 0. `ss -ltn` shows 0 listeners on port 3127.
2. One heavy-run job runs a scratch script with `set -e`, in `dashboard/`: (a) the print script writes `~/Desktop/handoff/science-p3-b1/pdf/chrome/sNN.pdf`; (b) `make-pdfx.ts` converts it to `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`; (c) `make-pdfx.ts <that file> --check`; (d) the print script writes `chrome/sNN-repeat.pdf`. The folders are outside the repository. No port opens, because Chrome loads a `file://` URL.
3. Labels, each from `pdfinfo`, `pdffonts` and `pdftotext` through a scratch script:
   - `pages: <n>` and `page_size_ok: yes` (every page 595.28 x 807.87 pt within 2 pt, from `pdfinfo -f 1 -l <n> -box`).
   - `chrome_type3: 0` (the Chrome PDF, before conversion), `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `make_pdfx_check_exit: 0`.
   - `title_ok: yes` for both PDFs: the `Title:` line holds `Science Advantage` and neither `Primary Advantage` nor `Reading Advantage`.
   - `titles_found: 12` and `titles_in_order: yes`: the English title of each step, read from the package by the script, found in order in the text of the PDF/X file.
   - `key_heading_count: 1` and `key_start_page` equal to `pages` (the answer key is on the last page). A key that needs two pages is a layout fault to fix in the same round.
   - `thai_chars: 0` and `pdf_node_ids: 0` (no string of the form `sci.` with two more dotted segments) in the text.
   - `th_markers: <n>` equal to the `slots` label of `PACKAGE_CHECK` (`th_markers_equal_slots: yes`). Every bilingual field prints once, so a missing slot is a wrong output.
   - `pdf_sha256`, the file size, `repeat_text_equal: yes` and `repeat_pages_equal: yes` (the `pdftotext` outputs of the two Chrome PDFs are equal by `cmp`, and the page counts are equal).
   - `pdf_paths_in_repo: 0` and `port_3127_closed: yes` after the job.
4. The log holds labels, counts, hashes and paths. It holds no lesson text and no node id.

### 4.3 The look check (step 5)

- Input: the PDF/X-1a file that the print compile passed. `pdftoppm -r 110 -png <file> ~/.cache/sci-p3-look/lesson-NN/page` writes the images outside the repository. They hold the lesson text and never go into a commit.
- One Claude review role looks at every page image once, with the checklist of `spec.md` (d): the 12 steps in order with the right numbers; no clipped or overlapping text; every placeholder box has its label; every write-in area has room to write; the Thai slot markers are visible and before the English; the answer key is last. It also checks that the header reads `Science Advantage` and that no page is blank.
- The result file `measure/runs/science_p3_book1_lessons_2_14_20261205/look-check-lesson-N.md` has a table with one row for each page (page number, step numbers seen, finding ids or `ok`, blocking yes or no) and the label `pages_listed` equal to `pages`. It holds findings by page and step number, no lesson text, and no node id.
- Blocking (a wrong output): a missing or misplaced step; a wrong step number; clipped or overlapping text; a placeholder box without its label; a slot marker that is missing or after the English; the answer key not last; a blank page; a write-in area with no height. Everything else (spacing, taste, an orphan heading, a tight write-in area) goes to `measure/tech-debt.md`.
- One fix round. For a blocking finding, the role fixes the package (then `PACKAGE_CHECK` runs again and the new package sha256 is recorded) or the partials and CSS (then `GREEN_TEST_COMMAND` runs again). The print compile runs again. The role looks only at the changed pages: the pages whose `pdftotext` hash differs from the first compile (label `changed_pages`) and their neighbours. A blocking finding that remains becomes a `[b]` line with its reason and a debt row. The card goes on.
- If the fix changes the meaning of package text, the content review of section 4.4 reads the changed items inside the same review pass.

### 4.4 The content review (blocking set)

The checker proves form. The review pass is the acceptance test for meaning. The role reads the real package of the lesson and the release row of its indicator.

- A finding blocks only when it is wrong output: (1) an answer reference or model answer that is scientifically wrong or does not fit its question; (2) a statement that is false or outside the row; (3) a step that pupils cannot do (a missing material, or a missing picture they must use); (4) an unsafe activity; (5) Thai in the file; (6) a tag that does not fit its step. Everything else goes to `measure/tech-debt.md`.
- The reading level of the lesson: P3 Thai learners of English, about age 8 to 9, Starters level. These are defaults, checked by an advisory scratch script (not a gate). The script prints labeled counts only: `sentence_max_words` and `non_starters_words`.
  - Article and questions: one idea in each sentence, 12 words or fewer, present simple, no passive, no idiom.
  - Instructions: an imperative of 10 words or fewer. A question stem: 12 words or fewer. A choice: 6 words or fewer.
  - Words come from the Starters list, the 8 glossed science words, and the names of the objects the lesson uses. The role lowers `non_starters_words` before it stops. The log gives the final number and no word.
- The log holds findings by step and item number. It holds no lesson text and no node id.

## 5. Guards with controls

Each guard has a control that must trip. A guard without a control is not a guard. The commands of the Phase 1 guards sit in section 3.7.

| Guard | What it proves | Control |
|---|---|---|
| `THAI_GREP` | No Thai character in the files of this track, and none in the internal folder. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` | No release id, standard id or release label outside `measure/`, and no tracked file of this track holds a real node id. | The first clause with `-c` on the track spec of lesson 1 prints a count of 1 or more. The second clause with `-c` on `measure/archive/science_p3_book1_lesson1_20261204/spec.md` prints a count of 1 or more, because that file holds a pin. |
| `SCHEMA_DIFF_GUARD` | The Science contract files did not change in the phase. | The same command over the new batch print script prints a count of 1 or more. |
| `PACKAGE_PATHS` | The package of the lesson sits in the internal folder and no tracked file holds it. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `PDF_PATHS` | The PDF of the lesson sits in the internal folder and no tracked file holds it. | The same tracked-count probe on a tracked file of this track prints a count of 1 or more. |
| `INDICATOR_ORDER` | The indicator of each package is the entry for its lesson number in the order file of the pre-flight. Deferred to the reopened card on 2026-12-05. | The same command on a package whose indicator differs from the entry for its lesson number exits non-zero. |
| `RELEASE_VERIFY` | The snapshot still matches the release. | The same command with a copy of the release that holds one changed id exits 1. |
| `PACKAGE_CHECK` | The package of the lesson has no FAIL row. | The same command on a copy of the package with one step removed exits 1 and names the step. |
| `SLOT_LIST` | The slot list of the lesson holds one line per bilingual field, and no Thai. | The same command on a package with one Thai code point exits 1 and prints nothing. |
| `PRINT_COMPILE` | The PDF/X-1a file of the lesson passes every label. | The same job with one changed label in the scratch script must fail the label check. |
| `LOOK_CHECK` | Every page of the lesson is listed, and no blocking finding stays open. | The look file of a lesson with a missing page row holds a `pages_listed` label below the page count, and the check fails. |
| `PROJECT_TESTS` | The full suite passes in one run. | A run with the storytime capture fault of the full suite is a fault of that track (`spec.md` F23), not a fault of this card. The log names the fault. |
| `PROJECT_LINT` | The problem list equals the base list of section 1.3. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | The types are sound. | A scratch file with one type error exits non-zero. |
| The Red byte rule | The Red file of the harness does not change between the Red commit and the Green commit. | `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing. A scratch commit that changes one byte prints a line. |

## 6. Review applicability

One review pass covers the card, at the end of it. No second round follows. Only a wrong-output finding blocks.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red log of the harness (the reference proof and the mutants), the guards of section 5 with their controls, and the no-hard-coding check of the harness. |
| Security (B) | Narrow | The output path rule of the batch print script, the image path rule of the look input script, the CLI argument handling, no write by the checker, no lesson text and no Thai in the output, and no real data in a committed file or a log. |
| UX/API (C) | Yes | The lesson list, the file names, the check ids, the labels, the exit codes, the `--json` keys and the `--slots` format. |
| Content review | Yes, on a Claude route, in the same pass | Section 4.4: the blocking set. It reads the real packages of a sample of the lessons. Its log holds findings by lesson, step and item number, no lesson text, and no node id. |
| Adversarial testing | No separate role | The hostile rows are in Red (the mutants of section 3.4). |
| Browser | No | No rendered page in a browser. The look check is the visual pass over the page images. |

The sample of the lessons for the content review: lessons 2, 8 and 14. The PM can name another sample. The reason for the default: the first lesson of the card, one lesson of the middle, and the last lesson of the card.

## 7. Routes per task

| Task | Route | Rule |
|---|---|---|
| Harness Red | any, family A | Synthetic and ASCII. It opens the spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture module. |
| Harness Green | any, a family different from Red | Same file rule. |
| Lesson 2 to lesson 14 | Claude | Reads the release row of its indicator and writes the real package, the topic list line and the slot list. |
| `PACKAGE_CHECK`, `SLOT_LIST`, `PRINT_COMPILE`, `LOOK_CHECK` | Claude | A FAIL detail names real node ids. The slot list holds the lesson text. The page images hold the lesson text. |
| Project memory | any | Reads the logs and the memory files. |
| The review pass | any independent role | Reads the logs and the committed diff. It never opens the real package. |
| The content review | Claude | Reads the real packages of the sample. |

A non-Claude role never opens: the release folder, a handoff folder (the real snapshot, a real package, the topic list, a slot list), a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts`, or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

## 8. The phase_base_sha capture point

- The orchestrator runs `git rev-parse HEAD` right after the strategy commit of a phase lands, with no other commit between.
- That value is `phase_base_sha` of the phase. The orchestrator writes it into the phase heading as `[phase_base_sha: <sha>]`. It is immutable. The heading edit changes `plan.md` only, and it does not move the base.
- The capture comes before the base task of the phase, before any folder under `~/Desktop/handoff/`, and before the Red role edits a file outside `measure/`.
- `track_base_sha` is the parent of the first commit of the track. It is the base of the leak checks of the card.
- The Phase 1 point of section 3.16 is the capture right after the Phase 1 strategy commit.
