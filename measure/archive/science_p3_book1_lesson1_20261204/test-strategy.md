# Test strategy: Science Advantage P3 Book 1, the Science lesson shape and lesson 1

Track: `science_p3_book1_lesson1_20261204`. Written 2026-12-04 at role base `5ef03827` (product source clean). The spec and plan are the versions of commits `314de02d`, amended in `5ef03827`. Runner: Vitest 5.1 in `dashboard/`. This file covers Phase 1 (section 3), Phase 2 (section 4, written at role base `bb3417e0`), and Phase 3 (section 7, written at role base `5642fcd1`) in full. All three phases are written on 2026-12-04.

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
| Review findings in force | `spec-review-314de02d` F1 to F9 and `spec-review-5ef03827` F1, F7, F10, F11, F12. F10 is applied in section 7 (P3-D9) and in `plan.md`. F11 is applied in section 3.7. F7 and F12 stay debt. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |

### 1.2 Phase map, risk, and review applicability

All three phase rows are firm.

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 Schema and snapshot verifier | medium | Every later phase binds to the schema API. A wrong answer-reference rule prints a wrong key in Phase 3. The `--write` guard protects internal data from the public repository. | Narrow: the `--write` containment rule (symlinks, `..`, sibling folder) and the leak checks | Narrow: exported names, issue paths, CLI exit codes and labels | No separate role. The hostile rows are in Red. | No. No rendered page. |
| 2 Package, checker, lesson 1 | medium | The checker is the only automated gate on the content, and the content has no other oracle. A skipped row passes a wrong lesson. A wrong answer reference prints a wrong key in Phase 3. | Narrow: the CLI arguments, no write, no lesson text or Thai in the output, the Thai refusal of `--slots` | Yes: check ids, labels, exit codes, `--slots` format. A content review (Claude) reads the meaning. | No separate role. The hostile rows are in Red, with a mutant for each FAIL row. | No |
| 3 Print compile, look check, Thai draft | high | A wrong brand, document title, or answer key goes to a printer. The Primary template and its Handlebars registry are shared. The Thai draft and the Task leave the machine. | Narrow: escaping in the 12 partials, the `--out` containment, no node id in the PDF, the one upload and one Task | Yes: render API, hooks, key text, title, CLI exit codes. The look check reads the pages. | No separate role. The hostile rows are in Red. | No browser tool. The look check is the visual pass over the page images (`LOOK_CHECK`). |

No phase is `critical`. The track has no auth, no secret, no money, and no database write.

### 1.3 phase_base_sha capture point

- `5ef03827` is the role base. It predates the strategy commit. Never embed it as the phase base.
- This role commits `test-strategy.md`, `plan.md`, the log, and the two spec-review result pairs in one commit. The orchestrator runs `git rev-parse HEAD` right after that commit lands. No other commit may come between.
- The value is `phase_base_sha` of Phase 1, and `track_base_sha` of the whole track. The orchestrator writes it into the Phase 1 heading as `[phase_base_sha: <sha>]`. It is immutable.
- The heading edit changes only `plan.md`. Commit it with a later record. It does not move the base.
- The capture comes before the "Record the base" task, before any folder under `~/Desktop/handoff/`, and before the Red role edits a file outside `measure/`.
- Phase 2 and Phase 3 capture right after the previous checkpoint commit (or after that phase's strategy refresh commit, when it runs). Each capture is before the first edit outside `measure/` of that phase. Phase 2 uses the Phase 2 strategy commit (section 4.15). Phase 3 uses the Phase 3 strategy commit (section 7.16).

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

## 4. Phase 2: The Science package, its checker, and lesson 1 in English with Thai slots (risk: medium)

Written 2026-12-04 at role base `bb3417e0`, after the Phase 1 checkpoint records (`75d98da7`, `bb3417e0`). Section 3 stays valid. The names of P1-D2 and P1-D10 are the imports of this phase.

### 4.1 Probe facts (2026-12-04, HEAD `bb3417e0`; scratch calls, no repository file written)

- Phase 1 is accepted (`phase-acceptance-p1-6266ce3a.json`). The product tree has not changed since `6266ce3a`: `git diff --name-only 6266ce3a HEAD` lists only `measure/` paths.
- `workbook-schema.ts` Science exports: `SCIENCE_STEP_IDS`, `SCIENCE_STEP_KIND`, `BilingualSchema`, `ScienceNodeIdSchema`, `InquiryAnswerSchema`, `SciencePictureSchema`, the 12 `Science<Pascal>StepSchema`, `ScienceLessonSchema`, and the types `Bilingual`, `ScienceLesson`, `ScienceStepId`, `ScienceStepKind`. `BilingualSchema.shape.en` is the English-text schema (one non-space character, 0 Thai). `englishText` and `isThaiSlotOrText` are private.
- `lib/science/release.ts` exports `RELEASE_ALLOWED_KINDS`, `ReleaseError` (`kind`, `reason`), `loadSnapshot`, `checkNodeId`, `isReleaseNodeId`, `verifyAgainstRelease`, `buildSnapshot`, and their types. `verifyAgainstRelease(...).ids.missing` and `.extra` hold ids, so a checker detail uses counts only.
- The Phase 1 fixture module (332 lines) exports the `SCI_*` constants, `slot`, `thaiText`, `SYN_STEP_IDS`, `syntheticNodes`, `buildScienceLesson`, `makeSyntheticRelease`, and `makeSyntheticSnapshot`. `buildScienceLesson()` parses and has 67 bilingual fields. It tags 3 ids, all listed in the 8 synthetic nodes (1 domain `sci.test` with one segment, 3 skills, 2 concepts, 1 standard, 1 content group). No synthetic domain node has two segments. The lesson has 2 key words, 2 paragraphs, 5 match items, 3 fill items, 2 language questions, and a non-identity `definition_order`. It misses 5 of the style defaults of spec (d), so the style control needs a conforming builder.
- Primary package: `LessonPackageSchema` (`lib/lesson-package/schema.ts`) is a plain `z.object` with required `meta` (`lesson`, `number`, `key`, `raLevel`, ...), `text`, `glossary`, `bank`, `thai`, `images`, `tags`. A Science-shaped package fails it at `meta.lesson`, `meta.number`, `meta.key`, and `meta.raLevel` (probed). Its approval part is `{ status: draft or approved, date? }`, and every part defaults to draft. The Primary fixture is `fixturePackage()` in `__tests__/fixtures/lesson-package-fixture.ts`.
- Primary checker report: `checkPackage(input, ctx)` returns `{ lesson, title, checks, text? }`. A check is `{ id, label, status, detail? }`, and the status is `pass`, `fail`, `warn`, or `pending`. A package that does not parse gives only the `schema` check (`schemaFailure`, at most 5 issues). The text line is `  <STATUS> <id> <label> - <detail>`, then `Summary: N package(s), N failed check(s), N warning(s).` (`report.ts`). Exit codes: 0 no fail, 1 a fail, 2 a usage or file error (`scripts/check-lesson-package.ts`). The Science checker keeps the id, label, status, and detail shape. It differs in three points: a row never waits for a parse, the report holds no title and no lesson text, and the output is ASCII.
- Run pattern: `npx tsx scripts/<name>.ts`. Tests spawn `process.execPath` with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, and `// @vitest-environment node` (Phase 1: `science-release-snapshot.test.ts`). A script ends with `process.exitCode = main(process.argv.slice(2))`.
- Hostile JSON: `JSON.parse` of a text with a `__proto__` key creates an own property of that name. A walker must use `Object.keys` and never assign into an accumulator by key. A JSON string can hold a Thai code point as an escape sequence. The file text then has no Thai character and the decoded string has one (the class of Phase 1 Review A F3).
- Two files hold literal Thai-block characters: `lib/lesson-package/checks.ts` (the `THAI` regex uses them) and `lib/lesson-package/reading-objectives-l1-6.snapshot.json` (Thai titles). A non-Claude role does not open them.
- At the base: `PROJECT_LINT` exit 1 with the same 6 problems as section 2.1. `PROJECT_TSC` exit 0 (2.6 s). `RELEASE_LEAK_CHECK`, `THAI_GREP`, and `ASCII_GREP` are clean. The last full pass is in `phase-acceptance-p1-6266ce3a.log`: exit 0, 238 files, 4239 tests, 942 s, one run (evidence, not a gate value). The handoff folders exist: `snapshot/` holds the real snapshot, `package/` is empty. No tracked file name matches `s01.json`, `slots.txt`, `sci-th-primary`, or `science-p3`.

### 4.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P2-D1 | Order: one Red commit (3 test files and the fixture additions), one Green round (`package.ts`, `checks.ts`, the script), the content task (Claude), the real run of `PACKAGE_CHECK`, `SLOT_LIST`, and `RELEASE_VERIFY` (Claude), the Green gate, the manual verification. | Light gates: one Red/Green round. |
| P2-D2 | The package module and its exports: section 4.2.1. `workbook-schema.ts` does not change. | The Phase 1 exports are enough. `BilingualSchema.shape.en` gives the English-text rule. |
| P2-D3 | Every named checker row reads the raw JSON value. It never needs the schema to pass, and it never throws. The `schema` row is the catch-all and may fail together with a named row. A row with nothing to check fails (A4). A row finds a step by its `id`, not by its position. | The Phase 1 schema is strict and rejects most defects. A row that read the parsed value would be dead behind the `schema` row, and a skipped row would survive. A raw row can be killed alone. |
| P2-D4 | 25 row ids in a fixed order: 15 can fail, 10 can only warn (section 4.2.2). The test pins the list as a literal. | Review C reads stable ids. |
| P2-D5 | A bilingual field is any plain object, at any depth and inside arrays, that has an own key `th` or an own key `en`. The walk goes in document order. | A field with a missing `en` must still be found. |
| P2-D6 | The report, exit codes, ASCII rule, counts, and the `--slots` format: section 4.2.3. | The plan and spec name the labels. Phase 3 reads the slot list. |
| P2-D7 | The `raw-keys` deny set, on key names in lower case: exactly `file`, `files`, `path`, `url`, `src`, `href`, `image`, `images`, `media`; or a name that starts with `audio`, `speech`, `voice`, `music`, `video`, or `mmx`. The same literal is in the test and in the code. | Spec (d): no `file`, no audio, no paid media. Probe: 0 hits on the 58 distinct keys of a fixture package (control PC1). |
| P2-D8 | The 10 style rows and their boundaries: section 4.2.4. | Spec (d): defaults are WARN, never FAIL. |
| P2-D9 | The real package is `~/Desktop/handoff/science-p3-b1/package/s01.json`. The script has no `--out` flag and prints to standard output. The orchestrator redirects `SLOT_LIST` into `~/Desktop/handoff/science-p3-b1/slots.txt`. No role writes a package, a slot list, or a snapshot inside the repository. | Option A. No script option can write real data into the repository. |
| P2-D10 | `PACKAGE_CHECK`, `SLOT_LIST`, and the real `RELEASE_VERIFY` run on a Claude route in the orchestrator environment. `plan.md` changes that line from `Route: any (labels only)` to `Route: Claude`. | A FAIL detail names real node ids, and the slot list holds the lesson text. |
| P2-D11 | Phase 1 code and tests are frozen: `workbook-schema.ts`, `lib/science/release.ts`, the snapshot script, and the Phase 1 test files. A Phase 1 defect that Green finds goes to the orchestrator. | A change needs a dated plan note and a Phase 1 re-run (section 4.7). |
| P2-D12 | Test environment: `// @vitest-environment node` in the CLI file. CLI rows spawn `process.execPath` with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, and a bounded `timeout`. Tests write to temporary folders only. | Precedent in Phase 1. |
| P2-D13 | The content task and its blocking set: section 4.8. | Content has no automated oracle. The checker proves form, and one review reads meaning. |
| P2-D14 | The fixture additions are additive only (no deleted line). New exports: `buildSciencePackage()`, `buildStyledLesson()`, `writeSyntheticSnapshot(file)`, `writeSyntheticPackage(file, pkg)`. | The Phase 1 tests import the file. |

#### 4.2.1 The package module (`lib/science/package.ts`)

- `SCIENCE_APPROVAL_PARTS` is the literal `['text', 'thai', 'pictures', 'lesson']`.
- `SciencePackageSchema` is a strict object with `version` (the literal 1), `meta`, `release`, `lesson` (`ScienceLessonSchema`), and `approval`.
  - `meta` is strict. `book` matches `^[a-z0-9-]+$`. `lesson_number` is an integer of 1 or more. `title` is `BilingualSchema.shape.en`. `grade` is an integer from 1 to 6. `release_label` matches `^[a-z0-9-]+$`. `indicator` is `ScienceNodeIdSchema`.
  - `release` is strict. `label` matches `^[a-z0-9-]+$`. `knowledge_space_sha256` matches `^[0-9a-f]{64}$`.
  - `approval` is strict, with the four parts. Each part is a strict `{ status: 'draft' or 'approved', date?: string }` and defaults to `{ status: 'draft' }`. The whole `approval` key defaults to all four parts in draft.
- The type `SciencePackage` is `z.infer<typeof SciencePackageSchema>`.
- `PackageFileError` has a `kind`: `missing_file`, `bad_file`, `bad_json`, or `bad_package`. `readPackageFile(file): unknown` needs an existing regular file of at most 1 MiB, and JSON that parses. `loadSciencePackage(file): SciencePackage` also throws `bad_package` when the root is not an object or the schema fails. A message holds the kind and at most 5 `path: code` items. It holds no value.

#### 4.2.2 The checker rows (`lib/science/checks.ts`)

`checkSciencePackage(input: unknown, ctx: { snapshot?: ReleaseSnapshot; release?: string }): PackageReport`. `PackageReport` is `{ checks, counts, fails, warns }`. A check is `{ id, label, status, detail? }`. A detail holds JSON paths, counts, and (row `node-ids` only) node ids. It never holds a value of the package. A path prints at most 5 items, then `+N more`.

| Id | Status | Rule on the raw value |
|---|---|---|
| `schema` | pass or fail | `SciencePackageSchema.safeParse(input)` succeeds. A detail item is `path: code`. |
| `steps` | pass or fail | `lesson.steps` is an array of exactly 12 entries. At position k, `id` equals `SCIENCE_STEP_IDS[k]` and `number` equals k plus 1. A detail names `lesson.steps` or `lesson.steps.<k>.id` or `.number`. |
| `kinds` | pass or fail | Each step with a known `id` has `kind` equal to `SCIENCE_STEP_KIND[id]`. No step with a known id fails. |
| `objectives` | pass or fail | Each step has an `objectives` array of 1 or more strings. Each string passes `ScienceNodeIdSchema`. `lesson.indicator` passes it too. |
| `node-ids` | pass or fail | Each distinct string in the step objectives, `lesson.indicator`, and `meta.indicator` has `checkNodeId(snapshot, id).ok`. No snapshot fails with `no snapshot given`. A detail item is `<id> (unknown_id)` or `<id> (kind_not_allowed)`. |
| `meta-agree` | pass or fail | `meta.indicator`, `meta.lesson_number`, and `meta.grade` equal `lesson.indicator`, `lesson.lesson_number`, and `lesson.grade`. A detail names the `meta.<key>` fields that differ. |
| `indicator-tagged` | pass or fail | `lesson.indicator` is a string, and at least one step has it in `objectives`. |
| `release-pin` | pass or fail | `release.label` equals `snapshot.label`. `release.knowledge_space_sha256` equals `snapshot.source.knowledge_space_sha256`. `meta.release_label` equals `release.label`. No snapshot fails. A detail names the causes `label`, `sha256`, and `meta`. |
| `answer-refs` | pass or fail | Rules of P1-D6, by step id. `comprehension-check`: each question has option ids that are unique strings, and `answer_option_id` equals one of them exactly. `vocabulary-practice`: match ids are unique strings, `definition_order` is a permutation of them, and each fill `answer_word` equals an entry of `word_bank`. `language-questions`: each question has an object `model_answer`. `investigate`, `record-data`, `explain`, `apply`: `answer` is `{ kind: 'open' }` with no other key, or `{ kind: 'model', text }` with an object `text`. A missing step fails with `<step id> missing`. |
| `en-text` | pass or fail | The walk finds 1 or more bilingual fields. Each `en` is a string with one non-space character and no Thai code point. |
| `th-slots` | pass or fail | The walk finds 1 or more bilingual fields. Each `th` is a string that is a slot marker: `[TH: `, a hint of 1 to 80 characters with no `]` and no Thai code point, then `]`, and nothing else. Thai text fails here. |
| `thai-chars` | pass or fail | The count of Thai code points (U+0E00 to U+0E7F) in every key and every string value is 0. A detail is the count. |
| `pictures` | pass or fail | `lesson.pictures` is an array. Each entry has a `forge_brief` string with one non-space character. An empty array passes. |
| `raw-keys` | pass or fail | No object key, at any depth and inside arrays, is in the deny set of P2-D7. A detail names the key paths. |
| `release-verify` | pass, warn, or fail | With `ctx.release`: `verifyAgainstRelease(ctx.release, snapshot).ok`. A detail names the causes `sha256`, `ids`, and `label`, never an id. No `ctx.release`: warn `release not given`. A `ctx.release` with no snapshot: fail. An unreadable release folder throws `ReleaseError`. |

The 10 style rows follow, in the order of section 4.2.4. The full id order is: `schema`, `steps`, `kinds`, `objectives`, `node-ids`, `meta-agree`, `indicator-tagged`, `release-pin`, `answer-refs`, `en-text`, `th-slots`, `thai-chars`, `pictures`, `raw-keys`, `release-verify`, `style-words`, `style-paragraphs`, `style-mcq`, `style-match`, `style-fill`, `style-language`, `style-reflection`, `style-pictures`, `style-order`, `style-numbering`. The module exports it as `SCIENCE_CHECK_IDS`.

#### 4.2.3 Counts, report, CLI, and slot list (`scripts/check-science-package.ts`)

- `counts`: `steps` (the length of `lesson.steps`, else 0), `unknown_ids` (the number of distinct ids that failed `node-ids`; `null` without a snapshot), `thai_chars` (the Thai code points of `thai-chars`), `slots` (the number of bilingual fields). `fails` and `warns` count the statuses.
- `listSlots(input): { path, hint, en }[]` goes in document order. `path` is dot notation with array indexes. `hint` is the text of a valid marker, else `null`. `en` is the string, else an empty string.
- Usage: `check-science-package.ts <package.json> --snapshot <file> [--release <dir>] [--json]`, and `check-science-package.ts <package.json> --slots`. Exactly one package. `--slots` takes no other flag. `--help` prints the usage and exits 0.
- Exit codes: 0 when no row fails. 1 when a row fails (or `--slots` meets a Thai code point). 2 for a usage error, a `PackageFileError`, or a `ReleaseError` (missing `--snapshot` in check mode, an unreadable snapshot or release, a second package argument, an unknown flag, `--slots` with another flag). On exit 2, standard output is empty and the message goes to standard error.
- Text report on standard output:
  - `check: <basename of the package file>`
  - one line per row: two spaces, `PASS`, `WARN`, or `FAIL`, padding, the id, padding, the label, and ` - <detail>` when a detail exists
  - then the lines `steps: <n>`, `unknown_ids: <n>`, `thai_chars: <n>`, `slots: <n>`, `fails: <n>`, `warns: <n>`, `result: pass` or `result: fail`
- `--json` prints one object: `{ file, checks, counts, fails, warns, result }`, with the same values and no text lines.
- Every byte of standard output and standard error in check mode is ASCII. A path part or id that holds a non-ASCII character prints as a backslash, the letter `u`, and four lowercase hex digits. The report holds no title and no lesson text.
- `--slots` prints one line for each bilingual field: `<path>`, a tab, `<hint or ->`, a tab, `<en>`. In `en` and hint, a backslash, a tab, a line feed, and a carriage return print as `\\`, `\t`, `\n`, and `\r` (two characters each). The line count equals the `slots` count. The label `slots: <n>` goes to standard error. When the package holds a Thai code point anywhere, `--slots` prints nothing on standard output, writes `error: thai_chars <n>` to standard error, and exits 1.
- The script reads the package, the snapshot, and the release folder. It writes no file.

#### 4.2.4 The style rows (warn, never fail; spec (d))

| Id | Default | Warns when (also warns when the step is missing) |
|---|---|---|
| `style-words` | 8 key words | the `key-vocabulary` `words` count is not 8 |
| `style-paragraphs` | 4 paragraphs of 35 to 60 words | the count is not 4, or one `en` has fewer than 35 or more than 60 words (a word is a run of non-space characters) |
| `style-mcq` | 4 questions with 3 options | the question count is not 4, or one question has not 3 options |
| `style-match` | 8 match items | the `match` count is not 8 |
| `style-fill` | 4 fill items | the `fill` count is not 4 |
| `style-language` | 3 language questions | the count is not 3 |
| `style-reflection` | 3 prompts | the `prompts` count is not 3 |
| `style-pictures` | 3 pictures | the `lesson.pictures` count is not 3 |
| `style-order` | identity order | `definition_order` is not equal, entry by entry, to the match ids in item order |
| `style-numbering` | numbers 1 to n | in `paragraphs`, the questions of step 7 and step 11, `match`, and `fill`, the `number` values are not 1 to n in order |

`style-numbering` carries the Phase 1 debt N1 F4 (two questions can share a number) into lesson 1.

### 4.3 Red design

Files: `dashboard/__tests__/science-package-schema.test.ts`, `dashboard/__tests__/science-package-checks.test.ts`, `dashboard/__tests__/science-package-cli.test.ts` (new; the plan names the first two, and the CLI contract needs its own node-environment file), and the additions to `dashboard/__tests__/fixtures/science-fixtures.ts`. The Red role writes only these files.

**Fixture additions.** `buildSciencePackage()` returns a fresh package: `version` 1, `meta` (book `science-p3-synthetic`, lesson 1, a title, grade 3, the synthetic label, the synthetic indicator), `release` (the synthetic label and sha256 of `makeSyntheticSnapshot()`), `lesson` from `buildScienceLesson()`, and no `approval` key. `buildStyledLesson()` meets the 10 style defaults (8 words, 4 paragraphs of 35 to 60 words, 4 questions of 3 options, 8 match items, 4 fill items, 3 language questions, 3 reflection prompts, 3 pictures, identity order, numbers 1 to n). It is built by a loop, and its text is synthetic English that does not use the lesson 1 topic. `writeSyntheticSnapshot(file)` and `writeSyntheticPackage(file, pkg)` write JSON files.

**Helpers.** `failedRows(report)` returns the ids with status `fail`, without `schema`. `hasIssueAt(result, path)` as in Phase 1. `thaiText(...)` from the fixture builds Thai.

#### 4.3.1 `science-package-schema.test.ts`

| Group | Asserts | Falsified by |
|---|---|---|
| PS1 Control and defaults | `buildSciencePackage()` parses. A copy without `approval` parses, and `approval` deep-equals the literal of four draft parts written in the test. `SCIENCE_APPROVAL_PARTS` equals the 4-name literal. | MG6, MG7, MG19 |
| PS2 Meta | Each meta key, removed, fails at exact `['meta', key]`. `lesson_number` of 0, -1, 1.5, `'1'` fails. `grade` 1 and 6 pass, and 0, 7, 3.5, `'3'` fail. A `book` with a space or a capital letter fails. A `title` that is empty, spaces, or holds Thai fails at exact `['meta', 'title']`. An unknown key under `meta` fails (prefix `['meta']`). A bad `indicator` fails at exact `['meta', 'indicator']`. | MG1 to MG5, MG22 |
| PS3 Release pin | `label` and `knowledge_space_sha256` removed fail at exact paths. A sha256 of 63 characters, 65 characters, upper case, or with a non-hex character fails. A bad label fails. An unknown key under `release` fails. | MG20, MG21 |
| PS4 Approval | A partial `approval` (`text` approved with a date) keeps the three other parts in draft. A status of `'done'` fails at exact `['approval', part, 'status']`. An unknown part (`print`) fails. An unknown key in a part fails. | MG8 to MG10 |
| PS5 Wrapping | A lesson with one dangling `answer_option_id` fails at exact `['lesson', 'steps', 6, 'questions', 0, 'answer_option_id']`. A missing `lesson` fails at exact `['lesson']`. `version` 2 fails at exact `['version']`. An unknown top-level key fails. | MG11, MG12 |
| PS6 Cross-shape | The Primary `LessonPackageSchema` rejects the Science package. `SciencePackageSchema` rejects `fixturePackage()` (the Primary fixture). | MG13 |
| PS7 Loader | `loadSciencePackage` returns the parsed package of a good file. `readPackageFile` returns the raw value. Errors, each with its `kind`: a missing path (`missing_file`), a directory (`bad_file`), a 2 MiB file (`bad_file`), invalid JSON (`bad_json`), a root of `[]`, `null`, and a number (`bad_package`), a schema-invalid package (`bad_package`). A package with a unique marker string in a wrong-typed field gives a message without that string. | MG14 to MG16 |
| PS8 Type export | `expectTypeOf<SciencePackage>().toEqualTypeOf<z.infer<typeof SciencePackageSchema>>()`. It runs only under `tsc`. | MG18 (tsc only) |

#### 4.3.2 `science-package-checks.test.ts`

Rule for every case of PC2: the set of failing rows (`failedRows`) equals the set listed. A WARN row never becomes a FAIL. Each clone has one defect, because the schema `superRefine` does not run after a base failure (section 3.1).

| Group | Asserts | Falsified by |
|---|---|---|
| PC1 Control | The valid package with the synthetic snapshot: `fails` is 0, the ids equal the `SCIENCE_CHECK_IDS` literal of the test (25 entries, in order), every FAIL-class row passes, `release-verify` warns (no release). `buildStyledLesson()`: all 10 style rows pass. The base lesson: `style-words`, `style-paragraphs`, `style-match`, `style-fill`, `style-language`, and `style-order` warn. Every lesson key passes `raw-keys` (the deny set has no false hit). | MC1 to MC16, MC60 |
| PC2 One defect | The case table below. Each mutant of section 4.4 that names PC2 and a row id dies on the cases of that row. | MC1 to MC15 and the PC2 mutants of section 4.4 |
| PC3 No throw, no vacuity | Inputs `null`, `[]`, `'x'`, `42`, `{}`, `{ lesson: null }`, `{ lesson: { steps: 'x' } }`, `{ lesson: { steps: [null, 1, 'x', []] } }`: a report is returned, `schema` fails, and no input throws. For `{}`, `en-text`, `th-slots`, `steps`, `kinds`, and `answer-refs` fail (nothing to check is a fail). A text built by `JSON.parse('{"__proto__":{"polluted":true}}')` gives a report, and `({}).polluted` stays `undefined`. | MC48 to MC50 |
| PC4 Counts | `counts.steps` is 12. `unknown_ids` is 0. `thai_chars` is 0. `slots` equals the count of an independent walk in the test and is above 0. A lesson with 2 distinct unknown ids, one of them used 3 times, gives `unknown_ids` 2. Three Thai code points in a `th` and two in a key name give `thai_chars` 5. Without a snapshot, `unknown_ids` is `null`. | MC26, MC43, MC47 |
| PC5 Style rows | A table of one deviation for each style row: exactly that row warns, `fails` stays 0. Paragraph boundaries: 34 and 61 words warn, 35 and 60 pass. A missing step warns the row and fails `steps`. A `definition_order` that is a permutation warns `style-order`. Numbers 1, 3 warn `style-numbering`. | MC16, MC52, MC53 |
| PC6 `listSlots` | A hand-made input `{ a: { th: '[TH: h1]', en: 'E1' }, list: [{ th: '[TH: h2]', en: 'E2' }, { th: 'plain', en: 'E3' }] }` gives the literal list: `a` with `h1` and `E1`, `list.0` with `h2` and `E2`, `list.1` with `null` and `E3`. The fixture count equals `counts.slots`. | MC57 to MC59 |
| PC7 Snapshot and release | Each allowed kind, tagged on a step, passes `node-ids` (loop over the 4 kinds). An added snapshot node `sci.test.domain.root` of kind `domain`, tagged: `node-ids` fails with `kind_not_allowed` and the id in the detail. The one-segment `sci.test` tagged: `objectives` and `node-ids` fail. `release-verify` with the matching synthetic release folder passes. A snapshot with one node removed fails it with the cause `ids`, and the detail holds no id. An unreadable folder throws `ReleaseError`. | MC22 to MC25, MC54, MC55 |

PC2 cases (row: defect, expected failing set):

| Row | Cases | Expected set |
|---|---|---|
| `schema` | a top-level key `extra`; `version` 2 | `schema` only |
| `steps` | step 12 dropped; a 13th step appended; steps 2 and 3 swapped; step 4 replaced by a copy of step 3; an unknown id at position 2; a wrong `number` | `steps` only. The detail names the path. |
| `kinds` | step 5 with `kind: 'english'`; step 1 with `kind: 'inquiry'` | `kinds` only |
| `objectives` | `objectives: []` on each of the 12 steps (loop); a missing key; a non-array; a malformed id (`sci.test`, `Sci.test.a`) | `objectives` only for the first three, `objectives` and `node-ids` for the malformed id |
| `node-ids` | a well-formed id that the snapshot lacks, in step 2; an unknown id in `lesson.indicator` and `meta.indicator` together | `node-ids`, and also `indicator-tagged` for the second |
| `meta-agree` | `meta.indicator` set to another listed id; `meta.lesson_number` 2; `meta.grade` 4 | `meta-agree` only. The detail names the key. |
| `indicator-tagged` | `lesson.indicator` and `meta.indicator` both set to a listed id that no step tags | `indicator-tagged` only |
| `release-pin` | `release.label` changed; `release.knowledge_space_sha256` changed; `meta.release_label` changed | `release-pin` only. The detail names `label`, `sha256`, or `meta`. |
| `answer-refs` | a dangling `answer_option_id`; a missing one; two options with one id; a shorter, a duplicate-entry, and an unknown-id `definition_order`; two match items with one id; a dangling and a missing `answer_word`; a missing `model_answer`; a missing `answer` on each of the 4 inquiry steps (loop); `{ kind: 'weird' }`; `{ kind: 'open', text }`; a missing step 7 | `answer-refs` only (the missing step 7 also fails `steps`) |
| `en-text` | an `en` of `''`; of spaces; a missing `en` key; a number | `en-text` only |
| `th-slots` | a `th` of plain English; `''`; a number; a missing key; a hint of 81 characters; a hint with `]` | `th-slots` only |
| Thai in text | Thai in an `en`; Thai text in a `th`; Thai in `meta.title`; Thai in a key name | `thai-chars` and the rows that apply (`en-text` for the `en`, `th-slots` for the `th`) |
| `pictures` | a `forge_brief` of `''`, of spaces, or missing | `pictures` only |
| `raw-keys` | each deny name and a case variant (`File`, `AUDIO_url`) at 4 places: top level, `meta`, a step, a picture; a deny key inside an array element | `raw-keys` only. The detail names the path, not the value. |
| `raw-keys` control | the words `file` and `audio` inside string values | no failing row (A7) |

#### 4.3.3 `science-package-cli.test.ts`

Each row spawns the real script (P2-D12). Output means standard output plus standard error.

| Group | Asserts | Falsified by |
|---|---|---|
| PL1 Pass | A good package with a synthetic snapshot file and release folder: exit 0. Labels parsed with anchored patterns: `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`, `slots: <n>` equal to the `listSlots` count, `fails: 0`, `result: pass`. The row ids, read from the lines `PASS`, `WARN`, or `FAIL` followed by an id, equal the literal list in order. The `release-verify` line reads `PASS`. | ML1, ML15 |
| PL2 Fail | A dangling answer reference: exit 1, `FAIL answer-refs` present, `result: fail`. An unknown id: exit 1, `unknown_ids: 1`, and the id in the output (spec). | ML1 |
| PL3 Warn | Style deviations only: exit 0, `warns` parsed as an integer and equal to the deviating rows. | ML1 |
| PL4 Json | `--json` output parses. It has the keys `file`, `checks`, `counts`, `fails`, `warns`, `result`. Its counts equal the text labels of the same run. | ML8 |
| PL5 Exit 2 | No argument; an unknown flag; a missing package; a directory; invalid JSON; a missing `--snapshot`; a snapshot that is not JSON; a missing release folder; two packages; `--slots` with `--json`. Each exits 2 with empty standard output. `--help` exits 0. | ML2, ML3, ML12 to ML14, ML16 |
| PL6 Slots | The line count equals the `slots` label of the check mode. Each line has 3 tab-separated fields. A tab, a line feed, and a backslash in an `en` print escaped, and the line count holds. `--slots` needs no snapshot. A Thai code point in an `en`, a `th`, a key name, and a JSON escape of U+0E01 each give exit 1, empty standard output, and `error: thai_chars <n>` with the exact count. | ML4, ML7, ML9, ML11 |
| PL7 Output hygiene | For a failing package, a unique English marker string of a lesson field is not in the output. A key made of Thai code points: the output is ASCII and shows the escape. Every run's output is ASCII. | ML5, ML6 |
| PL8 Read-only | The sha256 and the listing of the package, snapshot, and release folders are equal before and after each mode. No new file appears in the folders or in the working directory. | ML10 |

### 4.4 Mutants the Red role must kill

Each mutant is one edit of the scratch reference (section 4.5). A mutant runs only the file that holds its rows (`MG` the schema file, `MC` the checks file, `ML` the CLI file). The Red log holds one row per mutant ID, with the first failing test and a non-zero exit. A grouped line lists its mutants in order, and each gets its own row. A survivor means Red sharpens a test in the same round. A scripted loop makes the families.

| Mutants | Edits | Expected first failure |
|---|---|---|
| MG1 to MG5 | `meta` not strict; `meta.indicator` optional; `lesson_number` unbounded; `grade` the literal 3; `meta.book` pattern removed | PS2 |
| MG6, MG7 | `approval` has no default; one part defaults to `approved` | PS1 |
| MG8 to MG10 | a partial `approval` loses the other defaults; `status` is a free string; an unknown part is accepted | PS4 |
| MG11, MG12 | `lesson` is `z.unknown()`; the top level is not strict | PS5 |
| MG13 | the schema accepts a Primary package | PS6 |
| MG14 to MG17 | `readPackageFile` accepts a directory; it accepts a 2 MiB file (no cap); the loader accepts a root of `[]` or `null`; the message holds a value | PS7 |
| MG18 | `export type SciencePackage` removed | `PROJECT_TSC` only |
| MG19 | the `SCIENCE_APPROVAL_PARTS` literal loses one part | PS1 |
| MG20, MG21 | the sha256 pattern accepts upper case; `release` is not strict | PS3 |
| MG22 | `meta.title` accepts Thai | PS2 |
| MC1 to MC15 | each of the 15 FAIL-class rows always passes (one mutant per row id) | PC2 or PC7 (that row) |
| MC16 | each of the 10 style rows always passes (loop, logged as MC16-1 to MC16-10) | PC5 |
| MC17 to MC19 | `steps` checks the length only; `steps` ignores `number`; `kinds` accepts either kind | PC2 `steps`, `kinds` |
| MC20, MC21 | `objectives` accepts an empty list on step 12 only; the grammar allows one segment | PC2 `objectives` |
| MC22 to MC25 | `node-ids` allows `domain`; allows only `skill`; skips `lesson.indicator` and `meta.indicator`; passes with no snapshot | PC7, PC2 |
| MC26 | `unknown_ids` counts uses, not distinct ids | PC4 |
| MC27, MC28 | `meta-agree` skips `grade`; skips `lesson_number` | PC2 `meta-agree` |
| MC29 | `indicator-tagged` reads step 1 only | PC2 `indicator-tagged` |
| MC30 to MC33 | `release-pin` skips the sha256; skips the label; skips `meta.release_label`; passes with no snapshot | PC2 `release-pin`, PC7 |
| MC34 to MC38 | `answer-refs` skips option-id uniqueness; checks the `definition_order` length only; skips `answer_word` membership; skips `model_answer`; skips the `answer` of step 8 only | PC2 `answer-refs` |
| MC39 to MC41 | `en-text` accepts spaces; `th-slots` accepts Thai text; the hint limit is 81 | PC2 |
| MC42, MC43 | `thai-chars` ignores key names; counts lines, not code points | PC2, PC4 |
| MC44 to MC46 | `raw-keys` is case-sensitive; checks the top level only; flags string values | PC2 `raw-keys` |
| MC47 | the walk skips array elements (`slots`, `en-text`, `th-slots`, `raw-keys`) | PC2, PC4 |
| MC48, MC49 | `en-text` passes with 0 fields; a row throws on malformed input | PC3 |
| MC50 | the walk assigns by key into a plain object (`__proto__`) | PC3 |
| MC51 | a detail holds an `en` value | PC2 (detail read) |
| MC52, MC53 | a style row returns `fail`; the paragraph bounds are off by one | PC5 |
| MC54, MC55 | an absent release gives `pass`; a release mismatch is ignored | PC7 |
| MC56 | `pictures` accepts an empty `forge_brief` | PC2 `pictures` |
| MC57 to MC59 | `listSlots` sorts the paths; gives a wrong hint; its length differs from `counts.slots` | PC6 |
| MC60 | the deny set holds the key `caption` | PC1 |
| ML1, ML2 | the exit is 0 on a FAIL; a usage error exits 1 | PL2, PL5 |
| ML3 to ML5 | a missing `--snapshot` is accepted; `--slots` prints without the Thai refusal; the output holds a non-ASCII key | PL5, PL6, PL7 |
| ML6, ML7 | the check output holds an `en` value; `--slots` does not escape a tab or line feed | PL7, PL6 |
| ML8, ML9 | `--json` has other keys or also prints text; the `slots` label differs from the `--slots` line count | PL4, PL6 |
| ML10, ML11 | the script writes a file; `thai_chars` counts the file text, not the decoded strings | PL8, PL6 |
| ML12 to ML16 | a `ReleaseError` gives exit 1; invalid JSON gives exit 1; two packages are accepted; `--release` is ignored; `--help` exits 2 | PL5, PL1 |

### 4.5 Red proof protocol

Section 3.5 holds, with these changes.

1. The Red role writes only the files of section 4.3. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly them after the Red commit. The fixture diff has no deleted line.
2. Red at the base: `RED_TEST_COMMAND` exits non-zero. Each file fails at suite level (an unresolved import of `lib/science/package` or `lib/science/checks`, or a missing script). The log lists any row that passes at the base. Only the read-only rows of PL8 may pass.
3. Reference proof: a scratch copy of `dashboard/` under `~/.cache/sci-p2-red/`. The reference adds only `lib/science/package.ts`, `lib/science/checks.ts`, and `scripts/check-science-package.ts`. It is never committed. `RED_TEST_COMMAND` in the scratch exits 0 with no skipped test.
4. Mutants of section 4.4, one edit at a time, `--bail=1`, each against its own file. Each exits non-zero.
5. `PROJECT_TSC` at the Red commit exits non-zero. Every error comes from an unresolved `lib/science/package` or `lib/science/checks` import or a missing export (TS2305, TS2307, TS2339, TS2724). The log lists the codes and files.
6. `THAI_GREP`, `ASCII_GREP`, and `RELEASE_LEAK_CHECK` with `--cached` pass before the commit.
7. One commit by explicit path: `measure(red): science P3 lesson 1 Phase 2 tests (track_id: science_p3_book1_lesson1_20261204)`.

### 4.6 Commands and gates

`RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` of Phase 2 (`plan.md` now names three files; one `HEAVY` wrapper at a gate):

```
cd dashboard && CI=true npx vitest run __tests__/science-package-schema.test.ts __tests__/science-package-checks.test.ts __tests__/science-package-cli.test.ts --maxWorkers=1
```

Window excludes. While the Phase 2 Red window is open, a `PROJECT_TESTS` run adds these flags and names them in its log:

```
--exclude '__tests__/science-package-schema.test.ts' --exclude '__tests__/science-package-checks.test.ts' --exclude '__tests__/science-package-cli.test.ts'
```

The Red gate does not run the full suite. The Green gate runs it with no `--exclude`.

Scoped lint (the Green gate, in `dashboard/`, `.ts` paths only):

```
npx eslint --max-warnings 0 lib/science/package.ts lib/science/checks.ts scripts/check-science-package.ts __tests__/science-package-schema.test.ts __tests__/science-package-checks.test.ts __tests__/science-package-cli.test.ts __tests__/fixtures/science-fixtures.ts
```

| Gate | Passes when |
|---|---|
| Red gate | Section 4.5, items 1 to 6, hold. The mutant table is complete and every row is non-zero. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. `PROJECT_TESTS` exits 0 with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list of section 2.1, and the scoped lint exits 0. The guards of section 4.7 pass. `git diff --stat <red_sha> <green_sha> -- <the 3 test files and the fixture>` lists 0 files. |
| Closeout (manual verification task) | The Green gate commands exit 0 at the head. The real package run of section 4.9 is recorded. The review pass logs exist, and the content review result is by log path. |

### 4.7 Guards that run in Phase 2

- **`SCHEMA_DIFF_GUARD`** (plan.md row; `<track_base_sha>` is `19de6eff`, the Phase 1 base). Commands 1 to 3 and the F11 control as in section 3.7, at the Green gate. Two Phase 2 additions, at the repository root, with `<phase_base_sha>` of Phase 2:
  - `PHASE1_FROZEN`: `git diff --stat <phase_base_sha> HEAD -- dashboard/lib/workbook-schema.ts dashboard/lib/science/release.ts dashboard/scripts/science-release-snapshot.ts dashboard/__tests__/science-lesson-schema.test.ts dashboard/__tests__/science-release-snapshot.test.ts dashboard/__tests__/science-release-snapshot-gap.test.ts` prints nothing. Control: the same command against a scratch repository where one of those files has a changed line prints a line.
  - `PHASE2_WRITE_SET`: `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly 7 paths: the 3 test files, the fixture module, `dashboard/lib/science/package.ts`, `dashboard/lib/science/checks.ts`, and `dashboard/scripts/check-science-package.ts`, and no other path. A gap test file needs a dated plan note. Control: the same command with an extra file in a scratch repository lists it.
- **`RELEASE_LEAK_CHECK`** (plan.md row, with its control and `--cached` form). Also `PACKAGE_PATHS`: `git ls-files | grep -ciE '(^|/)s01\.json$|(^|/)slots\.txt$|sci-th-primary|science-p3'` prints 0, and `git status --short | grep -ciE 's01\.json|slots\.txt|sci-th-primary|science-p3'` prints 0. Control: `printf 'x/s01.json\n' | grep -ciE '(^|/)s01\.json$|(^|/)slots\.txt$|sci-th-primary|science-p3'` prints 1.
- **`THAI_GREP`** and **`ASCII_GREP`** (plan.md text, with controls). The `THAI_GREP` handoff counts: `grep -rcP` on `~/Desktop/handoff/science-p3-b1/snapshot` and `~/Desktop/handoff/science-p3-b1/package`: every count 0. Also `grep -cP` on `~/Desktop/handoff/science-p3-b1/slots.txt`: 0.
- **Review A commands** (as in section 3.7, each with its control), with the Phase 2 files: skipped tests in `'dashboard/__tests__/science-*'` and the fixture; media calls in `dashboard/lib/science` and `dashboard/scripts/check-science-package.ts`. Add: `git grep -n -I -E 'writeFile|appendFile|mkdir|createWriteStream|rmSync|unlinkSync|renameSync' HEAD -- dashboard/lib/science/package.ts dashboard/lib/science/checks.ts dashboard/scripts/check-science-package.ts` prints nothing. Control: the same pattern with `-c` on `dashboard/scripts/science-release-snapshot.ts` counts 1 or more.
- `PRIMARY_GUARD` does not run in Phase 2. `lib/lesson-package/**` is in the protected list of `SCHEMA_DIFF_GUARD` command 2.

### 4.8 The content task (route: Claude, one round)

The task writes the English lesson 1 into `~/Desktop/handoff/science-p3-b1/package/s01.json`. The checker is the acceptance test for form. The review pass is the acceptance test for meaning.

**What the role may read.** The spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/*`, the scripts, the synthetic fixture module (for the shape only), the real snapshot, `source-notice.txt` and the knowledge-space file of the release for exactly two nodes: the pin `sci.th-primary.indicator.1-2.p3.1` and the row `sci.th-primary.row.1-2.p3` (their Thai text, their edges), and the Cambridge vocabulary inventory for the Starters list (`../mastery-advantage/english/cefr-vocabulary/data/cambridge-vocabulary-inventory.json`, read only: the entries whose `exams` list holds `pre-a1-starters`, 495 at the probe). It opens no other release node, no Primary lesson, no template, and no week file. It writes only `s01.json`, the content log in `measure/runs/`, and scratch files in `~/.cache/sci-p2-content/`. Thai text read from the source stays in the terminal. The role writes it into no file.

**What the file holds.**
- `meta` and `release` come from the real snapshot by a script (label and sha256), not by hand. `meta.book` is `science-p3-b1`. `approval` is absent (all draft).
- 12 steps in order, with the fields of P1-D5. `lesson.indicator` is the pin. Every step has node tags from the real snapshot only. The default tag map of spec (b) applies. A change needs a reason. The log records each change by step number, with no node id other than the pin.
- Every `th` is a slot marker `[TH: <hint>]`. The hint is 2 to 8 English words that name the role of the Thai line (for example, an instruction to pupils, the support line of paragraph 2, a model answer). It is not a translation. The file holds 0 Thai characters.
- Answer references for every graded item. Steps 5 and 6 (the class survey and the class data) carry `open`. Steps 8 and 10 carry a model answer.
- Three placeholder pictures with a `forge_brief` of one to three English sentences (a safe classroom or farm scene, no brand and no style name), a bilingual caption, and a `step`. No file key, no audio key, no paid generation.
- The style defaults of section 4.2.4 are met, so the 10 style rows pass. `definition_order` is the identity order.

**Topic and science.** The topic is what humans and animals need to live and grow (indicator 1.2 P3/1, `describe`, using information that the class collects). The core content stays inside the row: humans and animals need food, water, and air. Food helps the body grow and stay strong. Water helps the body work. Air is for breathing. The text makes no other science claim (no sunlight, shelter, or medical claim).

**Inquiry steps.** Step 5 Investigate uses safe classroom materials (paper, pencils, a tally sheet, picture cards) and one safety line. It collects information from the class (a class survey or an observation of pictures). Step 6 Record Data holds the table for that data. Step 8 Explain gives claim, evidence, and reasoning frames. Step 10 Apply asks one new situation.

**Reading level (P3 Thai learners of English, about age 8 to 9, Starters level).** These are defaults, checked by an advisory scratch script (not a gate). The script prints labeled counts only: `sentence_max_words` and `non_starters_words`.
- Article and questions: one idea in each sentence, 12 words or fewer, present simple, no passive, no idiom.
- Instructions: an imperative of 10 words or fewer. A question stem: 12 words or fewer. A choice: 6 words or fewer.
- Words come from the Starters list, the 8 glossed science words, and the names of the animals used. The role lowers `non_starters_words` before it stops. The log gives the final number and no word.
- Numbers: paragraph numbers 1 to 4, and the numbering of every list 1 to n (the `style-numbering` row).

**Blocking set of the review.** A finding blocks only when it is wrong output: (1) an answer reference or model answer that is scientifically wrong or does not fit its question; (2) a statement that is false or outside the row; (3) a step that pupils cannot do (a missing material, or a missing picture they must use); (4) an unsafe activity; (5) Thai in the file; (6) a tag that does not fit its step. Everything else goes to `measure/tech-debt.md`.

### 4.9 The real package run (route: Claude) and proof

The run happens in the orchestrator environment, after the content task and the Green gate code. It is never a vitest test.

1. `PACKAGE_CHECK`: exit 0 with 0 FAIL. Record the labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails`, `warns`, and `result`. Expected: `steps: 12`, `unknown_ids: 0`, `thai_chars: 0`.
2. Cross-check `slots` with an independent walk: a scratch `python3 -I` script counts the objects that have a `th` or `en` key in the real JSON and prints one label, `slots_independent`. It equals `slots`. The record gives both numbers.
3. `SLOT_LIST` to `slots.txt`: the line count (`wc -l`) equals `slots`. The Thai count of `slots.txt` is 0.
4. `RELEASE_VERIFY` (the Phase 1 command) exits 0. The `PACKAGE_CHECK` row `release-verify` passes with `--release`.
5. The style rows: the 10 pass. A WARN needs a note by step number.
6. A scratch script prints labeled counts: `objectives_per_step` as 12 integers, `pictures` (3), `approval_parts_draft` (4).
7. `grep -cP` for Thai on `s01.json`: 0. `PACKAGE_PATHS` prints 0 twice. `git status --short` shows no new path.
8. The record holds labels, counts, and hashes only: no lesson text and no node id other than the pin.

### 4.10 Fixtures, mocks, and live-behavior proof

- Fixtures are synthetic and ASCII. There is no mock. The checks rows run the real checker. The CLI rows run the real script.
- Live behavior: PS and PC run the real schema and the real checker on in-memory values. PL runs the script on temporary files. The real package is read once, by the real run of section 4.9.
- Artifact checks: the diff guards, the greps, the scoped lint. Compile-time check: PS8 under `PROJECT_TSC` only.
- Not proven by any test: whether the lesson is good science and good English. Section 4.8 (the review pass) is the only check of meaning.

### 4.11 Architecture guardrails and changed-contract risks

- `workbook-schema.ts`, `release.ts`, and the snapshot script do not change (P2-D11). `lib/lesson-package/**` does not change.
- `package.ts` imports from `workbook-schema.ts` and `zod` only. `checks.ts` imports `workbook-schema.ts`, `release.ts`, and `package.ts`. No Next.js, media, or template import.
- No file write in `package.ts`, `checks.ts`, or the script (the Review A command of section 4.7).
- The changed-contract risk is the check id list, the label names, and the `--slots` format. Phase 3 reads `slots.txt`, and `PACKAGE_CHECK` is part of the Phase 3 Green gate. The names are fixed in P2-D4 and section 4.2.3.
- The schema is strict and the rows are raw. A future field in `ScienceLessonSchema` is rejected by the old package files until they are updated. That is intended.

### 4.12 Anti-pattern coverage (Phase 2)

| ID | Defense in Phase 2 |
|---|---|
| A3 | The count labels are parsed with anchored patterns (`^slots:\s*(\d+)$`). `thai_chars` equals an exact inserted count. `slots` equals a hand-made literal and an independent walk, and is above 0. The row ids equal a literal list, not a length. |
| A4 | A row with nothing to check fails (the `{}` case). Every loop list has a floor. The row-skip family kills a dead row. The control package and the styled builder prove that a row can pass. The Red log names rows that pass at the base. No `it.skip`, `it.todo`, `skipIf`, `.only`, or `it.fails`. |
| A5 | A task becomes `[x]` only with its SHA and an exit code. The package is not called "checked" without the `PACKAGE_CHECK` exit and labels. `plan.md` holds no count. |
| A6 | The content log claims labels only. `approval` stays draft. No "approved", "Thai ready", or "verified" claim for the lesson. |
| A7 | The `raw-keys` filter reads key names, not values, and has a control with the words inside values. Failure rows read the row id and the path, not a word of a message. The deny set is a pinned literal. |
| A9 | No test reads `measure/tracks`, the handoff folders, the real snapshot, or the real package. |
| A2, A10 | Not applicable. A1 and A8 are retired. The catalog holds no A11 entry. |

### 4.13 Review applicability (Phase 2)

One review pass covers the following (light gates). Only a wrong-output finding blocks.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red log (reference proof and mutants), the guards of section 4.7, the Phase 1 freeze, and the no-hard-coding check (the Green code holds no value from a fixture). |
| Security (B) | Narrow | The CLI argument handling, no write by the script, no lesson text and no Thai in check mode, the Thai refusal of `--slots`, the 1 MiB read cap, and no real data in a committed file or a log. |
| UX/API (C) | Yes | The check ids, the labels and exit codes, the `--json` keys, the `--slots` format, and the exports of P2-D2. |
| Content review | Yes, on a Claude route, in the same pass | Section 4.8: the blocking set. It reads the real package. Its log holds findings by step and item number, no lesson text, and no node id other than the pin. |
| Adversarial testing | No separate role | The hostile rows are in Red (PC2, PC3, PL5 to PL8). |
| Browser | No | No rendered page in Phase 2. |

### 4.14 Roles and routes (Phase 2)

| Task | Route | Rule |
|---|---|---|
| Red | any, family A | Synthetic and ASCII. It opens: the spec, the plan, this file, the Science block of `workbook-schema.ts`, `lib/science/release.ts`, the Phase 1 tests and fixture, and existing tests. It does not need `lib/lesson-package/`. |
| Green | any, a family different from Red | Same file rule. |
| Content | Claude | Reads the real snapshot and two release nodes (section 4.8). Writes the real package. |
| `PACKAGE_CHECK`, `SLOT_LIST`, real `RELEASE_VERIFY` | Claude | A FAIL detail names real ids. The slot list holds the lesson text. |
| Green gate | any | Commands on synthetic files. The handoff greps print counts only. |
| Review pass: A, B, C | any independent role | Reads logs and the committed diff. Never opens the real package. |
| Content review | Claude | Reads the real package. |

A non-Claude role never opens: the release folder, a handoff folder (the real snapshot, package, or slot list), a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts`, or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

### 4.15 phase_base_sha capture point

- `bb3417e0` is the role base. It predates the strategy commit. Never embed it as the phase base.
- This role commits `test-strategy.md`, `plan.md`, and its log in one commit. The orchestrator runs `git rev-parse HEAD` right after it lands, with no other commit between.
- That value is `phase_base_sha` of Phase 2. The orchestrator writes it into the Phase 2 heading as `[phase_base_sha: <sha>]`. It is immutable. The heading edit changes `plan.md` only.
- The capture comes before the Red role edits a file outside `measure/`.
- `track_base_sha` stays `19de6eff` (the Phase 1 base) for `SCHEMA_DIFF_GUARD`.

## 5. Defaults and open items for the orchestrator

1. P1-D1 to P1-D14 are defaults. The ones with the largest effect: P1-D2 (names Phase 2 imports), P1-D8 (the loose snapshot id grammar, from the probe), P1-D12 (`grade` is 1 to 6, not the literal 3), and P1-D13 (strict pictures).
2. `plan.md` edits of this role (the commit holds them): the `RELEASE_LEAK_CHECK` first pattern is now `th-primary`; `SCHEMA_DIFF_GUARD` names its positive control; `PROJECT_LINT` records the measured base; the Phase 1 Red, Green, and snapshot task lines name their rows and routes; the `phase_base_sha` line names the capture point after the strategy commit; F10 is in the Phase 3 Red and Green task lines and in `PRINT_COMPILE`. `spec.md` has one F10 line.
3. Capture `phase_base_sha` as section 1.3 says.
4. Debt rows for the orchestrator to write (this role may not edit `tech-debt.md`), none of them wrong output today: (a) review F7: field types beyond P1-D5 stay open (lengths, optional keys); (b) review F12: `RELEASE_LEAK_CHECK` finds patterns, not arbitrary titles or history; (c) the `domain` id has one segment, so the objective grammar and the snapshot grammar differ on purpose (P1-D8); (d) `lesson-generator.ts` still sends an empty `responseJsonSchema` (existing row).
5. Guard event: the measure-guard blocked one scratch write under `~/.cache` because the board has no `[~]` task. This role did not mark a plan task `[~]`, because the "Record the base" task is not its task. It ran the zod probe read-only instead.
6. PM question with a default (P1-D12): may `grade` accept 1 to 6? Default: yes, because Book 2 is P4.
7. The "Record the base" task includes the `PROJECT_LINT` base list. This file already records it (section 2.1). The task copies it into the Phase 1 log.
8. Phase 1 `RELEASE_VERIFY` and the real snapshot run in the orchestrator environment (route: Claude). No push follows. All pushes stay held.
9. Phase 2: P2-D1 to P2-D14 are defaults. The ones with the largest effect: P2-D3 (every row reads the raw JSON, so each row can be killed alone), P2-D4 (25 fixed row ids), P2-D6 and section 4.2.3 (the `--slots` format that Phase 3 reads), P2-D7 (the `raw-keys` deny set), and P2-D10 (the real run is a Claude route).
10. Phase 2 `plan.md` edits of this role (the commit holds them): the Phase 2 `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` name 3 files (a new `science-package-cli.test.ts`); `PACKAGE_CHECK` and `SLOT_LIST` name their exact formats and the Claude route; the Phase 2 task lines name rows, decisions, and exports; the run task `PACKAGE_CHECK, SLOT_LIST, RELEASE_VERIFY` changes from `Route: any (labels only)` to `Route: Claude`; the Green gate task adds the Phase 2 guards.
11. PM question with a default (P2-D10): the real run of `PACKAGE_CHECK` and `SLOT_LIST` is a Claude route. Default: yes, because a FAIL detail names real node ids and the slot list holds the lesson text.
12. Phase 2 debt candidates for the orchestrator (this role may not edit `tech-debt.md`), none of them wrong output today: (a) the Science check ids are a new report format that the Primary checker does not share; (b) the package schema is strict, so a later change of `ScienceLessonSchema` needs a package update; (c) the style rows are WARN defaults of the spec and carry no proof that a lesson is good text.
13. Content note for the orchestrator: the Phase 1 debt N1 F4 (two questions can share a number) is covered for lesson 1 by the WARN row `style-numbering` and by the content rule of section 4.8. Phase 3 must still check the printed numbering.
14. Phase 2 capture point: section 4.15 (right after this strategy commit).
15. Phase 3: P3-D1 to P3-D18 are defaults. The ones with the largest effect: P3-D3 (an isolated Handlebars environment and its own CSS), P3-D6 (numbers and letters from position), P3-D9 (the title string), P3-D10 (the PDF folder), and section 7.9 (the Claude role uploads and opens the Task).
16. Phase 3 `plan.md` edits of this role (the commit holds them): the Phase 3 `RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` name 2 files (a new `science-render-cli.test.ts`); `PRIMARY_GUARD` names the Red probe; `PRINT_COMPILE` uses the handoff `pdf/` folder and the new labels, and its route changes from `any` to `Claude`; `LOOK_CHECK` names its design; the Phase 3 task lines name rows, decisions, and the Thai draft design; a dated note records the PDF folder.
17. PM questions with defaults (Phase 3): (a) P3-D10, the PDFs stay in `~/Desktop/handoff/science-p3-b1/pdf/` and not in `print-ready` (the PM order of this phase; the spec text names `print-ready/science`); (b) P3-D9, the title is `Science Advantage Workbook - Lesson <n>: <meta.title>`; (c) section 7.9, the Claude role runs `drive-review` and `jobslib.tasks_send` once (fallback: the orchestrator and the PM do it); (d) section 7.10, the Mastery request date needed is 2027-01-09.
18. Phase 3 debt candidates for the orchestrator (this role may not edit `tech-debt.md`), none of them wrong output today: (a) the fixed English labels of the shell and key (`Step`, `Picture`, `Answer Key`, `Answers vary`) are not bilingual; (b) the Science CSS is a separate base that the Primary template does not share, so two print styles exist; (c) the renderer reads its partials from `process.cwd()`, so a later route needs the folder lookup of `lib/lesson-package/files.ts`; (d) the real hash probe lives under `measure/runs/` and is not a test.
19. Phase 3 record note: the Phase 1 strategy (section 3.3) says the answer ids of the fixture are `b`, `c`, `a`, `b`. The fixture holds `a`, `c`, `a`, `b`. Section 7.3 uses the fixture value, and no test changed.
20. Phase 3 capture point: section 7.16 (right after this strategy commit).

## 6. Not tested here, and why

- The real release content: only the real snapshot task reads it, with labels and counts. No vitest test reads it (Option A).
- Thai quality and the Thai slot flow: Phase 3 (Thai draft) and a later card.
- Rendering, the answer key print, the document title, and PDF/X-1a: Phase 3.
- The package schema and the checker: Phase 2.
- The AI-facing schema (`responseJsonSchema`): out of scope. No site sends the Science shape to a model.
- Exact field types beyond P1-D5 (review F7): debt.
- A Science lesson reaching the Primary routes or the editor: not wired, not a goal. A Science lesson fails `WorkbookLessonSchema` there (SC8).
- Whether lesson 1 is good science and good English for a P3 pupil: no test reads meaning. The content review of section 4.8 is the only check, and its blocking set is fixed.
- The real package: only the real run of section 4.9 reads it, with labels and counts. No vitest test reads it (Option A).
- Thai quality and the Thai draft: Phase 3. The package holds slot markers only.
- The approval flow (who sets `approved`): not wired. Every part stays draft in this track.
- A package field that the later renderer needs but the schema lacks: Phase 3 finds it. A schema change then needs a dated plan note.
- The page layout, the clipping, the size of a write-in area, and the taste of the pages: no automated test. The look check (section 7.8.2) is the only check.
- The embedded fonts and the PDF/X-1a conversion: `PRINT_COMPILE` (`pdffonts`, `make-pdfx.ts --check`), not a test. RN16 proves only that the forbidden CSS tokens are absent.
- The Thai text itself: the sheet is a draft that Daniel checks. No test judges Thai.
- Google Drive and Google Tasks behavior: the role uses the existing tools once, and the log records links and ids. No test calls them.
- Print on other browsers or with another print path: not tested. The print path uses system Chrome.

## 7. Phase 3: Print compile, look check, Thai draft, and closeout (risk: high)

Written 2026-12-04 at role base `5642fcd1`, after the Phase 2 checkpoint records (`16258713`, `5642fcd1`). Sections 3 and 4 stay valid. The package API of section 4.2.1 is the input of this phase. The notes of the old preliminary section 7 (review F10, the isolation risk) are folded in.

### 7.1 Probe facts (2026-12-04, HEAD `5642fcd1`; scratch calls, no repository file written)

- Phase 2 is accepted (`phase-acceptance-p2-88cc0bc8.json`). Its product code, the real package, and the real slot list exist. Real package labels that matter for print: 12 steps, 88 slots, 4 fill sentences that hold a blank run, 8 match items in identity order, 3 pictures (steps 1, 3, 5), step 6 in `table` mode with 4 columns and 6 rows, step 4 with 4 rows, step 5 and 6 answers `open`, step 8 and 10 answers `model`. `slots.txt` has 88 lines.
- The wrapper `wrapSingleLessonDocument(lessonHtml, answerKey, options)` (`lib/workbook-document-wrapper.ts`) forces `lessonsOnly`. The page defaults to A4 (`210mm 297mm`) unless `pageSize` is set. `getPrintStyles` defaults to the book page `210mm 285mm`. The head holds the title `<brandName(type)> Workbook - <series>` (line 45), the unpkg Paged.js script tag, the print font faces, the print CSS, and, for `look: 'chibi-quest'`, the look font faces, `getChibiQuestStyles()`, and the body class `look-chibi-quest`. With a `null` answer key no key section prints.
- `brandName` (`lib/document-wrapper/utils.ts:36-37`) returns `Primary Advantage` or `Reading Advantage`, and only `utils.ts` holds those two strings. Its callers are the head title (line 45), the title page, and the certificate, and the last two are skipped in `lessonsOnly` mode. So the head title is the only leak of the brand in a single-lesson document (review F10). The wrapper and `utils.ts` are protected paths.
- The Chibi Quest CSS is a delta on the classic template CSS (rules such as `.look-chibi-quest div.section-header` with `!important`). It is not self-contained. The Science markup therefore needs its own base CSS (P3-D3).
- The Primary renderer (`lib/template-renderer.ts`) uses the global `Handlebars`: `registerHelper` for `icon` and `concat`, `registerPartial` for the groups `primary`, `secondary`, and `shared` (read from `process.cwd()/templates/partials`), and module caches (`cachedTemplates`, `registeredPartials`, `partialsReady`). `renderMultipleLessons` wraps each lesson in `div.lesson-section`. The Primary template output is a complete HTML document (DOCTYPE, head with its own `<title>`, about 1,200 lines of CSS) and ends with a fixed `Primary Advantage` header and a translation section (F21). `Handlebars.create()` gives an isolated environment with its own helpers and partials.
- Thai in templates: only `primary_template.html` holds Thai (1 line). The partial folders `primary`, `secondary`, and `shared`, and every file of `lib/document-wrapper`, hold 0 Thai lines. No `templates/partials/science` folder exists. `{{{` appears in `templates/partials/primary/vocabulary-practice.html` (1 line), which serves as the `TRIPLE_GREP` control.
- `renderPagedPdf(browser, htmlFile, pdfFile, pagedSrc)` loads a `file://` URL: no server and no port. `scripts/print/make-lesson-pdfs.ts` is the pattern: build the document, strip the unpkg script tag, write a temporary HTML file, `chromium.launch({ channel: 'chrome' })`, `renderPagedPdf`. System tools exist: Chrome, `pdfinfo`, `pdffonts`, `pdftotext`, `pdftoppm`, `pdfimages`, `gs`, `unzip`. The ICC profile is cached. No listener holds port 3127.
- `make-pdfx.ts` takes the PDF title from the `Title` field of its input. When the input has a Type 3 font, it converts the text to outlines unless `--keep-fonts` is set. That would hide a Type 3 font behind outlines, so `PRINT_COMPILE` checks the fonts of the Chrome PDF first. Ghostscript runs with `TMPDIR=/tmp` inside `make-pdfx.ts`.
- The Phase 1 fixture lesson has option ids `a`, `b`, `c` in position order, answer ids `a`, `c`, `a`, `b`, match ids `m1` to `m5` with `definition_order` `m3, m1, m5, m2, m4`, fill answers `shadow`, `beam`, `screen`, and no blank run in the fill sentences. Position letters equal id letters in that fixture, so a permuted builder is needed to kill an id-derived letter.
- Real Primary lessons for `PRIMARY_GUARD`: 73 files match `git ls-files -- 'primary/*workbook.json' 'secondary/*workbook.json'`. The probe pattern is section 6.7 of the archived strategy of `advanced_layout_component_customization_20260408`.
- Thai hand-off tools: `~/Desktop/advantage-pr/scripts/jobs/drive-review "<name>" <dir> --json` uploads the files of a directory (not recursive) to a dated sub-folder of the Drive folder "Asset requests" and prints the links. `jobslib.tasks_send(cfg, title, notes, due, parent, gate)` creates one Google Task (the title gets the Bangkok date stamp; `gate` names the human gate, and without it a decision line raises). `scripts/jobs/tasks-open` lists the open tasks (read-only). Precedent: the Storytime unit 2 Thai check of 2026-11-25 (one Drive folder, one Google Task with a due date 3 days later).
- Memory files: `measure/tech-debt.md` and `measure/lessons-learned.md` hold exactly 50 lines each. The track has 2 rows in the first file (lines 49 and 50).
- At the base: `PROJECT_LINT` and `PROJECT_TSC` as in section 4.1 (lint exit 1 with the base list, tsc exit 0). The last full pass is in `phase-acceptance-p2-88cc0bc8.json` (evidence, not a gate value).

### 7.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P3-D1 | Order: one Red commit (2 test files, the fixture additions, the `PRIMARY_GUARD` probe), one Green round (Claude: renderer, partials, CSS, key, script), `PRINT_COMPILE` (Claude), `LOOK_CHECK` (Claude), the Thai draft (Claude), the `[b]` Thai line, the hand-off to the PM, the Green gate, project memory, the manual verification, the push (orchestrator). | Light gates: one Red/Green round. The plan order is kept. |
| P3-D2 | Modules: `lib/science/render.ts` (`SCIENCE_PAGE_SIZE`, `scienceDocumentTitle`, `renderScienceLesson`, `renderScienceDocument`), `lib/science/answer-key.ts` (`scienceAnswerKey`), `lib/science/styles.ts` (`getScienceStyles`), `lib/science/output-path.ts` (`checkOutputPath`), and `scripts/print/make-science-lesson-pdf.ts`. `renderScienceDocument(pkg: SciencePackage): Promise<string>` returns the full HTML document. `renderScienceLesson(lesson: ScienceLesson): Promise<string>` returns the fragment of P3-D3. | The tests import these names. Pure parts stay testable without Chrome. |
| P3-D3 | The renderer uses `Handlebars.create()` and reads `templates/partials/science/` from `process.cwd()`. The folder holds 12 step partials named by step id (`before-you-explore.html` and so on), `shell.html`, `picture.html`, and `answer-key.html`; Green may add helper partials. The fragment holds no DOCTYPE, head, or `<title>`. It starts with one `<style data-science>` block from `getScienceStyles()`, because the wrapper has no CSS hook. The Science CSS is a complete base for the Science classes. It may use `CHIBI_QUEST_TOKENS` for colors. | The Primary registry stays untouched. The Chibi Quest delta is not self-contained. The wrapper owns the title. |
| P3-D4 | Brand and shell: the header shows `Science Advantage` and holds no `Primary Advantage` and no `Reading Advantage`. There is no translation section anywhere. Fixed labels of the shell and key (`Step`, `Picture`, `Safety`, `Answer Key`, `Answers vary`, and the like) are English only. The document has the body class `look-chibi-quest`, the page size `210mm 285mm` (explicit), `lang="en"`, `type: 'primary'`, and an empty tagline. | Spec (d) and F3. The A4 default of the wrapper is a trap (P3 row RN12). |
| P3-D5 | The markup hooks of section 7.2.1. Tests read these hooks, never a CSS class. | Green keeps freedom of design. A hook cannot hide in a CSS rename. |
| P3-D6 | Numbers and letters come from position. Every numbered list prints 1 to n by position and ignores the `number` field: article paragraphs, step 7 questions, match items, fill items, step 11 questions, procedure steps. Options print as A, B, C by position. The match definitions column prints in `definition_order` and is lettered A, B, C by position. Option ids and match ids never print. | Phase 1 and Phase 2 debt: two items can share a `number`. Position numbering makes the printed numbers unique and makes the key agree with the page (N1). |
| P3-D7 | The answer key follows the hooks of 7.2.1. Order: the graded steps in step order (5, 6, 7, 8, 9, 10, 11). Step 7: each question number and the letter of the option whose id is `answer_option_id`, by position. Step 9: the match items in item order with the letter of the definition of that item (the position of its id in `definition_order`), then the fill items in item order with `answer_word`. Step 11: each `model_answer`, bilingual. Steps 5, 6, 8, 10: the model answer (bilingual) for `model`, or the exact text `Answers vary` for `open`. A step with no graded item has no entry. The key is the last section of the lesson fragment and starts a new page. | Review F2 and spec (d). |
| P3-D8 | A picture prints as a labeled placeholder box inside the section of its `step`: the text `Picture`, the `slot_id`, and the bilingual caption. It has no `img` element. The `forge_brief` does not print. | Spec (d). The brief is production text. |
| P3-D9 | The document title (review F10) is `Science Advantage Workbook - Lesson <lesson_number>: <meta.title>` (a title in the form of the Primary template title). `renderScienceDocument` replaces the first `<title>` element of the wrapped HTML after wrapping, with escaped text. The document has exactly one `<title>`. | `meta.title` is the only English title in the package, and the wrapper series name is a series, not a lesson. |
| P3-D10 | Output location under Option A: the PDFs go to `~/Desktop/handoff/science-p3-b1/pdf/` (`chrome/s01.pdf`, `chrome/s01-repeat.pdf`, and `Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`). This is the PM order of 2026-12-04 and it replaces the folder `~/Desktop/print-ready/science/` of the spec. A dated note in `plan.md` records it. The folder moves to `print-ready` only on a later PM word. | The lesson is internal until the license answer. |
| P3-D11 | The script contract: section 7.2.2. | Spec (d), plan row `PRINT_COMPILE`. |
| P3-D12 | Print-safe CSS for PDF/X-1a: no `rgba(`, `hsla(`, `opacity`, `box-shadow`, `text-shadow`, `gradient`, `filter`, `backdrop-filter`, or `mix-blend-mode`; no `@import` and no remote `url(`; every `font-family` names only registered static faces; no rule combines a dashed or dotted border with `border-radius` and a background. A write-in row is at least 9 mm high. The test strips CSS comments first. | Lessons-learned 2026-10-20 and 2026-10-02. |
| P3-D13 | Isolation: a Science render registers no partial and no helper in the global `Handlebars`, uses no partial name of another group, and never calls `clearTemplateCache`. The guard is a global-state test and an output test (section 7.3). | The Primary output must stay byte-equal. |
| P3-D14 | `PRIMARY_GUARD` (plan row): the Red role writes the probe `measure/runs/science_p3_book1_lesson1_20261204/real-hash.ts` and proves the mechanism at the base. Its model is section 6.7 of the archived strategy. It is a Red file for the freeze rule. | One exact guard, built before Green. |
| P3-D15 | The Thai draft, the upload, and the Task: section 7.9. | Spec (f), N4, N9. |
| P3-D16 | The hand-off defaults: section 7.10. | Plan task line. |
| P3-D17 | Test environment: `science-render.test.ts` runs in the default jsdom environment and reads the output with `DOMParser`. `science-render-cli.test.ts` has `// @vitest-environment node` and spawns `process.execPath` with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, and `WORKBOOKS_ROOT` set to a temporary fake repository. No test launches Chrome. | Phase 1 and Phase 2 precedent. |
| P3-D18 | Fixture additions are additive only: `buildPermutedScienceLesson()` (option ids in reverse of position order, a `definition_order` that is not the identity, duplicate and zero `number` values), `hostileScienceLesson(text)` (every bilingual `en` set to the text), and `buildSciencePackage` stays as in Phase 2. | The Phase 1 and Phase 2 tests import the file. |

#### 7.2.1 Markup hooks (the contract between the tests and the partials)

| Hook | Meaning |
|---|---|
| `div.science-lesson[data-lesson-shape="science-12"]` | The root of the fragment. It holds `style[data-science]` first, then the header, the 12 steps, and the key last. |
| `header.science-lesson-header` with `[data-brand]`, `[data-lesson-number]`, and an `h1` | `[data-brand]` has the exact text `Science Advantage`. The `h1` holds the bilingual lesson title. |
| `section.science-step[data-step-id][data-step-number][data-step-kind]` | One section for each step, in order. The `h2` of the section holds `[data-step-badge]` (the printed number) and the bilingual title. |
| `span.bl` with `span.bl-th` then `span.bl-en` | A bilingual field. The DOM order is Thai side first. |
| `[data-item][data-item-type]` with `[data-item-number]` | A numbered item. `data-item-type` is `paragraph`, `question`, `match`, `fill`, `language`, or `procedure`. |
| `[data-option]` with `[data-option-letter]`; `[data-definition]` with `[data-definition-letter]` | Options (step 7) and the definitions column (step 9). |
| `table[data-record-table]` or `[data-record-drawing]`; `[data-write-row]` | Step 6 in `table` or `drawing` mode. A `tbody` row and a step 4 write-in line are `[data-write-row]`. |
| `[data-safety]` | The safety line of step 5. |
| `figure[data-picture-slot]` with `[data-picture-label]` | A placeholder box. The label holds `Picture` and the slot id. |
| `section[data-answer-key]` with `[data-key-step]`, `[data-key-item][data-key-n]`, and `[data-key-part]` | The key. `data-key-part` is `match` or `fill` for step 9. The text of a letter or word item is the letter or word only. |

#### 7.2.2 The script contract (`scripts/print/make-science-lesson-pdf.ts`)

- Usage: `make-science-lesson-pdf.ts <package.json> --out <file.pdf> [--dry-run]`. `--out` is required, and there is no default path. `--help` prints the usage and exits 0.
- The script loads the package with `loadSciencePackage` (schema only; no snapshot, because the print holds no id), builds the document with `renderScienceDocument`, strips the unpkg script tag, renders it with `renderPagedPdf` and local Paged.js, and writes the PDF. It prints `pages: <n>` and `result: written`.
- `--dry-run` validates the package and the `--out` path, launches no browser, writes nothing, prints `package: ok`, `out: ok`, `result: dry-run`, and exits 0.
- `checkOutputPath` resolves `..` and symbolic links through the deepest existing ancestor and compares path segments, not string prefixes. It refuses a path inside the repository (`findRepoRoot()`), and it creates no folder before the check passes.
- Exit codes: 0 success. 2 for a usage error, a `PackageFileError`, a schema failure, or a refused `--out`. 1 for a render failure. On exit 2, standard output is empty and standard error holds the reason (`path: code` items for a schema failure; no value).
- Output is ASCII and holds no lesson text and no node id. The script writes only the PDF (and a temporary folder that it removes). It never changes the package.

### 7.3 Red design

Files: `dashboard/__tests__/science-render.test.ts`, `dashboard/__tests__/science-render-cli.test.ts` (new; the plan names the first, and the CLI contract needs its own node-environment file), the additions to `dashboard/__tests__/fixtures/science-fixtures.ts`, and the probe `measure/runs/science_p3_book1_lesson1_20261204/real-hash.ts`. The Red role writes only these files.

**Helpers.** `parse(html)` returns a `DOMParser` document. `steps(doc)` returns the `section[data-step-id]` list. `text(el)` normalizes white space. A number comes from `[data-step-badge]` or `[data-item-number]` text (A3), a title from the `h2`, a letter from `[data-option-letter]`, never from a word of the body (A7).

#### 7.3.1 `science-render.test.ts`

| Group | Asserts | Falsified by |
|---|---|---|
| RN1 Structure | 12 `section.science-step` in the order of `SCIENCE_STEP_IDS`. The badge text of step k is k. `data-step-kind` equals the literal kind map. The heading holds the step title (the `en` of the fixture) with `bl-th` before `bl-en`. | MN1 to MN5 |
| RN2 Bodies | A walk over the fixture lesson finds each bilingual field outside `answer` and `model_answer` (floor: the count measured on the fixture, written in the test). Each field's `en` is in its own step section, inside a `span.bl` whose first child is `bl-th` and whose second child is `bl-en`, and `bl-th` holds the `th` of the fixture. | MN6 to MN8 |
| RN3 Numbers | The permuted fixture (duplicate and zero `number` values): the printed numbers of paragraphs, step 7 questions, match items, fill items, step 11 questions, and procedure steps are 1 to n in order. The numbers of the key items equal the numbers of the printed questions. | MN9, MN13 |
| RN4 Letters | Options print A, B, C by position. The definitions column prints the `definition_order` texts in that order, lettered A to E. The match items print in item order. On the permuted fixture (reverse option ids), the letters still follow position. | MN10 to MN12 |
| RN5 Key structure | `section[data-answer-key]` is the last child of `div.science-lesson`. In the full document, nothing follows it in the body. `data-key-step` ids are exactly `investigate`, `record-data`, `comprehension-check`, `explain`, `vocabulary-practice`, `apply`, `language-questions`, in that order. The key starts a new page (a page-break rule on the section is present in the Science CSS). | MN20 to MN23 |
| RN6 Key values | The oracle is a hand-made literal for the Phase 1 fixture: step 7 letters `A`, `C`, `A`, `B`. Step 9 match letters by item `1:B 2:D 3:A 4:E 5:C`, and fill words `shadow`, `beam`, `screen`. Step 11 model answers (the `en` of the fixture, `th` first). Steps 5 and 6 `Answers vary`. Steps 8 and 10 the model answer. The same table for the permuted fixture is the literal that the Red role derives by hand. | MN14 to MN19, MN24 |
| RN7 Key against the page | For each step 7 question, the option whose text equals the text of the correct option (found in the data) carries the printed letter that the key shows. For each match item, the printed definition that equals the definition of that item carries the letter that the key shows. | MN14, MN15 |
| RN8 Changed reference | One reference is changed per case, in two renders of one process: `answer_option_id` of question 1 (the key letter changes and the other lines stay equal), two entries of `definition_order` swapped (two letters swap), one `answer_word`, one `model_answer`, `open` changed to `model` and back. | MN24 |
| RN9 Inquiry fields | Step 6 in `table` mode: the header cell count equals `columns.length` and the `[data-write-row]` count equals `rows`. In `drawing` mode: a `[data-record-drawing]` and no table. Step 4: the `[data-write-row]` count equals `rows`. Step 5: one `[data-safety]`, the materials, and the procedure in order. | MN50 to MN52 |
| RN10 Pictures | Each picture gives exactly one `figure[data-picture-slot]` in the section of its `step`. The label holds `Picture` and the slot id. The caption is bilingual. The document holds no `img` element and no `forge_brief` text. A lesson with no pictures renders. | MN25 to MN28, MN41, MN55 |
| RN11 Shell and brand | `[data-brand]` text is exactly `Science Advantage`. The document holds neither `Primary Advantage` nor `Reading Advantage`, no `translation-section` element or class, no Thai code point, and no `translation` word in an element class. | MN29, MN30 |
| RN12 Document | Exactly one `<title>` element, and `document.title` equals the pinned string of P3-D9. Hostile titles (`&`, `<`, a quote, `</title><script>`) equal the raw text and give no `script` element. The body has the class `look-chibi-quest`. The CSS holds `size: 210mm 285mm` and no `210mm 297mm`. `style[data-science]` appears once. Two renders of one package are equal strings. | MN31 to MN35, MN53, MN54 |
| RN13 Escaping | The hostile lesson (every `en` is `<img src=x onerror=1>` with `&` and quotes): the document has no `img` and no `script` element, and each walked field shows the text literally. | MN36, MN37 |
| RN14 No leak | The document holds none of: `meta.indicator`, any objective id, `release.label`, `release.knowledge_space_sha256`, the substring `sci.`. No model answer text sits in a step section (only in the key). No option carries a marker of the correct answer (no `checked`, no `aria-checked`, no `data-correct`). | MN38 to MN40 |
| RN15 Isolation | A Primary fixture (`FULL`, type `primary`, look `chibi-quest`, and type `secondary`) rendered before and after a Science render in one process gives equal strings. The keys of `Handlebars.partials` and `Handlebars.helpers` of the global are equal before and after a Science render. With `vi.resetModules()`: Primary after Science equals Primary alone. | MN42 to MN45 |
| RN16 CSS safety | `getScienceStyles()` without comments: none of the tokens of P3-D12, every `font-family` name is in the registered face list or a generic family, no dashed or dotted border with `border-radius` and a background in one rule, a write-in row rule of at least 9 mm. | MN46 to MN49 |
| RN17 Type export | `expectTypeOf` on the return type of `renderScienceDocument` (`Promise<string>`). It runs only under `tsc`. | MN56 (tsc only) |

#### 7.3.2 `science-render-cli.test.ts`

Each row spawns the real script (P3-D17). No row launches Chrome.

| Group | Asserts | Falsified by |
|---|---|---|
| RX1 Exit 2 | No argument; an unknown flag; a missing package; a directory; invalid JSON; a package that fails the schema (the message holds `path: code` items and no value); a missing `--out`. Each exits 2 with empty standard output. `--help` exits 0. | MX1, MX2, MX8, MX12, MX13 |
| RX2 Output path | `--out` inside the fake repository, in a nested folder that does not exist yet, through `..` segments, and through a symbolic link into the fake repository: each exits 2, writes no file, and creates no folder. A sibling folder whose name starts with the fake repository name passes (`--dry-run` exit 0). | MX3 to MX7 |
| RX3 Dry run | `--dry-run` on a good synthetic package and a good `--out`: exit 0, labels `package: ok`, `out: ok`, `result: dry-run`, no file and no folder created, no browser process. | MX9 |
| RX4 Hygiene | Output of every run is ASCII, holds no lesson text (a unique marker of a lesson field), and holds no node id of the package. The package, and the folders around it, have equal sha256 and listing before and after. | MX10, MX11, MX14 |

#### 7.3.3 The `PRIMARY_GUARD` probe

The Red role writes `real-hash.ts` (the plan row and section 6.7 of the archived strategy give the inputs, the three variants, the labels, and the control). It runs the mechanism at the Phase 3 base and logs: `cmp before after` exit 0, `real_mismatch: 0`, `real_errors: 0`, `real_cases` equal to 3 times `real_lesson_files`, `real_lesson_files` above 0, a second run that agrees with the first, and the control run that prints a different hash. The probe prints paths and hashes only, never a lesson field.

### 7.4 Mutants the Red role must kill

Each mutant is one edit of the scratch reference (section 7.5). `MN` runs only `science-render.test.ts`, `MX` only the CLI file. The Red log holds one row per mutant ID with the first failing test and a non-zero exit. A grouped line lists its mutants in order, and each gets its own row. A survivor means Red sharpens a test in the same round. A scripted loop makes the families.

| Mutants | Edits | Expected first failure |
|---|---|---|
| MN1 to MN5 | a step partial missing; two step partials swapped; badge is the index, not index plus 1; `data-step-kind` wrong; the title `en` not printed | RN1 |
| MN6 to MN8 | one bilingual field prints `en` before `th`; one prints `th` only; for each of the 12 partials, one field is omitted (family MN8-1 to MN8-12) | RN2 |
| MN9, MN13 | numbered lists print the data `number`; match items print the data `number` | RN3 |
| MN10 to MN12 | options lettered by id; options lettered from `B`; the definitions column printed in item order | RN4 |
| MN14 to MN19 | the key letter comes from the id; the match letters ignore `definition_order`; the fill words follow `word_bank` order; the key prints a model answer for `open`; `Answers vary` omitted; the step 11 `model_answer` omitted | RN6, RN7 |
| MN20 to MN23 | the key entries are not in step order; an element follows the key; the key sits before the last step; the key has an entry for step 1 (a step with no graded item) | RN5 |
| MN24 | the key is cached across renders | RN8 |
| MN25 to MN28 | a picture box omitted; a box in the wrong step; a box prints an `img`; the label lacks the slot id | RN10 |
| MN29, MN30 | the header says `Primary Advantage`; a translation section is present | RN11 |
| MN31 to MN35 | the title replacement skipped (the title reads `Reading Advantage Workbook - ...`); two `<title>` elements; the title not escaped; `pageSize` omitted (A4); the look is `classic` | RN12 |
| MN36, MN37 | one partial uses `{{{ }}}`; a helper returns `SafeString` for text | RN13 |
| MN38 to MN41 | a model answer sits in a step body; the correct option is marked; an objective id is in a data attribute; the `forge_brief` prints | RN14, RN10 |
| MN42 to MN45 | the renderer registers a global partial `science/...`; a global helper; a partial named like a Primary partial; it calls `clearTemplateCache` | RN15 |
| MN46 to MN49 | the CSS has `rgba(`; has `box-shadow`; names an unregistered font; has a dashed border with radius and background | RN16 |
| MN50 to MN52 | the table prints the wrong row count; `drawing` mode prints a table; step 4 ignores `rows` | RN9 |
| MN53, MN54 | the markup holds a time or random value; the CSS block is emitted twice | RN12 |
| MN55 | a lesson with 0 pictures throws | RN10 |
| MN56 | the return type of `renderScienceDocument` changes | `PROJECT_TSC` only |
| MX1 to MX2 | a usage error exits 1; a missing `--out` is accepted | RX1 |
| MX3 to MX7 | `--out` inside the repository is accepted; the containment uses a string prefix; skips symbolic links; skips `..`; a folder is created before the refusal | RX2 |
| MX8 | the schema check is skipped | RX1 |
| MX9 | `--dry-run` writes a file or starts a browser | RX3 |
| MX10, MX11 | the output holds lesson text; the output holds a non-ASCII character | RX4 |
| MX12 to MX14 | `--help` exits 2; an unknown flag is accepted; the script writes into the package | RX1, RX4 |

### 7.5 Red proof protocol

Section 3.5 holds, with these changes.

1. The Red role writes only the files of section 7.3. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly the two test files and the fixture. The fixture diff has no deleted line. The probe sits under `measure/`.
2. Red at the base: `RED_TEST_COMMAND` exits non-zero. Each file fails at suite level (an unresolved import of `lib/science/render`, `answer-key`, or `styles`, or a missing script). The log lists any row that passes at the base. Only the read-only rows of RX4 may pass.
3. Reference proof: a scratch copy of `dashboard/` under `~/.cache/sci-p3-red/`. The reference adds `lib/science/render.ts`, `answer-key.ts`, `styles.ts`, `output-path.ts`, the partial folder, and the script. It is never committed. `RED_TEST_COMMAND` in the scratch exits 0 with no skipped test.
4. Mutants of section 7.4, one edit at a time, `--bail=1`, each against its own file. Partial mutants edit the scratch partials. Each exits non-zero.
5. The `PRIMARY_GUARD` probe proves its mechanism (section 7.3.3), and the reference render leaves `real_mismatch` at 0.
6. `PROJECT_TSC` at the Red commit exits non-zero. Every error comes from an unresolved import or a missing export of the new modules (TS2305, TS2307, TS2339, TS2724). The log lists the codes and files.
7. `THAI_GREP`, `ASCII_GREP`, and `RELEASE_LEAK_CHECK` with `--cached` pass before the commit.
8. One commit by explicit path: `measure(red): science P3 lesson 1 Phase 3 tests (track_id: science_p3_book1_lesson1_20261204)`.

### 7.6 Commands and gates

`RED_TEST_COMMAND` and `GREEN_TEST_COMMAND` of Phase 3 (`plan.md` now names two files; one `HEAVY` wrapper at a gate):

```
cd dashboard && CI=true npx vitest run __tests__/science-render.test.ts __tests__/science-render-cli.test.ts --maxWorkers=1
```

Window excludes. While the Phase 3 Red window is open, a `PROJECT_TESTS` run adds these flags and names them in its log:

```
--exclude '__tests__/science-render.test.ts' --exclude '__tests__/science-render-cli.test.ts'
```

The Red gate does not run the full suite. The Green gate runs it with no `--exclude`.

Scoped lint (the Green gate, in `dashboard/`, `.ts` paths only):

```
npx eslint --max-warnings 0 lib/science/render.ts lib/science/answer-key.ts lib/science/styles.ts lib/science/output-path.ts scripts/print/make-science-lesson-pdf.ts __tests__/science-render.test.ts __tests__/science-render-cli.test.ts __tests__/fixtures/science-fixtures.ts
```

| Gate | Passes when |
|---|---|
| Red gate | Section 7.5, items 1 to 7, hold. The mutant table is complete and every row is non-zero. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. `PROJECT_TESTS` exits 0 with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list of section 2.1, and the scoped lint exits 0. The guards of section 7.7 pass, with `PRIMARY_GUARD` giving `real_mismatch: 0`. `PACKAGE_CHECK` exits 0 on the real package. `git diff --stat <red_sha> <green_sha> -- <the 2 test files, the fixture, and the probe>` lists 0 files. |
| Closeout (manual verification task) | The Green gate commands exit 0 at the head. The `PRINT_COMPILE` labels, the `LOOK_CHECK` result, the Thai Task id (or its `[b]` reason), the hand-off receipt, and the review pass logs are recorded by path. |

### 7.7 Guards that run in Phase 3

- **`SCHEMA_DIFF_GUARD`** (plan row; `<track_base_sha>` is `19de6eff`). Commands 1 to 3 and the F11 control as in section 3.7, at the Green gate. Command 3 now holds the whole track write set, and the new folder `dashboard/templates/partials/science` and the new files under `dashboard/lib/science` and `dashboard/scripts` are inside it.
- **`PRIMARY_GUARD`** (plan row; exact inputs): the list file from `git ls-files -- 'primary/*workbook.json' 'secondary/*workbook.json'`, written once. The probe `real-hash.ts` renders each file with `renderLessonTemplate` in the fixed variant order primary, secondary, chibi-quest. Before: `git archive 19de6eff dashboard/lib dashboard/templates dashboard/package.json dashboard/tsconfig.json` into a scratch folder with `node_modules` linked, run with `cwd` set to its `dashboard/`. After: the same probe in `dashboard/` at HEAD. Pass: `cmp` exits 0, `real_errors` is 0, `real_cases` equals 3 times `real_lesson_files`, `real_lesson_files` is above 0, every output length is above 10000, and the Thai grep of both outputs finds 0 hits. Control: a third run appends one ASCII character to one title in memory and must print another hash. The new partial folder is ignored by the Primary renderer, so the outputs stay equal.
- **`PHASE12_FROZEN`**: `git diff --stat <phase_base_sha> HEAD -- dashboard/lib/workbook-schema.ts dashboard/lib/science/release.ts dashboard/lib/science/package.ts dashboard/lib/science/checks.ts dashboard/scripts/science-release-snapshot.ts dashboard/scripts/check-science-package.ts 'dashboard/__tests__/science-lesson-schema.test.ts' 'dashboard/__tests__/science-release-snapshot*.test.ts' 'dashboard/__tests__/science-package-*.test.ts'` prints nothing. Control: the same command in a scratch repository where one of those files has a changed line prints a line. A Phase 1 or Phase 2 defect that Green finds goes to the orchestrator.
- **`PHASE3_WRITE_SET`**: `git diff --name-only <phase_base_sha> HEAD -- . ':(exclude)measure'` lists only: the two test files, the fixture, `dashboard/lib/science/render.ts`, `answer-key.ts`, `styles.ts`, `output-path.ts`, `dashboard/scripts/print/make-science-lesson-pdf.ts`, and files under `dashboard/templates/partials/science/` (at least the 15 named in P3-D3). A gap test file needs a dated plan note. Control: the same command with an extra file in a scratch repository lists it. The fixture has no deleted line (`git diff --numstat`, awk form of section 3.7).
- **`RELEASE_LEAK_CHECK`** (plan row, with control and `--cached` form), `PACKAGE_PATHS` (section 4.7), and `PDF_PATHS`: `git status --short | grep -ciE 'science.*\.pdf|look-page|page-[0-9]+\.png|real-package'` prints 0, and `git ls-files | grep -ciE 'science.*\.pdf|look-page'` prints 0. Control: `printf 'x/science-a.pdf\n' | grep -ciE 'science.*\.pdf|look-page|page-[0-9]+\.png|real-package'` prints 1.
- **`THAI_GREP`** and **`ASCII_GREP`** (plan text, with controls). The handoff counts: `grep -rcP` on `~/Desktop/handoff/science-p3-b1/snapshot` and `package`, and `grep -cP` on `slots.txt`: every count 0. The Thai check sheet lives outside this folder (P3-D15) and is the only place with Thai.
- **Review A commands** (each with its control): skipped tests and media calls as in section 4.7, with the Phase 3 files; file writes: `git grep -n -I -E 'writeFile|appendFile|mkdir|createWriteStream|rmSync|unlinkSync|renameSync' HEAD -- dashboard/lib/science/render.ts dashboard/lib/science/answer-key.ts dashboard/lib/science/styles.ts` prints nothing (control: the same pattern with `-c` on `dashboard/scripts/print/make-science-lesson-pdf.ts` counts 1 or more); `TRIPLE_GREP`: `git grep -n -F '{{{' HEAD -- dashboard/templates/partials/science` prints nothing (control: the same pattern with `-c` on `dashboard/templates/partials/primary/vocabulary-practice.html` counts 1).

### 7.8 `PRINT_COMPILE` and `LOOK_CHECK` (route: Claude)

#### 7.8.1 `PRINT_COMPILE` (one heavy-run, amended from `Route: any`)

The role reads the real package, so the route is Claude (P3-D10 gives the folder). It never prints PDF text. A scratch script prints labels only.

1. Preflight, with labels: `PACKAGE_CHECK` exit 0 with `result: pass`. `make-science-lesson-pdf.ts <package> --out <chrome pdf> --dry-run` exit 0. `ss -ltn` shows 0 listeners on port 3127.
2. One `HEAVY` job runs a scratch script `~/.cache/sci-p3-print/job.sh` with `set -e`, in `dashboard/`: (a) the print script writes `~/Desktop/handoff/science-p3-b1/pdf/chrome/s01.pdf`; (b) `make-pdfx.ts` converts it to `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`; (c) `make-pdfx.ts <that file> --check`; (d) the print script writes `chrome/s01-repeat.pdf`. The folders `pdf/` and `pdf/chrome/` are outside the repository. No port opens, because Chrome loads a `file://` URL.
3. Labels, each from `pdfinfo`, `pdffonts`, and `pdftotext` through a scratch script:
   - `pages: <n>` and `page_size_ok: yes` (every page 595.28 x 807.87 pt within 2 pt, from `pdfinfo -f 1 -l <n> -box`).
   - `chrome_type3: 0` (the Chrome PDF, before conversion), `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `make_pdfx_check_exit: 0`.
   - `title_ok: yes` for both PDFs: the `Title:` line holds `Science Advantage` and neither `Primary Advantage` nor `Reading Advantage` (review F10).
   - `titles_found: 12` and `titles_in_order: yes`: the `title.en` of each step, read from the package by the script, found in order in the text of the PDF/X file.
   - `key_heading_count: 1` and `key_start_page` equal to `pages` (the answer key is on the last page). A key that needs two pages is a Green layout fault to fix in the same round.
   - `thai_chars: 0` and `pdf_node_ids: 0` (no string of the form `sci.` with two more dotted segments) in the text.
   - `th_markers: <n>` equal to the `slots` label of `PACKAGE_CHECK` (`th_markers_equal_slots: yes`). Every bilingual field prints once, so a missing slot is a wrong output.
   - `pdf_sha256`, the file size, `repeat_text_equal: yes` and `repeat_pages_equal: yes` (the `pdftotext` outputs of the two Chrome PDFs are equal by `cmp`, and the page counts are equal). A repeat render that is not cheap goes to `measure/tech-debt.md` instead.
   - `pdf_paths_in_repo: 0` (`PDF_PATHS`) and `port_3127_closed: yes` after the job.
4. The log holds labels, counts, hashes, and paths. It holds no lesson text and no node id.

#### 7.8.2 `LOOK_CHECK` (one vision pass)

- Input: the PDF/X-1a file that `PRINT_COMPILE` passed. `pdftoppm -r 110 -png <file> ~/.cache/sci-p3-look/page` writes the images outside the repository. They hold the lesson text and never go into a commit.
- One Claude review role looks at every page image once, with the checklist of spec (e): the 12 steps in order with the right numbers; no clipped or overlapping text; every placeholder box has its label; every write-in area has room to write; the Thai slot markers are visible and before the English; the answer key is last. It also checks that the header reads `Science Advantage` and that no page is blank.
- The result file `measure/runs/science_p3_book1_lesson1_20261204/look-check.md` has a table with one row for each page (page number, step numbers seen, finding ids or `ok`, blocking yes or no) and the label `pages_listed` equal to `pages`. It holds findings by page and step number, no lesson text, and no node id.
- Blocking (a wrong output): a missing or misplaced step; a wrong step number; clipped or overlapping text; a placeholder box without its label; a slot marker that is missing or after the English; the answer key not last; a blank page; a write-in area with no height. Everything else (spacing, taste, an orphan heading, a tight write-in area) goes to `measure/tech-debt.md`.
- One fix round. For a blocking finding, the role fixes the package (then `PACKAGE_CHECK` runs again and the new package sha256 is recorded) or the partials and CSS (then `GREEN_TEST_COMMAND`, `PHASE12_FROZEN`, `PHASE3_WRITE_SET`, and `PRIMARY_GUARD` run again). `PRINT_COMPILE` runs again. The role looks only at the changed pages: the pages whose `pdftotext` hash differs from the first compile (label `changed_pages`) and their neighbours. A blocking finding that remains becomes a `[b]` line with its reason and a debt row. The card goes on.
- If the fix changes the meaning of package text, the Claude content review of section 4.8 reads the changed items inside the same review pass.

### 7.9 The Thai draft, the upload, and the Task (route: Claude, one round)

**Preconditions (labels in the log).** (1) The look check has no open package finding. (2) `PACKAGE_CHECK` on the current package: exit 0, `result: pass`, and `slots: <n>` with n above 0 (review note N4: slots mode accepts an empty object, so the check comes first). (3) `SLOT_LIST` runs again now into `slots.txt`, because the look fix can change the package: the line count equals n, the Thai count is 0, and the log records `package_sha256` and `slots_sha256`. (4) The sheet uses only this `slots.txt`.

**The sheet.** The folder is `~/Desktop/handoff/science-p3-b1-l1-thai-<date>/`. It is outside `science-p3-b1/`, so the zero-Thai counts of that folder stay true. It holds two files.

- `check-sheet.tsv`: UTF-8, LF, tab-separated, one header line (`path`, `hint`, `english`, `thai_draft`, `thai_alt`, `note`), and one row for each slot of `slots.txt`, in its order. `path`, `hint`, and `english` are copied unchanged. `thai_alt` holds a full translation for `lesson.steps[2].paragraphs[0..3].text` only (there `thai_draft` is the short support line), and is empty elsewhere. `note` is an ASCII code of the review advice (`D12a` to `D12g`) or empty.
- `MANIFEST.txt` (handoff README rule 2): the source (repository `Workbooks`, the HEAD sha, `package_sha256`, `slots_sha256`), the files with their sha256, the date, the sender, and the slot count. It holds no release label and no node id.

**Drafting rules** (Daniel decides the open items). Thai-first classroom instructions for P3 pupils (D5). English science words and quoted target words stay in English (D5, D12e). Numbers and counts of the English stay (D12d). A fill sentence gets a hint that does not translate the blank (D12a). One Thai term for a word, in step 2 and step 9 (D12f). Options stay short (D12c). Match definitions get a draft marked `D12b` for Daniel. Paragraphs follow D12g. The role never changes the English and never edits the package. Applying the Thai is a later card.

**Checks** (a scratch script, labels only): `sheet_rows` equals the `slots` label; `paths_equal: yes` (paths equal the `slots.txt` paths in order, no duplicate); `english_equal: yes`; `thai_filled: yes` (each `thai_draft` has a Thai code point and no `[TH:`); `thai_alt_rows: 4`; `node_ids_in_sheet: 0`. After the task, `THAI_GREP` finds 0 in the repository.

**Upload and Task (default: the role does both once, with the tools that exist).** The plan and spec (f) assign one upload and one Task for Daniel.

1. Duplicate guard (read-only): `~/Desktop/advantage-pr/scripts/jobs/tasks-open` lists no open task with the title start `Thai check: Science P3 Book 1 lesson 1`. Label `existing_thai_task: 0`.
2. Upload: `~/Desktop/advantage-pr/scripts/jobs/drive-review "Science P3 Book 1 lesson 1 Thai check" ~/Desktop/handoff/science-p3-b1-l1-thai-<date> --json`. It prints the folder link and one link for each file. The log records `drive_folder_link` and `drive_files: 2`.
3. Task: `jobslib.tasks_send(cfg, title, notes, due=<RFC 3339, 3 days later>, parent=None, gate="thai")`, run once with `python3` from `~/Desktop/advantage-pr/scripts/jobs` (`cfg` from `jobslib.load_config()`). The title is `Thai check: Science P3 Book 1 lesson 1 (<n> slots), by <MM-DD>`. The notes hold the Drive folder link, one line that names the `note` column, and the counts. They hold no lesson text and no node id. After an error, `tasks-open` runs first, and an existing task is used and never sent again. The Task id goes into the plan line.
4. Fallback (the PM default): if a tool is missing or fails twice with no result, the role does not loop. It writes `[b] deferred:thai` with the reason. The orchestrator reports the folder path to the PM for the Drive link and the one Task.

### 7.10 The hand-off to the PM

The orchestrator sends it through the PM session. A role (route any) drafts the text into `measure/runs/science_p3_book1_lesson1_20261204/handoff-pm-p3.md`: labels, counts, hashes, and paths only, no lesson text, and no real id other than the pin. It holds:

1. The Mastery request (what, why, done when, date needed). What: vocabulary nodes of strand 1 for the 8 key words of lesson 1 (the words are in the internal package). Why: the Key Vocabulary and Vocabulary Practice steps tag only the indicator, and the words stay untagged (gap F12). Done when: a later release lists those nodes. Default date needed: 2027-01-09, six days before the Science stop-rule date of the capacity note (2027-01-15, an internal date).
2. The path of the PDF/X-1a file, its sha256, and its page count. The folder is `~/Desktop/handoff/science-p3-b1/pdf/` (P3-D10), not `print-ready`.
3. The license question of the plan line, with Option A in force. The lesson and the snapshot go public only after the answer.
4. The Thai Task id and the Drive folder link, or the fallback.
5. The "facts changed" list. Default: none. Candidate: the PDF sits in the handoff folder, not in `print-ready`.

The orchestrator records the PM receipt word for word in the plan line (lessons-learned, 2026-11-09).

### 7.11 Project memory

`measure/tech-debt.md` and `measure/lessons-learned.md` hold exactly 50 lines each. The memory role merges and never drops a fact.

- `tech-debt.md`: merge the two existing rows of this track (Phase 1 and Phase 2) and the Phase 3 items into one row of this track id, numbered by phase. Keep the file at 50 lines or less.
  - Phase 3 items: the non-blocking findings of the review pass and the look check.
  - The open style defaults: the identity `definition_order` makes the match a copy task (D1).
  - Review F7: field types beyond P1-D5 stay open.
  - The repeat render, if it did not run.
  - The fixed English labels of the shell, which a later card makes bilingual.
  - The Phase 3 debt candidates of section 5.
- `lessons-learned.md`: one merged entry for this track, and two older lines merged to make room. Topics:
  - The Science shape: strict, additive, an explicit answer reference for every graded item, the key by position.
  - The internal snapshot pattern: Option A, the handoff folder, a script that refuses a path inside the repository, the `th-primary` leak pattern, the one-segment domain id.
  - A checker whose rows read the raw JSON, so a strict schema cannot hide a skipped row.
  - The Thai slot rule: `[TH: hint]`, `th` first, the slot list only after a passing check.
  - The shared wrapper writes the brand into the document title, and an isolated Handlebars environment needs a global-state test.
- Each file has 0 Thai characters, no real id other than the pin, no test count, and no lesson text.

### 7.12 Fixtures, mocks, live behavior, and guardrails

- Fixtures are synthetic and ASCII. There is no mock. The render rows run the real renderer, the real partials, and the real wrapper. The CLI rows run the real script without Chrome. Chrome runs only in `PRINT_COMPILE`.
- Live behavior: RN1 to RN15 on the real render. Artifact checks: the greps, the diff guards, the scoped lint, and RN16 (a string check of the CSS: it proves that the forbidden tokens are absent, not that the PDF/X-1a conversion works; `make-pdfx.ts --check` proves that). Compile-time check: RN17 under `PROJECT_TSC` only.
- Not proven by a test: the page layout (the look check), the embedded fonts (`pdffonts`), and the PDF/X-1a conversion (`PRINT_COMPILE`).
- Guardrails: the Primary templates, partials, renderer, wrapper, and `lib/lesson-package` do not change (`SCHEMA_DIFF_GUARD` command 2). Science code never imports `primary_template.html`, a Next.js module, or a media module. `render.ts`, `answer-key.ts`, and `styles.ts` write no file. The partial folder is read from `process.cwd()`, which is right for the script and the tests. A later route that uses the renderer must find the folder as `lib/lesson-package/files.ts` does.
- Changed-contract risks: the markup hooks, the exact key texts (`Answers vary`), the `th`-first order, the title string, and the PDF folder. Phase 3 is the last phase, so the risk is a later card that applies Thai to the slots: a Thai `th` still prints first, and the Thai fonts are in the print font faces.

### 7.13 Anti-pattern coverage (Phase 3)

| ID | Defense in Phase 3 |
|---|---|
| A3 | Numbers come from the badge and item-number elements, not from "any digit". The key oracle is a hand-made literal. `th_markers` equals the `slots` label by integer comparison. The `PRIMARY_GUARD` labels are labeled integers. The walk floors are measured integers. |
| A4 | Every walk and loop has a floor. The permuted fixture and the reversed option ids make a position-derived letter differ from an id-derived one. A skipped partial field, a skipped picture, and a skipped key entry each kill a row. The Red log names rows that pass at the base. No `it.skip`, `it.todo`, `skipIf`, `.only`, or `it.fails`. |
| A5 | A task becomes `[x]` only with its SHA and an exit code. The PDF is not called "checked" without the `PRINT_COMPILE` labels, and not "looked at" without `look-check.md` listing every page. `plan.md` holds no count. |
| A6 | No claim of "print-ready", "published", or "Thai approved". The PDF stays in the handoff folder. The Thai draft is a draft until Daniel answers. |
| A7 | The title row reads the `<title>` element, because the brand also sits in the header. Brand rows read `[data-brand]`, not the page text. The leak rows read exact ids and the `sci.` pattern, each with a control. The `{{{` grep has a control. |
| A9 | No test reads `measure/tracks`, a handoff folder, the real package, a PDF, or a page image. |
| A2, A10 | Not applicable. A1 and A8 are retired. The catalog holds no A11 entry. |

### 7.14 Review applicability (Phase 3)

One review pass covers the following (light gates). Only a wrong-output finding blocks.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red log (reference proof, mutants, probe), the guards of section 7.7, the freeze of Phases 1 and 2, the no-hard-coding check (Green holds no value taken from a fixture), the `look-check.md` coverage (every page listed), and the `PRINT_COMPILE` labels. |
| Security (B) | Narrow | The escaping of every field in the partials (RN13 and `TRIPLE_GREP`), the title escaping, the `--out` containment (`..`, symbolic links, sibling prefix, no folder created), no node id or label in the PDF, no write outside the output path, no real data in a committed file or a log, and the handoff and Drive actions of section 7.9 (one upload, one Task, no other recipient). |
| UX/API (C) | Yes | The render API of P3-D2, the hooks, the key text and order, the document title, and the CLI exit codes and labels. |
| Browser | No | No browser tool. The look check is the visual review of the printed pages. |
| Adversarial testing | No separate role | The hostile rows are in Red (RN12 to RN15, RX2). |
| Content review | Only on a text change | If the look fix changes package text, a Claude role applies the blocking set of section 4.8 to the changed items. |

### 7.15 Roles and routes (Phase 3)

| Task | Route | Rule |
|---|---|---|
| Red | any, a family different from Green (so not Claude) | Synthetic and ASCII. It opens: the spec, the plan, this file, `lib/science/*`, the Science block of `workbook-schema.ts`, `lib/workbook-document-wrapper.ts` and `lib/document-wrapper/*` (0 Thai), `lib/template-renderer.ts`, the Primary partial folders (0 Thai), the existing tests, and the fixtures. It never opens `primary_template.html` (1 Thai line), a handoff folder, the release, the package, a PDF, or a page image. It runs the Thai filter first on any other file. |
| Green (renderer, partials, CSS, key, script) | Claude (the plan) | May read `primary_template.html` for class vocabulary only. Writes no Thai. Tests with the synthetic package only. Never opens the real package. |
| `PRINT_COMPILE`, `LOOK_CHECK`, the Thai draft, the upload and Task | Claude | They read the real package, the PDF, and the slot list. |
| Hand-off text | any | Labels only. The orchestrator sends it. |
| Green gate | any | Commands on synthetic files. `PRIMARY_GUARD` prints hashes only. The handoff greps print counts. |
| Project memory | any | Labels only. |
| Review pass: A, B, C | any independent role | Reads logs and the committed diff. Never opens the real package or the PDF text. |

A non-Claude role never opens: the release folder, a handoff folder, a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts`, or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`.

### 7.16 phase_base_sha capture point

- `5642fcd1` is the role base. It predates the strategy commit. Never embed it as the phase base.
- This role commits `test-strategy.md`, `plan.md`, and its log in one commit. The orchestrator runs `git rev-parse HEAD` right after it lands, with no other commit between.
- That value is `phase_base_sha` of Phase 3. The orchestrator writes it into the Phase 3 heading as `[phase_base_sha: <sha>]`. It is immutable, and the heading edit changes `plan.md` only.
- The capture comes before the Red role edits a file outside `measure/`.
- `track_base_sha` stays `19de6eff` for `SCHEMA_DIFF_GUARD` and `PRIMARY_GUARD`.
