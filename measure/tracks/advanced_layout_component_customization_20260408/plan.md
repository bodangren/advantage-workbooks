# Implementation Plan: Advanced Layout & Component Customization

## Light gates (PM order, 2026-12-02)

- Each phase gets one Red/Green round and one review pass.
- The review pass covers Reviews A, B, and C, as the phase needs, in one pass. No further review round follows.
- Only a wrong-output finding blocks a phase. All other findings go to `measure/tech-debt.md`.
- The Red role writes the test tasks of a phase first. The Green role then does the other tasks. Phase 1 Task 1 is the one exception: it is a one-line type change.
- Each phase keeps its manual verification task.
- Inner loops run `npx vitest run --changed <role_base_sha>` in `dashboard/`. Gates and coverage runs use the full suite.
- A test that reads a file with `fs` is not tracked by `--changed`. Name that test file in the command.
- Test files carry no Thai text. Hash comparisons replace golden HTML files, because the templates contain Thai text.

## Gate commands (orchestrator environment)

Source: `test-strategy.md` section 2, section 4.5 (Phase 1), section 5.5 (Phase 2), and sections 6.7, 6.13, and 6.14 (Phase 3). Run every command in `dashboard/`.

- Run each command in ONE heavy-run wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. Never nest wrappers.
- Set `TMPDIR=/home/daniebo/.cache/tmp`.
- Run `npm audit` without a wrapper.
- No count is pinned in this plan.

| Name | Value |
|---|---|
| `RED_TEST_COMMAND` (Phase 1) | `cd dashboard && CI=true npx vitest run __tests__/section-order-schema.test.ts __tests__/section-order-ai-schema.test.ts --maxWorkers=1` |
| `GREEN_TEST_COMMAND` (Phase 1) | The same command as `RED_TEST_COMMAND`. |
| `RED_TEST_COMMAND` (Phase 2) | `cd dashboard && CI=true npx vitest run lib/activities/__tests__/seeded-random.test.ts lib/activities/__tests__/crossword-generator.test.ts lib/activities/__tests__/word-search-generator.test.ts --maxWorkers=1`. At the Red base, each file must fail at file level on its unresolved import. |
| `GREEN_TEST_COMMAND` (Phase 2) | The same command as the Phase 2 `RED_TEST_COMMAND`. |
| `red_tsc_command` | `cd dashboard && npx tsc --noEmit`. At the Phase 2 Red base, every error must be TS2307 for one of the three new module paths. |
| `PROJECT_TESTS` | `CI=true npx vitest run`. The full suite in ONE run. No filter, no `--changed`. `TMPDIR` is `/tmp` or `~/.cache/tmp`. Never split the run. |
| `PROJECT_TSC` | `npx tsc --noEmit` |
| `PROJECT_LINT` | `npm run lint`. The gate: the problem list equals the base list, and `npx eslint <each file this phase adds or changes> --max-warnings 0` exits 0. The base list is in `test-strategy.md` section 2. |
| `PROJECT_CHECKS` | `PROJECT_TSC` and `PROJECT_LINT` as defined here, plus the artifact checks of the phase gate in `test-strategy.md`. The strategy defines no other check command. |
| `PROJECT_COVERAGE` | `CI=true npm run test:coverage`. Read the `% Lines` column of the text-table row of each named file. Write `line coverage of <file>: <n>` into the Green log, never into this plan. Phase 2 files: `seeded-random.ts`, `crossword-generator.ts`, `word-search-generator.ts` (each above 80). Do not narrow the run with a filter. |
| `RANDOM_GREP` (Phase 2) | `grep -rn -E -e 'Math\.random' -e 'Date\.now' -e 'new Date' -e 'performance\.now' -e 'crypto\.' lib/activities --include='*.ts' --exclude-dir=__tests__`. Pass: exit 1 and no output. |
| `RANDOM_GREP_CONTROL` (Phase 2) | `grep -rn -E -e 'Math\.random' lib/activities --include='*.ts'`. Pass: exit 0 and every hit sits under `lib/activities/__tests__/`. |
| `SKIP_GREP` (Phase 2) | `grep -rn -E -e '\.skip' -e '\.todo' -e 'skipIf' -e '\.only' -e 'it\.fails' lib/activities/__tests__`. Pass: exit 1 and no output. |
| `ASCII_GREP` (Phase 2) | `LC_ALL=C grep -rnP '[^\x00-\x7F]' lib/activities`. Pass: exit 1 and no output. |
| `THAI_GREP` (Phase 2) | `LC_ALL=C.UTF-8 grep -rnP '[\x{0E00}-\x{0E7F}]' lib/activities`. Pass: exit 1 and no output. |
| `GUARD_TEST_COMMAND` (Phase 3) | `cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts --maxWorkers=1`. It passes at the Phase 3 base and after the split. |
| `RED_TEST_COMMAND` (Phase 3) | `cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts __tests__/section-order-renderer.test.ts __tests__/section-order-activities.test.ts __tests__/section-order-print-rules.test.ts lib/exporters/__tests__/section-order-ignored.test.ts --maxWorkers=1`. At the Red base, the guard and pin files pass. The renderer, activity, and print-rules groups that `test-strategy.md` 6.8 to 6.10 mark "Fails" fail on assertions. |
| `GREEN_TEST_COMMAND` (Phase 3) | The same command as the Phase 3 `RED_TEST_COMMAND`. All five files exit 0. |
| `P3_AFFECTED_TESTS` | `grep -rl -e 'template-renderer' -e 'primary_template' -e 'secondary_template' -e 'lessonDocument' -e 'print-export' -e 'workbook-document-wrapper' __tests__ lib --include='*.test.ts' --include='*.test.tsx'`. Name every listed file in the Phase 3 inner loop. A role that is not a Claude route runs these files and never opens them. |
| `RED_WINDOW_EXCLUDE` (Phase 3) | `--exclude '__tests__/section-order-renderer.test.ts' --exclude '__tests__/section-order-activities.test.ts' --exclude '__tests__/section-order-print-rules.test.ts'`. Add them to `PROJECT_TESTS` while the Red window is open and name them in the log. The Green gate removes them. |
| `REAL_COMPARE` (Phase 3) | One heavy-run job. Render every lesson under `primary/` and `secondary/` with three variants, from `git archive <phase_base_sha>` (before) and from `dashboard/` at HEAD (after), then `cmp` the two outputs. Labels: `real_lesson_files`, `real_cases`, `real_errors`, `real_mismatch`. Spec: `test-strategy.md` 6.7. Pass: `cmp` exit 0, `real_errors` 0, `real_cases` equals 3 times `real_lesson_files`. The output holds paths and hashes only. |
| `PRINT_CHECK` (Phase 3) | One heavy-run job. Start `next dev -p 3127 -H 127.0.0.1` detached with a scratch `WORKBOOKS_ROOT`, run `node scripts/print-check-section-order.mjs ...`, stop the server with a trap, and print `port_3127_closed: yes`. Spec: `test-strategy.md` 6.13. Pass: every check `pass`, every control `fail (expected)`, and the port closed. Green runs it first. The review pass runs it once more. |
| `STEP_GREP` (Phase 3) | `grep -rn 'STEP [0-9]' templates/primary_template.html templates/secondary_template.html`. Pass: exit 1 and no output. Control: `grep -rln 'STEP [0-9]' templates/partials` exits 0. |
| `TRIPLE_GREP` (Phase 3) | `grep -rn '{{{' templates/partials/shared`. Pass: exit 1 and no output. Control: `grep -rn '{{{' templates/partials/primary templates/partials/secondary` exits 0. |
| `RANDOM_GREP_P3` | `grep -n -E -e 'Math\.random' -e 'Date\.now' -e 'new Date' -e 'performance\.now' -e 'crypto\.' lib/template-renderer.ts`. Pass: exit 1 and no output. Control: `grep -n 'Math.random' __tests__/section-order-activities.test.ts` exits 0. |
| `SKIP_GREP_P3` | `grep -rn -E -e '\.skip' -e '\.todo' -e 'skipIf' -e '\.only' -e 'it\.fails' __tests__/section-order-regression.test.ts __tests__/section-order-renderer.test.ts __tests__/section-order-activities.test.ts __tests__/section-order-print-rules.test.ts lib/exporters/__tests__/section-order-ignored.test.ts`. Pass: exit 1 and no output. |
| `THAI_GREP_P3` | `LC_ALL=C.UTF-8 grep -rnP '[\x{0E00}-\x{0E7F}]' templates/partials __tests__/section-order-*.ts __tests__/fixtures/section-order-* __tests__/fixtures/template-source.ts lib/exporters/__tests__/section-order-ignored.test.ts scripts/print-check-section-order.mjs lib/template-renderer.ts`. Pass: exit 1 and no output. Control: `LC_ALL=C.UTF-8 grep -cP '[\x{0E00}-\x{0E7F}]' templates/primary_template.html templates/secondary_template.html` prints a count of 1 for each template. |
| `ASCII_GREP_P3` | `LC_ALL=C grep -rnP '[^\x00-\x7F]' templates/partials/shared __tests__/section-order-*.ts __tests__/fixtures/section-order-* __tests__/fixtures/template-source.ts lib/exporters/__tests__/section-order-ignored.test.ts scripts/print-check-section-order.mjs`. Pass: exit 1 and no output. The moved partials hold non-ASCII symbols, so this grep never covers `partials/primary` or `partials/secondary`. |
| `HBS_FIND` and `RESIDUE_CHECK` (Phase 3) | `find templates -name '*.hbs'` and `git status --short -- primary secondary content` (run in the repo root). Pass: no output from either. |
| `PROJECT_BUILD` | `bash <heavy-run.sh> --next-build -c "npm run build"`. Phase 4 closeout only. |
| `PROJECT_AUDIT` | `npm audit`, without a wrapper. |
| `PROJECT_DEV_URL` | None. Phase 3 uses port 3127 inside `PRINT_CHECK` with a scratch `WORKBOOKS_ROOT`. Phase 4 browser roles start `next dev -p <free port> -H 127.0.0.1` inside ONE heavy-run job and stop it with a trap. |

UX and rules:

- Inner loop: `npx vitest run --changed <role_base_sha> <named test files>`. A gate never uses `--changed`.
- Phase 2 inner loop: `cd dashboard && npx vitest run --changed <role_base_sha> lib/activities/__tests__/<each named test file> --maxWorkers=1`.
- While the Phase 2 Red window is open, run `PROJECT_TESTS` with `--exclude 'lib/activities/__tests__/**'` and name the exclude in the log. The Green gate removes it.
- A Phase 2 coverage gap closes with a NEW file `lib/activities/__tests__/<module>-gap.test.ts`. The Red files stay unchanged.
- Phase 3 inner loop: `cd dashboard && npx vitest run --changed <role_base_sha> <the five Phase 3 test files> <each file of P3_AFFECTED_TESTS> --maxWorkers=1`. Every Phase 3 test reads a file, so `--changed` does not track it. Name each file.
- Phase 3 order: the Red role makes the guard commit first (`guard_sha`), then the Red commit (`red_sha`). The three guard files never change after `guard_sha`. Details: `test-strategy.md` 6.5.
- Phase 3 Red and Green are Claude routes. A template line holds Thai (`test-strategy.md` 6.17).
- A test file that Red wrote does not change between the Red commit and the Green commit.
- Stage by explicit path. Never stage `dashboard/AGENTS.md`, `dashboard/raw.json`, or a file of another track.
- A phase adds no npm dependency. New files hold no Thai text.

Phase 1 phase_base_sha 8151159cca271e761c5ddd50fa35ab44a9ddf944, captured right after the strategy commit and before Task 1 edits a file outside measure/; immutable.

Phase 2 phase_base_sha: the orchestrator runs `git rev-parse HEAD` right after the Phase 2 strategy commit and before the Red role edits a file outside measure/. It writes the value into the Phase 2 heading as `[phase_base_sha: <sha>]`; immutable (`test-strategy.md` section 5.12).

Phase 3 phase_base_sha: the orchestrator runs `git rev-parse HEAD` right after the Phase 3 strategy commit and before the Red role edits a file outside measure/. The first such edit is `dashboard/__tests__/fixtures/section-order-lessons.ts`. It writes the value into the Phase 3 heading as `[phase_base_sha: <sha>]`; immutable (`test-strategy.md` section 6.20). It also records `guard_sha` and `red_sha` in the Phase 3 notes.

## Phase 1: Schema Extension & Backward Compatibility Guard [phase_base_sha: 8151159c] [checkpoint: ff076d32]

- [x] Task: Open `dashboard/lib/workbook-schema.ts`. Add the optional `section_order` field and the `LESSON_SECTION_IDS` list as the spec defines them (13 lesson section ids plus `crossword`, `word-search`; minimum 1 entry; no duplicates). Run `npx tsc --noEmit`. (commit 099150f891609ac71576b26f14ed67518d15a382)
  - Evidence: tsc exit 0; eslint lib/workbook-schema.ts exit 0; vitest --changed c9625ba5 exit 0 (test counts in the log); tsx probe (absent parses deep-equal, ['intro'] invalid_value at ['section_order',0], duplicate fails); log measure/runs/advanced_layout_component_customization_20260408/jr-green-p1-t1-c9625ba5.log.
- [x] Task: In the same file, add `export type VocabularyItem = z.infer<typeof VocabularyItemSchema>`. (commit b9b3ace3)
  - Evidence: impl commit b9b3ace3 (one added line); GREEN_TEST_COMMAND exit 0; `npx tsc --noEmit` exit 0; eslint on the touched schema and the two Red test files exit 0.
- [x] Task: Write a Vitest test in `dashboard/__tests__/section-order-schema.test.ts`. Assert that a lesson without `section_order` parses with success. Assert that a lesson with a valid `section_order` parses and that `result.data.section_order` equals the input array. Assert that an unknown id, a duplicate id, and an empty array each fail. (commit b9b3ace3)
  - Evidence: Red commit 968d423a holds the guard tests (byte-equal to Green HEAD, verified by git diff); GREEN_TEST_COMMAND exit 0 and PROJECT_TESTS exit 0 on this HEAD. Log: measure/runs/advanced_layout_component_customization_20260408/jr-green-p1-b681f72c.log.
- [x] Task: Confirm that `dashboard/lib/lesson-generator.ts` stays unchanged. Under zod 4.6.7, `zodToJsonSchema(WorkbookLessonSchema)` returns an empty `$schema` stub, so no assertion on the embedded schema text can pass. Assert tests AI1 to AI4 of `test-strategy.md` in `dashboard/__tests__/section-order-ai-schema.test.ts`: the round trip through the mocked generator, the rejection of bad values, no invented field, and the native `z.toJSONSchema` output. Run `npm run lint` and `npx tsc --noEmit`. The empty schema is a tech-debt row. (commit b9b3ace3)
  - Evidence: Red commit 968d423a holds the AI tests (byte-equal to Green HEAD, verified by git diff); `dashboard/lib/lesson-generator.ts` unchanged (empty diff vs phase base and worktree); GREEN_TEST_COMMAND exit 0, `npx tsc --noEmit` exit 0, and `npm run lint` matches the base problem list. Log: measure/runs/advanced_layout_component_customization_20260408/jr-green-p1-b681f72c.log.
- [x] Task: Measure — User Manual Verification 'Phase 1: Schema Extension & Backward Compatibility Guard' (Protocol in workflow.md) (commit ff076d32778357d01812a1ed2bded1f293c63d05)
  - Evidence: phase acceptance PASS at f23a043d, `measure/runs/advanced_layout_component_customization_20260408/phase-acceptance-p1-f23a043d.json` (log `.log` beside it).
  - Evidence: closeout diff checks. 0 files changed in the protected paths (`template-renderer.ts`, `templates/`, `lesson-generator.ts`, `package.json`, `package-lock.json`). The schema diff only adds (12 insertions, 0 deletions). The `section_order` grep lists only the schema and the two Phase 1 tests.
  - Evidence: `pass_old` equals `pass_new` for the lesson files under `primary/` and `secondary/`. The counts sit in `measure/runs/advanced_layout_component_customization_20260408/jr-green-p1-checkpoint-ff076d32.log`.
  - Evidence: converter probe labels `embedded_schema_has_lesson_title=false` and `embedded_schema_has_section_order=false` (`measure/runs/advanced_layout_component_customization_20260408/mid-red-p1-1404e3e5.log`).
  - Evidence: tech-debt row dated 2026-12-02 for `lesson-generator.ts` (P1-D5 rows a and b) in `measure/tech-debt.md`.

## Phase 2: Activity Generators [phase_base_sha: 0c1819fe] [checkpoint: 89c421e6]

- [x] Task: Write failing tests for `dashboard/lib/activities/seeded-random.ts` in `dashboard/lib/activities/__tests__/seeded-random.test.ts`. Assert that the same seed gives the same number sequence. Assert that two different seeds give different sequences. Assert that every value is at least 0 and below 1. (commit 62d1ec63)
  - Evidence: RED_TEST_COMMAND exit 1 at the unresolved import; scratch reference exit 0; seeded mutant rows P2M1-P2M12 all exit non-zero (see log measure/runs/advanced_layout_component_customization_20260408/mid-red-p2-0c1819fe.log).
- [x] Task: Write failing tests for `dashboard/lib/activities/crossword-generator.ts` in `dashboard/lib/activities/__tests__/crossword-generator.test.ts`. Use a fixture vocabulary of 8 words. Assert that `grid` has `height` rows of length `width`. Assert that the clue lists are not empty and that every clue word appears in the grid (scan rows and columns). Assert that a clue longer than 60 characters is cut to 60. Assert that empty vocabulary returns an empty grid and does not throw. Assert that the same vocabulary and seed give the same grid. (commit 62d1ec63)
  - Evidence: RED_TEST_COMMAND exit 1 at the unresolved import; scratch reference exit 0; crossword mutant rows P2M13-P2M29 and the shared rows all exit non-zero (see log measure/runs/advanced_layout_component_customization_20260408/mid-red-p2-0c1819fe.log).
- [x] Task: Write failing tests for `dashboard/lib/activities/word-search-generator.ts` in `dashboard/lib/activities/__tests__/word-search-generator.test.ts`. Assert that the default grid is 15 by 15 with single uppercase letters. Assert that every word in `words` appears in a row or a column. Assert that `words` lists only the placed words. Assert that the same vocabulary and seed give the same grid. Assert that a different seed gives a different filler. (commit 62d1ec63)
  - Evidence: RED_TEST_COMMAND exit 1 at the unresolved import; scratch reference exit 0; word-search mutant rows P2M30-P2M41 and the shared rows all exit non-zero (see log measure/runs/advanced_layout_component_customization_20260408/mid-red-p2-0c1819fe.log).
- [x] Task: Implement `dashboard/lib/activities/seeded-random.ts` (a string hash and a mulberry32 factory). Implement the two generators with the types in the spec. No generator calls `Math.random`. The tests pass. (commit 98f30edccd4ab5a3b06affed4ca1c77732fd2dd1)
  - Evidence: GREEN_TEST_COMMAND exit 0; `npx tsc --noEmit` exit 0; eslint on the three modules and the three Red test files exit 0; `npm run lint` equals the base problem list; RANDOM_GREP, RANDOM_GREP_CONTROL, SKIP_GREP, ASCII_GREP, and THAI_GREP pass; PROJECT_TESTS exit 0 with no exclude; the Red test files stay byte-equal to the Red commit; log measure/runs/advanced_layout_component_customization_20260408/jr-green-p2-9a457773.log.
- [x] Task: Run `npm run test:coverage`. Read the coverage of `seeded-random.ts`, `crossword-generator.ts`, and `word-search-generator.ts`. Each must show more than 80% line coverage. Add tests for any gap. (commit 98f30edccd4ab5a3b06affed4ca1c77732fd2dd1)
  - Evidence: `CI=true npm run test:coverage` exit 0 with the full suite and no filter; the `% Lines` value of the text-table row of each named module sits above the floor and is recorded in the Green log; no gap test file was needed; log measure/runs/advanced_layout_component_customization_20260408/jr-green-p2-9a457773.log.
- [x] Task: Measure — User Manual Verification 'Phase 2: Activity Generators' (Protocol in workflow.md) (commit 89c421e69f7cb0a39c74d6391d71cf1a386ea0ea)
  - Evidence: phase acceptance PASS at f9e16b2c, `measure/runs/advanced_layout_component_customization_20260408/phase-acceptance-p2-f9e16b2c.json` (log `.log` beside it).
  - Evidence: closeout diff checks. 8 added paths under `dashboard/lib/activities/`, 0 files in `package.json` and `package-lock.json`, and no diff in `templates/`, `template-renderer.ts`, `workbook-schema.ts`, `lesson-generator.ts`, and the exporters.
  - Evidence: artifact greps. RANDOM_GREP exit 1 with no output, RANDOM_GREP_CONTROL exit 0 with the single hit under `lib/activities/__tests__/`, SKIP_GREP exit 1, ASCII_GREP exit 1, THAI_GREP exit 1, and no exit 2.
  - Evidence: the three line coverage labels (`seeded-random.ts`, `crossword-generator.ts`, `word-search-generator.ts`), each above the floor of 80; values in the acceptance JSON and the Green log.
  - Evidence: the ten strategy labels (`lessons_checked`, `crossword_invalid`, `wordsearch_invalid`, `reprint_mismatch`, `crossword_min_entries`, `crossword_max_width`, `crossword_max_height`, `wordsearch_min_words`, `eligible_words_total`, `skipped_words_total`); values in the acceptance JSON.
  - Evidence: largest real crossword for the Phase 3 print check. 17 wide by 18 high (area 306), widest 19 by 10, tallest 16 by 19. The Phase 3 fixture needs up to 19 by 19.

## Phase 3: Partials, Renderer, and New Activity Templates

- [ ] Task: Write the byte-equality guard first. Add the fixtures file `dashboard/__tests__/fixtures/section-order-lessons.ts`: one full lesson (all optional fields, images, translation paragraphs), one sparse lesson (no optional fields, no comprehension questions), and one lesson with `section_order` absent. Write `dashboard/__tests__/section-order-regression.test.ts`. It renders each lesson with the primary, secondary, and `chibi-quest` options (and with `headerStrip` on the first lesson) through the current templates. It compares a sha256 hash of each output with the hashes in `dashboard/__tests__/fixtures/section-order-hashes.json`. Generate the hash file from the unchanged templates and commit it before any template change. The guard must pass before the split and after it.
- [ ] Task: Write failing renderer tests in `dashboard/__tests__/section-order-renderer.test.ts`. Assert that `section_order: ["read-the-article", "comprehension-check"]` renders only those two lesson sections, in that order. Assert that unlisted lesson sections are absent. Assert that the numbers are 1 and 2. Assert that the lesson header and the end pages still render. Assert that a reversed full list renders the 13 sections in reverse, numbered 1 to 13. Assert that the default render still contains all 13 section titles in order (a presence-and-order check, not a snapshot). Assert that `crossword` and `word-search` appear only when listed. Assert that, for the primary look, the comprehension header of the `comprehension-check` section carries the parent section number (not the number of its first question), both in the default order and in a reordered list where `comprehension-check` is not 7th. Assert that two renders of the same lesson are equal.
- [ ] Task: Write failing render tests for the two new partials in `dashboard/__tests__/section-order-activities.test.ts`. Assert that the crossword output has a table with `<td class="black">` cells, numbered entry cells, and across and down clue lists. Assert that the word search output has a 15 by 15 table and a word list.
- [ ] Task: Write one test in `dashboard/lib/exporters/__tests__/section-order-ignored.test.ts`. It exports a lesson with `section_order` through the standalone HTML exporter and the SCORM exporter. It asserts that the output equals the output for the same lesson without `section_order`, and that the two new types do not appear. For the SCORM exporter, compare the names and contents of the extracted zip entries (as `scorm-exporter.test.ts` Z4 does), not the zip bytes: the zip entries carry the current time. This test passes from the start. It pins the non-goal.
- [ ] Task: Split `dashboard/templates/primary_template.html` (lines 1551 to 2379) into `dashboard/templates/partials/primary/<section-id>.html`, 13 files. Split `dashboard/templates/secondary_template.html` (lines 1189 to 1915) into `dashboard/templates/partials/secondary/<section-id>.html`, 13 files. Move each block verbatim. Replace only the literal section number with `{{number}}`. In the primary partial `comprehension-check`, the header that `primary_template.html` renders inside each `comprehension_questions` item (lines 1936 to 1945) uses the parent section number (`{{number}}`), not the number of the first question. Replace the 13 blocks in each template with a loop over `lesson_sections`. Keep the head, CSS, lesson header, and end pages in the templates.
- [ ] Task: Update `dashboard/lib/template-renderer.ts`. Register the partials (`primary/<id>`, `secondary/<id>`, `shared/<id>`) from the files, with the same cache and development-reload rule as `getTemplate`. Build `lesson_sections` in `prepareLessonData`: the 13 ids in today's order when `section_order` is absent, the listed ids otherwise, each with `number` (from 1) and `partial`. Call the generators for the two new types with the seed `lesson_title`.
- [ ] Task: Create `dashboard/templates/partials/shared/crossword.html` and `word-search.html` as the spec describes. Use plain CSS in the style of the existing templates. Use the `section`, `section-header`, `section-icon`, and `section-title` classes so the new pages look like the other sections. Add `keep-together` or the existing page-break classes so a grid does not split across pages.
- [ ] Task: The byte-equality guard, the renderer tests, the activity tests, and the exporter pin test must all pass. Run `npm run lint` and `npx tsc --noEmit`.
- [ ] Task: Add the print check script `dashboard/scripts/print-check-section-order.mjs`. It opens the compiled workbook of one fixture lesson in Chrome with Paged.js. The fixture lesson has a `section_order` with a reordered subset of lesson sections and the two new pages. The script waits for Paged.js to finish. It checks that the section titles appear in the `section_order` sequence, that no grid is wider or taller than its page area, that each activity grid (crossword and word search) sits on one page and is not split across page fragments (check that the grid table lies inside one `.pagedjs_page` element), and that no new page starts with an empty page. It saves a screenshot or PDF of the new pages to `measure/runs/advanced_layout_component_customization_20260408/`. The browser role runs the dev server and the script inside ONE heavy-run job and stops the server after. The script follows the e2e convention for a temporary test project and removes the project after the run.
  - Note: the print fixture uses a crossword of the largest real size (up to 19 by 19); Phase 3 copy must not promise that every vocabulary word appears in the crossword (unplaced-word counts in `measure/runs/advanced_layout_component_customization_20260408/phase-acceptance-p2-f9e16b2c.json`).
- [ ] Task: Measure — User Manual Verification 'Phase 3: Partials, Renderer, and New Activity Templates' (Protocol in workflow.md). Record the print check result and the byte-equality result.

## Phase 4: Section Builder UI

- [ ] Task: Write failing component tests with `@testing-library/react` in `dashboard/components/lesson-editor/__tests__/SectionBuilder.test.tsx`. Use a mock `section_order` prop and an `onChange` callback. Assert that the active list renders in the given order. Assert that the default list shows the 13 ids when `section_order` is absent. Fire `dragstart`, `dragover`, and `drop` events and assert the reorder and the insert from the palette. Assert that the trash icon removes the card and calls `onChange` with the new array. Assert that the last card cannot be removed. Assert that the palette shows only the ids that are not active. Assert that "Reset to default" calls `onChange` with `undefined`.
- [ ] Task: Implement `dashboard/components/lesson-editor/SectionBuilder.tsx`. Use HTML5 drag-and-drop (`draggable`, `onDragStart`, `onDragOver`, `onDrop`). Keep a local `useState` copy of `section_order` and call `onChange` after each change. Use `lucide-react` icons (`GripVertical`, `Trash2`, `Plus`). Use Tailwind classes in the style of the other lesson-editor components. The component tests pass.
- [ ] Task: Integrate `SectionBuilder` into `dashboard/app/projects/[projectId]/lessons/[lessonId]/page.tsx`. Read `section_order` from the lesson state. Pass each change back to the lesson state so the next "Save" writes it. Wire the preview re-compile on a `section_order` change into the existing 500 ms debounce in `dashboard/components/lesson-editor/useLessonEditor.ts`.
- [ ] Task: Run `npm run test:coverage`. Read the coverage of `SectionBuilder.tsx`. It must show more than 80% line coverage. Add tests for any gap.
- [ ] Task: Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`. All must finish with zero errors.
- [ ] Task: Manual check in the browser role (dev server in ONE heavy-run job, stopped after). Open a lesson editor. Reorder sections in the builder. Click Save. Reload the page and confirm that the order persists. Add a Crossword from the palette, save, compile, and confirm that the crossword appears. Run the Phase 3 print check script on the lesson that the builder saved.
- [ ] Task: Update `measure/tech-debt.md` and `measure/lessons-learned.md` (keep each file at 50 lines or less). Record the crossword placement approach, the partial-per-section mechanism, and the vanilla drag-and-drop pattern. Move the non-blocking review findings of all phases to `measure/tech-debt.md`.
- [ ] Task: Measure — User Manual Verification 'Phase 4: Section Builder UI' (Protocol in workflow.md)

## Spec review dispositions (2026-12-02)

Source: `measure/runs/advanced_layout_component_customization_20260408/spec-review-4b40f097.json`.

- F1 Blocker: FIX. The spec now lists the 13 real section ids with template line numbers, and states the unlisted-section, numbering, and end-page rules (spec.md, "The lesson sections today" and "Rendering rules").
- F2 Blocker: FIX. The spec decides one mechanism: one Handlebars partial per section id, an ordered `lesson_sections` list, and named files (spec.md requirement 3; plan.md Phase 3).
- F3 Major: FIX. A seeded random source replaces `Math.random` in all generators, tests assert same input and same grid, and the probabilistic shuffle test is gone (spec.md requirement 6; plan.md Phase 2). The teacher-guide answer claim is dropped and answer pages are a non-goal.
- F4 Major: FIX. Digital export parity is a non-goal in the spec. Phase 3 has one test task that pins it.
- F5 Major: FIX. Phase 3 now starts with the byte-equality guard and the failing renderer and template tests, then the templates and the renderer.
- F6 Major: FIX. Phase 3 has a scripted Paged.js print check in one heavy-run job. Phase 4 re-runs it on a builder-saved lesson. Phases 1 and 2 change no print output and have no print check.
- F7 Major: FIX. The light-gate rule is at the top of this plan. Each phase keeps one Red/Green round, one review pass, and its manual verification task.
- F8 Nit: FIX. Phase 1 adds the `VocabularyItem` type export.
- F9 Nit: FIX. The component moves to `dashboard/components/lesson-editor/SectionBuilder.tsx`.
- F10 Nit: FIX. Coverage tasks use `npm run test:coverage`. The inner-loop rule is in the light-gate section.
- F11 Nit: FIX. Only `lesson-generator.ts` is named. `ai-augmentor.ts` is out of the change.
- F12 Nit: FIX. The Postgres parenthetical is deleted.
- F13 Nit: FIX. The Phase 1 schema test asserts that `section_order` round-trips.
- F14 Nit: FIX. The regression uses a hash guard and a presence-and-order check. No snapshot file is used.
- Round 2 (spec-review-r2-99f6e88d): F15 FIX, F16 DEFER match-image, F17 FIX, F18 FIX; second fail, no third run (contract); orchestrator default, PM informed 2026-12-02.

Choices that go beyond the findings:

- The new type ids are kebab-case (`word-search`), the same style as the 13 section ids.
- The lesson JSON has no id field. The generator seed is the `lesson_title`.
- The byte-equality guard compares sha256 hashes in a JSON file, because the templates contain Thai text and a golden HTML file would copy it.
- The secondary template has an answer key page before the translation page. Both end pages are fixed and outside `section_order`.
