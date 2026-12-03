# Test strategy: Science Advantage P3 Book 1, the Science lesson shape and lesson 1

Track: `science_p3_book1_lesson1_20261204`. Written 2026-12-04 at role base `5ef03827` (product source clean). The spec and plan are the versions of commits `314de02d`, amended in `5ef03827`. Runner: Vitest 5.1 in `dashboard/`. This file covers Phase 1 in full. Phases 2 and 3 hold preliminary notes only (section 4). Their strategy roles refresh this file.

The PM light gates apply (2026-12-03, plan.md line 3). Each phase gets one Red/Green round and one review pass. Only a wrong-output finding blocks a phase. All other findings go to `measure/tech-debt.md`.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition (a mutant of section 3.4, or a named control).

## 1. Track facts

### 1.1 Facts

| Item | Value |
|---|---|
| Track and short id | `science_p3_book1_lesson1_20261204`; `science_p3_book1_lesson1` |
| Role base | `5ef03827` (`git rev-parse HEAD`). It predates this strategy commit, so it is not the phase base. |
| Goal | A Science lesson shape in `workbook-schema.ts` (12 steps), a snapshot verifier for the Mastery release, a package, and a print PDF of lesson 1. |
| Publication | The release is internal (spec, publication rule). Option A is in force. All pushes are held until the PM records the license answer. No role of this track pushes. |
| Where real data lives | `~/Desktop/handoff/science-p3-b1/` (`snapshot/`, `package/`). It does not exist at the base. The "Record the base" task makes it. No test reads it. |
| Review findings in force | `spec-review-314de02d` F1 to F9 and `spec-review-5ef03827` F1, F7, F10, F11, F12. F10 is applied in section 4 and in `plan.md`. F11 is applied in section 3.7. F7 and F12 stay debt. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |

### 1.2 Phase map, risk, and review applicability

Phase 1 is firm. The Phase 2 and Phase 3 rows are preliminary.

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 Schema and snapshot verifier | medium | Every later phase binds to the schema API. A wrong answer-reference rule prints a wrong key in Phase 3. The `--write` guard protects internal data from the public repository. | Narrow: the `--write` containment rule (symlinks, `..`, sibling folder) and the leak checks | Narrow: exported names, issue paths, CLI exit codes and labels | No separate role. The hostile rows are in Red. | No. No rendered page. |
| 2 Package, checker, lesson 1 | medium | The checker is the only gate on the content. A skipped row passes a wrong lesson. | Narrow: the package path argument and the slot list location | Yes: checker output and exit codes | No separate role. A mutant per FAIL row (plan.md Phase 2). | No |
| 3 Print compile and look check | high | A wrong brand, document title, or answer key goes to a printer. The Primary template and its Handlebars registry are shared. | Narrow: escaping of lesson text in the 12 partials, the `--out` path, the print scratch folder | Yes: key content, step numbers, title | No separate role | No browser tool. The look check is a vision pass over page images (`LOOK_CHECK`). |

No phase is `critical`. The track has no auth, no secret, no money, and no database write.

### 1.3 phase_base_sha capture point

- `5ef03827` is the role base. It predates the strategy commit. Never embed it as the phase base.
- This role commits `test-strategy.md`, `plan.md`, the log, and the two spec-review result pairs in one commit. The orchestrator runs `git rev-parse HEAD` right after that commit lands. No other commit may come between.
- The value is `phase_base_sha` of Phase 1, and `track_base_sha` of the whole track. The orchestrator writes it into the Phase 1 heading as `[phase_base_sha: <sha>]`. It is immutable.
- The heading edit changes only `plan.md`. Commit it with a later record. It does not move the base.
- The capture comes before the "Record the base" task, before any folder under `~/Desktop/handoff/`, and before the Red role edits a file outside `measure/`.
- Phase 2 and Phase 3 capture right after the previous checkpoint commit (or after that phase's strategy refresh commit, when it runs). Each capture is before the first edit outside `measure/` of that phase.

## 2. Shared rules, commands, and base state

This strategy defines the command names. `plan.md` holds the values in `## Gate commands`. Section 3.6 and 3.7 give the exact Phase 1 lines.

| Name | Command |
|---|---|
| `HEAVY` | `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=3000 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. One wrapper for each gate command. Never nest. |
| `PROJECT_TESTS` | `cd dashboard && CI=true npx vitest run`. The full suite, ONE run. `TMPDIR` is `/tmp` or `~/.cache/tmp`. Never split the run. |
| `PROJECT_TSC` | `cd dashboard && npx tsc --noEmit`. The tsconfig includes every `**/*.ts` file, so test files are type-checked. |
| `PROJECT_LINT` | `cd dashboard && npm run lint`. The gate is: the problem list equals the base list below, and the scoped command of section 3.6 exits 0. |
| Inner loop | `cd dashboard && npx vitest run --changed <role_base_sha> <named test files>`. A test that spawns a child process or reads a file with `fs` is not tracked, so the command names the files. A gate never uses `--changed`. |

### 2.1 Base state (measured 2026-12-04, HEAD `5ef03827`, `TMPDIR=/home/daniebo/.cache/tmp`)

- **`PROJECT_LINT`**: exit 1, `6 problems (2 errors, 4 warnings)` in 4 files, 23.5 s. The list equals the list measured at `015c76cb` by the previous track. It is the base list:

| File | Line:col | Level | Rule |
|---|---|---|---|
| `__tests__/plan-level-bank-5-9.test.ts` | 7:58 | warning | `@typescript-eslint/no-unused-vars` (`LEVEL_BOOKS`) |
| `__tests__/quest-cover-template.test.ts` | 1710:15 | warning | `@typescript-eslint/no-unused-vars` (`quest`) |
| `app/review/sheet/[book]/page.tsx` | 55:19 | warning | unused `eslint-disable` directive (`@next/next/no-img-element`) |
| `vitest-jest-dom.d.ts` | 7:13 | error | `@typescript-eslint/no-empty-object-type` |
| `vitest-jest-dom.d.ts` | 7:25 | warning | `@typescript-eslint/no-unused-vars` (`T`) |
| `vitest-jest-dom.d.ts` | 7:59 | error | `@typescript-eslint/no-explicit-any` |

- **`PROJECT_TSC`**: exit 0 at the base (4 s).
- **`PROJECT_TESTS`**: not run in this role. The last full pass is `measure/runs/advanced_layout_component_customization_20260408/final-acceptance-96e40e58.json` (2026-12-03, `96e40e58`): exit 0, 235 files, 4127 tests, 1086 s, in one run. The counts are evidence, not gate values. `git diff --name-only 96e40e58 5ef03827 -- . ':(exclude)measure'` is empty, so the product tree has not changed since that pass.
- **Leak and Thai greps at the base** (the plan rows): `RELEASE_LEAK_CHECK` is clean (exit 1, no output; `git ls-files -- content/science content-internal` prints nothing). `THAI_GREP` exit 1 with no output. `ASCII_GREP` exit 1 with no output. Controls: the spec file counts 10 leak hits with the amended pattern set (8 with the old set), `primary_template.html` counts 1 Thai line and 3 non-ASCII lines.
- Untracked, never staged: `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, and the paths of other tracks (plan.md, UX and rules).

### 2.2 Rules for every phase

- Stage by explicit path.
- A test file that Red wrote does not change between the Red commit and the Green commit. The fixture module `dashboard/__tests__/fixtures/science-fixtures.ts` counts as a Red file. Phase 2 Red extends it, and that is allowed in the Phase 2 Red commit.
- At each closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- Fixtures are English, ASCII, and synthetic. Public code and tests hold no id, title, or label of the real release.

## 3. Phase 1: The Science lesson shape in the workbook schema (risk: medium)

### 3.1 Probe facts (2026-12-04, HEAD `5ef03827`; scratch calls, no repository file written)

- `dashboard/lib/workbook-schema.ts` has 140 lines and 13 value exports: `VocabularyItemSchema`, `ParagraphSchema`, `QuestionSchema`, `MatchItemSchema`, `FillItemSchema`, `OrderQuestionSchema`, `CompletionPromptSchema`, `McAnswerSchema`, `OrderAnswerSchema`, `TranslationParagraphSchema`, `ArticleImageSchema`, `LESSON_SECTION_IDS`, `WorkbookLessonSchema`. It has 3 type exports: `WorkbookLesson`, `ArticleImage`, `VocabularyItem`.
- `LESSON_SECTION_IDS` holds 15 entries: the 13 lesson section ids and the 2 activity ids `crossword` and `word-search`. The Science shape does not use it.
- Six Primary names collide with natural Science names: `QuestionSchema`, `MatchItemSchema`, `FillItemSchema`, `ParagraphSchema`, `VocabularyItemSchema`, `McAnswerSchema`. Every Science export therefore has the prefix `Science` (P1-D2).
- All Primary schemas are plain `z.object`, so they strip unknown keys. The Science schemas must not depend on stripping (P1-D4).
- `WorkbookLessonSchema.safeParse` runs at five sites: `lib/lesson-generator.ts:82`, `app/api/projects/[projectId]/lessons/generate/route.ts:110`, `app/api/projects/[projectId]/lessons/[lessonId]/route.ts:30`, `components/lesson-editor/useLessonEditor.ts:190`, and `scripts/build-workbook-json.ts:37`. `lib/lesson-generator.ts:64` also passes it to `zodToJsonSchema`. That call returns an empty stub under zod 4 (tech-debt row of 2026-12-02). No site reads a Science lesson. Phase 1 adds no wiring.
- Real Primary lessons: 73 files match `git ls-files -- 'primary/*workbook.json' 'secondary/*workbook.json'`. Phase 1 tests read none of them. The Primary fixture is `FULL` in `dashboard/__tests__/fixtures/section-order-lessons.ts` (frozen, synthetic, ASCII).
- zod 4.6.7 behaviour that the rows rely on (probed):

| Input | Issue code and path |
|---|---|
| Unknown key on a strict object | `unrecognized_keys`, the path of the object itself |
| Tuple too short or too long | `too_small` or `too_big`, path of the array |
| Tuple element with a wrong literal | `invalid_value`, path `<array>.<index>.<key>` |
| Discriminated union with an unknown tag | `invalid_union`, path `<field>.kind` |
| `superRefine` that adds an issue with an explicit `path` | `custom`, that path |
| `superRefine` when the base object already fails | Not run. Only the base issue shows. |

  The last row means a row must hold one defect only. A clone with two defects reports only the base defect.
- A Science-like object fails `WorkbookLessonSchema` on required keys alone (`lesson_title` is an object, `vocabulary` and `article_paragraphs` are absent). That row passes at the base. It is a guard row.
- The release layout (key names only, read at probe time; no value printed). The knowledge-space file has the top keys `meta` (`converter`, `sourceSha256`), `nodes`, and `edges`. Each node has `id`, `kind`, `title`, `domain`, `metadata`, `reviewStatus`, and `sourceRefs`. All 116 `title` strings have 0 Thai characters. `id-map.json` has `meta` (`label`, `schema`, `sourceSha256`) and `entries`. `source-notice.txt` has a line `label: <label>`. `MANIFEST.txt` has the lines `sha256: <hex> <file>`, `source commit: <sha>`, `release date: <date>`, and `sender: <text>`. `MANIFEST.txt` and `source-notice.txt` have 0 Thai lines.
- **Finding from the probe.** All 116 real ids match the grammar `sci(.segment)+`. One id, the node of kind `domain`, has exactly one segment after `sci`. The objective grammar of the spec needs two or more. A snapshot loader that applies the objective grammar to node ids would fail on the real release at the real snapshot task. P1-D8 prevents this. The real domain id is not written in this file.
- **Finding for the leak check.** The domain id has no dot after `th-primary`, so the pattern `sci\.th-primary\.` of `RELEASE_LEAK_CHECK` does not match it. `th-primary` has 0 hits in tracked files outside `measure/`. Section 3.7 and `plan.md` change the first pattern to `th-primary`.
- `findRepoRoot` (`lib/lesson-package/files.ts:12`) returns `WORKBOOKS_ROOT` when set, else the working directory rule. Tests that spawn a script with `--import tsx` already exist (`__tests__/storytime-unit2-r5.test.ts:156`; `// @vitest-environment node` at line 1).

### 3.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P1-D1 | Order: Record the base, then one Red commit (3 files), then one Green round (schema, `lib/science/release.ts`, the script), then the real snapshot (Claude), then the Green gate. | Light gates: one Red/Green round. |
| P1-D2 | Exports of `workbook-schema.ts`, additions only. Values: `SCIENCE_STEP_IDS`, `SCIENCE_STEP_KIND`, `BilingualSchema`, `InquiryAnswerSchema`, `ScienceNodeIdSchema`, `SciencePictureSchema`, `ScienceLessonSchema`, and 12 step schemas named `Science<Pascal step id>StepSchema`: `ScienceBeforeYouExploreStepSchema`, `ScienceKeyVocabularyStepSchema`, `ScienceReadTheArticleStepSchema`, `ScienceCollectVocabularyStepSchema`, `ScienceInvestigateStepSchema`, `ScienceRecordDataStepSchema`, `ScienceComprehensionCheckStepSchema`, `ScienceExplainStepSchema`, `ScienceVocabularyPracticeStepSchema`, `ScienceApplyStepSchema`, `ScienceLanguageQuestionsStepSchema`, `ScienceLessonReflectionStepSchema`. Types: `ScienceLesson`, `ScienceStepId`, `ScienceStepKind`, `Bilingual`. Each has JSDoc. | The spec names six exports and "one schema for each step". Red and Green need exact import names. |
| P1-D3 | `BilingualSchema` is a strict object `{ th, en }`. `en` has 1 or more non-space characters and 0 Thai characters (U+0E00 to U+0E7F). `th` is a slot marker or Thai text. The slot marker is the text `[TH: `, then a hint of 1 to 80 characters with no `]` and no Thai character, then `]`, with nothing before or after (one space after the colon). The pattern is `^\[TH: [^\]]{1,80}\]$` plus a check that the hint has no character from the Thai block. Thai text has at least 1 Thai character and does not start with `[TH:`. A string that starts with `[TH:` must be a valid marker. | The spec: a `th` that is empty or plain English fails. A Thai character inside a marker hint must not pass as "Thai text". |
| P1-D4 | Every Science object is strict (`z.strictObject`). `steps` is a tuple of the 12 step schemas in the fixed order. Each step has a literal `id`, a literal `number` (position plus 1), a literal `kind` (from the map), `title` (bilingual), and `objectives`. Unknown keys fail with the path of the object. | The Primary schemas strip unknown keys. A `file` key on a picture or an `answer` on a wrong step must fail, not vanish. |
| P1-D5 | Field shapes of the 12 steps: table below. | The spec leaves them to Red. The table is the default the Red role records. |
| P1-D6 | Answer references and failure paths: table below. The issue must sit at the leaf path. | A missing reference "fails with the path named" (spec (a)). |
| P1-D7 | `SCIENCE_STEP_KIND` equals this literal map. english: `before-you-explore`, `key-vocabulary`, `read-the-article`, `collect-vocabulary`, `comprehension-check`, `vocabulary-practice`, `language-questions`, `lesson-reflection`. inquiry: `investigate`, `record-data`, `explain`, `apply`. | Spec step table. The test holds the literal, not a count. |
| P1-D8 | `ScienceNodeIdSchema` is `^sci\.[a-z0-9-]+(\.[a-z0-9-]+)+$` (two or more segments). It applies to `objectives` and `indicator` only. The snapshot loader uses the looser `^sci(\.[a-z0-9-]+)+$` (one or more segments) for node ids. | The probe finding: the real `domain` node has one segment. |
| P1-D9 | Synthetic data. Ids start with `sci.test.`, for example `sci.test.indicator.x.p3.1`, `sci.test.process-term.describe`, `sci.test.standard.1-2`. The synthetic domain node is `sci.test` (one segment). The label is `sci-test-20990101-r01`. The knowledge-space file is `sci-test-knowledge-space.json`. Synthetic titles are `SYNTH-TITLE-<n>`. The fixture topic is not the lesson 1 topic. Never use `th-primary`, `sci.standard.`, or a real title. | `RELEASE_LEAK_CHECK` and the Option A rule. |
| P1-D10 | The snapshot API of `dashboard/lib/science/release.ts`: below (section 3.2.2). | Phase 2 imports it. |
| P1-D11 | The script contract of `dashboard/scripts/science-release-snapshot.ts`: below (section 3.2.3). | Spec (b). |
| P1-D12 | `grade` is an integer from 1 to 6. The spec value 3 is the lesson 1 value. `lesson_number` is a positive integer. | A literal 3 would force a schema change for Book 2 (P4). The PM can reverse it. |
| P1-D13 | `pictures` is an array (empty allowed). An entry is strict: `slot_id` (`^[a-z0-9-]+$`, unique in the lesson), `step` (one of the 12 step ids), `caption` (bilingual), `forge_brief` (English, 1 or more non-space characters, 0 Thai). A `file` key fails. | Spec (d). Phase 2 note: because the schema rejects `file`, the Phase 2 checker row "no `file`" must read the raw package JSON, or the row is dead (A4). |
| P1-D14 | Test environment: `// @vitest-environment node` at the top of the snapshot test. The CLI rows spawn `process.execPath` with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, a bounded `timeout`, and `WORKBOOKS_ROOT` set to a temporary fake repository folder. | Precedent in the repository. A broken guard then cannot write into the real repository. |

#### 3.2.1 P1-D5 field shapes (step index is 0-based in paths)

Every step also has `id`, `number`, `kind`, `title`, `objectives`. "B" means a bilingual field. "1+" means at least 1 entry.

| Index and step id | Fields | Types |
|---|---|---|
| 0 `before-you-explore` | `question`, `prediction_prompt` | B, B |
| 1 `key-vocabulary` | `words` (1+): `word`, `definition` | `word`: English string, 0 Thai. `definition`: B |
| 2 `read-the-article` | `paragraphs` (1+): `number`, `text` | `number`: integer 1 or more. `text`: B (`en` is the article text, `th` the support line) |
| 3 `collect-vocabulary` | `prompt`, `rows` | B; `rows`: integer 1 or more |
| 4 `investigate` | `materials` (1+), `safety`, `procedure` (1+), `answer` | B list, B, B list, `InquiryAnswerSchema` |
| 5 `record-data` | `mode` (`table` or `drawing`), `columns`, `rows`, `answer` | `columns`: B list, 1+ when `mode` is `table`. `rows`: integer 1 or more |
| 6 `comprehension-check` | `questions` (1+): `number`, `question`, `options` (2+: `id`, `text`), `answer_option_id` | `id`: `^[a-z0-9-]+$`, unique in the question. `text`, `question`: B |
| 7 `explain` | `claim_frame`, `evidence_frame`, `reasoning_frame`, `answer` | B, B, B, `InquiryAnswerSchema` |
| 8 `vocabulary-practice` | `match` (1+): `id`, `number`, `word`, `definition`. `definition_order`. `fill` (1+): `number`, `sentence`, `answer_word`. `word_bank` (1+) | match `id`: `^[a-z0-9-]+$`, unique. `definition`, `sentence`: B. `answer_word`, `word_bank` entries: English strings |
| 9 `apply` | `question`, `answer` | B, `InquiryAnswerSchema` |
| 10 `language-questions` | `questions` (1+): `number`, `question`, `model_answer` | B, B |
| 11 `lesson-reflection` | `prompts` (1+) | B list |

`InquiryAnswerSchema` is a strict discriminated union on `kind`: `{ kind: 'model', text: B }` or `{ kind: 'open' }`.

#### 3.2.2 P1-D10 the snapshot API (`lib/science/release.ts`)

- `ReleaseSnapshot`: `{ schema: 1, label, source: { knowledge_space_file, knowledge_space_sha256, source_commit, release_date }, nodes: [{ id, kind, title_en }] }`. The sha256 is 64 lowercase hex characters. The snapshot holds no Thai and no indicator text.
- `RELEASE_ALLOWED_KINDS`: `['skill', 'concept', 'standard', 'content_group']`.
- `loadSnapshot(file): ReleaseSnapshot`. It throws an `Error` for a missing file, bad JSON, a bad shape, a duplicate node id, a Thai character anywhere in the file text, or a bad sha256. It accepts a node of kind `domain` and any node id of the looser grammar (P1-D8).
- `checkNodeId(snapshot, id)`: `{ ok: true, kind }` or `{ ok: false, reason: 'unknown_id' | 'kind_not_allowed', message }`. The `message` contains the id. The lookup is exact and case-sensitive.
- `isReleaseNodeId(snapshot, id): boolean`. It equals `checkNodeId(...).ok`.
- `verifyAgainstRelease(releaseDir, snapshot)`: `{ ok, label: { match }, sha256: { expected, actual, match }, ids: { expected, actual, match, missing, extra }, problems: string[] }`. `ids` compares the set of `(id, kind)` pairs. `problems` names the cause (`sha256`, `ids`, `label`) and holds no id and no title. It throws on a missing or unreadable release file. It never writes in the release folder.
- `buildSnapshot(releaseDir): ReleaseSnapshot`. It throws for a Thai character in a `title`, a duplicate id, or a label that differs between `id-map.json` (`meta.label`) and `source-notice.txt` (the line `label:`).
- The code finds the knowledge-space file as the single file that matches `*-knowledge-space.json` in the release folder. It finds `id-map.json`, `MANIFEST.txt` (`source commit:`, `release date:`), and `source-notice.txt` by fixed name. The code holds no real release file name.

#### 3.2.3 P1-D11 the script contract

- `--write <release> --out <file>` and `--verify <release> --snapshot <file>`. `--help` prints the usage and exits 0.
- Exit codes: 0 success or match. 1 when the data does not match or the release data is bad (`differs`, a Thai title, a duplicate id, a label mismatch). 2 for a usage or file error, including the refusal of an `--out` path inside the repository.
- The repository is `findRepoRoot()`. The containment test resolves `..` and resolves symbolic links through the deepest existing ancestor (lessons-learned, 2026-10-30). It compares path segments, not string prefixes. A refusal writes nothing and creates no folder.
- Output: ASCII only, `key: value` lines, no title and no node id. `--write` prints `label`, `nodes`, `sha256_release`, `result: written`. `--verify` prints `label`, `nodes_release`, `nodes_snapshot`, `sha256_release`, `sha256_snapshot`, `sha256: ok|differs`, `ids: ok|differs`, `label_check: ok|differs`, `result: ok|differs`. The script never writes in the release folder.

#### 3.2.4 P1-D6 answer references and failure paths

"Exact" means an issue with exactly this path exists in `result.error.issues`. "Prefix" means an issue whose path starts with it exists. Other issues may exist. `q`, `k`, `j` are indexes.

| Defect (one per clone) | Path rule |
|---|---|
| Step list too short or too long, or `steps` not an array | exact `['steps']` |
| Wrong, duplicate, unknown, or misplaced step id at position `k` | exact `['steps', k, 'id']` |
| Wrong `kind` or `number` at position `k` | exact `['steps', k, 'kind']`, `['steps', k, 'number']` |
| Empty `objectives` | exact `['steps', k, 'objectives']` |
| Bad objective id | exact `['steps', k, 'objectives', j]` |
| Bad `indicator` | exact `['indicator']` |
| `th` or `en` rule broken in a bilingual field at path `p` | exact `[...p, 'th']` or `[...p, 'en']` |
| Step 7: `answer_option_id` missing, or not an option id | exact `['steps', 6, 'questions', q, 'answer_option_id']` |
| Step 7: duplicate option ids in one question | prefix `['steps', 6, 'questions', q, 'options']` |
| Step 9: match `id` missing | exact `['steps', 8, 'match', k, 'id']` |
| Step 9: duplicate match ids | prefix `['steps', 8, 'match']` |
| Step 9: `definition_order` missing | exact `['steps', 8, 'definition_order']` |
| Step 9: `definition_order` not a permutation of the match ids | prefix `['steps', 8, 'definition_order']` |
| Step 9: `answer_word` missing, or not in `word_bank` | exact `['steps', 8, 'fill', k, 'answer_word']` |
| Step 11: `model_answer` missing | exact `['steps', 10, 'questions', q, 'model_answer']` |
| Steps 5, 6, 8, 10 (index 4, 5, 7, 9): `answer` missing | exact `['steps', k, 'answer']` |
| Same steps: unknown `kind` of the answer | exact `['steps', k, 'answer', 'kind']` |
| Same steps: `model` without `text` | exact `['steps', k, 'answer', 'text']` |
| Same steps: `open` with a `text` key | prefix `['steps', k, 'answer']` |
| Unknown key in a lesson, step, picture, bilingual, or answer object | prefix of that object's path |

### 3.3 Red design

Files (the plan names them): `dashboard/__tests__/science-lesson-schema.test.ts`, `dashboard/__tests__/science-release-snapshot.test.ts`, and the fixture module `dashboard/__tests__/fixtures/science-fixtures.ts`. The Red role writes only these three files.

**The fixture module** exports: `buildScienceLesson()` (a fresh deep clone each call), `slot(hint)`, `thaiText(...codePoints)`, the synthetic id constants, `makeSyntheticRelease(dir, options)`, and `makeSyntheticSnapshot()`. Rules for the lesson builder:

- It fills every field of every step, so the bilingual walk (SC6) sees every bilingual field.
- Step 7 has 4 questions of 3 options with `answer_option_id` values `b`, `c`, `a`, `b`. Step 9 has 5 match items with a non-identity `definition_order`, and 3 fill items whose answers sit in a different order from `word_bank`. Step 11 has 2 questions. Step 5 and 8 hold `model` answers. Step 6 and 10 hold `open` answers.
- All 12 steps tag `sci.test.indicator.x.p3.1`. Steps 5, 6, 8 also tag `sci.test.process-term.describe`. Step 12 also tags `sci.test.standard.1-2`. There are 3 pictures. Every `th` is a slot marker.
- `makeSyntheticRelease` writes the 4 files in the real layout (section 3.1), all ASCII: nodes of every kind (at least 1 each, including the one-segment domain node `sci.test`), some edges, a true sha256 of the knowledge-space bytes in `MANIFEST.txt`, a 40-hex synthetic `source commit:`, and `release date: 2099-01-01`. Its options build the hostile variants: a Thai title (made from code points), a duplicate node id, a label mismatch, a missing file.

**Helpers in the schema test**: `hasIssueAt(result, path)` (exact), `hasIssueUnder(result, prefix)`, and `mutate(fn)` (clone, apply `fn`, parse). `hasIssueAt` fails when `result.success` is true. A row never uses a bare `success === false`.

#### 3.3.1 `science-lesson-schema.test.ts`

| Group | Asserts | Falsified by |
|---|---|---|
| SC1 Constants | `SCIENCE_STEP_IDS` `toEqual` the 12-id literal of the test, in order. `SCIENCE_STEP_KIND` `toEqual` the 12-entry literal map (P1-D7). The literal has 8 english and 4 inquiry entries, counted from the literal. The 12 step schema names of P1-D2 are exports (`it.each` over a non-empty list). | MS1 to MS4 |
| SC2 Control | `buildScienceLesson()` parses. The output deep-equals the input. The 12 steps have `number` 1 to 12, and each `id` and `kind` agrees with the two constants (loop with a floor of 12). | MS40 |
| SC3 Shape | `lesson_shape` missing, `'science-11'`, `'Science-12'`, `''`, and `12` each fail at exact `['lesson_shape']`. An unknown key in the lesson fails. `lesson_number` of 0, -1, 1.5, `'1'` fails. `grade` 3 and 4 pass. `grade` 0, 7, 3.5, `'3'`, `null` fails. | MS33, MS34, MS36 |
| SC4 Step list | Eleven steps (last dropped): exact `['steps']`. Step 5 removed: prefix `['steps']`. Thirteen steps: exact `['steps']`. `steps: []`, an object, `null`: exact `['steps']`. Step 4 replaced by a copy of step 3: exact `['steps', 3, 'id']`. Steps 2 and 3 swapped: exact `['steps', 1, 'id']` and `['steps', 2, 'id']`. Unknown ids `dissect`, `Investigate`, `read_the_article` at position 5: exact `['steps', 4, 'id']`. Step 5 with `kind: 'english'`, with `number` 6, 0, `'5'`: exact `kind` and `number` paths. A step without `id`. An unknown key in a step. | MS5 to MS8 |
| SC5 Objectives | For each of the 12 steps (`it.each`): `objectives: []` fails at exact `['steps', k, 'objectives']`. A missing and a non-array `objectives` fail. `ScienceNodeIdSchema` bad ids: `''`, `sci`, `sci.test`, `sci..test.a`, `sci.test.`, `.sci.test.a`, `sci.Test.a`, `sci.test.a_b`, `sci.test.a b`, a leading space, a trailing space, a trailing newline, `math.test.a`, `SCI.test.a`, an id with a Thai code point. Good ids: `sci.test.a.b`, `sci.test.indicator.x.p3.1`, `sci.test.a-b.c1`, a 7-segment id. A bad id inside a step fails at exact `['steps', k, 'objectives', j]`. A bad `indicator` fails at exact `['indicator']`. | MS9 to MS12 |
| SC6 Bilingual | Valid: a marker, Thai from code points, Thai mixed with Latin. `th` fails for: `''`, spaces, `'plain English'`, `'[TH:]'`, `'[TH: ]'`, `'[TH:x]'`, `'[th: x]'`, a marker with a trailing newline, a marker with trailing text, a leading space, a hint with `]`, a hint with a Thai code point, a hint of 81 characters (80 and 1 pass), a number, `null`, a missing `th`. `en` fails for: `''`, spaces, a Thai code point at the start, middle, and end, a missing `en`, a number. An extra key fails. **Walk:** the test finds every object of the valid lesson with exactly the keys `th` and `en`. For each path (floor: the count measured on the fixture, written in the test), plain English in `th` fails at exact `[...p, 'th']`. Thai in `en` fails at exact `[...p, 'en']`. Thai text in `th` still parses. | MS13 to MS19 |
| SC7 References | Rules and paths of section 3.2.4. Step 7: for each question and each of its option ids, setting `answer_option_id` to it parses (control). A reference to an option text, to `'A'` when the id is `'a'`, and to a missing id fails. Step 9: a reversed and a rotated `definition_order` parse (control). A shorter, a longer, a duplicate-entry, an unknown-id, a case-variant, an empty, and a non-array `definition_order` fail. `answer_word` not in `word_bank`, a case-variant, and an empty `word_bank` fail. Steps 5, 6, 8, 10 (loop over all 4): `answer` missing fails. `model` with text and `open` parse. `model` without text, `{ kind: 'weird' }`, `open` with text, `'open'`, `null`, `{}` fail. `model` with a plain English `th` fails at the text path. An `answer` key on step 1 fails. | MS20 to MS32 |
| SC8 Cross-shape | `ScienceLessonSchema` rejects `FULL` (Primary) with an issue at exact `['lesson_shape']`. `WorkbookLessonSchema` rejects `buildScienceLesson()`. `WorkbookLessonSchema.safeParse(FULL)` succeeds, and its output deep-equals `FULL`. | MS37, MS38 |
| SC9 Pictures | A `file` key fails at the picture path (prefix `['pictures', 0]`). A `step` that is not a step id fails at exact `['pictures', 0, 'step']`. A duplicate `slot_id` fails (prefix `['pictures']`). `forge_brief` empty, spaces, or with a Thai code point fails at exact `['pictures', 0, 'forge_brief']`. `[]` parses. A missing `pictures` fails. | MS35 |
| SC10 Type export | `expectTypeOf<ScienceLesson>().toEqualTypeOf<z.infer<typeof ScienceLessonSchema>>()`. It runs only under `tsc`. | MS39 (tsc only) |

#### 3.3.2 `science-release-snapshot.test.ts`

Temporary folders come from `fs.mkdtempSync(path.join(os.tmpdir(), 'sci-snap-'))`. Each test removes its folder. A "fake repository" is one of these folders, passed as `WORKBOOKS_ROOT`.

| Group | Asserts | Falsified by |
|---|---|---|
| RS1 Load | A written synthetic snapshot loads (label, node list, sha256). The file text has 0 Thai characters. It loads a node `sci.test` of kind `domain` (one segment). It throws for: invalid JSON, a missing file, a missing `label`, a sha256 that is not 64 hex, an empty `nodes`, a node without `kind`, an unknown key, a duplicate node id (the message contains the id), a Thai code point anywhere (built in memory). | MR1 to MR4 |
| RS2 Node ids | For each of the 4 allowed kinds (floor 1 node each), every listed id gives `isReleaseNodeId` true. An unknown id gives false with `reason: 'unknown_id'`. The `domain` id gives false with `reason: 'kind_not_allowed'`. A node of an unknown kind is not allowed. Each message contains the id. A case variant, a prefix of a listed id, an id with surrounding space, `''`, `'__proto__'`, `'constructor'`, `'toString'` give false. | MR5 to MR10 |
| RS3 Verify | `verifyAgainstRelease` on the matching synthetic release: `ok`, and `sha256.match`, `ids.match`, `label.match` all true. Cause rows, each with the other causes still true: (a) one snapshot node removed (release untouched); (b) the snapshot sha256 changed; (c) a copy of the release with one trailing newline appended to the knowledge-space file (still valid JSON, id list equal, sha256 differs); (d) one snapshot node kind changed (same id); (e) one snapshot id renamed, so the node count stays equal; (f) the snapshot label differs from the release label. A copy with a node removed fails ids and sha256. The release folder listing and the sha256 of each file are equal before and after (read-only). A release with a different knowledge-space file name (`*-knowledge-space.json`) still verifies. A missing release file throws. | MR11 to MR17, MR30 |
| RS4 CLI verify | The real script, spawned. Match: exit 0, labels `result: ok`, `sha256: ok`, `ids: ok`, `nodes_release` and `nodes_snapshot` parsed as labeled integers and equal to the synthetic count. Changed id: exit 1, `ids: differs`, `sha256: ok`. Changed sha256: exit 1, `sha256: differs`, `ids: ok`. No arguments, an unknown flag, a missing `--snapshot`, a missing release file: exit 2. `--help`: exit 0. Output of every run (stdout plus stderr) is ASCII, holds no synthetic node id, and holds no `SYNTH-TITLE`. The same holds for a release whose title holds Thai (built from code points). | MR18 to MR20, MR29 |
| RS5 CLI write | Write to a folder outside the fake repository: exit 0, the file exists and loads, `label` equals the release label, `nodes` equals the release node count (the domain node is in), `sha256_release` equals the sha256 of the knowledge-space file, each `title_en` equals the release title, 0 Thai. `--verify` of that snapshot exits 0 (round trip). Refusals, each with exit 2, no file, and no new folder, and the release untouched: `--out` inside the fake repository; in a nested folder that does not exist yet; through `..` segments; through a symbolic link that points into the fake repository. Allowed: a sibling folder whose name starts with the fake repository name (exit 0). Exit 1 and no file for: a Thai title, a duplicate node id, a label mismatch. A missing release file: exit 2. Default root: with `WORKBOOKS_ROOT` unset and `cwd` set to `dashboard/`, an `--out` path inside the real repository (`dashboard/__tests__/__never-written-science.json`) is refused, and an `afterEach` removes it and asserts it is absent. Output rules as RS4. | MR21 to MR28 |

### 3.4 Mutants the Red role must kill

Each mutant is one edit of the scratch reference (section 3.5). The Red log holds one row per mutant: the mutant, the first failing test, and a non-zero exit. A schema mutant runs only the schema file. A snapshot mutant runs only the snapshot file. A survivor means Red sharpens a test in the same round. A survivor that no test can kill goes to the log with the reason.

| Mutant | Edit in the scratch reference | Expected first failure |
|---|---|---|
| MS1 | One id typo in `SCIENCE_STEP_IDS` | SC1 |
| MS2 | Two ids swapped in `SCIENCE_STEP_IDS` | SC1 |
| MS3 | One kind flipped in the map | SC1, SC4 |
| MS4 | One step schema export removed | SC1 |
| MS5 | `steps` is an array of a union, not a 12-tuple | SC4 |
| MS6 | Step `id` literal becomes `z.string()` | SC4 |
| MS7 | Step `number` literal becomes `z.number()` | SC4 |
| MS8 | Step `kind` literal becomes `z.enum(['english', 'inquiry'])` | SC4 |
| MS9 | `objectives` loses `.min(1)` on step 8 only | SC5 |
| MS10 | Node id pattern without `^` and `$` | SC5 |
| MS11 | Node id pattern allows one segment | SC5 |
| MS12 | Node id pattern allows uppercase or `_` | SC5 |
| MS13 | `th` accepts any non-empty string | SC6 |
| MS14 | Hint limit 81, or no limit | SC6 |
| MS15 | Hint may hold `]` | SC6 |
| MS16 | `en` Thai check removed | SC6 |
| MS17 | `en` may be empty | SC6 |
| MS18 | One field (`model_answer`) is a plain string | SC6 walk |
| MS19 | `BilingualSchema` is not strict | SC6 |
| MS20 | `answer_option_id` optional | SC7 |
| MS21 | `answer_option_id` not checked against the option ids | SC7 |
| MS22 | `answer_option_id` compared without case | SC7 |
| MS23 | Option ids need not be unique | SC7 |
| MS24 | `definition_order` checks length only | SC7 |
| MS25 | `definition_order` must be the identity | SC7 control |
| MS26 | `answer_word` not checked against `word_bank` | SC7 |
| MS27 | `answer_word` compared without case | SC7 |
| MS28 | `model_answer` optional | SC7 |
| MS29 | `answer` optional on step 8 only | SC7 loop |
| MS30 | Answer `kind` is a free string | SC7 |
| MS31 | `open` answer accepts a `text` key | SC7 |
| MS32 | A reference issue sits at the step path, not the leaf | SC7 exact paths |
| MS33 | `lesson_shape` is `z.string()` | SC3 |
| MS34 | `ScienceLessonSchema` is not strict | SC3 |
| MS35 | A picture accepts `file` | SC9 |
| MS36 | `grade` is the literal 3 | SC3 |
| MS37 | `WorkbookLessonSchema` gets a required `lesson_shape` | SC8 |
| MS38 | `ScienceLessonSchema` has every field optional | SC8, SC3 |
| MS39 | `export type ScienceLesson` removed | `PROJECT_TSC` only (vitest exits 0) |
| MS40 | A `.default` or `.transform` changes the output | SC2 |
| MR1 | `loadSnapshot` skips the duplicate-id check | RS1 |
| MR2 | `loadSnapshot` skips the Thai check | RS1 |
| MR3 | `loadSnapshot` applies the objective grammar to node ids | RS1 (domain node) |
| MR4 | `loadSnapshot` does not check the sha256 shape | RS1 |
| MR5 | `checkNodeId` allows kind `domain` | RS2 |
| MR6 | `checkNodeId` skips the kind check | RS2 |
| MR7 | Lookup by `startsWith` or `includes` | RS2 |
| MR8 | Lookup without case or trimmed | RS2 |
| MR9 | Lookup in a plain object (prototype names) | RS2 |
| MR10 | The message omits the id | RS2 |
| MR11 | `verifyAgainstRelease` skips the sha256 compare | RS3 (b), (c) |
| MR12 | It skips the id compare | RS3 (a) |
| MR13 | It compares the node count only | RS3 (e) |
| MR14 | It ignores `kind` in the id compare | RS3 (d) |
| MR15 | It ignores the label | RS3 (f) |
| MR16 | `ok` is true when one of sha256 and ids matches | RS3 |
| MR17 | It writes a file in the release folder | RS3 read-only |
| MR18 | `--verify` exits 0 on `differs` | RS4 |
| MR19 | The output holds a node id or a title | RS4, RS5 |
| MR20 | The output holds a Thai title | RS4, RS5 |
| MR21 | `--write` skips the containment check | RS5 |
| MR22 | Containment uses a string prefix, not segments | RS5 (sibling) |
| MR23 | Containment skips symbolic links | RS5 (link) |
| MR24 | Containment skips `..` resolution | RS5 (`..`) |
| MR25 | `--write` creates the parent folders before the refusal | RS5 (no folder) |
| MR26 | `--write` writes a Thai title | RS5 |
| MR27 | `--write` drops the domain node | RS5 (count, round trip) |
| MR28 | `--write` ignores a label mismatch | RS5 |
| MR29 | A usage error exits 1 | RS4 |
| MR30 | The knowledge-space file is found by a fixed name | RS3 (other file name) |

### 3.5 Red proof protocol

1. **Scope.** The Red role writes only the 3 files. It writes no product file. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly those 3 files after the Red commit.
2. **Red at the base.** `RED_TEST_COMMAND` exits non-zero. The log lists, for each file, the failure class (unresolved import of `lib/science/release`, or `undefined` exports of `workbook-schema.ts`). "No test files found" is not a valid result. The log lists by name the rows that pass at the base. Only guard rows may pass (SC8 Primary still parses, SC8 Science fails Primary).
3. **Reference proof (A4).** The role builds a scratch copy of `dashboard/` (without `node_modules`; one symbolic link to the real one) under `~/.cache/sci-p1-red/`. It writes a small reference implementation there: the schema additions, `lib/science/release.ts`, and the script. The reference is never committed. `RED_TEST_COMMAND` run in the scratch copy exits 0 with no skipped test. This proves that every expectation can pass and agrees with itself (lessons-learned, 2026-10-26).
4. **Mutants.** The role runs the table of section 3.4 on the scratch reference, one edit at a time, with `--bail=1`. Each run exits non-zero. The scratch copy returns to the reference after each run.
5. **Tsc.** `PROJECT_TSC` at the Red commit exits non-zero. Every error comes from a missing Science export of `workbook-schema.ts` or an unresolved `lib/science/release` import (codes such as TS2305, TS2307, TS2339, TS2724). The log lists the codes and files.
6. **Greps on the staged files.** `THAI_GREP`, `ASCII_GREP`, and `RELEASE_LEAK_CHECK` with `--cached` (section 3.7) pass before the Red commit.
7. **Commit.** One commit, by explicit path: `measure(red): science P3 lesson 1 Phase 1 tests (track_id: science_p3_book1_lesson1_20261204)`.

### 3.6 Commands and gates

`RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` of Phase 1 (unchanged from `plan.md`; one `HEAVY` wrapper at a gate):

```
cd dashboard && CI=true npx vitest run __tests__/science-lesson-schema.test.ts __tests__/science-release-snapshot.test.ts --maxWorkers=1
```

Window excludes. While the Red window is open (from the Red commit until the Green gate), any `PROJECT_TESTS` run adds these two flags and names them in its log:

```
--exclude '__tests__/science-lesson-schema.test.ts' --exclude '__tests__/science-release-snapshot.test.ts'
```

The Red gate does not run the full suite. The Green gate runs it with no `--exclude`.

Scoped lint (the Green gate, in `dashboard/`; only `.ts` paths, so the ignored-file warnings of the previous track do not appear):

```
npx eslint --max-warnings 0 lib/workbook-schema.ts lib/science/release.ts scripts/science-release-snapshot.ts __tests__/science-lesson-schema.test.ts __tests__/science-release-snapshot.test.ts __tests__/fixtures/science-fixtures.ts
```

| Gate | Passes when |
|---|---|
| Red gate | Section 3.5, items 1 to 6, all hold. The mutant table is complete and every row is non-zero. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. `PROJECT_TESTS` exits 0 with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list of section 2.1, and the scoped lint exits 0. `SCHEMA_DIFF_GUARD`, `THAI_GREP`, `ASCII_GREP`, and `RELEASE_LEAK_CHECK` pass (section 3.7). `git diff --stat <red_sha> <green_sha> -- <the 3 Red files>` lists 0 files. |
| Closeout (manual verification task) | The Green gate commands exit 0 at the head. The real snapshot labels exist (section 3.8). The review pass log exists. |

### 3.7 Guards that run in Phase 1

- **`SCHEMA_DIFF_GUARD`** (plan.md row; `<base>` is `phase_base_sha`). At the Red gate, command 1 shows `added_lines=0 deleted_lines=0`. At the Green gate, use this form for command 1, which exits 0 only when lines were added and none deleted:
  `git diff --numstat <base> HEAD -- dashboard/lib/workbook-schema.ts | awk '{a+=$1; d+=$2} END {print "added_lines=" a+0, "deleted_lines=" d+0; exit (a == 0 || d != 0)}'`
  Commands 2 and 3 are the plan.md text. **Control (review F11).** Run the same three command texts in a scratch git repository under `~/.cache/sci-p1-guard-control/` (never in this repository): a copy of the schema file with one line deleted, a change to a file under a protected path, and a new file outside the write set. Each of the three must trip (non-zero exit or output). A control that does not trip fails the gate.
- **`RELEASE_LEAK_CHECK`** (plan.md row, with the amended first pattern): `git grep -n -I -e 'th-primary' -e 'sci\.standard\.' -e 'sci-th-primary-2026' HEAD -- . ':(exclude)measure'` prints nothing (exit 1), and `git ls-files -- content/science content-internal` prints nothing. Before a commit, use `--cached` and drop `HEAD`. **Control:** the same patterns with `-c` on `spec.md` of this track count 1 or more. It runs at the Red gate, the Green gate, and before the push. It is a supplement, not a permission to publish (review F12).
- **`THAI_GREP`** and **`ASCII_GREP`**: plan.md text, with their controls (`primary_template.html`). Also `LC_ALL=C.UTF-8 grep -rcP '[\x{0E00}-\x{0E7F}]'` on both handoff folders: every count is 0 (at Phase 1 the `snapshot` folder holds the real snapshot after the real snapshot task).
- **Review A checks** (plan.md, "Review A checks"). Each runs with a control:
  - `git grep -n -I -E '\.(skip|todo|only|fails)\b|skipIf' HEAD -- 'dashboard/__tests__/science-*' 'dashboard/__tests__/fixtures/science-*'` prints nothing. Control: the same pattern with `-c` on `dashboard/__tests__/reading-key-integrity.test.ts` counts 1 or more.
  - `git grep -n -I -E 'mmx|lesson-images|lesson-audio|lib/media' HEAD -- dashboard/lib/science dashboard/scripts/science-release-snapshot.ts` prints nothing. Control: the same pattern with `-c` on `dashboard/scripts/media/cast-sheets.ts` counts 1 or more.
  - Each mutant of section 3.4 is in the Red log with a non-zero exit.
- `PRIMARY_GUARD` does not run in Phase 1 (plan.md). The diff guard and the full suite carry the "Primary unchanged" proof.

### 3.8 The real snapshot task (route: Claude) and proof

This task runs the script on the live release folder. It is the only Phase 1 step that reads real release data. It runs in the orchestrator environment, never as a vitest test.

1. Confirm `~/Desktop/handoff/science-p3-b1/snapshot/` exists. Run `--write <release> --out <snapshot>`. Run `RELEASE_VERIFY` (the plan row). Record exit codes.
2. Record these labels only: `nodes` (the spec says 116; another number needs a note, not a block), `sha256_release` (the spec cites `beb00b7d...`), the snapshot file sha256, the Thai count of the snapshot (0), and the Mastery `origin/main` SHA from the read-only `git rev-parse` of the plan.
3. Run one scratch script outside the repository. It loads the real snapshot and prints labeled values only: `kind_counts` (skill, concept, content_group, standard, domain; the spec says 46, 41, 20, 8, 1), `pin_ok yes` for the pin id, `domain_rejected yes` for the `domain` node (this proves P1-D8 on real data), and `unknown_rejected yes`. The log shows no id other than the pin and no title.
4. Prove the snapshot did not enter the repository: `git status --short` lists no path that contains `snapshot`, and `git ls-files --others --exclude-standard` lists none.
5. A non-zero `RELEASE_VERIFY` or a loader error on the real data is a wrong output. The role does not edit product files. It reports the cause to the orchestrator, and a Green fix follows.

### 3.9 Fixtures, mocks, and live-behavior proof

- Fixtures: the lesson and release builders are synthetic and ASCII. There is no mock. The snapshot rows run the real functions and the real script.
- Live behavior: SC2 to SC9 run the real schema. RS3 runs the real verifier on real files in a temporary folder. RS4 and RS5 run the real script as a child process. The real release is read once, by the real snapshot task (section 3.8).
- Artifact checks (they prove presence and absence, not behavior): `SCHEMA_DIFF_GUARD`, the greps of section 3.7, and the scoped lint.
- Compile-time check: SC10, under `PROJECT_TSC` only. The record never claims that vitest proves it.

### 3.10 Architecture guardrails and changed-contract risks

- `workbook-schema.ts` gets additions only. No existing line changes. The Primary exports keep their names and shapes. `SCHEMA_DIFF_GUARD` and the full suite prove it.
- The Science code does not import `lib/lesson-package/reading-key.ts`, and it does not import the snapshot as a module. It loads a file from a path (spec (b)).
- `release.ts` imports no Next.js module, no media module, and no template module.
- The script resolves the repository with `findRepoRoot()`. That import is read-only use of `lib/lesson-package/files.ts`. That folder stays unchanged.
- The changed-contract risk is the schema API. Phase 2 imports `ScienceLessonSchema`, `ScienceNodeIdSchema`, `loadSnapshot`, `checkNodeId`, and `verifyAgainstRelease`. A rename after Red breaks Phase 2 tests. The names are fixed in P1-D2 and P1-D10.

### 3.11 Anti-pattern coverage (Phase 1)

| ID | Defense in Phase 1 |
|---|---|
| A3 | The id and kind lists are compared as literals. CLI counts are labeled integers parsed with an anchored pattern such as `^nodes:\s*(\d+)$`, not "any digit". The bilingual walk floor is a measured integer written in the test. |
| A4 | Every `it.each` and loop list is asserted not empty (floors). The Red log names the rows that pass at the base. The reference proof shows each expectation can pass. `hasIssueAt` fails on a successful parse. No `it.skip`, `it.todo`, `skipIf`, `.only`, or `it.fails` (Review A check, with control). The mutant table makes a guards-only Red impossible. |
| A5 | A task becomes `[x]` only with its commit SHA and a command exit code. No plan line says "all checks pass". `plan.md` holds no test count. The SC10 row is never claimed as a vitest result. |
| A6 | No registry or log line says "published", "resolved", or "verified" for the release. The only claims are the labels of section 3.8. The release stays internal. |
| A7 | Failure rows read the issue path, not a word of the message. The one message check is that the `message` of `checkNodeId` contains the id, as the spec requires. The leak greps name exact patterns, each with a control. |
| A9 | No test reads `measure/tracks`, the handoff folders, or the real release. |
| A2, A10 | Not applicable. A1 and A8 are retired. The catalog holds no A11 entry. |

### 3.12 Review applicability (Phase 1)

One review pass covers all of the following (light gates). Only a wrong-output finding blocks.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red log (reference proof and mutant table), the Review A commands of section 3.7, and the no-hard-coding check: the Green code holds no value taken from a test fixture. |
| Security (B) | Narrow | The `--write` containment rule (`..`, symbolic links, sibling prefix, no folder created), no release data in any committed file or log, and no write in the release folder. |
| UX/API (C) | Narrow | The exported names of P1-D2 and P1-D10, the issue paths of P1-D6, and the CLI exit codes and labels of P1-D11. |
| Adversarial testing | No separate role | The hostile rows are in Red (SC4 to SC7, RS2, RS5). |
| Browser | No | No rendered page in Phase 1. |

### 3.13 Roles and routes (Phase 1)

| Task | Route | Rule |
|---|---|---|
| Record the base | any | Labels and counts only. |
| Red | any, family A | The public fixtures are synthetic and ASCII. The role opens: the spec, the plan, this file, `workbook-schema.ts`, `section-order-lessons.ts`, and existing tests. Each has 0 Thai characters. |
| Green | any, a family different from Red | Same file rule. It builds `--write` against the synthetic layout of section 3.1 only. |
| Real snapshot | Claude | It reads the raw release folder. The release has Thai on many lines. |
| Green gate and verification | any | Automated runs with filtered output. |
| Review pass | any independent role | It reads logs and the committed diff. |

A non-Claude role never opens: the release folder, a week file, a Primary lesson file under `primary/`, `secondary/`, or `content/`, `primary_template.html`, or a handoff folder. It runs the Thai filter first on any other file it opens (AGENTS.md).

## 4. Later phases (preliminary notes; the next strategy roles refresh them)

### 4.1 Phase 2 (risk: medium)

- Imports from Phase 1: `ScienceLessonSchema`, `ScienceNodeIdSchema`, `ScienceLesson`, `loadSnapshot`, `checkNodeId`, `RELEASE_ALLOWED_KINDS`, `verifyAgainstRelease`.
- The checker row "no `file`, no audio key, no paid-media key" must read the raw package JSON before the schema parse. The Phase 1 schema is strict and already rejects `file` (P1-D13). Without the raw read, a mutant that skips the row survives.
- Phase 2 tests use the fixture module of Phase 1 and extend it with a package builder.

### 4.2 Phase 3 (risk: high) and review F10

- Review F10: `wrapSingleLessonDocument` writes the document title as `<brandName(type)> Workbook - <series>` (`lib/workbook-document-wrapper.ts:45`). `brandName` (`lib/document-wrapper/utils.ts:36-37`) returns `Primary Advantage` or `Reading Advantage`, with no Science case. `make-pdfx.ts` keeps the Chrome title (`:80`, `:176`). The wrapper and `utils.ts` are protected paths, so the Science renderer cannot edit them.
- Default fix: the Science renderer replaces the `<title>` element of the wrapped HTML after wrapping. The default title is `Science Advantage Workbook - <book title>`. The Phase 3 strategy role confirms the string.
- Red row for `science-render.test.ts` (added to `plan.md`): the `<title>` element of the full Science document equals the pinned string, and holds neither `Primary Advantage` nor `Reading Advantage`. The row reads the `<title>` element, not the page text, because the Science brand is also in the header (A7). Mutant: the renderer skips the replacement, and the title reads `Reading Advantage Workbook - ...`.
- `PRINT_COMPILE` (plan.md row, amended): `pdfinfo` of the Chrome PDF and of the PDF/X-1a file shows a `Title:` line that contains `Science Advantage` and holds neither `Primary Advantage` nor `Reading Advantage`.
- Isolation risk: Handlebars partials register in a shared registry. The Phase 3 Red row "Primary render before and after a Science render in one process gives equal output" is the guard. The isolated environment is the default of the spec.

## 5. Defaults and open items for the orchestrator

1. P1-D1 to P1-D14 are defaults. The ones with the largest effect: P1-D2 (names Phase 2 imports), P1-D8 (the loose snapshot id grammar, from the probe), P1-D12 (`grade` is 1 to 6, not the literal 3), and P1-D13 (strict pictures).
2. `plan.md` edits of this role (the commit holds them): the `RELEASE_LEAK_CHECK` first pattern is now `th-primary`; `SCHEMA_DIFF_GUARD` names its positive control; `PROJECT_LINT` records the measured base; the Phase 1 Red, Green, and snapshot task lines name their rows and routes; the `phase_base_sha` line names the capture point after the strategy commit; F10 is in the Phase 3 Red and Green task lines and in `PRINT_COMPILE`. `spec.md` has one F10 line.
3. Capture `phase_base_sha` as section 1.3 says.
4. Debt rows for the orchestrator to write (this role may not edit `tech-debt.md`), none of them wrong output today: (a) review F7: field types beyond P1-D5 stay open (lengths, optional keys); (b) review F12: `RELEASE_LEAK_CHECK` finds patterns, not arbitrary titles or history; (c) the `domain` id has one segment, so the objective grammar and the snapshot grammar differ on purpose (P1-D8); (d) `lesson-generator.ts` still sends an empty `responseJsonSchema` (existing row).
5. Guard event: the measure-guard blocked one scratch write under `~/.cache` because the board has no `[~]` task. This role did not mark a plan task `[~]`, because the "Record the base" task is not its task. It ran the zod probe read-only instead.
6. PM question with a default (P1-D12): may `grade` accept 1 to 6? Default: yes, because Book 2 is P4.
7. The "Record the base" task includes the `PROJECT_LINT` base list. This file already records it (section 2.1). The task copies it into the Phase 1 log.
8. Phase 1 `RELEASE_VERIFY` and the real snapshot run in the orchestrator environment (route: Claude). No push follows. All pushes stay held.

## 6. Not tested here, and why

- The real release content: only the real snapshot task reads it, with labels and counts. No vitest test reads it (Option A).
- Thai quality and the Thai slot flow: Phase 3 (Thai draft) and a later card.
- Rendering, the answer key print, the document title, and PDF/X-1a: Phase 3.
- The package schema and the checker: Phase 2.
- The AI-facing schema (`responseJsonSchema`): out of scope. No site sends the Science shape to a model.
- Exact field types beyond P1-D5 (review F7): debt.
- A Science lesson reaching the Primary routes or the editor: not wired, not a goal. A Science lesson fails `WorkbookLessonSchema` there (SC8).
