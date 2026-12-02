# Test strategy: Advanced Layout & Component Customization

Track: `advanced_layout_component_customization_20260408`. Written 2026-12-02 at role base `015c76cb` (product source clean). The spec and plan are the versions of commits `bf746f25` and `015c76cb`. Runner: Vitest 5.1 in `dashboard/`. The Phase 2 refresh (section 5) was written 2026-12-02 at role base `0f1b7299`, after the Phase 1 checkpoint records. The Phase 3 refresh (section 6) was written 2026-12-02 at role base `85f6c01c`, after the Phase 2 checkpoint records.

The PM light gates apply (2026-12-02). Each phase gets one Red/Green round and one review pass. Only a wrong-output finding blocks a phase. All other findings go to `measure/tech-debt.md`. Match-the-Image is deferred. It has no test here, except one pin that rejects its id (SO3).

Section 4 covers Phase 1 in full. Section 5 covers Phase 2 in full. Section 6 covers Phase 3 in full. Section 7 outlines Phase 4. The strategy role refreshes the outline before its phase starts. No test count is pinned. Where this file says "the Red author chooses", the Red log records the choice.

## 1. phase_base_sha capture point

The orchestrator ordered this role not to commit (HEAD stays at `015c76cb` while another track is accepted). The orchestrator commits this file and `measure/runs/advanced_layout_component_customization_20260408/strategy-p1-015c76cb.log` later, by explicit path, with the message `measure(strategy): advanced layout test strategy (track_id: advanced_layout_component_customization_20260408)`.

- `015c76cb` is the role base. It predates the strategy commit, so it is not the phase base.
- Right after the strategy commit lands, and before Task 1 edits `dashboard/lib/workbook-schema.ts`, the orchestrator runs `git rev-parse HEAD`. It writes the value into the Phase 1 heading as `[phase_base_sha: <sha>]` and treats it as immutable.
- Phases 2 to 4 follow the same rule. The capture point is right after that phase's strategy refresh commit, or, when no refresh runs, right after the previous phase checkpoint commit. It is always before the first edit outside `measure/` in the new phase. Section 5.12 gives the Phase 2 point. Section 6.20 gives the Phase 3 point.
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
| 3 Partials and renderer | Renderer, activity, and print-rules tests fail on assertions at the base. The hash guard (first commit), the exporter pin, and five switched template-reading tests are guards that pass at the base (section 6). A scratch reference and a mutant table prove the tests. | high | Both print templates for every printed book change. A defect reaches the printer. Eight wrong-output classes (6.1). |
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
- The generators do not cap the grid size. The reference gives up to 17 by 17 for 15 words. The Green log records `observed` values of its own. The Phase 3 print check uses a main lesson and three stress lessons, because a Phase 3 probe found grids up to 37 by 17 and 18 by 35 (section 6.13).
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

Refreshed 2026-12-02 at role base `85f6c01c`. Phase 2 is accepted at checkpoint `89c421e6`. The Phase 2 records sit in `85f6c01c`. Phase 3 changes both print templates and `dashboard/lib/template-renderer.ts`. It adds 28 template files, one print check script, and the Phase 3 tests. The risk is high, because every printed book renders through the two templates. Section 6.1 names the wrong outputs that the tests must catch. Sections 6.2 and 6.3 hold probe facts and decisions. The orchestrator may reverse a decision in 6.3 before the Red role starts. No test count is pinned.

### 6.1 Risk and wrong-output classes

Phase 3 is not `critical`: it has no auth, no secret, no money, no database write, and no Thai byte moves (6.2).

| Class | Wrong output | Who sees it | Defense |
|---|---|---|---|
| W1 | A lesson without `section_order` prints one byte different. | Every printed book | Hash guard (6.6), real-lesson compare (6.7), existing golden tests of lesson 05 |
| W2 | A section prints a wrong number: the question number in the primary header, a skipped slot, or a kept digit. | Student, teacher | R2, R3, R12 |
| W3 | A crossword page prints its answers, a number sits on the wrong cell, or a clue prints its answer word. | Student | T1 |
| W4 | Clue text breaks the table or runs as markup. | Student | T3 |
| W5 | A grid clips or splits across pages on paper. | Student | Print check C2, C3, C6 (6.13) |
| W6 | New CSS adds transparency, and the PDF/X-1a file breaks. | Printer | PR2, PR3 |
| W7 | A hand-edited bad `section_order` prints a book with a section missing and no error. | Printer | R8, R8b |
| W8 | An answer key lists answers for a section that the book does not print. | Teacher | R13, AK1 to AK6 (6.8a) |

### 6.2 Probe facts (2026-12-02, HEAD `85f6c01c`, stdin or scratch calls, counts only)

- Each print template is a full HTML document with one `<style>` block in the head. `renderMultipleLessons` repeats the whole document for every lesson. A CSS edit in a template head therefore changes the bytes of every default render (P3-D5).
- Section ranges (spec lines): primary 1551 to 2379 and secondary 1189 to 1915. The line before each range is blank. The line after each range is blank. The end-page comment follows. Blocks are separated by one blank line. The ranges hold trailing spaces (primary 6 lines, secondary 4 lines) and no CRLF. The split must be byte exact.
- Thai: one line per template, in the translation header of the end page (primary line 2384, secondary line 1954). The 13 blocks hold 0 Thai characters. The heads and CSS hold 0. The partials will hold no Thai.
- Non-Thai non-ASCII characters sit in the moved blocks (primary 1 line, U+2013; secondary 37 lines, for example U+23F1 and U+2606). An ASCII grep is valid only for NEW files.
- The primary range has 21 distinct `if` and `unless` conditions, and the secondary range has 16. The conditions include `chibi_quest`, `@first`, `@index`, `images_*.length`, and the optional text fields. Only one `section-icon` sits inside an `each`: primary line 1939, inside `each comprehension_questions` and `if @first`. Every `@first` and `@index` sits inside its own `each`. One triple-stash `{{{sentence}}}` exists per template (vocabulary practice).
- Handlebars 4.7.10 (scratch probe). `{{#each lesson_sections}}{{> (lookup . "partial") @root number=number}}\n{{/each}}` works. Inside the partial, `{{../number}}` inside an `each` reads the section number and `{{number}}` reads the item. `../chibi_quest` reads the lesson. A partial tag alone on a line indents every partial line. An unknown partial throws `The partial <name> could not be found`. Trailing spaces in a partial stay. Zero sections give the header and the end page only.
- Recipe B reproduces the original separators. Each partial file holds the original block (with its leading comment line and indentation) and ends with exactly one newline. The loop sits at column 0 on two lines (`{{#each ...}}{{> ...}}` then `{{/each}}`). The loop body adds the second newline, so blocks join with one blank line, and the end-page comment follows at once. Recipe A (partial ends with a blank line, loop on one line, no newline before the end comment) also works. The hash guard decides.
- Answer keys (grep and line numbers only, 2026-12-02). The secondary template holds a per-lesson answer key page at lines 1917 to 1949. It is an end page outside the section range. It has three blocks that always print.
  - Multiple Choice: lines 1922 to 1929, field `mc_answers`.
  - Vocabulary Practice: lines 1931 to 1937, fields `vocab_match_answer_string` and `vocab_fill_answer_string`.
  - Sentence Practice: lines 1939 to 1947, field `sentence_order_answers`.
  
  Each block maps to one section id: `comprehension-check`, `vocabulary-practice`, and `sentence-practice`. The page has no short-answer block. The primary template holds no per-lesson key (0 hits). The four fields are lesson fields (`workbook-schema.ts` lines 127 to 130).
- The book answer key. `answerKeyEntry(lesson, n)` (`lib/document-wrapper/sections/answer-key.ts:12`) copies five lesson fields (the four above and `short_answer_hint`) and reads no section list. It returns `null` when no answer exists. The compile route calls it at line 98, and `lessonDocument` in `lib/print/print-export.ts` calls it at line 76. For primary books it is the only key. The compile route also builds teacher guide entries with the MC answers (default off). `generateAnswerKeySection` prints only what an entry holds.
- Existing tests that read marker text from `primary_template.html`, text that moves into partials: `chibi-quest-kit.test.ts:59`, `chibi-quest-page-flow.test.ts:172`, `chibi-quest-picture-keep.test.ts:106`, and `chibi-quest-step-names.test.ts:133`. `print-transparency.test.ts` scans the template for PDF/X rules, and the primary range holds 2 inline `style=` attributes. `print-fonts.test.ts` and `chibi-quest-hero-row-type.test.ts` read head CSS only, and the sections hold no `font-family`, so both stay valid. Each of these tests reads files with `fs`, so `--changed` does not track them.
- Existing golden tests compare lesson 05 of `content/primary/origins-3.2/print/golden/` byte for byte through `lessonDocument` (classic look). They stay in `PROJECT_TESTS`.
- Real lessons: 73 lesson files under `primary/` and `secondary/`. A scratch script rendered each with three variants (primary classic, primary `chibi-quest`, secondary). It printed 219 lines and 0 errors. Two runs gave the same digest. The script prints paths and hashes only.
- `WORKBOOKS_ROOT` overrides the project root in `lib/filesystem.ts:41`. The compile route returns JSON `{ html, lessonCount, totalLessons }` and reads `project.json` for `look`. The wrapper loads Paged.js from `unpkg.com`. `node_modules/pagedjs/dist/paged.polyfill.js` is installed. The precedent `lib/print/render.ts` sets `PagedConfig = { auto: false }`, calls `PagedPolyfill.preview()`, and `scripts/print/make-lesson-pdfs.ts` launches `chromium.launch({ channel: 'chrome' })`. `/usr/bin/google-chrome` exists. Port 3127 has no listener. The page is 210 by 285 mm with 20 mm margins, so the content box is 170 by 245 mm.
- `.section-icon` holds the number as text. No CSS counter draws a number in either look.
- Crossword size. The Phase 2 acceptance gives the real worst case: 17 by 18 by area, widest 19 by 10, tallest 16 by 19. The generator has no size cap. A scratch search used the 20 long words below. It tried the titles `Stress 1` to `Stress 400`. It found three grids: 37 by 17 (`Stress 126`), 18 by 35 (`Stress 254`), and 26 by 32 (`Stress 178`). A 15-word mix of normal lesson words gave up to 14 by 23 and 26 by 9. A fixed 8 mm cell clips at 22 columns (170 mm), so a fixed cell size can clip a grid.
  - Stress pool: `ELEPHANT`, `MOUNTAIN`, `BUTTERFLY`, `CHOCOLATE`, `ADVENTURE`, `TELESCOPE`, `UNIVERSE`, `VOLCANO`, `DINOSAUR`, `RAINBOW`, `LIGHTHOUSE`, `PLANET`, `JUNGLE`, `OCEAN`, `DESERT`, `GLACIER`, `HARVEST`, `LANTERN`, `COMPASS`, `TREASURE`.
- The word search is always 15 by 15 by default (120 mm at 8 mm cells). It fits.
- The measure-guard hook blocks a shell command that writes a file while no plan task is `[~]`. This role ran stdout-only probes after the block. A Red or Green role marks its own task `[~]` first.

### 6.3 Decisions (defaults, reversible before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P3-D1 | Class names: table classes `crossword-grid` and `word-search-grid`. Clue lists `crossword-clues-across` and `crossword-clues-down`. Word list `word-search-words`. Section titles `Crossword Puzzle` and `Word Search`, the same in both looks. The Red author may rename with a reason in the Red log. | The tests, the pin test, and the print check need one set of names. |
| P3-D2 | An id outside the 15 known ids throws an `Error` that names the id. The check uses an own-property-safe lookup (a `Set` or `Array.includes`, never a plain object). It runs before any HTML returns. | W7. The schema rejects the id at save time, but the compile route reads files from disk with no schema check. |
| P3-D3 | `section_order` states at render time: `undefined` and `null` give the default order. `[]` throws an `Error` that names `section_order`. A valid list renders in order. Duplicates are not tested (spec non-goal). | W7. A literal `[]` would print every lesson with no body and no error. |
| P3-D4 | Two fixture files. `section-order-lessons.ts` holds the guard lessons and the case table as data only (no renderer import). It is frozen at the guard commit. `section-order-render-lessons.ts` holds the renderer lessons. | A frozen file lets the closeout prove that the guard never changed. Data-only fixtures let scratch scripts render with any renderer copy. |
| P3-D5 | The grid CSS lives in one `<style>` element inside each shared partial. It never goes into a template head. | A head edit changes the bytes of every default render (6.2). The guard enforces it (P3G6). |
| P3-D6 | The printed crossword shows no letter in a white cell. A white cell holds its number or nothing. The clue lists print the number and the clue only, never the answer word. The spec has no answer key for the new pages. The renderer passes no letter to the crossword partial. The word search prints its letters and the word list. | W3. A crossword that prints its answers is wrong output. The spec shows numbered entry cells and black cells only. |
| P3-D7 | The renderer builds the crossword cells with the P2-D4 numbering rule. The tests recompute the numbers from the grid with an independent copy of the rule. | Handlebars cannot count. The test must not trust the renderer for the numbers. |
| P3-D8 | The `<!-- STEP n: ... -->` comments move into the partials verbatim, with their original digit. A comment names the original step. No test reads these comments to find sections. | One differing line per partial keeps the split report exact. The comment is not visible. |
| P3-D9 | Four existing tests read marker text out of `primary_template.html`, and `print-transparency.test.ts` scans it. The Red role adds `__tests__/fixtures/template-source.ts` (template text plus the partial files) and switches these five tests to it before the split. Only the read expression changes. | The plan Task 5 as written leaves `PROJECT_TESTS` red after the split. This amends it (6.4). |
| P3-D10 | The print check uses a scratch `WORKBOOKS_ROOT` for its temporary projects. It runs three projects: primary `chibi-quest`, primary `classic`, and secondary. Each project holds the main lesson and three stress lessons (6.13). | A crash cannot leave a `test-` project in the public `primary/` folder. The partials serve both print types and both looks. |
| P3-D11 | Phase 3 Red and Green are Claude routes (6.17). | A template line holds Thai, and the roles open templates. |
| P3-D12 | The split is a byte-slice script that uses the spec line ranges and prints counts only. The loop uses recipe B (6.2). | Thai and the trailing spaces never pass through a role context or a hand edit. |
| P3-D13 | Empty grids. When the crossword has `width` 0, the section prints its header and no table and no clue list. When the word search has `words` empty, it prints the header and no grid and no list. The section keeps its number slot. | A grid of filler letters with no word to find is wrong output. The header-only look matches the existing empty sections. |
| P3-D14 | The grid must fit the content box for any grid the generator makes from up to 20 words. In the spec, "fixed-width cells" means one equal cell size inside one grid. The renderer or the partial picks the cell size from the grid size. It may not clip, and it may not split a grid across pages. | W5. Real lessons stay below 20 columns today, but the generator has no cap (6.2). |
| P3-D15 | The real-lesson compare renders every lesson with three variants (primary classic, primary `chibi-quest`, secondary), whatever the folder of the lesson. | Cheap, and it reaches more branches. |
| P3-D16 | Green runs the print check and keeps iterating until it passes. The browser role of the review pass reruns it once and reads the screenshots. | The light gates allow one Red/Green round. A print defect found after Green would need a second round. |
| P3-D17 | The secondary per-lesson answer key page shows a block only when its section is printed: Multiple Choice for `comprehension-check`, Vocabulary Practice for `vocabulary-practice` (match and fill together), and Sentence Practice for `sentence-practice`. Without `section_order`, all three blocks show, as today. A listed section shows its block even when its answer data is empty, as the default does. The block order stays fixed (Multiple Choice, Vocabulary, Sentence), not the list order. When no block remains, the page and its `<!-- Answer Key -->` comment are omitted, with no forced page break. The translation page stays last. The primary template has no per-lesson key and does not change. | W8. A key that lists answers for a section that the book does not print is wrong output for a teacher. The key is keyed by the same section ids, and no schema or data change is needed. This amends spec line 42 (the answer key page is no longer fixed content). `spec.md` is not edited here. |
| P3-D18 | `answerKeyEntry(lesson, n)` leaves out the answers of a section that the lesson does not print: `mc_answers` for `comprehension-check`, the two vocabulary strings for `vocabulary-practice`, `sentence_order_answers` for `sentence-practice`, and `short_answer_hint` for `short-answer`. It returns `null` when no answer remains. `undefined`, `null`, and `[]` give today's entry (the renderer throws for `[]`). A non-empty list filters by membership. The default entry keeps today's shape. `generateAnswerKeySection`, the compile route, and `print-export.ts` do not change. | W8, for the book key and for the one key of a primary book. The fix needs no schema or data change. It is one exception to the spec non-goal "no change to the per-book wrapper sections" and to the closeout rule "no diff in `document-wrapper`": only `sections/answer-key.ts` may change. The teacher guide data (off by default) and the separate teacher's manual stay out (section 9, item 8). The orchestrator may reverse this row before the Red role starts. |

### 6.4 Plan lines amended (2026-12-02)

The orchestrator accepted this strategy. It ordered the strategy role to apply the amendments in the commit `measure(strategy): Phase 3 plan amendments`. Task states stay `[ ]`. The table names each line by its old position. The first version of this table called the print check "Task 7". That was a numbering error: the print check was the 9th line, and the partials task was the 7th.

| Plan line (old position) | Why it could not pass as written | Change |
|---|---|---|
| Guard (Task 1) | The fixtures could import the renderer, so scratch scripts could not reuse them. A multi-lesson render and the other header-strip renders were open. | Fixtures export data only. Cases: each lesson in three options, the full lesson with `headerStrip` in each option, and two `renderMultipleLessons` cases. The log gives `guard_keys`. The three files stay frozen after `guard_sha` (P3-D4). |
| Renderer tests (Task 2) | It says nothing on a bad `section_order` at render time, the book-level pages, or two lessons in one render. | Adds the throw rules (P3-D2, P3-D3), the book-level check, the no-shared-list check, and the composition check. |
| Activity tests (Task 3) | It does not forbid an answer leak. It pins no numbering, no seed, and no empty case. | Adds no letter in a white cell, no answer word in a clue, independent numbering, the generator seed, hostile clues, and an empty vocabulary (P3-D6, P3-D7, P3-D13). |
| New, after the exporter pin: answer-key tests | The plan had no task for the answer key filter. | New line for R13 and AK1 to AK6 (P3-D17, P3-D18). |
| New, after the answer-key tests: helper, switched tests, print-rules tests | The plan had no task for P3-D9 and for PR1 to PR3. | New line. |
| Split (Task 5) | Four existing tests read marker text from `primary_template.html`, and the split moves that text, so `PROJECT_TESTS` stays red. The line also said `{{number}}` for the primary comprehension header. Inside the `comprehension_questions` loop, `{{number}}` is the question number. That is the F15 defect. | The header uses `{{../number}}`. The split is a byte-slice script. The `STEP` comments move verbatim. The loop follows recipe B. The secondary key page follows P3-D17 (P3-D8, P3-D12, P3-D17). |
| Renderer (Task 6) | It does not say how a bad id, `[]`, the key blocks, and the cache clear behave. | Adds P3-D2, P3-D3, P3-D6, P3-D7, P3-D17, and P3-D18, a per-lesson list, and the `clearTemplateCache()` rule. |
| Partials (Task 7) | "Plain CSS in the style of the existing templates" allows a CSS edit in a template head, which breaks the byte guard. It does not forbid letters in the crossword. | CSS inside the partial, no letters, header-only empty grids, cells that fit the page, no triple-stash (P3-D5, P3-D6, P3-D13, P3-D14). |
| Gate task (Task 8) | It names four test groups and no real-lesson compare. | Names six test groups and `REAL_COMPARE`. |
| Print check (Task 9) | "Follow the e2e convention for a temporary test project" writes into the public `primary/` folder. One fixture lesson cannot show that wide and tall grids fit. | Scratch `WORKBOOKS_ROOT`, three projects, one main and three stress lessons, six signals, three controls, and Green runs it (P3-D10, P3-D14, P3-D16). The indented note stays. |

### 6.5 Order of work, commits, and files

| Step | Role | Commit | Files |
|---|---|---|---|
| 1 | Red | Guard commit (`guard_sha`) | `dashboard/__tests__/fixtures/section-order-lessons.ts`, `dashboard/__tests__/fixtures/section-order-hashes.json`, `dashboard/__tests__/section-order-regression.test.ts` |
| 2 | Red | Red commit (`red_sha`) | `dashboard/__tests__/fixtures/section-order-render-lessons.ts`, `dashboard/__tests__/fixtures/section-order-html.ts`, `dashboard/__tests__/fixtures/template-source.ts`, `dashboard/__tests__/section-order-renderer.test.ts`, `dashboard/__tests__/section-order-activities.test.ts`, `dashboard/__tests__/section-order-answer-key.test.ts`, `dashboard/__tests__/section-order-print-rules.test.ts`, `dashboard/lib/exporters/__tests__/section-order-ignored.test.ts`, and the five amended tests of P3-D9 |
| 3 | Green | Green commit | `dashboard/templates/primary_template.html`, `dashboard/templates/secondary_template.html`, `dashboard/templates/partials/**` (28 files), `dashboard/lib/template-renderer.ts`, `dashboard/lib/document-wrapper/sections/answer-key.ts` (P3-D18), `dashboard/scripts/print-check-section-order.mjs`; a new helper file under `dashboard/lib/` is allowed for the cell numbering and the answer-group map |
| 4 | Review pass | None | Review A, B, C in one pass, with the browser run (6.19) |
| 5 | Checkpoint | Task 8 record | Records only |

The guard commit lands first, with no template change before it. The three files of step 1 never change after the guard commit.

### 6.6 Hash guard (Task 1)

Files: the three of step 1 (6.5). The fixtures file exports data only: the lessons and the case table. The test renders each case, hashes the exact output string, and compares it with the JSON.

- Lessons. All text is English. No text is Thai.
  - `FULL` sets every optional field that the templates read, including the four answer fields of the secondary key (`mc_answers`, `vocab_match_answer_string`, `vocab_fill_answer_string`, `sentence_order_answers`). `article_images` hold the positions `hero`, `vocabulary`, `writing-prompt`, and `inline-para-1` to `inline-para-3`.
  - `FULL` has at least 3 paragraphs, 2 or more questions with options, and 2 or more items in every list. It has a legacy `article_image_url` string. It has `article_url` and `writing_practice_url`, so both QR codes render. It has `translation_paragraphs` and ASCII markers in `thai_definition`.
  - `SPARSE` holds the required fields only, an empty `comprehension_questions`, and no optional field.
  - `ABSENT` is a middle lesson with `section_order` set to `undefined` as an own property.
- Cases (the Red log gives `guard_keys`; this list is not a count): each lesson times `primary`, `secondary`, and `chibi-quest` (primary template with the look). `FULL` with `headerStrip` in each of those three. `renderMultipleLessons([FULL, SPARSE])` for primary and secondary with `firstLessonNumber` 12 and a `headerStrip`. The case table holds the key `<lesson>/<variant>` or `multi/<variant>`.
- Test rules. The test fails when a case has no key in the JSON or a key has no case (A4). It asserts that each output is longer than 10000 characters and holds the lesson title, so a thrown message cannot pass. It asserts that `ABSENT` renders equal to `ABSENT` without the key. A failure shows the key and two hex digests, never the HTML. The render order mixes the types (primary, secondary, chibi, primary) in one process, so a global partial clash shows.
- Generation. A scratch script outside the repo imports the case table, renders at the unchanged templates, and writes the JSON. Two runs in separate processes give equal files (`cmp`). The Red log gives `hash_file_sha256`. At the guard commit, `git diff --stat <phase_base_sha> -- dashboard/templates dashboard/lib/template-renderer.ts` lists 0 files. No test may rewrite the hash file.
- Branch proof. A scratch script copies the unsplit templates and injects an ASCII marker `<!--B:n-->` after every opening `if`, `unless`, `each`, and `with` tag and after every `else` in the section ranges. It renders every case with the marked copy. Every marker must appear in at least one output. The log gives `branch_total_primary`, `branch_hit_primary`, `branch_total_secondary`, and `branch_hit_secondary`, and the two totals equal their hits. A marker that stays unhit gets a new fixture lesson with its keys. The guard reaches only the branches that the fixtures reach, so this proof is the limit of the guard.
- Guard mutants run in a scratch copy of the unsplit tree (6.12). Each one must fail the matching keys only.
- Green may not edit the three files. If exact bytes prove unreachable, Green stops. It records the first differing offset and an ASCII-only window (never Thai). The orchestrator decides. Nobody weakens the guard.

### 6.7 Real-lesson byte compare

The guard covers synthetic lessons. This compare covers the 73 real lessons. It writes no lesson text anywhere.

- One scratch script (the probe `real-hash.ts` of 2026-12-02 is the model) renders every lesson file under `primary/` and `secondary/` with the three variants of P3-D15 through `renderLessonTemplate`. It prints `<path> <variant> <sha256> <length>` and the three labels `real_lesson_files`, `real_cases`, and `real_errors` on stderr. It never prints a lesson field.
- "Before" comes from `phase_base_sha`, never from a stored list. The job extracts `git archive <phase_base_sha> dashboard/lib dashboard/templates dashboard/package.json dashboard/tsconfig.json` into a scratch folder, links `node_modules`, and runs the script there with `cwd` set to that folder. "After" runs the same script in `dashboard/` at HEAD. Both runs read the same lesson files in one job, so no other track can move the input between them.
- Pass: `cmp before after` exits 0, `real_errors` is 0, `real_cases` equals 3 times `real_lesson_files`, `real_lesson_files` is more than 0, and a Thai grep of both outputs finds 0 hits. The log gives `real_mismatch` (the count of differing lines) and the two digests.
- Red runs it at the base (before equals after, and two runs agree) to prove the mechanism. Green runs it after the split. The checkpoint record runs it once more. Only the log holds the output: the repository keeps no list.

### 6.8 Renderer tests (true Red)

File: `dashboard/__tests__/section-order-renderer.test.ts`. The tests run in the default environment (jsdom). They read sections through `DOMParser` helpers in `fixtures/section-order-html.ts` (`parseDoc`, `sectionTitles`, `sectionNumbers`, `splitAnchors`). A title comes from `h2.section-title` inside `.workbook-container`, never from a word in the body (A7). A number comes from the `.section-icon` text (A3). No assertion compares or prints a template-sized string. Use `expect(flag, 'label').toBe(true)` or compare arrays and integers, as `chibi-quest-page-flow.test.ts` does. The 13 titles per look are literals, extracted from the unsplit template by an ASCII-only script.

Fixtures (`section-order-render-lessons.ts`):

- `REORDER`: first question `number: 9`, second `number: 4`. Content in every section. 15 eligible vocabulary words. No definition contains its own word. Title `Seed Title One`. It also holds the five answer fields with unique ASCII markers that appear nowhere else in the lesson (6.8a).
- `NO_QUESTIONS`: an empty `comprehension_questions`.
- `HOSTILE`: hostile definitions (6.9).
- `TITLE_PAIR`: two lessons that differ only by a trailing space in the title. The generator must give different grids for them.

| Group | Asserts | At base | Falsified by |
|---|---|---|---|
| R1 Order and omission | `['read-the-article','comprehension-check']` gives exactly those two titles in that order, in `classic`, `chibi-quest`, and secondary. Every other title is absent. A one-id list gives one title. The default order still gives 13 titles. | Subset rows fail. Default row passes. | P3R1, P3R7 |
| R2 Numbers | The icon numbers read 1 to k in order. A reversed full list gives 13 titles reversed and numbers 1 to 13. A list with the new types (`key-vocabulary`, `crossword`, `comprehension-check`, `word-search`, `short-answer`) gives 1 to 5. With `NO_QUESTIONS` and `['key-vocabulary','comprehension-check','short-answer']`, the icons read `[1, 3]` for primary (the header sits inside the question loop) and `[1, 2, 3]` for secondary. | Fails | P3R2, P3R3 |
| R3 Primary comprehension header | `REORDER` with the primary template in both looks: the header number equals the section number in the default order (7), in `['key-vocabulary','comprehension-check']` (2), and in `['comprehension-check']` (1). It never equals 9 or 4. | Subset rows fail. Default row passes. | P3R4 |
| R4 Header and end pages | `splitAnchors` finds the `</header>` end and the end-page start exactly once. The end-page start is the `<!-- Answer Key -->` comment when it exists, else the `<!-- Translation` comment. The head segment is equal across the default, subset, and reversed renders. The translation segment (from `<!-- Translation` to the end) is equal across them too, in both templates. The middle segments differ between the default and the reversed render (control). The answer key segment follows R13. | Control row fails. | P3R5, P3R6 |
| R5 Default titles | The default order gives the 13 literal titles in order for each look. | Passes | A dropped or swapped section |
| R6 New types | The default order has no `table.crossword-grid`, no `table.word-search-grid`, and neither title. A list with `crossword` gives one crossword table and no word search table. A list with `word-search` gives the reverse. A list with both gives both. | Control rows fail. | P3R8 |
| R7 Determinism and cache | Two renders are equal. `clearTemplateCache()` then a render is equal. In a temp copy of `templates/` (`process.cwd` mocked): first assert that the copy holds `partials/primary/before-you-read.html`. Under `NODE_ENV=development`, an appended ASCII marker in that partial shows in the next render. Under production, it does not show after a first render. After `clearTemplateCache()` with `cwd` restored, a render of `FULL` equals the guard hash of the same case. | The precondition fails. | P3R10, P3R11 |
| R8 Unknown ids | Each hostile list throws an `Error`, and the message holds the id: `intro`, `''`, `Before-You-Read`, `before_you_read`, `primary/before-you-read`, `shared/crossword`, `../shared/crossword`, `constructor`, `__proto__`, `toString`, `hasOwnProperty`, `1`. For `null` and `{}` members, the message holds `section_order`. A valid list with one bad id last still throws and returns no HTML. | Fails (no throw) | P3R12, P3R13 |
| R8b Absent and empty | `undefined` and `null` give the same string as the default render (compare as a boolean). `[]` throws an `Error` that names `section_order`. | `[]` row fails. | P3R14, P3R15 |
| R9 Partial files | `templates/partials/primary` and `secondary` each hold exactly the 13 `<id>.html` names. `shared` holds `crossword.html` and `word-search.html`. Each file is not empty, holds a `<section`, and holds no `<html`, `<body`, or `<style` tag (the shared files may hold one `<style>`). No `.hbs` file exists under `templates`. | Fails | A missing or extra file |
| R10 Book-level pages | Wrap two lesson renders (with and without a list) with `wrapWorkbookDocument` and every `include*` option on, plus glossary, answer key, and spelling data. Cut the lesson div from both. The remaining text is equal. Each of the markers `cover-page`, `section-glossary`, `section-answer-key`, `section-progress-tracker`, `section-spelling-practice`, and `section-certificate` appears. Both wraps get the same answer key data, so the wrapper is tested alone (AK1 to AK6 test the data builder). | Passes | P3R17 |
| R11 Two lessons, one call | In one `renderMultipleLessons` call, lesson 1 with a list and lesson 2 without gives the list titles and then 13 default titles. The swapped call gives the reverse. | Fails | P3R16 |
| R12 Composition | For each of the 15 ids, `[id]` renders a block (the middle segment) with number 1. For the default order, the reversed order, and three mixed lists (one with both new types), the middle segment equals the blocks joined in order, with the icon digit replaced by the slot number. Each list runs in both templates. | Fails | P3R18, P3R2 |

### 6.8a Answer-key filter tests (P3-D17, P3-D18)

File: `dashboard/__tests__/section-order-answer-key.test.ts` (default environment). `REORDER` holds the five answer fields with unique ASCII markers: `mc_answers` text `MCKEY-ONE`, `vocab_match_answer_string` `VMKEY 1-B`, `vocab_fill_answer_string` `VFKEY a-c`, `sentence_order_answers` sentence `SOKEY sentence`, and `short_answer_hint` `SAKEY hint`. The marker texts are unique, so a search finds only the key. `short_answer_hint` also prints in the short-answer section, so R13 never searches for `SAKEY`. Blocks come from `.answer-section h4`. Markers come from a search of the whole output (so a block hidden by CSS fails).

| Group | Asserts | At base | Falsified by |
|---|---|---|---|
| R13 Secondary key page | (a) Default order and no `section_order`: three blocks in order with their three markers. (b) `['read-the-article','comprehension-check']`: one block (Multiple Choice). The vocabulary and sentence markers appear nowhere in the output. (c) `['vocabulary-practice','sentence-practice']`: two blocks, and no MC marker anywhere. (d) `['sentence-practice']`: one block, and the other two markers are absent. (e) `['read-the-article','key-vocabulary','crossword']`: no `.answer-key` element, no `<!-- Answer Key -->` comment, none of the three markers, and the translation page is still last. (f) The reversed full list: three blocks in the fixed order (Multiple Choice, Vocabulary, Sentence). (g) `NO_QUESTIONS` with `['comprehension-check']` and an empty `mc_answers`: the Multiple Choice block still shows. (h) The primary template, both looks: no `.answer-key` element and no marker, in each of these lists. | Rows (a), (f), (h) pass. The others fail. | P3R31 to P3R36 |
| AK1 Default entry | `answerKeyEntry(REORDER, 3)` equals (`toStrictEqual`) the entry that today's function builds, written out in the test (the title `Lesson 3: <title>` and the five fields). `undefined` and `null` give the same entry. | Passes | P3R39 |
| AK2 Nothing left | `['read-the-article']` and `['key-vocabulary','crossword','word-search']` give `null`, although the lesson holds every answer field. A lesson with no answer field and no `section_order` still gives `null`. | Fails | P3R37, P3R40 |
| AK3 One group each | `['comprehension-check']` keeps `mcAnswers` only. `['vocabulary-practice']` keeps the two vocabulary strings only. `['sentence-practice']` keeps `sentenceOrderAnswers` only. `['short-answer']` keeps `shortAnswerHint` only. Each time, the other fields are `undefined` (compare booleans). The reversed full list keeps all five fields (equals the default). | Fails | P3R37, P3R38 |
| AK4 Book key | Two lessons: A lists `['comprehension-check']`, and B has no list. `generateAnswerKeySection` on the entries, built as the compile route builds them, holds the MC marker of A, all markers of B, and no vocabulary marker of A. A lesson with no remaining answer has no `ak-lesson-entry`. | Fails | P3R37, P3R40 |
| AK5 Print path | `lessonDocument` for `REORDER` with `['read-the-article']` holds no `section-answer-key` element and no marker. With `['comprehension-check']` it holds the MC marker only. (The existing golden tests of lesson 05 pin the default bytes.) | Fails | P3R37 |
| AK6 Bad input | `[]`, `['intro']`, `['constructor']`, and a non-array value do not throw in `answerKeyEntry`. `[]` and a non-array give the default entry. The unknown-only lists give `null`. (The renderer throws for them later: R8.) | Fails | P3R41 |

### 6.9 Activity partial tests

File: `dashboard/__tests__/section-order-activities.test.ts`. The helpers (`fixtures/section-order-html.ts`) read the grid cells through `DOMParser`, and hold an independent copy of the P2-D4 numbering (`numberedCells(grid)`). Each test calls `generateCrossword(vocabulary, lesson_title)` or `generateWordSearch(vocabulary, lesson_title)` itself and compares the page with that result. This also pins the seed.

| Group | Asserts | At base | Falsified by |
|---|---|---|---|
| T0 Helper controls | The cell reader returns the right cells for a hand-written table. It flags a white cell that holds a letter. `numberedCells` gives the known numbers for a hand-written `CAT` and `ART` grid. | Passes | A vacuous helper |
| T1 Crossword | `REORDER` with `['crossword']` in both looks and secondary. One `table.crossword-grid`. The row count equals `height` and every row has `width` cells. The `td.black` positions equal the positions of the `''` cells, and there is at least one. Every white cell text matches `^\d*$` (no letter). The map from cell to number equals `numberedCells(grid)`. The across list equals `clues_across` (number and clue text, in order), and the down list equals `clues_down`. Neither list is empty for the fixture. No clue item holds its answer word (case-insensitive). | Fails | P3R19 to P3R22 |
| T2 Word search | `['word-search']`. One `table.word-search-grid` with 15 `tr` and 15 `td` in each. Each cell is one upper-case letter, and the cells equal the generator grid. The `word-search-words` items equal `words` in order. A fixture word of 19 letters is eligible but unplaced and is absent from the list. The list follows the table in document order. | Fails | P3R24, P3R25 |
| T3 Escaping | `HOSTILE` with both new types. The definitions are `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `A & B "q" 'r'`, `</td></tr></table>`, and `{{>x}}`. The `script` element count and the count of elements with an `on*` attribute equal the default render of the same lesson. Each clue text equals the definition cut to 60 characters, character for character. The row and cell counts stay as the generator says. The literal `{{>x}}` prints. | Fails | P3R23 |
| T4 Seed and reprint | Two renders are equal. A throwing spy on `Math.random` stays uncalled. Two fake system times give equal output. `TITLE_PAIR` gives two different crosswords, and each equals its own generator call (a trim mutant fails). Two lessons with one title and different `lesson_number` give one crossword. | Fails | P3R26, P3R30 |
| T5 Empty vocabulary | `vocabulary: []` with both new types does not throw. Each section prints its header, has no table and no list, and keeps its number slot (the next section carries the next number). | Fails | P3R27 |

### 6.10 Print-rules test, template-source helper, and the five existing tests

File: `dashboard/__tests__/section-order-print-rules.test.ts`. It protects W6 for the files that the existing scans miss.

| Group | Asserts | At base | Falsified by |
|---|---|---|---|
| PR1 Files | The `templates/partials` folder exists and holds 28 files (the first assertion, so a missing folder fails on an assertion, not on `ENOENT`). | Fails | A missing folder |
| PR2 Print rules | Each partial file passes the rules of `print-transparency.test.ts` that apply to markup and CSS: no `rgba(`, no `opacity` other than 1, no `box-shadow` or `text-shadow`, no `filter`, no gradient, and no dashed or dotted rounded box with a background. The scan skips `@media screen` blocks as the existing test does. | Fails (PR1) | P3R28 |
| PR3 New files | The two shared partials are ASCII only (so no emoji and no symbol), hold no `{{{`, and hold no `<script`. | Fails (PR1) | P3R28, P3R29 |

`fixtures/template-source.ts` exports `readTemplateSource(type)`. It returns the template text, then the sorted partial files of `partials/<type>` and `partials/shared`, joined with a newline. When the partials folder is absent it returns the template text alone. The five tests switch only the read expression. The check: `git diff -U0 <phase_base_sha> -- <the five files>` shows 0 changed lines that hold `expect(`, `it(`, or `describe(`. These tests pass at the base and after the split.

### 6.11 Exporter pin test

File: `dashboard/lib/exporters/__tests__/section-order-ignored.test.ts`. It passes from the start and pins the non-goal. Fixtures are two English lessons (one with `section_order: ['crossword','word-search','read-the-article']`, one with a reversed subset) and the same lessons without the field. The test calls the real `generateStandaloneHtml` and `generateScormPackage`.

| Group | Asserts | Falsified by |
|---|---|---|
| E1 Standalone HTML | The output string with `section_order` equals the output without it (compare as a boolean), for one lesson and for two. | P3E1 |
| E2 SCORM | The sorted entry names equal. Each entry's content is `Buffer.equals` (the zip bytes are not compared, because the entries carry the current time). The test copies a small local unzip helper, as `scorm-exporter.test.ts` Z4 does. | P3E1 |
| E3 No new type | Neither output holds `crossword-grid`, `word-search-grid`, or `section_order`. Controls: the detector flags a synthetic string that holds `crossword-grid`, and a lesson with another title exports a different string. | P3E2, P3E3 |

The print renderer is the control for "the new types exist". R6 holds that control, because it fails at the base and this file must pass there.

### 6.12 Red proof protocol and mutants

All scratch work lives in `~/.cache/alc-p3-red/` (symlink `node_modules`). Nothing in it enters the repo. Run each batch in ONE heavy-run job.

1. Guard commit. The Red role writes the fixtures, the test, and the hash file. At the base, `GUARD_TEST_COMMAND` exits 0. The hash file comes from two equal runs. The branch proof is complete. The guard mutants P3G1 to P3G14 all exit non-zero, and each fails only the keys of its column.
2. Red commit. The Red role writes the rest and the helper, and switches the five tests. At the base, the groups marked "Fails" in 6.8 to 6.10 (and 6.8a) fail on assertions. The log lists the failing test names. The groups marked "Passes" pass. The pin file, the guard, and the five switched tests pass.
3. Reference. The Red role builds a scratch reference: the split (with the byte-slice script), the renderer change, the two shared partials, and the answer-key filter (the secondary template wrappers and `answerKeyEntry`). All six Red-command files and the five switched tests exit 0 in the scratch (`reference_exit: 0`). The real compare of the reference against the base gives `real_mismatch: 0`. The reference never enters the repo. The Green role writes its own renderer and partials, and may reuse the split script (a tool). The Red log gives its path and sha256.
4. Mutants on the reference. The log has one row per mutant: the id, the first failing test, and the exit code (non-zero). A surviving mutant means Red sharpens a test in the same round.
5. Red log labels: `guard_keys`, `hash_file_sha256`, the four `branch_*` labels, `real_lesson_files`, `real_cases`, `real_errors`, `reference_exit`, `mutant_rows`, `mutants_survived`.

Guard mutants (scratch copy of the unsplit tree):

| Id | Mutant | Fails |
|---|---|---|
| P3G1 | Primary: a digit in a section icon changes (3 to 9). | Primary, `chibi-quest`, both strip keys, `multi/primary`. Not secondary. |
| P3G2 | Secondary: one space is added to a line inside a section. | Secondary keys only. |
| P3G3 | Primary: a closing `</div>` inside a section is deleted. | Primary-family keys. |
| P3G4 | Primary: text inside a `{{#if chibi_quest}}` branch changes. | `chibi-quest` keys only. |
| P3G5 | Primary: text inside the `{{#if discussion_question}}` branch changes. | `FULL` keys. Not `SPARSE` keys. |
| P3G6 | Primary: one CSS rule is added to the head `<style>`. | Every primary-family key (kills P3-D5). |
| P3G7 | Primary: one space is added in the lesson header. | Every primary-family key. |
| P3G8 | Renderer: `id="lesson-${index}"` changes. | `multi/*` keys only. |
| P3G9 | Hash file: one key is deleted. | The key-set check. |
| P3G10 | Hash file: one extra key without a case. | The key-set check. |
| P3G11 | Hash file: two hashes are swapped. | Those two keys. |
| P3G12 | Fixtures: one word of `FULL` changes. | `FULL` keys. |
| P3G13 | Renderer: `headerStrip` is ignored. | The strip keys. |
| P3G14 | Secondary: text inside the Sentence Practice answer block changes. | Secondary keys only. |

Reference mutants:

| Id | Mutant | First failing group |
|---|---|---|
| P3R1 | `lesson_sections` always holds the default list. | R1 |
| P3R2 | The literal digits stay in the partials. | R2, R12 |
| P3R3 | The slot count skips a section with empty content. | R2 |
| P3R4 | The primary comprehension header uses `{{number}}`. | R3 |
| P3R5 | The end pages sit inside the loop. | R4 |
| P3R6 | The header renders after the loop. | R4 |
| P3R7 | Unlisted sections stay in the output, hidden by CSS. | R1 |
| P3R8 | The default list holds the two new ids. | R6, guard |
| P3R9 | Partial names have no type prefix (global clash). | Guard |
| P3R10 | Partials stay cached under `NODE_ENV=development`. | R7 |
| P3R11 | Partials are re-read in production, or `clearTemplateCache` leaves stale partials. | R7 |
| P3R12 | An unknown id is dropped silently. | R8 |
| P3R13 | The allow-list is a plain object (`constructor` passes). | R8 |
| P3R14 | `[]` renders a lesson with no sections. | R8b |
| P3R15 | `null` throws or renders nothing. | R8b |
| P3R16 | The section list is module state shared between lessons. | R11 |
| P3R17 | The answer key or wrapper reads `section_order`. | R10 |
| P3R18 | A section block differs by slot beyond the digit. | R12 |
| P3R19 | The crossword prints cell letters. | T1 |
| P3R20 | A clue list prints the answer word. | T1 |
| P3R21 | A number sits on the wrong cell (every cell of the entry, or from 0, or across and down swapped). | T1 |
| P3R22 | `td.black` is missing, or an empty cell prints white. | T1 |
| P3R23 | A clue prints through a triple-stash or a safe-string helper. | T3 |
| P3R24 | The word search grid is 10 by 10. | T2 |
| P3R25 | The word list is missing, or it holds unplaced words. | T2 |
| P3R26 | The seed is `Math.random`, a trimmed title, or `lesson_number`. | T4 |
| P3R27 | An empty vocabulary throws or prints a table. | T5 |
| P3R28 | A shared partial holds `rgba(` or a symbol character. | PR2, PR3 |
| P3R29 | A shared partial holds a triple-stash. | PR3 |
| P3R30 | The renderer seeds from `Date`. | T4 |
| P3R31 | The secondary key ignores the list (all three blocks always print). | R13 |
| P3R32 | The block-to-section map is wrong (for example, Sentence Practice follows `comprehension-check`). | R13 |
| P3R33 | The key page stays when no block remains (header only, forced page break). | R13 |
| P3R34 | The key block order follows the list order. | R13 |
| P3R35 | A removed block is hidden by CSS and stays in the output. | R13 |
| P3R36 | A listed section with empty answer data loses its block. | R13 |
| P3R37 | `answerKeyEntry` ignores `section_order`. | AK2, AK3 |
| P3R38 | `answerKeyEntry` maps `short-answer` to the wrong field, or keeps one unlisted group. | AK3 |
| P3R39 | `answerKeyEntry` changes the default entry (a new key, or `null` for an absent list). | AK1 |
| P3R40 | `answerKeyEntry` returns an empty entry object instead of `null` when nothing remains. | AK2, AK4 |
| P3R41 | `answerKeyEntry` throws on `[]` or on an unknown id. | AK6 |
| P3E1 | The standalone exporter drops a section when `section_order` is present. | E1, E2 |
| P3E2 | The SCORM exporter prints `crossword-grid` for a listed type. | E3 |
| P3E3 | The detector never flags (control). | E3 |

### 6.13 Print check (Green runs it, the browser role reruns it)

Script: `dashboard/scripts/print-check-section-order.mjs`. It is plain ESM and needs only `playwright-core` and `fetch`. It runs against a dev server, with the compiled workbook from the real compile route. Phase 4 reuses it with `--project <id> --lesson <id>` (it reads the saved `section_order` and checks the same signals, with no fixture projects).

Fixture set. The script holds English lesson JSON for four lessons, with `section_order` on each.

| Lesson | `section_order` | Crossword floor |
|---|---|---|
| `main` | A reordered subset with both new pages, for example `key-vocabulary`, `crossword`, `read-the-article`, `word-search`, `comprehension-check`, `short-answer` | 19 columns and 19 rows or more; if no title in 400 gives it, the role records the largest found |
| `wide` | `crossword`, `word-search` | 30 columns or more |
| `tall` | `crossword`, `word-search` | 30 rows or more |
| `big` | `crossword`, `word-search` | Area of 700 or more |

The role finds the titles with a scratch search over `Stress 1` to `Stress 400` and the stress pool of 6.2 (and a normal vocabulary for `main`). It writes the titles and vocabularies into the script. The script reads the real size from the page and logs `crossword_cols` and `crossword_rows` for each lesson. Definitions never contain their own word.

Job. ONE heavy-run job runs a scratch job script (`~/.cache/alc-p3-browser/print-job.sh`):

1. `ROOT` is a new folder under `~/.cache/`. The job makes `ROOT/primary` and `ROOT/secondary`. A trap removes `ROOT`.
2. In `dashboard/`, start `WORKBOOKS_ROOT=$ROOT setsid npx next dev -p 3127 -H 127.0.0.1` detached, with its log in `ROOT`. Keep the process group id.
3. Poll `GET /api/projects` until it answers (about 180 s at most).
4. Run `node scripts/print-check-section-order.mjs --base-url http://127.0.0.1:3127 --workbooks-root $ROOT --paged node_modules/pagedjs/dist/paged.polyfill.js --out <the runs folder>`. The script writes three projects (primary `chibi-quest`, primary `classic`, secondary) with `project.json` and one lesson file per lesson (`content_<name>_workbook.json`). It removes them in `finally`.
5. The trap kills the process group and waits. It then runs `ss -ltn` and prints `port_3127_closed: yes` or `no`. The job exits with the script exit code. `no` is a fail.

The script serves the compiled HTML to Chrome (`chromium.launch({ channel: 'chrome' })`) with `page.setContent`. It routes `**/unpkg.com/pagedjs/**` to the local polyfill file, sets `PagedConfig = { auto: false }` before load, and awaits `PagedPolyfill.preview()` and `document.fonts.ready`. Every check prints `check:<project>:<lesson>:<name>: pass|fail` and a labeled value. The script exits non-zero on any fail.

Pass signals (every one is needed; "Paged.js finished" and "a screenshot exists" count for nothing):

| Check | Rule |
|---|---|
| C1 Order | The `.section-title` texts inside the lesson follow the expected list for the look. Unlisted titles are absent. |
| C2 One page per grid | The grid table of each new type is inside exactly one `.pagedjs_page`. No ancestor of the table up to the page carries `data-split-from` or `data-split-to`. Exactly one such table exists in `.pagedjs_pages` per lesson and type. |
| C3 No clipping | The table rectangle sits inside the `.pagedjs_page_content` rectangle on both axes (0.5 px tolerance). The log gives `grid_w_mm`, `grid_h_mm`, `content_w_mm`, and `content_h_mm`. |
| C4 No blank page | Each page from the lesson header page to the translation page has visible content (text, `img`, `svg`, or `table`). |
| C5 Numbers | The `.section-icon` texts read 1 to k in order (with the primary header rule of R2 for a section with no content). |
| C6 Header with grid | The section header and its grid table sit on one `.pagedjs_page`. |

Controls (a control that passes means the checks are vacuous, A4). The script runs them on the `main` lesson of the first project and prints `control:<name>: fail (expected)`:

- K1: inject a style that makes grid cells 40 mm tall before Paged.js starts. C2, C3, and C6 must fail.
- K2: check C1 and C5 against the reversed expected list. Both must fail.
- K3: inject an empty block with a forced page break before the translation page. C4 must fail.

Artifacts. The script saves a PNG screenshot of each page that holds a new grid. It does this for the `main` lesson of one project and for the `big` lesson of each project. It also saves a JSON summary. Both go into `measure/runs/advanced_layout_component_customization_20260408/` with the prefix `print-check-p3-`. The images show synthetic English text only. The record keeps `pages_total`, `checks_failed`, and `controls_failed_as_expected`.

### 6.14 Commands and gates

Command names in `plan.md` `## Gate commands` hold the values. Each runs in ONE `HEAVY` wrapper.

- `GUARD_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts --maxWorkers=1`. It passes at the Phase 3 base and after the split.
- `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/section-order-regression.test.ts __tests__/section-order-renderer.test.ts __tests__/section-order-activities.test.ts __tests__/section-order-answer-key.test.ts __tests__/section-order-print-rules.test.ts lib/exporters/__tests__/section-order-ignored.test.ts --maxWorkers=1`.
- Inner loop: `cd dashboard && npx vitest run --changed <role_base_sha> <named files> --maxWorkers=1`. Every Phase 3 test reads a file (templates, partials, or the hash JSON), so `--changed` does not track them. Name the six Red-command files and each file that `P3_AFFECTED_TESTS` lists.
- `P3_AFFECTED_TESTS`: `grep -rl -e 'template-renderer' -e 'primary_template' -e 'secondary_template' -e 'lessonDocument' -e 'print-export' -e 'workbook-document-wrapper' __tests__ lib --include='*.test.ts' --include='*.test.tsx'`. A file that holds Thai (for example `template-renderer.test.ts`) is run, never opened, by a non-Claude role.
- While the Red window is open, `PROJECT_TESTS` runs with `--exclude` for the renderer, activity, answer-key, and print-rules files, and the log names the excludes. The guard, the pin, and the five switched tests stay in the run. The Green gate removes the excludes.
- `PROJECT_TSC` exits 0 at the Red base (the Red files import only existing modules). `PROJECT_LINT` equals the base list, and `npx eslint <each added file> --max-warnings 0` exits 0, with the five switched tests included (none is in the base list).
- No coverage floor applies to Phase 3.

Artifact checks (run in `dashboard/`):

```
STEP_GREP:        grep -rn 'STEP [0-9]' templates/primary_template.html templates/secondary_template.html
STEP_CONTROL:     grep -rln 'STEP [0-9]' templates/partials
TRIPLE_GREP:      grep -rn '{{{' templates/partials/shared
TRIPLE_CONTROL:   grep -rn '{{{' templates/partials/primary templates/partials/secondary
RANDOM_GREP_P3:   grep -n -E -e 'Math\.random' -e 'Date\.now' -e 'new Date' -e 'performance\.now' -e 'crypto\.' lib/template-renderer.ts
RANDOM_CONTROL:   grep -n 'Math.random' __tests__/section-order-activities.test.ts
SKIP_GREP_P3:     grep -rn -E -e '\.skip' -e '\.todo' -e 'skipIf' -e '\.only' -e 'it\.fails' __tests__/section-order-regression.test.ts __tests__/section-order-renderer.test.ts __tests__/section-order-activities.test.ts __tests__/section-order-answer-key.test.ts __tests__/section-order-print-rules.test.ts lib/exporters/__tests__/section-order-ignored.test.ts
THAI_GREP_P3:     LC_ALL=C.UTF-8 grep -rnP '[\x{0E00}-\x{0E7F}]' templates/partials __tests__/section-order-*.ts __tests__/fixtures/section-order-* __tests__/fixtures/template-source.ts lib/exporters/__tests__/section-order-ignored.test.ts scripts/print-check-section-order.mjs lib/template-renderer.ts
THAI_CONTROL:     LC_ALL=C.UTF-8 grep -cP '[\x{0E00}-\x{0E7F}]' templates/primary_template.html templates/secondary_template.html
ASCII_GREP_P3:    LC_ALL=C grep -rnP '[^\x00-\x7F]' templates/partials/shared __tests__/section-order-*.ts __tests__/fixtures/section-order-* __tests__/fixtures/template-source.ts lib/exporters/__tests__/section-order-ignored.test.ts scripts/print-check-section-order.mjs
HBS_FIND:         find templates -name '*.hbs'
RESIDUE_CHECK:    git status --short -- primary secondary content
```

- `STEP_GREP`, `TRIPLE_GREP`, `RANDOM_GREP_P3`, `SKIP_GREP_P3`, `THAI_GREP_P3`, and `ASCII_GREP_P3` pass with exit 1 and no output. `HBS_FIND` and `RESIDUE_CHECK` print nothing. Exit 2 is never a pass.
- `STEP_CONTROL` exits 0 and lists 26 files. `TRIPLE_CONTROL` exits 0 with one hit per template. `RANDOM_CONTROL` exits 0. `THAI_CONTROL` prints a count of 1 for each template (the end-page line stays, and the pattern works). The controls prove the filters match (A7).
- The templates keep their one Thai line each. A changed count fails the Thai text rule of the spec.

| Gate | Passes when |
|---|---|
| Red gate | The guard commit exists first, and `git diff --stat <phase_base_sha> -- dashboard/templates dashboard/lib/template-renderer.ts` lists 0 files at that commit. At the base, `GUARD_TEST_COMMAND` exits 0, the guard mutants and the branch proof are complete (6.6, 6.12), and the pin file and the five switched tests pass. The renderer, activity, answer-key, and print-rules groups marked "Fails" fail on assertions, with no skip, and no syntax or import error. `reference_exit` is 0, the real compare of the reference gives `real_mismatch: 0`, and every mutant row is non-zero. `PROJECT_TSC` exits 0. `SKIP_GREP_P3`, `THAI_GREP_P3`, and `ASCII_GREP_P3` pass. The Red role wrote no product file. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skip. `PROJECT_TESTS` exits 0 with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list, and eslint on each added file exits 0. The real compare gives `real_mismatch: 0`. The split report (below) holds. The print check passes with its controls and `port_3127_closed: yes`. The artifact checks pass. No Red-written file changed between the Red commit and the Green commit (`git diff --name-status <red_sha> <green_sha>` lists no `M` or `D` for them), and the guard files have no diff since `guard_sha`. |
| Closeout gate | The Green gate commands exit 0 on the head. The print check record exists. `git diff --name-status <phase_base_sha> HEAD -- dashboard` lists only the paths of 6.5 (`A` for new files, `M` for the two templates, `template-renderer.ts`, `dashboard/lib/document-wrapper/sections/answer-key.ts`, and the five switched tests). `git diff --name-only <phase_base_sha> HEAD -- dashboard/lib/document-wrapper` lists only `dashboard/lib/document-wrapper/sections/answer-key.ts`. `git diff --stat <phase_base_sha> HEAD -- dashboard/package.json dashboard/package-lock.json dashboard/lib/workbook-schema.ts dashboard/lib/lesson-generator.ts dashboard/templates/digital dashboard/lib/exporters/html-exporter.ts dashboard/lib/exporters/scorm-exporter.ts dashboard/lib/exporters/shared-styles.ts` lists 0 files. `git diff --name-status <phase_base_sha> HEAD -- dashboard/lib/activities` shows no `M` or `D`. The manual record exists. |

Split report (a scratch script that prints labeled integers only). For each of the 26 partials, compare it with its block in `git show <phase_base_sha>:dashboard/templates/<type>_template.html` (the spec line ranges), ignoring the trailing newlines. Labels and expected values:

- `split_partials_checked` is 26.
- `split_partials_one_line_diff` is 26. The one differing line is the `section-icon` line.
- `split_partials_other_diff` is 0.
- `template_head_equal` is 1. The head, up to the line before the range, equals the base bytes.
- `template_tail_equal` is 1. The translation page, from the `<!-- Translation` comment, equals the base bytes in both templates.
- `secondary_key_tag_only_diff` is 1. The secondary answer key region at HEAD equals the base region once the added `{{#if}}` and `{{/if}}` lines are removed (P3-D17). The primary template has no key region.

Aggregate suite: the Red window exclude is the only intended red state. `PROJECT_TSC` stays green throughout.

Manual record (Task 8) holds these items:

1. The guard result with `guard_keys`, `hash_file_sha256`, and the four `branch_*` labels.
2. The real compare labels: `real_lesson_files`, `real_cases`, `real_errors`, and `real_mismatch`.
3. The split report labels.
4. The print check labels for each project and lesson (`crossword_cols`, `crossword_rows`, `grid_w_mm`, `grid_h_mm`, `checks_failed`, `controls_failed_as_expected`) and `port_3127_closed`, with the screenshot paths. A check that did not run says "not run".
5. The artifact greps with their controls, and the scope diff checks.
6. The plan amendments of 6.4 (done in the amendment commit) and the two spec lines that the orchestrator aligned, if it did.
7. The tech-debt candidates of section 9 item 8.

### 6.15 Fixtures, mocks, live proof, and artifact tests

- Fixtures are English and synthetic, in the two files of P3-D4 and the print script. No role reads lesson JSON for a test. Only the real compare script opens lesson files, and it prints paths and hashes.
- The only mocks are `process.cwd` and `NODE_ENV` (R7), `Math.random` and fake time (T4), and the cwd of the temp copy. They restore after each test.
- Live behavior: the guard, R1 to R13, AK1 to AK6, T1 to T5, E1 to E3, PR1 to PR3, and the print check. Artifact checks: R9, the split report, the greps, and the mutant table. The real compare is a live check of 73 lessons. It proves bytes, not print quality.
- The browser record is the only proof of page fit. Claims about the look need the screenshots (A6).

### 6.16 Architecture guardrails and changed-contract risks

- The Handlebars registry is global. Names carry the prefix `primary/`, `secondary/`, and `shared/`. `clearTemplateCache()` must clear what the renderer registered, or R7 fails.
- `lesson_sections` holds `{ id, number, partial }`. The renderer keeps it per lesson, never at module level (R11).
- A template head and CSS never change in Phase 3 (P3-D5, P3G6). A new style goes into a shared partial.
- The five switched tests are a changed contract: they read the template plus the partials after the split. A new test that reads template text must use `readTemplateSource`.
- The exporters, the schema, `lesson-generator.ts`, and `document-wrapper` (except `sections/answer-key.ts`) have no diff. `section_order` reaches the renderer through the lesson object that the compile route reads from disk. The route runs no schema check, so P3-D2 and P3-D3 are the only guard at that point.
- The translation page always renders last. The secondary answer key page follows the list (P3-D17). The book answer key and the key of `lessonDocument` follow it too (P3-D18). R4, R13, and AK1 to AK6 pin this. `answerKeyEntry` is the one shared call site of the compile route and `print-export.ts`.
- `dashboard/AGENTS.md` says this Next.js has breaking changes. Phase 3 writes no Next.js app code: the dev server only serves the existing compile route. A role that edits anything under `dashboard/app/` reads the matching guide in `dashboard/node_modules/next/dist/docs/` first.
- Stage by explicit path. `next dev` writes untracked `dashboard/AGENTS.md`. Never stage it or `dashboard/raw.json`.

### 6.17 Thai handling and routing (decision)

Decision P3-D11: Phase 3 Red and Green are Claude routes. Reason: both roles open the print templates, and one line in each template holds Thai (the translation header of the end page). A command that prints that line shows Thai to a non-Claude model.

- The split moves no Thai byte. The 13 blocks hold 0 Thai characters (6.2). The split is a byte-slice script that prints counts only. Hash, byte, and split-report checks verify it. No human or model reads the Thai line.
- All new files hold no Thai: the partials, the tests, the fixtures, the hash JSON, and the print script. `thai_definition` fixtures hold an ASCII marker.
- A test failure never prints a template. The tests compare hashes, booleans, arrays, and integers. This keeps Thai out of failure output on any route.
- A non-Claude role may run test commands, the artifact greps, and scripts that print counts or hashes. It never opens a template, a lesson file, or `template-renderer.test.ts` (it holds Thai), and it never runs `cat`, `sed`, or `git diff` on them without `--stat`. Its first command is the Thai filter of `AGENTS.md`.
- The review roles read tests, logs, the split report, and `git diff --stat`. A review that must read a partial or a template is a Claude route. The browser role is a Claude route because it reads screenshots.

### 6.18 Anti-pattern coverage (Phase 3)

| ID | Defense |
|---|---|
| A3 | Section numbers come from the `section-icon` text. Cell numbers are compared as a map from cell to integer, not as any digit on the page. The real compare uses labeled integers. `ABSENT` and the question number 9 differ from every slot that a test uses. |
| A4 | The guard fails when a key and a case do not match, in both directions. Each output must be long and hold the title. Loop lists are asserted not empty (13 titles, 28 files, the cases). The branch proof needs all markers. The print check has controls K1 to K3. PR1 checks the folder before the scans. Mutants P3G1 to P3G14, P3R1 to P3R41, and P3E1 to P3E3 prove that the tests can fail. |
| A5 | "Byte-equal" is claimed only after the guard and the real compare pass on the split tree. "Print check passes" needs the record. The Red log says which groups fail at the base and which pass. No claim of "all tests pass" without the full suite run. |
| A6 | No note says "fits the page" without the print record, "keys follow the list" without R13 and AK1 to AK6, "answers are hidden" without T1, or "partials hold no Thai" without `THAI_GREP_P3` and its control. The record says "not run" for a check that did not run. |
| A7 | Titles come from heading elements. The `STEP` comment is never a section marker. `STEP_CONTROL`, `TRIPLE_CONTROL`, `RANDOM_CONTROL`, and `THAI_CONTROL` prove that each filter matches. |
| A9 | No test reads `measure/tracks`. The print script gets its output folder as an argument. |
| A2, A10 | Not applicable. A1 and A8 are retired. The catalog holds no A11 entry. |

### 6.19 Review applicability (Phase 3, one pass)

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | Plan evidence, the labeled values, the split report, the real compare, and whether the 6.4 amendments reached `plan.md`. |
| Security (B) | Yes, narrow | Escaping in the two new partials (T3). The id allow-list: no partial name or path comes from lesson data (R8). The print job writes only under its scratch root. No dependency, no secret, no network call except the loopback dev server. |
| UX/API (C) | Yes | The numbering contract. The `lesson_sections` and partial names. The error messages of R8. The printed look of the two new pages in both looks, from the screenshots. The no-answer rule (P3-D6). The answer-key filter (block order, omitted page, `null` entry). |
| Adversarial | No separate role | The hostile rows are in Red: R8 ids, T3 definitions, one-section lists, reversed lists, empty content, and empty vocabulary. The mutant table proves them. |
| Browser | Yes, one run | Green runs the print check. The browser role reruns it once and reads the screenshots of both looks. No UI click-through (Phase 4). |

### 6.20 phase_base_sha capture point

The strategy role committed `test-strategy.md`, `plan.md`, and `measure/runs/advanced_layout_component_customization_20260408/strategy-p3-85f6c01c.log` in the commit `208dfe62`. The amendment commit `measure(strategy): Phase 3 plan amendments` follows it and changes files under `measure/` only. The role base `85f6c01c` and the commit `208dfe62` both predate the amendment commit, so neither is the phase base.

- Right after the amendment commit lands, and before the Red role edits any file outside `measure/`, the orchestrator runs `git rev-parse HEAD`.
- The first edit outside `measure/` is `dashboard/__tests__/fixtures/section-order-lessons.ts`.
- The orchestrator writes the value into the Phase 3 heading of `plan.md` as `[phase_base_sha: <sha>]` and treats it as immutable.
- The "before" tree of the real compare (6.7) and the guard commit check (6.6) use this value.
- The orchestrator also records `guard_sha` (the guard commit) and `red_sha` (the Red commit) in the Phase 3 notes.
- A later commit that touches only `measure/` does not change the rule. Never embed `85f6c01c` or `208dfe62`.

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
| 3 | Yes, narrow (escaping in the two new partials, the id allow-list, the print job scratch root; section 6.19) | Yes (section numbering, partial contract, no answer leak, answer-key filter) | No separate role (hostile rows are in Red: ids, definitions, one-section and reversed lists, empty content and vocabulary) | Yes, one run (the print check, Green first, then the review pass) |
| 4 | Narrow (save route rejects bad `section_order`) | Yes (builder behavior, last-card rule) | Light (foreign drops, rapid drags) | Yes (browser record) |

| Phase | A3 | A4 | A5 and A6 | A7 and A9 |
|---|---|---|---|---|
| 2 | Labeled coverage value. Clue lengths are exact integers. | Loop lists asserted not empty. Helper controls CW0 and WS0. Floors on entries and `words`. 49 mutants listed. | No "deterministic" claim without the equal-output tests. | The `Math.random` grep excludes only `__tests__` and has a control. No test reads `measure/tracks`. |
| 3 | Section numbers read from the `section-icon` text, not "any digit". Cell numbers compare as a map. Fixture numbers differ from positions. Labeled integers in the real compare. | The hash JSON and the case list match both ways. The branch proof needs every marker. The print check has controls K1 to K3. Guard, reference, and pin mutants exist. | "Byte-equal" is claimed only after the post-split hashes and the real compare pass. Print and answer-hiding claims need the check record and T1. | Titles are found in heading elements, not in body text. Each grep has a control. No test reads `measure/tracks`. |
| 4 | `onChange` arrays are built by hand, not read back from the component. | UI3 has a control. UI6 asserts no call at 499 ms. | The browser record says "not run" for a skipped check. | No path in a test names `measure/tracks`. |

A2 and A10 do not apply. A1 and A8 are retired. The file holds no A11 entry.

## 9. Defaults and open items for the orchestrator

1. P1-D3: amend the Phase 1 Task 4 line of `plan.md`. Default: the AI1 to AI4 rule of section 4.3 replaces the "embedded schema contains `section_order`" assertion.
2. P1-D5: write the two tech-debt rows (empty `responseJsonSchema`; omit `section_order` from the AI-facing schema when the converter is fixed).
3. Copy the command names of section 2 into `plan.md`.
4. P2-D1 to P2-D9 and P3-D1 to P3-D18 (section 6.3): defaults. The orchestrator may reverse them before the Red role starts. P2-D3 pins the hash algorithm and the export names. P2-D2 pins the `''` empty cell that Phase 3 uses. In Phase 3, P3-D11 (Claude routes for Red and Green) and P3-D5 (grid CSS inside the partials) have the largest effect.
5. Commit this file and the strategy log, then capture `phase_base_sha` (section 1). For Phase 2 the strategy role commits, and section 5.12 gives the capture point.
6. Phase 2 tech-debt candidates for the orchestrator (this role may not edit `tech-debt.md`): (a) a `gridSize` that is negative, fractional, or NaN is not tested, and `new Array(-1)` would throw; (b) a clue cut can split a surrogate pair if a definition holds an emoji at character 60; (c) the generators have no grid-size cap, so a very large vocabulary prints a very large crossword. The renderer passes no `gridSize`, and real lessons hold 15 eligible words or fewer, so none of the three is wrong output today.
7. Phase 2 handoff to Phase 3: the Task 6 record gives `crossword_max_width` and `crossword_max_height` for the real lessons. The Phase 3 print-check fixture uses a lesson of that size (section 6.13).
8. Phase 3 tech-debt candidates for the orchestrator (this role may not edit `tech-debt.md`). None is wrong output on today's lessons.
   - (a) The two new pages have no answer key (spec non-goal), so a teacher has no key for the crossword or the word search.
   - (b) The generators have no grid-size cap. The partial scales the cells to the page (P3-D14), but a very large grid prints very small cells. This extends the Phase 2 candidate (c).
   - (c) The PDF/X-1a conversion of the new pages is not run. PR2 and PR3 check the CSS rules only.
   - (d) The compile route runs no schema check on a lesson file. A hand-edited bad `section_order` fails the whole book compile (P3-D2, P3-D3).
   - (e) The teacher guide data of the compile route (off by default) and the separate teacher's manual still list answers for a section that `section_order` removes. The spec keeps both out of scope. The book answer key and the secondary key page are in scope (P3-D17, P3-D18).
9. Phase 3 plan lines: amended in the commit `measure(strategy): Phase 3 plan amendments` (section 6.4). The orchestrator may align `spec.md` line 42 (end pages) and the wrapper non-goal with P3-D17 and P3-D18. This role did not edit the spec.
10. Phase 3 capture points: section 6.20 (right after the amendment commit). The orchestrator also records `guard_sha` and `red_sha`.
11. The Phase 3 strategy role committed this file, `plan.md`, and its log in `208dfe62`, then the amendments in a second commit (section 6.20).

## 10. Not tested here, and why

- Real drag, hit testing, and visual layout: jsdom has none. The Phase 4 browser record covers them.
- The live Gemini call: no key test exists. AI tests use a mock.
- Page-break quality beyond one page per grid: the print check covers the rules above only.
- The digital export with the new types: a non-goal. The pin test covers only "no change".
- Duplicate ids at render time: a non-goal. The schema rejects them.
- Exact grid layouts: Phase 2 pins the hash and the PRNG stream (SR4, SR5), not the placement. A change of the placement algorithm changes old puzzles. The tests accept any layout that meets CW1 to CW4. This is a known limit of "same title, same page" across code changes.
- Word positions in the output: `CrosswordGrid` and `WordSearchGrid` hold none. The tests read the grid instead (numbered cells, forward reading).
- Page fit and print quality of a grid: Phase 3 print check, six signals (6.13).
- A `gridSize` that is negative, fractional, or NaN, and an emoji at the clue cut: see section 9, item 6.
- Chrome print-to-PDF and PDF/X-1a output of the new pages: the print check reads the Paged.js screen layout. PR2 and PR3 check the CSS rules only (section 9, item 8c).
- Browsers other than Chrome: not tested. The print path uses Chrome.
- The teacher guide data and the teacher's manual: they still list answers for a section that `section_order` removes (section 9, item 8e).
- Real lessons with `section_order` or with the new types: no real lesson holds the field. The real compare proves the default order only.
- Type size, contrast, and taste of the new pages: no automated check. The browser role reads the screenshots (6.19).
- The `/api/render` and compile routes as routes: no route test exists. The print check calls the real compile route, and the renderer tests call the same functions that the routes call.
