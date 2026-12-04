# Test strategy: Science Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Track: `science_p3_book1_lessons_2_14_20261205`. Written 2026-12-05. Runner: Vitest 5.1 in `dashboard/`. This file covers the shared harness of Phase 1 (section 3) and the per-lesson checks of every lesson task (section 4).

The PM light gates apply (PM card of 2026-12-05 04:05, plan.md line 3). One Red/Green round for the shared harness, then one content task per lesson with its package check, print compile and look check, one review pass at the end of the card, and a closeout. Only a wrong-output finding blocks the card. All other findings go to `measure/tech-debt.md`.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition: a mutant of section 3.2, or a named control.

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
- **Leak and Thai greps at the base:** `RELEASE_LEAK_CHECK` is clean outside `measure/`. `THAI_GREP` exits 1 with no output. The node id check of the plan prints nothing over the track folder, because the folder does not exist yet.
- Untracked, never staged: `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, and the paths of other tracks.

## 2. Shared rules

- Stage by explicit path.
- A test file that Red wrote does not change between the Red commit and the Green commit.
- At each closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- Fixtures are English, ASCII, and synthetic. The harness holds no id, title, or label of the real release.
- The lesson task template of `plan.md` holds the five steps of every lesson task. The roles of this file hold the checks of each step.
- The internal folder counts of `THAI_GREP` cover `package/`, `topics/` and `slots/`. Every count is 0.

## 3. Phase 1 Red design: the shared lesson harness

### 3.1 The Red file and the rows

One new file: `dashboard/__tests__/science-lesson-batch.test.ts`. The Red role writes only this file. It uses the existing synthetic fixture module `dashboard/__tests__/fixtures/science-fixtures.ts` for the shape, and it holds no real node id.

| Row | Assert |
|---|---|
| B1 | The lesson list of the card holds the numbers 2 to 14, in order, with no gap and no repeat. |
| B2 | A synthetic package built for any lesson of the list passes `checkSciencePackage` with 0 FAIL, and the counts hold `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`. |
| B3 | The batch print script writes one PDF file per package, and the name of each file holds the number of its lesson. |
| B4 | The batch print script refuses an output path inside the repository, exits non-zero, and writes nothing. |
| B5 | The look input script lists one image per page of a PDF, in order, and the image folder sits outside the repository. |
| B6 | The files of the harness hold no node id of the grammar `sci.<segment>.<segment>`, except the synthetic ids `sci.test.*`. |

The rows of the batch script run in a node environment. They spawn the script with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, and a bounded timeout. The tests write to temporary folders only.

### 3.2 Mutants the Red role must kill

Each mutant is a change to the scratch reference implementation of the harness. The matching row must fail.

| Id | Mutant | Row that must fail |
|---|---|---|
| MB1 | The lesson list skips lesson 9. | B1 |
| MB2 | The lesson list holds lesson 1 as well. | B1 |
| MB3 | The lesson list holds 12 lessons. | B1 |
| MB4 | The batch print script names every file after the first package. | B3 |
| MB5 | The batch print script writes the PDF inside the repository. | B4 |
| MB6 | The batch print script writes no file for the second package. | B3 |
| MB7 | The look input script drops the last page. | B5 |
| MB8 | The look input script writes the images inside the repository. | B5 |
| MB9 | The harness holds one real node id. | B6 |
| MB10 | The batch print script skips its output path check. | B4 |

### 3.3 The proof protocol

1. The Red commit holds the new test file and no other change to the product tree.
2. At the Red base, `RED_TEST_COMMAND` exits 1, and the failure names the missing export of the harness.
3. The reference proof: a scratch implementation of the harness, outside the repository, passes every row. The proof prints one label per row.
4. The mutant proof: each mutant MB1 to MB10 is applied to the scratch copy in turn, and the matching row fails. The proof prints one line per mutant.
5. The Red file does not change between the Red commit and the Green commit: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-lesson-batch.test.ts` prints nothing.
6. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped.

### 3.4 The harness design (defaults; the orchestrator can reverse them before the Green role starts)

- The per-lesson scaffolding: one builder that makes a synthetic package for a given lesson number, and one list constant that holds the lesson numbers of the card. The list holds only lesson numbers, which are public facts.
- The batch print script: `dashboard/scripts/print/make-science-lessons-pdf.ts`. It takes a folder of package files and a `--out` folder, and it writes one PDF/X-1a file per package. It refuses an `--out` folder inside the repository. It prints one label line per lesson: the lesson number, the page count and the sha256 of the file. It prints no lesson text and no node id.
- The look input script: `dashboard/scripts/print/science-look-inputs.ts`. It takes a PDF file, runs `pdftoppm` at 110 dpi into a cache folder outside the repository, and prints the page image paths in order.
- The harness files hold no real data, so `THAI_GREP` and `RELEASE_LEAK_CHECK` cover them.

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
2. One heavy-run job runs a scratch script with `set -e`, in `dashboard/`: (a) the print script writes `~/Desktop/handoff/science-p3-b1/pdf/chrome/sNN.pdf`; (b) `make-pdfx.ts` converts it to `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-NN_PDFX-1a.pdf`; (c) `make-pdfx.ts <that file> --check`; (d) the print script writes `chrome/sNN-repeat.pdf`. The folders are outside the repository. No port opens, because Chrome loads a `file://` URL.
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

Each guard has a control that must trip. A guard without a control is not a guard.

| Guard | What it proves | Control |
|---|---|---|
| `THAI_GREP` | No Thai character in the files of this track, and none in the internal folder. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` | No release id, standard id or release label outside `measure/`, and no tracked file of this track holds a real node id. | The first clause with `-c` on the track spec of lesson 1 prints a count of 1 or more. The second clause with `-c` on `measure/archive/science_p3_book1_lesson1_20261204/spec.md` prints a count of 1 or more, because that file holds a pin. |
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
| Adversarial testing | No separate role | The hostile rows are in Red (the mutants of section 3.2). |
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
