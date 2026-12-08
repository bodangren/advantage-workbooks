# Plan: Primary injector

*Status: reopened 2026-12-08 (PM): goal: the 550 finished level 5-9 packages can go into the app; dry runs and local copies only*
*E12 real write: no write (decision 2026-11-27); C10 verified 248 of 250*

Track: `primary_injector_20261001`

## Phase 1: Field map

- [x] Legacy, new, and Tutor field inventory → `docs/content-plans/primary-db-field-map.md` (from the code), commit 46689a71
- [x] JSON shapes of `sentences`, `words`, the translations, and the flashcard rows: from the code (types and generators), and checked against the live database. Evidence: `measure/runs/primary_injector_20261001/verify-new-c10-20261127.txt`, commit 21c53d7a
    - 2026-11-25 (queue item 6): the shapes are in `docs/content-plans/primary-db-field-map.md` v1.4.
    - 2026-11-27: the PM decided on database access (Daniel's word: the credentials are ours). The source is Secret Manager, project `primary-advantage`, secret `PRIMARY_V2_DATABASE_URL`. An agent reads it only inside the command that needs it and never prints, logs, or writes it. Read-only checks run now. A real write needs three conditions: a fresh backup, a dry run with the expected counts, and a verify that matches after the write.
    - 2026-11-27 (task C10): `verify-lessons.ts --target new` on the production database `primary_v2` (instance `cloud-sql`, through the Cloud SQL proxy). List: the 250 packages with `db.legacy` ids (`tags.json` `legacy` not null; the same 250 as `db.legacy` in the package files). Result: 248 match with the bucket check (app files, public HTTP, Tutor clips). 2 differ in `sentencs_and_words_for_flashcard.words`: `origins-2/l06` and `origins-3.2/p13`. Both packages had the audio rebuilt on 2026-10-30 (commit 17667344), and `approval.audio` and `approval.lesson` are draft.
    - The bucket-only check of the 1500 objects in the 9 inject logs is included in the 250 verify runs.

## Phase 2: Contract and tests

- [x] Pure mapping functions: package → legacy rows, bucket objects, upsert SQL (`lib/inject/`, 13 tests); package → new rows comes with `--target new` (commit 46689a71)
- [x] Real Postgres with the legacy schema (commit 91c27852): PGlite in the test process loads the 62 Prisma migrations (a Podman pull from Docker Hub did not get through); integration tests: insert, second run, update in place, verify, rollback, stored types

## Phase 3: Implement

- [x] `inject-lessons.ts`: backup, dry run, transaction, upload, verify, ids back into the package, run log (commit 46689a71)
- [x] `verify-lessons.ts` (read-only session; commit 46689a71)
- [x] E12 (2026-11-27, orchestrator default): no real write. 248 of 250 packages match on production; the 2 others (origins-2/l06, origins-3.2/p13) differ only in the rebuilt audio words, are at approval draft, and the injector refuses a draft lesson; the live app keeps the older audio, which works. The write follows only when the two lessons are approved: then a backup on instance cloud-sql, the dry run (22 update, 0 insert each), the real write, and a matching verify. Evidence: measure/runs/primary_injector_20261001/verify-new-c10-20261127.txt, inject-dry-run-new-e12-20261127.txt; commit d5a116a9.

## Phase 4: Cutover support

- [~] Verify on the cutover test database (Oct 7) and after the deploy (Sunday Oct 11); calendar of 2026-10-06. Rehearsal 1 (2026-10-08, local copies): `primary_legacy_20261008` 250 of 250 match; `primary_rehearsal1_20261008` 239 of 250 match, and the 11 others differ only in the question `order` (the ETL numbers tied `createdAt` rows with no tie-breaker; fix `ORDER BY "createdAt", id` sent to the monorepo session). ETL run 4 (integration 7bb6b1065, same ids): 250 of 250 match. Open: rehearsal 2 and the deploy
- [~] `--target new` with `legacy_id_map`: inject (dry run only) and verify (`verify-lessons.ts --target new`, `verifyPackageNew`, tests). CNT-01 (rehearsal 3, 2026-10-20, Daniel approved): one real write of origins-3.2/p08 into the local copy `primary_rehearsal3_20261020` after the Graph backfills: 22 update, 0 insert, article uuid kept (f49af510); verify --target new: matches; package files restored, nothing committed. 2026-11-27 (C10): production `primary_v2` verify: 248 of 250 match (see Phase 1 and E12). Open: the first real write into the production new database after the cutover
- [ ] Update `measure/tech-debt.md` and `measure/lessons-learned.md`
