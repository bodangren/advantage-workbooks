# Test strategy: Math Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked

Track: `math_p3_book1_lessons_2_14_20261207`. Written 2026-12-07 by the strategy role at role base `a8a598dba27f012db85c3a1801bcbc0318945a10`. Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply (`plan.md`, "Light gates"). Phase 1 holds one Red/Green round for the batch harness, the order pre-flight and the audit scripts. Each lesson phase holds one task per lesson, one content review and one fix round. Phase 4 adds the memory, one review pass, the final acceptance and the closeout. Only a wrong-output finding blocks the card. Every other finding goes to `measure/tech-debt.md`.

No test count is pinned here or in `plan.md`. Every row has a falsification condition: a mutant of section 3.5, or a named control of section 6. Where this file says "the Red role chooses", the Red log records the choice.

This file must not quote the release node id grammar with a dot after the subject code. The second clause of `RELEASE_LEAK_CHECK` scans this file (spec review F21). Synthetic ids in this file use the form `math.test.<name>` with one segment after `test`.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 13 lesson packages of Math Advantage P3 Book 1, lessons 2 to 14, in English with the Thai slots marked. Each lesson gets its package check, its own PDF/X-1a and one look check over every page. |
| Lessons | Lesson N takes the Nth P3 indicator in the strand order of the release `math-th-primary-20261205-r01` (`spec.md`, the lesson list). |
| Where real data lives | `~/Desktop/handoff/math-p3-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`). No test reads it. |
| Publication | Option A (`spec.md`, the publication rule). No role pushes. Task R2hqbW5pYmI1YUxKRU52Sw stays open. |
| Renderer | Frozen. `dashboard/lib/math/styles.ts`, `dashboard/lib/math/render.ts` and `dashboard/templates/partials/math/` (15 files) hold no diff (`spec.md` (d)). |
| New files of the card | `dashboard/__tests__/math-lesson-batch.test.ts` (Red) and `dashboard/scripts/print/make-math-lessons-pdf.ts` (Green). No other product file. |
| New npm dependency | None in any phase. |
| Thai | 0 code points in every committed file. Thai in a test comes from code points in memory (`thaiText` of the fixture module). |

### 1.2 Phase map, risk and review applicability

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 The batch harness and the indicator order | high | The batch script is the only mechanical proof of the Nth-indicator rule for 13 lessons. A gap in its refusals passes a wrong lesson to the printer (the Science gap F-V1). A write into the repository publishes real data. | Yes, narrow: argument handling, `--out` containment, size limits, ASCII output, no id in output | Yes: the export, the modes, the labels, the exit codes, the file names | No separate role. The hostile rows are the Red rows and the mutants of section 3. | No. The harness opens no browser. |
| 2 Lessons 2 to 6 | medium | The checker proves the form. Only the content review proves the meaning. | Narrow: no real data in a committed file or a log | Labels of the lesson log | No separate role | No browser tool. `LOOK_CHECK` is the vision pass over the page images. |
| 3 Lessons 7 to 10 | medium | The same as Phase 2. | Narrow: the same as Phase 2 | The same as Phase 2 | No separate role | The same as Phase 2 |
| 4 Lessons 11 to 14, the memory, the review pass and the closeout | high | The PDFs go to a printer, and the memory files and the closeout note leave the session. The review pass is the only independent read of the batch script. | Yes: Review B reads the batch script | Yes: Review C reads the contracts | No separate role | The same as Phase 2 |

No phase is `critical`. The card has no auth, no secret, no money and no database write.

Review applicability, as in the Science card: Reviews A, B and C run once, at the end of Phase 4 (section 9.3). Each lesson phase has its own content review on a Claude route (section 9.1). No phase has a separate phase acceptance, because this is a light card. The final acceptance runs once, on a Claude route, at the end of the card.

## 2. Shared rules

- Stage by explicit path. Never stage the paths that `plan.md` ("UX and rules") lists.
- A test file that Red wrote does not change between the Red commit and the Green commit.
- At each phase closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- Fixtures are English, ASCII and synthetic. Every id uses the `math.test.` grammar.
- Every count in a row or a log comes from a labeled line. An anchored pattern, such as `^slots: (\d+)$`, reads it, and the row compares it as an integer. A pattern that matches any digit is banned (A3).
- Every list in a row is a literal list in the test, compared in order. A bare length check is not enough (A3, A4).
- No `it.skip`, `it.todo`, `it.only`, `it.fails`, `skipIf`, `describe.skip` or `describe.only` in the Red file (A4).
- `TMPDIR` is `/home/daniebo/.cache/tmp` for every vitest run. Ghostscript runs with `TMPDIR=/tmp`.

## 3. Phase 1: the batch harness and the indicator order (risk: high)

### 3.1 Probe facts (measured 2026-12-07 at HEAD `a8a598db`; source reads only)

| Fact | Value | Source |
|---|---|---|
| Science batch modes | `--list`; the plan and print mode `--packages <dir> --out <dir> [--dry-run]`; the order mode `--packages <dir> --order <file>`. `--help` exits 0. | `dashboard/scripts/print/make-science-lessons-pdf.ts:16-31`, `:79-110` |
| Science exit codes | 0 on success, 1 on a write failure or a failed order check, 2 on a usage, file or output path error. | `make-science-lessons-pdf.ts:30`, `:223-259`, `:323-357` |
| Science error text | The messages echo the folder path and the file name through `asciiOnly`, for example `the package file ${file} is not an sNN.json name`. | `make-science-lessons-pdf.ts:145`, `:151`, `:163`, `:232` |
| Science gap F-V1 | The plan mode compares the file number with `meta.lesson_number` (`:150-164`). The order mode reads every `.json` file with no name check and no number check (`readOrderPackages`, `:194-216`). | `make-science-lessons-pdf.ts` |
| Science order file | `readOrderEntries` reads the whole file with no size limit and no ASCII check. Lines are trimmed. A blank line is no entry. Lesson N takes line N. | `make-science-lessons-pdf.ts:182-187` |
| Science repeat rule | An entry that an earlier lesson used, or an indicator that an earlier lesson held, prints `repeated`. | `make-science-lessons-pdf.ts:240-254` |
| Science `--dry-run` with `--order` | The parser accepts it and ignores `--dry-run`. | `make-science-lessons-pdf.ts:86-107` |
| Science import guard | `main` runs only when `process.argv[1]` is the script, so the export is importable. | `make-science-lessons-pdf.ts:359-362` |
| Science test pattern | Rows B1 to B9. The rows spawn `process.execPath --import tsx <script>` in `dashboard/` and write to `fs.mkdtempSync` folders. B8 and B9 are the order rows. | `dashboard/__tests__/science-lesson-batch.test.ts:75`, `:105`, `:368`, `:392` |
| Math single-lesson CLI | One package and `--out`, optional `--dry-run`. Exit 0, 1 on a render failure, 2 on a usage, file or path error. Package errors print one fixed line per kind. The dry run prints `package: ok`, `out: ok`, `result: dry-run`. | `dashboard/scripts/print/make-math-lesson-pdf.ts:16-31`, `:111-143` |
| Math output path rule | `checkMathOutputPath` calls `checkOutputPath`, which resolves `..` and symbolic links, compares path segments, and refuses a folder. `mathRepoRoot` reads `WORKBOOKS_ROOT`. | `dashboard/lib/math/output-path.ts:13-27`; `dashboard/lib/science/output-path.ts:59-75` |
| Math loader | `readMathPackageFile` refuses a file above 1 MiB with kind `bad_file`. The kinds are `missing_file`, `bad_file`, `bad_json`, `bad_package`. The `bad_package` message holds issue paths and codes, never a value. | `dashboard/lib/math/package.ts:9`, `:60`, `:84-128` |
| Math package | `meta.lesson_number` and `lesson.lesson_number` are two fields. `meta.indicator` uses `MathNodeIdSchema`, `/^math\.[a-z0-9-]+(\.[a-z0-9-]+)+$/`. | `dashboard/lib/math/package.ts:38-55`; `dashboard/lib/workbook-schema.ts:474`, `:644` |
| Math checker CLI | `--snapshot`, `--release`, `--json`, `--slots`. Labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails`, `warns`, `result`. Exit 0, 1 on a FAIL, 2 on a file error. It runs `main` at import, so a test spawns it. | `dashboard/scripts/check-math-package.ts:10-11`, `:101-115`, `:160-187` |
| Math checker rows | 25 ids in `MATH_CHECK_IDS`: 15 rows that can fail, then 10 style rows. | `dashboard/lib/math/checks.ts:8-14` |
| Math fixtures | `buildMathPackage`, `buildMathLesson`, `buildStyledLesson`, `slot`, `thaiText`, `makeSyntheticSnapshot`, `makeSyntheticRelease`, `writeSyntheticSnapshot`, `writeSyntheticPackage`, `syntheticNodes`, `MATH_SYN_STEP_IDS` and the `MATH_*` constants. `buildMathPackage` sets `meta.lesson_number` to 1. | `dashboard/__tests__/fixtures/math-fixtures.ts:14-25`, `:34`, `:43`, `:58`, `:74`, `:91`, `:274`, `:330`, `:359`, `:384`, `:427`, `:438` |
| New files | `make-math-lessons-pdf.ts` and `math-lesson-batch.test.ts` do not exist. `~/.cache/math-p3-audit/` does not exist. | listings at HEAD |
| Lint base | Not pinned in this file. The Phase 1 base task copies the list from one `npm run lint` run into its log before any file changes. | `plan.md`, `PROJECT_LINT` |
| Graph | The strategy uses direct source reads. | — |

### 3.2 Decisions (defaults; the orchestrator can reverse each one before the Red role starts)

**P1-D1 The files.** Default: the Red role adds only `dashboard/__tests__/math-lesson-batch.test.ts`. The Green role adds only `dashboard/scripts/print/make-math-lessons-pdf.ts`. No other product file changes. No fixture file changes.

**P1-D2 The export.** Default: the script exports `MATH_LESSON_NUMBERS: readonly number[]`, the numbers 2 to 14 in order. The script runs `main` only when `process.argv[1]` resolves to the script, as in the Science twin. An import prints nothing and sets no exit code.

**P1-D3 The modes.** Default:

| Mode | Arguments | Behaviour |
|---|---|---|
| help | `--help` or `-h` | Prints the usage, ASCII, exit 0. |
| list | `--list` alone | Prints 2 to 14, one per line, exit 0. `--list` with any other argument is a usage error. |
| plan | `--packages <dir> --out <dir> --dry-run` | Prints one line per package, in lesson order, and writes nothing. |
| print | `--packages <dir> --out <dir>` | Writes `chrome/mNN.pdf` and `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf` per package through `make-math-lesson-pdf.ts` and `make-pdfx.ts`. |
| order | `--packages <dir> --order <file>` | Compares each package with line N of the order file. Writes nothing. |

The order mode refuses `--out` and `--dry-run`. A repeated flag, an unknown argument, a flag with no value and a missing required flag are usage errors.

**P1-D4 Exit codes.** Default: 0 on success. 1 on a write failure in print mode, or a failed order check (`mismatch`, `repeated`, `missing`). 2 on a usage, file, size or output path error. A refusal is checked over the whole folder before any result line prints. An exit 2 run prints nothing on stdout.

**P1-D5 Size limits.** Default: 1 MiB (1048576 bytes) for each package file and for the order file. A file of exactly 1048576 bytes passes. A file of 1048577 bytes exits 2. The package limit comes from `readMathPackageFile`. The script adds the order file limit with `fs.statSync` before the read.

**P1-D6 The file-number check (closes F-V1).** Default: every `.json` name in `--packages` must match `^m(\d{2})\.json$`. The number must equal `meta.lesson_number` and `lesson.lesson_number`. The check runs in plan mode, print mode and order mode, with exit 2. Files whose names do not end in `.json` are ignored, as in the Science twin. The `lesson.lesson_number` clause is an addition: the PDF title uses that field (spec F13).

**P1-D7 The order file.** Default: one id per line, ASCII only. A byte above 0x7F exits 2. Lines are trimmed, so a CRLF line passes. A blank line is no entry. Lines after the last lesson are ignored. An order path that is missing, a folder or unreadable exits 2.

**P1-D8 The `--out` refusal.** Default: the script calls `checkMathOutputPath` on `<out>/plan.pdf` with `mathRepoRoot()`, as the Science twin does. It never writes its own path check. A path inside the repository exits 2. A `..` path and a symbolic link that resolve into the repository exit 2. A sibling with the same name prefix passes.

**P1-D9 The output text.** Default: every line is ASCII. An error line holds `error: <kind>` with a fixed kind, plus `lesson: N` when a file name parses. It never holds a file name, a path, an id, a JSON value or a byte above 0x7F. The kinds are `usage`, `out_in_repo`, `out_unresolved`, `out_folder`, `packages_unreadable`, `packages_empty`, `bad_name`, `file_number_mismatch`, `missing_file`, `bad_file`, `bad_json`, `bad_package`, `order_unreadable`, `order_too_large` and `order_not_ascii`. The plan mode lines hold paths, passed through `asciiOnly`. The order lines hold the lesson number and the label only.

**P1-D10 The names.** Default: the package of lesson N is `mNN.json` (two digits). The Chrome PDF is `chrome/mNN.pdf`. The PDF/X-1a file is `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf`, with no leading zero.

**P1-D11 The folder scope.** Default: the plan, print and order modes take every `mNN.json` of the folder, `m01.json` included. The real folder holds `m01.json`, and line 1 of the order file is the indicator of lesson 1. A caller that wants fewer lessons uses a folder with fewer packages.

**P1-D12 The fixtures.** Default: the test imports `buildMathPackage`, `writeSyntheticPackage`, `writeSyntheticSnapshot` and `thaiText` from `dashboard/__tests__/fixtures/math-fixtures.ts`. It sets `meta.lesson_number`, `lesson.lesson_number` and `meta.indicator` on a deep clone. It never edits the fixture module. The order ids use the form `math.test.<name>`, with one segment after `test`.

**P1-D13 The import at the Red base.** Default: row B1 loads the export with `await import(...)` inside the row. The file then collects at the Red base, and each row fails on its own. A static import would fail the whole file with no row result.

**P1-D14 The print mode.** Default: the print-mode refusals are Red rows (B4, B5). The print-mode write path has no unit test, because it needs Chrome (spec F17 of the spec review, `spec.md` "The indicator order check"). No task of this card calls the batch print mode, because `PRINT_COMPILE` calls the single-lesson script. The write path and its exit 1 are therefore a declared debt line (D-1 of section 10).

### 3.3 The Red rows

One new file: `dashboard/__tests__/math-lesson-batch.test.ts`. Each row spawns the script with `spawnSync(process.execPath, ['--import', 'tsx', SCRIPT, ...args])`, `cwd` set to `dashboard/`, and a bounded timeout. Rows that test `--out` set `WORKBOOKS_ROOT` to a fake root in a temp folder. Every temp folder comes from `fs.mkdtempSync(path.join(os.tmpdir(), ...))`.

| Row | Assert | Failure at the Red base |
|---|---|---|
| B1 | `MATH_LESSON_NUMBERS` deep-equals the literal `[2,3,4,5,6,7,8,9,10,11,12,13,14]`. The import prints nothing to stdout or stderr. `--list` exits 0, and stdout equals the literal 13 lines. | The dynamic import fails with a module-not-found error, and the spawn exits non-zero. |
| B2 | A synthetic package for lessons 2, 8 and 14 passes `check-math-package.ts --snapshot <synthetic> --json`: exit 0, `fails` 0, `result` `pass`, `steps` 12, `unknown_ids` 0, `thai_chars` 0, `slots` above 0. The row ids equal the literal 25-id list in order. | Passes. This is the guard row that proves the fixtures fit the checker. The Red log names it. |
| B3 | Plan mode with `--dry-run` over a folder that holds `m14.json`, `m02.json` and `m08.json`. Exit 0. Stdout is exactly 3 lines, for lessons 2, 8 and 14 in that order. Each line names `chrome/mNN.pdf` and `Math-Advantage-P3-Book-1-Lesson-N_PDFX-1a.pdf` with no leading zero. The `--out` folder does not exist after the run. | The script is missing: the spawn exits non-zero. |
| B4 | With a fake root, plan mode (`--dry-run`) and print mode (no `--dry-run`) each refuse an `--out` that is the root, a child of the root, a `..` path into the root, or a symbolic link into the root. Each run exits 2, stdout is empty, stderr holds `error: out_in_repo`, and the root listing is equal before and after. A sibling `<root>-sibling` passes plan mode with exit 0. | The same. |
| B5 | `m05.json` with `meta.lesson_number` 6 exits 2 in plan mode, print mode and order mode, with `error: file_number_mismatch` and `lesson: 5`. `m05.json` with `meta.lesson_number` 5 and `lesson.lesson_number` 6 exits 2 the same way. Stdout is empty in each case, so no order line prints before the refusal. | The same. |
| B6 | In plan mode and order mode: a `.json` name that does not match `mNN.json` (`m2.json`, `m002.json`, `lesson-02.json`) exits 2 with `bad_name`. A folder named `m04.json` exits 2 with `bad_file`. Malformed JSON exits 2 with `bad_json`. `{}` and `[]` exit 2 with `bad_package`. An empty folder exits 2 with `packages_empty`. A missing folder exits 2 with `packages_unreadable`. | The same. |
| B7 | A package of 1048577 bytes (valid JSON padded with spaces) exits 2 with `bad_file` in plan mode and order mode. An order file of 1048577 bytes exits 2 with `order_too_large`. An order file of exactly 1048576 bytes, with valid entries and padding lines, passes order mode with exit 0. | The same. |
| B8 | Order mode over `m02`, `m08` and `m14`, with an order file whose line N holds the indicator of lesson N. Exit 0. Stdout equals the literal 4 lines `lesson: 2 indicator_order: ok`, `lesson: 8 indicator_order: ok`, `lesson: 14 indicator_order: ok`, `indicator_order_result: pass`. A CRLF copy of the order file gives the same result. | The same. |
| B9 | Line 8 holds a different id. Exit 1. Stdout equals the literal lines with `lesson: 8 indicator_order: mismatch` and `indicator_order_result: fail`. Lessons 2 and 14 still print `ok`. | The same. |
| B10 | Two cases, each exit 1 with `indicator_order: repeated` on the later lesson: two packages hold the same indicator; the order file holds one id on lines 2 and 8. | The same. |
| B11 | Three cases, each exit 1 with `indicator_order: missing`: the order file ends at line 13 (lesson 14); line 8 is blank (lesson 8); the order file is empty (every lesson). | The same. |
| B12 | Order mode refusals, each exit 2 with an empty stdout: the order path is a folder or missing (`order_unreadable`); the order file holds a byte above 0x7F (`order_not_ascii`); the run adds `--out` or `--dry-run` (`usage`). | The same. |
| B13 | Usage: no argument, an unknown flag, `--list --packages x`, a flag with no value, a repeated `--packages`, and plan mode with no `--out` each exit 2 with an empty stdout. `--help` exits 0, and the usage is ASCII and names the three exit codes. | The same. |
| B14 | Nothing written: for every run of B3 to B13, the listings of the package folder, the order folder, the `--out` parent and the child `TMPDIR` are equal before and after. No order-mode stdout holds a `pages:`, `sha256:` or `pdfx_out:` label. | The same. |
| B15 | Hygiene: every stdout and stderr of the file is ASCII (no code point above 0x7F). No output holds a fixture id, an order-file id, a lesson title or a `[TH:` marker. A package file named with a non-ASCII character, and a package whose `en` holds Thai from `thaiText`, keep every output ASCII and do not echo the name. | The same. |
| B16 | No real data: the test file and the script exist, are not empty, and hold no `math.` id outside the `math.test.` grammar. The row reads both files with `fs`. | Fails: the script file does not exist. |

### 3.4 What each row defends

- B5 and B6 are the F-V1 rows. The Science order mode accepted a package whose file number differed from its lesson number (spec F18). B5 proves the gap is closed in all three modes.
- B7 pins the limit at the byte, so a `>=` mutant dies.
- B8 to B11 pin the order labels as literal stdout, so a label typo dies.
- B14 is the "no Chrome and no PDF" proof of the order mode. A run that reaches the print path prints a `pages:` line or writes a file.
- B15 is the "never an id" proof (`spec.md`: "The script prints the lesson number and the label, never an id").

### 3.5 Mutants the Red role must kill

Each mutant is one change to the scratch reference of section 3.6. The named row must fail first under `--bail=1`.

| Id | Mutant | Row |
|---|---|---|
| MB1 | The lesson list skips 9. | B1 |
| MB2 | The lesson list holds 1 as well. | B1 |
| MB3 | The lesson list runs 2 to 13. | B1 |
| MB4 | The import guard is gone, so an import runs `main`. | B1 |
| MB5 | The plan sorts the lessons in descending order. | B3 |
| MB6 | The PDF/X name uses two digits (`Lesson-02`). | B3 |
| MB7 | Every planned output takes the name of the first package. | B3 |
| MB8 | The plan drops the last package. | B3 |
| MB9 | The plan mode skips the `--out` check. | B4 |
| MB10 | The script uses its own prefix compare with no path separator, so the sibling is refused. | B4 |
| MB11 | The print mode skips the `--out` check. | B4 |
| MB12 | The order mode skips the file-number check (the F-V1 gap). | B5 |
| MB13 | The plan and print modes skip the file-number check. | B5 |
| MB14 | The check ignores `lesson.lesson_number`. | B5 |
| MB15 | The order mode prints its ok lines before it refuses a bad file. | B5 |
| MB16 | A `.json` name that is not `mNN.json` is accepted. | B6 |
| MB17 | A non-package JSON passes as an empty lesson list. | B6 |
| MB18 | The order file has no size limit. | B7 |
| MB19 | The size check uses `>=`, so a file of exactly 1 MiB is refused. | B7 |
| MB20 | The order mode compares every package with line 1. | B8 |
| MB21 | The order mode compares lesson N with line N+1. | B8 |
| MB22 | The order mode ignores `--order` and prints `ok` for every package. | B9 |
| MB23 | A failed order check exits 2. | B9 |
| MB24 | The repeat check of the package indicators is gone. | B10 |
| MB25 | The repeat check of the order entries is gone. | B10 |
| MB26 | A missing entry passes. | B11 |
| MB27 | An order file refusal exits 1. | B12 |
| MB28 | The order file accepts a non-ASCII byte. | B12 |
| MB29 | The order mode accepts `--dry-run`, as the Science parser does. | B12 |
| MB30 | `--list` ignores a second argument. | B13 |
| MB31 | The order mode also runs the print path. | B14 |
| MB32 | The mismatch line prints the indicator id. | B15 |
| MB33 | A refusal echoes the file name through `asciiOnly`. | B15 |
| MB34 | The script holds one id outside the `math.test.` grammar. | B16 |

A survivor means the Red role sharpens its row in the same round. A survivor that no test can kill goes to the Red log with the reason.

### 3.6 The proof protocol

1. The Red commit holds the one test file and no other product change. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly that file.
2. At the Red base, `RED_TEST_COMMAND` exits 1. The log lists the failure class per row from section 3.3. "No test files found" is not a valid result. Only B2 may pass.
3. Reference proof: a scratch copy of `dashboard/` under `~/.cache/math-p3-red/` holds a reference script. It links the real `node_modules`. `RED_TEST_COMMAND` in the copy exits 0 with 0 skipped. The log prints one label per row. The reference is never committed.
4. Mutant proof: each mutant MB1 to MB34 is applied to the scratch copy in turn. The run uses `--bail=1`. Each run exits non-zero, and the first failure is the named row. The log prints one line per mutant: id, exit code, first failing row.
5. `PROJECT_TSC` at the Red commit fails only on the unresolved import of the new script. The log names each error.
6. The staged guards pass before the Red commit: `THAI_GREP` and both clauses of `RELEASE_LEAK_CHECK`, in the `--cached` form.
7. The Red byte rule: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/math-lesson-batch.test.ts` prints nothing at the Green head.
8. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped. The Green log parses the vitest summary with anchored patterns.
9. The Red and Green roles use different model families (`plan.md`, routes).

### 3.7 Gates of Phase 1

| Gate | Command | Pass |
|---|---|---|
| Red (targeted) | `RED_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/math-lesson-batch.test.ts --maxWorkers=1` | Exit 1 at the Red base with the failure classes of 3.3, plus items 3 to 6 of 3.6. |
| Green | `GREEN_TEST_COMMAND` (the same command) | Exit 0, 0 skipped. `PROJECT_TESTS` exits 0 in one run with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list of the Phase 1 base log. The scoped lint of `__tests__/math-lesson-batch.test.ts scripts/print/make-math-lessons-pdf.ts` exits 0 with `--max-warnings 0`. The byte rule holds. |
| Closeout (verification task) | The Green commands at the head, the guards of section 6 with their controls, `ORDER_PREFLIGHT` labels, `INDICATOR_ORDER` on the real folder, the moved-line control, `LOG_COPY_SCAN`, and the audit script controls of section 5. | Every command exits as section 6 names. The log holds labels only. |

### 3.8 The intentionally red aggregate suite

- Between the Red commit and the Green commit, the full suite is red on one file only.
- A `PROJECT_TESTS` run in that window adds `--exclude '__tests__/math-lesson-batch.test.ts'` and names the file in its log.
- The full suite is not a Red gate. The Red gate is `RED_TEST_COMMAND`.
- A failure outside the new file in that window is a fault of the base. The Red log names it.
- The Green gate runs the full suite once, with no `--exclude` and no `--changed`.
- No log calls the red state a pass (A5).

### 3.9 Fixtures, mocks and the live-behavior proof

- **Fixtures:** the frozen module `math-fixtures.ts`, by import only (P1-D12). The test writes clones to temp folders.
- **Mocks:** none. The test spawns the real script and the real checker as child processes. No module is stubbed, and no network call runs.
- **Live behavior:** the order mode and the plan mode are live in the test. They read real files from temp folders.
- **Not live in the suite:** the print-mode write path, because it launches Chrome (P1-D14, debt D-1). No log claims that vitest proves it.
- **The real data proof:** `INDICATOR_ORDER` on the real folder and the moved-line control, in the Phase 1 verification task, on a Claude route.

### 3.10 Architecture guardrails and changed-contract risks

**Guardrails.**

- The script imports `checkMathOutputPath` and `mathRepoRoot` from `dashboard/lib/math/output-path.ts`, and `loadMathPackage` and `MathPackageFileError` from `dashboard/lib/math/package.ts`. It never parses a package by hand and never writes its own path check.
- The print mode spawns `make-math-lesson-pdf.ts` and `make-pdfx.ts`. It never opens Chrome itself.
- The script imports no Science module, except through `lib/math/output-path.ts`.
- No file of `dashboard/lib/`, `dashboard/templates/` or `dashboard/__tests__/fixtures/` changes. `SCHEMA_DIFF_GUARD` and `LOOK_CONTRACT_GUARD` prove it.

**Changed-contract risks.**

- The batch script is a new CLI contract. Its modes, labels, exit codes and error kinds are fixed in P1-D3 to P1-D9. `INDICATOR_ORDER` in each lesson task calls it.
- The Math twin differs from the Science twin on purpose in five places. They are the file-number check in order mode, the `lesson.lesson_number` clause, the order file limits, the refusal of `--dry-run` with `--order`, and the fixed error kinds. Review C reads these as intended changes, not drift.
- The order file can drift from the release. The pre-flight writes it once, and `ORDER_PREFLIGHT` controls it. The content review reads the row of each indicator.
- The lesson list can drift from the plan. Row B1 catches it.

### 3.11 Artifact tests and live behavior tests

The harness test is an artifact test of the tooling. It proves the CLI contract over synthetic fixtures. It never opens a browser, a PDF, a real package or the release. Row B16 reads source text, so it proves an absence, not a behaviour. The log names B16 as a static row.

The live behavior of a lesson is proved by `PACKAGE_CHECK`, `INDICATOR_ORDER`, `PRINT_COMPILE` and `LOOK_CHECK`, on a Claude route. A green harness test proves no lesson. Each lesson log records both kinds of evidence apart.

### 3.12 Anti-pattern coverage of Phase 1

| Id | Class | Defense | Where |
|---|---|---|---|
| A3 | Digit-only as a labeled count | B2 parses `steps`, `slots` and `fails` with anchored patterns. B1 and B8 to B11 compare literal lines. B7 pins the byte limit. `ORDER_PREFLIGHT` labels are parsed as labeled integers. | B1, B2, B7 to B11 |
| A4 | Vacuous pass on nothing done | B11 fails an empty order file. B6 fails an empty folder. B16 fails a missing script. Every guard prints `track_files` and reads `not applicable` at 0. The reference proof shows each row can pass, and the mutants show each row can fail. | B6, B11, B16, 6 |
| A5 | False-claim text vs test reality | Every log line names its command and exit code. The red window is never called a pass. The print-mode write path is a debt line, not a claim. | 3.8, 3.9 |
| A6 | Registry-note overstatement | A task becomes `[x]` only with its commit SHA and its command exits. | 3.7 |
| A7 | Over-broad filter swallowing real hits | B15 searches a literal list of fixture ids. B16 uses the id grammar, not a word list. The Thai filter is a code point range. Every guard has a control. | B15, B16, 6 |
| A9 | Pre-existing test references archived track paths | The test reads no `measure/` path. Every lesson 1 path in this file points to `measure/archive/`. | 3.3 |
| A2 | Consent-blind publish gate | No publish runs. The leak check and the open publication task are the substitute. | 6 |
| A10 | Generated-facts drift | Not applicable: the project holds no `measure/generated/` folder. | — |
| A1, A8 | Retired | No action. | — |
| A11 | Reserved | The catalog holds no A11 entry. No defense is defined. | — |

## 4. The lesson phases (Phases 2, 3 and 4; risk: medium for 2 and 3, high for 4)

### 4.1 The per-lesson contract

Every lesson task runs the five steps of the lesson task template of `plan.md`. The checks of each step:

| Step | Command | Pass |
|---|---|---|
| 1 Find the indicator | Line N of the order file; the release row. | `topic_rows: 1` for the lesson. The topic list stays outside the repository. |
| 2 Write the package | `LANGUAGE_AUDIT`, the answer check, `DUPLICATE_AUDIT` | `sentences_over_limit: 0`, `imperatives_over_limit: 0`, `choices_over_limit: 0`, `duplicate_whole_values: 0`, and no non-frame repeat. |
| 3 Add the tags | `INDICATOR_ORDER` | Exit 0. The anchored line `^lesson: N indicator_order: ok$` for the lesson of the task, and `indicator_order_result: pass`. A missing line fails the task. |
| 4 Check the package | `PACKAGE_CHECK`, `RELEASE_VERIFY`, `PACKAGE_PATHS`, `SLOT_LIST`, `INDICATOR_ORDER` | Exit 0, `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `fails: 0`, `result: pass`. The slot list line count equals `slots`. `package_tracked: 0`. |
| 5 Compile | `PRINT_COMPILE`, `PDF_PATHS`, `LOG_COPY_SCAN` | Every label of section 4.2. `pdf_tracked: 0`. `log_copy_hits: 0`. |

The step 4 cross-check: a scratch `python3 -I` script counts the bilingual objects of the real JSON and prints `slots_independent`. It equals `slots`.

The style rows warn only. A warn needs a note by step number in the log. The four fixed `not applicable` warns of debt item M1 stay visible (spec F23).

### 4.2 The `PRINT_COMPILE` labels

A scratch script reads `pdfinfo`, `pdffonts` and `pdftotext` and prints labels only. It never prints PDF text. Each value is parsed with an anchored pattern.

| Label | Expected | Source |
|---|---|---|
| `pages` | An integer above 0. Recorded, not pinned. | `pdfinfo` of the PDF/X file |
| `page_size_ok` | `yes`: every page is 595.28 x 807.87 pt within 2 pt (210 mm x 285 mm). | `pdfinfo -f 1 -l <pages> -box` |
| `chrome_type3` | 0 | `pdffonts` of the Chrome PDF |
| `pdfx_type3` | 0 | `pdffonts` of the PDF/X file |
| `pdfx_fonts_embedded` | `yes` | `pdffonts` |
| `make_pdfx_check_exit` | 0 | `make-pdfx.ts --check` |
| `title_ok` | `yes`: the `Title:` line of both PDFs holds `Math Advantage` and neither `Primary Advantage` nor `Reading Advantage`. | `pdfinfo` |
| `titles_found` | 12, the step count of the shape. | The 12 English step titles, read from the package by the script, found in the PDF text. |
| `titles_in_order` | `yes` | The same search, in order. |
| `key_heading_count` | 0 | The student book holds no key. |
| `thai_chars` | 0 | The PDF text |
| `pdf_node_ids` | 0 | No `math.` string with two or more dotted segments in the PDF text. |
| `answer_reference_slots` | An integer. The bilingual fields under `answer` of steps 4, 5, 6 and 10, `answer.text` of step 7 when the kind is `model`, and `model_answer` of step 11. | A scratch script over the real JSON (spec F14, debt item M6). |
| `printable_slots` | `slots` less `answer_reference_slots`. | The two labeled integers. |
| `th_markers_equal_printable_slots` | `yes`: the count of `[TH:` in the PDF text equals `printable_slots`. | The PDF text |
| `repeat_text_equal` | `yes`: `cmp` of the two Chrome PDF texts. | `chrome/mNN.pdf` and `chrome/mNN-repeat.pdf` |
| `repeat_pages_equal` | `yes` | `pdfinfo` of both |
| `pdf_paths_in_repo` | 0 | `git status --short` and `git ls-files` |
| `port_3127_closed` | `yes` | `ss -ltn` after the job |

The log also holds `pdf_sha256` and the byte size. The writer gives no look verdict.

### 4.3 The `LOOK_CHECK` of the content review role

The content review role of the phase owns the look verdict (`spec.md` (e)). The lesson writer never gives it.

- Input: `pdftoppm -r 110 -png <pdf-N> ~/.cache/math-p3-look/lesson-NN/page`. The images stay outside the repository.
- Output: `measure/runs/math_p3_book1_lessons_2_14_20261207/look-check-lesson-N.md`. One row per page: page number, step numbers seen, finding ids or `ok`, blocking `yes` or `no`. The labels `pages` (copied from the `PRINT_COMPILE` log) and `pages_listed`. Pass needs `pages_listed` equal to `pages`, both as labeled integers.
- The file holds findings by page, step and item number. It holds no lesson text and no node id.

The 11 blocking rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`, read for the Math render as lesson 1 read them (`measure/runs/math_p3_b1_lesson1_20261205/look-check.md`):

| Rule | Blocks when | Math basis | Result form |
|---|---|---|---|
| 1 | A step is missing or misplaced. | 12 step badges in order. | `pass` or a blocking finding |
| 2 | A step number is wrong. | Each badge matches its step heading. | `pass` or a blocking finding |
| 3 | Text is clipped or overlaps. | The page images. | `pass` or a blocking finding |
| 4 | A placeholder box has no label. | 3 boxes per lesson, each with its slot id and caption. | `pass` or a blocking finding |
| 5 | A Thai slot marker is missing or after the English. | The text layer: each `[TH:` marker sits before its English. | `pass` or a blocking finding |
| 6 | An answer key is in the student book. | No `Answer Key` heading and no key section. | `pass` or a blocking finding |
| 7 | A page is blank. | Every page holds text or a box. | `pass` or a blocking finding |
| 8 | A write-in area has no height. | The rule `[data-write-row] .write-space` of the Math CSS has a `min-height` above 0. | `pass` or a blocking finding |
| 9 | A placeholder picture is in the render. | A labelled placeholder is the specified output (spec F20). | `not applicable`, never `pass`, with the reason beside it |
| 10 | A picture `src` is missing on disk. | The render holds no image element and no `src`. | `pass` with that basis |
| 11 | Body text is under 14 pt. | `.math-lesson` and `.bl-en` at 14pt (spec F22). | `pass` or a blocking finding |

The note rules 12 to 16 never block. They cover spacing, taste, an orphan heading, a write-in area under 18 mm, and a page with more than 80 body words. They go to the review log for `measure/tech-debt.md`. Lesson 1 recorded a 12 mm write space as a rule 15 note, so each lesson will show it again. One debt row covers it for the card (D-5).

After a fix round, the review role reads every page of each changed lesson again and writes its look check file again. Its result log holds `changed_pages: <n>`, the count of pages whose per-page `pdftotext` sha256 differs from the first compile, and the page numbers. The fix role gives no look verdict.

### 4.4 Gates of a lesson phase

| Gate | Command | Pass |
|---|---|---|
| Targeted check per lesson (the Red analogue) | `PACKAGE_CHECK <package-NN>` before the content is complete | Not a gate. The first run may fail. The log records the first exit code and each fix. |
| Green per lesson | Section 4.1 steps 3 to 5 | Every label of 4.1 and 4.2 holds. |
| Content review | Section 9.1 | `blocking_open: 0` after the fix round. |
| Closeout (verification task) | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT`, the guards of section 6, `LOG_COPY_SCAN` over the phase | Each passes. The lint list equals the Phase 1 base list. |

A lesson phase adds no test file. The full suite must stay green, so a lesson task that changes a tracked file outside `measure/` fails its phase.

### 4.5 Anti-pattern coverage of the lesson phases

| Id | Defense |
|---|---|
| A3 | `slots`, `printable_slots`, `answer_reference_slots`, `pages` and `pages_listed` are labeled integers parsed with anchored patterns. `titles_found` is compared to 12 as an integer. |
| A4 | `PACKAGE_CHECK` must print `result: pass` and `fails: 0`. A look file with no page row fails, because `pages_listed` must equal `pages` above 0. `INDICATOR_ORDER` needs the line of the lesson of the task, so a missing package fails. `LOG_COPY_SCAN` must print `log_copy_files_scanned` above 0. |
| A5 | Each lesson log holds the exit code of each command. The closeout names the shortfall against 13 lessons. Rule 9 reads `not applicable`, never `pass`. |
| A6 | A lesson task becomes `[x]` only with its commit SHA and its log path. The board names open blocking findings. |
| A7 | The content review filters by step and item number, never by a word list. The Thai filter is a code point range. |
| A9 | The look rules come from `measure/archive/`. A closed card is read from the archive first, then from `measure/tracks/`. |
| A2 | No push and no upload. The PDFs stay in the handoff folder. |
| A10, A1, A8, A11 | Not applicable, retired or reserved. |

## 5. The audit scripts (Phase 1 task, any route)

The three scripts stand outside the repository in `~/.cache/math-p3-audit/`, so vitest cannot test them. A control checklist proves them instead. The run lines of the `plan.md` gate table are the contract.

**P1-D15 The audit script contract.** Default: each script prints `key: value` lines in ASCII, then file names and line numbers for each hit, never text. Exit 0 when every pass label holds, 1 when a label shows a hit, and 2 on a usage or file error. A root of `LOG_COPY_SCAN` may be a file or a folder.

**P1-D16 The fixed frame.** Default: a fixed frame is an English string that has the same text at the same JSON path in two or more packages. The audits list frames by path and count only. The content review checks that each frame holds no lesson-specific word. This closes spec review nit F23, because no frame list exists. The reason: a path rule needs no frame text in any file.

**P1-D17 The whole-value scope.** Default: `duplicate_whole_values` counts strings of 4 or more words. A short answer, such as a number, repeats across lessons by nature. A rule that counts it fails every lesson. The language audit counts every string.

### 5.1 The controls

The controls use synthetic ASCII packages in `~/.cache/math-p3-audit/controls/`, with `math.test.` ids. The control text holds the sentinel word `zebracontrol`. Every output must hold 0 copies of the sentinel, which proves that no text is printed.

| Id | Script | Input | Expected |
|---|---|---|---|
| CL1 | language | One clean package | All three labels 0, exit 0 |
| CL2 | language | One sentence of 13 words | `sentences_over_limit: 1`, exit 1 |
| CL3 | language | One sentence of exactly 12 words | `sentences_over_limit: 0`, exit 0 (the boundary) |
| CL4 | language | One instruction of 11 words | `imperatives_over_limit: 1`, exit 1 |
| CL5 | language | One choice of 7 words | `choices_over_limit: 1`, exit 1 |
| CD1 | duplicate | Two clean packages with no shared string | All labels 0, exit 0 |
| CD2 | duplicate | One non-frame sentence repeated at two different paths | `duplicate_sentence_runs_4plus` above 0, exit 1 |
| CD3 | duplicate | One caption of 5 words repeated | `duplicate_whole_values: 1`, exit 1 |
| CD4 | duplicate | One instruction with the same text at the same path in both packages | `fixed_frames_listed: 1`, the other labels 0, exit 0 |
| CS1 | scan | The real roots with no `--extra-root` | `log_copy_files_scanned` above 0 |
| CS2 | scan | A scratch log with a 6-word run of a control sentence, with `--extra-root` | `log_copy_hits: 1`, exit 1 |
| CS3 | scan | The same log with a 5-word run | `log_copy_hits: 0`, exit 0 (the boundary) |
| CS4 | scan | The CS2 log without `--extra-root` | `log_copy_hits: 0`: the controls folder is outside the roots |
| CX1 | all | No argument; a missing folder | Exit 2 |

The control packages of the audit task are synthetic. CS1 runs over the real roots, so it runs in the Phase 1 verification task on a Claude route. The audit task itself never reads the handoff folder.

### 5.2 The Red-style proof in the log

1. Write the control files first.
2. Run every control against a stub script that prints every label as 0 and exits 0. Record that CL2, CL4, CL5, CD2, CD3, CS2 and CX1 fail their expected value. This proves that the controls can trip.
3. Write the real scripts. Run every control again. Record each expected value and exit code.
4. Record the sha256 of each script and of each control file.
5. Record the sentinel count of every output: 0.

The log holds labels, exit codes and hashes only.

## 6. The guards with controls

Each guard has a control that must trip. A guard without a control is not a guard. The commands are the commands of the `plan.md` gate table. The counts below were measured at HEAD `a8a598db` and are evidence, not gate values.

| Guard | Pass | Control | Measured |
|---|---|---|---|
| `THAI_GREP` | Exit 1, no output, over the `plan.md` path list. Any other exit fails, so a pathspec error (128) never passes. | `-c` on `dashboard/templates/primary_template.html` prints 1 or more. | Main: exit 1. Control: 1. |
| `THAI_GREP`, handoff counts | `grep -rcP` over `package/`, `topics/` and `slots/`: every count is 0. | The same command with `-c` on a file of the release prints a count above 0. Claude route only. | Not run: this role opens no handoff folder. |
| `RELEASE_LEAK_CHECK`, first clause | Exit 1, no output outside `measure/`. `git ls-files -- content/math content-internal` prints nothing. | The three patterns without the exclude, over the track folder, each print hits. | Main: exit 1 and 0 files. Control: `th-primary` 3 files, `math-th-primary-2026` 3 files, the standard pattern **0 files** (finding S1). |
| `RELEASE_LEAK_CHECK`, second clause | `track_files` above 0. The release-id ERE and the lookahead pattern over the runs and track folders exit 1. `track_files: 0` gives `not applicable`. | The lookahead pattern with `-c` on `dashboard/__tests__/fixtures/math-fixtures.ts` prints 1 or more. The `th-primary` pattern with `-c` on the archived lesson 1 spec prints 1 or more. | `track_files: 6`. ERE exit 1. Lookahead exit 1. Controls: 7 and 6. |
| `SCHEMA_DIFF_GUARD` | `schema_diff_files: 0` and `track_files` above 0. | A scratch git repository outside this one, with one listed file changed, prints that file. A cheaper in-repo control: `git diff --name-only d2719eb5^ HEAD -- dashboard/lib/math/package.ts` prints the file. | In-repo control: 1 file. |
| `LOOK_CONTRACT_GUARD` | `look_contract_files_changed: 0` and `track_files` above 0. A renderer fix round names its changed set, and the guard then expects that set. | The scratch repository of `plan.md`. A cheaper in-repo control: `git diff --name-only 40826b77^ HEAD -- dashboard/lib/math/styles.ts` prints the file. | In-repo control: 1 file. |
| `PACKAGE_PATHS` | `package_exists: yes`, `package_bytes` above 0, `package_tracked: 0`. | The tracked-count probe on the track `metadata.json` prints 1 or more. | Probe for `m01`, `m02`, `m08`, `m14`: 0. Control: 1. |
| `PDF_PATHS` | `pdf_exists: yes`, `pdf_bytes` above 0, `pdf_tracked: 0`. | The probe with the track folder name prints 1 or more. | Probe: 0. Control: 6. |
| `ORDER_PREFLIGHT` | The four labels. The order file is ASCII, and its line count equals `p3_indicators`. | The `sort -u` count equals the line count. The moved-line control of `INDICATOR_ORDER` runs in the Phase 1 verification task. | Not run: Claude route only. |
| `INDICATOR_ORDER` | Exit 0, the line of each lesson, `indicator_order_result: pass`. | A scratch copy of the real package folder with the real order file and one moved line prints `mismatch` and exits 1. | Not run: the script lands in Green. |
| `LOG_COPY_SCAN` | `log_copy_hits: 0` and `log_copy_files_scanned` above 0. | CS2 of section 5.1. | Not run: the script lands in Phase 1. |
| `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT` | The pass labels of `plan.md`. | CL2 and CD2 of section 5.1. | Not run. |
| `PACKAGE_CHECK` | Exit 0, `fails: 0`. | A scratch copy of the package with one step removed exits 1. | Not run. |
| `SLOT_LIST` | The line count equals `slots`. | A scratch package with one Thai code point from memory exits 1 and prints nothing on stdout. | Not run. |
| `PRINT_COMPILE` | Every label of section 4.2. | A scratch copy of the label script with one expected value changed fails its label check. | Not run. |
| `LOOK_CHECK` | `pages_listed` equals `pages`. | A look file with one page row removed holds `pages_listed` below `pages` and fails. | Not run. |
| `PROJECT_TESTS` | Exit 0 in one run. | A run with a known fault of another track names that fault in the log. | Not run. |
| `PROJECT_LINT` | The list equals the Phase 1 base list. The scoped lint exits 0. | The scoped eslint of a scratch file with one warning exits non-zero. | Not run: the base task records the list. |
| `PROJECT_TSC` | Exit 0. | A scratch file with one type error exits non-zero. | Not run. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- <Red file>` prints nothing. | A scratch commit with one changed byte prints a line. | Not run. |

**Finding S1 (a control that cannot trip).** The standard-id pattern of the first clause prints 0 files over the track folder. The `plan.md` control says that each pattern trips there. Measured: it does not. The same pattern with `-c` on `measure/archive/math_p3_b1_lesson1_20261205/spec.md` prints 1. Recommendation: each verification task runs the standard-id control on that archived spec, and the log records it. This strategy file does not write the pattern in a form that matches, so it cannot hide the gap.

## 7. The phase_base_sha capture points

- **Phase 1:** the orchestrator runs `git rev-parse HEAD` right after this strategy commit lands, with no other commit between. That value is the Phase 1 `phase_base_sha`. It must not be `a8a598db` or any sha that predates this commit.
- The capture comes before the Phase 1 base task, before any file outside `measure/` changes, and before any folder under `~/Desktop/handoff/` changes.
- The orchestrator writes the value into the Phase 1 heading as `[phase_base_sha: <sha>]`. The value is immutable. The heading edit changes `plan.md` only.
- **Phase 2** captures right after the Phase 1 closeout commit. **Phase 3** right after the Phase 2 closeout commit. **Phase 4** right after the Phase 3 closeout commit.
- The role base of a round is the head after the previous round commit. It is separate from the phase base.

## 8. Fixtures, mocks and real data

- Synthetic: the Red test, the audit controls and the guard controls. They use `math.test.` ids and ASCII text.
- Real: the packages, the snapshot, the release, the order file, the topic list, the slot lists, the PDFs and the page images. Only a Claude route reads them.
- No mock anywhere. Every check runs a real script on real or synthetic files.
- The real package is read by the lesson task, `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER`, `PRINT_COMPILE`, `LOOK_CHECK`, the content review and the final acceptance. No test reads it.

## 9. Reviews, routes and the content rubric

### 9.1 The content review of a lesson phase

One Claude review role per lesson phase. It reads the real packages of the phase, the release row of each indicator and every page of every PDF of the phase. It writes `review-content-pN.json`, `review-content-pN.log` and one look check file per lesson.

**Blocking (spec F15), each a wrong output:**

1. An answer reference that is wrong, or that does not fit its item.
2. A statement that is false or outside the row of the indicator.
3. A step that pupils cannot do: a missing material, a missing named set of objects, or a picture they must use that is not there.
4. An unsafe activity.
5. Thai in the file.
6. A tag that does not fit its step.
7. A blocking look rule of section 4.3.

**Major (a debt row):** a finding that changes the level or the meaning but not the truth. Examples: a sentence over the limit, a non-frame repeat, a hint that is a translation, or a count with no named set.

**Nit (a debt row):** spacing, taste, word choice, an orphan heading, a tight write space.

The result JSON holds `blocking_found`, `blocking_open`, `major`, `nit`, and one entry per finding with lesson number, step name, item number, class and rule. It holds no lesson text and no node id.

**The fix round rule.** One fix round per phase, and only for a blocking finding. The fix role reruns `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER` and `PRINT_COMPILE` for each changed lesson. The review role then reads every page of each changed lesson again and records `changed_pages`. A blocking finding that stays open becomes a `[b]` line with its reason and a debt row. With no blocking finding, the fix task logs `blocking_found: 0` and changes nothing.

### 9.2 The routes

| Role | Pick | Route rule |
|---|---|---|
| Base tasks, audit scripts task, memory, closeout | `ra-quota pick green` | any |
| Order pre-flight, lessons, content review fix rounds | `ra-quota pick green`, non-Claude excluded | Claude: they read the release or real packages |
| Red | `ra-quota pick red` | any; excludes Claude when the pick can (`plan.md`, routes) |
| Green | `ra-quota pick green` | a family different from Red |
| Content reviews | `ra-quota pick review-b`, non-Claude excluded | Claude: they read real packages and page images |
| Review A | `ra-quota pick review-a` | any; excludes Claude when the pick can |
| Review B | `ra-quota pick review-b` | a family different from Review A |
| Review C | `ra-quota pick review-c` | any |
| Final acceptance | `ra-quota pick final-acceptance`, non-Claude excluded | Claude, and not the family of Red or Review A. With no such route, the step waits. |

A pick with no route means the step waits. No task uses a fallback route. A non-Claude role never opens real data: the release folder, a handoff folder, the snapshot, a package, a slot list, a week file, a Primary lesson or `primary_template.html`.

### 9.3 The review pass of the card (Phase 4)

One pass, no second round. The three roles run on one HEAD and write one result file each.

| Review | Scope |
|---|---|
| A (correctness and records) | The Red log (failure classes, reference proof, mutant table MB1 to MB34), the Green log, the guard results with their controls, the lesson logs by label, the look check files (`pages_listed` equal to `pages`, rule 9 as `not applicable`), the content review results, and the audit control log of section 5. |
| B (security of the batch script) | Argument parsing, the `--out` refusal and its use of `checkMathOutputPath`, the size limits, the order file ASCII check, the fixed error kinds, no id or path in an error line, no write in order or plan mode, and no real data in a committed file or a log. |
| C (contracts) | The export, the modes, the labels, the exit codes, the error kinds, the file names, the five intended differences from the Science twin (3.10), the package schema and checker labels (unchanged), the `PRINT_COMPILE` labels and the log rules. |
| Content | Not in the pass. The per-phase content reviews cover it. |
| Adversarial | No separate role. The hostile rows are the mutants of section 3.5. |
| Browser | No. The look check is the vision pass over page images. |

A wrong-output finding blocks the card and goes to the review pass fix round. Every other finding goes to `measure/tech-debt.md`.

### 9.4 Architecture guardrails of the card

- No renderer change: `dashboard/lib/math/styles.ts`, `dashboard/lib/math/render.ts` and `dashboard/templates/partials/math/` are frozen. `LOOK_CONTRACT_GUARD` proves it each phase.
- No schema or checker change: `dashboard/lib/workbook-schema.ts`, `dashboard/lib/math/package.ts`, `dashboard/lib/math/checks.ts`, `dashboard/lib/math/release.ts` and `dashboard/scripts/check-math-package.ts` are frozen. `SCHEMA_DIFF_GUARD` proves it each phase.
- No fixture change: `dashboard/__tests__/fixtures/math-fixtures.ts` stays byte-equal. The Phase 1 verification log records `git hash-object` of the file at the phase base and at the head; the two values are equal.
- A renderer fix is allowed only for a wrong-output finding. It runs as a Green fix round with a failing-first test. Every printed lesson is then reprinted (`spec.md` (d)).

### 9.5 Changed-contract risks of the card

- The batch script is the one new contract (section 3.10).
- A renderer fix round would change the student document of every lesson. The reprint rule and the guard set of that round cover it.
- The order file is a new internal contract between the pre-flight and the batch script. `ORDER_PREFLIGHT` and the moved-line control cover it.
- The audit scripts are an internal contract outside the repository. Their sha256 in the Phase 1 log pins the version. A changed script needs a new control run.

## 10. Debt lines and spec review nits

| Id | Item | Disposition |
|---|---|---|
| D-1 | The batch print-mode write path and its exit 1 have no test and no gate run. `PRINT_COMPILE` uses the single-lesson script. | Debt row in `measure/tech-debt.md` at the memory task. |
| D-2 | `PACKAGE_PATHS` counts names with `grep -c 'mNN.json'`, which is not anchored and reads the dot as any character. It can only over-count, so it fails safe. Measured 0 for `m01`, `m02`, `m08` and `m14`. | Debt row. Recommendation: `(^|/)mNN\.json$`. |
| D-3 | Finding S1: the standard-id control of the first leak clause cannot trip over the track folder. | Finding in the strategy log. The verification tasks run the control on the archived lesson 1 spec. |
| D-4 | Spec review F23: no fixed frame list and no key for standard and row order. The spec now defines the order key. P1-D16 defines the frame rule. | Closed by P1-D16. |
| D-5 | The 12 mm write space of the Math CSS is a rule 15 note on every lesson. | One debt row for the card, not one per lesson. |
| D-6 | The Science twin keeps gap F-V1 and accepts `--dry-run` with `--order`. This card does not change the Science script. | A debt row for a later Science card. |

Spec review nits F13, F21, F22 and F24 are fixed in `plan.md`, `spec.md` or `metadata.json` at HEAD `a8a598db`. F21 also binds this file: it does not quote the id grammar.

## 11. Open questions (each has a default, and work goes on with it)

1. **The lesson-number clause of P1-D6.** Default: the batch script also refuses a package whose `lesson.lesson_number` differs from its file number. Option: check `meta.lesson_number` only, as the spec says.
2. **The order file ASCII refusal of P1-D7.** Default: exit 2 on a non-ASCII byte. Option: accept and compare as text.
3. **The fixed error kinds of P1-D9.** Default: no file name in an error line. Option: echo the name through `asciiOnly`, as the Science twin does.
4. **The batch print mode (P1-D14).** Default: a debt line. Option: a Phase 1 probe on a synthetic package with Chrome, on any route.
5. **The whole-value scope of P1-D17.** Default: 4 or more words. Option: every string, with a list of allowed repeats.
6. **Finding S1.** Default: run the standard-id control on the archived lesson 1 spec. Option: edit the `plan.md` control text.
