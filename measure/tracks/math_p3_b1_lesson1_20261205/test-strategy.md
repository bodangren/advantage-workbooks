# Test strategy: Math Advantage P3 Book 1, the Math lesson shape and lesson 1

Track: `math_p3_b1_lesson1_20261205`. Written 2026-12-05 at role base `c10b1e0b` (product source clean). Runner: Vitest 5.1 in `dashboard/`. This file covers Phase 1 in full (section 3), the guards and their controls (section 4), the roles and routes (section 5), and the review applicability and blocking set (section 6). Phase 2 and Phase 3 get their own refresh at their base. Section 1.3 gives the phase base capture point.

The PM light gates apply (PM card of 2026-12-05 14:40, `plan.md` line 3). One Red/Green round per phase. One review pass at the end of the card. Only a wrong-output finding blocks the card. All other findings go to `measure/tech-debt.md`.

No test count is pinned in `plan.md`. Where this file says "the Red role chooses", the Red log records the choice. Every row has a falsification condition: a mutant of section 3.3.3, or a named control.

## 1. Track facts

| Item | Value |
|---|---|
| Track and short id | `math_p3_b1_lesson1_20261205`; `math_p3_b1_lesson1` |
| Role base | `c10b1e0b` (`git rev-parse HEAD`). It predates this strategy commit, so it is not the phase base. |
| Track base | `278a77e1`, the parent of `c10b1e0b`. The product trees of the two labels are equal. |
| Goal | A Math lesson shape in the workbook schema, a Math package schema and checker, and lesson 1 of Math Advantage P3 Book 1 in English with the Thai slots marked. |
| The shape | The 12 steps of decision M2 (`spec.md` F5), with its own step ids and its own kinds. The Science shape and the Primary shape stay byte-unchanged. |
| The release | `math-th-primary-20261205-r01` at `~/Desktop/mastery-advantage/math/th-primary/versions/math-th-primary-20261205-r01/`. It holds 4 files. It holds Thai text. |
| Publication | The release stays internal until the PM records the license answer. The real snapshot, the tagged package, the slot list and the PDFs stay in `~/Desktop/handoff/math-p3-b1/`. No role of this track pushes. |
| Where real data lives | `~/Desktop/handoff/math-p3-b1/` (`snapshot/`, `package/`, `slots/`, `topics/`, `pdf/`). No test reads it. |
| Node id rule | No tracked file of this track holds a real node id, a real title or a real release label. The grammar of `spec.md` F10 holds angle-bracket placeholders, and the guard pattern of `RELEASE_LEAK_CHECK` rejects a match followed by `<`, so the placeholders never count as a real id. |
| New npm dependency | None allowed in any phase. |
| Thai in files | 0 in every file this track commits. Thai in a test comes from code points in memory. |
| Routes | Every role that reads the release or a real package runs on a Claude route. The Red and Green roles run on synthetic and ASCII fixtures only. |
| Card state | The card follows the archived Science lesson 1 card. The look v2 mock card runs beside it. The look pick of Daniel is still open, so the Math print uses its own partials and its own CSS. |

### 1.1 The phase map, the risk and the review applicability

| Phase | Risk | Why | Security (B) | UX/API (C) | Adversarial | Browser |
|---|---|---|---|---|---|---|
| 1 The Math shape and the Math package checker | medium | The checker is the only automated gate on the content, and the content has no other oracle. A skipped row passes a wrong lesson. | Narrow: the CLI argument handling, the output path rule of the snapshot script, no write inside the repository, and no real data in a committed file | Yes: the step ids, the row ids, the labels, the CLI exit codes and the slot format | No separate role. The hostile rows are mutants in Red. | No browser tool. No page is rendered in Phase 1. |
| 2 Lesson 1, the print and the look check | high | A wrong brand, a wrong document title or a wrong step order goes to a printer. The release and the package leave the machine. | Narrow: the `--out` containment, no node id in the PDF, the one upload of a later Thai card | Yes: the render labels, the title, the CLI exit codes and the check labels | No separate role. The hostile rows are mutants in Red. | No browser tool. The look check is the vision pass over the page images. |
| 3 The memory, the review pass and the closeout | low | The phase writes no product code. | Narrow: the review never opens a real package. | Yes: the closeout evidence. | No separate role. | No |

No phase is `critical`. The track has no auth, no secret, no money and no database write.

Phase 1 holds the only Red window of the card. `plan.md` names no new unit-test file for Phase 2 or Phase 3: Phase 2 adds content and print evidence, and Phase 3 adds records and a review. Their gates are the plan rows, and their refresh names the exact command set before their first edit outside `measure/`.

### 1.2 Anti-pattern coverage by phase

`measure/anti-patterns.md` holds A1 to A10. A1 and A8 are retired. The tables below say what each phase's tests must defend against and how.

| Phase | A-classes the tests must defend | The defense |
|---|---|---|
| 1 | A3, A4, A5, A6, A7, A9 | Section 3.7. Literal id lists, labeled-integer parses, non-empty lists, issue-path reads, controls for every grep, and no test that reads real data. |
| 2 | A3, A4, A5, A6, A7, A9, and the A2 class as a no-upload rule | The checker rows are the same shape as Phase 1. The content review blocks a publish claim. The print labels are labeled integers. The upload stays out of the track. The Phase 2 refresh names each row. |
| 3 | A5, A6, A9, and A4 on the review pass | A task is `[x]` only with a commit SHA and a command exit. The review result counts its findings. A review pass with no evidence cannot pass. The closeout reads the logs only. |

A10 (generated-facts drift) does not apply: this track generates no `measure/generated/` file. A2 (consent-blind publish gate) has no publish gate in Phase 1; Phase 2 holds the analogue as a no-upload rule.

### 1.3 phase_base_sha capture point

- `c10b1e0b` is the role base. It predates this strategy commit, so it is never the phase base.
- This role commits `test-strategy.md`, the Phase 1 amendments of `plan.md` and the log in one commit with the subject `measure(strategy): math P3 book 1 lesson 1 Phase 1 strategy (track_id: math_p3_b1_lesson1_20261205)`.
- The orchestrator runs `git rev-parse HEAD` immediately after that commit lands. No other commit may come between. The subject check starts with `measure(strategy): math P3 book 1 lesson 1 Phase 1 strategy`.
- That value is Phase 1 `phase_base_sha`. It is immutable. The "Record the base" task writes it into the Phase 1 heading as `[phase_base_sha: <sha>]`. That heading edit is a later `measure/`-only commit and does not move the base.
- The capture comes before the "Record the base" task, before any write in `~/Desktop/handoff/math-p3-b1/`, and before any edit outside `measure/`.
- `track_base_sha` is `278a77e1`, the parent of `c10b1e0b`. The two labels have equal product trees, so `SCHEMA_DIFF_GUARD` gives the same result with either. Phase 2 and Phase 3 capture after their own strategy refresh commit, before their first edit outside `measure/`.

## 2. The base state

The base was measured 2026-12-04 at `5ef03827` and confirmed on 2026-12-05 at `c10b1e0b`. `c10b1e0b` changed `measure/` only, so the product tree is equal to `278a77e1`.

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
- **Leak and Thai greps at the base:** `RELEASE_LEAK_CHECK` is clean outside `measure/`. `THAI_GREP` exits 1 with no output. The node id clause prints nothing over the track folder, because the folder holds only `measure/` prose with angle-bracket placeholders. Section 4 replaces the vacuous pass with a `track_files` label.
- Untracked, never staged: `dashboard/AGENTS.md`, `dashboard/raw.json`, `--help`, `-.png`, and the paths of other tracks.

## 3. The Phase 1 design (risk: medium)

Phase 1 holds one Red/Green round. The Red role writes three test files and one fixture module. It runs on synthetic and ASCII fixtures only. It never opens the release folder, a handoff folder or a real package.

### 3.1 Probe facts (2026-12-05, HEAD `c10b1e0b`; read-only; each file below holds 0 Thai code points)

- `dashboard/lib/workbook-schema.ts` holds 435 lines. The Primary block is lines 3 to 140: 13 value exports, `LESSON_SECTION_IDS` (75), `WorkbookLessonSchema` (83), and 3 types (138 to 140). The Science block is lines 154 to 435: `SCIENCE_STEP_IDS` (154), `ScienceStepKind` (161), `ScienceStepId` (164), `SCIENCE_STEP_KIND` (167), `englishText` (183), `isThaiSlotOrText` (193), `BilingualSchema` (204), `ScienceNodeIdSchema` (210), `InquiryAnswerSchema` (213), `SciencePictureSchema` (219), the 12 `Science<...>StepSchema` values (244 to 401), `ScienceLessonSchema` (403), and the types `Bilingual` (432) and `ScienceLesson` (435). No export holds the word `Math`. The Science block is the tail of the file, so the Math additions append after line 435.
- `BilingualSchema` is a strict object of `th` and `en` (204). `englishText` needs one non-space character and no Thai code point (183). `isThaiSlotOrText` accepts a slot marker or Thai text (193). The Math shape reuses the two schemas by import and changes them not at all (`spec.md` F15, F16).
- `ScienceNodeIdSchema` is `^sci\.[a-z0-9-]+(\.[a-z0-9-]+)+$` (210): 2 or more segments. `SciencePictureSchema` holds `slot_id`, `step`, `caption` and `forge_brief` (219).
- The Science package schema is a strict object at `dashboard/lib/science/package.ts:38`. `SCIENCE_APPROVAL_PARTS` is line 6, the 1 MiB cap is line 9, the error kinds are line 60, `readPackageFile` is line 84 and `loadSciencePackage` is line 113. `meta` holds the book, the lesson number, the title, the grade, the release label and the indicator. `release` holds the label and the sha256. Each of the 4 approval parts defaults to draft.
- The Science checker holds 25 row ids in report order at `dashboard/lib/science/checks.ts:8-15`: 15 fail rows, then 10 style rows. The report types are lines 20 to 45, the labels are lines 95 to 121, `countThaiChars` is line 766, `listSlots` is line 775, and the dispatcher `checkSciencePackage` is line 792, with one outcome per id at 837 to 841. The counts are `steps`, `unknown_ids`, `thai_chars` and `slots` (line 31).
- The Science CLI is `dashboard/scripts/check-science-package.ts`. The usage and the exit codes are lines 7 to 16. `--slots` takes no other flag (57). The check mode needs `--snapshot` (58). `main` is line 160 and the exit code is set at line 182. The labels `fails`, `warns` and `result` belong to the CLI, not to the report.
- The Science renderer is `dashboard/lib/science/render.ts`. The page size is line 12, a partial is read at line 114, the fragment renderer is line 124, the title is line 142 and the paged document renderer is line 152. The partials live in `dashboard/templates/partials/science/` and number 16: the 12 step partials, `shell.html`, `bilingual.html`, `picture.html` and `answer-key.html`. The Math set has 15 partials, because the student book holds no answer key (`spec.md` (c), (d)).
- The Science print path is two scripts. `dashboard/scripts/print/make-science-lesson-pdf.ts` takes `--out` and `--dry-run` (lines 13 to 17), calls `checkOutputPath` at line 118 and exits 1 on a render failure at line 138. `dashboard/lib/science/output-path.ts` holds `scienceRepoRoot` (13) and `checkOutputPath` (59). `dashboard/scripts/print/make-pdfx.ts` takes `--check` (22) and exits 1 when a check fails (35).
- The Science fixture module is `dashboard/__tests__/fixtures/science-fixtures.ts`, 498 lines. It exports the `SCI_*` constants (14 to 25), `slot` (34), `thaiText` (43), `SYN_STEP_IDS` (58), `syntheticNodes` (74), `buildScienceLesson` (91), `makeSyntheticRelease` (253), `makeSyntheticSnapshot` (309), `buildSciencePackage` (338), `buildStyledLesson` (363), `writeSyntheticSnapshot` (410), `writeSyntheticPackage` (421), `buildPermutedScienceLesson` (431) and `hostileScienceLesson` (479). The Math fixture module follows the same grammar with `math.test.` ids.
- The frozen Primary fixture is `FULL` at `dashboard/__tests__/fixtures/section-order-lessons.ts:11`. It holds 0 Thai code points, and `science-lesson-schema.test.ts:4` already imports it. The Math cross-shape row uses the same file. The Primary package schema is `LessonPackageSchema` at `dashboard/lib/lesson-package/schema.ts:264`.
- A Primary lesson parses with `WorkbookLessonSchema` and fails `MathLessonSchema` on `lesson_shape` and on the required keys. A Math lesson fails `WorkbookLessonSchema` for the same reason. The cross-shape rows are guards, and they pass at the Red base.
- How a Primary lesson shape stays byte-unchanged: the Math additions append after line 435 and change no base line. `SCHEMA_DIFF_GUARD` proves it with three commands (section 4): a zero deleted count, a base-line compare that prints `base_lines_unchanged: yes`, and an empty diff on the protected paths.
- The Science release module `dashboard/lib/science/release.ts` exports `RELEASE_ALLOWED_KINDS` (6), the snapshot load and verify functions (352 to 438) and the error class (35). The Math release module imports the generic helpers by import and changes no file of `dashboard/lib/science/` (`spec.md` (b)).
- The release layout is known from `spec.md` F6 to F13 and F17. The test roles do not read it. The snapshot task runs on a Claude route (section 5).

### 3.2 Decisions (defaults; the orchestrator can reverse them before the Red role starts)

| # | Decision | Reason |
|---|---|---|
| P1-D1 | Order: Record the base, then one Red commit (3 test files and the fixture module), then one Green round (schema additions, `lib/math/package.ts`, `lib/math/checks.ts`, `scripts/check-math-package.ts`, `lib/math/release.ts`, `scripts/math-release-snapshot.ts`), then the real snapshot (Claude), then the Green gate and the manual verification. | Light gates: one Red/Green round. |
| P1-D2 | `workbook-schema.ts` gets additions only, after line 435. Values: `MATH_STEP_IDS`, `MATH_STEP_KIND`, `MathNodeIdSchema`, `MathPictureSchema`, 12 step schemas named `Math<Pascal step id>StepSchema` (for example `MathWarmUpStepSchema`), and `MathLessonSchema`. Types: `MathLesson`, `MathStepId`, `MathStepKind`. Each has JSDoc. The StepSchema list is the full 12, in `spec.md` order. | The spec names the exports and "one schema for each step". Red and Green need exact import names. |
| P1-D3 | The Math shape imports `BilingualSchema` and `InquiryAnswerSchema` from the Science block and does not change them. No new bilingual schema and no new answer-union schema. | `spec.md` (a). This is the byte-unchanged rule for the Science exports. |
| P1-D4 | Every Math object is strict (`z.strictObject`). `steps` is a tuple of the 12 step schemas in the fixed order. Each step has a literal `id`, a literal `number` (position plus 1), a literal `kind`, a bilingual `title` and `objectives`. Unknown keys fail with the path of the object. | The Primary schemas strip unknown keys. A `file` key on a picture or an `answer` on a wrong step must fail, not vanish. |
| P1-D5 | The step fields of the table below are the schema minimum. The Red role may add a field, and it records the addition in the test file. Every field that the spec calls bilingual is one `BilingualSchema`. | The spec table names the fields. The Red role owns the exact shape. |
| P1-D6 | Answer references and failure paths: table 3.2.2. The issue sits at the leaf path. | A missing reference "fails with the path named" (`spec.md` (a)). |
| P1-D7 | `MATH_STEP_KIND` equals this literal map: `opening` (warm-up), `vocabulary` (key-words), `teaching` (learn), `guided` (try-together), `practice` (practice), `problem` (read-the-problem), `explain` (explain-your-thinking), `check` (check), `game` (play), `challenge` (challenge), `language` (language-questions), `reflection` (lesson-reflection). | `spec.md` step table. The test holds the literal, not a count. |
| P1-D8 | `MathNodeIdSchema` is `^math\.[a-z0-9-]+(\.[a-z0-9-]+)+$` (2 or more segments). It applies to `objectives` and `indicator`. The snapshot loader uses the same loose grammar for node ids and accepts a node of kind `domain`. `checkNodeId` rejects kind `domain` with `kind_not_allowed` and names the id. | The spec says the kind `domain` fails with the id named, and the domain node is `math.<label>` (2 segments), so the grammar must accept it and the kind check must reject it. |
| P1-D9 | `lib/math/package.ts` copies the Science package contract: strict object with `version` (1), `meta` (book, lesson number, title, grade, release label, indicator), `release` (label, sha256), `lesson` (`MathLessonSchema`) and `approval` (4 parts, each default draft). The reader refuses a file above 1 MiB. The error kinds are `missing_file`, `bad_file`, `bad_json` and `bad_package`. | `spec.md` (b), in the same style as `dashboard/lib/science/package.ts`. |
| P1-D10 | `lib/math/checks.ts` holds the 25 row ids, in the order and with the label style of `SCIENCE_CHECK_IDS`. Rows 1 to 15 can fail. The 10 style rows only warn. Every row reads the raw JSON, so a skipped row cannot hide behind the schema. The counts are `steps`, `unknown_ids`, `thai_chars` and `slots`. The report adds `fails` and `warns`. The 4 style rows with no field in the Math step table (`style-match`, `style-fill`, `style-order`, `style-numbering`) warn `not applicable in the Math shape`; they never fail. | `spec.md` (b). The Math step table has no match item, no fill item and no numbered list, so a fail row with nothing to check would be a vacuous pass (A4). A style row warns by contract. |
| P1-D11 | `scripts/check-math-package.ts` takes one package file and the flags `--snapshot`, `--release`, `--slots`, `--json` and `--help`. Check mode needs `--snapshot`. `--slots` takes no other flag. The exit code is 0 when no row fails, 1 when a row fails, 2 on a usage or file error. The output is ASCII, and every control character in a row is escaped. | `spec.md` (b), in the same style as `dashboard/scripts/check-science-package.ts`. |
| P1-D12 | `lib/math/release.ts` and `scripts/math-release-snapshot.ts` copy the Science snapshot contract: `--write <release> --out <file>`, `--verify <release> --snapshot <file>`. A refusal is exit 2 and writes nothing. `--verify` exits 1 when the sha256, the id list or the label agreement differs. The output is ASCII labels only, with no title and no node id. The module imports the generic helpers of `lib/science/release.ts` and changes no file there. | `spec.md` (b). The Science script is the model (`dashboard/lib/science/release.ts:352-438`). |
| P1-D13 | Synthetic data. Ids start with `math.test.` and use angle-bracket placeholders for the rest. The label is `math-test-20990101-r01`. The knowledge-space file is `math-test-knowledge-space.json`. Synthetic titles are `SYNTH-TITLE-<n>`. The fixture topic is not the lesson 1 topic. Never write `th-primary`, `math.standard.` or `math-th-primary-2026` in tracked code or tests. | `RELEASE_LEAK_CHECK` and the Option A rule. |
| P1-D14 | Real data lives under Option A: the snapshot is `~/Desktop/handoff/math-p3-b1/snapshot/math-th-primary-20261205-r01.snapshot.json`, the package is `~/Desktop/handoff/math-p3-b1/package/m01.json`, the slot list is `~/Desktop/handoff/math-p3-b1/slots/m01.txt`, the topic file is `~/Desktop/handoff/math-p3-b1/topics/lesson-01.tsv` and the PDFs are under `~/Desktop/handoff/math-p3-b1/pdf/`. No test reads any of them. No script writes one of them inside the repository. | Option A. The release stays internal. |
| P1-D15 | Export naming: every new value export of `workbook-schema.ts` starts with `Math` or `MATH_`. No new name equals a Primary or Science export name. The package module exports `MathPackageSchema`; the checker exports `MATH_CHECK_IDS`, `checkMathPackage` and `PackageReport`. | A name without the prefix can collide with a Primary name such as `QuestionSchema`. |
| P1-D16 | Test environment: `// @vitest-environment node` at the top of the CLI test file. The CLI rows spawn `process.execPath` with `['--import', 'tsx', script, ...args]`, `cwd` set to `dashboard/`, a bounded timeout, and `WORKBOOKS_ROOT` set to a temporary fake repository folder. | Precedent in the Science tests (`science-release-snapshot.test.ts`). A broken guard cannot write into the real repository. |

#### 3.2.1 P1-D5 step fields (index is 0-based in paths)

Every step also has `id`, `number`, `kind`, `title` and `objectives`. "B" means one bilingual field.

| Index and step id | Fields | Answer reference |
|---|---|---|
| 0 `warm-up` | `prompt`, `items` (each `id`, `text`) | none |
| 1 `key-words` | `words` (each `word` English, `definition` B) | none |
| 2 `learn` | `worked_example` (B), `steps` (B list) | `worked_example` |
| 3 `try-together` | `prompt` (B), `items` (each `id`, `text` B, `answer` B) | `answer` of each item |
| 4 `practice` | `items` (each `id`, `prompt` B, `answer` B) | `answer` of each item |
| 5 `read-the-problem` | `problem` (B), `question` (B) | `answer` (B) |
| 6 `explain-your-thinking` | `claim_frame`, `evidence_frame`, `reasoning_frame` (B), `answer` | `answer` |
| 7 `check` | `items` (each `id`, `prompt` B, `options` 3 with `id` and `text` B, `answer_option_id`) | `answer_option_id` |
| 8 `play` | `prompt` (B), `items` (each `id`, `text` B) | none |
| 9 `challenge` | `prompt` (B), `items` (each `id`, `text` B, `answer` B) | `answer` of each item |
| 10 `language-questions` | `questions` (each `question` B, `model_answer` B) | `model_answer` |
| 11 `lesson-reflection` | `prompts` (B list) | none |

#### 3.2.2 P1-D6 answer references and failure paths

"Exact" means an issue with exactly this path exists in `result.error.issues`. "Prefix" means an issue whose path starts with it exists. `k`, `q` and `j` are indexes.

| Defect (one per clone) | Path rule |
|---|---|
| Step list too short or too long, or `steps` not an array | exact `['steps']` |
| Wrong, duplicate, unknown or misplaced step id at position `k` | exact `['steps', k, 'id']` |
| Wrong `kind` or `number` at position `k` | exact `['steps', k, 'kind']`, `['steps', k, 'number']` |
| Empty `objectives`, or a bad objective id | exact `['steps', k, 'objectives']`, `['steps', k, 'objectives', j]` |
| Bad `indicator` | exact `['indicator']` |
| `th` or `en` rule broken at path `p` | exact `[...p, 'th']` or `[...p, 'en']` |
| Step 4, 5, 6 or 10: `answer` missing | exact `['steps', k, 'answer']` |
| Step 7: `answer` missing, or an unknown `kind` | exact `['steps', 6, 'answer']`, `['steps', 6, 'answer', 'kind']` |
| Step 8: `answer_option_id` missing, or not an option id | exact `['steps', 7, 'items', j, 'answer_option_id']` |
| Step 11: `model_answer` missing | exact `['steps', 10, 'questions', q, 'model_answer']` |
| Unknown key in a lesson, step, picture, bilingual or answer object | prefix of that object's path |

#### 3.2.3 P1-D12 the snapshot contract (`lib/math/release.ts`)

- `ReleaseSnapshot`: `{ schema: 1, label, source: { knowledge_space_file, knowledge_space_sha256, source_commit, release_date }, nodes: [{ id, kind, title_en }] }`. The snapshot holds no Thai and no indicator text.
- `RELEASE_ALLOWED_KINDS`: `['skill', 'concept', 'standard', 'content_group']`. A node of kind `domain` is loaded and then rejected by `checkNodeId` (P1-D8).
- `loadSnapshot(file)` throws for a missing file, bad JSON, a bad shape, a duplicate id, a Thai code point in the file text, or a bad sha256.
- `checkNodeId(snapshot, id)` returns `{ ok: true, kind }` or `{ ok: false, reason: 'unknown_id' | 'kind_not_allowed', message }`. The message holds the id. The lookup is exact and case-sensitive.
- `verifyAgainstRelease(releaseDir, snapshot)` compares the sha256, the set of `(id, kind)` pairs and the label. `problems` names the cause and holds no id and no title. It never writes in the release folder.
- `buildSnapshot(releaseDir)` throws for a Thai title, a duplicate id, or a label that differs between the id map and the source notice.

### 3.3 Red design

Files (the plan names them): `dashboard/__tests__/math-lesson-schema.test.ts`, `dashboard/__tests__/math-package-checks.test.ts`, `dashboard/__tests__/math-package-cli.test.ts`, and the fixture module `dashboard/__tests__/fixtures/math-fixtures.ts`. The Red role writes only these four files.

**The fixture module** exports: `buildMathLesson()` (a fresh deep clone each call), `slot(hint)`, `thaiText(...codePoints)`, the synthetic id constants, `makeSyntheticRelease(dir, options)`, `makeSyntheticSnapshot()`, and `buildMathPackage()`. Rules for the builder:

- It fills every field of every step, so the bilingual walk sees every bilingual field.
- Steps 3, 4, 5 and 9 carry `answer` on every graded item. Step 6 carries a `model` answer with a bilingual text. Step 7 has 6 items of 3 options. Step 10 has 3 questions with `model_answer`. Step 11 has 3 prompts. Step 1 and step 8 are not graded.
- All 12 steps tag the synthetic indicator. Step 3, 4, 5 and 6 also tag the synthetic process node. Step 12 also tags the synthetic standard node. There are 3 pictures. Every `th` is a slot marker.
- `makeSyntheticRelease` writes the 4 files in the real layout (P1-D12), all ASCII: nodes of every kind (at least 1 each, including the 2-segment domain node `math.test`), some edges, a true sha256 in the manifest, a 40-hex synthetic source commit and `release date: 2099-01-01`. Its options build the hostile variants: a Thai title (from code points), a duplicate id, a label mismatch and a missing file.
- The fixture module holds no Thai character and no real node id.

Helpers in the schema test: `hasIssueAt(result, path)`, `hasIssueUnder(result, prefix)` and `mutate(fn)`. `hasIssueAt` fails when `result.success` is true. A row never uses a bare `success === false`.

#### 3.3.1 `math-lesson-schema.test.ts`

| Row | Assert | Falsified by |
|---|---|---|
| MS1 | `MATH_STEP_IDS` equals the 12-id literal of the test, in order. The count is 12. | MM1, MM2 |
| MS2 | `MATH_STEP_KIND` equals the 12-entry literal map of P1-D7. | MM3 |
| MS3 | `buildMathLesson()` parses, and the output deep-equals the input. | MM4 |
| MS4 | A missing, duplicate, misplaced or unknown step id, a wrong kind or a wrong number fails at the exact path. An unknown key in a step fails. | MM5 to MM8 |
| MS5 | An empty `objectives` list fails. A bad objective id fails. A bad `indicator` fails. | MM9, MM10 |
| MS6 | A bilingual field accepts a slot marker and Thai text built from code points. The test file holds 0 Thai characters. | MM11 |
| MS7 | An empty `th` fails. A plain English `th` fails. An `en` with a Thai character fails. The bilingual walk covers every bilingual field of the valid lesson. | MM12 to MM14 |
| MS8 | A Primary fixture does not parse as a Math lesson. The Math fixture does not parse with `WorkbookLessonSchema`. A Science fixture does not parse as a Math lesson. The Math fixture does not parse with `ScienceLessonSchema`. | MM15 to MM17 |
| MS9 | The Primary fixture still parses with `WorkbookLessonSchema`, and the Science fixture still parses with `ScienceLessonSchema`. | `SCHEMA_DIFF_GUARD` |
| MS10 | The answer references of 3.2.2: each missing or dangling reference fails with the path named. An inquiry `answer` accepts `{ kind: 'model', text }` and `{ kind: 'open' }` and rejects any other kind. | MM18 to MM21 |
| MS11 | A picture with a `file` key fails. A duplicate `slot_id` fails. An empty `forge_brief` fails. | MM22 |
| MS12 | Every new export name starts with `Math` or `MATH_`, and the 12 step schema names of P1-D2 are exports. Type check: `expectTypeOf<MathLesson>().toEqualTypeOf<z.infer<typeof MathLessonSchema>>()`. | MM23 (tsc only) |

#### 3.3.2 `math-package-checks.test.ts` and `math-package-cli.test.ts`

| Row | Assert | Falsified by |
|---|---|---|
| MC1 | A valid Math package parses. `meta` holds the book, the lesson number, the title, the grade, the release label and the indicator. The release pin holds the label and the sha256. Each approval part defaults to `draft`. An unknown key under `meta` fails. The Primary `LessonPackageSchema` still rejects a Math package. | MM24, MM25 |
| MC2 | The checker prints the 25 row ids of P1-D10 in order. The first 15 can fail, and the 10 style rows only warn. | MM26 |
| MC3 | The 12 steps are in order, and each step holds the kind of the table. Each step holds at least 1 objective. | MM27, MM28 |
| MC4 | Every objective id is in the snapshot. An unknown id fails and names the id. The kind `domain` fails and names the id. | MM29 |
| MC5 | `meta.indicator` equals `lesson.indicator`, and at least 1 step tags the indicator. The release pin equals the label and the sha256 of the snapshot. | MM30 |
| MC6 | Every `en` is not empty and holds 0 Thai characters. Every `th` is a slot marker. The `thai-chars` row counts 0 in a clean package. | MM31, MM32 |
| MC7 | Each picture carries a slot id, a step, a bilingual caption and an English `forge_brief`, and it has no `file`. The `raw-keys` row finds no audio key and no paid-media key. Every graded item carries its answer reference. A style row gives WARN and never FAIL. | MM33, MM34 |
| MC8 | The CLI: `check-math-package.ts <package> --snapshot <snapshot>` exits 0 with `fails: 0` and `result: pass`, and it prints the labels `steps`, `unknown_ids`, `thai_chars`, `slots`, `fails` and `warns`. A package with a FAIL row exits 1. A usage error and a missing file exit 2. `--slots` prints one line per slot and exits 1 with empty output when the package holds a Thai code point. `--json` holds the same labels. | MM35 to MM38 |

Every checker row reads the raw JSON, so a skipped row cannot hide behind the schema. The rows `raw-keys` and `thai-chars` are separate rows. The fixture floor counts are measured integers written in the test.

#### 3.3.3 The mutants the Red role must kill

Each mutant is one change to the scratch reference implementation (section 3.3.4). The matching row must fail.

| Id | Mutant | Row that must fail |
|---|---|---|
| MM1 | `MATH_STEP_IDS` skips step 7. | MS1 |
| MM2 | `MATH_STEP_IDS` holds the 12 Science ids. | MS1 |
| MM3 | `MATH_STEP_KIND` maps the Learn step to the kind of another step. | MS2 |
| MM4 | The valid fixture does not parse (a missing required field). | MS3 |
| MM5 | The step list accepts a step in the wrong place. | MS4 |
| MM6 | The step list accepts an unknown step id. | MS4 |
| MM7 | The step list accepts a wrong kind. | MS4 |
| MM8 | A step accepts an unknown key. | MS4 |
| MM9 | The objectives list accepts 0 ids. | MS5 |
| MM10 | The objective id grammar accepts any string. | MS5 |
| MM11 | The slot-marker rule accepts a plain string. | MS6 |
| MM12 | The `th` field accepts plain English. | MS7 |
| MM13 | The `en` field accepts a Thai character. | MS7 |
| MM14 | `BilingualSchema` is not strict. | MS7 |
| MM15 | `MathLessonSchema` accepts a Primary lesson. | MS8 |
| MM16 | `MathLessonSchema` accepts a Science lesson. | MS8 |
| MM17 | `WorkbookLessonSchema` accepts a Math lesson. | MS8 |
| MM18 | The answer reference of a practice item is not checked. | MS10 |
| MM19 | `answer_option_id` may name any string. | MS10 |
| MM20 | The inquiry `answer` accepts any kind. | MS10 |
| MM21 | An answer reference issue sits at the step path, not the leaf. | MS10 |
| MM22 | A picture accepts a `file` key. | MS11 |
| MM23 | `export type MathLesson` is removed. | `PROJECT_TSC` only (vitest exits 0) |
| MM24 | The package schema is not strict. | MC1 |
| MM25 | An approval part has no `draft` default. | MC1 |
| MM26 | The checker skips the `steps` row, or prints the ids out of order. | MC2, MC3 |
| MM27 | The checker skips the `kinds` row. | MC3 |
| MM28 | The checker skips the `objectives` row. | MC3 |
| MM29 | The checker skips the `node-ids` row, or allows kind `domain`. | MC4 |
| MM30 | The checker skips the `indicator-tagged` row, or ignores the release pin. | MC5 |
| MM31 | The checker skips the `th-slots` row. | MC6 |
| MM32 | The checker skips the `thai-chars` row. | MC6 |
| MM33 | The checker skips the `raw-keys` row. | MC7 |
| MM34 | The checker skips the `answer-refs` row, or a style row fails instead of warns. | MC7 |
| MM35 | The CLI exits 0 with a FAIL row. | MC8 |
| MM36 | The CLI exits 1 on a usage error. | MC8 |
| MM37 | The `--slots` output holds a Thai character. | MC8 |
| MM38 | The CLI prints a count as an unlabeled digit. | MC8 (labeled-integer parse) |

#### 3.3.4 The proof protocol

1. The Red commit holds the three test files and the fixture module, and no other change to the product tree. `git diff --name-only <phase_base_sha> HEAD -- dashboard` lists exactly those 4 files.
2. At the Red base, `RED_TEST_COMMAND` exits 1. The log lists, for each file, the failure class: an unresolved import of `lib/math/package`, `lib/math/checks` or `lib/math/release`, or an `undefined` export of `workbook-schema.ts`. "No test files found" is not a valid result. The log lists by name the rows that pass at the base. Only guard rows may pass (MS8 and MS9).
3. The reference proof: a scratch copy of `dashboard/` under `~/.cache/math-p1-red/` (one symbolic link to the real `node_modules`) holds a small reference implementation of the Math shape, the package module, the checker, the CLI and the snapshot code. The reference is never committed. `RED_TEST_COMMAND` run in the scratch copy exits 0 with no skipped test. The proof prints one label per row.
4. The mutant proof: each mutant of section 3.3.3 is applied to the scratch copy in turn, with `--bail=1`. Each run exits non-zero and the first failure is the matching row. A survivor means Red sharpens a test in the same round. A survivor that no test can kill goes to the log with the reason.
5. `PROJECT_TSC` at the Red commit exits non-zero, and every error comes from a missing Math export or an unresolved `lib/math/` import.
6. The staged greps of section 4 pass before the Red commit: `THAI_GREP`, `RELEASE_LEAK_CHECK` and `PACKAGE_PATHS`.
7. The Red files do not change between the Red commit and the Green commit: `git diff --stat <red_sha> HEAD -- dashboard/__tests__/math-lesson-schema.test.ts dashboard/__tests__/math-package-checks.test.ts dashboard/__tests__/math-package-cli.test.ts dashboard/__tests__/fixtures/math-fixtures.ts` prints nothing.
8. At the Green head, `GREEN_TEST_COMMAND` exits 0 with 0 skipped. The Red file holds no real node id and no lesson text. The synthetic ids all start with `math.test.`.

### 3.4 The commands and the window

| Name | Command |
|---|---|
| `RED_TEST_COMMAND` (Phase 1) | `cd dashboard && CI=true npx vitest run __tests__/math-lesson-schema.test.ts __tests__/math-package-checks.test.ts __tests__/math-package-cli.test.ts --maxWorkers=1`. At the Red base, the three files fail on the missing exports of the Math code. |
| `GREEN_TEST_COMMAND` (Phase 1) | The same command as the Phase 1 `RED_TEST_COMMAND`. |

The command window runs exactly the three test files. It excludes the rest of the suite and the browser. The full suite is the gate, and it never uses `--changed`.

While the Red window is open, the full suite is intentionally red on the three Red files. Any `PROJECT_TESTS` run in that window adds `--exclude '__tests__/math-lesson-schema.test.ts' --exclude '__tests__/math-package-checks.test.ts' --exclude '__tests__/math-package-cli.test.ts'` and names the three files in its log. The Green gate runs the full suite in one run with no `--exclude`.

Scoped lint (the Green gate, in `dashboard/`; only `.ts` paths, so the ignored-file warnings do not appear):

```
npx eslint --max-warnings 0 lib/workbook-schema.ts lib/math/package.ts lib/math/checks.ts lib/math/release.ts scripts/check-math-package.ts scripts/math-release-snapshot.ts __tests__/math-lesson-schema.test.ts __tests__/math-package-checks.test.ts __tests__/math-package-cli.test.ts __tests__/fixtures/math-fixtures.ts
```

At the Red gate, the scoped list holds only the four Red files, because the Green modules do not exist yet.

- The Red role adds the three test files and the fixture module.
- The Green role adds the additions of `dashboard/lib/workbook-schema.ts`, `dashboard/lib/math/`, `dashboard/scripts/check-math-package.ts` and `dashboard/scripts/math-release-snapshot.ts`.
- Neither role changes the Red files of its round, `dashboard/package.json`, `dashboard/package-lock.json`, or a file of another track.
- The inner loop of a role runs `npx vitest run --changed <role_base_sha> <named test files>` in `dashboard/`. The tests read files with `fs`, so the file names stay in the command.
- `TMPDIR` is `/home/daniebo/.cache/tmp` for every run of the phase.

| Gate | Passes when |
|---|---|
| Red gate | Section 3.3.4, items 1 to 7, all hold. The mutant table is complete and every row is non-zero. |
| Green gate | `GREEN_TEST_COMMAND` exits 0 with no skipped test. `PROJECT_TESTS` exits 0 in one run with no `--exclude`. `PROJECT_TSC` exits 0. `PROJECT_LINT` equals the base list of section 2, and the scoped lint exits 0. `SCHEMA_DIFF_GUARD`, `THAI_GREP`, `RELEASE_LEAK_CHECK` and `PACKAGE_PATHS` pass with their controls (section 4). `git diff --stat <red_sha> <green_sha> -- <the 4 Red files>` lists 0 files. |
| Closeout (manual verification task) | The Green gate commands exit 0 at the head. The real snapshot labels exist (section 5). The review pass result exists. |

### 3.5 Fixtures, mocks and live-behavior proof

- Fixtures: the lesson, release and package builders are synthetic and ASCII. There is no mock. The fixture floor counts are measured integers written in the test, never "any number".
- Live behavior: MS1 to MS12 run the real schema. MC1 to MC7 run the real checker on the real package shape. MC8 spawns the real CLI script as a child process with `WORKBOOKS_ROOT` set to a temporary folder. The snapshot rows run the real functions and the real script. The real release is read once, by the real snapshot task (section 5), on a Claude route.
- Artifact checks (they prove presence and absence, not behavior): `SCHEMA_DIFF_GUARD`, the greps of section 4 and the scoped lint.
- Compile-time check: MS12 runs under `PROJECT_TSC` only. The log never claims that vitest proves it.
- The fixture module and the test files hold 0 Thai code points. Thai input for MS6 and MS7 comes from code points in memory.

### 3.6 Architecture guardrails and changed-contract risks

- `workbook-schema.ts` gets additions only. No existing line changes. `SCHEMA_DIFF_GUARD` and the full suite prove it.
- The Math code imports `workbook-schema.ts` and the generic helpers of `lib/science/release.ts`. It imports no Next.js module, no media module and no template module. It does not import the snapshot as a module; it loads a file from a path.
- The scripts resolve the repository with `findRepoRoot()` (`lib/lesson-package/files.ts`). That import is read-only use, and that folder stays unchanged.
- `LessonPackageSchema`, `lib/lesson-package/schema.ts` and every file of `lib/science/` stay unchanged. The reuse is by import only.
- The changed-contract risk: Phase 2 imports `MathLessonSchema`, `MathNodeIdSchema`, `MathPackageSchema`, `checkMathPackage`, `loadSnapshot`, `checkNodeId` and `verifyAgainstRelease`. A rename after Red breaks Phase 2. The names are fixed in P1-D2, P1-D9, P1-D10 and P1-D12.

### 3.7 Anti-pattern coverage (Phase 1)

| ID | The defense in Phase 1 |
|---|---|
| A3 | The step id and kind lists are compared as literals. CLI counts are labeled integers parsed with an anchored pattern such as `^steps:\s*(\d+)$`, never "any digit". The fixture floor is a measured integer. |
| A4 | Every `it.each` and every loop list is asserted not empty. `hasIssueAt` fails on a successful parse. No `it.skip`, `it.todo`, `skipIf`, `.only` or `it.fails` (Review A command in section 6, with a control). The mutant table makes a guards-only Red impossible. The reference proof shows that each expectation can pass. |
| A5 | A task becomes `[x]` only with its commit SHA and a command exit code. No plan line says "all checks pass". `plan.md` holds no test count. MS12 is never claimed as a vitest result. |
| A6 | No log or registry line says "published", "resolved" or "verified" for the release. The only claims are the labels of the Phase 1 log. The release stays internal. |
| A7 | Failure rows read the issue path, not a word of the message. The one message check is that `checkNodeId.message` holds the id, as the spec requires. The leak greps name exact patterns, each with a control. |
| A9 | No test reads `measure/tracks`, the handoff folders or the real release. |
| A2, A10 | Not applicable: no publish gate and no generated-facts file. A1 and A8 are retired. |

## 4. The guards with controls

Each guard has a control that must trip. A guard without a control is not a guard. `<base>` is `phase_base_sha`.

| Guard | Command and pass | Control |
|---|---|---|
| `SCHEMA_DIFF_GUARD` (1) | Repo root. `git diff --numstat <base> HEAD -- dashboard/lib/workbook-schema.ts` shows 0 in the deleted column. The green-gate form pipes the numstat into `awk '{a+=$1; d+=$2} END {print "added_lines=" a+0, "deleted_lines=" d+0; exit (a == 0 || d != 0)}'`, which exits 0 only when lines were added and none was deleted. At the Red gate it shows `added_lines=0 deleted_lines=0`. | The same numstat in a scratch repository under `~/.cache/math-p1-guard-control/` with one line deleted shows a deleted count above 0, so the awk exits non-zero. Never run the control in this repository. |
| `SCHEMA_DIFF_GUARD` (2) | A scratch script compares the base file and the head file line by line and prints `base_lines_unchanged: yes` and `added_lines: <n>`. It exits non-zero when a base line is missing or changed. This is the guard that the Primary shape and the Science shape stay byte-unchanged. | The same script on a scratch copy with one changed Science line exits non-zero and names the line. |
| `SCHEMA_DIFF_GUARD` (3) | Repo root. `git diff --stat <base> -- primary secondary content/primary dashboard/templates/primary_template.html dashboard/templates/secondary_template.html dashboard/templates/partials/primary dashboard/templates/partials/secondary dashboard/templates/partials/shared dashboard/templates/partials/science dashboard/lib/template-renderer.ts dashboard/lib/workbook-document-wrapper.ts dashboard/lib/document-wrapper dashboard/lib/print dashboard/lib/lesson-package dashboard/lib/science` prints nothing. It compares the base to the work tree, so it sees committed and uncommitted changes. `git status --short -- primary secondary content/primary` prints nothing, so it sees untracked files. | The same command with `dashboard/lib/science/checks.ts` changed in the scratch repository prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` (first clause) | Repo root. `git grep -n -I -e 'th-primary' -e 'math\.standard\.' -e 'math-th-primary-2026' HEAD -- . ':(exclude)measure'` prints nothing, and `git ls-files -- content/math content-internal` prints nothing. Before a commit, add `--cached` and drop `HEAD`. | The first clause with `-c` on the track `spec.md` counts 1 or more. |
| `RELEASE_LEAK_CHECK` (second clause, the rule of this card) | Repo root. `git ls-files -- measure/tracks/math_p3_b1_lesson1_20261205` gives `track_files: <n>` with n above 0. Then `git grep -n -I -P '\bmath\.[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+(?![a-z0-9<-])' HEAD -- measure/tracks/math_p3_b1_lesson1_20261205` prints nothing. The negative lookahead rejects a match that runs into a `<` placeholder, so the F10 grammar line of `spec.md` (`math.th-primary.term.g<nn>`) does not trip the guard. When `track_files` is 0, the result is `not applicable`, never `pass`. | The same pattern with `-c` on a scratch file outside the repository that holds one real-looking math node id prints a count of 1 or more. |
| `THAI_GREP` | Repo root. The command of `plan.md`, over the Math paths of this track. Pass: exit 1 and no output. A path that does not exist yet is not an error, and a pathspec error exits 128, so the guard fails on any exit other than 1. The `--cached` flag goes right after `git grep`. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. Also `LC_ALL=C.UTF-8 grep -rcP '[\x{0E00}-\x{0E7F}]' ~/Desktop/handoff/math-p3-b1/snapshot ~/Desktop/handoff/math-p3-b1/package ~/Desktop/handoff/math-p3-b1/slots`: every count is 0; at the Phase 1 base the folders are empty. |
| `PACKAGE_PATHS` | Repo root. `git ls-files | grep -ciE '(^|/)m01\.json$|(^|/)slots/m01\.txt$|math-th-primary|math-p3-b1'` prints 0, and `git status --short | grep -ciE '(^|/)m01\.json$|(^|/)slots/m01\.txt$|math-th-primary|math-p3-b1'` prints 0. | `printf 'x/m01.json\n' | grep -ciE '(^|/)m01\.json$|(^|/)slots/m01\.txt$|math-th-primary|math-p3-b1'` prints 1. |
| `PROJECT_TESTS` | The full suite in one run, no filter. | A run with the Storytime capture fault of the full suite is a fault of that track, and the log names it. |
| `PROJECT_LINT` | The problem list equals the base list of section 2. The scoped eslint of section 3.4 exits 0 with `--max-warnings 0`. | The scoped eslint of a file with one warning exits non-zero. |
| `PROJECT_TSC` | Exit 0. | A scratch file with one type error exits non-zero. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- <the 4 Red files>` prints nothing. | A scratch commit that changes one byte of one Red file prints a line. |
| The no-real-data rule | The three test files and the fixture module hold no id outside the `math.test.` grammar and no lesson text. | The same scan on a scratch copy with one real-looking id prints a count above 0. |

## 5. Roles and routes

| Task | Route | Rule |
|---|---|---|
| The base task | any | It reads the board and the lint list. It writes no file outside `measure/`. |
| The Red role of Phase 1 | any, a family different from the Green role | Synthetic and ASCII only. It opens this file, `plan.md`, `spec.md`, `workbook-schema.ts`, `lib/science/*`, the existing Science tests and the fixture modules. It never opens the release folder, a handoff folder or a real package. |
| The Green role of Phase 1 | any, a family different from the Red role | The same file rule. It never opens the release folder, a handoff folder or a real package. |
| The real snapshot task | Claude | It reads the release folder, which holds Thai. It writes the snapshot and the topic file in the internal folder. |
| The content task of Phase 2 | Claude | It reads the release row of the indicator and writes the marked Thai slots. |
| `PACKAGE_CHECK`, `SLOT_LIST`, `PRINT_COMPILE`, `LOOK_CHECK` | Claude | A FAIL detail names real node ids. The slot list holds the lesson text. The page images hold the lesson text. |
| The content review of the card | Claude | It reads the real package of lesson 1. |
| The review pass of the card | any, an independent role | It reads the logs and the committed diff. It never opens a real package. |
| The project memory task | any | It writes the two memory files. |

A non-Claude role never opens the release folder, a handoff folder, the real snapshot, a real package, the topic list, a slot list, a week file, a Primary lesson, `primary_template.html`, `lib/lesson-package/checks.ts` or `lib/lesson-package/reading-objectives-l1-6.snapshot.json`. It runs the Thai filter first on any other file it opens.

The release holds Thai text, so every role that reads it runs on a Claude route. The Red and Green roles run on synthetic and ASCII fixtures only, and their fixtures hold no Thai character and no real node id.

## 6. Review applicability and the blocking set

One review pass covers all of the following (light gates). One pass, no second round. Only a wrong-output finding blocks the card.

| Review | Applies | Scope |
|---|---|---|
| A (record and spec accuracy) | Yes | The plan evidence, the Red log (reference proof, mutant table), the guards of section 4 with their controls, the answer reference rule of the content, and the no-real-data rule of the test files. The 25 row ids and the 12 step ids are contracts. A real node id or lesson text is data. |
| Security (B) | Narrow | The CLI argument handling, the output path rule of the snapshot script, no write inside the repository, no real data in a committed file or a log, and no node id in the PDF. The snapshot and the topic file stay internal. |
| UX/API (C) | Yes | The step ids and kinds, the row ids, the labels, the exit codes, the `--json` keys, the `--slots` format, the file names and the document title. |
| Adversarial testing | No separate role | The hostile rows are the mutants of section 3.3.3, and they run in Red. |
| Browser | No | The Phase 1 test files open no browser. The Phase 2 look check is the vision pass over the page images. |
| Content review | Yes, on a Claude route, in the review pass at the end of the card | It reads the real package of lesson 1 and checks the math content against the row of the indicator in the release. |

The review pass of the card covers the Phase 1 scope of sections 3 and 4, the Phase 2 content on a Claude route, and the Phase 3 evidence. A wrong-output finding blocks the card, and the fix runs in the same pass. Every other finding goes to `measure/tech-debt.md`.
