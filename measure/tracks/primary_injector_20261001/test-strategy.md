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

---

# Test strategy: Primary injector, Phase 6 (Thai-check pages for the 550 packages)

Track: `primary_injector_20261001`. Written 2026-12-08 by the strategy role at HEAD `160fd8d4`. PM order of 2026-12-08: one Thai-check page for each level, level 5 first; Daniel approves level by level; the pages never change an approval value; light card (light gates, one review at the end). The Phase 5 part above stays as it is.

Plan: `plan.md`, Phase 6. State evidence: `measure/runs/primary_injector_20261001/state-p6-20261208.txt`.

## 1. Base commit and capture point

- Each strategy commit has a subject that starts `measure(strategy): primary injector phase 6`. The first commit holds the plan, this part, the state file, and the first form of the log. The last commit with that subject holds the closed log with its `MEASURE_AGENT_RESULT` block.
- The orchestrator captures `phase_base_sha=$(git rev-parse HEAD)` right after the last commit with that subject, and before it dispatches Task 6.1. The value is immutable for the phase. `160fd8d4` is the commit that the strategy read. It is not the phase base.
- Each role gets its own `role_base_sha` (the HEAD when it starts). The inner loop is `npx vitest run --changed <role_base_sha>` in `dashboard/`, inside one heavy-run. A test that reads files with `fs` is not tracked by `--changed`, so the role names `__tests__/make-thai-check-page.test.ts` in the command.
- Baseline: the full suite passed at `7b0e9477` (261 files, 4741 tests, 0 failures). The 10 regression files hold 131 passing tests at `160fd8d4` (one heavy-run, 48 s). The baseline file of failing names is therefore empty. The orchestrator builds a new baseline only when the full suite fails at a gate.

## 2. What the data holds, and what the page shows

Read-only scan of the 550 packages at `160fd8d4`:

| Fact | Value |
|---|---|
| Thai text in the package | 3 paths only: `glossary[].thai` (6600), `thai.paragraphs[][].th` (20974), `thai.summary` (550) |
| Thai in questions, hints, answers, evidence, print set, activities, captions, overlays, tags, audio | 0 characters in 550 files |
| HTML or URL text inside text, glossary, or Thai | 0 files |
| Empty Thai string, or `thai.paragraphs` length different from `text.paragraphs` | 0 files |
| Rows: level 5, 6, 7, 8, 9 | 2267, 4735, 5022, 8003, 8097 (total 28124) |
| Page text, 3-column layout (estimate) | level 5 229000, level 6 496000, level 7 553000, level 8 916000, level 9 986000 characters |

Decision on the fields. A Thai check needs the 3 paths and the English that belongs to each one. It does not need the questions, the answers, the hints, the print set, the activities, the captions, the images, the audio, or the tags: they hold no Thai, and each extra row costs Daniel reading time. If a later package holds Thai in another path, the check of Task 6.3 step 4 does not see it. The scan in `state-p6-20261208.txt` is the proof for the 550 files of this phase.

Size. A Google Doc holds about 1.02 million characters at most. `drive-review` converts an `.html` file into a Google Doc. Levels 8 and 9 are above the guard of 800000 characters, so each of them is split into a workbook page (3 books) and a bank page. The 3-column table is the form that survives the conversion. CSS `flex` and `grid` do not.

## 3. Contracts

### 3.1 Module `dashboard/lib/thai-check/render.ts`

```ts
import type { LessonPackage } from '../lesson-package/schema';
export interface ThaiCheckPackage { id: string; pkg: LessonPackage }   // id = '<book>/<file stem>', for example 'quest-5/l01'
export interface ThaiCheckBook { id: string; packages: ThaiCheckPackage[] }   // packages in reading order
export interface ThaiCheckInput { title: string; date: string; rev: number; books: ThaiCheckBook[] }
export interface ThaiCheckGap { row: string; reason: 'empty-thai' | 'no-thai-paragraph' }
export interface ThaiCheckPage { html: string; books: number; packages: number; rows: number; gaps: ThaiCheckGap[]; chars: number; rowIds: string[] }
export function rowPrefix(packageId: string): string;
export function renderThaiCheck(input: ThaiCheckInput): ThaiCheckPage;
```

Red may add fields and may not rename. Behavior:

- `rowPrefix` joins a book code and a lesson code with `-`. The book code is the first letter of the book id in upper case plus the text after the first `-`. The lesson code is the file stem in upper case. `quest-5/l01` gives `Q5-L01`, `quest-6.1/l14` gives `Q6.1-L14`, `adventure-7.1/l03` gives `A7.1-L03`, and `bank-5/b001` gives `B5-B001`.
- Row ids: `<prefix>-T<n>` for the sentence pairs (n counts across the paragraphs of the package, from 1), `<prefix>-G<n>` for the glossary (from 1), and `<prefix>-SUM` for the summary.
- The function is pure. It reads no file, no clock, no environment variable, and no random value. It does not change its input. The packages and the books keep the input order.
- `rows` is the number of rows with an `id` attribute and equals `rowIds.length`. `chars` is the length of the text of `<body>` after the tags are removed and the 5 entities `&amp; &lt; &gt; &quot; &#39;` are decoded.
- The function throws an error that names the cause in 3 cases. Case 1: `books` is empty, or a book has 0 packages (`no packages`). Case 2: `date` is not `YYYY-MM-DD` with month 01 to 12 and day 01 to 31 (`date`). Case 3: `rev` is not a positive integer (`rev`).
- A gap is an empty or blank Thai string (`empty-thai`) or a text paragraph with no Thai pair (`no-thai-paragraph`). The row stays in the page, and the gap is in `gaps`.
- Escaping: `& < > " '` become `&amp; &lt; &gt; &quot; &#39;` in every text and every attribute value.

### 3.2 Markup (Red may add classes and attributes, and may not change the order of the elements or the cells)

```
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Thai check — {title} — {date} (rev {rev})</title>
<style>...</style></head><body>
<h1>Thai check — {title} — {date} (rev {rev})</h1>
<p class="intro">...</p>
<p class="note">Lessons: {packages}. Rows: {rows}. Gaps: {gaps}.</p>
<h2>{book id} — {k} lessons</h2>
<h3>{prefix} — {meta.title}</h3>
<table class="side">
<tr><th>ID</th><th>English</th><th>Thai — OK / change?</th></tr>
<tr class="part"><td colspan="3">Paragraph {i}</td></tr>
<tr id="{row id}"><td class="id">{row id}</td><td><pre>{English}</pre></td><td><pre>{Thai}</pre></td></tr>
<tr class="part"><td colspan="3">Glossary</td></tr>
<tr class="part"><td colspan="3">Summary</td></tr>
</table>
</body></html>
```

- Sentence row: English cell = `pair.en`, Thai cell = `pair.th`. Glossary row: English cell = `{word} ({pos})`, a newline, `{definition}`, a newline, `Example: {example}`; Thai cell = the Thai gloss. Summary row: English cell = `text.summary`, Thai cell = `thai.summary`. A gap: the Thai cell reads `[MISSING: no Thai text]`. A paragraph with no Thai pair: one row `<prefix>-T<n>` with the English paragraph and the gap text.
- Intro paragraph (exact text): `Check the Thai text of each lesson below. Each row has an ID, the English, and the Thai. Reply in the Tasks item. Write All OK, or write the ID and the fix for each row to change. The approval of this level follows your word.`
- Style block: a Thai-capable font stack as in the reference pages (`"Noto Sans Thai","TH Sarabun New",Tahoma,sans-serif`), no `@font-face`, no `@import`, no `url(`, no `flex`, no `grid`. The page has no `<script>`, `<link>`, `<img>`, `<iframe>`, `src=`, or `href=`. The page ends with `</html>` and a newline.

### 3.3 CLI `dashboard/scripts/make-thai-check-page.ts`

It follows `apply-rebuild-map.ts`: `parseThaiCheckArgs(argv)`, `levelBooks(level)`, `main(argv, deps?: { repoRoot?: string }): number`, and `process.exitCode = main(process.argv.slice(2))` under the `import.meta.url` guard. The `deps` value is a test seam. The CLI reads no environment variable.

- Options: `--level <5|6|7|8|9>` or one or more `--book <id>` (exactly one of the two forms); `--date <YYYY-MM-DD>` (required); `--out <folder>` (required); `--rev <n>` (default 1); `--content-root <path>` (default `<REPO_ROOT>/content/primary`, absolute); `--max-chars <n>` (default 800000). An unknown option, a missing value, or a bad value gives `{ ok: false, message, usage }`, and `main` exits 2.
- `levelBooks(level)` returns the books of `LEVEL_BOOKS[level]` and then `bank-<level>`: level 5 `quest-5, bank-5`; level 6 `quest-6.1, quest-6.2, bank-6`; level 7 `adventure-7.1, adventure-7.2, bank-7`; level 8 `adventure-8.1, adventure-8.2, adventure-8.3, bank-8`; level 9 `adventure-9.1, adventure-9.2, adventure-9.3, bank-9`. It throws for another level.
- Order of the steps: options, the rule for `--out`, read the books, parse failures, render, gaps, size, write.
- Rule for `--out`: the real path of the folder (the real path of its deepest existing parent plus the rest) is not the repository root and is not inside it. The test compares path segments, not a string prefix. The folder is created when it does not exist.
- Reading: `loadPackageFolder(<root>/<book>)`, which gives lesson-number order. A folder that is missing or holds 0 `*.json` files stops with exit 2 and `missing book: <id>`.
- File name: `<date>-primary-<scope>-thai-check-rev<rev>.html`. The scope is `level-<n>` or the book ids joined with `+`. The title input is `Primary Advantage level <n>` or `Primary Advantage <book ids joined with ", ">`. The file is UTF-8 without BOM.
- Output and exit codes:

| Case | Exit | stdout | stderr | File |
|---|---|---|---|---|
| Page written | 0 | `WROTE <absolute path> sha256=<64 hex> bytes=<n>`, then the last line `PAGE level=<n> books=<b> packages=<p> rows=<r> gaps=0 chars=<c>` (with `--book`: `PAGE book=<ids joined with ,> books=...`) | none | 1 |
| Gaps above 0 | 1 | the `PAGE` line with `gaps=<g>` | one line `gap: <row id>: <reason>` for each gap | none |
| A package does not parse | 1 | none | one line `failed: <book>/<stem>` for each file | none |
| Page above `--max-chars` | 1 | the `PAGE` line | `too large: chars=<c> max=<m>; split the page with --book` | none |
| Option error, missing book, bad `--out` | 2 | none | the message and the usage | none |

- No line holds package text. stdout and stderr hold ids, counts, paths, and the sha256 only. The CLI writes the page file only. It never opens a package file for writing, and it reads no approval value.

## 4. Risk and applicability

| Phase | Risk | Why |
|---|---|---|
| Phase 6 | medium | No database, no deletion, no approval value. A page that hides or garbles a Thai row gives Daniel false assurance on text that nobody saw, and the approval step then writes it as approved. The independent verifier (section 7) is the defense. The approval step edits 50 to 150 package files (section 8). |

Task risk: 6.1 low, 6.2 medium, 6.3 medium, 6.5 to 6.8 medium, 6.9 low, 6.10 low, 6.11 low. The run tasks are medium because the upload is outward-facing and the page is the evidence for a Thai gate.

| Gate | Phase 6 | Reason |
|---|---|---|
| Security review | applies, narrow, inside Task 6.9 | S1 every string is escaped and the page has no script (TR5, TR6); S2 the CLI writes the page file only and refuses a folder inside the repository (TC8, TC9); S3 no network, no environment variable, no secret (TC13); S4 no path writes an approval value or a package file (TR9, TC9, TC13). |
| UX or API review | applies, inside Task 6.9 | The CLI contract (flags, exit codes, output lines: TC1 to TC14) and the form of the page for Daniel (intro, ids, columns, gap cell: TR12). |
| Adversarial round | does not apply as a separate round | The hostile cases are rows (TR5, TR8, TC5 to TC9, TC13), and each has a mutant. |
| Browser review | applies once, small, in Task 6.3 step 7 | One look at the real page in a browser: 3 columns, Thai glyphs, no empty boxes. No role is added. |

## 5. Fixtures and doubles

- Packages: each test file holds its own builder, about 40 lines, with ASCII text only (`EN-1`, `TH-1`, `GL-word`). The builder output passes `LessonPackageSchema.parse`. There is no shared fixture file. A test never imports `__tests__/fixtures/lesson-package-fixture.ts` (it holds 10 lines with Thai) and never reads `content/primary`.
- Text with a non-ASCII character that is not Thai: `é`, `—`, `’`, `€`, and one emoji written as an escape (`\u{1F600}`). This text is for the encoding row (TC11). No character of U+0E00 to U+0E7F sits in any test file.
- Temporary folders: `fs.mkdtempSync(path.join(os.tmpdir(), 'thai-check-'))` for a content root, an out folder, and a fake repository root (the `deps.repoRoot` seam). A sibling folder `<fake root>-sibling` and a symlink into the fake root serve the row TC8. `afterEach` removes them.
- Console: `vi.spyOn(console, 'log')` and `vi.spyOn(console, 'error')`, as the test of `apply-rebuild-map.ts` does.
- One subprocess row (TC14) runs the script with `tsx`.
- No test calls `gws`, `gcloud`, or the network. No test reads an environment variable.

## 6. Pair D: rows and mutants (Tasks 6.1, 6.2)

Red command: `RED_TEST_COMMAND_D`. Each test loads its module with `await import('../lib/thai-check/render')` or `await import('../scripts/make-thai-check-page')` inside the test. A static row first asserts that its file exists and has bytes. At the Red gate every test fails by itself: `failed` equals the number of tests, `passed` is 0, `skipped` is 0 (A4). Table-driven cases are one test.

### 6.1 Render rows (`dashboard/__tests__/thai-check-render.test.ts`)

| Row | Kind | What the test does | Falsified by |
|---|---|---|---|
| TR1 | RED | A package with 2 paragraphs (2 and 1 pairs), 2 glossary entries, and a summary. The rows are `T1, T2, T3, G1, G2, SUM` in this order. Each is `<tr id>` with the id cell, the English cell, and the Thai cell. English markers sit only in the English cell, and Thai markers only in the Thai cell. The glossary English cell holds the word, the part of speech, the definition, and the example in the form of section 3.2. The part rows `Paragraph 1`, `Paragraph 2`, `Glossary`, `Summary` appear once each, in order. `rows` is 6. | M-D1, M-D2, M-D3, M-D4 |
| TR2 | RED | Three packages in two books. `books`, `packages`, `rows`, `gaps`, `rowIds.length`, and `chars` equal the values that the test computes from its own fixture. The test computes `chars` with its own tag strip and entity decode. | M-D4 |
| TR3 | RED | Order. The input has book `b` before book `a`, lesson `l10` before `l02`, and 3 paragraphs. The page keeps the input order for books, packages, paragraphs, and sentences. | M-D5, M-D6 |
| TR4 | RED | Row ids. Each id matches its pattern (`^[A-Z][0-9.]*-[LB][0-9]+-(T[0-9]+\|G[0-9]+\|SUM)$`). The ids are unique over 2 books of 2 lessons with the same numbers. The numbers run across the paragraphs of a package. A package added at the end of the input changes no earlier id and no earlier row. `rowPrefix` returns the 4 values of section 3.1 and `bank-9/b108` gives `B9-B108`. | M-D7, M-D8, M-D9 |
| TR5 | RED | Escaping. The strings `<b>x</b>`, `&amp;`, `"q"`, `'s'`, `</td><script>alert(1)</script>`, and `</pre>` sit in the English, the Thai, every glossary field, both summaries, the lesson title, the book id, the package id, and the title input. The output holds 0 `<script` and 0 raw `<b>`. Each string, decoded with the test's own decoder for the 5 entities, equals the original. `&amp;` becomes `&amp;amp;`. The count of `<tr id="[^"]*">` equals `rows`. | M-D10, M-D11, M-D12, M-D13 |
| TR6 | PIN | Self-contained page. The output holds 0 hits of `https?://`, `<script`, `<link`, `<img`, `<iframe`, `<object`, `<embed`, ` src=`, `href=`, `url\(`, `@import`, and `@font-face`. The style block holds `Noto Sans Thai`, `TH Sarabun New`, `Tahoma`, and `sans-serif`, and holds no `flex` and no `grid`. The count of `<table` equals `packages`. A package whose text holds the bare words `link`, `script`, `flex`, `url`, and `grid` still renders, and the scan finds 0 hits, because it matches tags and attributes and not bare words (A7). | M-D14, M-D15, M-D16, M-D17 |
| TR7 | RED | Same input, same bytes: two calls give equal `html`. A deep-frozen input renders without an error. The date string `\d{4}-\d{2}-\d{2}` appears exactly twice (the title and the h1). The source of `render.ts` (static, after the file-exists assert) has 0 hits of `new Date`, `Date.now`, `Math.random`, `randomUUID`, `performance.now`, `process.env`, `toLocale`, and `Intl.`. | M-D9, M-D18, M-D19 |
| TR8 | RED | Gaps, one table-driven test: (a) `th: ''`; (b) `th: '   '`; (c) a glossary `thai: ''`; (d) `thai.summary: ''`; (e) `thai.paragraphs` holds 1 paragraph for 2 text paragraphs; (f) a paragraph with `[]` pairs. In each case the function does not throw, the lesson heading and all other rows stay, the gap row shows `[MISSING: no Thai text]` in the Thai cell, `gaps` holds exactly the expected `{ row, reason }` entries, and `rows` counts the gap row. | M-D20, M-D21, M-D22, M-D23 |
| TR9 | PIN | Approval-blind. The same packages with all approval parts `draft`, all `approved`, a mix, and filled `db` ids give byte-equal `html`. The import lines of `render.ts` name none of `store`, `fs`, `path`, `child_process`, `net`, `http`, `https`, `pg`. The file has 0 hits of `approval`. | M-D24 |
| TR10 | RED | Repeated text. The same pair twice in one lesson, and across two paragraphs, gives 2 rows with 2 ids. A glossary entry that repeats gives 2 rows. | M-D25 |
| TR11 | RED | Nothing to show. `books: []`, a book with `packages: []`, a date in the forms `2026-1-5`, `20261205`, `2026-13-01`, `2026-12-32`, and a rev of `0`, `-1`, `1.5`, or `'1'` each throw an error that names the cause (`no packages`, `date`, `rev`). No partial `html` comes back. | M-D26 |
| TR12 | RED | The text for Daniel. The h1 holds the title, the date, and `(rev 2)` for rev 2. One `<h2>` per book holds the book id and the lesson count. One `<h3>` per package holds the prefix and the escaped title. The intro holds `All OK` and `Tasks item`. Each table has the header row `ID`, `English`, `Thai — OK / change?` once, and the prompt `OK / change?` appears nowhere else. The output for an ASCII fixture holds 0 characters of U+0E00 to U+0E7F, so no Thai literal sits in `render.ts`. | M-D27, M-D28 |

### 6.2 CLI rows (`dashboard/__tests__/make-thai-check-page.test.ts`)

| Row | Kind | What the test does | Falsified by |
|---|---|---|---|
| TC1 | RED | Arguments. Valid forms parse. Defaults: `contentRoot` is absolute, `rev` is 1, `maxChars` is 800000. Exactly one of `--level` and `--book`. `--level` accepts 5 to 9 only (4, 10, `x`, `5.5` fail). `--book` repeats and keeps its order, and rejects `../x`, `a/b`, and `.x`. `--date` is required and must be a real form. `--out` is required. `--rev` and `--max-chars` are positive integers. An unknown flag or a missing value gives `ok: false` with `message` and `usage`, and `main` returns 2 with the text on stderr and nothing on stdout. `levelBooks` returns the 5 exact lists of section 3.3 and throws for 4 and 10. | M-D29, M-D30, M-D31, M-D32 |
| TC2 | RED | Level page. A temporary root holds `quest-5` (`l01`, `l02`) and `bank-5` (`b001`, `b002`). `main` returns 0. The out folder holds exactly one file, `2026-12-08-primary-level-5-thai-check-rev1.html`. The `WROTE` line holds the real sha256 and the real size of the file. The last stdout line is exactly `PAGE level=5 books=2 packages=4 rows=<n> gaps=0 chars=<n>`, and the integers equal the values that the test computes from its fixture and from the file. The row order in the file is `quest-5` l01, l02, then `bank-5` b001, b002. | M-D32, M-D44, M-D45 |
| TC3 | RED | Level books. Levels 6, 7, 8, and 9, with one package in each book: `books=3`, `3`, `4`, `4`, and the order of the `<h2>` lines equals `levelBooks`. | M-D32 |
| TC4 | RED | `--book`. `--book quest-5` gives `PAGE book=quest-5 books=1 ...` and the file `...-primary-quest-5-thai-check-rev1.html`. `--book quest-5 --book bank-5` gives one page in that order, `PAGE book=quest-5,bank-5 books=2 ...`, and the file name with `quest-5+bank-5`. `--rev 2` gives `rev2` in the name and `(rev 2)` in the title. | M-D32 |
| TC5 | RED | Gaps. A root of 3 packages with one `th: ''`: exit 1, the last stdout line is `PAGE ... gaps=1 ...`, stderr holds `gap: <row id>: empty-thai`, and the out folder holds 0 files. | M-D33 |
| TC6 | RED | Parse failure. One valid file, one broken JSON file, and one JSON file that fails the schema: exit 1, stderr holds one `failed: quest-5/<stem>` line for each bad file, stdout is empty, and the out folder holds 0 files. | M-D34 |
| TC7 | RED | Nothing found. `--level 5` with no `bank-5` folder; an empty `quest-5` folder; `--book nope`: exit 2, stderr holds `missing book: <id>`, and no file is written. | M-D35 |
| TC8 | PIN | The rule for `--out`. These folders give exit 2, a message about the repository, and no created folder: an absolute path inside the fake root, a relative path that resolves inside it, `<fake root>/content/primary`, and a path through a symlink that points into it. The check runs before any read, so a missing content root with an `--out` inside the repository still gives the message about the repository. A sibling `<fake root>-sibling` and a temporary folder outside work. A folder that does not exist (2 levels deep) is created. | M-D36, M-D37 |
| TC9 | PIN | The page file only. The sha256 of every file under the content root is unchanged after a run. The same packages with all approval parts `draft` and with all `approved` give the same page sha256. The out folder holds exactly one file and no temporary file. No new file appears in the content root, the fake root, or the working directory. | M-D38 |
| TC10 | RED | Same bytes. Two runs with the same arguments into two folders give the same sha256. A second run into the same folder leaves one file with the same sha256. A change of `--rev` changes the file name and the title and nothing else. | M-D9, M-D18 |
| TC11 | RED | Encoding. A package with `é`, `—`, `’`, `€`, and the emoji in its Thai markers. The file decodes with a fatal `TextDecoder` to a string that holds each one. The first bytes are not `EF BB BF`, and the text starts with `<!DOCTYPE html>`. The file holds `<meta charset="utf-8">`. The bytes of `é` in the file are `C3 A9`. | M-D39 |
| TC12 | RED | Size guard. With `--max-chars` one below `chars`: exit 1, the last stdout line is the `PAGE` line, stderr holds `too large: chars=<c> max=<m>` and the text `--book`, and no file is written. With `--max-chars` equal to `chars`: exit 0. The default limit passes the small fixture. The test computes `chars` from the written file with its own strip. | M-D40 |
| TC13 | PIN | Output discipline. The stdout and stderr of every run above (written, gaps, parse failure, too large, missing book) hold none of the markers `EN-` and `TH-` and none of the hostile strings. Static scan of `make-thai-check-page.ts`, after the comments are removed: the import lines name none of `pg`, `child_process`, `net`, `http`, `https`, `@google-cloud/*`, `../lesson-package/store`, and `../inject/*`; the file has no `process.env`, no `fetch(`, no `gcloud`, no `gws`, no `approveBook`, 0 hits of `approval`, and 0 Thai characters. | M-D41, M-D43 |
| TC14 | PIN | Subprocess. `tsx scripts/make-thai-check-page.ts` as a child process: no argument gives exit 2 and the usage on stderr; a temporary root gives exit 0 and the last stdout line is the `PAGE` line; a root with a gap gives exit 1. | M-D42 |

Green gate D: `GREEN_TEST_COMMAND_D` exit 0 and every row passes; `REGRESSION_TESTS` exit 0 with 131 tests; `PROJECT_LINT` exit 0. Closeout gate: the mutant gate. Green applies each mutant to a scratch copy, runs the named row, expects a failure, and reverts. Capture `green-6-2-mutants-<sha8>.txt` with one line `M-D<n> caught by <row> (exit 1)` for each mutant. A mutant that no row catches fails the gate.

| Mutant | Edit |
|---|---|
| M-D1 | The English and Thai cells of a sentence row, or of the summary row, are swapped. |
| M-D2 | The glossary row loses the Thai gloss, the example, or the part of speech. |
| M-D3 | The summary row is not written. |
| M-D4 | `rows` counts the sentence rows only. |
| M-D5 | The packages are sorted by id. |
| M-D6 | The paragraphs, or the sentences of a paragraph, are in reverse order. |
| M-D7 | The sentence number restarts in each paragraph. |
| M-D8 | One counter numbers the rows of the whole page. |
| M-D9 | A row id gets a random or time part. |
| M-D10 | `<` is not escaped. |
| M-D11 | `&` is escaped after the other characters (double escape), or not at all. |
| M-D12 | `"` is not escaped in the `id` attribute. |
| M-D13 | Only the English side is escaped. |
| M-D14 | A `<link rel="stylesheet" href="https://...">` or an `@import` is added. |
| M-D15 | A `<script>` is added. |
| M-D16 | The layout uses `display:flex` in place of a table. |
| M-D17 | The font stack loses `Noto Sans Thai`. |
| M-D18 | A timestamp from `new Date()` is added to the note. |
| M-D19 | The render sorts or edits its input arrays in place. |
| M-D20 | A package with a missing Thai field is dropped from the page. |
| M-D21 | A gap is not counted in `gaps`. |
| M-D22 | The empty test has no `trim()`. |
| M-D23 | A paragraph with no Thai pair gives no row and no gap. |
| M-D24 | The page shows or uses an approval value. |
| M-D25 | Repeated sentences are merged into one row. |
| M-D26 | An empty input gives an empty page and no error. |
| M-D27 | The intro paragraph is removed. |
| M-D28 | A Thai label (a literal Thai word) is added to the page. |
| M-D29 | `--level 4` (or 10) is accepted. |
| M-D30 | `--level` and `--book` are both accepted. |
| M-D31 | `--date` is not checked. |
| M-D32 | `levelBooks` lists the bank before the workbook books, or leaves out the second workbook book. |
| M-D33 | A gap gives exit 0, or the page is written when `gaps` is above 0. |
| M-D34 | A package that does not parse is skipped. |
| M-D35 | A missing book folder is skipped, or a run with 0 packages exits 0. |
| M-D36 | An `--out` inside the repository is accepted. |
| M-D37 | The repository test is a string-prefix test, or ignores a symlink or `..`. |
| M-D38 | The CLI writes into the content root, or leaves a second file in `--out`. |
| M-D39 | The page is written as latin1, or with a BOM. |
| M-D40 | The size guard is removed, or it compares the length of the whole HTML. |
| M-D41 | An error or gap line prints package text. |
| M-D42 | The main guard is broken, and the script runs nothing. |
| M-D43 | The CLI imports the store or reads `process.env`. |
| M-D44 | The `PAGE` line loses a label or changes the order. |
| M-D45 | The `WROTE` line prints the sha256 or the size of other data. |

## 7. Evidence runs (Tasks 6.3, 6.5 to 6.8)

The synthetic rows cannot prove the Thai bytes (A11 candidate). A run task proves them on the real packages, with a verifier that shares no code with the generator.

### 7.1 The verifier `measure/runs/primary_injector_20261001/verify-thai-check.py`

The first run task (6.3) writes it. Python 3 standard library only (`argparse`, `json`, `re`, `html`, `glob`, `os`, `sys`). Run it with `python3 -I`. It never prints package text: it prints labeled integers and file names only.

- Arguments: `--page <html file>` (once per page), `--books <id,id,...>` (the books of that page, in order), `--root <content root>`, and `--export <plain-text export of the Drive doc>` (optional).
- It reads each package file with `json`. It orders a book by `meta.number`. It builds the expected rows: `T<n>` (`th.paragraphs` pairs, `en` and `th`), `G<n>` (English cell `{word} ({pos})`, newline, `{definition}`, newline, `Example: {example}`; Thai cell `thai`), and `SUM`. The prefix follows section 3.1.
- It reads the page rows with the pattern `<tr id="([^"]*)"><td class="id">([^<]*)</td><td><pre>(.*?)</pre></td><td><pre>(.*?)</pre></td></tr>` (dot matches newline) and applies `html.unescape` to each cell.
- Output lines (all integers are labeled):

```
VERIFY page=<file name> books=<id,id,...>
EXPECTED packages=<n> sentence_rows=<n> glossary_rows=<n> summary_rows=<n> rows=<n>
FOUND rows=<n> duplicate_ids=<n> order_wrong=<n>
MATCH id=<n> en=<n> th=<n> mismatch=<n>
CHARSET th_cells=<n> th_cells_with_thai=<n> en_cells_with_thai=<n> id_cells_with_thai=<n> missing_markers=<n>
SELF_CONTAINED external_refs=<n> script_tags=<n> link_tags=<n> img_tags=<n>
UTF8 valid=<0|1> bom=<0|1> doctype_first=<0|1>
EXPORT distinct_ids=<n> duplicate_ids=<n> en_found=<n> th_found=<n>
```

The `EXPORT` line appears only with `--export`. A string counts as found when its text, with each run of white space made into one space, sits in the export text made the same way. The exit code is 0 only when every pair below holds, and 1 otherwise.

### 7.2 Expected values

Level 5, one page (`--books quest-5,bank-5`):

```
EXPECTED packages=50 sentence_rows=1617 glossary_rows=600 summary_rows=50 rows=2267
FOUND rows=2267 duplicate_ids=0 order_wrong=0
MATCH id=2267 en=2267 th=2267 mismatch=0
CHARSET th_cells=2267 th_cells_with_thai=2267 en_cells_with_thai=0 id_cells_with_thai=0 missing_markers=0
SELF_CONTAINED external_refs=0 script_tags=0 link_tags=0 img_tags=0
UTF8 valid=1 bom=0 doctype_first=1
EXPORT distinct_ids=2267 duplicate_ids=0 en_found=2267 th_found=2267
```

Other levels (the numbers come from `state-p6-20261208.txt`):

| Level | Pages (`--books`) | packages | sentence rows | glossary rows | summary rows | rows |
|---|---|---|---|---|---|---|
| 6 | `quest-6.1,quest-6.2,bank-6` | 100 | 3435 | 1200 | 100 | 4735 |
| 7 | `adventure-7.1,adventure-7.2,bank-7` | 100 | 3722 | 1200 | 100 | 5022 |
| 8 | `adventure-8.1,adventure-8.2,adventure-8.3` and `bank-8` | 42 and 108 | 6053 in all | 1800 in all | 150 in all | 2315 and 5688 (8003) |
| 9 | `adventure-9.1,adventure-9.2,adventure-9.3` and `bank-9` | 42 and 108 | 6147 in all | 1800 in all | 150 in all | 2369 and 5728 (8097) |

### 7.3 Checks of a run task

| Step | Command or action | Expected |
|---|---|---|
| Source | `git status --porcelain -- content/primary/<books>`; `git rev-parse HEAD` | 0 lines; the sha goes into `MANIFEST.txt` |
| Generate | `npx tsx scripts/make-thai-check-page.ts --level <n> --date <yyyy-mm-dd> --rev 1 --out ~/Desktop/handoff/thai-check/level-<n>` | exit 0; last line `PAGE level=<n> books=<b> packages=<p> rows=<r> gaps=0 chars=<c>` with the numbers of the tables; `chars` below 800000 |
| Repeat | the same command into a scratch folder outside the repository; `cmp` of the two pages | exit 0 |
| Verify | `python3 -I measure/runs/primary_injector_20261001/verify-thai-check.py --page <file> --books <list> --root content/primary` | the lines of section 7.2, exit 0 |
| Hand-off | `MANIFEST.txt` (source repo, path, commit, the exact command line, date, sender, the page with its sha256) and `README.md` (how to reply; counts; no Thai) | `sha256sum -c MANIFEST.txt` exits 0 |
| Upload | `drive-review "Primary level <n> Thai check" <file>` (path `~/Desktop/advantage-pr/scripts/jobs/drive-review`; run it in the folder of the file) | one folder link and one doc link |
| Drive type | `gws drive files get` with `fields` `id,name,mimeType,webViewLink` | `mimeType` is `application/vnd.google-apps.document` |
| Drive text | `gws drive files export` with `mimeType` `text/plain`, saved in the working folder (`gws` refused a path outside the working folder for an upload on 2026-10-30), then the verifier with `--export` | the `EXPORT` line of section 7.2 |
| Look | the page file in a browser | the evidence line `LOOK pages_opened=1 columns=3 tofu=0` |
| No edit | `git status --porcelain -- content` | 0 lines |
| Evidence | `grep -c -P '[\x{0E00}-\x{0E7F}]' <evidence>`; `grep -c -i -E 'postgres(ql)?://' <evidence>` | `0`; `0` |

If the conversion fails or the `EXPORT` line differs, the role splits the page with `--book` and checks each page. Evidence file: `measure/runs/primary_injector_20261001/thai-check-level-<n>-<yyyymmdd>.txt`. It holds the `PAGE` line, the 7 verifier lines for each page, `SHA256 <hex> <file name>`, the `DRIVE` lines (folder link, doc link, `mimeType`), and the `LOOK` line. It holds no package text.

## 8. The approval step after Daniel's word

The orchestrator runs this step for each level after the `[b]` line of that level has Daniel's word `All OK`. The pages never run it.

1. Rebuild each page of the level with the command line in `MANIFEST.txt`, into a scratch folder outside the repository. `cmp` with the uploaded file exits 0. If it does not, the packages changed after Daniel saw the page: stop, build `--rev <n+1>`, and show it to Daniel first.
2. If Daniel sent fixes, this step waits. A Claude role changes only `thai.paragraphs[][].th`, `thai.summary`, and `glossary[].thai` of the named rows, builds the page again with the next `--rev`, and uploads it. Daniel's word on that page starts this step.
3. For each book of the level, in the page order: `POST /api/packages/<book>/approve-all`, or `approveBook`. The result is `approved=<packages of the book> skipped=0`.
4. Checks: `git diff --name-only -- content/primary | wc -l` equals the package count of the level (50 for level 5). For each changed file, the JSON equals the base JSON once the `approval` key is removed from both. After Phase 8 this check permits no non-approval change in a package: no key is excepted. In the new file all 6 parts have `status` `approved` and the date of the day. `content/primary/tags.json` and each `db` key are unchanged. The role restores a file that fails with `git checkout -- <file>`.
5. Rebuild the page again with the same arguments. `cmp` exits 0, because the page is approval-blind.
6. Commit the package files with explicit paths. The subject starts `content(primary): level <n> approved after Daniel's Thai word`. The body names Daniel's Task id and the sha256 of each page. The `[b]` line becomes `[x]` with `approved_books=<list> approved=<n> skipped=0 page_sha256=<hex> task=<id>`.
7. No injector run and no database write follow. The first real write stays a separate `[b]` line of Phase 5.

## 9. Review and acceptance (Tasks 6.9, 6.10)

- One review at the head after Task 6.3, by a model family other than the Red and Green families. It reads the diff, the 2 test files, and the evidence file (labeled counts, no Thai). It reads no page and no package. It checks S1 to S4 and the CLI contract. It reports and fixes nothing. A finding blocks only when it shows a wrong, missing, repeated, or reordered row; an unreported gap; a write of an approval value or a package file; an output path inside the repository; or Thai or a secret in a committed file. Everything else goes to `measure/tech-debt.md`.
- Acceptance: the gates of the plan; the closed file list (`git diff --name-only <phase_base_sha>..HEAD`, 0 lines outside the list); `git diff <phase_base_sha>..HEAD | grep -c -P '[\x{0E00}-\x{0E7F}]'` prints 0; `rg -n 'measure/tracks'` over the 2 test files has 0 hits (A9); the evidence checks of section 7.3 for level 5.

## 10. Intentionally red and the aggregate suite

- Between the Red commit and the Green commit, the 2 new test files fail on purpose. The orchestrator does not run `PROJECT_TESTS` there. The Red gate runs only the named files.
- `PROJECT_TESTS` runs once, at acceptance, in one heavy-run. The baseline of failing names is empty. A failing name there is a defect of this phase unless another track owns it and the report says so.
- No test of this phase stays red at the end. A skipped test is a failure of the gate (`skipped` is 0 in the new files).
- The 131 regression tests keep their numbers. If one needs a change, the Green role stops and asks. Nothing in this phase is expected to change them.
- `tsc --noEmit` shows `TS2307` for the 2 missing modules while the Red state holds. That is expected. It must show 0 errors at the Green gate.

## 11. Anti-pattern coverage (`measure/anti-patterns.md`; A1 and A8 retired; the file ends at A10)

| Class | Phase 6 defense and falsification |
|---|---|
| A2 consent-blind publish gate | The publish gate here is Daniel's Thai word, which `approve-all` records. The pages are approval-blind (TR9, TC9; mutant M-D24). The approval step runs only when the rebuilt page equals the page that Daniel saw (section 8, step 1), and the commit names his Task id and the page sha256. Falsified when the step runs with a `cmp` that fails. |
| A3 digit-only as a labeled count | Every count is a labeled integer: `PAGE ... rows= gaps= chars=`, the verifier lines, `approved= skipped=`. The tests compare the integers with values that they compute from their own fixture (TC2, TC12). Mutant M-D44 removes a label and TC2 fails. |
| A4 vacuous pass on nothing done | Static rows assert that their file exists, so the Red state shows `passed` 0. A run with 0 packages, a missing book, or an empty folder exits 2 (TR11, TC7; M-D26, M-D35). The verifier needs `rows` equal to the expected number and above 0. A gap never gives a page (TC5; M-D33). |
| A5 false-claim text vs test reality | A task becomes `[x]` only with its capture file. The track note says "page uploaded, waiting for Daniel's Thai word" until he answers. The orchestrator reruns the verifier and the `grep` gates of section 7.3. |
| A6 registry-note overstatement | `tracks.md` must not say that a level is approved or checked before the word of Daniel. The check is `rg -n -i 'thai.*(approved|checked)' measure/tracks.md` on the lines of this track, read against the `[b]` lines. |
| A7 over-broad filter | The self-contained scan matches tags and attributes, not bare words (TR6 keeps the words `link`, `script`, `flex`, `url`, `grid` in a lesson text). The Thai count uses the range U+0E00 to U+0E7F. The secret scan uses `postgres(ql)?://` only. |
| A9 archived track path | The new tests read no `measure/tracks` path (acceptance `rg`). |
| A10 generated-facts drift | Not applicable: this project has no `measure/generated/`. |
| A11 candidate | A path that is tested only on synthetic data is not tested on real data. The ASCII fixtures cannot prove the Thai bytes. The independent verifier of section 7 proves them on the real packages, and TC11 proves the UTF-8 writer with non-Thai multi-byte text. The strategy role does not edit `anti-patterns.md`. |

## 12. Residual risks (not proven by this phase)

- The Google Doc is not the HTML file. Docs can change fonts, widths, and white space. The `EXPORT` line checks that all ids and strings arrive. It does not check the look of the Doc.
- The synthetic rows use ASCII text. A change to `render.ts` after Task 6.3 needs a new run and a new verifier pass before Daniel sees a page.
- A page of 2267 rows is a long read. The default keeps one row for each sentence pair, because a fix has to name one sentence. The `--book` form gives shorter pages if the PM wants them.
- A page shows only the new Thai. It does not show the Thai of the old article that a rebuilt package replaces.
- The approval step trusts `approveBook`, which also sets the text, bank, images, audio, and lesson parts (DT8).
- A page with a gap is never written, so a stale file of an older run can stay in the out folder. The run task uses a new `--rev` for each change and lists the folder in `MANIFEST.txt`.
- Daniel's fixes need a Claude role and a new page. That loop is described in section 8, step 2, and has no code of its own.

## 13. Routes and briefs

Routes rule (PM, 2026-12-08). The orchestrator runs `ra-quota pick red` and `ra-quota pick green`, and starts each role on exactly the route that the command prints. The current pick prints `opencode/tinsel-alpha-free` for every role. A non-Claude route must not see Thai. The Red and Green briefs therefore forbid every read of real package text, and their tests use ASCII text only. Task 6.3 and the run tasks 6.5 to 6.8 run on a Claude route, because the page holds Thai. The orchestrator names that route itself if the pick prints another one. The review role is a model family other than the Red and Green families. It reads no page and no package. The evidence files hold counts only.

### Brief for the Red role (Task 6.1)

Write `dashboard/__tests__/thai-check-render.test.ts` (rows TR1 to TR12) and `dashboard/__tests__/make-thai-check-page.test.ts` (rows TC1 to TC14) from sections 3, 5, and 6 of this part. Write no product code. Build each package inside the test file from ASCII text (`EN-1`, `TH-1`). Parse it with `LessonPackageSchema` from `../lib/lesson-package/schema`. For the CLI rows, write it as JSON into a temporary folder. Read only these files: this strategy part, `dashboard/lib/lesson-package/schema.ts`, `files.ts`, and `bank-plan.ts`, `dashboard/scripts/apply-rebuild-map.ts`, and `dashboard/__tests__/apply-rebuild-map.test.ts` (for the style of a `main` test). Do not read, list, or search `content/`, `docs/content-plans/`, `dashboard/__tests__/fixtures/lesson-package-fixture.ts`, `dashboard/lib/lesson-package/checks.ts`, or `~/Desktop/handoff/`. Name `dashboard/` or `measure/` in each `rg` and `grep` path. Load each module with a dynamic import inside the test. Start each static row with a file-exists assert. Put no Thai character in a test file: check with `grep -c -P '[\x{0E00}-\x{0E7F}]'`. Stop and report if a contract of section 3 is not testable. This phase adds no Next.js route, so `dashboard/AGENTS.md` does not apply, and you never stage it. Gate: `RED_TEST_COMMAND_D` exits 1, `failed` equals the number of tests, `passed` is 0, `skipped` is 0; eslint exits 0 on both files; `git diff --name-only` shows the 2 new files only. Run vitest and tsc only inside one heavy-run. Commit the 2 files with explicit paths.

### Brief for the Green role (Task 6.2)

Write `dashboard/lib/thai-check/render.ts` and `dashboard/scripts/make-thai-check-page.ts` from section 3 so that `GREEN_TEST_COMMAND_D` exits 0. Do not edit a test file. If a test is wrong, stop and report it. Reuse `loadPackageFolder` and `REPO_ROOT` from `../lesson-package/files`, `LEVEL_BOOKS` from `../lesson-package/bank-plan`, the `LessonPackage` type, and the `main` and `import.meta.url` pattern of `apply-rebuild-map.ts`. Do not import `store` or anything of `lib/inject`. Use no clock, no random value, no `process.env`, no network, and no child process. Escape every string. Write the page file only. The read limits of the Red brief apply: no `content/`, no real package text, no `checks.ts`, no shared fixture. Then run the mutant gate of section 6: apply each mutant M-D1 to M-D45 to a scratch copy, run the named row, expect a failure, and revert. Capture `green-6-2-mutants-<sha8>.txt` with one line `M-D<n> caught by <row> (exit 1)` for each mutant. A mutant that no row catches fails the gate: report it. Gate: `GREEN_TEST_COMMAND_D`, `REGRESSION_TESTS` (131 tests), and `PROJECT_LINT` exit 0. Run vitest and tsc only inside one heavy-run. Commit with explicit paths.

### Note for the run roles (Tasks 6.3, 6.5 to 6.8; Claude route)

Follow plan Task 6.3 and section 7. Write `verify-thai-check.py` in Task 6.3 from section 7.1 and reuse it in the later levels. Print no Thai to the log, to the evidence, or to a report: use the labeled integers only. Do not edit a package file or an approval value. If a check fails, stop before the upload and report the failing line. After the upload, send the Drive link, the sha256, and the counts to the PM through the orchestrator.

## Phase 7: Preserve update values and publish only after links

This phase fixes update preservation and stages every article as unpublished until its objective links exist. The production publish step waits for the Monorepo backfill card `primary_level_intake_20261209`.

### Scope, contracts, and risks

`newRows` currently supplies values for `sub_genre` and `words` as NULL. It also does not supply `topic`, `author_id`, or `is_public`. Keep inserts compatible with database defaults. On updates, omit all five columns from `SET`. The package does not own them, so a package NULL must not erase a stored value.

New and updated articles must have `is_published=false` and `is_draft=true` during injection. This deliberately hides the 229 replaced articles. Their article-level links remain valid, but question-level links refer to old question UUIDs after the question rows change. The separate publish step sets `is_published=true` and `is_draft=false` only when links exist in `primary_article_objectives`, `primary_article_word_nodes`, and `primary_question_objectives` for every current question row. The monorepo backfill owns these three link tables; the injector writes none of them.

The publish predicate in plan.md is the contract. It requires article and vocabulary links, and rejects an article when any MCQ, SAQ, or LAQ lacks a matching `primary_question_objectives` row. The publish function must select only requested article UUIDs. Its verification reports labeled requested and published counts, and checks each requested article against the same predicate.

| Risk item | Classification | Reason |
|---|---|---|
| Phase 7 | critical | It changes persisted values during live article updates and adds a visibility transition to the production write path. A false publish can expose an article before mastery links exist. |
| Task 7.0 | medium | A wrong count can mislead a production decision, but the query is read-only and gets synthetic self-tests. |
| Tasks 7.1-7.2 | high | Update SQL changes values on 229 live article rows. |
| Tasks 7.3-7.4a | critical | The new publication function controls article visibility, and batch rollback prevents partial publication. |
| Tasks 7.4b-7.4c | high | The rehearsal schema and publish wiring prove safe sequencing on a local copy. |
| Task 7.5 | high | The rehearsal covers 550 packages and preserves the old-row behavior, but uses a local schema copy. |
| Tasks 7.6-7.8 | low | Review, acceptance, and documentation do not write production data. |

| Review | Applies? | Evidence |
|---|---|---|
| Security review | Yes, narrow | Confirm no network path in the local rehearsal, no URL or secret in output, and no publish bypass. |
| UX/API review | Yes, library API only | Review publish function inputs, result counts, errors, and verification contract. No user-facing UI changes. |
| Adversarial testing | Yes | Mutants remove each link condition, change requested IDs, or restore NULL updates; named tests must catch each. |
| Browser review | No | This phase changes no browser UI. Opening the real article remains a live production check after the gated run. |

### Fixtures and proof classes

- The update tests use PGlite with `rehearsal-schema.sql`. Seed old rows with non-NULL `sub_genre`, `words`, `topic`, `author_id`, and `is_public`; verify all five survive updates. This is live SQL behavior on the local fixture, not production proof.
- The publication tests use PGlite and explicit synthetic rows in all three objective-link tables. Test each missing table separately, one unlinked question, an unrequested article, and a fully linked article. No database mock substitutes for the SQL client.
- The full rehearsal seeds 271 old articles with non-NULL values. Exactly 229 replacements preserve the five non-package fields. A controlled backfill stand-in seeds objective links after injection, then the tested publish function publishes only eligible articles. The new dry-run capture is `inject-dry-run-new-levels-5-9-p7-<yyyymmdd>.txt`; its `SUMMARY` line stays byte-equal. The new rehearsal capture is `rehearsal-new-levels-5-9-p7-<yyyymmdd>.txt`; it retains the four old lines and adds `PRESERVED replaced=229 sub_genre=229 words=229 topic=229 author_id=229 is_public=229 staged_unpublished=229` and `PUBLISH requested=550 linked=550 published=550 blocked=0`.
- Task 7.0's query is an artifact plus an executable synthetic proof. Its PGlite script stays outside the repository and logs counts only. It is not a production query run. The PM runs the read-only SQL against production before each level write and records its labeled rows in plan.md.
- Existing Task 5.8's dry run and Task 5.9's rehearsal report are historical evidence. Task 7.5 must rerun both. The Task 5.8 `SUMMARY` and the four existing Task 5.9 lines stay byte-equal. New Task 5.9 evidence adds labeled preservation and publish counts. The old Task 5.9 report does not prove Phase 7.
- The real schema rehearsal and `delete-legacy-articles.ts` check remain deferred until the PM provides a real copy. Synthetic PGlite cannot prove the real schema or deletion impact.

### Test rows and named mutants

Task 7.0 self-test rows are Q1-Q6. Q1 checks each selected place has exactly one labeled `count_rows` and `count_distinct_ids` result; falsified by a missing label or wrong hand-counted value. Q2 checks TOTAL equals the sum of the four places; falsified by a mismatch. Q3 checks old-question and objective-link info rows by the chosen article ids; falsified by omitted or extra rows. Q4 checks the all-levels keep-id form; falsified if any level is absent or duplicate ids change the count. Q5 attempts a write in the read-only transaction; falsified if the write succeeds. Q6 scans SQL outside comments for prohibited statements and checks zero Thai and database URLs; falsified by any forbidden token or nonzero scan.

Task 7.1 rows U1-U7 seed an article with all five non-NULL unowned values and verify them after update (one assertion per field); U6 checks an insert keeps default values; U7 checks `verifyNew` accepts preserved stored values but still detects a changed package-owned value. Each row fails if its named value changes unexpectedly or if verification misses a package-owned mismatch. Mutants: U-M1 to U-M5 assign NULL to one unowned update column; U-M6 overwrites a non-NULL insert default; U-M7 makes verification compare the five intentionally preserved values as NULL. The mapped row must fail each mutant.

Task 7.3 rows P1-P3 omit, in turn, `primary_article_objectives`, `primary_article_word_nodes`, and `primary_question_objectives`; each must block publication. P4 leaves one current question without a link and must block. P5 provides every link and must publish the requested article. P6 includes an unrequested linked article and must leave it staged. P7 retries publication and must make no harmful change. P8 verifies exact requested and published integer counts. P9 verifies staged inserts and updates remain hidden before backfill. P10 checks an empty request. P11 publishes several linked articles through a Queryable that fails on a later UPDATE; it asserts throw, full rollback, and successful clean retry. Every row has a falsification condition: the opposite state, a wrong labeled count, or a partial batch. Mutants P-M1 to P-M3 drop each table predicate; P-M4 drops the per-question anti-join; P-M5 publishes all table rows, not only requested UUIDs; P-M6 treats an empty request as a successful publication; P-M7 flips state during injection; P-M8 reports requested count as published count without a database check; P-M9 changes data on repeat publication; P-M10 removes the transaction. P11 catches P-M10: it passes on Green and fails on the scratch mutant. Every mutant must exit 1 on its mapped row.

Task 7.4b adds H9-H14 after H1-H8. H9 is a schema pin. It checks all three copied link tables, required columns, and article foreign keys. H10 checks 271 old rows start with five non-NULL values and valid author users. H11 computes preservation counts from database rows after pass 1. It checks 229 replacements remain staged. H12 checks article and word links per article, plus question links per question. It requires all 550 linked articles to publish. H13 checks the marker and four Task 5.9 lines remain first and byte-equal. It then checks PRESERVED followed by PUBLISH. H14 omits one article's link seed. It requires `PUBLISH requested=550 linked=549 published=549 blocked=1`, that article to remain unpublished, and exit 1. H1-H8 remain byte-equal; none asserts full report order. No old report assertion changes. H10-H14 fail on missing behavior; H9 passes as a pin. Each row fails on a wrong seed, count, link, state, line order, or exit code.

Rehearsal mutants are R-M1 to R-M12. R-M1 omits a non-NULL old-field seed (H10); R-M2 hard-codes preservation counts (H11); R-M3 counts after publish instead of after pass 1 (H11); R-M4 omits article-objective seeding (H12/H14); R-M5 omits word-node seeding (H12/H14); R-M6 omits a question-objective row (H12/H14); R-M7 skips `publishNewLessons` (H12); R-M8 changes or reorders prior lines (H13); R-M9 builds the PUBLISH line without `formatPublishLine` (H13); R-M10 fails to add blocked articles to the problem count (H14); R-M11 publishes before link seeding (H12/H14); R-M12 counts staged articles after publish (H11). Each mutant must make its named row fail.

Task 7.5 is run-only. Its rehearsal assertions R1-R5 check the existing 550 package counts and four Task 5.9 lines, database-computed preservation values, 229 staged replaced rows before publish, and the exact successful publish line. Any missing line, changed old line, wrong count, order error, or nonzero verify diff fails the run gate.

### Publish contract (Tasks 7.3 and 7.4)

`dashboard/lib/inject/new-run.ts` exports:

```ts
export type PublishResult = {
    requested: number;
    linked: number;
    published: number;
    blocked: number;
    publishedIds: string[];
    blockedIds: string[];
};

export async function publishNewLessons(db: Queryable, articleIds: readonly string[]): Promise<PublishResult>;
export function formatPublishLine(r: PublishResult): string;
```

`formatPublishLine` returns exactly `PUBLISH requested=<n> linked=<n> published=<n> blocked=<n>`. It prints labeled integer values from `r`.

The function runs in one transaction. It commits on success and rolls back on error. Duplicate input IDs count once. `requested` counts unique input IDs, including IDs that do not exist in `articles`. `linked` counts requested articles that satisfy the three-link predicate in Architecture and contracts. An unknown or unlinked ID is blocked. `published` counts linked requested articles that are published after the update, including articles that were already published. `blocked` is `requested - published`. The ID arrays contain unique IDs and partition the requested set.

The UPDATE carries the full link predicate, so a race cannot publish an article after a required link disappears. It sets only `is_published=true` and `is_draft=false`. It does not change other columns. Already-published linked articles count as published. A repeated call returns the same counts and changes no row. Articles outside the requested IDs never change. An empty input returns all zero counts and runs no UPDATE.

After the UPDATE, a verification SELECT checks every `publishedIds` entry against the link predicate and the published state. A failed check throws and rolls back. The function writes no link table and does not read `process.env`. The rehearsal calls `publishNewLessons` after it seeds synthetic rows in all three link tables. It prints exactly `PUBLISH requested=550 linked=550 published=550 blocked=0`. This line proves the PGlite rehearsal only.

Task 7.1 may rely on these existing declarations. `newRows` is exported from `new-db.ts`; its inferred return type is `NewRows`.

```ts
export function newRows(pkg: LessonPackage, plan: IdPlan, now: Date);
export async function verifyNew(client: Queryable, rows: NewRows): Promise<string[]>;
export async function writeNewLesson(
    client: Queryable,
    planned: Extract<NewLessonPlan, { status: 'ready' }>,
    now: Date,
): Promise<{ diffs: string[]; ids: KnownIds & { contentHash: string; injectedAt: string } }>;
```

`Queryable` is imported from `./run`; it is the existing type used by `writeNewLesson`. Red 7.1 calls `newRows(pkg, planned.plan, now)`, writes with `writeNewLesson(db, planned, now)`, then calls `verifyNew(db, planned.rows)` and expects `[]`. It also SELECTs the article and asserts `is_published=false` and `is_draft=true`. The test must assert both the returned `diffs` and the staged database values. This pins the existing verification signature and the staged-state contract.

### Targeted commands and gates

All Vitest and TypeScript compiler runs use this wrapper, including named-file runs:

```bash
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'
```

Task 7.0 is a file task with a self-test and no Red pair. Its Green gate requires the read-only SQL inspection, synthetic PGlite test, all-levels form, failed write attempt, forbidden-keyword scan, zero Thai, and zero URL checks. Its log is `measure/runs/primary_injector_20261001/jr-green-p7-t70-<sha8>.log`. The test script is not committed.

| Task | Targeted Red command | Green gate | Closeout gate | Risk |
|---|---|---|---|---|
| 7.0 | None; no Red pair | File self-test passes with hand-counted outputs and denied write | SQL guard, all-levels form, Thai/URL checks and log present | medium |
| 7.1-7.2 | `cd dashboard && CI=true npx vitest run __tests__/inject-preserve-update.test.ts` | Focused tests pass; Phase 5 regression files, lint, and tsc pass | Mutants for each overwritten field, staged status, and verify expectation fail a named row | high |
| 7.3-7.4 | `cd dashboard && CI=true npx vitest run __tests__/inject-publish-last.test.ts` | Focused tests pass; Phase 5 regression files, lint, and tsc pass | P-M1 to P-M9 fail their mapped rows | critical |
| 7.4a | `cd dashboard && CI=true npx vitest run __tests__/inject-publish-last.test.ts` | 11 tests pass with 0 skips on Green | P11 fails on scratch P-M10 and proves full-batch rollback | critical |
| 7.4b | `cd dashboard && CI=true npx vitest run __tests__/rehearse-inject-new.test.ts -t "H(9|10|11|12|13|14)\\b"` | At 7.4c, H9-H14 pass with 0 skips | Red state has H9 pass and H10-H14 fail; no skips | high |
| 7.4c | `cd dashboard && CI=true npx vitest run __tests__/rehearse-inject-new.test.ts -t "H(1|2|3|4|5|6|8|9|10|11|12|13|14)\\b"` | Targeted rows pass; regression, lint, and tsc pass | R-M1 to R-M12 each fail a named row | high |
| 7.5 | No Red pair; run the new Green behavior | Dry-run and rehearsal pass with exact labeled counts; prior Task 5.8 and 5.9 evidence lines remain unchanged | New report has preserved=229, staged-unpublished=229, and eligible-published count matching its fixture | high |
| 7.6 | No Red pair | Independent review has no blocker in the allowed finding classes | Review result is recorded; non-blockers are filed as tech debt | low |
| 7.7 | No Red pair | Focused tests, regression set, lint, tsc, and full PROJECT_TESTS pass | Closed file list, zero Thai/URLs, evidence assertions, and zero skips | critical |
| 7.8 | No Red pair | Docs and memory line-limit and zero-Thai checks pass | Claims match the captured evidence | low |

The Phase 7 regression set is the ten named Phase 5 files from Phase 6's `REGRESSION_TESTS`. Use the complete command from plan.md and run it in one heavy-run. The acceptance suite uses `cd dashboard && CI=true npx vitest run` once in one heavy-run. The aggregate suite must not run while Task 7.4b is intentionally red; Task 7.4a is a passing regression addition. The strategy creates no baseline exception; a new failure is a defect unless the orchestrator proves it existed at `phase_base_sha`.

The Red tests are falsified if a missing `new-db.ts`, transaction, link-seeding, or report behavior does not fail its named test. Each test must load the implementation inside the test so an import failure cannot produce a vacuous pass. The Green gate requires zero skips. The closeout gate applies every named mutation to a scratch copy, runs its mapped test, requires exit 1, then reverts the mutation.

### Phase 7 closed file list

Acceptance permits changes only to `dashboard/lib/inject/new-db.ts`, `dashboard/lib/inject/new-run.ts`, `dashboard/lib/inject/rehearse.ts`, `dashboard/scripts/rehearse-inject-new.ts`, `dashboard/lib/inject/rehearsal-schema.sql`, `dashboard/__tests__/inject-new-db.test.ts`, `dashboard/__tests__/inject-preserve-update.test.ts`, `dashboard/__tests__/inject-publish-last.test.ts`, `dashboard/__tests__/rehearse-inject-new.test.ts`, this track's `plan.md` and `test-strategy.md`, and Phase 7 evidence under `measure/runs/primary_injector_20261001/`. No content package changes belong to Phase 7.

### Anti-pattern coverage and test falsification

| Class | Defense in Phase 7 | Falsification condition |
|---|---|---|
| A2 | This is not a consent or anonymization workflow. The article publish gate requires all three link classes instead. | A publication test accepts an article when any required link class is absent. |
| A3 | Task 7.0 parses labeled `count_rows` and `count_distinct_ids`, including TOTAL and info rows. Task 7.5 parses named report fields. | A label is absent, or a parsed count differs from the hand-computed fixture count. |
| A4 | Synthetic query fixtures have rows for every required place; the query asserts the complete row set. Rehearsal checks exactly 229 replacements and 321 inserts. | Empty or incomplete input exits successfully, or expected labeled rows are missing. |
| A5 | Task 7.5 creates new evidence before any Phase 7 task reports completion. | A plan result claims success without matching evidence or a passing cited command. |
| A6 | The track registry does not claim the real publish or production write is complete while the monorepo card remains open. | A registry line claims a live outcome before its recorded proof. |
| A7 | SQL safety parsing removes only SQL comment text before matching forbidden statements. No bare English exclusion is allowed. | A forbidden statement outside a comment is hidden by the filter. |
| A9 | New tests use only source modules and synthetic fixtures. They do not open a Measure track plan. | `rg -n 'measure/tracks'` finds a reference in a new test. |
| A10 | Not applicable because no `measure/generated/` exists. | A generated-facts directory appears and the phase changes its source without updating generated facts. |
| A11 | PGlite output is labeled synthetic; the real-copy schema and deletion check stay deferred. | Any report presents synthetic counts as production evidence. |

A1 and A8 are retired. Task 7.0's SQL and its outside-repository test are artifact and synthetic-behavior proof. Tasks 7.1 to 7.5 test live behavior only against PGlite. The first production count and publish remain PM-run live checks after the required approvals and backfill.

### Routing and immutable phase base

The orchestrator runs `ra-quota pick red` and `ra-quota pick green`, then starts each role on exactly the printed route. Do not use a metered DeepSeek or Xiaomi route without Daniel's approval. The free Tinsel route is gone. A non-Claude role must not read `content/`, `docs/content-plans/`, or `handoff/`. The H9-H14 test filter excludes H7, the existing real-content test. The Red and Green roles commit no Thai text.

The capture point is immediately after the initial Phase 7 strategy commit and before Task 7.0 dispatch. At that point, the orchestrator runs `git rev-parse HEAD` and records the immutable `phase_base_sha`. It already captured this value. Later strategy corrections do not reset it. Each later role uses its own start SHA for `--changed`. No SHA predating the committed strategy belongs here.

## Phase 8: Approval changes only the approval key

Track: `primary_injector_20261001`. Plan: Phase 8 in `plan.md`. This phase fixes the approval write, not the readiness rules.

### 1. State, contract, and architecture guardrails

`approvePart` currently parses a package with `LessonPackageSchema`, changes an approval value, then serializes the parsed object. Schema defaults can add fields outside approval, including `meta.program`.

- Read the file's original JSON object. Parse it for schema validation and the existing readiness checks only.
- On success, change only top-level `approval`. Each requested part gets `status: approved` and the supplied date. `approveBook` approves each unapproved part and the lesson; it leaves already-approved parts unchanged. Keep the existing validation result and readiness skip rule unchanged.
- Preserve every non-approval key, including unknown keys, order, and serialized bytes. Current files use two-space indentation and a trailing newline. Phase 5 evidence records byte-for-byte parse/stringify round trips for all 550 packages.
- A missing `meta.program` stays absent; a present value stays unchanged. A skipped package stays byte-equal. A second approval is byte-idempotent. A failing write leaves the original bytes unchanged.
- Keep graph pin selection and its existing environment variable. Add no network access or other environment read.
- Keep all other store APIs and caller shapes. The approve-all route returns `approved` and `skipped`; `app/review/page.tsx` uses those fields for its notice.

Changed-contract risk: the approval writer changes from schema-object serialization to raw-object preservation. Validation, check selection, six-part status/date behavior, `approveBook` result shape, `approvePart` result shape, API response, and review-page notice must not change.

Closed files: `dashboard/lib/lesson-package/store.ts`, new `dashboard/__tests__/approve-only-approval.test.ts`, and Phase 8 Measure files. `dashboard/lib/lesson-package/files.ts` is allowed only if a test proves the current reader prevents raw preservation. No content package changes.

### 2. Risk and review applicability

| Scope | Risk | Reason |
|---|---|---|
| Phase 8 | high | Approval gates package writes. A non-approval change can alter later checks or data. |
| Tasks 8.1-8.2 | high | They change persistent approval writes while retaining validation and readiness behavior. |
| Tasks 8.3-8.5 | low | Review, acceptance, and documentation do not write package data. |

| Review | Applies? | Proof |
|---|---|---|
| Security review | Yes, narrow | No network; no new environment reads; package path stays within the root; failed writes preserve source bytes. |
| UX/API review | Yes, narrow | Existing API result and review-page notice shapes stay unchanged. |
| Adversarial testing | Yes | O-M1 to O-M10 cover raw-write bypass, key loss, skip bypass, drift, and write failure. |
| Browser review | No | No UI changes. The route contract is tested without a browser. |

### 3. Fixtures and test rows

Tests build synthetic ASCII packages inside `approve-only-approval.test.ts` and use temporary folders. They do not read `content/`, `docs/content-plans/data/`, the shared fixture, or `checks.ts`. They use a fixed date and synthetic check context. Filesystem behavior uses real temporary files; no filesystem mock replaces the write.

#### Check context for the Phase 8 tests

Mock `../lib/lesson-package/checks` with `vi.mock`. Keep the real exports with `{ ...actual }`, including `schemaFailure`, and replace only `checkPackage`. The store import line names `checkPackage` and `schemaFailure` as runtime imports; its other imports from this module are types.

```ts
vi.mock('../lib/lesson-package/checks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/lesson-package/checks')>();
  return { ...actual, checkPackage: vi.fn((_pkg, _ctx) => reportFor(failingIds)) };
});
```

The mock `checkPackage` returns a `PackageReport` with `lesson`, `title`, and `checks`. Include one check for every `PART_CHECKS` id: `schema`, `text`, `thai`, `glossary`, `bank-size`, `mcq-answer`, `mcq-evidence`, `bank-unique`, `print-set`, `activities`, `tags`, `reading-bank`, and `images`. Set each status to `pass`, except the skip-row variant, where `text` is `fail`. Pass a minimal object cast to `PackageCheckContext`, such as `{ index: {} as never, prior: [] } as PackageCheckContext`.

The skip rule and graph pin are not under test. The skip row proves only that a failed `text` check still skips approval and leaves the package bytes unchanged. The mock prevents the test from requiring a `VocabularyIndex` or loading real Mastery graph data.

Build each package from `schema.ts` types and make it valid for `LessonPackageSchema`. Set all six approval parts to `draft`. Use `images: []`. Give `audio.article` a temporary relative file path, write that file, and provide a non-empty `audio.sentences` list. Use ASCII-only values.

Use the package without `meta.program` for A1 and the package with a non-default `meta.program` for A2. Use either valid variant for A3, A4, A6, A8, and A9. Use the failing-`text` variant for A5. `LessonPackageSchema` uses ordinary `z.object` schemas, which strip unknown keys. For A7, first parse a valid package, then add a top-level sentinel key to the raw JSON fixture before writing it. Approve that file and assert the sentinel survives in the output.

| Row | Proof | Falsification condition |
|---|---|---|
| A1 | Approve a package without `meta.program`. | `meta.program` appears in the output. |
| A2 | Approve a package with a non-default `meta.program`. | The value changes or disappears. |
| A3 | Compare raw bytes outside approval, key order, two-space indent, and final newline. | Any non-approval byte or formatting changes. |
| A4 | Assert all six approval parts have the expected status; changed parts have the supplied date and already-approved parts retain their dates. | Any part or date differs. |
| A5 | A not-ready package is skipped and byte-equal. | It is written, approved, or omitted from `skipped`. |
| A6 | Approve twice; compare bytes after both calls. | The second call changes bytes. |
| A7 | Deep-compare every non-approval key; a raw fixture adds a top-level sentinel after schema parsing. | Any key is added, dropped, or changed. |
| A8 | Check approve-all API result and review-page use of `approved` and `skipped`. | Result fields or page contract change. |
| A9 | Force rename failure; assert an error and unchanged original bytes. | The original changes or disappears. |
| A10 | Static/import checks find no network call or new environment read. The mock keeps vocabulary-graph access outside this test. | A network call or extra environment read appears. |

Rows A1-A7 and A9 are live filesystem behavior on synthetic files. A8 is a caller-contract test. A10 is an artifact test. None proves the real package set. The next Phase 6 section 8 approval compare remains the real-data proof; a separate real-file run is not needed.

### 4. Mutants and falsifiability

Apply each mutant to a scratch copy, run the named row, require failure, and restore the source:

| Mutant | Edit | Catch row |
|---|---|---|
| O-M1 | Serialize the parsed schema object, not the raw object. | A1, A7 |
| O-M2 | Add a schema default such as `meta.program`. | A1 |
| O-M3 | Reorder top-level keys. | A3 |
| O-M4 | Drop an unknown key. | A7 |
| O-M5 | Change indentation or remove the trailing newline. | A3 |
| O-M6 | Write a package that readiness skips. | A5 |
| O-M7 | Change a different part's existing approval date. | A4 |
| O-M8 | Change the approve-all result shape. | A8 |
| O-M9 | Ignore the mocked failing check and approve the skip-row package. | A5 |
| O-M10 | Leave the original changed after rename failure. | A9 |

### 5. Anti-pattern coverage

A1 and A8 are retired. The active classes have explicit defenses:

| Class | Phase 8 defense | Falsification condition |
|---|---|---|
| A2 | Not applicable; this phase does not publish a named case study or personal artifact. | Scope adds a publish gate without consent or anonymization proof. |
| A3 | API row checks labeled `approved` and `skipped` fields against fixture counts. | A required label is missing or a parsed count differs. |
| A4 | Tests require non-empty fixtures, all rows run, and zero skips. | Empty input passes as success, or a row is skipped. |
| A5 | Plan task results cite captured gate output. | A completion claim lacks a passing named command. |
| A6 | No production approval or write claim appears without live evidence. | A registry claim exceeds its evidence. |
| A7 | Exact byte and key comparisons exclude no text by broad word filters. | A changed or missing key escapes A3 or A7. |
| A9 | The new test does not reference a Measure track path; acceptance runs `rg -n 'measure/tracks' dashboard/__tests__/approve-only-approval.test.ts`. | The scan finds a hit. |
| A10 | No generated facts are added or changed. | Generated facts change without refresh. |
| A11 | Synthetic behavior and real-data proof are labeled separately. | A synthetic result is reported as real-package evidence. |

### 6. Commands, gates, and intentionally red suite handling

Every Vitest and tsc command runs through one heavy-run:

```bash
RED_TEST_COMMAND='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && CI=true npx vitest run __tests__/approve-only-approval.test.ts"'
GREEN_TEST_COMMAND='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && CI=true npx vitest run __tests__/approve-only-approval.test.ts"'
REGRESSION_TESTS='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && CI=true npx vitest run __tests__/lesson-package-store.test.ts __tests__/reading-bank-store.test.ts __tests__/routes.test.ts"'
PROJECT_TESTS='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && CI=true npx vitest run"'
PROJECT_CHECKS='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && npx tsc --noEmit"'
```

- Task 8.1 Red gate: the named test exits 1; every intended Red row fails; all tests execute with zero skips; ESLint passes; only the new test file is added.
- Task 8.2 Green gate: the named test and regression files pass with zero skips; ESLint and `PROJECT_CHECKS` pass. Closeout requires O-M1 to O-M10 each to fail its mapped row.
- Task 8.3 review: one review by a family other than Red and Green. Only a wrong written file, changed non-approval key, or wrong readiness skip blocks.
- Task 8.4 acceptance: focused tests, regressions, `PROJECT_TESTS`, ESLint, and `PROJECT_CHECKS` pass. The phase diff stays within the closed list. The new test has zero Thai and zero `measure/tracks` references.
- Task 8.5 docs: update the `approveBook` debt entry and Phase 6 section 8 step 4 decision. Both say approval changes no non-approval key after Phase 8. Memory files stay within 50 lines.

The Red suite is intentionally red before Green. Run only the named Red file during that interval; do not run `PROJECT_TESTS`. Run the full suite once at Green, acceptance, and closeout, each in one heavy-run. Exclude an aggregate failure only by exact failing test name and proof at immutable `phase_base_sha` in a clean archive copy. A new failure is not presumed pre-existing.

### 7. Routing and immutable base

The orchestrator runs `ra-quota pick red` and `ra-quota pick green --not-family <Red's family>`, starts each role on exactly the printed route, and runs one role at a time. Non-Claude roles do not read `content/` or `docs/content-plans/data/`. Every Vitest and tsc run uses the required heavy-run wrapper.

Immediately after the final Phase 8 strategy commit and before Task 8.1, the orchestrator runs `git rev-parse HEAD` and records that value as immutable `phase_base_sha`. Do not embed a pre-strategy SHA. Each role uses its own starting SHA for `--changed`.

### 8. Role briefs

**Red, Task 8.1:** Add only `dashboard/__tests__/approve-only-approval.test.ts`. Build ASCII-only packages locally, with and without `meta.program`, in temporary folders. Cover A1-A10, including raw-byte preservation, readiness skip, idempotence, route result shape, and failed rename. Do not read real packages, the shared fixture, `checks.ts`, or content plans. The current implementation must fail the intended rows; zero skips.

**Green, Task 8.2:** Change only `dashboard/lib/lesson-package/store.ts`, unless Red proves `files.ts` must change. Validate and check readiness with the parsed package, then persist the original object with only approval changed. Keep existing skip rules, result shapes, and store APIs. Do not edit tests or package files. Run focused tests, regressions, lint, tsc, and all O-M mutants.

### 9. Residual risks

- Synthetic ASCII fixtures do not prove every real package. The next Phase 6 section 8 approval compare is the real-data proof.
- The writer retains the exclusive-writer assumption. A concurrent edit between read and rename is outside this phase.
- Readiness still uses existing vocabulary graph selection. This phase changes no rules, thresholds, graph selection, or text.

---

# Test strategy: Primary injector, Phase 9 (export `db.new` tag IDs)

Track: `primary_injector_20261001`. Monorepo card `primary_level_intake_20261209` merged as PR #25, commit `c9abcf7d`. Phase 9 exports the accepted `db.new` IDs. It does not export the real `content/primary/tags.json` before packages receive `db.new`.

Plan: `plan.md`, Phase 9. Consumer contract: `packages/domain/src/primary-mastery/contracts.ts` at merged PR #25 commit `c9abcf7dd`, with reads in `backfill.ts:177`.

## 1. Immutable phase base

- Commit this strategy correction and the matching plan update with the required strategy subject.
- Immediately after that strategy commit, before Task 9.1b dispatch, the orchestrator runs `git rev-parse HEAD` and records its output as immutable `phase_base_sha`. Do not use or embed an earlier SHA.
- Each Red or Green role uses its actual start SHA for `--changed`. Name `__tests__/tag-export-new-ids.test.ts` explicitly because targeted proof is required.
- The orchestrator captures an aggregate-suite baseline only after an aggregate failure, from the immutable phase base in a clean archive copy.

## 2. Contract and architecture guardrails

- Emit `new: { articleId, mcq, saq, laq }` only when `pkg.db.new` exists. `articleId` is the new article UUID.
- Each question map is keyed by that package question ID. Each value is its new database question ID. Emit `{}` for a class with no questions.
- Match the consumer's strict shape: `articleId` is a UUID, all three maps are string records, and no extra fields are allowed. Do not emit a `questions` key.
- Keep `legacy` unchanged, including `null`. When both targets exist, retain both blocks. Never derive new IDs from `meta.replaces`.
- An entry without `db.new` keeps its bytes. Preserve entry key order and package order.
- The only production change is `dashboard/lib/lesson-package/tag-export.ts`. Do not change package parsing, `export-tags.ts`, injector behavior, monorepo files, or real tag data.
- No network calls, new environment reads, package writes, or `tags.json` writes belong to this phase.

## 3. Risk and review applicability

| Scope | Risk | Reason |
|---|---|---|
| Phase 9 contract correction | high | A strict cross-repository ID contract feeds a backfill for all three question classes. |
| Task 9.1b Red | medium | It replaces incorrect contract assertions with falsifiable behavioral tests. |
| Task 9.2b Green | high | It changes IDs consumed by the monorepo backfill. |
| Task 9.3 review | medium | Review checks conformance and unchanged legacy output. |
| Task 9.4 acceptance | high | Acceptance includes code, full suite, and real-data artifact checks. |
| Task 9.5 docs | low | Documentation records proven behavior and limits. |

| Review | Applies? | Proof |
|---|---|---|
| Security review | Yes, narrow | Review no network, environment, package-write, or tag-file-write path. |
| UX/API review | Yes | Compare the emitted strict object with the merged `tagsPackageSchema` contract and consumer indexing. |
| Adversarial testing | Yes, through M9-1 to M9-9 | Each mutant must fail its named row. |
| Browser review | No | This phase has no interface. |

## 4. Fixtures, doubles, and proof classes

- Build schema-valid ASCII packages in memory. Include unique MCQ, SAQ, and LAQ package IDs and UUID values. Include cases with one empty class, all empty classes, legacy only, and both target blocks.
- Do not read real packages, `content/`, `content/primary/`, `docs/content-plans/data/`, the shared fixture, or `checks.ts` in non-Claude test roles.
- Tests call the actual `tagExportEntry` and `buildTagExport`. No mock replaces either exporter or JSON serialization.
- T9-6 may use a local strict Zod schema copied from the merged contract. It must parse the actual output from `tagExportEntry`, not a test-built object.
- Targeted Red command for Tasks 9.1b and 9.2b:

```bash
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'cd dashboard && CI=true npx vitest run __tests__/tag-export-new-ids.test.ts'
```

- Allowed exporter regressions run on a Claude route because they read protected package data:

```bash
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'cd dashboard && CI=true npx vitest run __tests__/lesson-package-tag-export.test.ts __tests__/reading-key-export-unchanged.test.ts'
```

- Project gates:

```bash
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run'
PROJECT_LINT='cd dashboard && npx eslint lib/lesson-package/tag-export.ts __tests__/tag-export-new-ids.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='cd dashboard && npx tsc --noEmit'
```

Every Vitest and tsc command runs through one `heavy-run.sh`. Do not run the aggregate suite while the target test is intentionally red. Run the full suite at acceptance and closeout. Accept an aggregate failure as pre-existing only when the same test name fails at immutable `phase_base_sha` in a clean archive copy.

| Proof kind | What it proves | What it does not prove |
|---|---|---|
| Live behavior: synthetic unit tests | Actual exporter output, optionality, class map ownership, order, determinism, and serialized bytes for fixtures. | The 800 real entries or packages after database writes. |
| Artifact/documentation check | A Claude-only rebuild from real packages matches committed `tags.json` bytes and the labeled count is 800. | Output after packages gain `db.new`, or production database behavior. |
| Static architecture checks | Closed files, no forbidden writes, and no new network or environment behavior. | Runtime output. |
| Deferred live behavior | The real 550-package export runs only after each level receives `db.new` after its first write. | Not part of this phase. |

## 5. Rows, Red and Green gates, and mutants

Each row has a falsification condition. A missing test, skipped test, or test that passes against the committed wrong exporter fails Red.

| Row | Kind | Proof and falsification |
|---|---|---|
| T9-1 | RED | `db.new` yields exactly the outer `new` object with keys `articleId`, `mcq`, `saq`, and `laq`. Fails on a missing, extra, or wrong key or invalid article UUID. Mutant M9-1. |
| T9-2 | RED | Each class map contains only its fixture's package question IDs and matching new question IDs; an absent class is `{}`. Fails on a swapped class map, omitted class, merged `questions` map, wrong key, or missing empty map. Mutants M9-2 and M9-3. |
| T9-3 | RED | Legacy-only output retains `legacy`; both-target output preserves the exact legacy block and adds the exact `new` block. Fails if either is derived, changed, or dropped. Mutants M9-4 and M9-5. |
| T9-4 | RED | With no `db.new`, actual serialized entry bytes equal the prior entry bytes and position stays fixed. Fails on any byte or ordering change, or on an emitted empty/null `new`. Mutants M9-6 and M9-7. |
| T9-5 | RED | Repeated calls over the same input return identical bytes and leave the input unchanged. The test changes clock/random return values between calls. Fails on sorting, mutation, or time/random output. Mutant M9-8. |
| T9-6 | RED | Call real `tagExportEntry`, assert its output keys, then parse that output with a local strict copy of the merged `new` schema. Exercise all-empty and partly-empty class maps. Fails when exporter output is absent, malformed, invalid, or has unsupported keys. Mutant M9-9. |
| T9-7 | ARTIFACT | Claude-only real-data rebuild produces 800 entries; the parsed packages equal committed `tags.json`, and every byte equals it except the `generatedAt` and vocabulary graph release header fields (file lines 3 and 15 to 17). Parse and compare the labeled integer `packages=800`. No package holds a new block yet. Fails on a parse or count mismatch. No package data prints. Mutant M9-6. |

**Task 9.1b Red command and gate:** run the targeted command above. Require intended contract rows to fail against the committed exporter, zero skips, ESLint exit 0, `PROJECT_CHECKS` exit 0, and only `dashboard/__tests__/tag-export-new-ids.test.ts` changed. The focused tsc gate catches the earlier Red test's type error.

**Task 9.2b Green gate:** require the targeted command, allowed regressions, ESLint, and `PROJECT_CHECKS` to exit 0, with zero skips. Change only `tag-export.ts`. **Closeout gate:** apply M9-1 to M9-9 in scratch copies; each mutant must fail the row listed below. Record each result in `green-9-2-mutants-<sha8>.txt`. A mutant that survives or fails another row only fails closeout.

| Mutant | Change | Required failing row |
|---|---|---|
| M9-1 | Rename `articleId` or a required class key. | T9-1 |
| M9-2 | Omit one of `mcq`, `saq`, or `laq`. | T9-2 |
| M9-3 | Swap two class maps or merge them under `questions`. | T9-2 |
| M9-4 | Change or derive `legacy` from another field. | T9-3 |
| M9-5 | Drop either block when both targets exist. | T9-3 |
| M9-6 | Emit `new` when `db.new` is absent, including `null` or empty object. | T9-4 |
| M9-7 | Change bytes or entry order when `db.new` is absent. | T9-4 |
| M9-8 | Add time- or random-dependent output. | T9-5 |
| M9-9 | Emit an invalid UUID, non-string map value, or unsupported key. | T9-6 |

## 6. Review, acceptance, and intentionally red aggregate suite

- Task 9.3 repeats review at the new HEAD, by a model family other than Red and Green. It checks the strict three-map contract, real exporter behavior, legacy preservation, and absent-block byte stability. Only wrong exported output or a mismatch with the merged consumer contract blocks.
- Task 9.4 runs the targeted tests, allowed regressions, full `PROJECT_TESTS`, ESLint, and tsc. A Claude-only artifact check rebuilds the current 800-entry export and compares bytes without printing package data. Closed-file checks cover `e70cb146`, `34689c80`, `ae0243c4`, and the new commits. No `tags.json` change is allowed.
- Task 9.5 updates memory within 50-line limits. Every claim must cite passing evidence or state that it is unproven.
- Between Red and Green, only named tests run. At acceptance and closeout, the aggregate suite must pass except exact failures proven at immutable `phase_base_sha`.

## 7. Anti-pattern coverage and falsification

| Class | Phase 9 defense and falsification |
|---|---|
| A1 | Retired. No substring-only supervisor contract is added. Falsified if this phase adds one without a structural test. |
| A2 | No consent-based publication occurs. Falsified if scope adds publication without consent or anonymization proof. |
| A3 | T9-7 parses labeled `packages=800` and compares the integer. Falsified if an incorrect count passes. |
| A4 | Red requires intended failures and zero skips; T9-7 requires 800 entries; T9-2 covers empty maps. Falsified if empty output or missing behavior passes. |
| A5 | Plan claims require captured command evidence. Falsified by any success claim whose cited command fails. |
| A6 | Real export remains gated on `db.new` in written packages. Falsified by a completion claim before that evidence. |
| A7 | Scans match exact paths, keys, and URL patterns; no broad English-word filters. Falsified if a required hit disappears under a word filter. |
| A8 | Retired. No marker parser is added. Falsified if a future parser lacks explicit marker cases. |
| A9 | Acceptance checks test files for `measure/tracks` references and requires zero hits. Falsified by any hit. |
| A10 | No generated facts change. Falsified if the phase changes generated facts without a refresh hook. |
| A11 | Synthetic tests call real exporter functions; T9-6 validates actual output; T9-7 checks real data separately. Falsified if mock or synthetic proof is presented as real-data proof. |

## 8. Correction record

Review A found that the exporter and tests used `new: { articleId, questions }`, which the merged strict schema rejects. The accepted shape has `articleId`, `mcq`, `saq`, and `laq`. Review A also found that T9-6 did not call the exporter, M9-8 and M9-9 did not fail their mapped rows, Red omitted tsc, and the earlier closed-file range included unrelated commits. The corrected rows and gates address these findings. The earlier `monorepo-answers-20261208.md` proposal was wrong; historical Task 9.1 and 9.2 evidence remains unchanged.

**Phase 9 record:** the phase base is `a6a5ca76` (Review A F3); the Task 9.2 evidence is historical (F4); the mutant logs run one row each with a test-name filter (F5).

# Test strategy: Primary injector, Phase 10 (deletion script for the new schema)

Track: `primary_injector_20261001`. Phase 10 writes one script that deletes old rows on the new schema. The script writes nothing in production before Daniel's deletion Task. Plan: `plan.md`, Phase 10.

## 1. Immutable phase base

- The orchestrator captures `phase_base_sha=$(git rev-parse HEAD)` right after the Task 10.1 strategy commit and before Task 10.2. This value is immutable.
- This part names no SHA. A SHA that predates the strategy commit does not belong here.
- Each Red or Green role uses its own start SHA for `--changed`. Name `__tests__/delete-new-articles.test.ts` in the command because targeted proof is required.
- The aggregate suite runs only at acceptance and at closeout. It does not run while a Red task is intentionally red.
- The orchestrator captures an aggregate-suite baseline only after an aggregate failure, from the immutable phase base in a clean archive copy.

## 2. State facts (read on 2026-12-12)

- The new schema article table is `articles`. Its `id` is a uuid. Verified: `dashboard/lib/inject/rehearsal-schema.sql` lines 14 to 46.
- The child tables are `multiple_choice_questions`, `short_answer_questions`, `long_answer_questions`, and `sentencs_and_words_for_flashcard`. Each has a uuid `article_id` with the rule CASCADE. Verified: the same file, lines 48 to 96.
- The level column is `articles.level`. The injector writes `articles.level` and `articles.ra_level` from the package level. Verified: `dashboard/lib/inject/new-db.ts` lines 130 and 142.
- The published column is `articles.is_published`. The injector writes `is_published = false` and `is_draft = true` for a rebuilt article. Verified: `dashboard/lib/inject/new-db.ts` lines 139 to 142.
- The table of student answers is `student_answers`. Its `question_id` is a text value with no foreign key. Two tables hold a student attempt: `primary_lesson_attempts` (a uuid `article_id`, the rule CASCADE) and `lesson_progress` (a uuid `article_id`, the rule CASCADE). Source: the monorepo `packages/db/src/schema/questions.ts`, `progress.ts`, and `primary-lesson-attempts.ts`.
- The rehearsal fixture holds no student table. It holds `users`, `articles`, the four child tables, `primary_legacy_id_map`, and the three link tables `primary_article_objectives`, `primary_article_word_nodes`, and `primary_question_objectives`. Verified: `dashboard/lib/inject/rehearsal-schema.sql`, 151 lines.
- No foreign key of the new schema points at the four child tables. The `primary_question_objectives.question_id` column has no foreign key.
- Four tables point at `articles` with a rule that is not CASCADE: `assignments.article_id`, `primary_voice_sessions.article_id`, `story_assignments.article_id`, and `primary_book_lessons.article_id`. The legacy rule for `assignments.article_id` was CASCADE. Source: the monorepo `packages/db/src/schema/content.ts` line 67, `primary-voice.ts` line 18, `stories.ts` line 136, `primary-books.ts` line 51, and `../primary-advantage/prisma/schema.prisma` line 440.
- Two more tables hold a uuid column named `article_id` with no foreign key: `user_word_records` and `user_sentence_records`. A row in either table names an article without a rule.
- The target file `docs/content-plans/data/duplicates-levels-5-9.json` holds 229 groups. Each group holds `level`, `keep`, and `articles`. Each article entry holds `id`, `title`, and other legacy fields. Level 5 holds 50 groups with 92 articles, so 42 articles are not the keep. Levels 6 to 9 hold 179 groups with one article each, so they hold no article that is not the keep.
- The old script `dashboard/scripts/delete-legacy-articles.ts` reads the legacy schema. It uses the table `article`, the table `user_lesson_progress`, the tables `assignments` and `article_activity_logs`, cuid text ids, the env var `LEGACY_DATABASE_URL`, and the file `docs/content-plans/data/duplicates-levels-1-4.json`. It exits 1 on the new schema. Its first error line reads `relation "article" does not exist`.
- The old script refuses four cases: a package id, another level, an unapproved bank, and a table without the rule CASCADE. The package forms are `db.legacy.articleId`, `meta.replaces`, and `meta.printed.articleId`. The level column is `ra_level`. The unapproved bank rule skips with `--force`. It exits 2 for a usage error and 1 for a refusal.
- The old script order is: one read-only transaction, the printed plan, the Cloud SQL backup, the content copy, one delete transaction, and one log line.

## 3. The rules of the phase and where each one is proven

| Plan rule (plan.md lines 805 to 818) | Where this strategy proves it |
|---|---|
| No production write before Daniel's deletion Task (807) | Section 4, Task 10.5 and Task 10.6, and the review scope in section 9. |
| The dry run opens one read-only transaction and writes no row (808) | Row D10-1. |
| The apply path takes a backup first, then writes a content copy, then deletes in one transaction (809) | Row D10-9. |
| The copy and the delete log go to the `--out` folder; the script refuses a folder inside the repository (810) | Rows D10-9 and D10-10, and the CLI contract in section 5. |
| The apply path refuses without `--approval-ref <Task id>` (811) | Row D10-8. |
| The script reads `PRIMARY_V2_DATABASE_URL` through `dashboard/scripts/db/proxy-url.js`; no line prints the URL (812) | Rows D10-10 and D10-11, and the security row in section 4. |
| The script reads the delete rules from `information_schema` and refuses a rule that is not CASCADE (813) | Row D10-7. Section 5 names the scope of the check. |
| The refusals: a package id, a published article, a student row or a progress row, another level (814) | Rows D10-3, D10-4, D10-5, and D10-6. |
| Every evidence file holds 0 hits of `postgres(ql)?://` and 0 Thai characters (815) | Row D10-11, the acceptance in section 9, and the rehearsal in section 10. |
| Commit with explicit paths; never stage the forbidden files (816) | The acceptance in section 9. |
| No pnpm and no `npm install` (817) | The gates in section 6. |
| Mark the task `[~]` before a file outside `measure/` changes (818) | The gates in section 6, and the closed-file list in section 9. |

Two rules need a scope, because the new schema differs from the legacy one.

- Rule 813 (the delete rules). The check reads the rules of the tables that point at the four target tables. No foreign key points at them in the new schema, so the check finds no rule to refuse on the real database. The check must not read the rules of the tables that point at `articles`: four of those rules are not CASCADE, so that scope would refuse every target. The Red test proves the refusal with a fixture table.
- Rule 814 (the refusals). The strategy adds one refusal. The script refuses a target article that holds a dependent row. The dependent tables are `lesson_progress`, `primary_lesson_attempts`, `user_word_records`, `user_sentence_records`, `assignments`, `story_assignments`, `primary_voice_sessions`, and `primary_book_lessons`. The schema gives the reason. The rule of `assignments.article_id` reads NO ACTION in the new schema. The old script deleted the article row and let the rule CASCADE remove the assignments. The new script refuses that article and prints the count per table. The dry run shows every refusal, so the PM sees the count before any deletion.

The old script also refused a level whose bank has an unapproved package. The rules of this phase do not name that refusal, so the new script does not refuse it. The dry run prints the packages that use a target id, and Task 10.4 reads that list.

## 4. Risk and review applicability

| Scope | Risk | Reason |
|---|---|---|
| Phase 10 contract | high | The script deletes rows in production. A wrong row can remove student content. |
| Task 10.1 strategy | medium | It sets the rows, the mutants, and the refusal rules. |
| Task 10.2 Red | high | The rows must fail against the current code and the current absence of the script. |
| Task 10.3 Green | high | It writes the delete path and the refusal rules. |
| Task 10.4 review | high | A wrong deleted row blocks. The reviewer reads the diff and the rows. |
| Task 10.5 rehearsal | high | It runs the apply path on a copy of the real schema. |
| Task 10.6 production deletion | high | Daniel's deletion Task and a backup come first. |

| Review | Applies? | Proof |
|---|---|---|
| Security review | Yes, narrow | The script reads one env var and never prints it. The refusal gates hold before any delete. The script never deletes a student answer row. |
| UX/API review | Yes, narrow | The CLI contract holds the flags, the exit codes, and the output lines. |
| Adversarial testing | Yes, through M10-1 to M10-12 | Each mutant must fail its named row. |
| Browser review | No | This phase has no interface. |

## 5. Contract and architecture guardrails

- The script targets the new schema. The article table is `articles` with a uuid id. The child tables are `multiple_choice_questions`, `short_answer_questions`, `long_answer_questions`, and `sentencs_and_words_for_flashcard`.
- The script is one new file: `dashboard/scripts/delete-new-articles.ts`. It exports `parseDeleteArgs` and `main`. It changes no other script, no package, and no injector file.
- The database work sits in a function that takes a `Queryable`, the type of `dashboard/lib/inject/run.ts`. The CLI `main` connects with `pg`. The PGlite test calls the database function with a PGlite session.
- The dry run opens one read-only transaction (`BEGIN READ ONLY` then `ROLLBACK`) and writes no row. It prints the plan: each target class, its article uuid, and its labeled row count.
- The apply path takes a Cloud SQL backup first (`gcloud sql backups create`, then it waits for the backup to finish). Then it writes a content copy of the rows to the `--out` folder. Then it deletes in one transaction.
- The copy and the delete log go to the `--out` folder that the caller names. The script refuses a folder inside the repository.
- The apply path refuses without `--approval-ref <Task id>`. The value names Daniel's deletion Task.
- The script reads `PRIMARY_V2_DATABASE_URL` and rewrites it through `dashboard/scripts/db/proxy-url.js`. No line prints the URL.
- The script reads the delete rules from `information_schema` for the tables that point at the four target tables. It refuses a rule that is not CASCADE.
- The script reads the dependent tables from `information_schema`: the tables with a foreign key to `articles`, and the tables with a uuid column named `article_id`. It counts the rows of the target article in each of them. A table with a row makes the script refuse that article.
- The script refuses an id that a package uses. The four forms are `db.new.articleId`, `meta.replaces`, `db.legacy.articleId`, and `meta.printed.articleId`.
- The script refuses an article with `articles.is_published = true`.
- The script refuses an article that holds a dependent row. The dependent tables are `lesson_progress`, `primary_lesson_attempts`, `user_word_records`, `user_sentence_records`, `assignments`, `story_assignments`, `primary_voice_sessions`, and `primary_book_lessons`. The dry run prints the count per table.
- The script refuses an article whose `articles.level` differs from the level of its group.
- The script never deletes a `student_answers` row, a `user_activity` row, or a `mastery_evidence` row. The `question_id` of a student answer stays a text value with no foreign key.
- The script reads its targets at run time. The target file gives the articles, the packages give the ids that the current lesson uses, and the database gives the rows. It holds no hard-coded article id and no hard-coded row count. A count of 0 for a class is a valid result.
- Each run writes one log line. The apply appends one line to `delete-log.jsonl` in the out folder. The dry run writes no file.
- No line of the script or of the test holds a database URL, a password, or lesson text.

### The CLI contract

- `--apply` runs the delete path. Without the flag the script runs the dry run.
- `--approval-ref <Task id>` is required for `--apply`. A missing or empty value refuses with exit code 1.
- `--out <folder>` names the folder of the content copy and of the delete log. The apply path refuses a folder inside the repository.
- `--targets <file>` names the target file. The default is `docs/content-plans/data/duplicates-levels-5-9.json`.
- `--packages <dir>` names the package folder. The default is `content/primary`.
- `--db-env <NAME>` names the env var with the URL. The default is `PRIMARY_V2_DATABASE_URL`.
- `--no-backup` skips the Cloud SQL backup. Only a local copy run uses it. The production run does not use it.
- The exit code is 0 when the run ends as planned, 1 when the script refuses, and 2 for a usage error. The old script uses the same three codes.
- Each printed line holds labels, counts, and uuids only.
- The backup step takes an optional runner, the type `Runner` of `dashboard/lib/inject/gcloud.ts`. The Red test injects a runner that records the call.

## 6. Fixtures, doubles, and proof classes

- The tests run on PGlite with `dashboard/lib/inject/rehearsal-schema.sql`. The file holds `users`, `articles`, the four child tables, `primary_legacy_id_map`, and the three link tables.
- The Red test adds the tables that it seeds. The rehearsal fixture holds no student table, and the script reads the list of dependent tables from the catalog, so the test needs no other table of the new schema:
  - `student_answers` with a text `question_id` and no foreign key, the real shape.
  - `lesson_progress` with a uuid `article_id` and the rule CASCADE.
  - `primary_lesson_attempts` with a uuid `article_id` and the rule CASCADE.
  - `assignments` with a uuid `article_id` and no `ON DELETE` clause, the real shape. Its rule reads NO ACTION.
- The Red test adds one fixture-only table for row D10-7: a table with a foreign key to `multiple_choice_questions` and no `ON DELETE` clause. Its rule reads NO ACTION. This table exists only in the test. The new schema holds no foreign key to the four target tables.
- The fixture seeds articles at one level, articles at another level, a published article, articles with a dependent row, question rows, flashcard rows, and student answer rows. The dependent row sits in `lesson_progress`, in `primary_lesson_attempts`, and in `assignments`, in three separate target articles.
- The tests write ASCII package files in a temporary folder and pass that folder with `--packages`. The files hold `db.new.articleId`, `meta.replaces`, `db.legacy.articleId`, and `meta.printed.articleId` values.
- The tests write an ASCII target file in a temporary folder and pass it with `--targets`. The file holds the `groups` shape: `level`, `keep`, and `articles` with `id` and `title`.
- The tests write the out folder in a temporary folder outside the repository. One case names a folder inside the repository and expects a refusal.
- No test reads real packages, `content/primary`, `docs/content-plans/data/`, the shared fixture, or `checks.ts`.
- The PGlite session is the database for the plan and for the delete. The `pg` module is mocked only in the CLI test, to prove that a usage error and a missing `--approval-ref` make no connection. No mock replaces the PGlite database or the filesystem.
- Targeted Red and Green command:

```bash
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c 'cd dashboard && CI=true npx vitest run __tests__/delete-new-articles.test.ts'
```

- Project gates:

```bash
PROJECT_TESTS='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && CI=true npx vitest run"'
PROJECT_LINT='cd dashboard && npx eslint scripts/delete-new-articles.ts __tests__/delete-new-articles.test.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd dashboard && npx tsc --noEmit"'
```

Every Vitest and tsc command runs through one `heavy-run.sh`. No command runs pnpm or `npm install`. Accept an aggregate failure as pre-existing only when the same test name fails at the immutable `phase_base_sha` in a clean archive copy.

| Proof kind | What it proves | What it does not prove |
|---|---|---|
| Live behavior: PGlite tests | The refusal rules, the plan, the transaction, the log line, and the secret rule on the fixture schema. | The real schema of `primary_v2`. |
| Copy rehearsal | The script on a copy of the real schema, with labeled counts before and after the apply. | The production database. |
| Static architecture checks | Closed files, the closed file list of this phase, and no forbidden write. | Runtime output. |
| Deferred live behavior | The production deletion runs only after Daniel's deletion Task and a backup. | Not part of this phase. |

## 7. Rows, Red and Green gates, and mutants

Each row names a falsification condition. A missing test, a skipped test, or a test that passes against the current code fails Red.

| Row | Kind | Proof | Falsification | Mutant |
|---|---|---|---|---|
| D10-1 | RED | The dry run opens one read-only transaction and writes no row. A second run prints the same plan. | Fails on a written row or on a different plan. | M10-1 |
| D10-2 | RED | The plan prints each target class, its article uuid, and its labeled row count. The four classes are `multiple_choice_questions`, `short_answer_questions`, `long_answer_questions`, and `sentencs_and_words_for_flashcard`. | Fails on a missing class, a missing count, a missing uuid, or an unlabeled count. | M10-2 |
| D10-3 | RED | The script refuses an id that a package uses. The four forms are `db.new.articleId`, `meta.replaces`, `db.legacy.articleId`, and `meta.printed.articleId`. | Fails when the script plans or deletes that id. | M10-3 |
| D10-4 | RED | The script refuses an article with `articles.is_published = true`. | Fails when the script plans or deletes that article. | M10-4 |
| D10-5 | RED | The script refuses an article that holds a dependent row. The dependent tables are `lesson_progress`, `primary_lesson_attempts`, `user_word_records`, `user_sentence_records`, `assignments`, `story_assignments`, `primary_voice_sessions`, and `primary_book_lessons`. It never deletes a `student_answers` row. | Fails when the script plans that article, or when a student answer row goes. | M10-5 |
| D10-6 | RED | The script refuses an article whose `articles.level` differs from the level of its group. | Fails when the script plans that article. | M10-6 |
| D10-7 | RED | The script reads the delete rules from `information_schema` for the tables that point at the four target tables. It refuses a rule that is not CASCADE. | Fails when it plans a delete under such a rule. | M10-7 |
| D10-8 | RED | `--apply` refuses without `--approval-ref <Task id>`. A missing or empty value refuses. | Fails when it deletes without that value. | M10-8 |
| D10-9 | RED | The apply path takes the backup first, writes the content copy to `--out`, then deletes in one transaction. A failed delete leaves every row in place. | Fails on a missing step, a wrong order, or a partial delete. | M10-9 |
| D10-10 | RED | The apply writes exactly one line to `delete-log.jsonl` in the out folder. The dry run writes no file. | Fails on a missing line, on a second line, or on a line that holds a URL or lesson text. | M10-10 |
| D10-11 | RED | No line of the script or of the test holds a database URL, a password, or lesson text. | Fails on any hit. | M10-11 |
| D10-12 | RED | The delete touches only the rows of the plan. The deleted row count equals the sum of the plan counts. Every other row keeps its count. | Fails when a row outside the plan goes, or when a count differs. | M10-12 |

**Task 10.2 Red gate:** run the targeted command above. Require the intended rows to fail against the current code, zero skips, ESLint exit 0, and only `dashboard/__tests__/delete-new-articles.test.ts` added. **Task 10.3 Green gate:** require the targeted command, `REGRESSION_TESTS`, ESLint, and `PROJECT_CHECKS` to exit 0, with zero skips. **Closeout gate:** apply M10-1 to M10-12 in scratch copies. Each mutant must fail the row in the table below. A mutant that survives, or that fails another row only, fails the closeout. Record each result in `green-10-3-mutants-<sha8>.txt`.

| Mutant | Change | Required failing row |
|---|---|---|
| M10-1 | The dry run opens a write transaction, or it writes a row. | D10-1 |
| M10-2 | The plan drops a row class or a count. | D10-2 |
| M10-3 | The package id check drops `db.new.articleId` or `meta.replaces`. | D10-3 |
| M10-4 | The published check is dropped. | D10-4 |
| M10-5 | The dependent row check is dropped. | D10-5 |
| M10-6 | The level check is dropped. | D10-6 |
| M10-7 | The delete rule check is dropped. | D10-7 |
| M10-8 | The approval check is dropped. | D10-8 |
| M10-9 | The delete runs before the backup, or the transaction commits in parts. | D10-9 |
| M10-10 | The log line is dropped, or it holds the URL. | D10-10 |
| M10-11 | The script prints the URL or the lesson text. | D10-11 |
| M10-12 | The delete uses a wider condition than the plan. | D10-12 |

## 8. The count question (read only)

- The question: how many old question rows and flashcard rows remain after the injector's `deleteOthersNewSql`?
- The answer comes from a read-only query. It is not a number in the script, in the test, or in this part.
- The Red role and the Green role do not need the number. Their tests seed their own rows.
- The script reads its targets at run time. It holds no hard-coded id and no hard-coded count. A dry run on any database prints the counts of that database.
- The last recorded figures: before the level 9 write, the 49 level 9 keep articles held mcq 490, saq 245, and laq 243 old question rows. Evidence: `measure/runs/primary_injector_20261001/prod-count-l9-20261211.txt`, line 15. After the level 5 write on the real copy, the 50 keep articles held 0 old child rows, and the 42 untouched old articles still held their old rows. Evidence: `measure/runs/primary_injector_20261001/rehearsal-real-copy-20261210.txt`, step 6.
- The injector already deletes, in each write transaction, the rows of a rebuilt article that the package does not have. A count of 0 for a class is a valid result and never a reason to fail.
- Task 10.5 records the labeled counts of the copy before and after the apply. Task 10.6 records the counts of the dry run on production, before Daniel's Task runs.

## 9. Review, acceptance, and the intentionally red aggregate suite

- Task 10.4 reviews the head after Task 10.3, by a family other than Red and Green. It reads the diff, the test file, and the mutant file. Only a wrong deleted row blocks. Such a finding names a deleted row outside the plan, a refused row inside the plan, or a student row that goes. It also names a delete without a backup. Other findings go to `measure/tech-debt.md`.
- The acceptance runs the targeted test, `REGRESSION_TESTS`, `PROJECT_TESTS`, ESLint, and `PROJECT_CHECKS`. The phase diff holds only `dashboard/scripts/delete-new-articles.ts`, `dashboard/__tests__/delete-new-articles.test.ts`, and the Measure files of this track. The test file holds zero Thai characters and zero `measure/tracks` references.
- The acceptance checks the changed files for 0 hits of `postgres(ql)?://` and for 0 Thai characters.
- The acceptance checks the commit history of the phase. Every commit names its paths, and no commit holds `git add -A`, an amend, a reset, a revert, or a stash. No commit stages `video/**`, `dashboard/raw.json`, `dashboard/AGENTS.md`, or the `measure/runs/` files of another track.
- Between Red and Green, only the targeted command runs. The failure is intentional. At acceptance and at closeout, the aggregate suite must pass except exact failures proven at the immutable `phase_base_sha`.
- A task that changes a file outside `measure/` is marked `[~]` in `plan.md` before the change.

## 10. The copy rehearsal (Task 10.5)

- The PM runs the Cloud SQL export of `primary_v2` and gives a fresh copy. The request is `PM, deferred:advantage-pr`.
- The orchestrator restores the copy in a local PostgreSQL 17 container on 127.0.0.1. The export file stays outside the repository.
- The dry run runs first. It must exit 0 and print the plan with labeled counts. It runs with `--no-backup` and without `--apply`.
- The apply runs on the copy only. It names the Task of this phase as `--approval-ref`. It never points at production.
- The checks after the apply: the target rows are 0; every other row keeps its count; each refused article keeps its rows; the student answer rows keep their count. The log holds one line per run, and the out folder holds the content copy. `git status --porcelain -- content` prints 0 lines. The file holds 0 hits of `postgres(ql)?://` and 0 Thai characters.
- The rehearsal also proves the scope of the delete-rule check. The script does not refuse because of `assignments`, `primary_voice_sessions`, `story_assignments`, or `primary_book_lessons`. It refuses the article that holds a dependent row instead.
- The expected counts go on the plan line of Task 10.5. The rehearsal proves the script on the real schema. It does not prove the production delete.

## 11. Anti-pattern coverage and falsification

`measure/anti-patterns.md` holds A1 to A10. A1 and A8 are retired. The file holds no A11 entry.

| Class | Phase 10 defense and falsification |
|---|---|
| A1 | Retired. This phase adds no marker parser. Falsified if a future parser lacks explicit marker cases. |
| A2 | No consent-based publication occurs. Falsified if scope adds publication without consent or anonymization proof. |
| A3 | The rehearsal records labeled counts per row class and a total. The plan prints labeled counts. Falsified if an unlabeled count passes. |
| A4 | Red requires the intended failures and zero skips. The apply path needs a fixture that holds target rows. Falsified if an empty fixture passes as a delete proof. |
| A5 | Plan claims require captured command evidence. Falsified by a success claim whose cited command fails. |
| A6 | The production deletion stays behind Daniel's deletion Task. Falsified by a completion claim before that Task. |
| A7 | The scans match exact paths, keys, and URL patterns. No broad English-word filter. Falsified if a required hit disappears under a word filter. |
| A8 | Retired. No marker parser is added. Falsified if a future parser lacks explicit marker cases. |
| A9 | Acceptance checks the test file for `measure/tracks` references and requires zero hits. Falsified by any hit. |
| A10 | No generated facts change. Falsified if the phase changes generated facts without a refresh hook. |

Project note, outside the catalog: the PGlite rows prove the script on the fixture schema, and the copy rehearsal proves the script on the real schema. Falsified if synthetic proof is reported as real-schema proof.

## 12. Correction record

The drafted Phase 10 part of 2026-12-12 was confirmed and corrected on 2026-12-12.

- F1. The drafted part named no table for a student row or a progress row, and its fixture said the rehearsal schema holds student rows. The rehearsal schema holds no student table. The dependent tables of the new schema are `lesson_progress`, `primary_lesson_attempts`, `user_word_records`, `user_sentence_records`, `assignments`, `story_assignments`, `primary_voice_sessions`, and `primary_book_lessons`. The student answer table is `student_answers`, with a text `question_id` and no foreign key. The Red test adds the tables that it seeds. Section 6 and row D10-5 now name them.
- F2. The drafted part did not name the scope of the delete-rule check. The scope is the tables that point at the four target tables. The scope of the tables that point at `articles` would refuse every target, because the rules of `assignments`, `primary_voice_sessions`, `story_assignments`, and `primary_book_lessons` read NO ACTION. Row D10-7 and section 5 now name the scope.
- F3. The drafted part did not name the column of the level check. The column is `articles.level`. The injector writes it from the package level. Row D10-6 now names it.
- F4. The drafted part did not say how the script reads its targets. The script reads the target file, the packages, and the database at run time. It holds no hard-coded id and no hard-coded count. Section 5 and section 8 now say so.
- F5. The drafted part named an A11 row. The catalog holds no A11 entry. Its content stays as a project note in section 11.
- F6. The drafted part did not name the CLI flags for the target file, the package folder, the env var, and the local copy. Section 5 now names them, with the exit codes.
- F7. The drafted part did not say which files the script and the test may change. Section 9 names the closed files of the phase.
- F8. The drafted part did not name the rule that the script reads the dependent tables from the catalog. Section 5 now names that read, so the refusal covers every table of the new schema that names an article.

**Phase 10 record:** the deletion stays behind Daniel's gate. Task 10.5 runs on a copy only. Task 10.6 names Daniel's Task id as `--approval-ref`.
