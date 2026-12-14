# Test strategy: Science Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Track: `science_p4_book1_20261213`. Written 2026-12-14 by the strategy role (run_id 10991). Role base: `e83bf1ce6a3db10255948e1d4c2bf22b22ecee28`. This SHA is the HEAD at the start of the role. It predates this file, so it is not a phase base (section 15).

Scope: the whole card. That means Phase 1, Phase 2, the conditional Phases E1 and E2, the two dated checks and Phase 3. Runner: Vitest 5.1 in `dashboard/`, in the exception phases only. Every other check is a command, a script outside the repository, or a label parse.

The card has no Red round and no Green round by design, except in the conditional exception phases. This file therefore designs the gates. A gate has a command, a pass value and a control. A control is a known-good input and a known-bad input that run through the same command text. The good input must pass. The bad input must fail with its own label. A gate without a control is not a gate.

No count of tests, checks, controls or mutants is pinned here. A count is evidence. The log of the run that measured it holds the count.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 14 lesson packages of Science Advantage P4 Book 1 in English, with the Thai slots marked. Each package has a package check, a PDF/X-1a file and a look check over every page. |
| `track_base_sha` | `9590363655038773b2216aa87a08941abab65f82`, the parent of the first commit of the track. Probe: `git rev-parse 0fea860b^` prints that value. |
| Product change | None is planned. The product list of `plan.md` stays frozen. Phase E can change it in at most two openings. |
| Real data | The packages, the topic list, the ordered indicator list, the slot lists, the snapshot and the PDFs live in `~/Desktop/handoff/science-p4-b1/`. No test reads them. |
| Node id rule | No tracked file of this track holds a real node id or lesson text. Synthetic ids use the `sci.test.` grammar. |
| Thai rule | Every file of this track holds 0 Thai code points. No role writes Thai text. |
| Dependencies | None added. The check is `git diff --name-only <phase_base_sha> HEAD -- dashboard/package.json dashboard/package-lock.json`. It prints nothing. |
| The parallel card | `math_p4_book1_20261213` runs at the same time. It shares `dashboard/`, `measure/tech-debt.md`, `measure/lessons-learned.md`, `measure/tracks.md` and the host. The orchestrator runs one commit at a time. |
| Gate variables | The repository has no `measure/gates.json`. The orchestrator exports `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` for each opening of Phase E (section 7.2). |

### 1.2 The probe record of this strategy

The probes ran read-only on 2026-12-14 at HEAD `e83bf1ce`. They are evidence, not gate values.

- `THAI_GREP` over the plan path list exits 1 with no output. The control on `dashboard/templates/primary_template.html` prints a count above 0.
- `RELEASE_LEAK_CHECK` clause 1 exits 1 with no output, and `git ls-files -- content/science content-internal` prints nothing. Its control on the archived P3 lesson 1 spec prints a count above 0. Clause 2 exits 1 over the track folder and the runs folder. Its control on the same archived spec prints a count above 0. The track folder holds tracked files, so the state is not `not applicable`.
- The product list has no diff since `track_base_sha`. No commit touched `dashboard/lib/workbook-schema.ts` since then. No commit touched `dashboard/` since the spec probe base `95903636`.
- The Science block of the schema starts at the line `export const SCIENCE_STEP_IDS` and ends at the line `export type ScienceLesson `. Each marker occurs exactly once. The block is not empty. Its text is equal at the HEAD and at `track_base_sha`. The Math block starts after the Science block, so the two blocks do not overlap.
- `measure/tech-debt.md` and `measure/lessons-learned.md` both sit at the 50-line limit of the spec. The node id regex finds no hit in them or in `measure/tracks.md`.
- Only the step 4 partial prints no picture. The other step partials print pictures. The rule F30 of the spec is complete.
- The `plan.md` task lines equal `estimated_tasks` of `metadata.json`. Probe: `grep -c -E '^- \[( |~|x|b)\] Task:' plan.md`.
- `measure/generate.sh` and `measure/generated/` do not exist, so A10 is not applicable.
- `origin/master` already holds the first commits of this track. Probe: `git branch -r --contains 0fea860b` lists `origin/master`. Section 17 asks the orchestrator about the no-push rule.
- The lint base list, the `PROJECT_TSC` base exit code and the full-suite base state are live values. The base task of Phase 1 records them. This file does not.

### 1.3 Risk of each phase

| Phase of the card | Risk level | Why |
|---|---|---|
| 1 The base, the audit scripts, the P4 snapshot and the indicator order | medium risk | The audit scripts are the only oracle for the shape, the language, the duplicates and the log copies of every lesson. A script that prints text, or that passes on nothing, weakens all 14 lessons. A wrong order file makes all 14 lessons wrong in the same way. |
| 2 Lessons 1 to 7 and the first content review | medium risk | The first real data enters here. Lesson 1 fixes the style of 13 more lessons. The stop rule of 2027-01-15 depends on this phase. The first independent look comes after lesson 7. |
| E1 and E2 | high risk | A product fix changes the printed book of every lesson. Each opening needs a failing test first, a full reprint and a fresh look check. |
| Dated checks | low risk | They write records from logs. A false record misleads the PM, so the controls cover the arithmetic. |
| 3 Lessons 8 to 14, the review pass and the closeout | high risk | The final PDFs, the memory merge and the closing scan sit here. A leak or a wrong print goes to a printer. |

No phase is critical. The card has no auth, no secret, no money and no database write.

### 1.4 Review applicability

| Review type | Phase 1 | Phase 2 | E1 and E2 | Dated checks | Phase 3 |
|---|---|---|---|---|---|
| Review A (record and spec accuracy) | Not applicable. No product diff exists. The verification task is the gate. | Not applicable. No product diff exists. | Applies. One task for each opening that ran its Green round. It reads the record and the exception diff. | Not applicable. They write records only. | Applies. The review pass reads the records, the guards with their controls and the evidence. It reads the exception record when Phase E ran. |
| Review B (security) | Not applicable. The card has no product code, auth, secret, network or database. The leak checks, the Thai checks and the sentinel control cover the data risk. | Not applicable, same reason. | Not applicable as a separate role. Review A adds a short security item list (section 7.7). | Not applicable. | Not applicable, same reason as Phase 1. |
| UX browser review | Not applicable. The card has no browser interface. | Not applicable. The look check is a page-image pass over PDFs. | Not applicable. The fresh look check is the page-image pass. | Not applicable. | Not applicable. |
| API review | Not applicable. No API changes. | Not applicable. | Not applicable. Review A checks that the CLI labels stay unchanged. | Not applicable. | The plan names Review C here. Its scope is the audit script contracts, the log copy contracts and the print label contracts (section 14). |
| Adversarial testing | No separate role. The bad controls are the hostile inputs. | No separate role. The swapped-input controls are the hostile inputs. | No separate role. The mutants of section 7.4 are the hostile inputs. | Not applicable. | No separate role. |
| Content review and look verdict | No lesson exists. | Applies. The content review role of the phase reads lessons 1 to 7. It owns the look verdict. | A fresh independent look check of every page of every reprinted lesson. | Not applicable. | Applies. The content review role reads lessons 8 to 14 and the cross-lesson duplicates of all lessons. |

The plan uses the `review-b` pick for the route of the content review roles. Those roles do a content review. They do not do a security review.

### 1.5 The gate environment

- Run each heavy command in one heavy-run wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 TMPDIR=/home/daniebo/.cache/tmp bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. Never nest wrappers.
- Heavy commands: the full suite, `npm run lint`, `npx tsc --noEmit`, every `npx tsx` script, every Chrome job, every Ghostscript job and `pdftoppm` over a PDF. Light commands may run directly: `git`, `grep`, `python3 -I`, `wc` and `sha256sum`.
- Ghostscript steps run with `TMPDIR=/tmp`. The scratch script of `PRINT_COMPILE` sets `TMPDIR=/tmp` on each `make-pdfx.ts` command and leaves the wrapper value for the rest.
- `plan.md` line 22 gives `HEAVY_PREFLIGHT_WAIT_S=3000`. The orchestrator rule is 5400. This file uses 5400.
- Parse every count from a labeled line with an anchored pattern, such as `^slots: [0-9]+$`. A pattern that matches any digit is banned (A3).

## 2. Shared rules

- Stage by explicit path. Never stage `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, `dashboard/l7-counts-pre.out`, `dashboard/l8-counts-pre.out`, the `.raw` files of those two, `measure/runs/primary_v2_look_20261020/`, `measure/runs/storytime_*`, `measure/runs/green-s5g7-manifest.txt`, `measure/runs/math_p4_book1_20261213/`, `video/`, or a file of another track.
- A log holds labels, counts, hashes, lesson numbers, step names, item numbers and file paths. It holds no lesson text and no node id. A FAIL detail of `PACKAGE_CHECK` names real ids, so the role records the label only.
- Every log line that claims a result names its command and the exit code of that command (A5).
- A rule or a scan that cannot run reads `not applicable`. It never reads `result: pass`.
- A non-Claude role never opens these real files: a package, the real snapshot, a slot list, a PDF or a page image. It never opens the release folder or a handoff folder. It runs its Thai filter first on any other file that it opens.
- The result block of each role is the last block of its log. The role gate reads the file, not the reply.
- A scratch copy of real data goes to `~/.cache/sci-g4-trial/`. The role removes it in the same task (S6).
- Write plain sentences in logs and in this file. Avoid a table cell or a code span that holds one plain English word alone. The scan of section 5.3 matches one-word values that stand alone.

## 3. Strategy additions to the plan gates

The plan is frozen for this role. The orchestrator copies each addition below into the brief of the role that runs the gate. Each addition closes a hole that the plan leaves open.

| Id | Name | What it checks | Falsifier |
|---|---|---|---|
| S1 | `FRESH_VERDICT` | The label `pdf_sha256` of a look check file equals the sha256 of the current PDF/X file of that lesson. After a fix round, the review role keeps the previous PDF under `pdf/prev/`, so `changed_pages` can be recomputed. | A scratch look file with the sha256 of an older PDF fails. |
| S2 | `INDEPENDENT_VERDICT` | The label `reviewer_run_id` of a look check file is not the `run_id` of the lesson log, nor of any fix log of that lesson. | A scratch look file with the writer run id fails. |
| S3 | `VERIFY_LABELS` | Each verification log holds the anchored labels of section 5.7. | A scratch log with one label removed fails. |
| S4 | `EXCEPTION_TEST_ID_SCAN` | The ids in `dashboard/__tests__/science-exception-fix-e*.test.ts` all start with `sci.test.`. The scan extracts each match with `-o` and tests the match, not the line (A7). | A scratch test file with one id outside the grammar fails. |
| S5 | `RECORD_COMMIT_SCOPE` | The Red commit holds exactly the Red test file. A Green commit holds only files of the product list that the Red log names, and not the Red file. Each record commit and each log commit holds only paths under `measure/runs/science_p4_book1_20261213/`. This closes the limit rule of `spec.md` line 95, which no plan guard enforces. | Section 7.6 holds one scratch repository control for each rule. |
| S6 | `HYGIENE` | Before each commit, `git diff --cached --name-only` holds only the explicit paths of the task. It holds no path under `~/Desktop/handoff/`. It holds no `dashboard/` path outside Phase E. After each task that makes a scratch copy of real data, the log holds `scratch_copy_removed: yes`, and the folder is gone. | A scratch repository with one extra staged path fails. |
| S7 | `MEMORY_LIMITS` | `wc -l` of `measure/tech-debt.md` and of `measure/lessons-learned.md` is 50 or less. Each file holds 0 Thai code points and 0 node ids. The memory task reads both files fresh, because the Math card edits them. | A scratch file of 51 lines fails. |
| S8 | `SENTINEL` | The audit scripts print no text. The bad controls hold the sentinel word `zebracontrol`. Every output holds 0 copies of it. | A stub that prints one field makes the count 1. |
| S9 | `CONTROL_FIDELITY` | The good control package passes the real `PACKAGE_CHECK` with the synthetic snapshot: exit 0, `fails: 0`. A bad control of the gap class also passes it, which proves that the shape audit is not redundant. A bad control of the covered class fails it (section 5.1). | A control package that the real checker classes the wrong way fails the Phase 1 task. |
| S10 | `ANSWER_COVERAGE` | The content review result holds `answers_reviewed` for each lesson. It equals `answer_items`, a count that a scratch `python3 -I` walk prints over the real package. The walk counts the answer references of steps 5 to 11. | A result with a lower count fails. |
| S11 | `SCRIPT_PINS` | The sha256 of the audit scripts, of `make_controls.py` and of `guards.sh` equals the values of the Phase 1 log. A changed script needs a new control run and new pins in the log. | A scratch copy with one changed byte fails. |
| S12 | `GUARD_SCRIPT` | The guards run from one scratch script, `~/.cache/sci-g4-audit/guards.sh`. The Phase 1 verification task writes it. The controls and the real runs source the same functions, so a control cannot test other command text. | A control run with a function body that differs by one byte from the real run fails the pin check. |

## 4. Fixtures and where they live

| Path | Holds | Real data | Who may open it |
|---|---|---|---|
| `~/.cache/sci-g4-audit/` | The four audit scripts, `make_controls.py`, `guards.sh`, `stubs/`, `proof/` and `commitlog/`. | No real data | Any route. |
| `~/.cache/sci-g4-audit/controls/` | Synthetic ASCII packages, logs, look files, record files, order files and dated check files. Every id uses the `sci.test.` grammar. | No real data | Any route. |
| `~/.cache/sci-g4-audit/controls/guard/` | Scratch git repositories for the guard controls. | No real data | Any route. |
| `~/.cache/sci-g4-trial/` | Trial renders and scratch copies of the real package folder. | Real data | Claude route only. Removed after use. |
| `~/.cache/sci-g4-look/lesson-NN/` | The page images of one lesson. | Real data | Claude route only. |
| `~/Desktop/handoff/science-p4-b1/` | `package/`, `topics/`, `slots/`, `snapshot/`, `pdf/` and `pdf/prev/`. | Real data | Claude route only. |
| `dashboard/__tests__/fixtures/science-fixtures.ts` | The frozen synthetic fixture module. | No real data | Read-only. An exception test imports it and changes the values in memory. A new fixture file is not allowed. |
| `measure/runs/science_p4_book1_20261213/` | Logs, look check files, result files and the exception record. Labels and counts only. | No real data | Any route. |

The control generator builds the good control package from the output of `buildSciencePackage()` in the fixture module. It then adjusts the package to the P4 shape. The adjusted package has grade 4 and the book label `science-p4-b1`. It has three pictures and a model answer at steps 8 and 10. Every `th` holds a hint of 2 to 8 words. The strict loader of the order mode rejects a package that is not schema-valid. A minimal package therefore cannot serve as a control. The Math twin used minimal packages. The Science controls must not do so.

## 5. Phase 1: the base, the audit scripts, the P4 snapshot and the indicator order (risk: medium)

### 5.1 The decisions of the audit scripts (defaults)

The orchestrator can reverse each default before the audit task starts.

| Id | Decision |
|---|---|
| D1 | A token is a run of non-space characters that holds a letter or a digit. A hyphenated word and an apostrophe word are one token. |
| D2 | A sentence ends at `.`, `!` or `?` that stands before a space or at the end of the value. A dot inside a number does not end a sentence. |
| D3 | `LANGUAGE_AUDIT` field classes. Choice: `options[].text.en` of step 7, 6 tokens or fewer. Imperative: `procedure[].en` of step 5, `prompt.en` of step 4, `prediction_prompt.en` of step 1, the three frames of step 8 and `prompts[].en` of step 12, 10 tokens or fewer. Stem: `question.en` of steps 1, 7, 10 and 11, 12 tokens or fewer. Every other English value is a sentence class: each sentence is 12 tokens or fewer. The Phase 1 log records the class list by path, never by text. |
| D4 | `duplicate_whole_values` counts a complete English value of 4 tokens or more that two packages share. Shorter values repeat by nature, such as an option or a key word. This is the Math P3 rule. A title or a caption of any length goes to `duplicate_titles`. |
| D5 | A fixed frame is a value that two packages share at the same path, and the path is frame-eligible. The frame-eligible paths are `prediction_prompt.en` of step 1, `prompt.en` of step 4 and the three frames of step 8. A same-path repeat at any other path is a duplicate, not a frame. This closes the loophole where a copied content sentence passes as a frame. |
| D6 | `hint_words_out_of_range` counts the tokens between `[TH: ` and `]`. The range is 2 to 8. |
| D7 | `forge_brief_sentences_out_of_range` counts sentences by D2. The range is 1 to 3. |
| D8 | The shape audit puts each bad control in the gap class or in the covered class. A gap control passes the real checker (the checker misses it). A covered control fails the real checker (the checker already catches it). |

### 5.2 Tasks and gates

The Red analogue is the stub proof: no product change exists, so no failing test exists. The stub proves that each control can trip.

| Task | Route and real data | Targeted check | Green gate | Evidence labels |
|---|---|---|---|---|
| Record the Phase 1 base | any, `ra-quota pick green`. No real data. | None. | One run each of `npm run lint`, `npx tsc --noEmit` and the full suite, each in its own wrapper, at the base. The commit holds the log only. | `base_head`, `phase_base_sha_equals_base_head`, one `lint_problem: <file> <rule> <level>` line for each problem, `lint_problems_total`, `tsc_exit`, `full_run_sha`, `tests_exit`, `tests_failed_files`, `tests_total`, `untracked_not_staged`, `origin_contains_head`. |
| The Science audit scripts and their synthetic controls | any, `ra-quota pick green`. No real data. The role never reads the handoff folder. | The stub proof (section 5.4). | Every control of section 5.3 gives its expected labels and exit with the real scripts. S8, S9 and the containment proof pass. | `script_sha256` for each script and for `make_controls.py`, one line for each control (id, expected exit, real exit, labels), `stub_proof_trips`, `sentinel_count: 0`, `controls_checker_clean: yes`, `tree_hash_protected_before`, `tree_hash_protected_after`, `log_copy_scan: not_applicable (no package)`. |
| The P4 internal folder and the snapshot | Claude, `pick green`, non-Claude excluded. Real snapshot and release. | `RELEASE_VERIFY` on the P4 snapshot. | `SNAPSHOT_P4` passes (section 5.5). | `snapshot_sha256`, `snapshot_equals_p3`, `snapshot_in_repository: no`, the labels of the verify mode, `log_copy_scan: not_applicable (no package)`. |
| The indicator order pre-flight | Claude, `pick green`, non-Claude excluded. Real release, snapshot and topic list. | The controls of `ORDER_PREFLIGHT` on a synthetic knowledge space (section 5.5). | The labels of the plan row hold. The control labels hold. | `p4_indicators`, `p4_indicators_in_order_file`, `order_file_sha256`, `lessons_that_can_be_written`, `shortfall`, `p3_key_reproduces_p3_file`, `topics_unique`, `order_file_ascii: yes`, `order_file_tracked: 0`, `topics_file_tracked: 0`, `log_copy_scan: not_applicable (no package)`. |
| Verification of Phase 1 | Claude (default). It reads the real topic list for the topic check. | The guard controls of section 5.6. | The label table of section 5.7. | The labels of section 5.7. |

### 5.3 The audit script controls

Each script exits 0 when its pass labels hold, 1 when a label shows a hit, and 2 on a usage or file error. Each bad control trips its own label and no other label. The generator writes the controls under `~/.cache/sci-g4-audit/controls/` only.

Language audit (`LANGUAGE_AUDIT`):

| Control | Input | Expected |
|---|---|---|
| CL1 | The good package set. | All three labels are 0. Exit 0. |
| CL2 | One sentence of 13 tokens. | `sentences_over_limit: 1`. The other labels are 0. Exit 1. |
| CL3 | One sentence of exactly 12 tokens (boundary). | All labels are 0. Exit 0. |
| CL4 | One imperative of 11 tokens at a procedure item. A second input holds 10 tokens. | 11 tokens: `imperatives_over_limit: 1`, exit 1. 10 tokens: 0, exit 0. |
| CL5 | One choice of 7 tokens. A second input holds 6 tokens. | 7 tokens: `choices_over_limit: 1`, exit 1. 6 tokens: 0, exit 0. |
| CL6 | The path loop: one probe package for each path of the classes of D3, each with one violation at that path. | The audit trips on every probe. The count of tripped probes equals `probe_paths`, which the generator prints. A script that ignores a field class leaves a probe untripped, so the counts differ. |
| CL7 | One value of two sentences with 7 tokens each. One sentence holds a number with a dot. | Both pass. This catches a splitter that joins sentences or that splits at a number. |

Duplicate audit (`DUPLICATE_AUDIT`):

| Control | Input | Expected |
|---|---|---|
| CD1 | Two clean packages that share no value. | All labels 0. Exit 0. |
| CD2 | One non-frame sentence of 4 or more tokens repeated at a different path. | `duplicate_sentence_runs_4plus` above 0. Exit 1. |
| CD3 | One paragraph sentence repeated at the same path in two packages. | It trips `duplicate_whole_values` or the sentence label. `fixed_frames_listed` stays 0. Exit 1. |
| CD4 | One picture caption repeated at the same path. | `duplicate_titles: 1`. `fixed_frames_listed: 0`. Exit 1. |
| CD5 | One lesson title repeated. | `duplicate_titles: 1`. Exit 1. |
| CD6 | One frame-eligible instruction repeated at the same path. | `fixed_frames_listed: 1`. The other labels are 0. Exit 0. |
| CD7 | A value of 3 tokens or fewer repeated, such as an option text. | All labels 0. Exit 0 (the boundary of D4). |
| CD8 | CD2 with the package order reversed. | The same labels. The audit compares each package with the earlier ones, so a hit stays a hit. |

Shape audit (`SHAPE_AUDIT`). The last column is the class of D8.

| Control | Input | Expected | Class |
|---|---|---|---|
| CH1 | The good package set, `--expected-last` equal to its size. | Pass. Exit 0. | no class |
| CH2 | An open answer at step 8. A second input at step 10. | `model_answers_ok: no`. Exit 1. | gap class |
| CH3 | A hint of one word. | `hint_words_out_of_range: 1`. Exit 1. | gap class |
| CH4 | A hint of nine words. Two more inputs hold 2 and 8 words. | 9 words: 1, exit 1. 2 and 8 words: 0, exit 0. | gap class |
| CH5 | Two pictures. A second input holds four. | `pictures_not_three: 1`. Exit 1. | gap class |
| CH6 | A repeated slot id. | `picture_slot_ids_not_unique: 1`. Exit 1. | covered class |
| CH7 | A picture on step 4. | `picture_on_step_4: 1`. Exit 1. | gap class |
| CH8 | A brief of four sentences. Two more inputs hold 1 and 3. | 4: 1, exit 1. 1 and 3: 0, exit 0. | gap class |
| CH9 | A `file` key in a picture. | `picture_file_keys: 1`. Exit 1. | covered class |
| CH10 | A populated column at step 6 in the drawing mode. A second input holds columns in the table mode. | Drawing: `drawing_mode_columns_populated: 1`, exit 1. Table: 0, exit 0. | gap class |
| CH11 | One renamed file. | `file_set_complete: no`. Exit 1. | gap class |
| CH12 | `meta.lesson_number` differs from `lesson.lesson_number`. | `file_lesson_numbers_equal: no`. Exit 1. | covered class |
| CH13 | A gap in the file set with `--expected-last` set to the highest number. | `file_set_complete: no`. Exit 1. | gap class |
| CH14 | A good set of three files. Then the last file removed, with `--expected-last 3`. Then the full set, with `--expected-last 2`. | Full set: pass. Removed file: `file_set_complete: no`, exit 1. Extra name: `file_set_complete: no`, exit 1. | gap class |
| CH15 | No `--expected-last`. A value of 0. A value that is not an integer. | Exit 2. The first prints `expected_last_missing: yes`. | no class |
| CH16 | The matrix check: for each bad control above, exactly one non-pass label differs from CH1. | One label for each control. | no class |

Log copy scan (`LOG_COPY_SCAN`). The controls use a scratch package folder and scratch logs under `controls/`.

| Control | Input | Expected |
|---|---|---|
| CS1 | The good package folder and a clean log. | `log_copy_hits: 0` and `log_copy_whole_hits: 0`. Exit 0. `log_copy_files_scanned` equals `find <roots> -type f \| wc -l`, and it is above 0. |
| CS2 | A log with a run of 6 tokens of a package sentence, with `--extra-root`. A second log holds 5 tokens. | 6 tokens: `log_copy_hits: 1`, exit 1. 5 tokens: 0, exit 0. |
| CS3 | The 6-token log without `--extra-root`. | `log_copy_hits: 0`. The controls folder lies outside the roots. |
| CS4 | A two-word title. A one-word title. A one-word caption. A two-word short field. | Each trips `log_copy_whole_hits`. Exit 1. |
| CS5 | A one-word choice, in quotes. The same word in a code span. Alone in a line. Alone in a table cell. | Each trips `log_copy_whole_hits` and `log_copy_oneword_field_hits`. Exit 1. |
| CS6 | The one-word choice inside a running sentence. The same word as the value of a `key: value` line. | `log_copy_oneword_field_hits: 0`. Exit 0. This stops a false positive on every log. |
| CS7 | A log that holds a step id only. | 0. Exit 0. |
| CS8 | The commit message dump as an extra root, with a 6-token run inside. | `log_copy_hits: 1`. Exit 1. The dump is scanned. |
| CS9 | A `.json` result file that holds a package sentence. | It trips. Every text file type of the roots is scanned. |
| CS10 | Two `--extra-root` arguments. | Both roots are scanned. |
| CS11 | The rewrite protocol: a CS5 input, then the line rewritten, then a second scan. | The second scan gives 0. The log holds `oneword_matches_rewritten` equal to the hits of the first scan. |
| CX1 | An empty package folder. A missing folder. No arguments. A file that is not JSON in the folder. | Exit 2. The first prints `packages_empty: yes`. No script reads a missing input as a pass (A4). |

### 5.4 The stub proof and the containment proof

1. Write the control files first.
2. Write one stub for each script under `stubs/`. The stub prints every pass label and exits 0.
3. Run every bad control against its stub. Each bad control must pass under the stub. The log holds `stub_proof_trips` as one line for each bad control. A bad control that fails under the stub cannot tell a stub from a real script.
4. Write the real scripts. Run every control again. Record the expected value, the real value and the exit code of each control.
5. Run each synthetic package through the real `PACKAGE_CHECK` with the synthetic snapshot, in a wrapper. Record `checker_exit` for each control and `controls_checker_clean: yes` (S9).
6. Count the sentinel `zebracontrol` in every output. Each count is 0 (S8).
7. Containment: take a file marker before `make_controls.py` runs. After it, `find ~/.cache/sci-g4-audit -newer <marker> -type f` lists no path outside `controls/`, `stubs/` and `proof/`. Hash the trees `~/.cache/math-p3-audit`, `~/.cache/sci-p4` and `~/.cache/sci-p5` before and after. The two hashes are equal. Other folders of `~/.cache` are not hashed, because the Math card writes there at the same time.

### 5.5 The snapshot and the order controls

`SNAPSHOT_P4`. Run the verify mode on the P4 snapshot. Parse `sha256: ok`, `ids: ok`, `label_check: ok` and `result: ok` as labels. Compare the sha256 of the P4 snapshot with the P3 snapshot. If the two values differ, the task stops and the log names the first differing key (plan row). Controls: a scratch copy of the snapshot with one id changed fails the verify mode with `ids: differs`. A scratch copy with one changed byte has a different sha256, so the comparison can fail. The role removes both copies (S6). The tracked-count probe `git ls-files -- '*.snapshot.json' | wc -l` prints 0. Its control on the track `metadata.json` prints 1.

`ORDER_PREFLIGHT`. The sort key is numeric: strand, standard code as two numbers, grade, indicator number. Controls on a synthetic knowledge space in `controls/`: the file lists indicator 10 before indicator 2, and strand 2 before strand 1. The output puts 2 before 10 and strand 1 first. A sort by the text of the id fails this control (F19 of the spec). Other controls: `sort -u` of the order file equals its line count. Every byte is ASCII (`LC_ALL=C grep -c -P '[^\x00-\x7F]'` prints 0; a scratch line with one non-ASCII byte prints 1). The line count equals `p4_indicators`. The same key on grade 3 gives the P3 order file line for line (`p3_key_reproduces_p3_file: yes`); a scratch copy with two lines swapped differs. The topic list with two equal topics gives `topics_unique: no`.

`INDICATOR_ORDER` on synthetic packages (Phase 1 verification, any route). Use three schema-valid control packages and a three-line order file. Expected results:

| Input | Expected |
|---|---|
| The good set. | `lesson: N indicator_order: ok` for each lesson and `indicator_order_result: pass`. Exit 0. |
| The order file with lines 1 and 2 swapped. | `mismatch` for lessons 1 and 2. Exit 1. |
| The order file with two lines. | `missing` for lesson 3. Exit 1. |
| The order file with one line repeated. | `repeated`. Exit 1. |
| One package file renamed. | The order mode still passes (the known gap F13). `SHAPE_AUDIT` prints `file_set_complete: no` and exits 1. |
| An empty folder. | Exit 2. |

### 5.6 The guards and their controls

All guards run from `guards.sh` (S12). The control repositories sit under `controls/guard/`. Each control runs the same function as the real run. The real runs use `HEAD`. Before a commit, they use `--cached` right after `git grep`, or the command exits 128.

| Guard | Pass | Control, bad input and expected result |
|---|---|---|
| `THAI_GREP` | Exit 1 and no output. Any other exit fails, so a pathspec error (128) never passes. | The same command on `dashboard/templates/primary_template.html` prints a count above 0. Handoff part, Claude route only: the count of files that the `grep -rcP` run lists equals the `find` count of the three folders, and it is above 0 after lesson 1. A missing folder exits 2 and fails. Control: a release file that holds Thai prints a count above 0. |
| `RELEASE_LEAK_CHECK`, clause 1 | Exit 1 and no output outside `measure/`. `git ls-files -- content/science content-internal` prints nothing. | The same patterns with `-c` on the archived P3 lesson 1 spec print a count above 0. The plan holds no control for this clause. |
| `RELEASE_LEAK_CHECK`, clause 2 | `track_files` above 0, then no match of the node id regex over the track folder and the runs folder. | The same regex with `-c` on the archived P3 lesson 1 spec prints a count above 0. `track_files: 0` gives `not applicable`. |
| Node id check, memory scope (S7) | No match of the node id regex in `measure/tech-debt.md`, `measure/lessons-learned.md` and `measure/tracks.md`. | The same regex on the archived spec prints a count above 0. |
| `NO_CODE_CHANGE_GUARD` | `science_files_changed` equals `science_files_expected`. A phase without an exception commit expects 0. | A scratch repository `ncc`. One commit changes a product-list file. The guard with an empty record prints that file and fails. A commit that changes a file outside the list prints nothing. The commit listed in a scratch record passes. |
| `SCHEMA_DIFF_GUARD` | The block check of each commit of the schema file (section 5.6, block rule). `schema_science_block_changed_not_in_record: 0`. | A scratch repository `schema` with a Science block and a Math block. Commit C2 changes one line inside the Science block. C3 changes it back. C4 changes one Math line. C5 changes one line outside both blocks. With an empty record the guard reports 2 changed commits and fails. C4 and C5 give 0. With C2 and C3 recorded it passes. A revision with a missing start marker, a missing end marker or an empty block fails with `schema_block_missing: yes`. |
| `EXCEPTION_GUARD` | The checks of the plan row. It adds check 1b: each recorded SHA exists and touches the product list. | A scratch repository `exc`: a product commit with an empty record fails checks 1 and 2. The listed commit passes. A second unlisted product commit fails check 1 with exactly 1 commit. A bogus recorded SHA fails check 1b. A record with three sections gives `openings_used: 3` and fails. A section without `e<n>_base_sha` fails. |
| `RECORD_COMMIT_SCOPE` (S5) | Section 7.6. | Section 7.6. |
| `PACKAGE_PATHS`, `PDF_PATHS` | Exists, bytes above 0, tracked count 0. | The tracked-count probe on the track `metadata.json` prints 1. |
| `PUBLICATION_HOLD` | The board line of Task R2hqbW5pYmI1YUxKRU52Sw still reads as open. `git ls-files` lists no path under `handoff`. The leak checks pass. | A scratch board without the task id fails the first check. |
| `PROJECT_LINT` | The current problem list has no problem outside the base list. A problem that the list lost is recorded as `lint_base_shrunk` with the commit that removed it. A new problem fails. | The scoped `eslint --max-warnings 0` of a file with a base warning exits non-zero. |
| `PROJECT_TSC` | Exit 0. | `npx tsc --noEmit --strict` on a one-line scratch file with a type error exits non-zero. |
| `PROJECT_TESTS` | The full suite in one run. Exit 0, or the failed file list equals the base list of the base task. A fresh run is required when `git diff --name-only <full_run_sha> HEAD -- dashboard` prints a file. | The same diff probe from `git log -n1 --format=%H -- dashboard` minus one commit prints a file. |

**Block rule of `SCHEMA_DIFF_GUARD`.** Cut the block with `awk '/^export const SCIENCE_STEP_IDS/{p=1} p{print} /^export type ScienceLesson /{p=0}'`. At both revisions the start marker and the end marker must each occur exactly once, and the block must hold lines above 0. Otherwise the guard fails with `schema_block_missing: yes`. This blocks a vacuous pass on two empty blocks (A4).

### 5.7 The label table of the verification tasks (S3)

An x marks a label that the verification task of that phase records. P1 is Phase 1, P2 is Phase 2, E is a Phase E opening, P3 is Phase 3.

| Label group | P1 | P2 | E | P3 |
|---|---|---|---|---|
| `full_run_sha`, `dashboard_files_changed_since_full_run`, `tests_exit` | in the log | in the log | in the log | in the log |
| Lint list result, `tsc_exit` | in the log | in the log | in the log | in the log |
| `THAI_GREP` with its control, and the handoff part on a Claude route | in the log | in the log | in the log | in the log |
| `RELEASE_LEAK_CHECK` with its controls, `track_files`, node id check of the memory scope | in the log | in the log | in the log | in the log |
| `NO_CODE_CHANGE_GUARD`, `SCHEMA_DIFF_GUARD`, `EXCEPTION_GUARD` with controls | in the log | in the log | in the log | in the log |
| `PUBLICATION_HOLD`, `no_push_of_real_data: yes` | in the log | in the log | in the log | in the log |
| `phase_base_sha_equals_base_head: yes` | in the log | in the log | in the log | in the log |
| `SCRIPT_PINS` (S11) | recorded here | in the log | in the log | in the log |
| Topic check of `ORDER_PREFLIGHT` (`topics_unique`) | in the log | in the log | in the log | in the log |
| `SHAPE_AUDIT` and `INDICATOR_ORDER` over the whole folder, with `--expected-last` | not in the log | in the log | in the log | in the log |
| The real-folder controls: moved line, renamed file, removed last file | not in the log | in the log | not in the log | in the log |
| `PACKAGE_CHECK` and `PRINT_COMPILE` labels and `pdf_sha256` of each lesson of the phase | not in the log | in the log | reprint log | in the log |
| Look check paths, `pdf_sha256` match (S1), `reviewer_run_id` check (S2) | not in the log | in the log | in the log | in the log |
| Full `LOG_COPY_SCAN` with the commit message dump | `not_applicable` | in the log | in the log | in the log |
| `memory_files_lines` (S7) | not in the log | not in the log | not in the log | in the log |
| Review result paths | not in the log | content review | Review A | content review and review pass |

The real-folder controls of `INDICATOR_ORDER` run on a scratch copy of the real package folder with the real order file. A moved line gives `mismatch` and a non-zero exit. A renamed file gives `file_set_complete: no` from `SHAPE_AUDIT`. A removed last file gives `file_set_complete: no` with `--expected-last` set to the last lesson number. The role removes the copy (S6). Phase 3 repeats these controls. The plan lists them for Phase 2 only. The removed-last-file control matters most at lesson 14.

## 6. The lesson gate (Phases 2 and 3)

### 6.1 The gate of one lesson

The order of the lesson task template stays. The gate adds the pass value and the falsifier of each step.

| Gate step | Command | Pass | Falsifier |
|---|---|---|---|
| 1 Topic | The topic list line of lesson N. | `topic_rows: 1`. | A topic list with two equal topics reads `topics_unique: no`. |
| 2 Language | `LANGUAGE_AUDIT` before the first compile. | Each label is 0. | Controls CL2 to CL6. |
| 2 Duplicates | `DUPLICATE_AUDIT` before the first compile. | `duplicate_whole_values: 0`, `duplicate_titles: 0`, no non-frame repeat. The log lists each fixed frame by step id, item number and count. | Controls CD2 to CD6. |
| 2 Shape | `SHAPE_AUDIT --expected-last N`. | Every label of the plan row holds. | Controls CH2 to CH16. |
| 3 Order | `INDICATOR_ORDER`, right after the package is written. | The anchored line `^lesson: N indicator_order: ok$` and `indicator_order_result: pass`. A missing package fails the task. | The moved-line control and the removed-last-file control. |
| 4 Package | `PACKAGE_CHECK`. | Exit 0, `fails: 0`, `result: pass`, `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0. `slots_independent` equals `slots`. A `python3 -I` walk that counts the objects with a `th` or an `en` key prints `slots_independent`. | A scratch copy of the package with one step removed exits 1. |
| 4 Release | `RELEASE_VERIFY`, `PACKAGE_PATHS`. | Exit 0. `package_tracked: 0`. | The tracked-count control. |
| 4 Slot list | `SLOT_LIST`, after `PACKAGE_CHECK` passes. | The line count equals `slots`. The Thai count of the file is 0. | A scratch package with one Thai code point from memory exits 1 and prints nothing. |
| 4 Style | The WARN lines of `PACKAGE_CHECK`. | `warns_noted` equals `warns`. Each note names a row id and a step. | A log that lists fewer notes than warns fails. |
| 5 Compile | `PRINT_COMPILE` (section 6.2). | Every label holds. | The swap control. |
| 5 Paths | `PDF_PATHS`. | `pdf_tracked: 0`. | The tracked-count control. |
| 5 Scan | `LOG_COPY_SCAN` on the log before the commit. | `log_copy_hits: 0`, `log_copy_whole_hits: 0`. | Controls CS2 to CS10. |
| The commit | One commit of the lesson log. | S6: the staged paths equal the log path. | The scratch repository control. |

The writer records `answers_read: yes`. That line is a record. It is not a gate. The gate is the content review: it records `answers_reviewed` equal to `answer_items` (S10).

The lesson log holds labels and no text. The labels are:

- `topic_rows`, and the labels of the language audit and the duplicate audit.
- The labels of the shape audit, with `file_set_complete` and `file_lesson_numbers_equal`.
- The anchored order line, and the labels of the package check.
- `slots_independent`, `release_verify_exit`, `package_tracked`, `slot_list_lines` and `warns_noted`.
- The labels of section 6.2, and `pdf_tracked`.
- `log_copy_hits`, `log_copy_whole_hits`, `scratch_copy_removed` and `staged_paths_outside_track`.
- The route and the `run_id` of the pick. The result block is the last block.

The log of lesson 1 adds `earlier_records_rescanned: yes` and the style choices by step number.

### 6.2 The `PRINT_COMPILE` labels

A scratch label script reads `pdfinfo`, `pdffonts` and `pdftotext`. It prints labels only and never prints PDF text. The job runs in one wrapper with `set -e`. The PDFs stay in the handoff folder.

| Label and value | Meaning |
|---|---|
| `pages: <n>` | An integer above 0. Recorded, not pinned. |
| `page_size_ok: yes` | Every page is 595.28 by 807.87 pt within 2 pt. |
| `chrome_type3: 0` and `pdfx_type3: 0` | The Chrome PDF and the PDF/X file hold no Type 3 font. |
| `pdfx_fonts_embedded: yes` | Every font of the PDF/X file is embedded. |
| `make_pdfx_check_exit: 0` | The check mode of `make-pdfx.ts` passes. |
| `title_ok: yes` | The `Title:` line of both PDFs holds `Science Advantage` and neither `Primary Advantage` nor `Reading Advantage`. |
| `titles_found: <n>` | Equal to the step count of the shape, as integers. |
| `titles_in_order: yes` | The step titles stand in order in the PDF text. |
| `key_heading_count: 0` | The student book holds no key. |
| `thai_chars: 0` and `pdf_node_ids: 0` | The PDF text holds no Thai and no node id. |
| `printable_slots: <n>` | The `slots` label less `answer_reference_slots`, as integers. |
| `th_markers_equal_printable_slots: yes` | The count of `[TH:` in the PDF text equals `printable_slots`. |
| `picture_boxes: <n>` | Equal to the picture count of the package. |
| `picture_labels_match_slots: yes` | Each printed label `Picture <slot_id>` equals the slot id of exactly one picture. |
| `picture_captions_match: yes` | The English caption of each picture stands on the printed page of its step. |
| `repeat_text_equal: yes` and `repeat_pages_equal: yes` | The second render gives the same text and the same page count. |
| `pdf_paths_in_repo: 0` | No PDF path stands inside the repository. |
| `port_3127_closed: yes` | If the Math card holds the port, wait for its job and run the check once more. Record `port_3127_retry: yes`. |
| `pdf_sha256: <hex>` and the byte size | Recorded. |

The swap control runs once at the end of lesson 1 and once at each phase verification. The label script runs on the PDF of one lesson with the synthetic good package. The synthetic captions cannot appear in a real lesson. Expected: `picture_captions_match: no`, `picture_labels_match_slots: no` or `th_markers_equal_printable_slots: no`, and a non-zero exit. A second control runs the script on a Math Advantage lesson PDF of the Math P3 card when its handoff folder holds one. Expected: `title_ok: no`. If no such PDF exists, the log records `title_control: not_run (no Math PDF)`.

### 6.3 The look check file

The content review role of the phase owns the verdict. The writer of a lesson never gives it. The input is `pdftoppm -r 110 -png <pdf-N> ~/.cache/sci-g4-look/lesson-NN/page`. The role applies the blocking rules and the note rules of `measure/archive/science_p3_look_20261205/look-check-rules.md`. The file is `measure/runs/science_p4_book1_20261213/look-check-lesson-N.md`.

The file holds these labels as anchored lines: `pdf_sha256`, `pages`, `pages_listed`, `blocking_found`, `blocking_open`, `changed_pages`, `rule_9: not applicable`, `rule_10: not applicable` and `reviewer_run_id`. The table holds one row for each page. Each blocking row holds `cause: content`, `cause: product` or `cause: unknown`.

| The check | Pass | Falsifier (scratch look file) |
|---|---|---|
| Page rows | The table has one row for each page. `pages_listed` equals `pages`, and both are above 0. The row count is read from the table, not from the label. | A file whose label says 11 and whose table has 10 rows fails. |
| Rules 9 and 10 | The anchored lines read `not applicable`. | A line that reads `rule_9: pass` fails. |
| Cause label | Each blocking row has a cause. No `unknown` stays open at a verification. A trial render in the scratch trial folder settles an `unknown`. | A blocking row without a cause fails. |
| Fresh verdict (S1) | `pdf_sha256` equals the sha256 of the current PDF/X file. | A file with an older sha256 fails. |
| Independent verdict (S2) | `reviewer_run_id` is not a `run_id` of the lesson log or of a fix log of that lesson. | A file with the writer run id fails. |
| Open findings | `blocking_open: 0`, or every open row has `cause: product` and goes to Phase E. | A file with an open `cause: content` row fails. |

The run id check is a proxy. Two sessions can run on one model. The pick record of the orchestrator names the model family and settles a doubt.

### 6.4 The content review and the fix round

The content review role reads the real packages of its lessons, the rows of their indicators and every page of every PDF. It writes one look check file for each lesson, `review-content-p2.json` or `review-content-p3.json`, and a log.

| Result label | Meaning |
|---|---|
| `lessons_reviewed` | Equal to the lessons due in the phase. |
| `answers_reviewed` | Equal to `answer_items` for each lesson (S10). |
| `blocking_found`, `blocking_open` | Integers. A blocking finding of the set in `spec.md` section (f) counts. |
| One entry for each finding | Lesson number, step name, item number, class, rule and cause. No text and no id. |
| `changed_pages` | In a re-review: the number of pages whose per-page `pdftotext` sha256 differs from the previous PDF. |

The blocking set also covers a statement outside the row of the indicator. It covers a model answer that states a count without a named set (F23 of the spec). The review role reads each frame that the duplicate audit listed. A frame that holds a lesson-specific word is a finding.

The fix round runs only for a blocking finding of content cause. The fix task reruns `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `PACKAGE_CHECK`, `SLOT_LIST` and `INDICATOR_ORDER` for each changed lesson. It runs `SHAPE_AUDIT` again over the whole folder. It runs `PRINT_COMPILE` for each changed lesson, and it keeps the previous PDF under `pdf/prev/`. It gives no verdict. The review role then reads every page of each changed lesson again, and S1 and S2 apply to the new look check file. With no blocking finding, the fix log holds `blocking_found: 0` and the commit holds the log only. Its control: a `git diff --name-only` of the task commit lists no package, no PDF and no slot list, because those files live outside the repository.

### 6.5 The lesson 1 hard stop

Lesson 1 sets the pattern for 13 more lessons. The orchestrator does not start lesson 2 before these items hold:

- The lesson gate of section 6.1 holds for lesson 1.
- `earlier_records_rescanned: yes`, with the labels of the full `LOG_COPY_SCAN` over all earlier records and the commit message dump.
- The swap control of section 6.2 ran once.
- The real-folder controls ran with `--expected-last 1`. This catches a rule that only holds from lesson 2.
- The log records the style choices by step number.

The content review of lessons 1 to 7 is the first independent look. A product-cause defect in the print then appears after seven lessons exist, and E1 reprints seven lessons. The strategy offers an option: the orchestrator may ask the content review role for an early look at lesson 1 only. The default is not to do it. The plan has no task for it, and P3 proved the renderer.

### 6.6 The stop rule record and the dated checks

`STOP_RULE_RECORD` holds the anchored labels of the plan row. The orchestrator recomputes the counts from the logs and compares them. `lessons_written` is the count of lesson logs whose result block reads `status: complete`. `lessons_checked` is the count whose package check read `result: pass` with `fails: 0`. `lessons_content_reviewed` is the count of lessons that hold a look check file with `blocking_open: 0` and a line in the content review result.

Controls on synthetic label files in `controls/dated/`:

| Input | Expected |
|---|---|
| `lessons_content_reviewed: 6` | `stop_rule_met: no` and `shortfall: 1`. |
| `lessons_content_reviewed: 7` | `stop_rule_met: yes` and `shortfall: 0`. A mutant with `>` instead of `>=` gives `stop_rule_met: no`, so the control trips. |
| `lessons_content_reviewed: 9` | `shortfall: 0`. It is never below 0. |
| `shortfall: 2` with `pm_notified: no` | The file fails. |
| `phase_e_open: yes` without `paused_phase` | The file fails. |
| A file for 2027-01-22 with `freeze_risk: open` and no `risk_item` line | The file fails. With `freeze_risk: none` and one `risk_item` line, it also fails. |
| The `risk_item` lines of the file against the section "The freeze risk record" of `plan.md` | The two counts are equal. |
| `stop-rule.md` absent | `dated-check-2027-01-15.md` still computes its counts, because it reads the logs and not the record. A mutant that reads the record fails. |
| `date` | The anchored label equals the due date, or the file holds `early: yes` with the closeout date. |

## 7. Phase E: the controlled product exception (conditional)

### 7.1 When it opens and when it closes

An opening runs only for a blocking look finding with `cause: product`. It also runs for a wrong-output finding of the review pass with a product cause. A content cause never opens it. E1 closes when its verification task has committed. E2 opens only for a new product defect after E1 closed. It also opens for a product defect that E1 carried and did not fix. A third need stops the card.

When the phase does not run, the claim `not run` needs this evidence:

- The record file does not exist.
- `git diff --name-only <track_base_sha> HEAD -- <product list>` prints nothing.
- `grep -c 'cause: product'` over the look check files reads 0.

A scratch look file with one product row makes the claim fail.

### 7.2 The commands

- `RED_TEST_COMMAND` for opening n: `cd dashboard && CI=true npx vitest run __tests__/science-exception-fix-e<n>.test.ts --maxWorkers=1`. At the opening base it exits 1.
- `GREEN_TEST_COMMAND` for opening n: the same command. At the Green head it exits 0 with 0 skipped.
- The inner loop of a role: `npx vitest run --changed <role_base_sha> __tests__/science-exception-fix-e<n>.test.ts` in `dashboard/`. The test reads files with `fs`, so the file name stays in the command. A gate never uses `--changed`.
- The Green gate also runs `PROJECT_TSC`, the scoped lint of the changed `.ts` files with `--max-warnings 0`, and a fresh full `PROJECT_TESTS` in one run.

### 7.3 The Red rows

The Red role writes the single file `dashboard/__tests__/science-exception-fix-e<n>.test.ts`. The file imports the frozen fixture module and changes the values in memory. It uses `sci.test.` ids and ASCII text. It needs no Chrome, no PDF and no release.

| Row | Assert |
|---|---|
| X1 | The defect of the finding, on a synthetic package. The test name is `E<n> <finding id>: <the defect in words>`. The first failure of the Red run is an assertion that names the defect. It is not a missing module, a missing export, a type error or a timeout. The Red log records `red_reason: assertion` and `red_reason_import_errors: 0`. |
| X2 | The same assertion on a second synthetic input of a different shape: another grade, another lesson number, the table mode and the drawing mode, and three pictures. This kills a fix that fits one input only. |
| X3 | The neighbour contracts. The Red log names each contract that the fix could break, with the existing row that guards it, such as RN10 and RN16 of `science-render.test.ts` or LV1, LV6, LV8 and LV10 of `science-look-v2.test.ts`. If no existing row guards a contract, the Red file adds a row. |

### 7.4 The mutants

Each mutant is a change to a scratch reference fix, outside the repository. The Red log holds one line for each mutant: the id, the row that failed and the result `killed`.

| Id | Mutant | Caught by |
|---|---|---|
| ME1 | The fix is removed. | X1 |
| ME2 | The fix holds for one lesson number, one grade or one mode only. | X2 |
| ME3 | The fix drops the slot id or the caption of the picture box. | An existing neighbour row (RN10) |
| ME4 | The fix lowers the body type under the floor. | LV1 |
| ME5 | The fix brings the answer key back into the student document. | LV8 and LV9 |
| ME6 | The fix edits a file outside the product list. | `RECORD_COMMIT_SCOPE` (S5) |
| ME7 | The fix edits the Science block of the schema. | `SCHEMA_DIFF_GUARD`, and Review A when the commit is recorded |
| ME8 | The Red file changes after the Red commit. | The byte rule of section 7.5 |
| ME9 | The Red file holds an id outside the `sci.test.` grammar. | `EXCEPTION_TEST_ID_SCAN` (S4) |
| ME10 | The Green commit edits the Red file. | S5 and the byte rule |

### 7.5 The proof protocol

1. The Red commit holds the Red test file only. The opening base `e<n>_base_sha` is an ancestor of the Red commit. Only the commit of the opening base task stands between them.
2. At the opening base, `RED_TEST_COMMAND` exits 1 and X1 fails for the reason of X1.
3. The reference proof: a scratch fix passes every row.
4. The mutant proof: each mutant runs against the scratch fix and the matching row fails.
5. The byte rule: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/science-exception-fix-e<n>.test.ts` prints nothing from the Red commit to the end of the opening. At E2 the same rule holds for the E1 file from its Green commit to HEAD.
6. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped, and the Green gate commands pass.
7. S4 finds no id outside the grammar in the Red file.

The aggregate suite is red between the Red commit and the Green commit. The Red base records the failed file list: it holds the new file only. Any other failure at the Red base is a fault of the base, and the Red log names it. The full suite is not a gate at the Red base. No line calls the red state a pass (A5).

### 7.6 The commit order and the guard state

The order inside a task follows the plan. The guard runs after the record commit. The guard state of each task:

| Task | The record holds | Check after the task |
|---|---|---|
| Record the opening base | The section heading, `e<n>_base_sha` and `finding`. | No commit since the base touches the product list. `openings_used` is n. |
| Red round | The Red line. | `EXCEPTION_GUARD` passes. S5: the Red commit holds the Red file only. The record commit holds `measure/` paths only. |
| Green round | The Red line and the Green line. | `EXCEPTION_GUARD` and `SCHEMA_DIFF_GUARD` pass. S5: the Green commit holds product-list files from the Red log, and not the Red file. |
| Reprint, look checks, Review A | The same two lines. | No later commit touches the product list. |
| The reconcile task | `e<n>_closed: yes`. | `record_lines_added_in_reconcile: 0`. The SHA list of the record equals `git log --format=%H e<n>_base_sha..HEAD -- <product list>`. |

The scratch repository `exc` also holds the S5 controls. A Red commit with two files fails. A Green commit that touches a file outside the list fails. A Green commit that edits the Red file fails. A record commit that touches a product file fails. A Green commit that holds only a listed file passes.

`EXCEPTION_GUARD` check 2 equals the sorted file union of the recorded commits. If a recorded commit reverts the change of an earlier recorded commit, the net diff is smaller than the union. Then the guard reports `exception_files_subset_of_record: yes` and `exception_files_equal_record: no`. Review A decides. `spec.md` line 270 asks for a subset ("lists only"), and the plan asks for equality.

### 7.7 The reprint, the look check, Review A, the reconcile and the verification

- The full reprint covers every lesson already printed. The log holds `lessons_reprinted` equal to the count of lesson logs, and the sha256 of each new PDF. The route is Claude.
- The fresh look checks follow section 6.3. `lessons_rechecked` equals `lessons_reprinted`. An open `cause: product` row becomes `carried_finding: <id>`. S1 and S2 apply to each file.
- Review A reads the record and checks each commit of the section against the Red test. It checks the facts of the plan: the record covers every product commit, the guard passes, and the full suite passed on the exception head. It also checks that the Primary and Math print tests pass.
- Review A adds a short security list. The fix uses `checkOutputPath` where it writes a file. The fix writes nothing into the repository. It adds no dependency and opens no network port.
- Review A makes no commit and writes no record line.
- The verification task follows section 5.7. It also records each `carried_finding`.

Evidence of each task of an opening, as labels and counts only:

| Task | Labels |
|---|---|
| The base task | `e<n>_base_sha`, `finding`, `openings_used`, the paused phase, the lesson count read from the lesson logs, `tsc_exit`. |
| The Red round | `red_exit: 1`, `red_reason: assertion`, `red_reason_import_errors: 0`, one line for each mutant, the product files that the fix may change, the guard labels, the S4 and S5 results. |
| The Green round | `green_exit: 0`, `skipped: 0`, the Red file byte rule result, `tsc_exit`, the scoped lint exit, the labels of the fresh full run, the guard labels, the S5 result. |
| The reprint | `lessons_reprinted`, the sha256 of each new PDF, the labels of section 6.2 for each lesson, the guard labels, the scan labels. |
| The look checks | `lessons_rechecked`, `look_findings_open`, each `carried_finding`, the S1 and S2 results. |
| Review A | The result path, the four facts of the plan as labels, the security list of this section. |
| The reconcile task | `record_lines_added_in_reconcile: 0`, `commits_touching_product_not_in_record: 0`, `exception_files_equal_record`, `e<n>_closed: yes`. |

### 7.8 Artifact tests and live behavior tests

The exception test is an artifact test. It renders a synthetic lesson with the real renderer and reads the CSS and the partials. It proves a contract. It never opens a browser or a PDF. The live proof is the full reprint and the fresh look check on a Claude route. A green exception test proves no live output. Each opening records both kinds of evidence.

## 8. Phase 2 and Phase 3 gates in one place

Targeted check (the Red analogue): the first `PACKAGE_CHECK` of a lesson before its content is complete. It is not a gate. The log records the first exit code and each fix.

| Phase of the card | Green gate | Closeout gate |
|---|---|---|
| 2 | The lesson gate of section 6.1 for lessons 1 to 7. The lesson 1 hard stop. | Content review with `blocking_open: 0` after the fix round (section 6.4). The stop rule record. The verification task (section 5.7). |
| 3 | The lesson gate for lessons 8 to 14. | The content review with `blocking_open: 0`. The memory task with S7. The review pass (section 14). The verification task. The final acceptance. The closeout. |

The closeout of the card records these items in its log:

- `EXCEPTION_GUARD` with its control, `commits_touching_product_not_in_record: 0` and `exception_files_equal_record: yes`.
- The closing scan with `closing_scan: pass`.
- The dated check file with `early: yes`, when its date is still ahead.
- The sha256 of the final PDF and of the final package of each lesson.
- The counts of look checks and of open findings.

The closeout holds no lesson text and no node id. The archive line keeps the owner `deferred:public Task R2hqbW5pYmI1YUxKRU52Sw`.

## 9. The guards, in one table

The table repeats no pass value. It maps each plan gate to its control section.

| Gate | Control section |
|---|---|
| `THAI_GREP`, `RELEASE_LEAK_CHECK`, node id check, `NO_CODE_CHANGE_GUARD`, `SCHEMA_DIFF_GUARD`, `EXCEPTION_GUARD`, `PACKAGE_PATHS`, `PDF_PATHS`, `PUBLICATION_HOLD`, `PROJECT_*` | 5.6 |
| `RECORD_COMMIT_SCOPE`, `EXCEPTION_TEST_ID_SCAN` | 3, 7.6 |
| `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, `SHAPE_AUDIT`, `LOG_COPY_SCAN` | 5.3 |
| `SNAPSHOT_P4`, `ORDER_PREFLIGHT`, `INDICATOR_ORDER` | 5.5 |
| `PACKAGE_CHECK`, `SLOT_LIST`, `PRINT_COMPILE` | 6.1, 6.2 |
| `LOOK_CHECK`, `FRESH_VERDICT`, `INDEPENDENT_VERDICT` | 6.3 |
| `STOP_RULE_RECORD`, `DATED_CHECK` | 6.6 |

## 10. Traceability: requirement, check, task

The task names follow the plan. B is a base task. L1 to L14 are the lesson tasks. CR is a content review and FR is a content fix round. VER is a verification task. RP is the review pass. FA is the final acceptance and CO is the closeout.

| Requirement | Check | Task |
|---|---|---|
| (a) The package shape | `PACKAGE_CHECK`, `SHAPE_AUDIT`, `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT` | L1 to L14 |
| (b) The Nth indicator and the snapshot tags | `INDICATOR_ORDER`, `PACKAGE_CHECK` (`unknown_ids: 0`), `ORDER_PREFLIGHT`, `SNAPSHOT_P4` | Pre-flight, snapshot, L1 to L14 |
| (c) The row, the level and the named set | `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, the content review set, S10 | L1 to L14, CR |
| (d) The v2 look, no key, one marker for each slot | `PRINT_COMPILE`, `NO_CODE_CHANGE_GUARD`, `SCHEMA_DIFF_GUARD`, `EXCEPTION_GUARD` | L1 to L14, VER |
| (e) Package check, PDF, look over every page | `PACKAGE_CHECK`, `PRINT_COMPILE`, `PDF_PATHS`, `LOOK_CHECK`, S1, S2 | L1 to L14, CR |
| (f) The two content reviews | The content review result and look check files | CR, FR |
| (g) No Thai text written | `THAI_GREP`, `SLOT_LIST`, `thai_chars: 0` | Every task |
| (h) Nothing published | `RELEASE_LEAK_CHECK`, `LOG_COPY_SCAN`, `PUBLICATION_HOLD`, S6 | All, CO |
| Lesson: package file in the handoff folder | `PACKAGE_PATHS` | L1 to L14 |
| Lesson: 12 steps, grade 4 | `PACKAGE_CHECK`, `SHAPE_AUDIT` | L1 to L14 |
| Lesson: labels `steps`, `unknown_ids`, `thai_chars`, `slots` | `PACKAGE_CHECK` | L1 to L14 |
| Lesson: every `th` holds a marker | `PACKAGE_CHECK`, `PRINT_COMPILE` | L1 to L14 |
| Lesson: answer references, models at steps 8 and 10 | `SHAPE_AUDIT`, S10 | L1 to L14, CR |
| Lesson: tags in the snapshot | `PACKAGE_CHECK`, `INDICATOR_ORDER` | L1 to L14 |
| Lesson: pictures, hints, drawing mode | `SHAPE_AUDIT` | L1 to L14 |
| Lesson: order and the file set | `INDICATOR_ORDER`, `SHAPE_AUDIT --expected-last` | L1 to L14, VER |
| Lesson: language and duplicates | `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT` | L1 to L14, FR |
| Lesson: PDF and `make-pdfx.ts --check` | `PRINT_COMPILE` | L1 to L14 |
| Lesson: markers equal printable slots, picture boxes | `PRINT_COMPILE` labels | L1 to L14 |
| Lesson: look file lists every page | `LOOK_CHECK` | CR, FR |
| Lesson: rules 9 and 10 | `LOOK_CHECK` anchored lines | CR |
| Lesson: topic list line | `topic_rows: 1` | L1 to L14 |
| Lesson: slot list | `SLOT_LIST` | L1 to L14 |
| Lesson: no open blocking finding | Content review result | CR, FR |
| Card: order list and topic list | `ORDER_PREFLIGHT` | Pre-flight task |
| Card: P4 snapshot | `SNAPSHOT_P4` | Snapshot task |
| Card: product diff and record | `EXCEPTION_GUARD`, `SCHEMA_DIFF_GUARD`, S5 | Every VER, FA, CO |
| Card: full suite, tsc, lint | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT` | Every VER, B |
| Card: Thai grep | `THAI_GREP` | Every VER |
| Card: leak check | `RELEASE_LEAK_CHECK` | Every VER, CO |
| Card: audit scripts with controls | Section 5.3, S8, S9, S11 | Audit scripts |
| Card: stop rule record | `STOP_RULE_RECORD` | Phase 2 stop rule record |
| Card: dated checks | `DATED_CHECK` | The two dated check tasks, CO |
| Card: no wrong-output finding in the pass | The review pass result | RP, FR |
| Card: Phase E ran or not run | Sections 7.1 and 7.7 | E base to E verification |
| Card: a fix after the pass runs on Claude with a fresh verdict | S1, S2, route record | The review pass fix round |
| Card: the closing scan | `LOG_COPY_SCAN`, node id check | FA, CO |
| Card: memory files | S7 | Project memory |
| Card: no push of real data, publication open | `PUBLICATION_HOLD` | CO |
| Card: archive owner | Board line check | CO |
| Non-functional: determinism | `repeat_text_equal`, `repeat_pages_equal` | L1 to L14 |
| Non-functional: no dependency | `git diff --name-only` of the two package files | Every VER |
| Non-functional: read-only on other repositories | `git status` of the release repository shows no change | Pre-flight, snapshot |

## 11. The order of work

1. The strategy commit lands. The orchestrator captures the Phase 1 `phase_base_sha` (section 15).
2. Phase 1: the base task, the audit scripts task, the snapshot task, the pre-flight task, then the verification task. The base commit lands before any file outside `measure/` changes and before any folder under `~/Desktop/handoff/` changes. The audit scripts come before any task that scans. The snapshot comes before the pre-flight.
3. Phase 2: the base capture, the base task, then lesson 1. The lesson 1 hard stop follows. Then lessons 2 to 7, the content review, the fix round, the stop rule record and the verification.
4. Phase E opens at the first product-cause finding of any phase. The phase that found it pauses after its current task. It resumes after the verification of the opening.
5. The dated checks run on 2027-01-15 and by 2027-01-22, in any phase.
6. Phase 3: capture the base and run the base task. Write lessons 8 to 14. Run the content review and its fix round. Then run the memory task, the review pass and its fix round, the verification, the final acceptance and the closeout.
7. The archive task waits for the publication task.

## 12. Risks, and the holes of the two spec reviews

### 12.1 Holes from the two spec reviews

| Review finding | The check that covers it | How a mutant of the check is caught |
|---|---|---|
| Round 2, F3 (blocker): the guard needs SHAs that a later task records | The commit order of section 7.6. The record line is written and committed before the guard runs. `EXCEPTION_GUARD` checks 1, 1b and 2 | A guard that ignores the record passes the empty-record control, which must fail. A record line with a wrong SHA fails check 1. A record line for a SHA that touches no product file fails check 1b |
| Round 2, F12 (blocker): no rule for a second opening | Two openings, with their own bases, test files and sections. Check 4 counts them. The byte rule keeps the E1 file | A record with three sections fails with `openings_used: 3`. A section without its base fails. An E2 task that edits the E1 file fails the byte rule |
| Round 2, F6: the shape audit derives the end from the files present | `SHAPE_AUDIT --expected-last` (CH13 to CH15) | A script that derives the end from the files passes the removed-last-file control. That control must fail, so the mutant is caught. A default for the missing argument is caught by CH15 |
| Round 2, F8: one-word fields escape the scan | `LOG_COPY_SCAN` one-word rules (CS4 to CS6, CS11) | A scan that skips one-word values fails CS4 and CS5. A scan that matches a word anywhere fails CS6 |
| Round 2, F11: no schema history check | `SCHEMA_DIFF_GUARD` by commit, with the block rule | A net-diff guard reports 0 on the edit and reversal control, which expects 2. A guard that cuts the whole file reports 1 on the Math-line commit, which expects 0. Missing markers fail with `schema_block_missing: yes` |
| Round 2, F13: no January check while the work pauses | `DATED_CHECK` with the recompute rule (section 6.6) | A mutant that reads `stop-rule.md` fails the absent-record control. A mutant with `>` fails the 7-lesson control |
| Round 2, F14: verification tasks omit checks | The label table of section 5.7 (S3) | A log without a required label fails S3 |
| Round 2, F15: a content fix needs Claude and a fresh verdict | S1, S2 and the route table of section 13 | A look file with an old `pdf_sha256` fails S1. A file with the writer run id fails S2 |
| Round 2, F16 (nit): the task estimate | The probe of section 1.2 | A plan with one more task line differs from `estimated_tasks` |
| Round 1, F1: the scan before the scanner exists | `log_copy_scan: not_applicable (no package)` in Phase 1. The scan has no input before lesson 1. CX1 | A scan that passes on an empty folder fails CX1. A Phase 1 log that reads `log_copy_scan: pass` fails the anchored check |
| Round 1, F2: a look-only defect has no route | The cause label (section 6.3) and the fix round rule | A blocking row without a cause fails the look file check |
| Round 1, F3: frozen files against a needed fix | Phase E with S5 and the guards | ME6 and ME7 |
| Round 1, F4: the checker accepts the P4 defects | `SHAPE_AUDIT` and S9 | A script that does not trip a gap control fails the Phase 1 task |
| Round 1, F5: step 4 pictures and drawing columns | CH7, CH10, and the picture labels of `PRINT_COMPILE` | The swap control trips the caption label |
| Round 1, F6: no file name comparison | `SHAPE_AUDIT` file set (CH11, CH14) | CH11 fails when the comparison is missing |
| Round 1, F7: an old full run | `dashboard_files_changed_since_full_run` | The probe from an older commit prints a file |
| Round 1, F8: short titles and fields | CS4 to CS6 | As Round 2, F8 |
| Round 1, F9 and F10: sources and facts | Section 1.2 | Not a gate |

### 12.2 Risks of this strategy

| Risk of the strategy | Handling |
|---|---|
| The first independent look comes after lesson 7. | Section 6.5 states the cost and the option. |
| A short English value of 2 or more words matches ordinary prose in the scanned files, including `spec.md`, `plan.md` and this file. The first full rescan at lesson 1 can then report a false hit. | The role reads each match in place, as the plan says. If the hits sit in the three prose files, the role rewrites the line with the same meaning and records `prose_hits_rewritten: <n>`. The orchestrator can instead order a rule that matches a short field only when it stands alone. |
| The two memory files sit at the 50-line limit, and the Math card edits them. | S7 and the fresh read. The memory task merges rows before it adds rows. |
| The Math card changes `dashboard/`. The lint list or the full suite can move. | A problem outside the base list fails. A removed problem is recorded. A fresh full run follows each change under `dashboard/`. |
| The P4 snapshot can differ in bytes from the P3 snapshot. | The plan stops the task. The default does not weaken the gate. |
| The first real run of `PRINT_COMPILE` can fail on the shared host. | The wrapper waits for memory. The role retries the port check once. |
| The memory of other tracks adds a node id to a memory file. | The node id check covers the memory scope. |
| A role writes a script that prints lesson text. | S8 and the sentinel counts. |

## 13. Routes of the tasks

The route of every role is the exact route that `ra-quota pick <role>` prints. A pick with no route means that the step waits. No task uses a fallback route.

| Task | Pick | Route rule | Real data it touches |
|---|---|---|---|
| Base tasks, stop rule record, project memory, record reconcile | `pick green` | Any route | No real data. |
| The audit scripts task | `pick green` | Any route | No real data. It never opens the handoff folder. |
| Snapshot, pre-flight, lessons, fix rounds, reprints, dated checks, closeout | `pick green`, non-Claude excluded | Claude route only | The release, the snapshot, the packages, the slot lists and the PDFs. |
| Content reviews, fresh look checks | `pick review-b`, non-Claude excluded | Claude route only | The packages, the PDFs and the page images. |
| Verification tasks | `pick green`, non-Claude excluded by default | Claude route only | The topic list and the real folder. The plan gives these tasks no route line. |
| Exception Red round | `pick red` | Any route | No real data. |
| Exception Green round | `pick green`, a family other than the Red role | Any route | No real data. |
| Exception Review A, review pass Review A | `pick review-a` | Any route | No real data. It reads logs and diffs. |
| Review pass Review C | `pick review-c`, a family other than Review A | Any route | No real data. It reads scripts and logs. |
| Final acceptance | `pick final-acceptance`, non-Claude excluded | Claude route only | Real packages and PDFs. |

## 14. The review pass of the card

One pass and no second round. Only a wrong-output finding blocks. Every other finding goes to `measure/tech-debt.md`.

| Review role | Scope |
|---|---|
| Review A | The record and the evidence of every task. The guards with their controls. The label tables of section 5.7. The look check files against S1 and S2. The exception record and diff when Phase E ran. The route record of each Claude-only task. |
| Review C | The audit scripts against the run lines of the plan rows. The sentinel proof. The log copy contract: the two hit labels, the one-word rules and the commit message dump. The print label contract of `PRINT_COMPILE`. The CLI labels of the order mode and the checker. |

## 15. The `phase_base_sha` capture points

- Phase 1: the orchestrator runs `git rev-parse HEAD` right after the last strategy commit of this role lands, and after any rebase that the push needs. No other commit may stand between. The value is the Phase 1 `phase_base_sha`. It must not be `e83bf1ce`, which predates this file.
- The capture comes before the base task, before any file outside `measure/` changes, and before any folder under `~/Desktop/handoff/` changes.
- The orchestrator writes the value into the heading as `[phase_base_sha: <sha>]`. The heading edit changes `plan.md` only. S3 checks that the value equals `base_head` of the base task log.
- Phase 2 captures right after the Phase 1 closeout commit. Phase 3 captures right after the Phase 2 closeout commit.
- E1 and E2 capture the head when the opening starts, with no commit between. The values are `e1_base_sha` and `e2_base_sha`.
- The role base of a round is the head after the previous round commit.

## 16. Anti-pattern coverage

| Id | Class | The defense | Phases | Falsifier |
|---|---|---|---|---|
| A3 | Digit-only as a labeled count | Every count is read from an anchored labeled line. A date or a year never counts. | Every phase | A scratch log that holds the number only in a date fails the parse. |
| A4 | Vacuous pass on nothing done | Scripts exit 2 on an empty or missing folder. `log_copy_files_scanned` equals the `find` count. `track_files`, `pages`, the block lines and the file counts are above 0. A scan with no package reads `not applicable`. | Every phase | CX1, CS1, the missing marker control. |
| A5 | False-claim text against test reality | Each log names a command with its exit code. The base lint list comes from one run. The red state of Phase E is never a pass. The status lines of the plan change in the reconcile task only. A `not run` claim needs the evidence of section 7.1. | Every phase | The `not run` control with one product row. |
| A6 | Registry-note overstatement | A task becomes `[x]` with a commit SHA or an `Evidence:` line. `stop_rule_met` comes from arithmetic on the logs. The closeout names the open findings and the shortfall. | Phases 2 and 3 | The 6-lesson and 7-lesson controls. |
| A7 | Over-broad filter swallowing real hits | The Thai filter is a code point range. The leak check excludes by path. The id scan tests each match, not each line. The scan keeps no allow list. Frames count by path, not by text. | Every phase | CD3, S4, CS6. |
| A2 | Consent-blind publish gate | No publish gate runs. The substitute is the leak checks and `PUBLICATION_HOLD`. | Every phase | The scratch board without the task id. |
| A9 | Pre-existing test references archived track paths | The look rules and the controls read closed cards from `measure/archive/`. A missing control file reads `control_missing: yes` and fails. It never passes in silence. | Every phase | A control path that does not exist fails. |
| A10 | Generated-facts drift after a structural change | Not applicable. The project has no `measure/generate.sh` and no `measure/generated/` folder. | No phase | The probe of section 1.2. |
| A1, A8 | Retired entries | No action. The numbers stay reserved. | No phase | No falsifier. |
| A11 | Reserved entry | The catalog names A11 as the first project number, and the file holds no A11 entry. No defense exists for a class that is not defined. | No phase | No falsifier. |

## 17. Open questions, with defaults

1. **The push.** `spec.md` line 106 and `plan.md` line 14 say that no role pushes. The probe of section 1.2 shows that `origin/master` already holds the track commits. The orchestrator told this role to push the strategy commit. Default: this role pushes only `measure/` records that hold labels and counts, and the leak checks pass before the push. The orchestrator can confirm that the rule means "no push of real data".
2. **The audit script decisions D1 to D8.** Default: section 5.1. The PM can change the limits.
3. **The `whole value` threshold of 4 tokens (D4).** Default: the Math P3 rule.
4. **The frame-eligible paths (D5).** Default: step 1 `prediction_prompt`, step 4 `prompt` and the three frames of step 8. Lesson 1 can propose more paths in its log. An addition needs the content review and a control run.
5. **The early look at lesson 1 (section 6.5).** Default: not done.
6. **`guards.sh` (S12).** Default: the Phase 1 verification task writes it. The alternative is one hand-typed command for each guard run.
7. **The lint rule.** Default: no new problem against the base list. The plan says the list equals the base list.
8. **The `HEAVY_PREFLIGHT_WAIT_S` value.** Default: 5400.

## 18. Handoff to the orchestrator

- Commit this file, then capture the Phase 1 `phase_base_sha` (section 15).
- Copy S1 to S12 into the briefs of the roles that run those gates. The plan files stay as they are.
- Give the audit scripts role the decisions D1 to D8 and the control tables of section 5.3.
- Give each Claude-only role its pick with the non-Claude families excluded, and put the `run_id` of the pick into the brief.
- Write the `exception_commit` lines into the record in the order of section 7.6.
- The strategy log of this role lists the defects that it found in `spec.md` and `plan.md`, by file and line.
