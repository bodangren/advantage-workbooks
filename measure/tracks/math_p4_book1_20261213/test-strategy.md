# Test strategy: Math Advantage P4 Book 1, lessons 1 to 14, in English with the Thai slots marked

Track: `math_p4_book1_20261213`. Written 2026-12-14 by the strategy role (run_id 10992) at role base `e83bf1ce6a3db10255948e1d4c2bf22b22ecee28`. Runner: Vitest 5.1 in `dashboard/`.

The PM light gates apply (`plan.md`, "Light gates"). Phase 1 holds real Red and Green rounds: the grade pin, and the sign round when the sign probe asks for it. Phases 2 to 4 hold lesson tasks, content reviews and fix rounds. Phase E1 and E2 are conditional exceptions. Two dated checks run on their dates.

No test count and no check count is pinned here or in `plan.md`. A count is evidence, and the log of the task holds it. Measured values of this role sit in `measure/runs/math_p4_book1_20261213/strategy-e83bf1ce.log`. Every row has a falsification condition: a mutant, a control, or a scratch scenario. Where this file says "the Red role chooses", the Red log records the choice.

This file quotes no real node id and no lesson text. Synthetic ids use the grammar `math.test.<name>` only. The second clause of `RELEASE_LEAK_CHECK` scans this file, so it holds no other form of that grammar.

## 1. Track facts, risk and review applicability

### 1.1 Facts

| Item | Value |
|---|---|
| Goal | 14 packages of Math Advantage P4 Book 1, lessons 1 to 14. Each gets its package check, its own PDF/X-1a and one look check over every page. |
| Product code of the card | One schema line (grade pin). A conditional sign round: a helper, CSS and one partial. Conditional exception rounds E1 and E2. Nothing else (`spec.md`, "The controlled exception"). |
| New test files | `dashboard/__tests__/math-lesson-grade.test.ts` (always). `dashboard/__tests__/math-print-signs.test.ts` (sign round). `dashboard/__tests__/math-exception-fix-e1.test.ts` and `...-e2.test.ts` (openings). |
| Where real data lives | `~/Desktop/handoff/math-p4-b1/` (`package/`, `topics/`, `slots/`, `snapshot/`, `pdf/`). No test reads it. |
| Scratch folders | `~/.cache/math-g4-audit/`, `~/.cache/math-g4-probe/`, `~/.cache/math-g4-trial/`, `~/.cache/math-g4-look/`. Each role takes its own sub-folder. The folders `~/.cache/math-p4-contain` and `~/.cache/math-p4-verify` belong to the P3 card and stay untouched. |
| Publication | Option A. No role pushes. Task R2hqbW5pYmI1YUxKRU52Sw stays open. |
| Concurrent card | `science_p4_book1_20261213` writes in the same checkout. Roles stage explicit paths and commit with `git commit -m <msg> -- <paths>`. |
| New npm dependency | None in any phase. |
| Thai | 0 code points in every committed file. A test builds Thai from code points in memory (`thaiText` of the fixture module). This file holds sign names as code point names (U+00F7), never as glyphs. |
| Catalog of anti-patterns | `measure/anti-patterns.md` holds A1 to A10. A1 and A8 are retired. The catalog holds no A11 entry. Sections 3.12, 5.6 and 13 map the live entries. |

### 1.2 Phase map, risk and review applicability

| Phase | Risk | Why | Review A (correctness of a product diff) | Review B (security) | UX browser review | API review | Independent look verdict |
|---|---|---|---|---|---|---|---|
| 1 audit scripts, snapshot, pre-flight | medium | Scripts outside the repository gate every lesson. A loose control passes a bad lesson. Real data is read on a Claude route. | Not applicable: no product diff. The review pass covers the scripts (Review C). | Not applicable: no auth, no secret, no network, no new input channel. | Not applicable: no UI. | Not applicable: no HTTP API. | Not applicable: no PDF of a lesson. |
| 1 grade pin (Red, Green) | medium | One schema line, shared by every Math package. Primary and Science stay isolated. A wrong range is invisible until lesson 1 fails. | Applies, at the review pass. | Not applicable (same reason). | Not applicable. | Not applicable. | Not applicable. |
| 1 sign probe | medium | Read-only on the product. It decides whether the sign round runs. A wrong probe hides a defect until the lessons exist. | Not applicable: no product diff. | Not applicable. | Not applicable: the PDF part is a page-image read by a Claude role, not a browser review. | Not applicable. | The probe role reads its own synthetic PDF. No lesson verdict. |
| 1 sign round (Red, Green) | high | A helper that emits HTML into a shared partial. A shared partial also renders the P3 book. A late fault forces a full reprint (F19). | Applies. D9 recommends an early Review A of this diff before lesson 1. | Applies narrowly inside Review A: the helper must escape input (row S13). No separate Review B role. | Not applicable. | Not applicable. | The PDF recheck on the probe PDF only. |
| 2 lessons 1 to 5 | medium | The checker proves the form. Only the content review proves the meaning. Lesson 1 fixes the P4 style. | Not applicable: no product diff. | Not applicable. | Not applicable. | Not applicable. | Applies: the phase content review role. Never the writer. |
| 3 lessons 6 to 10 | medium | The same as Phase 2. | Not applicable. | Not applicable. | Not applicable. | Not applicable. | Applies (same rule). |
| E1, E2 exceptions | high | A product change after lessons exist. It forces a full reprint and fresh look checks. A third need stops the card. | Applies: the opening Review A task. | Applies inside Review A when the diff touches input handling. | Not applicable. | Not applicable. | Applies: the reprint reviewer, never the Green role, never a writer. |
| 4 lessons 11 to 14, memory, review pass, closeout | high | Memory files leave the session. The review pass is the only independent read of Phase 1 code. PDFs go to a printer later. | Applies: the review pass. | Not applicable: no auth, secret, network or new input. | Not applicable. | Not applicable. Review C reads contracts (schema, labels, guards, scripts, log rules). It is not an API review. | Applies: the phase content review role. |
| Dated checks | low | Two files of labels from logs. | Not applicable. | Not applicable. | Not applicable. | Not applicable. | Not applicable. |

No phase is `critical`. The card has no auth, no secret, no money and no database write. Adversarial testing has no separate role: the hostile rows are Red rows and the mutants of sections 3.4 and 3.7. The look check is a vision pass over page images by the content review role. It is not a browser review.

In this card "Review B" has two meanings. The pick `ra-quota pick review-b` names the content review role. The security review (Review B of the standard) is not applicable, for the reasons above.

## 2. Shared rules and routes

- Stage by explicit path. Never stage the paths that `plan.md` ("UX and rules") lists. Commit with `git commit -m <msg> -- <explicit paths>`.
- A product commit message names the round and the role and carries the track id: `<type>(math): grade red (track_id: math_p4_book1_20261213)`. The shared-file guard (SA8) reads that tag.
- A test file that Red wrote does not change between the Red commit and the Green commit.
- Every heavy command runs in ONE heavy-run wrapper: `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 TMPDIR=/home/daniebo/.cache/tmp bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "<cmd>"`. Never nest wrappers. Heavy means: any `npx vitest`, `npx tsc`, `npm run lint`, any `tsx` script that starts Chrome, and Ghostscript steps. Ghostscript steps use `TMPDIR=/tmp`. Git, grep and python audit scripts are light. (`plan.md` line 28 says 3000 s for the wait. This role follows the orchestrator value 5400 s. See DEF-1.)
- Inner loops of Red and Green run `cd dashboard && npx vitest run --changed <role_base_sha>`. A test that reads a file with `fs` is not tracked by `--changed`. Name that file in the command. The Green gate, a phase verification and any acceptance run the full suite once, with no `--changed` and no filter.
- Fixtures are English, ASCII and synthetic. Every id uses the `math.test.<name>` grammar. A sign or a Thai code point in a fixture file is a JSON or JavaScript escape.
- Every count in a row or a log comes from a labeled line. An anchored pattern such as `^slots: (\d+)$` reads it, and the row compares it as an integer. A pattern that matches any digit is banned (A3).
- Every list in a row is a literal list in the test, compared in order. A bare length check is not enough (A3, A4).
- No `it.skip`, `it.todo`, `it.only`, `it.fails`, `skipIf`, `describe.skip` or `describe.only` in a Red file (A4).
- At each phase closeout, `git diff --stat <phase_base_sha> -- dashboard/package.json dashboard/package-lock.json` lists 0 files.
- A role of this card never pushes.

### 2.1 Routes and the Red/Green family rule

| Role | Pick | Route rule |
|---|---|---|
| Base tasks, record tasks, audit scripts, grade Red and Green, sign Red and Green, E<n> Red, Green, Review A and reconcile, memory | `ra-quota pick red` (Red) or `green` (all others), `review-a` (Review A) | any route. Never opens real data. |
| Snapshot, pre-flight, sign probe and its recheck, lessons, content reviews and their fix rounds, E<n> reprint and look checks, dated checks, final acceptance, closeout | `green` or `review-b` or `final-acceptance`, non-Claude excluded | Claude route only. They read the release, a package, a slot list, a PDF or a page image. |
| Phase verification tasks | `green` | Claude by default (D12). They run Claude-only clauses: the handoff Thai count, the real node id check, the moved-line control and the real-record scans. A non-Claude run records `not_run (non-Claude route)` for each such clause. The next Claude task runs it. |
| Review A and Review C | `review-a`, `review-c` | Different families. |
| Final acceptance | `final-acceptance` | Claude, and not the family of the grade Red role or of Review A. |

The Red and Green roles of one round use different model families. The first line of each role log holds `route: <provider/model#effort>` and `run_id: <n>`. The verification task compares the two route labels of each round and records `families_differ: yes`. The orchestrator puts the `run_id` of each pick into the brief of the role. A pick with no route means that the step waits. No task uses a fallback route.

A non-Claude role never opens real data or these files:
- the release folder and the handoff folder;
- the snapshot, a package and a slot list;
- a PDF and a page image;
- a week file, a Primary lesson and `primary_template.html`.

A non-Claude role runs its Thai filter first on any other file it opens.

### 2.2 Route and real data, task by task

"Real data" means the release, the handoff folder, the snapshot, a package, a slot list, a PDF or a page image. A task that opens real data runs on a Claude route. A task that does not may run on any route.

| Task | Route | Opens real data |
|---|---|---|
| Phase 1 base | any | No |
| Audit scripts and controls | any | No. Synthetic files only. It never reads the handoff folder. |
| Internal folder and snapshot | Claude | Yes: the release and the snapshot |
| Indicator order pre-flight | Claude | Yes: the release, the snapshot and the row text |
| Grade Red, grade Green | any (Red and Green differ in family) | No |
| Sign probe, PDF recheck | Claude | No real package. It opens a synthetic PDF and page images, and the route rule gives every PDF and page image to a Claude role. |
| Sign Red, sign Green | any (Red and Green differ in family) | No |
| Early Review A (D9), review pass A and C | any (A and C differ in family) | No. They read code, logs and records. |
| Phase verification, Phase 1 | Claude by default | Yes for the handoff Thai count and the real id check. Otherwise no. |
| Phase base, Phases 2 to 4 | any | No |
| Lesson tasks 1 to 14 | Claude | Yes |
| Content reviews and their fix rounds | Claude | Yes |
| Phase verification, Phases 2 to 4 | Claude | Yes: the moved-line control, the real record scan and the node id check |
| Project memory | any | No. It reads label logs and the two memory files. |
| Review pass fix round | Claude when a package, a slot list, a PDF or a look file changes, else any | Yes or no by the fix |
| Final acceptance, closeout | Claude | Yes |
| E<n> base, Red, Green, Review A, reconcile | any (Red and Green differ in family) | No |
| E<n> reprint and look checks | Claude (the look reviewer is not the Green role) | Yes |
| E<n> verification | Claude | Yes |
| Dated checks | Claude | No package text. It reads label logs and review results. The plan fixes the route. |

### 2.3 Files each role may write

| Role | May write | May not write |
|---|---|---|
| Any base, record or verification task | Its log and the record file under `measure/runs/math_p4_book1_20261213/`; the status lines of `plan.md` that its task names | Any file outside `measure/`; a record line of an earlier role |
| Audit scripts task | `~/.cache/math-g4-audit/**`; its log | `~/.cache/math-p3-audit/`; the handoff folder; any tracked file outside `measure/` |
| Snapshot and pre-flight | `~/Desktop/handoff/math-p4-b1/**`; its log | Any tracked file outside `measure/`; the release folder |
| Grade Red | `dashboard/__tests__/math-lesson-grade.test.ts`; the record; its log; `~/.cache/math-g4-trial/red-grade/` | Any other file of `dashboard/` |
| Grade Green | `dashboard/lib/workbook-schema.ts` (the one line); the record; its log | The Red file; any other file |
| Sign probe and recheck | `~/.cache/math-g4-probe/**`; its log | Any tracked file outside `measure/` |
| Sign Red | `dashboard/__tests__/math-print-signs.test.ts`; the record; its log; `~/.cache/math-g4-trial/red-sign/` | Any product file |
| Sign Green | The files that the sign Red log names, from `render.ts`, `styles.ts` and `bilingual.html`; the record; its log | The Red files; the schema; the wrapper; any Science or Primary file; any fixture |
| Lesson task | `~/Desktop/handoff/math-p4-b1/**`; its log | Any tracked file outside `measure/` |
| Content review | The look files and its result and log under `measure/runs/math_p4_book1_20261213/` | A package file |
| Content fix round | The packages, the slot lists and the PDFs of the changed lessons; its log | A look file; a tracked file outside `measure/` |
| E<n> Red | `dashboard/__tests__/math-exception-fix-e<n>.test.ts`; the record; its log | Any product file |
| E<n> Green | The files that the E<n> Red log names; the record; its log | The Red file; the five files of `SCHEMA_DIFF_GUARD`; the schema; a shared print file |
| Memory task | `measure/tech-debt.md` and `measure/lessons-learned.md` | Any other file |

## 3. Phase 1: audit scripts, snapshot, pre-flight, grade pin, sign probe, sign round (risk: medium to high)

### 3.1 Probe facts (source reads at the role base; no counts)

| Fact | Value | Source |
|---|---|---|
| Grade pin | The Math lesson schema holds `grade: z.literal(3)`. The Science lesson schema holds `grade: z.number().int().min(1).max(6)`. The Science block runs before the Math block in the file. | `dashboard/lib/workbook-schema.ts` (`export const SCIENCE_STEP_IDS`, `export type ScienceLesson`, `export const MATH_STEP_IDS`, line of `grade: z.literal(3)`, `export type MathLesson`) |
| Package meta | `meta.grade` takes 1 to 6. `MathPackageSchema` holds the lesson schema. | `dashboard/lib/math/package.ts` |
| Renderer | `renderMathLesson(lesson)` builds its own Handlebars environment. `renderMathDocument(pkg)` passes `seriesLevel: Grade <grade>` as the third argument of `wrapSingleLessonDocument`. The single-lesson wrapper prints no level. | `dashboard/lib/math/render.ts`; `dashboard/lib/workbook-document-wrapper.ts` |
| Bilingual partial | One line: `{{th}}` and `{{en}}`, escaped, in two spans. Every visible field V1 to V21 of `spec.md` section (b) prints through it. A check of each partial found no field printed in another way. | `dashboard/templates/partials/math/*.html` |
| Answer fields | The view of a step holds the answer fields, because `stepView` spreads the step. No partial prints them. The comment of `stepView` says the view omits them, and the code does not (debt D-6). The proof is the partials, the test `MR6` and row S10. The check partial prints no option id. | `dashboard/lib/math/render.ts`; `check.html` |
| Existing guard test | The test `MR6` of `math-render.test.ts` checks for `data-answer-key`, `data-correct` and `aria-checked`. It does not use expression text. | `dashboard/__tests__/math-render.test.ts` |
| Existing helpers | `buildMathLesson`, `buildMathPackage`, `makeSyntheticSnapshot` (fixture module). `buildRenderLesson`, `buildRenderPackage`, `buildHostileLesson`, `answerSentinels` (render fixture module). `FULL` (Primary), `buildScienceLesson` (Science). | `dashboard/__tests__/fixtures/` |
| Existing rows on the grade | No row of the Math tests pins the grade. One row asserts the fixture meta grade 3 and stays true. | `dashboard/__tests__/math-package-checks.test.ts` |
| Print fonts | The print fonts are Latin subsets of Fredoka, Quicksand, Open Sans and Merriweather. The probe decides whether the three sign code points print. | `dashboard/lib/document-wrapper/print-fonts.ts` |
| Product commits since the track base | None. The schema, the Math files and the Science files hold no commit since `track_base_sha`. | Strategy log |
| Science record | `measure/runs/science_p4_book1_20261213/exception-record.md` does not exist at the role base. Its line form is `exception_commit: <sha> role: <red or green> files: <list>`. | Science `plan.md`, gate row `EXCEPTION_RECORD` |

### 3.2 Decisions (defaults; the orchestrator can reverse each one before the Red role starts)

Elsewhere in this file the decisions appear as D<n>, for example D9 for P1-D9.

**P1-D1 Files per round.** Grade Red: the new grade test file only. Grade Green: `dashboard/lib/workbook-schema.ts` only, one deleted line and one added line, both naming `grade`. Sign Red: the new sign test file only. Sign Green: only files that the sign Red log names, from `dashboard/lib/math/render.ts`, `dashboard/lib/math/styles.ts` and `dashboard/templates/partials/math/bilingual.html`. No fixture file changes in any round.

**P1-D2 Row split.** The grade Red file splits accept and refuse into separate `it` rows, so the Red base state of each row is clear (DEF-2). It pins the range 1 to 6 at both ends (DEF-3).

**P1-D3 One spy, no stub.** The only mock is a call-through spy on `wrapSingleLessonDocument` (`vi.mock` with `importOriginal`). The spy never replaces the result. Mutant MG14 proves it.

**P1-D4 Suite gate.** `PROJECT_TESTS` passes when the set of failing test files equals the base set of the Phase 1 base log. An empty base set means exit 0. The board note of the primary injector card records failures in files of other tracks. So this strategy does not assume a clean suite (DEF-8). A failing file that is not in the base set fails the gate. A base file that now passes is recorded as `base_failures_fixed` and does not block.

**P1-D5 PDF-only sign defect.** The first probe sets `sign_probe_needs_fix: yes` when any of these reads `defect`: a class label of check 1, `pdf_fraction_print`, `pdf_sign_print`, `pdf_sign_roundtrip`, `grade3_unchanged`, `grade5_unchanged` or `escape_ok` (DEF-4). A defect that only the PDF shows needs a testable cause in the markup or the CSS string (a missing font-family, a missing vertical rule). The Red role names that cause in its log. A PDF-only defect with no testable cause stops the task. The orchestrator asks the PM.

**P1-D6 Probe expectation at the base.** This is a reading of `bilingual.html`, not a gate. The base prints `en` as typed. So the fraction and mixed number classes read `defect`. The four sign classes, the prose class and the decimal class read `ok` in the HTML part. The PDF part decides the signs (font glyphs). The probe decides. A different outcome is recorded without comment.

**P1-D7 The conversion contract of the sign Red file.** The rows use literal lists. The Red role may add strings and may not remove them.
- Converts to a fraction element: `1/2`, `12/5`, `a 1/2 b`, `(1/2)`, `1/2.`, `1/2,`, `1/2?`, `1/2 + 1/4` (two elements).
- Converts to a mixed element that holds one fraction element: `2 1/3`, `(2 1/3)`, `Add 2 1/3 and 1/3.` (one mixed, two fraction elements in all).
- Prints as typed, with no added element and no changed code point: `1/2/3`, `0.5/2`, `1/2.5`, `1 / 2`, `1 /2`, `1/ 2`, `a/b`, `km/h`, `and/or`, `1/`, `/2`, `10-20`, `well-known`, `0.75`, `12.5`, `3.14`, `1,000`, `125,000` (DEF-18).
- Signs print as their own code point, with no element around them and no neighbour changed: U+00F7, U+00D7, U+2212 and U+002B, each between two numbers with one space on each side.
- The helper converts a fraction and a mixed number only when the lesson grade is 4. Grades 1, 2, 3, 5 and 6 print every form as typed.

**P1-D8 The CSS contract of the sign round.** The Red file reads `getMathStyles()` and computes sizes with the cascade method of `math-look-title.test.ts`. The numerator and the denominator do not print under 14 pt, because look rule 11 blocks body text under 14 pt (DEF-10). The rows are SC1 to SC5.

**P1-D9 Early Review A (recommendation).** When the sign round runs, run one Review A on the sign Green diff before lesson 1. Pick `ra-quota pick review-a`. Reason: the plan puts the first Review A of that diff after lesson 14. A late finding of product cause forces Phase E and a full reprint of 14 lessons (F19). If the orchestrator declines, rows S13 and the PDF recheck are the only early proof, and risk R-5 stays open.

**P1-D10 Guard script (recommendation).** One script, `~/.cache/math-g4-audit/guards.py`, implements the guard rows of section 4 that read git history, the SA8 guard and the suite comparator of P1-D4. It runs in two modes: `--selftest` (scratch repositories, section 4.2) and `--repo <path>`. The audit scripts task writes it. Reason: many roles run the same guards in Phase 1, and hand-typed commands drift (A5). If the orchestrator declines, each role runs the commands of the gate rows and the scenarios of section 4.2 by hand.

**P1-D11 Scratch sub-folders.** Red proofs: `~/.cache/math-g4-trial/red-grade/` and `.../red-sign/`. Probe: `~/.cache/math-g4-probe/`. Audit: `~/.cache/math-g4-audit/`. Guard scenarios: `~/.cache/math-g4-trial/guard-controls/`. A role never writes in a folder of another role.

**P1-D12 Verification route.** Claude by default (section 2.1).

### 3.3 The audit scripts, the snapshot and the pre-flight

**Audit scripts contract (P1-D13).** Each script prints `key: value` lines in ASCII, then file names and line numbers for each hit. It never prints text. Exit 0 when every pass label holds. Exit 1 when a label shows a hit. Exit 2 on a usage error, an empty folder or an unreadable file. A sentinel word (`zebracontrol`) stands in every control package. Every output holds 0 copies of it.

**Proof protocol of the audit task (stub first).**
1. Write the control files first, in `~/.cache/math-g4-audit/controls/`. They are ASCII, synthetic, and use `math.test.<name>` ids.
2. Run every control against a stub that prints every label as 0 and exits 0. Record that each bad control fails its expected value. A control that the stub passes is not a control.
3. Write or change the scripts. Run every control again. Record the expected value and the exit code of each.
4. Record the sha256 of each source before the copy, of each copy, and of each control file.
5. Record `p3_audit_tree_unchanged: yes` (the tree hash of `~/.cache/math-p3-audit/` is equal before and after the first control run) and `grep -c 'math-p3-audit'` on each copy prints 0.
6. Record the sentinel count of every output: 0.

**Controls.** Each control names the label that must trip and the labels that must stay 0.

| Id | Script | Input | Expected |
|---|---|---|---|
| CL1 | language | One clean package | All labels 0, exit 0 |
| CL2 | language | One sentence of 13 words | `sentences_over_limit` 1 only, exit 1 |
| CL3 | language | One sentence of exactly 12 words | All 0, exit 0 (boundary) |
| CL4 | language | One item instruction of 11 words in an item prompt or text field | `imperatives_over_limit` 1 only, exit 1 |
| CL5 | language | One item instruction of exactly 10 words | All 0, exit 0 (boundary) |
| CL6 | language | One choice of 7 words | `choices_over_limit` 1 only, exit 1 |
| CL7 | language | An 11-word item instruction that holds a decimal, built so that a split at the point gives parts of 10 words or fewer (for example: Add 0.75 and 0.25 and then write the total in words) | `imperatives_over_limit` 1 only, exit 1 |
| CL8 | language | A 13-word sentence that holds a decimal, built the same way (for example: We can add 0.75 and 0.25 to make one whole in this lesson) | `sentences_over_limit` 1 only, exit 1 |
| CL9 | language | A 12-word sentence plus stand-alone sign tokens (U+00F7, U+00D7) | All 0, exit 0 (a sign is not a word) |
| CD1 | duplicate | Two clean packages | All 0, exit 0 |
| CD2 | duplicate | One non-frame sentence of 4 or more words repeated at two different paths | `duplicate_sentence_runs_4plus` above 0, exit 1 |
| CD3 | duplicate | One lesson title repeated at the same path in two packages | `duplicate_titles` 1, `fixed_frames_listed` 0, exit 1 |
| CD4 | duplicate | One picture caption repeated at the same path | `duplicate_titles` 1, exit 1 |
| CD5 | duplicate | One `claim_frame` text repeated at the same path | `fixed_frames_listed` 1, all other 0, exit 0 |
| CD6 | duplicate | One worked example of 4 or more words repeated at the same path | `duplicate_whole_values` 1, `fixed_frames_listed` 0, exit 1 |
| CD7 | duplicate | One `practice` item prompt repeated at the same path | `duplicate_whole_values` 1, exit 1 |
| CD8 | duplicate | A repeated 5-word sentence that holds a decimal, built so that every part after a split at the point has fewer than 4 words (for example: Add 0.75 and 0.25 now) | `duplicate_sentence_runs_4plus` above 0, exit 1 |
| CD9 | duplicate | The same set run against a stub that splits at every point | CD8 reads 0: the stub fails the control |
| CH1 | shape | One good package | `packages_found` above 0, all labels 0, `file_lesson_numbers_equal: yes`, exit 0 |
| CH2 | shape | A hint of 1 word | `hint_words_out_of_range` 1, exit 1 |
| CH3 | shape | A hint of 9 words | `hint_words_out_of_range` 1, exit 1 |
| CH4 | shape | A hint of exactly 2 words and one of exactly 8 words | All 0, exit 0 (boundaries) |
| CH5 | shape | Two pictures | `pictures_not_three` 1, exit 1 |
| CH6 | shape | Four pictures | `pictures_not_three` 1, exit 1 |
| CH7 | shape | A repeated picture slot id | `picture_slot_ids_not_unique` 1, exit 1 |
| CH8 | shape | A picture with a `file` key | `picture_file_keys` 1, exit 1 |
| CH9 | shape | `meta.lesson_number` differs from `lesson.lesson_number` | `file_lesson_numbers_equal: no`, exit 1 |
| CH10 | shape | File `m05.json` that holds lesson number 6 | `file_lesson_numbers_equal: no`, exit 1 |
| CH11 | shape | An empty folder | `packages_empty: yes`, exit 2 |
| CH12 | shape | A file with invalid JSON | exit 2, no text printed |
| CE1 | shape (SA1) | A good package with the right forms: U+00F7, U+00D7 and U+2212 with spaces, `1/2`, `2 1/3`, `0.75`, `km/h`, `and/or`, `well-known`, `10-20`, `1,000` | All `expr_*` labels 0, exit 0 (no false positive, A7) |
| CE2 | shape (SA1) | `12 / 4` (ASCII slash with spaces between digits) | `expr_ascii_division` 1, exit 1 |
| CE3 | shape (SA1) | `3 x 4` and `3 X 4` | `expr_letter_times` 2, exit 1 |
| CE4 | shape (SA1) | `9 - 5` (hyphen-minus with spaces between digits) | `expr_hyphen_minus` 1, exit 1 |
| CE5 | shape (SA1) | `0,75` (a comma followed by 1 or 2 digits) | `expr_comma_decimal` 1, exit 1 |
| CE6 | shape (SA1) | A fraction in a key word, a title, a hint or a `forge_brief` | `expr_in_forbidden_field` equals the number of fields, exit 1 |
| CS1 | scan | A good scratch package folder and a clean scratch log | `log_copy_files_scanned` above 0, both hit labels 0, exit 0 |
| CS2 | scan | A scratch log with a 6-word run of a control sentence, run with `--extra-root` | `log_copy_hits` 1, exit 1 |
| CS3 | scan | The same log with a 5-word run | `log_copy_hits` 0, exit 0 (boundary) |
| CS4 | scan | The CS2 log, no `--extra-root` | `log_copy_hits` 0: the controls folder is outside the roots |
| CS5 | scan | A scratch log with a two-word synthetic lesson title | `log_copy_whole_hits` above 0, exit 1 |
| CS6 | scan | A scratch log with a one-word synthetic title, and one with a one-word synthetic caption | `log_copy_whole_hits` above 0 each, exit 1 |
| CS7 | scan | A scratch log with a two-word synthetic short field | `log_copy_whole_hits` above 0, exit 1 |
| CS8 | scan | A scratch log with a one-word synthetic choice in quotes | `log_copy_whole_hits` and `log_copy_oneword_field_hits` above 0, exit 1 |
| CS9 | scan | The same word inside a running sentence | `log_copy_oneword_field_hits` 0, exit 0 |
| CS10 | scan | A scratch log that holds a step id only | Both hit labels 0, exit 0 |
| CS11 | scan | An empty package folder | `packages_empty: yes`, exit 2. The record line reads `log_copy_scan: not_applicable (no package)`, never `pass` |
| CX1 | all | No argument; a missing folder | exit 2 |
| CX2 | all | Any output of the run | 0 copies of `zebracontrol` |

CE1 to CE6 are strategy addition SA1 (DEF-5). CD8 and CD9 close the review finding on decimals. CS5 to CS8 close the review finding on one-word fields.

**Snapshot and pre-flight (Claude).** Labels are parsed as labeled integers or exact words.

| Gate | Pass | Control | Falsifies |
|---|---|---|---|
| `SNAPSHOT_P4` | `RELEASE_VERIFY` exit 0. The two sha256 values (P4 and P3 snapshot) are equal. `snapshot_equals_p3: yes`, `snapshot_in_repository: no`. | A scratch copy of the snapshot with one byte changed: `RELEASE_VERIFY` exits non-zero and the two hashes differ. | A snapshot of another release; a snapshot written into the repository (`git ls-files` finds it). |
| `ORDER_PREFLIGHT` | The order file is ASCII. `sort -u` count equals the line count. The line count equals `p4_indicators`. `p3_key_reproduces_p3_file: yes`. `topics_unique: yes`. `shortfall` is a labeled integer. | A control copy of the topic list with two equal topics reads `topics_unique: no`. One id repeated in a control copy of the order file makes the `sort -u` count differ. The same key on the P3 grade reproduces the P3 order file line for line. | A text sort (lesson 10 before lesson 2); the file order of the release. |
| `fraction_lessons`, `decimal_lessons`, `operation_lessons` | Lists of lesson numbers only. | A control copy with a lesson number outside 1 to 14 fails the label parse. | A list that holds row text. |

### 3.4 The grade pin: Red rows

One new file: `dashboard/__tests__/math-lesson-grade.test.ts`. The file uses the synthetic fixtures only. It holds no real node id and no lesson text. The rows G7 to G9 import `renderMathDocument` and the wrapper module.

| Row | Assert | State at the Red base |
|---|---|---|
| G1 | `MathLessonSchema` parses a grade 4 lesson (`buildMathLesson` clone). | FAIL (literal 3) |
| G2 | `it.each` over the literal list 1, 2, 3, 4, 5, 6: each grade parses. | FAIL for 1, 2, 4, 5, 6. PASS for 3. |
| G3 | `it.each` over the literal list 0, 7, -1, 8, 3.5, 4.5, "3", "4", null, and a lesson with no `grade` key: each fails with an issue at the path `grade`. | PASS (guard row) |
| G4 | A package with `meta.grade` 4 and `lesson.grade` 4 passes `checkMathPackage` with the synthetic snapshot: `fails` is the integer 0 and the row `schema` reads `pass`. | FAIL (the `schema` row fails) |
| G5 | `meta.grade` 4 and `lesson.grade` 3: the row `meta-agree` reads `fail` and the row `schema` reads `pass`. | PASS |
| G6 | `meta.grade` 3 and `lesson.grade` 4: the row `meta-agree` reads `fail` and the row `schema` reads `pass`. | FAIL (the `schema` row fails) |
| G7 | The spy on `wrapSingleLessonDocument`: for a parsed grade 4 package, `renderMathDocument` calls it with a third argument whose `seriesLevel` equals `Grade 4`. | FAIL (the parse throws) |
| G8 | The same spy for a grade 3 package: `seriesLevel` equals `Grade 3`. | PASS |
| G9 | The `<title>` of the document equals `Math Advantage Workbook - Lesson N: <title>`. One row for grade 4, one for grade 3, with N and the title from the package. | FAIL for grade 4. PASS for grade 3. |
| G10 | Cross-shape guards: the Primary fixture and the Science fixture do not parse as a Math lesson. A grade 4 Math lesson parses with neither the Primary nor the Science schema. | PASS |

No row asserts or denies visible `Grade 4` text. The plan holds visible grade out of scope (`spec.md`, open question 14). A row on it would break the PM decision of a later card. The title row G9 and the argument rows G7 and G8 are the proof (R2 finding on a visible grade).

**Mutants of the grade rows.** Each is one change to the scratch reference of section 3.6. The named row fails first under `--bail=1`.

| Id | Mutant | Row |
|---|---|---|
| MG1 | `.min(1)` becomes `.min(3)` | G2 (grades 1 and 2) |
| MG2 | `.max(6)` becomes `.max(5)` | G2 (grade 6) |
| MG3 | `.max(6)` becomes `.max(7)` | G3 (grade 7) |
| MG4 | `.min(1)` becomes `.min(0)` | G3 (grade 0) |
| MG5 | `.int()` removed | G3 (3.5) |
| MG6 | `z.coerce.number()` in place of `z.number()` | G3 ("3") |
| MG7 | `.nullable()` added | G3 (null) |
| MG8 | `.optional()` added | G3 (missing key) |
| MG9 | `z.union([z.literal(3), z.literal(4)])` | G2 (grades 1, 2, 5, 6) |
| MG10 | `z.literal(4)` | G2 (grade 3) |
| MG11 | The checker row `meta-agree` ignores `grade` (scratch edit of `checks.ts`) | G5 and G6 |
| MG12 | The renderer passes the constant `Grade 3` | G7 |
| MG13 | The title holds the grade (`Lesson N, Grade 4: ...`) | G9 |
| MG14 | The spy returns an empty string and not the original result | G9 (the title row fails) |
| MG15 | `MathLessonSchema` accepts the Science `lesson_shape` | G10 |
| MG16 | The Green edit changes the Science grade line and leaves the Math literal | G1 stays red; `SCHEMA_DIFF_GUARD` (3) also fails |

A survivor means the Red role sharpens its row in the same round. A survivor that no test can kill goes to the Red log with the reason.

**Proof protocol of the grade Red round.** The inner loop is `cd dashboard && npx vitest run --changed <role_base_sha> --maxWorkers=1`. The targeted command below is the gate.
1. The Red commit holds the one test file. `git diff --name-only <role_base_sha> HEAD -- dashboard` lists exactly that file.
2. At the Red base, `RED_TEST_COMMAND` (`cd dashboard && CI=true npx vitest run __tests__/math-lesson-grade.test.ts --maxWorkers=1`) exits 1. The log lists each failing row and its failure class. The class is an assertion mismatch on `success`, not an import error. "No test files found" is not a valid result. The rows marked PASS in the table pass.
3. Reference proof: a scratch copy of `dashboard/` under `~/.cache/math-g4-trial/red-grade/` holds the one-line Green change. It links the real `node_modules`. `RED_TEST_COMMAND` in the copy exits 0 with 0 skipped. The reference is never committed.
4. Mutant proof: apply MG1 to MG15 to the copy in turn, with `--bail=1`. Each run exits non-zero and the first failure is the named row. The log prints one line per mutant: id, exit code, first failing row.
5. `PROJECT_TSC` at the Red commit exits 0.
6. Before the Red commit, the staged guards pass: `THAI_GREP` and both clauses of `RELEASE_LEAK_CHECK`, in the `--cached` form.
7. At the Green head, `git diff --stat <red_sha> HEAD -- dashboard/__tests__/math-lesson-grade.test.ts` prints nothing.
8. The Red and Green roles use different model families.

### 3.5 The grade pin: Green round

| Item | Value |
|---|---|
| Edit | In `MathLessonSchema`, replace `grade: z.literal(3)` with `grade: z.number().int().min(1).max(6)`. The diff holds that one deleted line and one added line. |
| Green command | The `RED_TEST_COMMAND` again. Exit 0, 0 skipped. |
| Gate | `PROJECT_TSC` exits 0. The scoped lint of `__tests__/math-lesson-grade.test.ts lib/workbook-schema.ts` exits 0 with `--max-warnings 0`. A fresh `PROJECT_TESTS` run matches P1-D4. The byte rule holds. |
| Order | Green commit, then the record line and its commit (touches `measure/` only), then `SCHEMA_DIFF_GUARD`, `LOOK_CONTRACT_GUARD`, `EXCEPTION_GUARD` with their controls, then the log commit. |
| The guard labels | `schema_math_block_changed_commits: 1`, `schema_math_hunk_deleted: 1`, `schema_math_hunk_added: 1`, `schema_rest_changed: 0`, `schema_science_changed_not_in_science_record: 0`, `five_files_commits: 0`, `commits_touching_product_not_in_record: 0`, `recorded_commits_with_extra_paths: 0`. |
| Inner loop | `npx vitest run --changed <red_sha>` runs the tests that import the schema. It finds the Math, Science and Primary schema tests. Their result is recorded. |

### 3.6 The sign probe

**Who and where.** A Claude role writes `~/.cache/math-g4-probe/sign_probe.ts` and its controls. The input is synthetic. No real package is read. The signs are written as the JSON escapes for U+00F7, U+00D7 and U+2212, so every package file stays ASCII. The script parses HTML with `jsdom` from the `dashboard/node_modules` folder. It prints labels and counts, never text.

**Probe controls (run first; each uses a hand-made page).**

| Id | Hand-made input | Expected |
|---|---|---|
| PC1 | Right markup for every class in every visible field kind | Every class `ok`. `visible_fields_defect` is empty. |
| PC2 | A plain slash in the place of a fraction | `fraction_print` `defect` |
| PC3 | `km/h` that carries fraction markup | `prose_unchanged` `defect` |
| PC4 | The ASCII slash in the place of the division sign | `division_sign_print` `defect` |
| PC5 | V4 (the worked example) holds the plain slash. The other kinds hold the right markup. | `fraction_print` `defect` and `visible_fields_defect` lists V4 only |
| PC6 | An answer sentinel stands in the visible text | `answer_sentinels_in_html` 1 and `answer_exclusion` `defect` |
| PC7 | A grade 3 page with fraction markup | `grade3_unchanged` `defect` |
| PC8 | A field with two fractions where only the first is converted | `fraction_print` `defect` (first-only fault) |
| PC9 | A probe run with an empty list of field kinds | exit 2. `visible_fields_probed` 0. The probe never reads `ok` on nothing (A4). |
| PC10 | PDF text where U+2212 reads as the hyphen-minus (SA3) | `pdf_sign_roundtrip` `defect` |
| PC11 | A page where the input `<img ...>` text became an element | `escape_ok` `defect` |
| PC12 | The probe output | 0 copies of the input string and of every sentinel |

**Check 1 (visible expression check).** The probe puts one input string into one visible field kind at a time, V1 to V21, in a grade 4 package. One package per field kind isolates each kind. The string holds one fraction, one mixed number (which holds a second fraction), the four signs, a decimal and the four prose controls. The expected counts are literal in the probe: two fraction elements and one mixed element. The HTML part reads each field. Its labels are `fraction_print`, `mixed_number_print`, `division_sign_print`, `times_sign_print`, `minus_sign_print`, `plus_sign_print`, `prose_unchanged`, `decimal_unchanged`, `visible_fields_probed`, `visible_fields_defect` and `escape_ok`.

The label `visible_fields_probed` equals the number of V ids that a scratch regex finds in `spec.md` section (b). The probe never types that number. The PDF part renders the same package with `make-math-lesson-pdf.ts` to `~/.cache/math-g4-probe/probe.pdf`. It writes page images with `pdftoppm -r 110`. One vision pass reads every page that holds an expression. Its labels are `pdf_fraction_print`, `pdf_sign_print` and `pdf_visible_fields_ok`. Strategy addition SA3 adds `pdf_sign_roundtrip`. The PDF text holds each of U+00F7, U+00D7 and U+2212 as often as the HTML does. It holds no U+FFFD.

**Check 2 (answer exclusion).** A second package puts a unique ASCII sentinel into every answer field kind. For the `check` item, the sentinel is the `answer_option_id` and the id of its option (an id, not an expression; DEF-6). The other answer fields also hold the input string. The labels are `answer_fields_probed`, `answer_sentinels_in_html: 0`, `answer_sentinels_in_pdf_text: 0`, `answer_exclusion`. The marker scan covers `data-correct`, `aria-checked`, `checked` and an `answer-key` element.

**Check 3 (grade 3).** The same input in a grade 3 package, and in a grade 5 package. `grade3_unchanged` reads `ok` when no `data-frac` and no `data-mixed` element appears and every bilingual `en` span holds the escaped typed text and no child element. The label `grade5_unchanged` reads the same for grade 5.

**Outcome table.**

| Outcome | Action |
|---|---|
| Every class `ok`, the PDF labels `ok`, `answer_exclusion` `ok`, `grade3_unchanged` `ok` | `sign_probe_needs_fix: no`. The sign Red, Green and PDF recheck tasks log `not run` with the probe labels as evidence. |
| Any class of check 1, `pdf_fraction_print`, `pdf_sign_print`, `pdf_sign_roundtrip` or `grade3_unchanged` reads `defect` | `sign_probe_needs_fix: yes`. The sign round runs in Phase 1, before lesson 1. It is not Phase E. |
| A defect that only the PDF shows (P1-D5) | The Red role names a testable markup or CSS cause. With none, the task stops and the orchestrator asks the PM. |
| `answer_exclusion` reads `defect` | Not a sign class. The base renderer prints an answer. The task stops. The orchestrator asks the PM. Phase 1 stays open. |
| The PDF recheck after the sign Green reads `defect` | Phase 1 stays open. The orchestrator asks the PM. The plan holds no second sign round. |
| A sign or fraction print defect with `cause: product` in a real lesson look check, after Phase 1 closed | Opens E1. A new product defect after E1 closed, or a carried finding of E1, opens E2. A third need stops the card. |
| The same defect with `cause: content` (the writer typed an ASCII slash, a letter x, a hyphen or a decimal comma) | The content fix round. Never Phase E. |

### 3.7 The sign round: Red rows (conditional)

Runs only when `sign_probe_needs_fix: yes`. One new file: `dashboard/__tests__/math-print-signs.test.ts`. The markup contract is the one of `SIGN_TEST_COMMAND` in `plan.md`. Rows marked P pass on the old print and must keep passing. Rows marked F fail on the old print. A row for a class that the probe read `ok` is a P row.

`SIGN_TEST_COMMAND`: `cd dashboard && CI=true npx vitest run __tests__/math-print-signs.test.ts __tests__/math-render.test.ts __tests__/math-look-title.test.ts --maxWorkers=1`.

| Row | Assert | Base |
|---|---|---|
| S1 | `it.each` over V1 to V21: a grade 4 lesson that holds the converting strings of P1-D7 in that one field kind prints one `[data-frac]` for each fraction. Its first child is `[data-frac-num]` and its second child is `[data-frac-den]`. The text of the numerator and of the denominator equals the digits. The field text does not hold the typed `1/2`. | F |
| S2 | `it.each` over V1 to V21: `2 1/3` prints one `[data-mixed]`. It holds the whole number as text, then one `[data-frac]`. No second `[data-frac]` stands outside it for that number. | F |
| S3 | `it.each` over V1 to V21: the four signs of P1-D7 print as the typed code points. The text holds U+00F7, U+00D7, U+2212 and U+002B. It holds no ASCII slash, no letter x and no hyphen-minus in their place. No element wraps a sign. | P or F by the probe |
| S4 | The prose and decimal strings of P1-D7 print as typed in every field kind: no added element, `innerHTML` of the bilingual `en` span equals the escaped typed string. | P |
| S5 | The hostile edge strings of P1-D7 (`1/2/3`, `0.5/2`, `1/2.5`, `1 / 2`, `1 /2`, `1/ 2`, `a/b`) print as typed. | P |
| S6 | A fraction followed by `.`, `,`, `?` or `)` converts. A decimal point followed by a digit does not. | F |
| S7 | Two fractions in one field give two elements. A mixed number plus a plain fraction gives one mixed element and two fraction elements in all. | F |
| S8 | Grades 1, 2, 3, 5 and 6 (`it.each`): every bilingual `en` span of the lesson holds the escaped typed text and no child element. No `data-frac`, no `data-mixed`. The Red role also pins the sha256 of the grade 3 body taken at the Red base, with the `style[data-math]` element removed (the sign Green adds CSS). The same value must hold at the Green head. | P |
| S9 | The `th` text of every field prints as typed, also when it holds `1/2`. | P |
| S10 | Answer fields: a lesson whose answer fields hold the sentinel and the input forms prints none of them (`answerSentinels` of the render fixture). | P |
| S11 | The global Handlebars helper list is equal before and after a render. The helper lives in the environment of `renderMathLesson`. | P |
| S12 | The string `Add 1/2 and 2 1/3.` in V1 prints the same markup in two renders (determinism). | P |
| S13 | Hostile escape: `en` holds `<img src=x onerror=alert(1)> 1/2 & "q"`. The document holds no `img` element from the input. The text holds the typed `<img` characters. The fraction still converts. | F or P |
| S14 | A negative row for each F class: the old print fails the row. The Red log shows the row failing at the Red base. | F |
| SC1 | `getMathStyles()` holds a rule for `[data-frac]`, `[data-frac-num]`, `[data-frac-den]` and `[data-mixed]`. | F |
| SC2 | A rule line separates the numerator and the denominator: `border-top` or `border-bottom` of a width above 0 on one of the two, with a visible color. | F |
| SC3 | The two parts stack: `[data-frac]` is `inline-flex` with `flex-direction: column`, or `inline-block` with block children. The Red log names the technique. | F |
| SC4 | The computed size of the numerator and of the denominator is not under 14 pt (look rule 11). | F |
| SC5 | `[data-mixed]` holds `white-space: nowrap` and a vertical alignment shared with the fraction, so the whole number and the fraction stay on one baseline and one line. | F |

**Mutants of the sign rows.** Each is one change to the scratch reference of the sign Green round.

| Id | Mutant | Row |
|---|---|---|
| MS1 | The helper converts for every grade | S8 |
| MS2 | The helper converts when `grade >= 4` | S8 (grade 5 and 6) |
| MS3 | The helper converts when `grade >= 3` | S8 (grade 3) |
| MS4 | For each field kind Vk: the partial of that kind prints `{{en}}` and not the helper | S1 and S2 (the failing case names Vk) |
| MS5 | Numerator and denominator in the wrong order | S1 |
| MS6 | One element holds both parts as text | S1 |
| MS7 | The fraction before a period does not convert | S6 |
| MS8 | The decimal `0.5/2` converts | S5 |
| MS9 | `1/2/3` converts | S5 |
| MS10 | `km/h` converts (a word-slash-word match) | S4 |
| MS11 | `and/or` converts | S4 |
| MS12 | Only the first fraction of a field converts | S7 |
| MS13 | The fraction rule runs first, so a mixed number gives a second `[data-frac]` outside | S2 |
| MS14 | The mixed element drops the whole number | S2 |
| MS15 | The helper normalises U+00F7 to the ASCII slash | S3 |
| MS16 | The helper normalises U+2212 to the hyphen-minus, or U+00D7 to the letter x | S3 |
| MS17 | The helper also converts the `th` text | S9 |
| MS18 | The helper registers on the global Handlebars | S11 |
| MS19 | The helper returns the input unescaped | S13 |
| MS20 | A partial prints an answer field (the view already holds it) | S10 |
| MS21 | The CSS has no rule line | SC2 |
| MS22 | The CSS sets the numerals to 0.7em | SC4 |
| MS23 | The CSS lays the two parts side by side | SC3 |
| MS24 | The CSS drops `nowrap` on the mixed number | SC5 |
| MS25 | The helper adds a space or a line break inside the sign text | S3 |

**Proof protocol of the sign Red round.** The same eight steps as section 3.4, with these changes. The scratch copy is `~/.cache/math-g4-trial/red-sign/`. The Red log lists each F row failing at the Red base and each P row passing. The reference proof holds the full sign Green change in the copy. The Red log names each product file that the fix may change, each from the three files of `SIGN_TEST_COMMAND` in `plan.md`. A file outside them stops the task. The Red role may not edit `math-render.test.ts` or `math-look-title.test.ts`.

**Sign Green gate.** `SIGN_TEST_COMMAND` exit 0 with 0 skipped. `PROJECT_TSC`. The scoped lint of the sign test file and the changed `.ts` files, `--max-warnings 0`. A fresh `PROJECT_TESTS` (P1-D4). The HTML parts of `SIGN_PROBE` run again: every class `ok`, `answer_exclusion` `ok`, `grade3_unchanged` `ok`, `grade5_unchanged` `ok`. The Green role edits no Red file. `git diff --stat <sign_red_sha> HEAD -- <sign test file>` prints nothing. The PDF recheck runs in the next task, on a Claude route.

### 3.8 The intentionally red aggregate suite

- Between the grade Red commit and the grade Green commit, the full suite is red on `math-lesson-grade.test.ts` only. Between the sign Red and Green commits it is red on `math-print-signs.test.ts` only. In an opening it is red on `math-exception-fix-e<n>.test.ts` only.
- A `PROJECT_TESTS` run inside a window adds `--exclude '__tests__/<new file>'` and names the file in its log.
- The full suite is not a Red gate. The Red gate is the targeted command.
- A failure outside the new file inside a window is a fault of the base. The Red log names it. It must be in the base set of P1-D4.
- The Green gate runs the full suite once, with no `--exclude` and no `--changed`.
- No log calls the red state a pass (A5).

### 3.9 Fixtures, mocks and the live-behavior proof

- **Fixtures.** `math-fixtures.ts` and `math-render-fixtures.ts` by import only. The Red file builds its own clones. No fixture file changes. The Phase 1 verification log records `git hash-object` of both fixture files at the phase base and at the head. The two values are equal for each file.
- **Mocks.** One call-through spy on `wrapSingleLessonDocument` (P1-D3). No other mock. The sign rows render the real templates.
- **Live behavior.** The grade rows run the real schema, the real checker and the real renderer. The sign rows run the real Handlebars environment and the real CSS string.
- **Not live in the suite.** The vertical placement of a fraction in a PDF. The sign probe PDF part and the look check prove it, on a Claude route.
- **Artifact tests.** `RELEASE_LEAK_CHECK`, `THAI_GREP` and the guards prove an absence in tracked files. They prove no behaviour. Logs name them as artifact checks.

### 3.10 Architecture guardrails and changed-contract risks

**Guardrails.**
- The grade Green commit changes one line of `dashboard/lib/workbook-schema.ts`. The Math block changes in that commit only. The Science block and the rest of the file never change in this card.
- `dashboard/lib/math/package.ts`, `checks.ts`, `release.ts`, `dashboard/scripts/check-math-package.ts` and `dashboard/scripts/math-release-snapshot.ts` never change, in any phase, Phase E included.
- The sign Green changes `render.ts`, `styles.ts` and `bilingual.html` only. The document wrapper, `dashboard/lib/document-wrapper/`, the Primary and Science files and the fixtures stay byte-equal.
- No fix of a shared print file happens in this card. The role stops and the orchestrator asks the PM.

**Changed-contract risks.**
- The shared bilingual partial also renders P3. The grade scope (S8, MS1 to MS3) and the golden body hash of grade 3 cover it.
- The helper changes the HTML contract of every Math field for grade 4. The field-kind rows (`it.each` over V1 to V21) cover it. The page count of a P4 lesson can change. `PRINT_COMPILE` records it.
- A fraction element can split across a line or a page. SC5 and the PRINT_COMPILE scan for an equation split cover it.
- The grade range 1 to 6 lets a later card write a grade 5 package. The helper then prints typed forms. A later card widens the scope with its own Red round.

### 3.11 Phase 1 gates

| Gate | Command | Pass |
|---|---|---|
| Grade Red (targeted) | `RED_TEST_COMMAND` | Exit 1 at the Red base with the failure classes of 3.4, plus protocol items 3 to 6. |
| Grade Green | `RED_TEST_COMMAND` again | Exit 0, 0 skipped. `PROJECT_TESTS` per P1-D4. `PROJECT_TSC` 0. `PROJECT_LINT`: the problem list equals the base list. Scoped lint exit 0. Byte rule. |
| Sign probe | `SIGN_PROBE` | Controls PC1 to PC12 first. Then the labels of 3.6 and `sign_probe_needs_fix`. |
| Sign Red | `SIGN_TEST_COMMAND` | Exit 1 at the Red base, F rows fail, P rows pass. Not run when the probe says `no`. |
| Sign Green | `SIGN_TEST_COMMAND` | Exit 0, 0 skipped. Probe HTML parts `ok`. Guards. |
| Sign recheck | `SIGN_PROBE` PDF part | Every class `ok`. `pdf_visible_fields_ok` equals `visible_fields_probed`. |
| Closeout (verification task) | The Green commands at the head, the guards of section 4 with their controls, the audit script controls, `ORDER_PREFLIGHT` and `SNAPSHOT_P4` labels, `THAI_GREP`, `RELEASE_LEAK_CHECK`. | Every command exits as section 4 names. The log holds labels only. `record_lines_added_in_reconcile: 0`. |

### 3.12 Anti-pattern coverage of Phase 1

| Id | Class | Defense | Where |
|---|---|---|---|
| A3 | Digit-only as a labeled count | G rows compare literal lists. Guard labels are parsed with anchored patterns and compared as integers. `visible_fields_probed` is compared to the regex count of V ids, not to a typed number. | G2, G3, PC9, section 4 |
| A4 | Vacuous pass on nothing done | PC9: a probe with no fields never reads `ok`. CH11 and CS11: an empty folder exits 2. Every guard prints `track_files` and reads `not applicable` at 0. The Red role proves every row can fail (mutants) and can pass (reference). | PC9, CH11, CS11, section 4 |
| A5 | False-claim text vs test reality | Each log line names its command and exit code. The red window is never called a pass. The sign PDF part is claimed only after a Claude role read the pages. | 3.8, 3.11 |
| A6 | Registry-note overstatement | A task becomes `[x]` only with its commit SHA and its command exits. The board status line states open items. | 3.11 |
| A7 | Over-broad filter swallowing real hits | S4, S5 and CE1 prove that the helper and the form audit do not convert prose. The Thai filter is a code point range. One-word scan matches are read in place and rewritten. No allow list exists. | S4, S5, CE1, CS8, CS9 |
| A9 | Pre-existing test references archived track paths | The new tests read no `measure/` path. Look rules come from `measure/archive/`. | 3.4, 5.3 |
| A2 | Consent-blind publish gate | No publish runs. The leak check and the open publication task are the substitute. | section 4 |
| A10 | Generated-facts drift | Not applicable: the project holds no `measure/generated/` folder. | n/a |
| A1, A8 | Retired | No action. | n/a |
| A11 | Reserved | The catalog holds no A11 entry. No defense is defined. | n/a |

## 4. The guards, with controls

Each guard has a control that must trip. A guard without a control is not a guard. The commands are the commands of the `plan.md` gate table. Measured values of this role sit in the strategy log.

### 4.1 Guard table

| Guard | Pass | Known-good control | Known-bad control |
|---|---|---|---|
| `THAI_GREP` | Exit 1, no output, over the plan path list, in the `-l` form. Any other exit fails, so a pathspec error (128) never passes. | Scratch tracked file with ASCII text: exit 1. | The same command with `-c` on `dashboard/templates/primary_template.html` prints a count of 1 or more. A scratch file with U+0E01 built at run time prints its name. |
| `THAI_GREP` handoff part (Claude) | Every count of `grep -rcP` over `package/`, `topics/`, `slots/` is 0. | A scratch folder of ASCII files: all 0. | A scratch file with one Thai code point: a count of 1. |
| `RELEASE_LEAK_CHECK` clause 1 | Exit 1 and no output outside `measure/`. `git ls-files -- content/math content-internal` prints nothing. | The main command. | Each of the three patterns with `-c` on `measure/archive/math_p3_b1_lesson1_20261205/spec.md` prints a count of 1 or more. |
| `RELEASE_LEAK_CHECK` clause 2 | `track_files` above 0. Patterns (a), (b) and (c) over the runs and tracks folders exit 1. `track_files: 0` reads `not applicable`. | A scratch git repository: a file with a file-name token (the JSON-file form) and a file with the grammar word and its trailing dot do not trip pattern (c). | The same scratch repository: a file with the one-segment form and a file with the two-segment form each trip pattern (c). A file with a three-segment form trips pattern (b). The control script builds each token at run time. Pattern (b) with `-c` on `dashboard/__tests__/fixtures/math-fixtures.ts` prints 1 or more. |
| `RELEASE_LEAK_CHECK` real ids (Claude) | `node_ids_loaded` above 0 and equal to the node count of the snapshot (two labeled integers). `real_id_hits: 0` over the track and runs folders. An empty id file reads `not applicable`, never `pass`: `git grep -F -f` on an empty file exits 1 and finds nothing (probed in scratch). | A scratch id list that holds a count equal to the scratch snapshot node count. | A scratch file in a scratch repository that holds one id of the scratch id list: the command prints it. An empty scratch id list: `node_ids_loaded: 0` and the result reads `not applicable`. |
| `SCHEMA_DIFF_GUARD` | Per commit C of `<phase_base_sha>..HEAD` on the schema file: the rest equal; the Science block equal unless C is in the Science record; the Math block equal unless C is the recorded grade Green commit, where it holds one deleted and one added line that name `grade`. `five_files_commits: 0`. `track_files` above 0. | The real Green change applied to a copy of the base schema: the block split finds `rest_equal`, `science_equal`, one deleted line and one added line. | K1 to K5 of 4.2. |
| `LOOK_CONTRACT_GUARD` | `look_contract_files_changed` equals `look_contract_files_expected`. Phase 1 is cumulative. | K7 (two rounds, the expected set holds both). | K6: the changed file is not in the expected set. |
| `EXCEPTION_GUARD` | The five checks of the gate row, with the expectation of each task. All counts 0 on an empty record. | K11 (a clean sequence). | K8, K9, K10, K12, K13 to K16. |
| `EXCEPTION_RECORD` | The line form of the gate row. Each SHA is a full 40-character hex string (DEF-11). | A record line with a full SHA. | A record line with a short SHA reports `record_sha_not_full: 1`. |
| `SCIENCE_FREEZE_GUARD` | Four checks of the gate row. The Science record is parsed by its own line form `exception_commit:`. The Math record is parsed by `recorded_commit:`. | K17 (a Science commit listed in the Science form). | K18 to K20. |
| `SHARED_PRINT_GUARD` (SA8) | `git log --format='%H %s' <track_base_sha>..HEAD -- <shared list>` lists no commit whose subject holds `track_id: math_p4_book1_20261213`. The shared list: `dashboard/lib/workbook-document-wrapper.ts`, `dashboard/lib/document-wrapper`, `dashboard/lib/template-renderer.ts`, `dashboard/templates` with the Math and Science partial folders excluded. The label is `math_track_commits_touching_shared: 0`. | K21 (a commit of another track on a shared file does not trip it). | K22 (a commit with this track id on the wrapper trips it). |
| `PACKAGE_PATHS` | `package_exists: yes`, `package_bytes` above 0, `package_tracked: 0`. | The probe on a scratch name outside the repository: 0. | The tracked-count probe on the track `metadata.json` prints 1 or more. |
| `PDF_PATHS` | `pdf_exists: yes`, `pdf_bytes` above 0, `pdf_tracked: 0`. | The probe on a name outside the repository: 0. | The pipe with `math_p4_book1_20261213` in place of the PDF name prints 1 or more. |
| `ORDER_PREFLIGHT` | Section 3.3. | A topic list of distinct topics reads `topics_unique: yes`. | Two equal topics read `topics_unique: no`. |
| `INDICATOR_ORDER` | Exit 0, the line `lesson: N indicator_order: ok` for the lesson of the task (anchored), `indicator_order_result: pass`. | A scratch copy of the real package folder with the real order file. | The same copy with one line moved: `mismatch`, exit non-zero. A folder without the package of lesson N: that lesson task fails. |
| `LOG_COPY_SCAN` | Both hit labels 0 and `log_copy_files_scanned` above 0. | CS1. | CS2, CS5 to CS8. |
| `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT`, `SHAPE_AUDIT` | The pass labels of the gate rows. | CL1, CD1, CH1, CE1. | The bad controls of 3.3. |
| `PACKAGE_CHECK` | Exit 0, `fails: 0`, `result: pass`, `steps` equals the step count of the shape, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0. | The real package at exit 0. | A scratch copy with one step removed exits 1. A copy with one Thai code point from memory exits 1. |
| `SLOT_LIST` | The line count equals `slots`. | A scratch package: line count equals `slots`. | A scratch package with one Thai code point exits 1 and prints nothing on stdout. |
| `PRINT_COMPILE` | Every label of 5.2. | The labels of a synthetic compile. | A scratch copy of the label script with one expected value changed fails its label check. |
| `LOOK_CHECK` | Section 5.3. | A look file with every page row. | A file with one page row removed holds `pages_listed` below `pages`. |
| `DATED_CHECK` | Section 7. | The control folders of section 7. | The mutants of section 7. |
| `PROJECT_TESTS` | P1-D4. | A synthetic summary with the base failing set: pass. | A synthetic summary with one extra failing file: fail. |
| `PROJECT_LINT` | The list equals the base list. The scoped lint exits 0. | The base list text. | A scratch file with one warning: the scoped eslint exits non-zero. |
| `PROJECT_TSC` | Exit 0. | The head. | A scratch file with one type error exits non-zero. |
| The Red byte rule | `git diff --stat <red_sha> HEAD -- <Red file>` prints nothing. | The Green head. | A scratch commit with one changed byte prints a line. |

### 4.2 Scratch scenarios for the guards

Each scenario builds a scratch git repository outside this repository (`~/.cache/math-g4-trial/guard-controls/`). The paths copy the layout of the real repository: `dashboard/lib/workbook-schema.ts` with the two block anchors, the product list files, the shared files, and `measure/runs/<track>/exception-record.md`. The script writes every id-like token at run time.

| Id | Setup | Expected |
|---|---|---|
| K1 | One commit changes one line inside the Math block. The next commit changes it back. Empty record. | The net diff is empty. `schema_math_block_changed_commits` is 2. The guard fails. |
| K2 | The grade Green commit changes the grade line (one deleted, one added). It is in the record. | `schema_math_block_changed_commits` 1, hunk 1 and 1. Pass. |
| K3 | A commit changes a second Math line. | `schema_math_hunk_added` above 1. Fail. |
| K4 | A commit changes a line outside both blocks. | `schema_rest_changed` 1. Fail. |
| K5 | A commit changes the Science block. Empty Science record. | `schema_science_changed_not_in_science_record` 1. Fail. |
| K6 | A commit changes `dashboard/lib/math/styles.ts`. Empty expected set. | The guard prints that file and fails. |
| K7 | Two recorded commits of two rounds. | The expected set holds the files of both. Pass. |
| K8 | One product-list commit. Empty record. | Checks 1 and 2 report the commit and the file. Fail. |
| K9 | One commit holds the grade test file and `dashboard/lib/workbook-document-wrapper.ts`. The record names the test file only. | Checks 1 and 2 pass. Check 4 reports the wrapper path. Fail. |
| K10 | The same commit with its true file list in the record (the test file and the wrapper). | The guard still fails check 4: the wrapper is not a permitted path of the grade Red set. The third control of `EXCEPTION_GUARD` in `plan.md` says all checks pass here. That text contradicts check 4 (DEF-16). |
| K11 | A clean sequence: grade Red, grade Green, each recorded after its commit. | All pass with the expectation of each task. |
| K12 | The guard runs before the record commit of the same task. | It reports the unrecorded commit. This is the expected negative and proves the order rule of the task. |
| K13 | The record holds a short SHA. | `record_sha_not_full` 1. Fail. |
| K14 | A record with three sections `## E1`, `## E2` and `## E3`. | `openings_used` 3. Fail. |
| K15 | `## E2` without `e1_closed: yes` in `## E1`. | Fail. |
| K16 | At the reconcile task, the record holds one line more than the commits show. | `record_lines_added_in_reconcile` above 0. Fail. |
| K17 | A Science file commit listed as `exception_commit: <sha> role: red files: <list>` in a scratch Science record. | `science_commits_not_in_science_record` 0. Pass. |
| K18 | The same commit with an empty Science record. | The guard prints the file. Fail. |
| K19 | The same commit listed in the Math line form `recorded_commit:` in the Science record. | Fail: the Science parser reads its own form only. This kills the parser-swap mutant. |
| K20 | A recorded commit of this card touches a Science path. | `math_commits_touching_science` 1. Fail. |
| K21 | A commit of another track (subject holds another track id) changes the wrapper. | `math_track_commits_touching_shared` 0. Pass. |
| K22 | A commit with this track id changes the wrapper. | `math_track_commits_touching_shared` 1. Fail. |

### 4.3 Guard expectations by task

| Task | `EXCEPTION_GUARD` expects |
|---|---|
| Grade Red, after its record commit | The grade Red line. No schema commit. |
| Grade Green, after its record commit | The grade Red and Green lines. One schema commit with the one-line hunk. |
| Sign probe | The same two lines. |
| Sign Red, Green | The grade lines, then the sign Red line, then the sign Green line. The cumulative set grows. |
| Sign recheck, Phase 1 verification | The same lines. None added. |
| E<n> base | `e<n>_base_sha` and `finding`. No product commit since that base. |
| E<n> Red | The Red line. |
| E<n> Green, reprint, look check, Review A | The Red and Green lines. No later product commit. |
| E<n> reconcile | The same two lines, `e<n>_closed: yes`, `record_lines_added_in_reconcile: 0`. |
| Every other task | The union of the closed sections. |

## 5. The lesson phases (Phases 2, 3 and 4; risk: medium for 2 and 3, high for 4)

### 5.1 The per-lesson contract

Every lesson task runs the five steps of the lesson task template. The checks of each step:

| Step | Command | Pass |
|---|---|---|
| 1 Find the indicator | Line N of the order file, the release row. | `topic_rows: 1`. The topic list stays outside the repository. |
| 2 Write the package | `LANGUAGE_AUDIT`, the answer check, `DUPLICATE_AUDIT`, `SHAPE_AUDIT` (with the SA1 labels) | All pass labels 0. No non-frame repeat. Every expression uses the input forms of `spec.md` section (b). |
| 3 Add the tags | `INDICATOR_ORDER` | Exit 0. The anchored line `^lesson: N indicator_order: ok$` for the lesson of the task. A missing line fails the task. |
| 4 Check the package | `PACKAGE_CHECK`, `RELEASE_VERIFY`, `PACKAGE_PATHS`, `SLOT_LIST`, `INDICATOR_ORDER` | Exit 0, `fails: 0`, `result: pass`, `unknown_ids: 0`, `thai_chars: 0`, `slots` above 0, `package_tracked: 0`. The slot list line count equals `slots`. |
| 5 Compile | `PRINT_COMPILE`, `PDF_PATHS`, `LOG_COPY_SCAN` | Every label of 5.2. `pdf_tracked: 0`. `log_copy_hits: 0` and `log_copy_whole_hits: 0`. |

The cross-check of step 4: a scratch `python3 -I` script counts the bilingual objects of the real JSON and prints `slots_independent`. It equals `slots`.

**Audit freshness (SA7).** Each audit and check line of a lesson log carries `package_sha256: <hash>` of the file it read. The phase verification compares the hash of the last audit block with two values. These are the sha256 of the current package file and the hash that `PRINT_COMPILE` read. A fix round that changes a package and skips an audit shows a different hash. The verification records `audit_hash_current: yes` for each lesson.

**Parsing logs.** A verification role reads each label with an anchored pattern and compares integers. A required label that is missing, or that appears twice with different values, fails the lesson.

### 5.2 The `PRINT_COMPILE` labels

A scratch script reads `pdfinfo`, `pdffonts` and `pdftotext` and prints labels only. It never prints PDF text. Each value is parsed with an anchored pattern.

| Label | Expected | Source |
|---|---|---|
| `pages` | An integer above 0. Recorded, not pinned. | `pdfinfo` |
| `page_size_ok` | `yes` (210 mm by 285 mm within 2 pt) | `pdfinfo -box` |
| `chrome_type3`, `pdfx_type3` | 0 | `pdffonts` |
| `pdfx_fonts_embedded` | `yes` | `pdffonts` |
| `make_pdfx_check_exit` | 0 | `make-pdfx.ts --check` |
| `title_ok` | `yes`: the `Title:` line holds `Math Advantage`, and neither `Primary Advantage` nor `Reading Advantage`. | `pdfinfo` |
| `titles_found` | Equals the step count of the shape (labeled integer). | The step titles of the package, searched in the PDF text |
| `titles_in_order` | `yes` | The same search |
| `key_heading_count` | 0 | The student book holds no key |
| `thai_chars`, `pdf_node_ids` | 0 | The PDF text |
| `answer_reference_slots`, `printable_slots` | Integers. `printable_slots` equals `slots` less `answer_reference_slots`. | A scratch script over the real JSON |
| `th_markers_equal_printable_slots` | `yes` | The PDF text |
| `repeat_text_equal`, `repeat_pages_equal` | `yes` | The repeat render |
| `pdf_paths_in_repo` | 0 | `git status --short` |
| `port_3127_closed` | `yes` | `ss -ltn` after the job |
| `fraction_elements`, `mixed_elements` (SA2) | Integers from the HTML of `renderMathDocument` on the real package. | A scratch script. Counts only. |
| `numeric_slash_unconverted` (SA2) | 0 for a grade 4 lesson: no `digit/digit` stands in a visible `en` text outside a fraction element. | The same script |
| `sign_roundtrip_equal` (SA3) | `yes`: the PDF text holds U+00F7, U+00D7, U+2212 and U+002B as many times as the visible `en` HTML text holds them. No U+FFFD. | The same script |
| `page_text_sha_list` (SA6) | `saved` to `~/.cache/math-g4-trial/page-sha/lesson-N.txt`: one sha256 of `pdftotext` for each page. | The same script |

The log also holds `pdf_sha256` and the byte size. Controls for the label script:
- A scratch HTML with one `digit/digit` outside a fraction element gives `numeric_slash_unconverted` 1.
- A scratch PDF text with the hyphen-minus in place of U+2212 gives `sign_roundtrip_equal: no`.
- A repeat render with one changed page gives `repeat_text_equal: no`.

**Cross-check (SA2).** A lesson has `fraction_elements` above 0 if and only if its number is in `fraction_lessons` of the pre-flight. A difference is a finding for the content review, not a wrong output by itself.

### 5.3 The `LOOK_CHECK` of the content review role

The content review role of the phase owns the look verdict. The lesson writer never gives it. The reviewer of a reprint is never the fixer.

- Input: `pdftoppm -r 110 -png <pdf-N> ~/.cache/math-g4-look/lesson-NN/page`. The images stay outside the repository.
- Output: `measure/runs/math_p4_book1_20261213/look-check-lesson-N.md`. One row for each page. Labels `pages` (copied from the `PRINT_COMPILE` log) and `pages_listed`. Pass needs `pages_listed` equal to `pages`, both labeled integers. The file holds findings by page, step and item number. It holds no lesson text and no node id.
- Rule 9 (placeholder) reads `not applicable`, never `pass`. A look file with a rule 9 line that holds `pass` fails. The rules file is `measure/archive/science_p3_look_20261205/look-check-rules.md`.
- Fraction pages: the file holds `fraction_print: ok` or `fraction_print: defect` on each page that holds a fraction. A lesson in `fraction_lessons` holds at least one such label. A `defect` is a blocking finding. The cause is `cause: product` unless a trial render proves `cause: content`.
- Each blocking finding row holds `cause: content` or `cause: product`. At the end of the phase no row holds `cause: unknown`. The trial render of a package edit in `~/.cache/math-g4-trial/` settles an unclear cause: an edit that clears the finding makes it `content`.
- After a fix round, the review role reads every page of each changed lesson again and writes the file again. Its result log holds `changed_pages: <n>`, the count of pages whose per-page sha256 differs from `page_text_sha_list`, and the page numbers.

**The look file lint.** A scratch script, run by the verification task, reads each look file and the `PRINT_COMPILE` log. It checks `pages_listed` equals `pages`, the row count equals `pages_listed`, rule 9 reads `not applicable`, and every blocking row holds a cause. Controls: one page row removed; rule 9 reading `pass`; a blocking row with no cause; a fraction lesson with no `fraction_print` label. Each control fails with its own message.

### 5.4 The content review

One Claude review role for each lesson phase. It reads the real packages of the phase, the row of each indicator and every page of every PDF of the phase. It writes `review-content-pN.json`, `review-content-pN.log` and one look check file for each lesson.

**Blocking set (`spec.md` section (h)).** The set holds the F26 list and every blocking look finding. The F26 list holds six items:
- a wrong answer reference;
- a statement that is false or outside the row;
- a step that pupils cannot do;
- an unsafe activity;
- Thai in the file;
- a tag that does not fit its step.

For P4 the review also checks the input forms. An expression in a wrong form is a content-cause finding when it prints wrong.

**Major (a debt row):** a finding that changes the level or the meaning but not the truth. **Nit:** spacing, taste, an orphan heading, the 12 mm write space (one debt row for the card).

**The review result lint (SA9).** A scratch script reads `review-content-pN.json`. It checks four facts:
- `blocking_findings_found` equals the number of first-pass finding rows.
- No follow-up row removes a first-pass row.
- `blocking_findings_open` equals the number of rows without `status: fixed`.
- Each row holds an id, a cause and a status.

Three controls must fail. Control one is a result where a fix round set `found` to 0. Control two is a result with a first-pass row deleted. Control three is a result whose `open` differs from the row count.

**The fix round rule.** The fix role reruns the audits, `PACKAGE_CHECK`, `SLOT_LIST`, `INDICATOR_ORDER` and `PRINT_COMPILE` for each changed lesson. The review role reads each changed lesson again. A finding of product cause opens the next free opening of Phase E.

### 5.5 Gates of a lesson phase

| Gate | Command | Pass |
|---|---|---|
| Per lesson (the Red analogue) | `PACKAGE_CHECK` before the content is complete | Not a gate. The first run can fail. The log records the first exit code and each fix. |
| Green per lesson | 5.1 steps 3 to 5 | Every label of 5.1 and 5.2 holds. |
| Content review | 5.4 | `blocking_findings_open: 0` after the fix round. `blocking_findings_found` is not reduced. |
| Closeout (verification task) | `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT`, the guards of section 4, `LOG_COPY_SCAN` over all records with the commit message dump, `SHAPE_AUDIT`, `INDICATOR_ORDER`, the topic check, the look file lint, the review result lint. | Each passes. The lint list equals the Phase 1 base list. |

A lesson phase adds no test file. A lesson task that changes a tracked file outside `measure/` fails its phase.

### 5.6 Anti-pattern coverage of the lesson phases

| Id | Defense |
|---|---|
| A3 | `slots`, `printable_slots`, `answer_reference_slots`, `pages`, `pages_listed` and `titles_found` are labeled integers parsed with anchored patterns. |
| A4 | `PACKAGE_CHECK` must print `result: pass` and `fails: 0`. A look file with no page row fails. `INDICATOR_ORDER` needs the line of the lesson of the task. `LOG_COPY_SCAN` must print `log_copy_files_scanned` above 0. `packages_found` must be above 0 in every audit. |
| A5 | Each lesson log holds the exit code of each command. Rule 9 reads `not applicable`. The closeout names the shortfall against 14 lessons. |
| A6 | A lesson task becomes `[x]` only with its commit SHA and its log path. The board names open blocking findings. |
| A7 | The content review filters by step and item number, not by a word list. The form audit passes a good control. One-word scan matches are read in place. |
| A9 | The look rules come from `measure/archive/`. A closed card is read from the archive first. |
| A2 | No push and no upload. The PDFs stay in the handoff folder. |
| A10, A1, A8, A11 | Not applicable, retired or reserved. |

## 6. Phase E: the controlled exception (E1 and E2, conditional)

Phase E opens only for a blocking look finding or a wrong-output finding with `cause: product`, after lesson 1. At most two openings run. A third need stops the card.

**What each opening proves.**

| Task | Check | Falsified by |
|---|---|---|
| Base | `e<n>_base_sha`, `finding`, `cause: product`, the paused phase, `schedule_impact_date`, `lessons_written`, `lessons_content_reviewed`, `days_to_freeze_2027_01_22`, `days_to_stop_rule_2027_02_19`, `pm_notified`. Day counts are integers, negative after the date. The `openings_used` label. | A base log with a text day count; an `e2` base without `e1_closed: yes` (K15). |
| Red | The test file `math-exception-fix-e<n>.test.ts` is the only product commit. It fails at `e<n>_base_sha` for the stated reason: an assertion on the defect, not an import error. It names the finding id. It uses synthetic fixtures. The Red log holds a mutant table, one mutant for each row, each failing its named row. The Red log names each file that the fix may change, from the product list, and none of the five files of `SCHEMA_DIFF_GUARD`. A file outside the list stops the task. | A Red test that fails on a syntax error; a mutant that survives. |
| Green | Family differs from the Red role. Only the files that the Red log names. The Red file is byte-equal. The Red test, `PROJECT_TSC`, the scoped lint and a fresh full suite (P1-D4). | The byte rule; K9 and K10. |
| Full reprint | `PRINT_COMPILE` and `PDF_PATHS` for every printed lesson. `lessons_reprinted` equals the count of lesson logs that exist (a labeled integer). `SHAPE_AUDIT` and `INDICATOR_ORDER` again. A new `page_text_sha_list` is saved beside the old one. | A reprint of one lesson only: `lessons_reprinted` differs from the count of lesson logs. |
| Fresh look checks | A reviewer who is not the Green role and not a writer. Every `pages_listed` equals `pages`. `lessons_rechecked` equals `lessons_reprinted`. The result keeps each earlier finding with its id. A product finding that stays open is `carried_finding: <id>`. | The look file lint; the review result lint. |
| Review A | Reads the record. Every commit since `e<n>_base_sha` that touches the product list is in the record. `EXCEPTION_GUARD` passes. The full suite passed at the exception head. The Primary and Science print tests pass. No change outside the finding. | K8 to K10. |
| Reconcile | The record and `git log e<n>_base_sha..HEAD -- <product list>` list equal SHAs. `e<n>_closed: yes`. `record_lines_added_in_reconcile: 0`. | K16. |
| Verification | The fresh `PROJECT_TESTS`, `PROJECT_TSC`, `PROJECT_LINT`, `SCHEMA_DIFF_GUARD`, `LOOK_CONTRACT_GUARD`, `EXCEPTION_GUARD`, `SCIENCE_FREEZE_GUARD`, `SHARED_PRINT_GUARD`, `THAI_GREP`, `RELEASE_LEAK_CHECK` with controls, the topic check, `SHAPE_AUDIT`, `INDICATOR_ORDER`, the full `LOG_COPY_SCAN` with the commit dump, the schedule impact again, each `carried_finding`. | The guard scenarios of 4.2. |

**Phase E and the schedule.** Phase E pauses a phase and does not pause the dated checks. The schedule labels come from the lesson logs and review results, not from a phase record.

**Phase E anti-patterns.** A4: a Red test that fails on nothing real is the vacuous class. The Red log records the first failing assertion and its class. A5: the closeout of an opening claims `e<n>_closed: yes` only after the reconcile guard passes. A9: an opening reads look rules from `measure/archive/`.

## 7. Dated checks

Two files under `measure/runs/math_p4_book1_20261213/`: `dated-check-2027-01-22.md` and `dated-check-2027-02-19.md`. Each task runs by its date, in any state of the card. Claude route. The counts come from the lesson logs and the content review results.

**The count source.** `lessons_written` is the number of `lesson-NN.log` files whose last result block reads a complete status and whose `PACKAGE_CHECK` label reads `result: pass`. `lessons_content_reviewed` is the number of lessons that a `review-content-pN.json` covers with `blocking_findings_open: 0`. The label `date` comes from the system clock at the run. It is never typed.

**Scratch controls** (a scratch folder of synthetic lesson logs and review JSON; the script of the task runs against it first):

| Id | Folder | Expected |
|---|---|---|
| DC1 | No lesson log and no review | `card_started: no`, `lessons_written` 0, `freeze_met: no`, the `demo_warning` line present |
| DC2 | Seven logs, five reviewed | `freeze_met: no`, the warning present, `lessons_written` 7 and `lessons_content_reviewed` 5 as parsed integers |
| DC3 | All lessons written, one not reviewed | `freeze_met: no` |
| DC4 | All lessons written and reviewed | `freeze_met: yes`, no `demo_warning` line |
| DC5 | DC2 for the stop rule | `authorship_complete: no`, `p3_fallback: needed`, `pm_notified` present |
| DC6 | DC4 for the stop rule | `authorship_complete: yes`, `p3_fallback: not needed` |
| DC7 | A phase paused by an open Phase E | `phase_e_open: yes`, `paused_phase` set, counts unchanged |
| DC8 | The closeout runs before the date | The file holds the closeout date and `early: yes` |
| DC9 | Any folder | The file holds no node id and no lesson text; `LOG_COPY_SCAN` passes |
| DC10 | Any folder | The `date` label equals the output of `date +%F` at the run |

**Mutants.** A script that reads `>=` for `<` at the all-14 boundary fails DC3. A script that never writes the warning fails DC1, DC2 and DC3. A script that reads `date` from a typed value fails DC10. A script that counts a log without the complete status fails DC2.

## 8. Evidence each task records

A log holds labels, counts, hashes, lesson numbers, step names, item numbers and file paths. It holds no lesson text and no node id. The `MEASURE_AGENT_RESULT` block is the last block of the file.

| Task | Labels |
|---|---|
| Phase base | `base_head`, `lint_base_list` (file and rule only), `tsc_base_exit`, `full_run_sha`, `base_failing_files` (names), `dashboard_files_changed_since_full_run`, `route`, `run_id`. |
| Audit scripts | `sha256` of each source, copy and control file; `p3_audit_tree_unchanged`; the exit code of each control; the stub run result; the sentinel count. |
| Snapshot | `snapshot_sha256`, `snapshot_equals_p3`, `snapshot_in_repository`, `log_copy_scan: not_applicable (no package)`. |
| Pre-flight | `p4_indicators`, `p4_indicators_in_order_file`, `order_file_sha256`, `lessons_that_can_be_written`, `shortfall`, `p3_key_reproduces_p3_file`, `fraction_lessons`, `decimal_lessons`, `operation_lessons`, `topics_unique`. |
| Grade Red | The failing row list and class; the mutant table (id, exit, first failing row); `red_sha`; the record commit; the guard labels. |
| Grade Green | `RED_TEST_COMMAND` exit and summary; `PROJECT_TSC`; scoped lint; `PROJECT_TESTS` result against the base set; the guard labels; `green_sha`. |
| Sign probe | The labels of 3.6 and `sign_probe_needs_fix`; the control results PC1 to PC12; the sentinel count of the output. |
| Sign Red, Green, recheck | As the grade rows, plus the probe labels again; `escape_ok`; the technique of SC3. |
| Lesson | The labels of 5.1 and 5.2; `package_sha256`; style rows that warn by id and step number; `earlier_records_rescanned: yes` (lesson 1 only). |
| Content review | `blocking_findings_found`, `blocking_findings_open`, the rows (id, cause, status), `changed_pages`, `pages_listed` for each lesson. |
| Phase verification | The labels of each gate of 5.5 and section 4, with the control results; `families_differ`; `audit_hash_current`; `record_lines_added_in_reconcile`. |
| Opening | The labels of section 6. |
| Dated check | The labels of section 7. |
| Closeout | The note of `plan.md`, `closing_scan: pass`, `commits_touching_product_not_in_record: 0`, `exception_files_equal_record: yes`. |

## 9. Traceability: requirement, check, task

| Requirement (`spec.md`) | Check | Task of `plan.md` |
|---|---|---|
| (a) Grade 1 to 6 parses. Refused values fail at `grade`. | G1 to G3, MG1 to MG10 | The grade pin Red and Green rounds |
| (a) Package passes with grade 4. Meta and lesson must agree. | G4 to G6, MG11 | The grade pin Red and Green rounds |
| (a) The series level argument. The title. No visible grade. | G7 to G9, MG12 to MG14 | The grade pin Red round |
| (a) Other shapes unchanged. | G10, existing `MS8` and `MS9` rows, `SCHEMA_DIFF_GUARD` | The grade pin Red and Green rounds |
| (b) Input forms and the four fraction and sign classes | S1 to S7, SC1 to SC5, MS1 to MS25, CE1 to CE6 | The sign fix Red round; the audit scripts task |
| (b) Visible fields V1 to V21 | Probe check 1, S1 to S3 (`it.each`) | The sign probe; the sign fix Red round |
| (b) Answer fields print nowhere | Probe check 2, S10, MS20 | The sign probe; the sign fix Red round |
| (b) Grade 3 unchanged | Probe check 3, S8, MS1 to MS3 | The sign probe; the sign fix Red round |
| (b) HTML does not prove the print | Probe PDF part, SA3, `fraction_print` label | The sign probe; PDF recheck; lessons; content reviews |
| (c) Package shape | `PACKAGE_CHECK`, `SHAPE_AUDIT`, `LANGUAGE_AUDIT`, `DUPLICATE_AUDIT` | Each lesson task |
| (d) Next indicator, tags from the snapshot | `ORDER_PREFLIGHT`, `INDICATOR_ORDER`, `PACKAGE_CHECK` | Pre-flight; each lesson task |
| (e) English level, math inside the row | `LANGUAGE_AUDIT`, the content review | Each lesson task; the content reviews |
| (f) v2 look, no answer key, one marker per slot | `PRINT_COMPILE`, `LOOK_CHECK`, `LOOK_CONTRACT_GUARD` | Each lesson task; the content reviews |
| (g) Package check, own PDF/X-1a, one look check | `PACKAGE_CHECK`, `PRINT_COMPILE`, `PDF_PATHS`, `LOOK_CHECK`, the look file lint | Each lesson task; the content reviews |
| (h) Content reviews and one criterion | The content review, the review result lint, K15 | The three content reviews and fix rounds |
| (i) The Thai slots stay marked | `THAI_GREP`, `thai_chars: 0`, `SLOT_LIST` | Each lesson task; each verification task |
| (j) Nothing is published | `RELEASE_LEAK_CHECK`, `PACKAGE_PATHS`, `PDF_PATHS`, `LOG_COPY_SCAN`, no push | Each verification task; the closeout |
| Non-functional: frozen files | `EXCEPTION_GUARD`, `SCHEMA_DIFF_GUARD`, `LOOK_CONTRACT_GUARD`, `SCIENCE_FREEZE_GUARD`, `SHARED_PRINT_GUARD` | Every phase verification |
| Non-functional: determinism | `repeat_text_equal`, `repeat_pages_equal` | Each lesson task |
| Non-functional: tsc, no dependency | `PROJECT_TSC`, the package diff check | Every phase verification |
| Non-functional: logs hold no lesson text | `LOG_COPY_SCAN` with CS1 to CS11 | Lesson 1 and every verification |
| Acceptance: grade Red and Green evidence | Red and Green logs, the record | The grade pin rounds |
| Acceptance: sign probe labels and rounds | 3.6, 3.7 | The sign probe and the sign rounds |
| Acceptance: product diff equals the record | `EXCEPTION_GUARD` K8 to K16 | Every phase verification; closeout |
| Acceptance: snapshot and indicator count | `SNAPSHOT_P4`, `ORDER_PREFLIGHT` | Snapshot task; pre-flight |
| Acceptance: suite, tsc, lint | `PROJECT_TESTS` (P1-D4), `PROJECT_TSC`, `PROJECT_LINT` | Every phase verification |
| Acceptance: audit controls | Section 3.3 controls | The audit scripts task |
| Acceptance: review pass | Review A and Review C | The review pass task |
| Acceptance: Phase E | Section 6 | The openings, or the not-run record |
| Acceptance: dated checks | Section 7 | The two dated check tasks |
| Acceptance: closing scan | `LOG_COPY_SCAN`, `real_id_hits: 0` | Final acceptance; closeout |
| Acceptance: memory files | `wc -l` at 50 or fewer, `THAI_GREP` | Project memory task (R-6) |
| Acceptance: publication hold | No push; Task R2hqbW5pYmI1YUxKRU52Sw open | Closeout; the deferred archive line |

## 10. Order of work

1. The orchestrator captures the Phase 1 `phase_base_sha` (section 11).
2. Phase 1, in this order:
   - the base task;
   - the audit scripts task (with `guards.py` when D10 is accepted);
   - the snapshot;
   - the pre-flight;
   - the grade Red round and the grade Green round;
   - the sign probe;
   - the sign Red round and the sign Green round (only if the probe asks);
   - the early Review A (D9, only if the round ran);
   - the PDF recheck (only if the round ran);
   - the verification task.

   The probe needs the grade Green head. The sign Red round needs the probe result. The snapshot task needs the audit task only for the log scan record. The grade rounds and the audit task share no file. The checkout takes one commit at a time.
3. Phase 2 base. Then lessons 1 to 5 in order. Lesson 1 fixes the style and rescans all earlier records. Content review of lessons 1 to 5. The fix round. The verification task.
4. Phase 3 base. Lessons 6 to 10, the review, the fix round, the verification.
5. Phase 4, in this order: the base task; lessons 11 to 14; the review and its fix round; the memory task. Then the review pass and its fix round; the verification; the final acceptance; the closeout; the deferred archive line.
6. Phase E opens at the point of a product finding and pauses the current phase after its current task. The dated checks run on their dates.

No lesson task starts before Phase 1 closes. No phase starts before the content review of the previous phase is read.

## 11. The phase_base_sha capture points

- **Phase 1:** the orchestrator runs `git rev-parse HEAD` right after the commit that adds this file lands. The commit message is `measure(strategy): the test strategy of the Math P4 Book 1 card (track_id: math_p4_book1_20261213)`. Pass: `git log -1 --format=%H -- measure/tracks/math_p4_book1_20261213/test-strategy.md` equals the captured value. If the Science strategy commit lands between, the orchestrator lists `git log --format='%H %s' <strategy_sha>..<captured>` in the heading note. Every commit in that list touches `measure/` only. The value must not be `e83bf1ce` or any commit that predates this file.
- The capture comes before the Phase 1 base task, before any file outside `measure/` changes, and before any folder under `~/Desktop/handoff/` changes.
- The orchestrator writes the value into the Phase 1 heading as `[phase_base_sha: <sha>]`. The value is immutable. The heading edit changes `plan.md` only.
- **Phase 2** captures right after the Phase 1 closeout commit. **Phase 3** right after the Phase 2 closeout commit. **Phase 4** right after the Phase 3 closeout commit. **Phase E1 and E2** each capture their base when the orchestrator opens the opening, with no other commit between.
- The role base of a round is the head after the previous round commit. It is separate from the phase base.

## 12. Risks and the spec review findings

The two spec reviews use the ids F1 to F20 in their own rounds. This table writes `R1-F<n>` for round 1 (head 0fea860b) and `R2-F<n>` for round 2 (head 0393f738). The files are `spec-review-0fea860b.json` and `spec-review-0393f738.json`.

| Finding | Covering check | How a mutant or fault is caught |
|---|---|---|
| R1-F1 grade test needs a visible grade | G7 to G9. No visible text row. | MG12 (constant level) fails G7. MG13 (grade in the title) fails G9. |
| R1-F2 log scan before the scripts exist | The audit task first. CS11. The `not_applicable` record. | A scan that exits 0 on an empty folder fails CS11. |
| R1-F3 notation, fields, prose, HTML versus print | P1-D7, S1 to S7, V1 to V21, probe PDF part, SA3 | MS7 to MS11, MS15 and MS16. |
| R1-F4 renderer freeze and late fixes | Section 6, K8 to K16, SA8 | A wrapper change in a recorded commit (K9, K10) and in an unrecorded commit (K22). |
| R1-F5 control generator writes into P3 | `p3_audit_tree_unchanged`, `grep -c` on the copy | A copy that keeps the P3 root changes the tree hash. |
| R1-F6 item instruction, repeated title, topic uniqueness | CL4, CL7, CD3, CD4, `topics_unique` | The stub run fails each. |
| R1-F7 hints, pictures, repeated audits | CH2 to CH10, SA7 | A fix round that skips an audit leaves `audit_hash_current: no`. |
| R1-F8 Thai grep, board text, node patterns | `THAI_GREP`, pattern (c) controls | The scratch repository trips the one-segment and two-segment forms and skips the file-name token. |
| R1-F9 spec holds implementation detail | The plan holds the Zod line. `SCHEMA_DIFF_GUARD` pins it. | MG16 and K3. |
| R1-F10 citation nit | Not applicable (documentation). | n/a |
| R2-F3 visible versus answer probe | Probe check 1 and check 2, S10 | PC6, MS20. DEF-6 fixes the id field. |
| R2-F4 one review criterion | The review result lint (SA9), 5.4 | A result where `found` drops after a fix round fails the lint. |
| R2-F11 guards before records | The order of 3.5 and 3.7, K11, K12, 4.3 | K12: a guard before the record commit reports the commit. |
| R2-F12 schema history and extra paths | K1, K9, K10, K13 | A change and its reversal show as 2 commits. A wrapper path in a recorded commit fails check 4. |
| R2-F13 schedule impact, dated checks | Section 6 base row, section 7 | DC1 to DC9 and the date mutants. |
| R2-F14 decimal point split | CL7, CL8, CD8, CD9 | The stub that splits at every point fails. |
| R2-F15 frame fields | CD5, CD6, CD7 | A worked example counted as a frame fails CD6. |
| R2-F16 one-word fields | CS6 to CS9 | A script that skips one-word fields fails CS8. |
| R2-F17 leak check at Phase E | Section 6 verification row | A verification log with no `track_files` label fails the label parse. |
| R2-F18 PDF part on a Claude route | Section 2.1. The route label of the log. | A probe log whose route is not a Claude family fails the route check of the verification task. |
| R2-F19 grade 3 numeric slash | S8, probe check 3, `grade5_unchanged` | MS1 to MS3. |
| R2-F20 Science record | K17 to K20, `SCIENCE_FREEZE_GUARD` | K19 kills the parser-swap mutant. |

**Further risks of this strategy.**

| Id | Risk | Defense |
|---|---|---|
| R-1 | The input forms are written wrong in a package (an ASCII slash for division, a letter x, a spaced hyphen, a decimal comma). | SA1 labels in `SHAPE_AUDIT`. The content review. Both pass a good control (CE1). |
| R-2 | The Math guards read the Science record in the wrong form. | K17 to K19. |
| R-3 | An unrecorded commit changes a shared print file. | SA8 and K21, K22. |
| R-4 | The full suite is not clean at the base. | P1-D4. |
| R-5 | A late finding of product cause forces a full reprint of 14 lessons. | D9 (early Review A), S13, the PDF recheck, SC1 to SC5. |
| R-6 | The memory files hold 50 lines each at the role base, and the Science card edits the same files. | The memory task reads both files fresh, merges rows, and records `wc -l` of each at 50 or fewer. A run that adds lines first fails the limit check. |
| R-7 | A short field of two or more words in a real package equals a phrase inside `spec.md`, `plan.md` or this file, because the scan matches anywhere and the roots hold those files (DEF-9). | The writer rewrites the package value. No allow list. If hits are many, the orchestrator decides. |
| R-8 | A fraction splits across a line or a page. | SC5 and the PRINT_COMPILE scan for an equation split. |
| R-9 | A mixed number or a fraction prints with numerals under 14 pt. | SC4. Look rule 11. |
| R-10 | Real data enters a log. | `LOG_COPY_SCAN` with CS1 to CS11 at lesson 1 and every verification. |

## 13. Anti-pattern coverage by phase

| Phase | Ids and defenses |
|---|---|
| 1 | Section 3.12. |
| 2 and 3 | Section 5.6. |
| E1, E2 | Section 6: A4 (the Red test fails for the stated reason), A5 (the closed flag follows the reconcile guard), A9 (archive paths). |
| 4 | Section 5.6, plus A5 in the closeout note (counts come from logs) and A6 in the board line (the board lists open items). |
| Dated checks | A4: DC1 never reads `freeze_met: yes` on nothing. A5: the date comes from the clock. |

## 14. Defects found in `spec.md` and `plan.md`, strategy additions, and debt lines

The strategy role edits neither file. The orchestrator decides each item.

### 14.1 Defects (file and line)

| Id | File and line | Defect | Severity | Default of this strategy |
|---|---|---|---|---|
| DEF-1 | `plan.md:28` | The wait is `HEAVY_PREFLIGHT_WAIT_S=3000`. The orchestrator rule is 5400. | Nit | Use 5400. |
| DEF-2 | `plan.md:37`, `plan.md:120` | Row (1) bundles accept and refuse in one `it`, yet line 37 says the refused grades pass at the Red base. | Nit | Split into rows G1 to G3. |
| DEF-3 | `plan.md:120` row (1), `spec.md:163` | The row names grades 3 and 4 only. The spec says 1 to 6. Mutants MG8 and MG9 survive the plan rows. | Major | Rows G2 and G3. |
| DEF-4 | `plan.md:40`, `spec.md:205-212` | `sign_probe_needs_fix` ignores the PDF-only labels. The base prints the four signs as typed, so their HTML classes read `ok` at the base. A PDF-only defect has no HTML Red test. | Major | P1-D5, P1-D6, SA3. |
| DEF-5 | `plan.md:61`, `plan.md:94`, `spec.md:187` | No gate checks the input forms inside the packages. A writer can type an ASCII slash for division and every gate passes. | Major | SA1 and CE1 to CE6. |
| DEF-6 | `spec.md:202` and `spec.md:203`; `plan.md:40` | Line 202 lists `answer_option_id` as an answer field that may hold an expression. Line 203 forbids an expression in `answer_option_id`. The field is an id that equals an option id. | Minor | The probe puts the sentinel in the id and the option id. No expression there. |
| DEF-7 | `plan.md:46-50` | No guard covers an unrecorded commit that changes only shared print files. Both filtered lists and check 4 read recorded commits. | Major | SA8, K21, K22. |
| DEF-8 | `spec.md:352`, `plan.md:41` | "Pass" assumes a clean suite. `measure/tracks.md` (the primary injector entry) records failures in files of other tracks. | Minor | P1-D4. |
| DEF-9 | `plan.md:62`, `spec.md:291` | A short field of two or more words matches anywhere. The roots include `spec.md` and `plan.md`. A common phrase can hit a frozen record, and the rule allows no allow list. | Minor | R-7: the writer rewrites the value. |
| DEF-10 | `plan.md:39` | The contract holds markup only. It holds no CSS contract (rule line, stacking, size, no wrap) and no row for the grades other than 3 and 4. | Minor | SC1 to SC5, S8. |
| DEF-11 | `plan.md:49` | The record line does not say whether `<sha>` is a full or a short SHA. The guard compares strings. | Nit | Full 40 characters (K13). |
| DEF-12 | `plan.md:126`, `plan.md:140`, `plan.md:152`, `plan.md:199` | The verification tasks name no route, yet they run clauses that need a Claude route. | Minor | D12: Claude by default. |
| DEF-13 | `plan.md:57` | `PRINT_COMPILE` has no label that proves a fraction converted or a sign survived. The fraction verdict rests on a read of the page image. | Minor | SA2, SA3. |
| DEF-14 | `plan.md:48-50` and Science `plan.md:39` | The two records use two line forms (`recorded_commit:` and `exception_commit:`). The plan states no parse rule. | Minor | K17 to K19. |
| DEF-15 | `spec.md:58` | F25 cites `measure/tracks/math_p3_book1_lessons_2_14_20261207/plan.md:229`. That path moves at the P3 archive (A9). | Nit | No action in the strategy. |
| DEF-16 | `plan.md:48` | The third control of `EXCEPTION_GUARD` says that a commit with the grade test file and the wrapper passes all checks once the record lists both files. Check 4 fails it, because the wrapper is not a permitted path. | Minor | K10 expects the fail. K11 is the passing control. |
| DEF-17 | `plan.md:45` | The real id check runs `git grep -F -f` on an id file. An empty id file exits 1 and reads as a pass. | Minor | `node_ids_loaded` above 0 (section 4.1). |
| DEF-18 | `spec.md:174-185`, `spec.md:50` | The input form table has no form for a large number. Fact F17 says four lessons name numbers above one hundred thousand. Writers can pick `125000`, `125,000` or `125 000` in different lessons. | Minor | Default: digits with a comma every three digits, printed as typed. The form audit does not flag a three-digit group (CE1, CE5). The sign rows keep it as typed (P1-D7). |

### 14.2 Strategy additions (each has a default; the orchestrator can decline before the audit task starts)

| Id | Addition | If declined |
|---|---|---|
| SA1 | `shape_audit.py` gains the labels `expr_ascii_division`, `expr_letter_times`, `expr_hyphen_minus`, `expr_comma_decimal`, `expr_in_forbidden_field`, with controls CE1 to CE6. They read only the package JSON and print counts. | Residual risk R-1: the content review is the only check of the input forms. |
| SA2 | `PRINT_COMPILE` gains `fraction_elements`, `mixed_elements`, `numeric_slash_unconverted` and the cross-check with `fraction_lessons`. | The fraction verdict rests on the page-image read alone. |
| SA3 | The sign probe PDF part and `PRINT_COMPILE` gain the sign round trip (`pdf_sign_roundtrip`, `sign_roundtrip_equal`). | A missing glyph is caught by the vision pass only. |
| SA4 | The hostile escape row S13 and the probe label `escape_ok`. | A helper that emits unescaped input passes every plan row. |
| SA5 | The grade boundary and refusal rows G2 and G3 (range 1 to 6 at both ends, and the missing key). | A narrower range passes the plan rows (DEF-3). |
| SA6 | `PRINT_COMPILE` saves the per-page text hashes outside the repository. | `changed_pages` has no mechanical source. |
| SA7 | Each audit line of a lesson log carries `package_sha256`. The verification compares it with the current file. | A fix round can leave an audit stale. |
| SA8 | The `SHARED_PRINT_GUARD` of section 4.1. | An unrecorded shared-file commit passes every Math guard. |
| SA9 | The review result lint and the look file lint. | A fix round can lower `blocking_findings_found`. |
| D9 | The early Review A of the sign Green diff. | Risk R-5 stays open until the review pass. |
| D10 | The `guards.py` script with `--selftest`. | Each role types the guards by hand. |

### 14.3 Debt lines

| Id | Item | Disposition |
|---|---|---|
| D-1 | The batch print script keeps its P3 pins (list, usage, PDF name). No P4 gate uses it. | Debt row at the memory task (`spec.md`, "What the P3 harness hard-codes"). |
| D-2 | The vertical placement of a fraction has no automatic proof in the PDF. The CSS rows and the vision pass cover it. | Debt row if the card ends with a fraction lesson. |
| D-3 | `PACKAGE_PATHS` counts names with a loose pattern. It can only over-count. | Debt row. Recommendation: anchor the pattern as `(^|/)mNN\.json$`. |
| D-4 | The 12 mm write space of the Math CSS is a rule 15 note on every lesson. | One debt row for the card. |
| D-5 | The Science and the Math cards edit the memory files. | R-6. |
| D-6 | The comment of `stepView` in `render.ts` says the view omits the answer fields. The code spreads the whole step, so the view holds them. No partial prints them. | Debt row. A product fix is out of scope. The proof is `MR6` and row S10. |

## 15. Open questions (each has a default, and work goes on with it)

1. **D9 early Review A.** Default: yes, only when the sign round ran.
2. **D10 guard script.** Default: yes.
3. **SA1 to SA3, SA6 to SA9.** Default: all in.
4. **P1-D4 suite gate.** Default: the failing set equals the base set.
5. **P1-D5 PDF-only defect.** Default: a testable markup or CSS cause, else the PM.
6. **P1-D12 verification route.** Default: Claude for every verification task.
7. **S8 golden hash of grade 3.** Default: pin the sha256 of the body with its style block removed, taken at the sign Red base.
8. **SC3 technique.** Default: the Red role chooses between the two listed techniques and logs the choice.
9. **Visible grade.** Default: no row asserts or denies it (`spec.md` open question 14).
10. **Product commit message tag.** Default: `(track_id: math_p4_book1_20261213)` in every product commit subject.
11. **Large numbers (DEF-18).** Default: digits with a comma every three digits, printed as typed.

## 16. Handoff to the orchestrator

- **Capture point.** Run `git rev-parse HEAD` right after the commit of this file. That value is the Phase 1 `phase_base_sha` (section 11). It must not be `e83bf1ce` or an earlier commit.
- **Briefs.** Put the `run_id` of each `ra-quota pick` into the brief of its role. Put the route rule of section 2.2 into each brief. Tell each non-Claude role that it opens no real data.
- **Decide before the Red role starts:** D9 (early Review A), D10 (guard script), the strategy additions SA1 to SA9, the PDF-only rule (D5), and the verification route (D12). Each has a default in section 15. Work continues with the defaults.
- **Plan defects.** Section 14.1 lists DEF-1 to DEF-18 with file and line. The strategy edits no plan line. DEF-3, DEF-4, DEF-5 and DEF-7 are the Major items.
- **Red rows.** The grade Red role writes rows G1 to G10 and kills the mutants MG1 to MG15 (section 3.4). The sign Red role, if the probe asks, writes the rows S1 to S14 and SC1 to SC5 and kills MS1 to MS25 (section 3.7).
- **Not run.** The strategy role ran no gate command that opens real data. It ran read-only guard probes and scratch controls. The values sit in the strategy log.
- **Facts changed (company-facing):** none.

