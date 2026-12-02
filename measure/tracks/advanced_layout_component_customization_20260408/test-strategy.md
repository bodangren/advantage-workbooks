# Test strategy: Advanced Layout & Component Customization

Track: `advanced_layout_component_customization_20260408`. Written 2026-12-02 at role base `015c76cb` (product source clean). The spec and plan are the versions of commits `bf746f25` and `015c76cb`. Runner: Vitest 5.1 in `dashboard/`. The Phase 2 refresh (section 5) was written 2026-12-02 at role base `0f1b7299`, after the Phase 1 checkpoint records.

The PM light gates apply (2026-12-02). Each phase gets one Red/Green round and one review pass. Only a wrong-output finding blocks a phase. All other findings go to `measure/tech-debt.md`. Match-the-Image is deferred. It has no test here, except one pin that rejects its id (SO3).

Section 4 covers Phase 1 in full. Section 5 covers Phase 2 in full. Sections 6 and 7 outline Phases 3 and 4. The strategy role refreshes each outline before its phase starts. No test count is pinned. Where this file says "the Red author chooses", the Red log records the choice.

## 1. phase_base_sha capture point

The orchestrator ordered this role not to commit (HEAD stays at `015c76cb` while another track is accepted). The orchestrator commits this file and `measure/runs/advanced_layout_component_customization_20260408/strategy-p1-015c76cb.log` later, by explicit path, with the message `measure(strategy): advanced layout test strategy (track_id: advanced_layout_component_customization_20260408)`.

- `015c76cb` is the role base. It predates the strategy commit, so it is not the phase base.
- Right after the strategy commit lands, and before Task 1 edits `dashboard/lib/workbook-schema.ts`, the orchestrator runs `git rev-parse HEAD`. It writes the value into the Phase 1 heading as `[phase_base_sha: <sha>]` and treats it as immutable.
- Phases 2 to 4 follow the same rule. The capture point is right after that phase's strategy refresh commit, or, when no refresh runs, right after the previous phase checkpoint commit. It is always before the first edit outside `measure/` in the new phase.
- Never embed a SHA that predates the committed strategy.

## 2. Shared rules and commands

This strategy defines the command names. `plan.md` holds their values in `## Gate commands`. The strategy role of a phase updates only that section of `plan.md`.

| Name | Command (run in `dashboard/`) |
|---|---|
| `HEAVY` | `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. One wrapper per command. Never nest. |
| `PROJECT_TESTS` | `CI=true npx vitest run`. The full suite, ONE run, no filter, no `--changed`. `TMPDIR` is `/tmp` or `~/.cache/tmp`. Never split the run. |
| `PROJECT_TSC` | `npx tsc --noEmit`. The tsconfig includes every `**/*.ts` file, so test files are type-checked. |
| `PROJECT_LINT` | `npm run lint`. Base at `015c76cb`: exit 1, with 2 errors and 4 warnings in 4 files (`__tests__/plan-level-bank-5-9.test.ts`, `__tests__/quest-cover-template.test.ts`, `app/review/sheet/[book]/page.tsx`, `vitest-jest-dom.d.ts`). The gate is: the problem list equals the base list, and `npx eslint <each file this phase adds or changes> --max-warnings 0` exits 0. |
| `PROJECT_COVERAGE` | `CI=true npm run test:coverage`. The role reads the text-table row of each named file. The labeled value `line coverage of <file>: <n>` goes into the Green log, never into `plan.md`. |
| `PROJECT_BUILD` | `bash <heavy-run.sh> --next-build -c "npm run build"`. Phase 4 closeout only, as the plan orders. |
| Inner loop | `npx vitest run --changed <role_base_sha> <named test files>`. A test that reads a file with `fs` is not tracked, so the command names it. A gate never uses `--changed`. |

Rules for every phase:

- No phase adds an npm dependency. At each closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- New test files, fixtures, and hash files hold no Thai text. At each closeout, `grep -rnP '[\x{0E00}-\x{0E7F}]' <the new files of the phase>` finds 0 hits. Existing test files that hold Thai (`lesson-generator.test.ts`, `template-renderer.test.ts`) get no edit.
- Fixtures are English and synthetic. No role reads lesson JSON under `primary/`, `secondary/`, or `content/` for a test. Only the counts-only script of Phase 1 Task 5 reads them. It prints integers and ASCII paths, never text.
- Stage by explicit path. `next dev` writes untracked `dashboard/AGENTS.md`. Never stage it, `dashboard/raw.json`, or any file under another track.
- `dashboard/AGENTS.md` says this Next.js has breaking changes. A role that writes Next.js code (Phase 4 Green and browser roles) reads the matching guide in `dashboard/node_modules/next/dist/docs/` first.
- A test file that Red wrote does not change between the Red commit and the Green commit. The orchestrator checks `git diff --stat <red_sha> <green_sha> -- <test files>` lists 0 files.

## 3. Phase map

| Phase | Red (true Red unless noted) | Risk | Why |
|---|---|---|---|
| 1 Schema | Guards plus a `tsc` Red (section 4) | low | One additive optional field. No render change. The `.default()` and silent-filter mutants are the real danger, and tests kill them. |
| 2 Generators | True Red: 3 test files fail at the unresolved import. A scratch reference and a mutant table prove the tests (section 5.4). | medium | A wrong puzzle prints for students. Determinism matters for reprints. |
| 3 Partials and renderer | Renderer and activity tests. The hash guard and exporter pin are guards. | high | Both print templates for every printed book change. A defect reaches the printer. |
| 4 Section Builder UI | `SectionBuilder.test.tsx` | medium | The UI writes lesson JSON through the save route. No auth, no network, no secret. |

No phase is `critical`. The track has no auth, no secret, no money, and no database write. Thai bytes move in Phase 3 but never change.

## 4. Phase 1: Schema extension (risk: low)

### 4.1 Probe facts (2026-12-02, HEAD `015c76cb`, scratch calls, no repo file written)

- `zod` is 4.6.7 and `zod-to-json-schema` is 3.25.2.
- `zodToJsonSchema(WorkbookLessonSchema)` returns only the bare `{"$schema": ...}` stub. It has no `lesson_title` and no `properties`. The embedded `responseJsonSchema` in `lesson-generator.ts:64` is empty today. The converter does not read zod 4 objects.
- `z.toJSONSchema(WorkbookLessonSchema)` (the native zod 4 converter) is complete today. For a field built as the spec writes it, the native output holds `section_order` with `type: array`, `minItems: 1`, and `items.enum`. `required` excludes it. No uniqueness keyword exists, so the duplicate rule lives only in `safeParse`.
- `safeParse` of a zod object strips unknown keys. Before Task 1, the save route (`app/api/projects/[projectId]/lessons/[lessonId]/route.ts:30`) writes `safeParse(body).data` and drops a `section_order` key. After Task 1, it keeps the key. Phase 4 depends on this.
- Base: `npx tsc --noEmit` exits 0. `npm run lint` exits 1 with the base list of section 2.

### 4.2 Decisions

| # | Decision | Reason |
|---|---|---|
| P1-D1 | Order: Task 1 first (the plan exception), then Red (Tasks 3 and 4), then Green (Task 2, the Task 4 confirmation, lint, tsc), then Task 5. | The plan says Task 1 is the one exception to Red-first. After Task 1 the schema tests pass at once, so the vitest part of Red is "guards only" with a mutant table. |
| P1-D2 | Task 2 has a true Red through `tsc`. SO8 imports `VocabularyItem` as a type. Vitest erases type imports, so only `tsc` fails. | A type export cannot fail at run time. The record must not claim vitest proves it (A5). |
| P1-D3 | The Task 4 wording of `plan.md` cannot pass. It asks for an assertion that the embedded schema text contains `section_order`. That text is the empty stub (section 4.1). This strategy replaces the wording with AI1 to AI4. `lesson-generator.ts` stays unchanged. The orchestrator amends the Task 4 line. | A fix of the converter is a separate change. It alters what Gemini receives, and no live key test exists in this track. The empty schema is not a wrong output of this track. |
| P1-D4 | The AI tests live in a new file, `dashboard/__tests__/section-order-ai-schema.test.ts`. | `lesson-generator.test.ts` holds Thai text. A new file keeps Thai out of the new work. |
| P1-D5 | Tech-debt rows for the orchestrator to write (this role may not edit `tech-debt.md`): (a) `lesson-generator.ts` sends an empty `responseJsonSchema` since zod 4; (b) when (a) is fixed, send `WorkbookLessonSchema.omit({ section_order: true })` to the model, or generated lessons may carry a partial order that drops sections. | Both are outside this track's output. Row (b) stops a latent wrong-output defect. |

### 4.3 Red design

File 1: `dashboard/__tests__/section-order-schema.test.ts`. Local helpers: `baseLesson()` builds a minimal English lesson from the required fields only. `onlySectionOrderIssues(result)` asserts `success` is false, the issue list is not empty, and every issue path starts with `section_order`.

| Group | Asserts | Falsified by |
|---|---|---|
| SO1 Control and absent field | `baseLesson()` parses. The result deep-equals the input. `section_order` is not an own property of the result. | `.default([...])` (M2). A required field (M13). |
| SO2 Retention and order | Three lists keep their exact value and order: one id, a non-default subset (`read-the-article`, `comprehension-check`), and all 15 ids reversed. The input object stays unchanged. | Field removed (M1). Sort or dedup (M12). |
| SO3 Id contract | `LESSON_SECTION_IDS` equals a 15-id literal in the test: the 13 lesson ids in today's order, then `crossword`, `word-search`. Each id alone parses (`it.each`). `match-image` and `match-the-image` fail. The literal has no duplicates and is not empty. | A missing, typo, or extra id (M3, M4, M5). |
| SO4 Unknown ids | Each case fails through `onlySectionOrderIssues`: `intro`, `''`, `Before-You-Read`, `before_you_read`, `Introduction`, `vocab_match`, `sentence_order_questions`, `cover`, `certificate`; members `1`, `null`, `{}`; a valid list with one unknown at the start or end; a non-array (`'crossword'`, `{}`, `null`). For a bad member, the issue code is `invalid_value` and the path is `['section_order', <index of the bad id>]` (probed 2026-12-02). | `z.string()` (M6). A silent filter (M7). |
| SO5 Duplicates | Adjacent, non-adjacent, whole-list-repeated, and repeated new ids each fail. Each issue message contains `Duplicate`. A list of all 15 distinct ids passes. | Refine removed (M8). Inverted (M9). Adjacent-only (M10). |
| SO6 Empty and boundary | `[]` fails with issue code `too_small`. A one-element list passes. | `.min(1)` removed (M11). `.min(2)` (M15). |
| SO7 Explicit undefined | `{ ...baseLesson(), section_order: undefined }` parses. The editor "Reset to default" relies on this. | A required field (M13). |
| SO8 Type export | `expectTypeOf<VocabularyItem>().toEqualTypeOf<z.infer<typeof VocabularyItemSchema>>()`. | Export removed (M14). Only `tsc` kills it. |

File 2: `dashboard/__tests__/section-order-ai-schema.test.ts`. It mocks `@google/genai` as `lesson-generator.test.ts` does (`GoogleGenAI` is `vi.fn()` that returns `{ models: { generateContent } }`). It needs no key and no network.

| Group | Asserts | Falsified by |
|---|---|---|
| AI1 Round trip | A mocked response with a valid `section_order` gives a result with the same value. | Field removed (M1). |
| AI2 Rejection | A mocked response with `['intro']`, a duplicate list, or `[]` rejects with `LessonGenerationError`. The message names `section_order`. | M6, M7, M8, M11. |
| AI3 No invention | A mocked response without the field gives a result with no own `section_order`. | `.default` (M2). |
| AI4 Schema definition | `z.toJSONSchema(WorkbookLessonSchema)` holds `properties.section_order` with `minItems` 1 and `items.enum` equal to `LESSON_SECTION_IDS`. The key is absent from `required` and from `default`. | M1, M2, M3, M11. |

No test asserts that `responseJsonSchema` contains `section_order`. No test pins the empty stub, because that would cement a defect. The Red log records two labeled values from a probe: `embedded_schema_has_lesson_title` and `embedded_schema_has_section_order`. Both are expected `false` today.

### 4.4 Mutants Red must kill

Each mutant lives in a scratch copy of `dashboard/` (symlink `node_modules`, for example under `~/.cache/alc-p1-red/`). It never changes a repository file. The Red log holds one row per mutant: the mutant, the first failing test, and the exit code (non-zero). A mutant that survives means Red sharpens a test in the same round.

| Mutant | Change in the scratch copy | Expected first failure |
|---|---|---|
| M1 | The field is removed (the state before Task 1). | SO2 |
| M2 | `.optional()` becomes `.default(<13 ids>)`. | SO1, AI3 |
| M3 | `word-search` is removed from the id list. | SO3 |
| M4 | One id gets a typo (`lesson-reflections`). | SO3 |
| M5 | `match-image` is added to the list. | SO3 |
| M6 | `z.enum(...)` becomes `z.string()`. | SO4 |
| M7 | Unknown ids are filtered silently (`.transform` or `.catch`). | SO4, AI2 |
| M8 | The duplicate refine is removed. | SO5 |
| M9 | The refine is inverted (`size !== length`). | SO5 control row |
| M10 | The refine compares adjacent entries only. | SO5 non-adjacent row |
| M11 | `.min(1)` is removed. | SO6 |
| M12 | The parse sorts or dedups the array. | SO2 |
| M13 | `.optional()` is removed. | SO1, SO7 |
| M14 | `export type VocabularyItem` is removed. | `PROJECT_TSC` only (vitest exits 0) |
| M15 | `.min(1)` becomes `.min(2)`. | SO6 boundary row |

### 4.5 Commands and gates

- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/section-order-schema.test.ts __tests__/section-order-ai-schema.test.ts --maxWorkers=1`, in one `HEAVY` wrapper. "No test files found" is not a valid result.
- `RED_TSC_COMMAND`: `cd dashboard && npx tsc --noEmit`, in one `HEAVY` wrapper.

| Gate | Passes when |
|---|---|
| Red gate | `RED_TEST_COMMAND` exits 0 with no skipped test (guards only). The mutant table of section 4.4 is complete and every mutant row is non-zero. `RED_TSC_COMMAND` exits non-zero. Its only error is TS2305 for `VocabularyItem`. The Red role wrote no product file. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list. `PROJECT_TESTS` exits 0 with no `--exclude`. The two test files have no diff between the Red and Green commits. |
| Closeout gate | The Green gate commands exit 0 on the head. Artifact checks: `git diff --stat <phase_base_sha> -- dashboard/lib/template-renderer.ts dashboard/templates dashboard/lib/lesson-generator.ts dashboard/package.json` lists 0 files. The `workbook-schema.ts` diff adds only the field, the id list, and the type export, and removes no existing line. `grep -rln section_order dashboard --include=*.ts --include=*.tsx` lists only the schema file and the two new test files. The manual record exists. |

If the orchestrator runs Red before Task 1, then SO2, SO3, AI1, and AI4 fail at run time. `PROJECT_TSC` reports TS2305 and TS2339. The gates above still hold after Task 1 and Task 2.

### 4.6 Fixtures, mocks, and live proof

- Fixtures: `baseLesson()` is inline. The 15-id literal sits in the test. No file fixture.
- The only mock is `@google/genai` in file 2.
- Live proof: SO2 exercises the same `safeParse(...).data` path that the save route writes. A route test waits for Phase 4. The manual record adds a read of real lesson files with counts only.
- Task 5 manual verification records four items:
  1. The diff checks of the closeout gate.
  2. `pass_old` and `pass_new`, two labeled integers. Each counts the lesson JSON files under `primary/` and `secondary/` that pass `WorkbookLessonSchema.safeParse`. `pass_old` uses the schema of `<phase_base_sha>` (scratch copy). `pass_new` uses the new schema. They must be equal. The script prints integers and failing paths only, never lesson text.
  3. The two probe labels of section 4.3.
  4. The P1-D5 rows handed to the orchestrator.

### 4.7 Intentionally red aggregate suite

No vitest file is red in Phase 1, so `PROJECT_TESTS` needs no `--exclude`. If a guard fails at the Red base, only that file is excluded until Green, and the gate log names the exclude. `PROJECT_TSC` is red between Red and Green (the Task 2 Red). It is not part of `PROJECT_TESTS`.

### 4.8 Artifact tests and live behavior tests

| Class | Phase 1 items |
|---|---|
| Live behavior | SO1 to SO7 (the real schema), AI1 to AI3 (the real generator with a mocked model). |
| Definition check | AI4 reads the native JSON Schema of the real schema. It proves the field definition, not what `lesson-generator.ts` sends. |
| Compile-time | SO8. It runs only under `tsc`. |
| Artifact | The diff and grep checks. The `pass_old` and `pass_new` read. They prove presence and no regression, not new behavior. |

### 4.9 Architecture guardrails and changed-contract risks

- The renderer and templates have no diff in Phase 1. `template-renderer.ts` ignores the field until Phase 3.
- The save route and `useLessonEditor.ts:190` validate with the same schema. A lesson that holds `section_order` now validates and saves. A hand-edited file with a bad `section_order` now fails validation instead of losing the key silently. This is intended.
- `lib/lesson-package/build.ts` builds lessons that must pass the schema. It never emits `section_order`. The full suite (`lesson-package*.test.ts`) covers it.
- `ai-augmentor.ts` does not change. Its schema is `PedagogicalContentSchema`.

### 4.10 Anti-pattern coverage (Phase 1)

| ID | Defense |
|---|---|
| A3 | The id list is compared as a literal array, not by a digit or a length. `pass_old` and `pass_new` are labeled integers. |
| A4 | `onlySectionOrderIssues` fails on an empty issue list. SO1 and SO5 hold passing controls. The id table is asserted not empty. No `it.skip`, `it.todo`, or `skipIf`. A guards-only Red needs the mutant table. |
| A5 | A task becomes `[x]` only with its commit SHA and a command exit code. SO8 is never claimed as a vitest result. |
| A6 | No note says "AI schema updated". The probe says the embedded schema is empty. |
| A7 | Failure checks look at issue paths and codes, not at a bare word in a message. SO5 reads `Duplicate`, because the spec names that message. |
| A9 | No test reads `measure/tracks`. |
| A2, A10 | Not applicable. A1 and A8 are retired. The file holds no A11 entry. |

### 4.11 Review applicability (Phase 1)

| Review | Applies | Scope |
|---|---|---|
| Security (B) | No | An additive enum field. Phase 4 covers the save boundary. |
| UX/API (C) | Narrow | The exported names `LESSON_SECTION_IDS`, `VocabularyItem`, and the error messages. |
| Adversarial | No | SO4 and SO5 hold the hostile inputs. |
| Browser | No | No rendered page. |

## 5. Phase 2: Activity generators (risk: medium)

Refreshed 2026-12-02 at role base `0f1b7299`. Phase 1 is accepted at checkpoint `ff076d32`. Phase 2 adds files under `dashboard/lib/activities/` only. The risk is wrong output: a puzzle that prints with a word that has no clue, or a reprint that differs. Section 5.2 lists defaults that the orchestrator may reverse before the Red role starts.

### 5.1 Probe facts (2026-12-02, scratch calls from stdin, no repo file written)

- `VocabularyItem` holds `word`, optional `phonetic`, `definition`, and optional `thai_definition`. The generators read `word` and `definition` only.
- `dashboard/lib/activities/` does not exist at the role base. `vitest.config.ts` sets `globals: true` and the `jsdom` environment. Coverage uses provider `v8` with reporters `text`, `json`, and `html`, and no `coverage.include`. `@vitest/coverage-v8` is installed. A file under `__tests__/fixtures/` is not a test file.
- Real data, counts only (one scratch script over `primary/` and `secondary/`; it printed integers and no text):
  - 73 lesson files hold 769 vocabulary items. Each lesson holds 4 to 15 eligible words, and 0 lessons hold fewer than 2.
  - The skip rule of P2-D1 drops 30 items: 28 hold a space and 2 hold an apostrophe. That is about 4 percent.
  - 0 eligible words are longer than 15 letters. 44 definitions are longer than 60 characters and 2 are exactly 60 characters.
  - 0 of 73 titles hold a non-ASCII character. 72 titles are unique. 10 titles share a 12-character prefix with another title.
- Known-value anchors from a scratch computation. The Red author re-derives them from an inline reference.
  - FNV-1a 32-bit: `''` gives 2166136261, `'a'` gives 3826002220, `'foobar'` gives 3214735720.
  - mulberry32, first three outputs times 2^32, rounded: seed 0 gives 1144304738, 1416247, 958946056. Seed 1 gives 2693262067, 11749833, 2265367787. Seed 4294967295 gives 3850105811, 813802916, 3073704848.
  - 1000 draws of seed 7 give 1000 distinct values, all in [0, 1). The mean of 10000 draws of seed 8 is 0.5017.
- A throwaway reference by this role (not the Green implementation) ran the fixtures of 5.3 with 25 seeds. The correct reference failed no check. These numbers show that 25 seeds are enough and that the floors of 5.3 have margin.

| Reference run (25 seeds) | Result |
|---|---|
| Crossword, 8 words | Minimum 4 entries, mean 6.32, 25 distinct grids |
| Crossword, 15 words | Minimum 6 entries, 25 distinct grids, largest grid 17 by 17 |
| Word search, 8 words | All 8 placed on every seed (size 15), 7 or more at size 10, 25 distinct grids |
| Crossword mutant: no side-cell check | 24 of 25 seeds fail the run check |
| Crossword mutant: overwrite | 11 seeds fail (8 words), 20 seeds fail (15 words) |
| Crossword mutant: no end-cell check | 15 and 16 seeds fail |
| Crossword mutant: placed apart | 21 seeds fail the connectivity check |
| Crossword mutant: seed ignored | 1 distinct grid. Only CW8 kills it. |
| Word search mutant: diagonal | 22 seeds fail |
| Word search mutant: reversed | 25 seeds fail |
| Word search mutant: overwrite | 22 seeds fail (8 words), 25 seeds fail (15 words) |

A first draft of the reference built the crossword clue lists by scanning the grid. Its validity check then passed on every mutant. The fixed reference records placed entries. A real implementation must do the same. CW3 also rejects a clue word that is not in the vocabulary.

### 5.2 Decisions (defaults, reversible before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P2-D1 | A word is eligible when its trimmed text matches `/^[A-Za-z]{2,}$/`. The generators skip every other word and never throw. The check runs on the trimmed original text, before upper-casing, so the letter sharp s (U+00DF, which upper-cases to `SS`) is skipped. | The spec skips words that do not place. A 1-letter word is no puzzle entry. Real data loses about 4 percent of items and keeps 4 or more words in every lesson. |
| P2-D2 | The empty cell of `CrosswordGrid.grid` is `''` (an empty string). A letter cell is one uppercase letter A to Z. | Handlebars treats `''` as false, so the Phase 3 partial can use `{{#if this}}` and print `<td class="black">` in the else branch. A `' '` marker is true and breaks it. |
| P2-D3 | Exact exports: `hashString(text: string): number`, `mulberry32(seed: number): () => number`, `generateCrossword(vocabulary: VocabularyItem[], seed: string): CrosswordGrid`, `generateWordSearch(vocabulary: VocabularyItem[], seed: string, gridSize?: number): WordSearchGrid`, and the two types. `hashString` is FNV-1a 32-bit over the UTF-16 code units, returned as an unsigned integer. `mulberry32` is the standard algorithm. The generators call `mulberry32(hashString(seed))`. | The spec gives no names. Phase 3 binds to them. A pinned hash keeps a reprint of an old lesson equal after a refactor. |
| P2-D4 | Crossword validity. Every maximal run of 2 or more letters in a row or column is an entry. The lists hold exactly those entries. The letter cells form one connected group. The grid is the tight box of the letters. Numbering: scan the grid row by row, left to right. A letter cell starts an across entry when its left side is empty or outside the grid and its right side holds a letter. A down entry starts the same way with the cells above and below. A cell that starts at least one entry takes the next number, from 1. An across and a down entry that start in one cell share the number. Each list is in ascending number order. | The spec says "intersect correctly" and shows numbered cells. The output type holds no row or column, so the numbers must follow one rule. Phase 3 computes the numbered cells from the grid with the same rule. |
| P2-D5 | The generators trim each word, upper-case it, and drop a later duplicate (the first item and its definition stay). `word` in the clue lists and `words` in the word search are the upper-case forms. | The grid holds upper-case letters. A word must not print twice. |
| P2-D6 | `clue` is `definition.slice(0, 60)`. The generator does not trim, escape, or add an ellipsis. It never reads `thai_definition`. | The template escapes once (Phase 3 T3). A second escape prints `&amp;lt;`. |
| P2-D7 | Word search edge rules. `gridSize` 0 gives `grid: []` and `words: []`. Empty or all-skipped vocabulary gives a full filler grid of `gridSize` by `gridSize` and `words: []`. A word longer than `gridSize` is skipped. | The spec gives a default of 15 and no empty rule. A fixed size keeps the partial simple. |
| P2-D8 | The Unicode seed test is in. Each non-ASCII seed comes from numbers. A Thai-block title is `String.fromCodePoint(0x0E01 + i)` in a loop. An emoji is `String.fromCodePoint(0x1F600)`. A lone surrogate is `String.fromCharCode(0xD800)`. An accented letter is `String.fromCharCode(0xE9)`. Every new file stays pure ASCII. No test name, assertion message, or `expect` argument prints a seed. A test compares booleans or integers that derive from the seed. `it.each` does not put a seed in a title. | Titles can hold any Unicode in other lesson sets. The probe finds 0 non-ASCII titles in `primary/` and `secondary/`, so the test guards a future case at a low cost. A failing run shows no Thai text to a non-Claude role. |
| P2-D9 | A coverage gap closes with a NEW test file named `<module>-gap.test.ts`. The Red-written files stay unchanged between the Red and Green commits. | The plan says "add tests for any gap". The Red files may not change. |

The plan task lines stay as written. This section sharpens them. Task 2 "every clue word appears in the grid" becomes CW2 (the word reads from its numbered cell). Task 3 "a different seed gives a different filler" becomes WS5.

### 5.3 Red design

New files (all pure ASCII). Each test file starts with `// @vitest-environment node`. Existing tests use the same docblock, for example `lib/exporters/__tests__/html-exporter-layout.test.ts`.

- `dashboard/lib/activities/__tests__/seeded-random.test.ts`
- `dashboard/lib/activities/__tests__/crossword-generator.test.ts`
- `dashboard/lib/activities/__tests__/word-search-generator.test.ts`
- `dashboard/lib/activities/__tests__/fixtures/vocab.ts`
- `dashboard/lib/activities/__tests__/fixtures/grid-helpers.ts`

Shared rules for every group:

- `SEEDS` is 25 strings: `seed-0` to `seed-24`. Each loop test first asserts that its input list is not empty and that `SEEDS` holds 25 entries (A4).
- Deep clones use `JSON.parse(JSON.stringify(x))`. Deep freeze is a local helper. No test uses `structuredClone`.
- A "never throws" test calls the function and asserts on the result. It does not wrap the call in `try` and `catch`.
- A test never reads the file system, so `--changed` tracks it.
- Each test file declares local result types and binds the imported function to a typed constant. Example: `const generate: (vocabulary: VocabularyItem[], seed: string) => CrosswordResult = generateCrossword;`. Probe (2026-12-02): an untyped callback over an unresolved import adds TS7006 to TS2307, and a typed binding does not. The binding also fails `tsc` at Green when a signature drifts from the spec.

Fixtures (`fixtures/vocab.ts`). Each item has a fixed ASCII `thai_definition` marker (`not-a-clue-marker`) so that a clue taken from that field fails.

| Name | Content |
|---|---|
| `VOCAB_8` | `TELESCOPE`, `ASTEROID`, `PLANET`, `ROCKET`, `ORBIT`, `COMET`, `STAR`, `STONE`, written in mixed case. `TELESCOPE` is the only longest word and is not first in the array. No word is a palindrome. No word is the reverse of another. Every other word shares 2 or more distinct letters with `TELESCOPE`. |
| `VOCAB_15` | `VOCAB_8` plus `MOON`, `GALAXY`, `SOLAR`, `LIGHT`, `EARTH`, `COSMOS`, `GRAVITY`. This is the largest real lesson size (15 eligible words). |
| `defOfLength(n)` | The first n characters of the cycle `abcdefghijklmnopqrstuvwxyz`. The characters at positions 59, 60, and 61 differ, so each cut shows. |
| `HOSTILE` | Items for these raw words: empty, blanks only, `ice cream`, `well-known`, `don't`, `abc123`, `a`, `<script>`, `Uber` with U+00DC as the first letter, `strasse` with U+00DF in place of `ss`, and an emoji (U+1F600), then `  star  `, `Star`, `STAR`, `planet`, `moon`. The test builds each non-ASCII word with `String.fromCharCode` or `String.fromCodePoint`. Eligible results: `STAR`, `PLANET`, `MOON`. |
| `VOCAB_500` | 500 distinct letters-only words built from a 3-letter base-26 counter. |

Helpers (`fixtures/grid-helpers.ts`, shared with the Phase 2 checkpoint script):

- `readRuns(grid)` returns the across and down entries as `{ number, word }`, with the numbering of P2-D4.
- `letterGroups(grid)` returns the number of connected letter groups (4-neighbour).
- `isTight(grid)` checks that the first and last row and column each hold a letter.
- `findForward(grid, word)` is true when the word reads left to right in a row or top to bottom in a column.

File 1: `seeded-random.test.ts`.

| Group | Asserts | Falsified by |
|---|---|---|
| SR1 Stream and isolation | `mulberry32(s)` called twice gives equal first 20 values for seeds 0, 1, 42, and 4294967295. Two generators with one seed, drawn in turn, each give the full sequence of a fresh generator. | P2M11 |
| SR2 Seeds differ | For the pairs (0, 1), (1, 2), (42, 43), and (2147483648, 2147483649), the first 20 values differ and the first values differ. | P2M12 |
| SR3 Range and spread | 1000 draws of seed 7 are numbers in [0, 1). At least 990 are distinct. The mean of 10000 draws of seed 8 is between 0.45 and 0.55. | P2M9, P2M10 |
| SR4 Known values | An inline mulberry32 reference in the test matches the first 100 values of 5 seeds exactly. Literal anchors: `Math.round(value * 4294967296)` equals the 9 integers of 5.1. | P2M8 |
| SR5 Hash contract | `hashString` returns an integer in [0, 4294967295]. The three FNV-1a vectors of 5.1 match. These pairs differ: `ab` and `ba`, `a` and `b`, `Lesson 1` and `lesson 1`, and `Lesson 1` and `Lesson 1 ` (trailing blank). Two 40-character titles that differ only in the last character differ too. Two calls with one input are equal. | P2M1 to P2M4 |
| SR6 Unicode | For each seed of P2-D8, `hashString` returns an integer in range and two calls are equal. Hashes differ for these pairs. Two Thai-block titles that differ in one code point. A Thai-block title and `''`. `caf` plus U+00E9, and `cafi`. `caf` plus U+00E9, and `caf`. Two emoji (U+1F600 and U+1F601). Assertions compare booleans. | P2M5 to P2M7 |
| SR7 No hidden source | A throwing spy on `Math.random` stays uncalled across `hashString` and 100 draws. | P2M42 |

File 2: `crossword-generator.test.ts`. Loop tests run on `VOCAB_8` and `VOCAB_15` for every seed of `SEEDS`.

| Group | Asserts | Falsified by |
|---|---|---|
| CW0 Helper control | A hand-written grid of `CAT` across over `ART` down gives across `[1, CAT]` and down `[2, ART]`. A hand-written grid with two parallel words gives down runs that no clue list holds. A grid with two separate letter groups gives 2 groups. A grid with an empty last column fails `isTight`. | A vacuous helper |
| CW1 Shape | `width` and `height` are integers of 1 or more. `grid` has `height` rows, each of length `width`. Each cell is `''` or one letter A to Z. `isTight` holds. `max(width, height)` is at least the longest placed word. `width` and `height` are at most the sum of the placed word lengths. | P2M16, P2M17 |
| CW2 Entries match the grid | `readRuns(grid).across` equals `clues_across` mapped to `{ number, word }`, in order. The same holds for down. Numbers are integers from 1 and strictly ascending in each list. Each entry holds a string `word` and a string `clue`. | P2M13 to P2M15, P2M23, P2M24 |
| CW3 Vocabulary only | Every clue word is an eligible upper-case word of the input. No word appears twice across both lists. `TELESCOPE` is in `clues_across` on every seed. Each seed gives 2 or more entries, and the mean over the 25 seeds is at least 4 (for `VOCAB_8`). When there are 2 or more entries, `clues_down` is not empty. | P2M26, P2M27 |
| CW4 Connected | `letterGroups(grid)` is 1. | P2M25 |
| CW5 Clues | One-word vocabularies with `defOfLength` of 59, 60, 61, and 120 give a clue equal to `definition.slice(0, 60)`. The clue length is 59, 60, 60, and 60 as integers. A definition `<b>"A" & 'B'</b>` returns unchanged. A definition `  padded  ` returns unchanged. A definition `''` gives a clue `''`. For every entry of `VOCAB_8`, the clue equals the definition of its item cut to 60, and it never equals the marker. | P2M18 to P2M22 |
| CW6 Empty and tiny | `[]` returns exactly `{ grid: [], clues_across: [], clues_down: [], width: 0, height: 0 }`. An all-skipped vocabulary returns the same. `planet` alone gives the grid `[['P','L','A','N','E','T']]`, `width` 6, `height` 1, one across entry numbered 1, and no down entry. `planet` and `fudgy` (no shared letter) place `PLANET` only: `FUDGY` is absent from both lists, and every grid letter belongs to `PLANET`. | P2M26, P2M29 |
| CW7 Determinism | Equal output for two calls, for a deep clone of the input, and for the sequence A, B, A (A repeats). Equal output under fake system times 2001-01-01 and 2041-06-15. A throwing spy on `Math.random` stays uncalled. A deep-frozen input does not throw and equals its snapshot after the call. | P2M42 to P2M45 |
| CW8 Seeds vary | The 25 seeds give 2 or more distinct grids on `VOCAB_8`. Two different titles may give equal crosswords, so the test checks the set only. | P2M28 |
| CW9 Hostile | `HOSTILE` does not throw. Every entry word is `STAR`, `PLANET`, or `MOON`. Each of them appears at most once. `  star  ` gives `STAR`. The clue of `STAR` is the definition of the first `STAR` item. CW1, CW2, and CW4 hold on the result. One-word vocabularies `valueOf` and `toString` give the entries `VALUEOF` and `TOSTRING`. A 200-letter word alone does not throw and gives a rectangle. | P2M46 to P2M49 |
| CW10 Scale | `VOCAB_500` does not throw, CW1 and CW2 hold, and the call ends inside the default test timeout. The test sets no custom timeout. | A loop or blow-up |
| CW11 Unicode seed | For each seed of P2-D8, two calls give equal grids and do not throw. | P2M5 |

File 3: `word-search-generator.test.ts`. Loop tests run on `VOCAB_8` and `VOCAB_15` for every seed of `SEEDS`.

| Group | Asserts | Falsified by |
|---|---|---|
| WS0 Helper control | In a hand-written 3 by 3 grid, `findForward` finds `CAT` across and `ART` down. It does not find `TAC` (reversed) or a word that lies on the diagonal. | A vacuous helper |
| WS1 Shape | The default grid has 15 rows of 15 cells. Each cell is one letter A to Z. `gridSize` 10 gives 10 by 10. `gridSize` 1 gives 1 by 1. `gridSize` 0 gives `grid: []` and `words: []`. | P2M30, P2M31, P2M37, P2M38 |
| WS2 Words read forward | Every entry of `words` passes `findForward` on the grid. This runs at size 15 and at size 10 with `VOCAB_8`. | P2M32 to P2M35 |
| WS3 The `words` list | Every entry is an eligible upper-case word of the input, and no entry repeats. `VOCAB_8` gives 5 or more entries on every seed. `VOCAB_8` plus `extraordinary` at `gridSize` 10 leaves `EXTRAORDINARY` out of `words`, and the grid stays 10 by 10. A 200-letter word at the default size is absent. The test does not assert that other skipped words are absent from the grid, because filler can spell them. | P2M36 |
| WS4 Filler | Each grid holds 10 or more distinct letters. | P2M40 |
| WS5 Determinism and seeds | Equal output for two calls, for a deep clone of the input, and for the sequence A, B, A. Equal output under two fake system times. A throwing spy on `Math.random` stays uncalled. A deep-frozen input does not throw and equals its snapshot after the call. The pairs (`lesson-a`, `lesson-b`) and (`''`, `x`) give different grids. The 25 seeds give 20 or more distinct grids. | P2M39, P2M42 to P2M45 |
| WS6 Empty and tiny | Empty and all-skipped vocabularies return a 15 by 15 grid of letters and `words: []`. `planet` alone gives `words` equal to `['PLANET']`, and it reads forward. One-word vocabularies `valueOf` and `toString` give `['VALUEOF']` and `['TOSTRING']`. | P2M41, P2M49 |
| WS7 Hostile | `HOSTILE` does not throw. Every entry of `words` is `STAR`, `PLANET`, or `MOON`, at most once. `  star  ` gives `STAR`. WS1 and WS2 hold on the result. | P2M46 to P2M48 |
| WS8 Scale | `VOCAB_500` does not throw, WS1 and WS2 hold, and the call ends inside the default test timeout. | A loop or blow-up |
| WS9 Unicode seed | For each seed of P2-D8, two calls give equal grids and do not throw. Two different Thai-block titles give different grids, because the filler differs over 150 or more cells. | P2M5 |

### 5.4 Red proof protocol and mutants

No module exists at Red, so the tests cannot run against product code. The Red role proves them against a scratch reference. Everything below lives outside the repo, for example in `~/.cache/alc-p2-red/`. Symlink `node_modules` there. Copy only `vitest.config.ts`, `vitest.setup.ts`, `vitest.global-teardown.ts`, `tsconfig.json`, `package.json`, `lib/workbook-schema.ts`, the new tests, and the reference modules. The reference never enters the repo. The Green role writes its own implementation from the spec and the tests and does not use the reference.

1. The Red role writes the five new files in the repo.
2. The Red role writes a scratch reference of the three modules. `GREEN_TEST_COMMAND` run in the scratch copy exits 0 (`reference_exit: 0` in the log). A test that the reference cannot pass is a test bug that Red fixes now.
3. The Red log records labeled values from the reference: `observed_min_entries`, `observed_mean_entries` (for `VOCAB_8`), `observed_min_words_ws`, `observed_distinct_grids_crossword`, `observed_distinct_grids_wordsearch`, `observed_max_width_15`, and `observed_max_height_15`. The floors of CW3 and WS3 hold with a margin of 1 or more.
4. The Red role applies each mutant below to the scratch reference. A script in the scratch directory does this in ONE heavy-run job. The log holds one row per mutant: the id, the first failing group, and a non-zero exit code. A mutant that survives means Red sharpens a test in the same round.
5. In the repo, `RED_TEST_COMMAND` exits non-zero. Each file fails at file level on the unresolved import of one of the three new modules. No test runs.

| Id | Module | Mutant | First failing group |
|---|---|---|---|
| P2M1 | seeded-random | `hashString` returns a constant | SR5 |
| P2M2 | seeded-random | `hashString` returns a signed integer (no `>>> 0`) | SR5 (vector `a`) |
| P2M3 | seeded-random | `hashString` reads only the first 8 code units | SR5 (long pair) |
| P2M4 | seeded-random | `hashString` sums the code units | SR5 (`ab`, `ba`) |
| P2M5 | seeded-random | `hashString` drops non-ASCII characters first | SR6 |
| P2M6 | seeded-random | `hashString` masks each code unit to 7 bits | SR6 (`caf` plus U+00E9, `cafi`) |
| P2M7 | seeded-random | `hashString` keeps only the first code unit of each code point | SR6 (emoji pair) |
| P2M8 | seeded-random | `mulberry32` has one wrong constant | SR4 |
| P2M9 | seeded-random | `mulberry32` returns an unscaled integer | SR3 |
| P2M10 | seeded-random | `mulberry32` returns a constant | SR3 |
| P2M11 | seeded-random | `mulberry32` keeps its state at module level | SR1 |
| P2M12 | seeded-random | `mulberry32` ignores its seed | SR2 |
| P2M13 | crossword | A word may overwrite a different letter | CW2 |
| P2M14 | crossword | No check of the cells beside a new word | CW2 |
| P2M15 | crossword | No check of the cells before and after a new word | CW2 |
| P2M16 | crossword | The grid is not cropped | CW1 |
| P2M17 | crossword | `width` is 1 too large and the grid is unchanged | CW1 |
| P2M18 | crossword | The clue is cut at 59 | CW5 |
| P2M19 | crossword | The clue is cut at 61 | CW5 |
| P2M20 | crossword | The clue is not cut | CW5 |
| P2M21 | crossword | The clue comes from `thai_definition` | CW5 |
| P2M22 | crossword | The clue is trimmed or HTML-escaped | CW5 |
| P2M23 | crossword | Numbers start at 0, or each direction counts alone | CW2 |
| P2M24 | crossword | The across and down lists are swapped | CW2 |
| P2M25 | crossword | A word that cannot interlock is placed apart | CW4 |
| P2M26 | crossword | The lists name every input word, placed or not | CW6, CW2 |
| P2M27 | crossword | The first input word goes first, not the longest | CW3 |
| P2M28 | crossword | The seed is ignored | CW8 |
| P2M29 | crossword | Empty input throws | CW6 |
| P2M30 | word search | The filler is lowercase | WS1 |
| P2M31 | word search | The filler can hold a character outside A to Z | WS1 |
| P2M32 | word search | A word is placed on a diagonal | WS2 |
| P2M33 | word search | A word is placed reversed | WS2 |
| P2M34 | word search | A word may overwrite a different letter | WS2 |
| P2M35 | word search | A word may run off the grid | WS2 |
| P2M36 | word search | `words` holds every eligible word, placed or not | WS3 |
| P2M37 | word search | `gridSize` is ignored | WS1 |
| P2M38 | word search | The grid has 1 row too many | WS1 |
| P2M39 | word search | The seed is ignored | WS5 |
| P2M40 | word search | The filler is one constant letter | WS4 |
| P2M41 | word search | Empty input returns `grid: []` or throws | WS6 |
| P2M42 | all | The code calls `Math.random` | CW7, WS5, SR7 |
| P2M43 | both generators | The code seeds from `Date.now` | CW7, WS5 |
| P2M44 | both generators | `vocabulary.sort()` runs in place | CW7, WS5 |
| P2M45 | both generators | The PRNG state lives at module level | CW7, WS5 |
| P2M46 | both generators | Duplicates stay | CW9, WS7 |
| P2M47 | both generators | A word with a non-letter character is not skipped | CW9, WS7 |
| P2M48 | both generators | `trim()` is missing | CW9, WS7 |
| P2M49 | both generators | Words are keys of a plain object (`valueOf` and `toString` break) | CW9, WS6 |

### 5.5 Commands and gates

`RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` (each in ONE `HEAVY` wrapper; "No test files found" is not a valid result):

```
cd dashboard && CI=true npx vitest run lib/activities/__tests__/seeded-random.test.ts lib/activities/__tests__/crossword-generator.test.ts lib/activities/__tests__/word-search-generator.test.ts --maxWorkers=1
```

Inner loop for the Red and Green roles (the tests read no file, so `--changed` tracks them):

```
cd dashboard && npx vitest run --changed <role_base_sha> lib/activities/__tests__/<each named test file> --maxWorkers=1
```

Phase 2 artifact checks (run in `dashboard/`):

```
RANDOM_GREP:         grep -rn -E -e 'Math\.random' -e 'Date\.now' -e 'new Date' -e 'performance\.now' -e 'crypto\.' lib/activities --include='*.ts' --exclude-dir=__tests__
RANDOM_GREP_CONTROL: grep -rn -E -e 'Math\.random' lib/activities --include='*.ts'
SKIP_GREP:           grep -rn -E -e '\.skip' -e '\.todo' -e 'skipIf' -e '\.only' -e 'it\.fails' lib/activities/__tests__
ASCII_GREP:          LC_ALL=C grep -rnP '[^\x00-\x7F]' lib/activities
THAI_GREP:           LC_ALL=C.UTF-8 grep -rnP '[\x{0E00}-\x{0E7F}]' lib/activities
```

`THAI_GREP` sets `LC_ALL=C.UTF-8`. Probe (2026-12-02): in the `C` locale, `grep -P` rejects the range with "code point value ... too large". A positive control with the bytes of U+0E01 matched under `C.UTF-8`.

- `RANDOM_GREP` passes with exit 1 and no output. A source comment that holds the text `Math.random` is a hit, so the Green role writes "no unseeded random source" in comments.
- `RANDOM_GREP_CONTROL` passes with exit 0, and every hit sits under `lib/activities/__tests__/`. The control proves the filter does not hide all hits (A7).
- `SKIP_GREP`, `ASCII_GREP`, and `THAI_GREP` pass with exit 1 and no output. Exit 2 (for example a missing folder) is never a pass.
- Probe (2026-12-02, run on `lib/exporters`, counts only): `--exclude-dir=__tests__` removed 33 of 33 `describe(` hits. `THAI_GREP` and `ASCII_GREP` matched a file known to hold Thai. All five commands parse. `lib/activities` does not exist yet, so each exits 2 at the role base.

| Gate | Passes when |
|---|---|
| Red gate | `RED_TEST_COMMAND` exits non-zero. All 3 files fail at file level on an unresolved import of `../seeded-random`, `../crossword-generator`, or `../word-search-generator`. No test runs. `PROJECT_TSC` exits non-zero and every error is TS2307 for one of those three paths. `SKIP_GREP`, `ASCII_GREP`, and `THAI_GREP` pass. `npx eslint <the 5 new files> --max-warnings 0` exits 0 (if a rule flags an unresolved import, the log names the rule). The scratch proof of 5.4 is complete: `reference_exit: 0`, the labeled values, and all 49 mutant rows non-zero. The Red role wrote no product file. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skip, and the log shows 3 passed files. `git diff --name-status <red_sha> <green_sha> -- dashboard/lib/activities/__tests__` shows no `M` or `D` line. It may show `A` lines for `*-gap.test.ts` files. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list, and `npx eslint <each file the phase adds> --max-warnings 0` exits 0. `PROJECT_TESTS` exits 0 with no `--exclude`. `PROJECT_COVERAGE` shows `line coverage of <file>: <n>` with n above 80 for `seeded-random.ts`, `crossword-generator.ts`, and `word-search-generator.ts`. `RANDOM_GREP` and `RANDOM_GREP_CONTROL` pass. |
| Closeout gate | The Green gate commands exit 0 on the head. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists only paths under `dashboard/lib/activities/`. So `templates/`, `template-renderer.ts`, `workbook-schema.ts`, `lesson-generator.ts`, `package.json`, and `package-lock.json` have no diff. `SKIP_GREP`, `ASCII_GREP`, and `THAI_GREP` pass. The manual record of 5.6 exists. |

`PROJECT_COVERAGE` also runs the full suite. Do not narrow it with a filter. The v8 text table lists a file under its folder row with the columns `% Stmts`, `% Branch`, `% Funcs`, `% Lines`. The role copies the `% Lines` value of the row that carries the file name. It does not match a bare digit (A3).

### 5.6 Fixtures, mocks, and live proof

- Fixtures are inline and synthetic (5.3). There is no mock. The only global spies are `Math.random` and the fake system time, restored after each test.
- Live proof on real data (Task 6 manual record). A scratch script outside the repo imports the real generators and `fixtures/grid-helpers.ts`. It runs both generators for every lesson file under `primary/` and `secondary/`. It reads only `lesson_title`, `vocabulary[].word`, and `vocabulary[].definition`. It never reads a `thai_*` field. It prints integers and ASCII paths and no lesson text. A non-Claude role never opens a lesson file. The script opens it.
- The record holds these labeled integers: `lessons_checked`, `crossword_invalid`, `wordsearch_invalid`, `reprint_mismatch`, `crossword_min_entries`, `crossword_max_width`, `crossword_max_height`, `wordsearch_min_words`, `eligible_words_total`, `skipped_words_total`.
  - `crossword_invalid` counts lessons where CW1, CW2, CW3, or CW4 fails. `wordsearch_invalid` counts lessons where WS1 or WS2 fails. `reprint_mismatch` counts lessons where two runs with the title seed differ.
  - Pass: all three counts are 0. The other labels inform Phase 3 (the print check needs a lesson with the largest grid) and do not gate.
- The Task 6 record also holds: the closeout diff check, the `RANDOM_GREP` result with its control, and the three coverage labels.

### 5.7 Intentionally red aggregate suite

While the Red window is open, `PROJECT_TESTS` runs with `--exclude 'lib/activities/__tests__/**'` and the log names the exclude. The Green gate removes it. `PROJECT_TSC` is red between Red and Green (TS2307). It is not part of `PROJECT_TESTS`. No other role relies on `PROJECT_TSC` until Green.

### 5.8 Artifact tests and live behavior tests

| Class | Phase 2 items |
|---|---|
| Live behavior | SR1 to SR7, CW1 to CW11, WS1 to WS9. They call the real functions. |
| Control | CW0 and WS0 prove the helpers. They are not behavior tests. |
| Compile-time | The typed binding of each generator (5.3). It fails only under `tsc`, never under vitest. The log must not call it a vitest result (A5). |
| Artifact | The five greps, the coverage rows, the diff checks, and the mutant table. They prove presence, scope, and test strength. They do not prove new behavior. |
| Real-data check | The Task 6 script. It proves the generators on 73 real vocabularies, not print quality. |

### 5.9 Architecture guardrails and changed-contract risks

- Phase 2 changes no print output. No template, renderer, schema, exporter, or `package.json` file changes. The closeout diff proves it.
- Phase 3 consumes this contract. It holds the export names, the `''` empty cell, the numbering rule, upper-case `word` and `words`, raw `clue` text, and the title as seed. A change after Phase 2 breaks the Phase 3 Red tests. The Phase 3 renderer passes `lesson_title` as the seed.
- The generators do not cap the grid size. The reference gives up to 17 by 17 for 15 words. The Green log records `observed` values of its own. The Phase 3 print check C3 must use the 15-word lesson.
- Two lessons can share a title (72 of 73 titles are unique). Same title and same vocabulary give the same puzzle. This is accepted.
- The generators import no file-system, DOM, or network module. They import `./seeded-random` and a type from `@/lib/workbook-schema`.

### 5.10 Anti-pattern coverage (Phase 2)

| ID | Defense |
|---|---|
| A3 | Clue lengths are exact integers (59, 60, 60, 60). Coverage uses the labeled value `line coverage of <file>: <n>`. The Task 6 record uses labeled integers. No check matches a bare digit. |
| A4 | Each loop test asserts its list is not empty. `SEEDS` holds 25 entries. CW0 and WS0 control the helpers with known good and bad grids. `words` and the entry counts have floors. `SKIP_GREP` finds no skipped test. The mutant table proves that the tests can fail. |
| A5 | No "deterministic" claim without the equal-output tests. The Red log says "tests fail at import, and a scratch reference passes them". It does not say "all tests pass". |
| A6 | No note says "valid crossword" beyond CW1 to CW4, or "fits the page". The page fit is a Phase 3 print check. |
| A7 | `RANDOM_GREP` excludes only the folder `__tests__`. `RANDOM_GREP_CONTROL` proves the pattern matches. No filter uses a bare English word. |
| A9 | No test reads `measure/tracks`. No test reads a file. |
| A2, A10 | Not applicable. A1 and A8 are retired. The catalog holds no A11 entry. |

### 5.11 Review applicability (Phase 2)

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | Plan evidence, the labeled values, and the Red log claims. It applies to every phase. |
| Security (B) | No | Pure functions with no input or output beyond arrays and strings. The escaping boundary is Phase 3 T3. |
| UX/API (C) | Narrow | The contract of 5.9: names, `''` marker, numbering rule, casing, and the `gridSize` rules. Phase 3 binds to them. |
| Adversarial | No separate role | The hostile rows (CW9, CW10, WS7, WS8, and the Unicode seeds) are in Red, and the mutant table proves them. |
| Browser | No | No rendered page. The Phase 3 print check covers print output. |

### 5.12 phase_base_sha capture point

The strategy role commits this file, `plan.md`, and `measure/runs/advanced_layout_component_customization_20260408/strategy-p2-0f1b7299.log` in one commit. The role base `0f1b7299` predates that commit, so it is not the phase base.

- Right after that commit lands, and before the Red role edits any file outside `measure/`, the orchestrator runs `git rev-parse HEAD`.
- The orchestrator writes the value into the Phase 2 heading of `plan.md` as `[phase_base_sha: <sha>]` and treats it as immutable.
- A later commit that touches only `measure/` does not change the rule. The value is the head just before the first edit outside `measure/`.
- Never embed `0f1b7299`.

## 6. Phase 3: Partials, renderer, and new activity templates (risk: high)

Task order: the byte-equality guard first, then true Red tests, then the split, then the renderer, then the partials, then the print check.

Red files and commands:

- Guard (passes at the base): `dashboard/__tests__/section-order-regression.test.ts` with `dashboard/__tests__/fixtures/section-order-lessons.ts` and `section-order-hashes.json`.
- True Red: `__tests__/section-order-renderer.test.ts` and `__tests__/section-order-activities.test.ts`.
- Pin (passes from the start): `lib/exporters/__tests__/section-order-ignored.test.ts`.
- `RED_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts __tests__/section-order-renderer.test.ts __tests__/section-order-activities.test.ts lib/exporters/__tests__/section-order-ignored.test.ts --maxWorkers=1`. The Red gate needs the renderer and activity files to fail and the guard and pin to pass.
- Name the files that read templates through `fs` in every inner-loop command.

### 6.1 Hash guard

- Cases: three fixtures (full, sparse, `section_order` absent) times primary, secondary, and primary with the `chibi-quest` look, plus `headerStrip` on the first lesson. Each case hashes the exact output string (UTF-8) with sha256.
- The JSON file is keyed `<fixture>/<variant>`. The test fails when a rendered case has no key or a key has no case (A4). Output must contain the lesson title, so an error string cannot match a stored hash.
- The role generates the hash file from unchanged templates and proves determinism: two generation runs in separate processes give equal files. The file is committed before any template change. `git diff --stat <phase_base_sha> -- dashboard/templates` lists 0 files at that commit.
- Guard mutants run in a scratch copy of the unsplit templates. Each one fails the matching hashes only:
  - A changed digit in a primary section icon: the primary and `chibi-quest` hashes fail. The secondary hashes stay green.
  - One extra space.
  - A deleted closing tag.
  - A text change inside a `{{#if chibi_quest}}` branch: only the `chibi-quest` hashes fail.
  - A text change inside a branch that only the full lesson reaches: the full hashes fail. The sparse hashes stay green.
- Green may not edit the hash file. The Red-to-Green diff of the hash file, the fixtures, and the guard test lists 0 files (A5, A6). If exact bytes prove unreachable, Green stops. It records the first differing offset and an ASCII-only window (never Thai), and the orchestrator decides. Nobody weakens the guard.

### 6.2 Handlebars facts (probed 2026-12-02 in a scratch call)

- A partial tag on its own line indents every partial line and changes bytes. The loop must call the partial inline (`{{#each lesson_sections}}...{{/each}}` with the partial tag inside it, no extra whitespace). Use `preventIndent` if needed. Each partial file keeps its original leading whitespace and trailing newline.
- A partial called with the entry as context makes `../flag` read the entry. A partial called with the lesson as context plus the hash `number=number` makes `../chibi_quest` read the lesson and `../number` read the section number. Inside `{{#each comprehension_questions}}`, `{{number}}` is the question number. The primary comprehension header therefore uses `{{../number}}`.
- The split is a byte-slicing script that uses the line ranges of the spec and never prints template text. Thai bytes then never enter a role context or a test file. The hash guard proves the result.

### 6.3 Renderer and activity tests (true Red)

| Group | Asserts | Falsified by |
|---|---|---|
| R1 Order and omission | `['read-the-article', 'comprehension-check']` renders those two lesson sections in that order. Unlisted sections are absent. Test by the heading element (`<h2 class="section-title">`), never by a bare word in the body (A3, A7). | `lesson_sections` ignores the field. Hidden-by-CSS sections. |
| R2 Numbers | The `section-icon` digits are 1 to k in order. A reversed full list gives 1 to 13. A listed section with empty content keeps its slot: with `key-vocabulary`, `comprehension-check` (no questions), and `short-answer` listed, `short-answer` carries 3 in both looks. The sparse fixture of the hash guard already pins how the empty section renders before the split. | The literal STEP digits kept. A skipped slot. |
| R3 Primary comprehension header | The fixture's first question has `number: 9`. The header number equals the section number in the default order (7) and in a list where the section is second (2). Neither equals 9. | `{{number}}` in the header (the F15 defect). |
| R4 Header and end pages | The header precedes every section. The end pages follow every section (primary: translation page; secondary: answer key, then translation), in the default, subset, and reversed renders. | An end page inside the loop. A header after the loop. |
| R5 Default titles | The 13 titles appear in order. The role extracts them for each look from the pre-split template with an ASCII-only script. | A dropped or swapped section. |
| R6 New types | `table.crossword-grid` and `table.word-search-grid` appear only when listed (default P3-D1). Control: a list that holds them does render them. | New types in the default order. |
| R7 Determinism and cache | Two renders are equal. After `clearTemplateCache()` a render is equal. With `process.cwd` pointed at a temp copy of `templates/`: under `NODE_ENV=development` a changed partial shows in the next render; under production it does not. | `Math.random`. A stale or always-fresh cache. |
| R8 Unknown id | An id outside the list throws an `Error` that names the id (default P3-D2). It never drops the section silently. | A silent drop. |
| R9 Partial files | `templates/partials/primary`, `secondary`, and `shared` hold exactly the expected file names, each not empty, no `.hbs` file. | A missing or extra file. |
| T1 Crossword partial | A table. `<td class="black">` for empty cells. Numbered entry cells. Across and down clue lists. | A missing black cell or list. |
| T2 Word search partial | A 15 by 15 table (count `tr` and `td` per row). The word list below it. | A grid of another size. |
| T3 Escaping | Hostile vocabulary (`<script>`, `&`, quotes) gives no live `<script>`, and the text round-trips. | A triple-stash in a new partial. |

- P3-D1 (default): the grid tables carry the classes `crossword-grid` and `word-search-grid`. The Red author may rename them, with a reason in the Red log. The pin test, the renderer tests, and the print check use the same names.
- P3-D2 (default, reversible): an unknown id at render time throws. The schema already rejects it at save time.
- Exporter pin: the standalone HTML output strings are equal with and without `section_order`. For SCORM, compare the sorted entry names and the contents of each extracted entry, not the zip bytes (precedent: `scorm-exporter.test.ts` Z4). The test copies a small local unzip helper. Neither output contains `crossword-grid` or `word-search-grid`. Control: the print renderer, given the same lesson, does contain `crossword-grid`.
- Renderer mutants follow the scratch-copy rule. Each one fails a named test:
  - The field is ignored.
  - The literal digits stay.
  - The primary header uses `{{number}}`.
  - The end pages sit inside the loop.
  - The header comes after the loop.
  - Unlisted sections stay in the output, hidden.
  - The new types render by default.
  - The partial cache goes stale.
  - The seed uses `Math.random`.
  - `<td class="black">` is missing.
  - The word list is missing.
  - The grid is 10 by 10.
  - A clue uses a triple-stash.

### 6.4 Print check (browser role, ONE heavy-run job)

Script: `dashboard/scripts/print-check-section-order.mjs`. The job starts `next dev -p <free port> -H 127.0.0.1`, runs the script, stops the server with a trap, and verifies the port is free. The script builds a temporary test project (e2e convention, `test-` prefix) and removes it after the run. Never leave the server running.

Every check prints `check:<name>: pass|fail`. The script exits non-zero on any fail.

| Check | Rule |
|---|---|
| C1 Order | After Paged.js finishes, the `.section-title` texts follow the `section_order` sequence (reordered subset plus the two new pages). |
| C2 One page per grid | Each grid table sits inside exactly one `.pagedjs_page`. No element in the grid wrapper carries `data-split-from` or `data-split-to`. Exactly one such table exists in `.pagedjs_pages`. |
| C3 No clipping | No grid is wider or taller than `.pagedjs_page_content`. |
| C4 No blank page | No `.pagedjs_page` has an empty content area. |
| C5 Numbers | The section numbers read 1 to k in order. |
| Control | A second load injects a style that makes a grid taller than the page area before Paged.js starts. C2 and C3 must report `fail`. The record shows `control: fail (expected)`. A pass on the control means the checks are vacuous (A4). |

The script saves a screenshot or PDF of the new pages to `measure/runs/advanced_layout_component_customization_20260408/`. Phase 4 runs the same script on the lesson that the builder saved.

### 6.5 Gates

| Gate | Passes when |
|---|---|
| Red gate | The renderer and activity files exit non-zero, no skip, and fail on assertions (the template still holds inline sections), not on a syntax error. The guard and the pin pass. The guard-mutant table is complete. The Red role wrote no product file. |
| Green gate | All four Red-command files exit 0, no skip. `PROJECT_TESTS` exits 0 with no `--exclude`. Lint and tsc as section 2. The guard, fixtures, hash file, and pin have no Red-to-Green diff. |
| Closeout gate | The Green gate holds on the head. The print check record exists (all checks `pass`, control `fail`). Artifact checks: the templates hold no `STEP` comment and each partial folder holds 13 files plus 2 shared files; `git diff --stat <phase_base_sha> -- dashboard/lib/exporters dashboard/lib/document-wrapper dashboard/lib/workbook-schema.ts dashboard/package.json` lists 0 files; a split report (line numbers and counts only) shows that each partial differs from its original block only in the section number lines and the primary comprehension header; the Thai grep finds 0 hits in new files. |

- Aggregate suite: while the Red window is open, `PROJECT_TESTS` runs with `--exclude` for the renderer and activity files. The guard and the pin stay in the run. The Green gate removes the excludes.
- Live versus artifact: the hash guard, R1 to R8, T1 to T3, and the print check are live behavior. R9, the split report, and the greps are artifact checks.
- Fixtures: `section-order-lessons.ts` holds the full, sparse, and absent lessons plus one reorder lesson (first question `number: 9`) and one hostile-vocabulary lesson. The first-question number differs from every section position that a test uses.

## 7. Phase 4: Section Builder UI (risk: medium)

Red: `cd dashboard && CI=true npx vitest run components/lesson-editor/__tests__/SectionBuilder.test.tsx --maxWorkers=1`. The first error is the unresolved `../SectionBuilder` module.

| Group | Asserts | Falsified by |
|---|---|---|
| UI1 Lists | The active list renders in the given order. With no `section_order`, it shows the 13 lesson ids (not 15). The palette shows the complement in canonical order (by default `crossword`, `word-search`). | Wrong default. A palette that overlaps the active list. |
| UI2 Drag | `dragstart`, `dragover`, and `drop` events (jsdom has no `DragEvent`, so a stub `dataTransfer` with `setData` and `getData`) reorder the list. A palette drop inserts at the drop position (the Red author pins before-the-target and records it). The test compares the exact `onChange` array, built by hand. | An append instead of an insert. A mutated prop array. |
| UI3 Trash | The trash button removes one card and calls `onChange` once with the new array. On a one-card list the card stays and `onChange` stays uncalled. A two-card list is the control. | A removable last card. |
| UI4 Reset | "Reset to default" calls `onChange` with exactly `undefined`, once. | `null`, `[]`, or the default list. |
| UI5 Foreign drop | A drop with no data, unknown data (`<script>`), or an id that is already active gives no `onChange`. | A drop handler without validation. |
| UI6 Hook | New file `components/lesson-editor/__tests__/useLessonEditor-section-order.test.tsx`, fake timers: a `section_order` change triggers one compile after 500 ms, none at 499 ms. Two changes inside 500 ms give one call, and the first request aborts. | A dependency list that omits the field. |
| UI7 Save route | New file `app/api/projects/[projectId]/lessons/[lessonId]/__tests__/route.test.ts`: a PUT with a valid `section_order` is readable back from the file. A PUT with an unknown id, a duplicate, or `[]` returns 400 and leaves the file unchanged. After "Reset", a PUT holds no `section_order` key. | A route that strips or accepts bad input. |

- Green gate: all Phase 4 test files exit 0, no skip. `PROJECT_TESTS` has no `--exclude`. Coverage of `SectionBuilder.tsx` is above 80 (labeled value in the Green log). Lint and tsc as section 2. `PROJECT_BUILD` exits 0.
- Closeout: the Green gate holds. `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json dashboard/lib/exporters dashboard/templates` lists 0 files (no DnD library; the templates stay as Phase 3 left them). The component has no `import` of a drag library (grep). The manual record exists.
- Aggregate suite: while the Red window is open, `PROJECT_TESTS` runs with `--exclude` for the open Red file.
- The browser record runs in one heavy-run job. A trap stops the dev server, and the role verifies the port is free. It holds five checks:
  1. A real pointer drag reorders the list.
  2. After Save and reload, the order persists.
  3. A Crossword from the palette, then save and compile, shows the crossword.
  4. The Phase 3 print check on the saved lesson passes, with its control.
  5. The digital export of that lesson equals the export without `section_order`.
- Say "not run" for a check that did not run (A6).
- Live versus artifact: UI1 to UI7 are live behavior in jsdom. Real drag, layout, and focus rings are proven only by the browser record. Keyboard reordering is not in the spec. A review finding on it goes to tech debt.
- Fixtures: a `section_order` prop array and a `dataTransfer` stub helper in the test file.

## 8. Review applicability and anti-pattern coverage

Review A (record and spec accuracy) applies to every phase. The table covers the other reviews.

| Phase | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|
| 1 | No | Narrow (exports, messages) | No | No |
| 2 | No (pure functions) | Narrow (the contract Phase 3 binds to, section 5.9) | No separate role (the hostile rows are in Red, section 5.11) | No |
| 3 | Narrow (escaping in the two new partials) | Yes (section numbering, partial contract) | Light (hostile vocabulary, one section, reversed list, empty content) | Yes (print check) |
| 4 | Narrow (save route rejects bad `section_order`) | Yes (builder behavior, last-card rule) | Light (foreign drops, rapid drags) | Yes (browser record) |

| Phase | A3 | A4 | A5 and A6 | A7 and A9 |
|---|---|---|---|---|
| 2 | Labeled coverage value. Clue lengths are exact integers. | Loop lists asserted not empty. Helper controls CW0 and WS0. Floors on entries and `words`. 49 mutants listed. | No "deterministic" claim without the equal-output tests. | The `Math.random` grep excludes only `__tests__` and has a control. No test reads `measure/tracks`. |
| 3 | Section numbers read from the `section-icon` text, not "any digit". Fixture numbers differ from positions. | The hash JSON and the case list match both ways. The print check has a control. Guard mutants exist. | "Byte-equal" is claimed only after the post-split hashes pass. Print claims need the check record. | Titles are found in heading elements, not in body text. |
| 4 | `onChange` arrays are built by hand, not read back from the component. | UI3 has a control. UI6 asserts no call at 499 ms. | The browser record says "not run" for a skipped check. | No path in a test names `measure/tracks`. |

A2 and A10 do not apply. A1 and A8 are retired. The file holds no A11 entry.

## 9. Defaults and open items for the orchestrator

1. P1-D3: amend the Phase 1 Task 4 line of `plan.md`. Default: the AI1 to AI4 rule of section 4.3 replaces the "embedded schema contains `section_order`" assertion.
2. P1-D5: write the two tech-debt rows (empty `responseJsonSchema`; omit `section_order` from the AI-facing schema when the converter is fixed).
3. Copy the command names of section 2 into `plan.md`.
4. P2-D1 to P2-D9, P3-D1, P3-D2: defaults. The orchestrator may reverse them before the Red role starts. P2-D3 pins the hash algorithm and the export names. P2-D2 pins the `''` empty cell that Phase 3 uses.
5. Commit this file and the strategy log, then capture `phase_base_sha` (section 1). For Phase 2 the strategy role commits, and section 5.12 gives the capture point.
6. Phase 2 tech-debt candidates for the orchestrator (this role may not edit `tech-debt.md`): (a) a `gridSize` that is negative, fractional, or NaN is not tested, and `new Array(-1)` would throw; (b) a clue cut can split a surrogate pair if a definition holds an emoji at character 60; (c) the generators have no grid-size cap, so a very large vocabulary prints a very large crossword. The renderer passes no `gridSize`, and real lessons hold 15 eligible words or fewer, so none of the three is wrong output today.
7. Phase 2 handoff to Phase 3: the Task 6 record gives `crossword_max_width` and `crossword_max_height` for the real lessons. The Phase 3 print-check fixture should use a lesson of that size.

## 10. Not tested here, and why

- Real drag, hit testing, and visual layout: jsdom has none. The Phase 4 browser record covers them.
- The live Gemini call: no key test exists. AI tests use a mock.
- Page-break quality beyond one page per grid: the print check covers the rules above only.
- The digital export with the new types: a non-goal. The pin test covers only "no change".
- Duplicate ids at render time: a non-goal. The schema rejects them.
- Exact grid layouts: Phase 2 pins the hash and the PRNG stream (SR4, SR5), not the placement. A change of the placement algorithm changes old puzzles. The tests accept any layout that meets CW1 to CW4. This is a known limit of "same title, same page" across code changes.
- Word positions in the output: `CrosswordGrid` and `WordSearchGrid` hold none. The tests read the grid instead (numbered cells, forward reading).
- Page fit and print quality of a grid: Phase 3 print check.
- A `gridSize` that is negative, fractional, or NaN, and an emoji at the clue cut: see section 9, item 6.
