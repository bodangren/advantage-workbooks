# Test strategy: Primary injector, Phase 5 (levels 5-9 into the new database)

Track: `primary_injector_20261001`. Written 2026-12-08 by the strategy role at HEAD `3b0a8310`. PM order: dry runs and local copies only; a production write and any deletion are Daniel's gates; light card (one review at the end; only a wrong-output finding blocks).

Plan: `plan.md`, Phase 4 (closed) and Phase 5. State evidence: `measure/runs/primary_injector_20261001/state-p4-20261208.txt`, `inject-dry-run-new-levels-5-9-baseline-20261208.txt`.

## 1. Base commit and capture point

- The strategy commit has the subject `measure(strategy): primary injector phase 5 ... (track_id: primary_injector_20261001)`.
- The orchestrator captures `phase_base_sha=$(git rev-parse HEAD)` right after that commit and before it dispatches Task 5.1. The value is immutable for the phase. `3b0a8310` is the commit the strategy read. It is not the phase base.
- Each role gets its own `role_base_sha` (the HEAD when it starts). The inner loop uses `npx vitest run --changed <role_base_sha>` in `dashboard/`, inside one heavy-run (measure-guard blocks a vitest run that names no file otherwise). A test that reads a content file with `fs` is not tracked by `--changed`, so the role names that file in the command (rows M3, H7).
- The orchestrator runs the full suite once at `phase_base_sha` in a `git archive` copy and saves the failing names in `measure/runs/primary_injector_20261001/baseline-project-tests-<sha8>.txt`. The working tree is shared and dirty, so a baseline taken in place is not reliable.

## 2. What each kind of test proves

| Kind | Examples | Proves | Does not prove |
|---|---|---|---|
| Live behavior, real SQL | rows N1 to N9, H1, H2, H6, H7 (PGlite with the monorepo table definitions) | The statements insert, update in place, delete only the article's rows, roll back, and verify. | The real production schema, Cloud SQL, bucket steps. |
| Live behavior, CLI | rows N10, N11, D1 to D9 (a subprocess of `tsx scripts/inject-lessons.ts`) | The text, exit codes, and the refusal that a person sees. | A write to a network database. |
| Live behavior, files | rows M1 to M13 (temporary folders, real bytes) | What the apply script writes and does not write. | Nothing about the 229 real files (Task 5.7 checks them). |
| Artifact (static) | rows N11, N13, H3, H4 (import lists, token scans); the closed file list; evidence greps | A structure rule holds: no bypass, one writer, no network. | Behavior. A static row always has a behavior row next to it. |
| Evidence run | Tasks 5.7, 5.8, 5.9 | The whole data set of 550 passes the same code path. | Production. |
| Live only, `[b]` | backup, bucket upload, Tutor clips, a real write, the app opening an article | Production fit. | Not run in this phase. Proof for them exists from C10 (read) and CNT-01 (one local write) only. |

A mock of the database client is not used for a new row. The existing mock rows (`inject-new-db.test.ts:272-406`) stay as regression. This closes the gap that the new path had only mock tests (A11 candidate, section 8).

## 3. Risk and applicability

| Phase | Risk | Why |
|---|---|---|
| Phase 4 (closed) | low | Plan text and evidence files only. No code change. |
| Phase 5 | high | It changes the production-write path (`injectNew`) and edits 229 package files that feed a later write (insert or update of 550 articles, delete of old question rows). A defect gives wrong rows in production that only a backup reverses. The PM asked for a light card, so Phase 5 uses a mutant gate and a real-SQL proof in place of extra review rounds. |

| Gate | Phase 5 | Reason |
|---|---|---|
| Security review | applies, narrow, inside the one review (Task 5.10) | S1 no secret in any output, S2 the rehearsal cannot reach a network database, S3 no CLI path past the approval check, S4 the apply script writes only `meta.replaces` inside the content root. |
| UX or API review | CLI contract only, inside the same review | Flags, exit codes, and output lines are rows (D1 to D9, M1, M12). There is no screen. |
| Adversarial round | does not apply as a separate round | The hostile cases are rows (N5, N6, N8, M6 to M10, D5, H3) and each has a mutant. |
| Browser review | does not apply | No UI changes. The check "the article opens in the app" belongs to the `[b]` real write. |

Per task risk: 5.2 high (the refactor of the write path), 5.4 medium (edits package files), 5.6 medium, 5.7 medium (229 files), 5.1, 5.3, 5.5, 5.8, 5.9 low.

## 4. Phase 4 closeout (no new test)

- The C10 claim is true (A5, A6). `rg -c ': matches' measure/runs/primary_injector_20261001/verify-new-c10-20261127.txt` prints `248`, and `rg -n 'Result: 248 match, 2 differ'` on the same file has 1 hit.
- No status says more than the evidence (A6). `rg -n 'resolved|fully solved|all (checks |tests )?pass' measure/tracks.md` has 0 hits on the lines of this track (the track note in `tracks.md` reads "dry runs and local copies only").

## 5. Phase 5

### 5.0 Architecture guardrails and changed-contract risks

- G-1. The approval check is one function, `approvalRefusal(pkg, { allowDraft })`, in `dashboard/lib/inject/new-run.ts`. `planNewLesson` calls it first. The script calls it before it reads the database URL or connects. The text `allowDraft` appears only in `new-run.ts` and `rehearse.ts` (row N11).
- G-2. The injector reads `primary_legacy_id_map` and never writes it (row N12). The cutover ETL owns it. A rebuilt article already has its map row. A new article has no old id.
- G-3. `deleteOthersNewSql` deletes by `article_id` only (row N8). The rows of another article stay.
- G-4. The rehearsal imports no `pg`, no `child_process`, no network module, reads no `process.env`, and has no `UPDATE` or `DELETE` text of its own (rows H3, H4). It writes through `writeNewLesson`, the same function as the real run (rows H4, N13).
- G-5. The apply script writes one key, `meta.replaces`, all or nothing, and never opens a path outside the content root (rows M4, M6, M9).
- G-6. Closed file list (plan, "Rules of this phase"). Acceptance runs `git diff --name-only <phase_base_sha>..HEAD` and expects 0 lines outside the list. `new-db.ts`, `legacy.ts`, `sql.ts`, `run.ts`, `verify-lessons.ts`, and the schema do not change.
- Changed contracts: (a) `injectNew` order of steps. Today: dry run, approval, env, connect, map read, plan, hash, backup, upload, write, verify, `recordInjection`. After: the same order, with the approval check, plan, and write moved into `new-run.ts`. Rows N5, N10, N13 pin it. (b) The dry-run text gains one last line and fixed insert ids. No script parses the dry-run text (`rg 'NOT APPROVED'` finds only the two print lines). (c) `meta.replaces` on 229 packages changes `appArticleId`, so `sample-legacy.ts:53` and `qa-packages.ts:84` now see an old id for them. The tags export keeps `legacy: null` until an injection (`lesson-package-tag-export.test.ts:69-73` pins it), so `tags.json` does not change (Task 5.7 checks).
- Known limits: PGlite must accept the array parameter of `$2::uuid[]` in `deleteOthersNewSql`. If it does not, the Red role stops and reports it to the orchestrator. It does not rewrite product SQL. The table definitions in `dashboard/lib/inject/rehearsal-schema.sql` are a copy. They can drift from the monorepo. The header names the monorepo commit, and the `[b]` real write is the live check.

### 5.1 Fixtures and doubles

- Packages: `fixturePackage()` from `dashboard/__tests__/fixtures/lesson-package-fixture.ts`, with the `withMedia()` pattern of `inject-new-db.test.ts:22-35`. A temporary content root (`fs.mkdtempSync`) holds the package files for the CLI and file rows.
- Database: `new PGlite()` in the test process, loaded with `dashboard/lib/inject/rehearsal-schema.sql` (6 tables of the monorepo and a stub `users` table). The Red role writes that file in Task 5.1. Green does not edit it. The test, the rehearsal, and the script share it.
- SQL spy: a wrapper object with `query(text, values)` that records the text and forwards to PGlite. It is a recorder, not a replacement.
- Canary: a connection URL that the test builds at run time from made-up parts: user `canary_user`, password `canary_pw_93f1`, host `127.0.0.1`, port `1`, database `canary_db`. The strategy file holds no literal URL. Port 1 refuses a connection, so a connect attempt shows as `ECONNREFUSED`.
- No test calls `gcloud`. No test reads a real environment variable URL.

### 5.2 Pair A: the new-database write path (Tasks 5.1, 5.2)

Signatures (Red may add fields and may not rename):

```ts
// dashboard/lib/inject/new-run.ts
export interface NewRunOptions { now: Date; allowDraft?: boolean; force?: boolean; hashExtra?: unknown; newId?: () => string }
export type NewLessonPlan =
  | { status: 'refused'; reason: 'not approved' }
  | { status: 'unchanged'; plan: IdPlan; rows: NewRows; hash: string }
  | { status: 'ready'; plan: IdPlan; rows: NewRows; hash: string; counts: { update: number; insert: number } };
export function approvalRefusal(pkg: LessonPackage, opts: { allowDraft?: boolean }): 'not approved' | undefined;
export async function planNewLesson(client: Queryable, pkg: LessonPackage, opts: NewRunOptions): Promise<NewLessonPlan>;
export async function writeNewLesson(client: Queryable, planned: Extract<NewLessonPlan, { status: 'ready' }>, now: Date): Promise<{ diffs: string[]; ids: KnownIds & { contentHash: string; injectedAt: string } }>;
```

`planNewLesson` issues no query when it refuses. Otherwise it only reads (the id map), then plans, builds the rows, and hashes. It throws the `planIds` error for an unknown old id (the text names the id and `legacy id map`) and the `newRows` error for a package that is not ready. `writeNewLesson` runs one transaction of `newStatements`, then `verifyNew`, and returns the differences and the ids for `recordInjection`.

Red command: `RED_TEST_COMMAND_A`. Each test loads the module with `await import('../lib/inject/new-run')` inside the test, so each RED row fails by itself (a file-level import error would show 0 tests, which is a vacuous red, A4).

| Row | Kind | What the test does | Falsified by |
|---|---|---|---|
| N1 | RED | Insert path. A package with no old id and no `replaces`: the test counts 1 article, 10 MCQ, 5 SAQ, 5 LAQ, 1 flashcard row for the new article with its own SELECTs. `verifyNew` returns `[]`. `articles.image` equals the new uuid. The map table has the same rows before and after. | M-A10, M-A16 |
| N2 | RED | Same-id rebuild. Seed an old article `U` (map `article:cOLD -> U`; 3 MCQ, 2 SAQ, 1 LAQ, 1 flashcard, each with a map row). The package has `meta.replaces = cOLD`. After the write: the `articles` count is unchanged; the id is still `U`; `created_at` equals the seed; `image` is `cOLD`; the title is the new one; the children are exactly 10, 5, 5, 1; no seeded child id is left; the map rows are unchanged; `verifyNew` returns `[]`. | M-A3, M-A6, M-A16 |
| N3 | RED | Second run. After N1, the second `planNewLesson` (with `db.new` from the first write) returns `unchanged`, and the spy saw 0 INSERT, UPDATE, DELETE. The row counts are equal. With `force: true` it writes in place: same ids, same counts, `updated_at` moves. | M-A7, M-A7b |
| N4 | RED | Update in place, and a verify that can fail. Edit one MCQ text and rerun with `db.new`: the row id is the same and the text is new. Then, one by one, a hand `UPDATE` of `articles.title`, `summary`, `sentences`, `translated_passage`, `image`, `ra_level`, and `multiple_choice_questions.correct_answer` makes `verifyNew` return exactly `<table>[<id>].<column> differs` (table driven). | M-A12 |
| N5 | RED | Refusal. `planNewLesson(spyClient, draftPkg, { now })` returns `{ status: 'refused', reason: 'not approved' }` and the spy saw 0 queries (not even a SELECT). With `allowDraft: true` it returns `ready`. `approval.lesson` approved with `approval.text` draft returns `ready`. `approval.lesson` draft with the five other parts approved returns `refused`. | M-A1, M-A2, M-A11 |
| N6 | RED | Unknown old id. `replaces = cMISSING` with no map row: the call rejects with a message that matches `/cMISSING.*legacy id map/`. The spy saw 0 INSERT, UPDATE, DELETE. The `articles` count is unchanged. | M-A4 |
| N7 | RED | Atomic write. Plan a ready lesson over a seeded old article, set `planned.rows.saq[1].order = 'x'` (a wrong type), and call `writeNewLesson`. It rejects. After it: the old title is still there, the old children are 3, 2, 1, 1, and no new child row exists. | M-A8 |
| N8 | RED | Delete scope. Seed a second, unrelated article `B` with children and map rows. Write the replaced article `A`. A full snapshot of the rows of `B` (all columns, ordered) is equal before and after. | M-A5 |
| N9 | RED | Columns the injector does not write. After an insert: `author_id` is NULL, `is_public` is false, `topic`, `sub_genre`, and `words` are NULL. The stub `users` table makes a written `''` fail on the foreign key. | M-A9 |
| N10 | PIN | CLI refusal. A subprocess runs `npx tsx scripts/inject-lessons.ts --target new --no-tutor --no-backup --no-upload <draft package>` with the canary in `NEW_DATABASE_URL`. Exit 1. Stderr holds `not approved`. Stdout and stderr hold none of `canary_user`, `canary_pw_93f1`, `127.0.0.1:1`, `ECONNREFUSED`. | M-A1b, M-A13 |
| N11 | PIN | No bypass. The CLI with `--allow-draft` exits 2 and prints the usage. A scan of every file under `dashboard/scripts/` and `dashboard/app/` finds 0 hits of `allowDraft`. | M-A14 |
| N12 | PIN | The map is read only. The text of every statement of `newStatements` (an insert plan and a replace plan) has no `primary_legacy_id_map`. In N1 and N2 the spy shows the map only in SELECT statements. | M-A10 |
| N13 | PIN | One writer. The import lines of `dashboard/scripts/inject-lessons.ts` (parsed from `import ... from` declarations, not by substring) name `planNewLesson`, `writeNewLesson`, and `approvalRefusal` from `../lib/inject/new-run`. The body of `injectNew` has no call of `applyStatements(` and none of `verifyNew(`. | M-A15 |

Green gate A: `GREEN_TEST_COMMAND_A` exit 0 and all RED rows pass; `REGRESSION_TESTS` exit 0 with 82 tests; lint exit 0. Closeout gate: the mutant gate. Green applies each mutant to a scratch copy, runs the named row, expects a failure, and reverts. Capture: `green-5-2-mutants-<sha8>.txt` with one line per mutant: `M-A<n> caught by N<m> (exit 1)`. A mutant that no row catches fails the gate.

| Mutant | Edit |
|---|---|
| M-A1 | `planNewLesson` returns `ready` for a draft package. |
| M-A1b | The script reads the URL and connects before it checks approval. |
| M-A2 | The check reads `approval.text` in place of `approval.lesson`. |
| M-A3 | `planIds` gives `insert` for a mapped old article (`new-db.ts:86-89` path). |
| M-A4 | An old id that the map does not know falls back to `insert` (the throw at `new-db.ts:88` is removed). |
| M-A5 | `deleteOthersNewSql` loses `"article_id" = $1`. |
| M-A6 | The 4 delete statements (`new-db.ts:269-272`) are removed. |
| M-A7 | The hash gets a changing value (a time or a random id) on each run. |
| M-A7b | `force` is ignored. |
| M-A8 | The transaction is removed: the statements run one by one with no BEGIN and no ROLLBACK. |
| M-A9 | `newRows` writes `author_id: ''`. |
| M-A10 | A new `INSERT INTO "primary_legacy_id_map"` for each inserted article. |
| M-A11 | `planNewLesson` reads the map before the approval check. |
| M-A12 | `compare` in `verifyNew` skips the `sentences` column. |
| M-A13 | The refusal text prints the value of the database variable. |
| M-A14 | `parseArgs` accepts `--allow-draft` and sets `allowDraft`. |
| M-A15 | `injectNew` keeps its own copy of the write path and does not call `writeNewLesson`. |
| M-A16 | `newStatements` skips the flashcard insert (or the SAQ inserts). |

### 5.3 Pair B: the rebuild link (Tasks 5.3, 5.4)

Behavior of `dashboard/scripts/apply-rebuild-map.ts` (exports `parseApplyArgs`, `planReplaces`, `main`):

- Options: `--map <path>`, `--content-root <path>`, `--inventory <path>`, `--write`. Defaults: `docs/content-plans/data/rebuild-map-levels-5-9.json`, `content/primary`, `docs/content-plans/data/legacy-levels-5-9-2026-10-08.json` (resolved from `REPO_ROOT`). Without `--write` the run changes nothing. An unknown option or a missing value gives `{ ok: false, message, usage }`, and `main` exits 2.
- Input shape of the map: `{ levels, map: [{ level, keepId, package }], newIds: [{ level, package }] }` (`RebuildMapJson` of `rebuild-map.ts`). A package id is `<book>/<lesson>`.
- `planReplaces(map, facts, inventoryIds)` returns `{ set, same, problems }`. A fact is `{ level, replaces?, dbLegacyId?, printedId? }`. `set` lists packages without `meta.replaces`. `same` lists packages whose `meta.replaces` equals the keep id.
- A problem is `{ key, subject }` with `key` in `conflict` (package has another `replaces`), `id-conflict` (`db.legacy.articleId` or `meta.printed.articleId` differs from the keep id), `missing-file`, `level` (`meta.raLevel` differs from the map level), `not-in-inventory`, `repeat-keep`, `repeat-package`, `bad-path` (the id does not match `^[a-z0-9][a-z0-9.-]*/[lb][0-9]+$`, or the resolved path leaves the content root), `not-covered` (the packages of `map` and `newIds` are not exactly the package files of the 16 level 5-9 book folders), `no-packages` (the map or the folders hold 0 packages).
- Output: each problem on stderr as `problem: <key>: <subject>`. The last stdout line is `APPLY mapped=<n> set=<n> same=<n> problems=<n> write=<true|false>`. Exit 0 with 0 problems, 1 with problems (nothing written), 2 for option or map read errors.
- `--write` with 0 problems: for each `set` entry, parse the raw JSON, set `meta.replaces`, write `JSON.stringify(obj, null, 2) + '\n'` to a temporary file, and rename it. All 550 files round-trip byte for byte, so the change per file is the `replaces` line plus the comma on the line before it (2 lines added, 1 deleted).

| Row | Kind | What the test does | Falsified by |
|---|---|---|---|
| M1 | RED | `parseApplyArgs` defaults are absolute paths; `--write` is a flag; an unknown flag and a missing value give `ok: false` with the usage; `main` exits 2 for both. | M-B8 |
| M2 | RED | `planReplaces` with 3 packages and a map of 2 rows: `set` has 2, `same` has 0, the third package gets no key. | M-B5, M-B8 |
| M3 | RED | The real files: `main` on the committed map and `content/primary` (dry run) prints `mapped=229`, `problems=0`, and `set + same` equal to 229. It never asserts `set=229`, because Task 5.7 changes that. The test file is named in the gate command (`--changed` does not track it). | M-B10 |
| M4 | RED | `--write` on 3 temporary packages: the parsed JSON of each edited file equals the old JSON plus `meta.replaces`. `approval` and `db` are deep-equal. The line diff is 2 added and 1 deleted. The unmapped file has the same sha256. | M-B3, M-B7 |
| M5 | RED | A second `--write`: stdout shows `set=0 same=2`, and the bytes and mtimes of all files are unchanged. | M-B6 |
| M6 | RED | A conflict (one package already has another `replaces`): exit 1, `problem: conflict: <package>`, and no file at all is written, also not the valid ones. | M-B1, M-B2 |
| M7 | RED | `id-conflict`: `db.legacy.articleId` or `meta.printed.articleId` differs from the keep id: exit 1, nothing written. | M-B2 |
| M8 | RED | Table driven, one case each: `missing-file`, `level`, `not-in-inventory`, `repeat-keep`, `repeat-package`. Each gives exit 1, the exact `problem: <key>: <subject>` line, and 0 files written. | M-B9 |
| M9 | RED | `bad-path`: `../outside/l01`, `bank-5/../../x`, an absolute path. Exit 1. A sentinel file outside the content root is not read and not written (same sha256). | M-B4 |
| M10 | RED | `not-covered`: the map lists 2 of 3 files on disk, or lists a file that is not there. Exit 1. | M-B10 |
| M11 | RED | `approval.lesson.status` is `draft` before and after, for every edited file (no approval change). | M-B3 |
| M12 | PIN | The last stdout line matches `^APPLY mapped=(\d+) set=(\d+) same=(\d+) problems=(\d+) write=(true\|false)$`, and the test compares the 4 integers with the values it computes from its own fixture (a labeled integer, not a bare digit). | M-B8 |
| M13 | RED | An empty content root, or a map with no rows: exit 1 with `problem: no-packages: <root or map>`, not exit 0. | M-B11 |

Green gate B: `GREEN_TEST_COMMAND_B` exit 0; `REGRESSION_TESTS` exit 0; lint exit 0. Closeout gate: mutants M-B1 to M-B11 each caught (`green-5-4-mutants-<sha8>.txt`).

| Mutant | Edit |
|---|---|
| M-B1 | The script writes each valid package before it finds a later problem. |
| M-B2 | The script overwrites a conflicting `meta.replaces`. |
| M-B3 | The script also sets or resets an approval value. |
| M-B4 | The path check is removed. |
| M-B5 | An unmapped package gets an empty `replaces`. |
| M-B6 | The script rewrites a file that already has the right value. |
| M-B7 | The writer uses 4 spaces. |
| M-B8 | A run without `--write` writes. |
| M-B9 | The level check is removed. |
| M-B10 | The coverage check is removed. |
| M-B11 | The run exits 0 when it finds 0 packages. |

### 5.4 Pair C: the dry run summary and the local rehearsal (Tasks 5.5, 5.6)

Dry run. The last stdout line of `--target new --dry-run` is exactly:

`SUMMARY packages=<n> approved=<n> draft=<n> workbook=<n> bank=<n> article_update=<n> article_insert=<n> rows_update=<n> rows_insert=<n> failed=<n>`

`packages` counts the files given. `failed` counts the files that gave no plan (a parse error or a package that is not ready). The other counts cover the planned packages. A run with `failed` above 0 exits 1. In a dry run, an insert row has the id `<new uuid>`. `--target legacy` prints no `SUMMARY` line.

Rehearsal. `dashboard/lib/inject/rehearse.ts` exports `rehearseNew(input)`, where `input` is `{ items: { id, pkg }[]; olds: { id, level, title }[]; map?; now; afterPass1?(db) }`. It creates a PGlite database, loads `rehearsal-schema.sql`, seeds each old article with 3 MCQ, 2 SAQ, 1 LAQ, 1 flashcard row and a map row for the article and each child, then runs 2 passes. A pass plans each package with `allowDraft: true`, writes it with `writeNewLesson`, and verifies it with `verifyPackageNew`. The in-memory package gets `db.new` after a write, so pass 2 skips it as unchanged. No package file changes. It returns the report lines:

```
REHEARSAL (PGlite in this process; not a production write; draft packages allowed)
PASS 1 packages=<n> written=<n> unchanged=<n> refused=<n> failed=<n> article_update=<n> article_insert=<n> verify_diffs=<n>
PASS 2 packages=<n> written=<n> unchanged=<n> refused=<n> failed=<n> article_update=<n> article_insert=<n> verify_diffs=<n>
DB articles=<n> seeded_old=<n> replaced=<n> untouched_old=<n> untouched_old_changed=<n> children_wrong=<n> old_children_left=<n> map_rows_before=<n> map_rows_after=<n> map_rows_changed=<n> created_at_changed=<n>
MAP mapped=<n> matched=<n> mismatch=<n>
```

`dashboard/scripts/rehearse-inject-new.ts` reads the 16 book folders, the inventory (271 old ids, levels, titles), and the map; prints those lines; and writes them to `--out` when given. Exit 0 when `failed`, `verify_diffs`, `untouched_old_changed`, `children_wrong`, `old_children_left`, `map_rows_changed`, `created_at_changed`, and `mismatch` are all 0. Exit 1 otherwise. Exit 2 for an option error or 0 packages.

| Row | Kind | What the test does | Falsified by |
|---|---|---|---|
| D1 | RED | Three temporary packages (draft workbook with `replaces`, approved bank, draft bank). The `SUMMARY` line equals the exact line the test computes from its fixture, including `rows_insert`, `failed=0`. | M-C1, M-C4 |
| D2 | RED | Two runs on the same files give byte-identical stdout. The stdout has 0 uuid-shaped strings for insert rows and has `<new uuid>`. | M-C2 |
| D3 | PIN | Each draft header line has `[NOT APPROVED: a real run refuses it]`; the approved one has not. The count of those lines equals `draft=` in `SUMMARY`. | M-C1 |
| D4 | RED | The replaced package header reads `(target new; update, bucket key <replaces id>)`. The others read `(target new; insert, bucket key <new uuid>)`. `SUMMARY` shows `article_update=1 article_insert=2`. | M-C7 |
| D5 | PIN | Canary URLs in `NEW_DATABASE_URL`, `LEGACY_DATABASE_URL`, `PRIMARY_V2_DATABASE_URL`, `DATABASE_URL`: stdout and stderr hold no canary string and 0 hits of `postgres(ql)?://`. A package titled `Lily's Password` still has its header line in the output, so a word filter would show. | M-C12 |
| D6 | PIN | A dry run writes nothing: sha256 of every file in the temporary root is unchanged and no `inject-log.jsonl` exists. | M-C3 |
| D7 | PIN | No file argument: exit 2 and the usage on stderr. A package that does not parse: exit 1, `failed=1` in `SUMMARY`, stderr names the package. | M-C11 |
| D8 | PIN | The fixture has Thai text in its `thai` part. Stdout and stderr hold 0 characters from U+0E00 to U+0E7F. | M-C13 |
| D9 | PIN | `--target legacy --dry-run` prints no `SUMMARY` line and keeps its header line shape. | M-C10 |
| H1 | RED | 4 fixture packages (2 with `replaces` that are seeded, 2 new) and 2 extra old articles. The lines equal `PASS 1 packages=4 written=4 unchanged=0 refused=0 failed=0 article_update=2 article_insert=2 verify_diffs=0` and `PASS 2 packages=4 written=0 unchanged=4 refused=0 failed=0 article_update=0 article_insert=0 verify_diffs=0`. | M-C7, M-C9 |
| H2 | RED | The test queries the database itself: 6 articles; the 2 replaced keep their ids and `created_at`; each package article has its exact child counts; no seeded child of a replaced article is left; the 2 extra old articles, their children, and all map rows are byte-equal to the seed. The `DB` line equals the values the test computes. | M-C7 |
| H3 | PIN | Static, after the comments are removed: the import declarations of `rehearse.ts` and `rehearse-inject-new.ts` name none of `pg`, `child_process`, `net`, `http`, `https`, `@google-cloud/*`. The two files have no `process.env`, no `gcloud`, no `fetch(`. | M-C5 |
| H4 | PIN | Static: `rehearse.ts` imports `planNewLesson` and `writeNewLesson` from `./new-run`, and has no `UPDATE` and no `DELETE` SQL text. | M-C6 |
| H5 | RED | The first report line equals the marker line. Draft packages are written (`refused=0`). | M-C1 |
| H6 | RED | The `afterPass1` hook changes `articles.title` of one package. Pass 2 shows `verify_diffs=1`, and the script path exits 1. | M-C8 |
| H7 | RED | Real data slice, with `content/primary` read by `fs` (named in the gate command): the first mapped workbook package, the first mapped bank package, and the first unmapped package, with `meta.replaces` set in memory from the committed map when it is absent, over the 271 old ids of the inventory. `written=3 failed=0 verify_diffs=0 article_update=2 article_insert=1`. This row gives the same answer before and after Task 5.7. | M-C7 |
| H8 | RED | 0 packages: `rehearseNew` rejects and the script exits 2. A package whose `replaces` is not in `olds`: `failed=1`, a line `failed: <id>: <message with 'legacy id map'>`, exit 1. | M-C11 |

Green gate C: `GREEN_TEST_COMMAND_C`, `REGRESSION_TESTS`, `PROJECT_TESTS`, `PROJECT_LINT`, `PROJECT_CHECKS` exit 0 (`PROJECT_TESTS` fails only on baseline names). Closeout gate: mutants M-C1 to M-C13 each caught (`green-5-6-mutants-<sha8>.txt`).

| Mutant | Edit |
|---|---|
| M-C1 | `draft` counts approved packages, or the rehearsal refuses a draft. |
| M-C2 | Random uuids return in the dry run. |
| M-C3 | The dry run calls `recordInjection` or writes a log line. |
| M-C4 | `SUMMARY` loses a label or changes the order. |
| M-C5 | `rehearse.ts` imports `pg`. |
| M-C6 | `rehearse.ts` writes its own `UPDATE`, or does not call `writeNewLesson`. |
| M-C7 | The rehearsal ignores `meta.replaces` (every package inserts). |
| M-C8 | The rehearsal skips the verify. |
| M-C9 | Pass 2 writes every package again. |
| M-C10 | `--target legacy` prints a `SUMMARY` line. |
| M-C11 | A run with 0 packages, or with a failed package, exits 0. |
| M-C12 | The dry run prints a database variable. |
| M-C13 | The dry run prints a `thai` string. |

### 5.5 Evidence runs (Tasks 5.7, 5.8, 5.9)

The orchestrator runs these checks on the evidence files. They are artifact checks of a live run. A label and an exact integer set each one (A3).

| Task | Command | Expected |
|---|---|---|
| 5.7 | `sed -n` of the 3 `APPLY` lines in `apply-rebuild-map-<yyyymmdd>.txt` | `APPLY mapped=229 set=229 same=0 problems=0 write=false`, then `... set=229 same=0 problems=0 write=true`, then `... set=0 same=229 problems=0 write=false` |
| 5.7 | `git diff --name-only -- content/primary \| wc -l`; `git diff --numstat -- content/primary \| awk '$1!=2\|\|$2!=1' \| wc -l`; `git diff --stat -- content/primary/tags.json \| wc -l` | `229`; `0`; `0` |
| 5.7 | For each of the 229 files, the JSON of `git show <base>:<path>` equals the new JSON once `meta.replaces` is removed; `meta.replaces` equals the map keep id | 229 of 229 (a labeled line `json_equal=229 replaces_equal=229`) |
| 5.8 | `tail -1 <file>` | `SUMMARY packages=550 approved=0 draft=550 workbook=154 bank=396 article_update=229 article_insert=321 rows_update=229 rows_insert=11871 failed=0` |
| 5.8 | `grep -c '^[a-z0-9.-]*/[lb][0-9]* "' <file>`; `grep -c 'NOT APPROVED' <file>`; `cmp <run1> <run2>` | `550`; `550`; exit 0 |
| 5.8, 5.9 | `grep -c -i -E 'postgres(ql)?://' <file>`; `grep -c -P '[\x{0E00}-\x{0E7F}]' <file>` | `0`; `0` (never filter on the bare word `password`: 9 lines of lesson text hold it) |
| 5.9 | the `PASS 1`, `PASS 2`, `DB`, `MAP` lines | As written in plan Task 5.9, with `map_rows_before` equal to `map_rows_after` |

The numbers follow from the data. 550 packages have 22 rows each (1 article, 10 MCQ, 5 SAQ, 5 LAQ, 1 flashcard), so 12100 rows. A replaced article updates only its article row (no `db.legacy`), so `rows_update` is 229 and `rows_insert` is 321 x 22 + 229 x 21 = 11871. The rehearsal holds 271 old articles and 321 new ones, so `articles=592`, and 271 - 229 = 42 old articles stay untouched.

### 5.6 Review and acceptance (Tasks 5.10, 5.11)

- One review, after Task 5.9, at the head. Model family other than Red and Green. It reads the diff, the 4 test files, and the evidence. It checks S1 to S4 and the CLI contract. It reports; it fixes nothing. A finding blocks only when it shows a wrong written row, a wrong deleted row, a wrong package edit, or a wrong refusal. Everything else goes to `measure/tech-debt.md`.
- Acceptance: the gates of the plan, the closed file list (`git diff --name-only <phase_base_sha>..HEAD`, 0 lines outside the list), `rg -n 'measure/tracks' <the 4 new test files>` with 0 hits (A9), and the evidence checks of section 5.5.

## 6. Intentionally red and the aggregate suite

- Between the Red commit and the Green commit of a pair, the new test file fails on purpose. The orchestrator does not run `PROJECT_TESTS` there. The Red gate runs only the named files.
- `PROJECT_TESTS` runs at the Green gate of pair C, at acceptance, and at closeout. At those points it must pass except for the names in the baseline file. A baseline failure belongs to another track. The role gate may exclude a failing test file only by name, and the acceptance report lists it.
- No test of this phase is left red on purpose at the end. A skipped test is a failure of the gate (`skipped` must be 0 in the new files).
- The 82 regression tests keep their numbers. If one needs a change, the Green role stops and asks. Nothing in this phase is expected to change them.

## 7. Anti-pattern coverage (`measure/anti-patterns.md`; A1 and A8 retired; the file ends at A10)

| Class | Phase 4 | Phase 5 defense and falsification |
|---|---|---|
| A2 consent-blind publish gate | not applicable | The class covers named case studies. Lessons name no subject. The publish gate here is `approval.lesson`. Rows N5, N10, M11, and D3 defend it. |
| A3 digit-only as a labeled count | the C10 check uses a label and an exact `248` | Every count in the evidence is a labeled integer (`SUMMARY`, `APPLY`, `PASS`, `DB`, `MAP`). The tests compare the integers with values computed from their own fixture (D1, H1, H2, M12). Mutant M-C4 removes a label and D1 fails. |
| A4 vacuous pass on nothing done | not applicable | Red rows fail by themselves (dynamic import in each test, `skipped` 0). A run with 0 packages exits non-zero (M13, D7, H8, mutants M-B11, M-C11). `written` and `failed` are both reported, so 550 counted with 3 failed cannot look green. |
| A5 false-claim text vs test reality | closing lines cite files; the C10 claim is checked | A task becomes `[x]` only with its capture file. No line says "all pass" unless the command exits 0. The orchestrator reruns the grep gates of section 5.5. |
| A6 registry-note overstatement | `tracks.md` must not say resolved | The track note says: dry run and local rehearsal only; the production write is not done. The rehearsal header says "not a production write; draft packages allowed" (H5). |
| A7 over-broad filter | the secret scan uses the connection-string pattern | No filter on a bare English word. The 9 lesson lines with `password` stay in the output and the scan counts only `postgres(ql)?://` and the canary. D5 keeps a title with that word in the output. The closed file list is an allowlist of paths, not a word filter. |
| A9 archived track path | not applicable | The new tests read `content/primary` and `docs/content-plans/data` only. `rg 'measure/tracks'` over them gives 0 hits (acceptance). |
| A10 generated-facts drift | not applicable | This project has no `measure/generated/` folder and no `doctor.sh`. |
| A11 | not in the catalog file | Candidate for the catalog: a SQL path that only mock clients test is not tested. The `--target new` path had that gap until this phase (`inject-new-db.test.ts:272-406` mock; `inject-integration.test.ts:17,33` legacy schema only). Guard: rows N1 to N9 run the new-schema SQL on PGlite. The strategy role does not edit `anti-patterns.md`; the audit role may promote it. |

## 8. Residual risks (not proven by this phase)

- The table definitions in `rehearsal-schema.sql` are a copy of the monorepo schema at one commit. A later monorepo migration can make them differ. The first real write is the live check.
- The rehearsal holds synthetic old rows (3 MCQ, 2 SAQ, 1 LAQ, 1 flashcard per article). Production rows differ: more questions, student answers with a text `question_id`, and Tutor manifests. The deletion of old child rows is therefore a `[b]` line.
- The bucket backup, the upload, the Tutor clips, and `verify-lessons.ts` itself are not run here. `verify-lessons.ts` is unchanged, and its function `verifyPackageNew` is the one the rehearsal calls.
- The hash in a real run includes the Tutor manifest (`hashExtra`). The rehearsal does not pass it, so the rehearsal hash differs from a real hash. The "unchanged on the second run" rule is the same code in both.
- The monorepo importer can insert a second article for the 28 workbook lessons that have no old id. This is a question for the monorepo side (plan `[b]` line and the PM message).

## 9. Brief for the Red role (Task 5.1)

Write `dashboard/__tests__/inject-new-run.test.ts` (rows N1 to N13) and `dashboard/lib/inject/rehearsal-schema.sql`. No product code. Use PGlite and the 6 monorepo tables (read `packages/db/src/schema/{content,questions,primary}.ts` and `packages/db/drizzle/0060_primary_legacy_id_map.sql` in `../reading-advantage-monorepo`; do not write there). Load the module under test with a dynamic import inside each test. Give the CLI rows the canary string. Stop and report if PGlite cannot take the array parameter of `$2::uuid[]`. Gate: `RED_TEST_COMMAND_A` exits 1, `failed` equals the count of RED rows, `skipped` is 0, rows N10 and N11 pass, eslint exits 0 on the test file.
