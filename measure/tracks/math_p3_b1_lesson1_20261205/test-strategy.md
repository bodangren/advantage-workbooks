# Test strategy: Math Advantage P3 Book 1, the Math lesson shape and lesson 1

Track: `math_p3_b1_lesson1_20261205`. Written 2026-12-05. Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply (PM card of 2026-12-05 14:40, `plan.md` line 3). One Red/Green round per phase, one review pass at the end of the card and a closeout. Only a wrong-output finding blocks the card. All other findings go to `measure/tech-debt.md`.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition: a mutant of section 3, or a named control.

## 1. Track facts

| Item | Value |
|---|---|
| Track and short id | `math_p3_b1_lesson1_20261205`; `math_p3_b1_lesson1` |
| Role base | The parent of the commit that adds this track folder. It predates the strategy commit, so it is not the phase base. |
| Goal | A Math lesson shape in the workbook schema, a Math package schema and checker, and lesson 1 of Math Advantage P3 Book 1 in English with the Thai slots marked. |
| The shape | The 12 steps of decision M2 (`spec.md` F5), with its own step ids and its own kinds. The Science shape and the Primary shape stay byte-unchanged. |
| The release | `math-th-primary-20261205-r01` at `~/Desktop/mastery-advantage/math/th-primary/versions/math-th-primary-20261205-r01/`. It holds 4 files. It holds Thai text. |
| Publication | The release stays internal until the PM records the license answer. The real snapshot, the tagged package, the slot list and the PDFs stay in `~/Desktop/handoff/math-p3-b1/`. No role of this track pushes. |
| Where real data lives | `~/Desktop/handoff/math-p3-b1/` (`snapshot/`, `package/`, `slots/`, `topics/`, `pdf/`). No test reads it. |
| Node id rule | No tracked file of this track holds a real node id, a real title or a real release label. The grammar of `spec.md` F10 holds angle-bracket placeholders, so it never matches the pattern of `RELEASE_LEAK_CHECK`. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |
| Routes | Every role that reads the release or a real package runs on a Claude route. The Red and Green roles run on synthetic and ASCII fixtures only. |
| Card state | The card follows the archived Science lesson 1 card. The look v2 mock card runs beside it. The look pick of Daniel is still open, so the Math print uses its own partials and its own CSS. |

### 1.1 The phase map, the risk and the review applicability

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 The Math shape and the Math package checker | medium | The checker is the only automated gate on the content, and the content has no other oracle. A skipped row passes a wrong lesson. | Narrow: the CLI argument handling, the output path rule of the snapshot script, no write inside the repository, and no real data in a committed file | Yes: the row ids, the labels, the CLI exit codes and the slot format | No separate role. The hostile rows are in Red. | No browser tool. The look check of Phase 2 is the vision pass over the page images. |
| 2 Lesson 1, the print and the look check | high | A wrong brand, a wrong document title or a wrong step order goes to a printer. The release and the package leave the machine. | Narrow: the `--out` containment, no node id in the PDF, the one upload of a later Thai card | Yes: the render labels, the title, the CLI exit codes and the check labels | No separate role. The hostile rows are in Red. | No browser tool. The look check is the vision pass over the page images. |
| 3 The memory, the review pass and the closeout | low | The phase writes no product code. | Narrow: the review never opens a real package | Yes: the closeout evidence | No separate role. | No |

No phase is `critical`. The track has no auth, no secret, no money and no database write.

## 2. The base state

The base was measured 2026-12-04 at `5ef03827` and confirmed on 2026-12-05 by the Storytime flake card.

- **`PROJECT_LINT`**: exit 1, `6 problems (2 errors, 4 warnings)` in 4 files. It is the base list:

| File | Line:col | Level | Rule |
|---|---|---|---|
| `__tests__/plan-level-bank-5-9.test.ts` | 7:58 | warning | `@typescript-eslint/no-unused-vars` (`LEVEL_BOOKS`) |
| `__tests__/quest-cover-template.test.ts` | 1710:15 | warning | `@typescript-eslint/no-unused-vars` (`quest`) |
| `app/review/sheet/[book]/page.tsx` | 55:19 | warning | unused `eslint-disable` directive (`@next/next/no-img-element`) |
| `vitest-jest-dom.d.ts` | 7:13 | error | `@typescript-eslint/no-empty-object-type` |
| `vitest-jest-dom.d.ts` | 7:25 | warning | `@typescript-eslint/no-unused-vars` (`T`) |
| `vitest-jest-dom.d.ts` | 7:59 | error | `@typescript-eslint/no-explicit-any` |

The list is the base of the lint gate of this card. The Phase 1 log copies the list and confirms it with one `npm run lint` run.

- **`PROJECT_TSC`**: exit 0 at the base.
- **`PROJECT_TESTS`**: the last full pass is `measure/runs/storytime_test_flake_20261205/closeout-a7e5140b.json` (2026-12-05, `a7e5140b`): exit 0, 246 test files and 4452 tests passed, in one run. The earlier pass of the archived lesson 1 card is `measure/runs/science_p3_book1_lesson1_20261204/final-acceptance-aa77b34f-r2.json` (2026-12-05, `aa77b34f`): exit 0, 244 test files and 4439 tests passed. The counts are evidence, not gate values.
- **Leak and Thai greps at the base:** `RELEASE_LEAK_CHECK` is clean outside `measure/`. `THAI_GREP` exits 1 with no output. The node id clause prints nothing over the track folder, because the folder does not exist yet. Section 4 replaces that vacuous pass with a `track_files` label.
- Untracked, never staged: `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, and the paths of other tracks.

## 3. The Red design of Phase 1

Phase 1 holds one Red/Green round. The Red role writes two test groups and one fixture module, and it runs on synthetic and ASCII fixtures only. It never opens the release folder, a handoff folder or a real package.

### 3.1 The rows of the Math shape

One new file: `dashboard/__tests__/math-lesson-schema.test.ts`, plus the fixture module `dashboard/__tests__/fixtures/math-fixtures.ts`.

| Row | Assert |
|---|---|
| MS1 | `MATH_STEP_IDS` holds the 12 ids of `spec.md` in order. The count is 12. |
| MS2 | `MATH_STEP_KIND` maps each of the 12 ids to the kind of the `spec.md` table. |
| MS3 | A valid Math fixture parses. The fixture holds synthetic ids of the grammar `math.test.`. |
| MS4 | A step list with a missing step, a duplicate step, a step in the wrong place, an unknown step id or a wrong kind fails with the path named. |
| MS5 | A step with an empty `objectives` list fails. An objective id that breaks the id grammar fails. |
| MS6 | A bilingual field accepts a slot marker and Thai text built from code points. The test file holds 0 Thai characters. |
| MS7 | An empty `th` fails. A plain English `th` fails. An `en` with a Thai character fails. |
| MS8 | A Primary fixture does not parse as a Math lesson. The Math fixture does not parse with `WorkbookLessonSchema`. A Science fixture does not parse as a Math lesson. The Math fixture does not parse with `ScienceLessonSchema`. |
| MS9 | A Primary fixture still parses with `WorkbookLessonSchema`, and a Science fixture still parses with `ScienceLessonSchema`. |
| MS10 | The answer references: a practice item without `answer`, a check item without `answer_option_id`, a language question without `model_answer` and an explain step without `answer` each fail with the path named. An `answer_option_id` that is not an option id fails. An inquiry `answer` accepts `{ kind: "model", text }` and `{ kind: "open" }` and rejects any other kind. |

### 3.2 The rows of the Math package checker

Two new files: `dashboard/__tests__/math-package-checks.test.ts` and `dashboard/__tests__/math-package-cli.test.ts`.

| Row | Assert |
|---|---|
| MC1 | A valid Math package parses. `meta` holds the book, the lesson number, the title, the grade, the release label and the indicator. The release pin holds the label and the sha256. Each `approval` part defaults to `draft`. A package with an unknown key under `meta` fails. The Primary `LessonPackageSchema` still rejects a Math package. |
| MC2 | The checker prints the 25 row ids of `spec.md` in order. The first 15 rows can fail and the 10 style rows only warn. |
| MC3 | The 12 steps are in order and each step holds the kind of the table. Each step holds at least 1 objective. |
| MC4 | Every objective id is in the snapshot. An unknown id fails and names the id. The kind `domain` fails and names the id. |
| MC5 | `meta.indicator` equals `lesson.indicator`, and at least 1 step tags the indicator. The release pin equals the label and the sha256 of the snapshot. |
| MC6 | Every `en` is not empty and holds 0 Thai characters. Every `th` is a slot marker. The `thai-chars` row counts 0 in a clean package. |
| MC7 | Each picture carries a slot id, a step, a bilingual caption and an English `forge_brief`, and it has no `file`. The `raw-keys` row finds no audio key and no paid-media key. Every graded item carries its answer reference, so a package with a missing reference fails the check. The style rows give WARN and not FAIL. |
| MC8 | The CLI: `check-math-package.ts <package> --snapshot <snapshot>` exits 0 with `fails: 0` and `result: pass`, and it prints the labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails` and `warns`. A package with a FAIL row exits 1. A usage error and a missing file exit 2. `--slots` prints one line per slot and exits 1 with empty output when the package holds a Thai code point. `--json` holds the same labels. |

Every checker row reads the raw JSON, so a skipped row cannot hide behind the schema. The rows `raw-keys` and `thai-chars` are separate rows.

### 3.3 The mutants the Red role must kill

Each mutant is a change to the scratch reference implementation. The matching row must fail.

| Id | Mutant | Row that must fail |
|---|---|---|
| MM1 | `MATH_STEP_IDS` skips step 7. | MS1 |
| MM2 | `MATH_STEP_IDS` holds the 13 ids of the Science shape. | MS1 |
| MM3 | `MATH_STEP_KIND` maps the Learn step to the kind of another step. | MS2 |
| MM4 | The step list accepts a step in the wrong place. | MS4 |
| MM5 | The step list accepts an unknown step id. | MS4 |
| MM6 | The step list accepts a wrong kind. | MS4 |
| MM7 | The objectives list accepts 0 ids. | MS5 |
| MM8 | The objective id grammar accepts any string. | MS5 |
| MM9 | The `th` field accepts a plain English text. | MS7 |
| MM10 | The `en` field accepts a Thai character. | MS7 |
| MM11 | `MathLessonSchema` accepts a Primary lesson. | MS8 |
| MM12 | `MathLessonSchema` accepts a Science lesson. | MS8 |
| MM13 | The schema drops the Science shape from the file. | MS9, `SCHEMA_DIFF_GUARD` |
| MM14 | The answer reference of a check item is not checked. | MS10 |
| MM15 | The `answer_option_id` may name any string. | MS10 |
| MM16 | The inquiry `answer` accepts any kind. | MS10 |
| MM17 | The checker skips the `steps` row. | MC2, MC3 |
| MM18 | The checker skips the `node-ids` row. | MC4 |
| MM19 | The checker skips the `indicator-tagged` row. | MC5 |
| MM20 | The checker skips the `th-slots` row. | MC6 |
| MM21 | The checker skips the `thai-chars` row. | MC6 |
| MM22 | The checker skips the `raw-keys` row. | MC7 |
| MM23 | The checker skips the `answer-refs` row. | MC7 |
| MM24 | A style row fails the check instead of warning. | MC7 |
| MM25 | The CLI exits 0 with a FAIL row. | MC8 |
| MM26 | The CLI exits 1 on a usage error. | MC8 |
| MM27 | The `--slots` output holds a Thai character. | MC8 |
| MM28 | The checker prints the row ids in the wrong order. | MC2 |

### 3.4 The proof protocol

1. The Red commit holds the two test files and the fixture module, and no other change to the product tree.
2. At the Red base, `RED_TEST_COMMAND` exits 1, and the first failure names a missing export or a missing module of the Math code.
3. The reference proof: a scratch implementation of the Math shape and the Math checker, outside the repository, passes every row. The proof prints one label per row.
4. The mutant proof: each mutant MM1 to MM28 is applied to the scratch copy in turn, and the matching row fails. The proof prints one line per mutant.
5. The Red files do not change between the Red commit and the Green commit: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/math-lesson-schema.test.ts dashboard/__tests__/math-package-checks.test.ts dashboard/__tests__/math-package-cli.test.ts dashboard/__tests__/fixtures/math-fixtures.ts` prints nothing.
6. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped.
7. The Red file holds no real node id and no lesson text. The synthetic ids all start with `math.test.`.

### 3.5 The commands and the window

| Name | Command |
|---|---|
| `RED_TEST_COMMAND` (Phase 1) | `cd dashboard && CI=true npx vitest run __tests__/math-lesson-schema.test.ts __tests__/math-package-checks.test.ts __tests__/math-package-cli.test.ts --maxWorkers=1`. At the Red base, the three files fail on the missing exports of the Math code. |
| `GREEN_TEST_COMMAND` (Phase 1) | The same command as the Phase 1 `RED_TEST_COMMAND`. |

The command window runs exactly the three test files. It excludes the rest of the suite and the browser. The full suite is the gate, and it never uses `--changed`.

- The Red role adds the three test files and the fixture module.
- The Green role adds `dashboard/lib/math/`, `dashboard/templates/partials/math/` in Phase 2, `dashboard/scripts/math-release-snapshot.ts`, `dashboard/scripts/check-math-package.ts`, `dashboard/scripts/print/make-math-lesson-pdf.ts`, and the additions of `dashboard/lib/workbook-schema.ts`.
- Neither role changes the Red files of its round, `dashboard/package.json`, `dashboard/package-lock.json`, or a file of another track.
- The inner loop of a role runs `npx vitest run --changed <role_base_sha> <named test files>` in `dashboard/`. The tests read files with `fs`, so the file names must stay in the command.
- `TMPDIR` is `/home/daniebo/.cache/tmp` for every run of the phase.

## 4. The guards with controls

Each guard has a control that must trip. A guard without a control is not a guard.

| Guard | Command and pass | Control |
|---|---|---|
| `SCHEMA_DIFF_GUARD` (1) | Repo root. `git diff --numstat <track_base_sha> HEAD -- dashboard/lib/workbook-schema.ts` shows 0 in the deleted column. The green-gate form pipes the numstat into `awk '{a+=$1; d+=$2} END {print "added_lines=" a+0, "deleted_lines=" d+0; exit (a == 0 || d != 0)}'`, which exits 0 only when lines were added and none was deleted. | The same numstat in a scratch repository with one line deleted shows a deleted count above 0, so the awk exits non-zero. |
| `SCHEMA_DIFF_GUARD` (2) | A scratch script compares the base file and the head file line by line and prints `base_lines_unchanged: yes` and `added_lines: <n>`. It exits non-zero when a base line is missing or changed. This is the guard that the Primary shape and the Science shape stay byte-unchanged. | The same script on a scratch copy with one changed Science line exits non-zero and names the line. |
| `SCHEMA_DIFF_GUARD` (3) | Repo root. `git diff --stat <track_base_sha> -- primary secondary content/primary dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/templates/partials/primary dashboard/templates/partials/secondary dashboard/templates/partials/shared dashboard/templates/partials/science dashboard/lib/template-renderer.ts dashboard/lib/workbook-document-wrapper.ts dashboard/lib/document-wrapper dashboard/lib/print dashboard/lib/lesson-package dashboard/lib/science` prints nothing. | The same command with `dashboard/lib/science/checks.ts` changed in the scratch repository prints a count of 1 or more. |
| `THAI_GREP` | Repo root. The command of `plan.md`. Pass: exit 1 and no output. A pathspec error exits 128, so the guard fails on any exit other than 1. The `--cached` flag goes right after `git grep`. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. |
| The handoff Thai counts | `LC_ALL=C.UTF-8 grep -rcP '[\x{0E00}-\x{0E7F}]' ~/Desktop/handoff/math-p3-b1/snapshot ~/Desktop/handoff/math-p3-b1/package ~/Desktop/handoff/math-p3-b1/slots`. The log holds one labeled count per folder. Every count is 0. | The same command with `-c` on a file of the release holds Thai, so the count is above 0 and the probe can see a hit. |
| `RELEASE_LEAK_CHECK` (first clause) | Repo root. `git grep -n -I -e 'th-primary' -e 'math\.standard\.' -e 'math-th-primary-2026' HEAD -- . ':(exclude)measure'` prints nothing, and `git ls-files -- content/math content-internal` prints nothing. | The first clause with `-c` on the archived Science lesson 1 spec prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` (second clause) | Repo root. `git ls-files -- measure/tracks/math_p3_b1_lesson1_20261205` gives `track_files: <n>` with n above 0. Then `git grep -n -I -E '\bmath\.[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+' HEAD -- measure/tracks/math_p3_b1_lesson1_20261205` prints nothing. When `track_files` is 0, the result is `not applicable`, never `pass`. | The same pattern with `-c` on a scratch file that holds one math node id prints a count of 1 or more. |
| `PROJECT_TESTS` | The full suite in one run, no filter. | A run with the Storytime capture fault of the full suite is a fault of that track, and the log names it. |
| `PROJECT_LINT` | The problem list equals the base list of section 2. The scoped eslint of each file this phase adds exits 0 with `--max-warnings 0`. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | Exit 0. | A scratch file with one type error exits non-zero. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- dashboard/__tests__/math-lesson-schema.test.ts dashboard/__tests__/math-package-checks.test.ts dashboard/__tests__/math-package-cli.test.ts dashboard/__tests__/fixtures/math-fixtures.ts` prints nothing. | A scratch commit that changes one byte of one Red file prints a line. |
| The no-real-data rule of the test files | The test files hold no node id outside the grammar `math.test.`, and no lesson text. The row scans the three test files and the fixture module. | The same scan on a scratch copy with one real-looking id prints a count above 0. |

## 5. Roles and routes

| Task | Route | Rule |
|---|---|---|
| The base task | any | It reads the board and the lint list. It writes no file outside `measure/`. |
| The Red role of Phase 1 | any, a family different from the Green role | Synthetic and ASCII only. It opens this file, `plan.md`, `spec.md`, the Science block of `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture module. It never opens the release folder, a handoff folder or a real package. |
| The Green role of Phase 1 | any, a family different from the Red role | The same file rule. It never opens the release folder, a handoff folder or a real package. |
| The real snapshot task | Claude | It reads the release folder, which holds Thai. It writes the snapshot and the topic file in the internal folder. |
| The content task of Phase 2 | Claude | It reads the release row of the indicator and writes the marked Thai slots. |
| `PACKAGE_CHECK`, `SLOT_LIST`, `PRINT_COMPILE`, `LOOK_CHECK` | Claude | A FAIL detail names real node ids. The slot list holds the lesson text. The page images hold the lesson text. |
| The content review of the card | Claude | It reads the real package of lesson 1. |
| The review pass of the card | any, an independent role | It reads the logs and the committed diff. It never opens a real package. |
| The project memory task | any | It writes the two memory files. |

A non-Claude role never opens the release folder, a handoff folder, the real snapshot, a real package, the topic list, a slot list, a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts` or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

The release holds Thai text, so every role that reads it runs on a Claude route. The Red and Green roles run on synthetic and ASCII fixtures only, and their fixtures hold no Thai character and no real node id.

## 6. Review applicability

| Review | Applies | Scope of the card |
|---|---|---|
| A (record and spec accuracy) | Yes | The Red log, the reference proof and the mutants of section 3, the guards of section 4 with their controls, the answer reference rule of the content, and the no-real-data rule of the test files. The 25 row ids and the 12 step ids are contracts. A real node id or lesson text is data. |
| Security (B) | Narrow | The CLI argument handling, the output path rule of the snapshot script, no write inside the repository, no real data in a committed file or a log, and no node id in the PDF. The snapshot and the topic file stay internal. |
| UX/API (C) | Yes | The step ids and kinds, the row ids, the labels, the exit codes, the `--json` keys, the `--slots` format, the file names and the document title. |
| Adversarial testing | No separate role | The hostile rows are the mutants of section 3, and they run in Red. |
| Browser | No | The test files open no browser. The look check is the vision pass over the page images. |
| Content review | Yes, on a Claude route, in the review pass at the end of the card | It reads the real package of lesson 1 and checks the math content against the row of the indicator in the release. |

A wrong-output finding blocks the card, and the fix runs in the same pass. Every other finding goes to `measure/tech-debt.md`.
