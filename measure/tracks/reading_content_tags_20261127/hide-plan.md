# Hide plan: the 132 library articles

Track `reading_content_tags_20261127`, Task 4.6. Written on 2026-11-28.

Daniel answered yes on 2026-11-28 04:42 ICT (Task cVE0OUh5R2NCZDBYbTRzTA, reply VHAzc1dYMldYeWY5X3dLRQ, through the PM): hide the 132 candidates of `hide-candidates.csv`. Hide only. Never delete rows. The same 132 ids and nothing else.

## Inputs

| File | sha256 |
|---|---|
| `~/Desktop/handoff/library-prune-proposal-2026-11-28/hide-candidates.csv` (132 rows) | `32825110a82723973977c3c16696d8cbf9b238ea09ee651a1002ee02f82de46f` |
| `measure/tracks/reading_content_tags_20261127/hide-ids.json` (the 132 legacy ids, sorted) | `e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53` |

The 132 ids of the CSV are the same set as the `hide` list of `prune-proposal.json`. No id is in the `keep` list. Keep (439) plus hide (132) is 571.

## Which database

- **The live database is `primary_v2`** on the Cloud SQL instance `cloud-sql` (project `reading-advantage`). The live Primary app (`reading-advantage-monorepo/apps/primary-advantage`) reads it since the cutover of 2026-10-20. The secret is `PRIMARY_V2_DATABASE_URL` in project `primary-advantage`.
- **The legacy database (`primary_advantage`, Prisma) gets no write.** The cutover spec (D1, runbook steps 8 and rollback) keeps it untouched as the rollback target. No app writes to it after the traffic switch. A hide there changes nothing that a student sees.
- Tutor reads the view `tutor_compat.article`. The view has no `is_draft` column, so the hide does not change what Tutor reads.

## Table, column, and mapping

- Table `public.articles`, column `is_draft` (boolean, not null, default false). The column exists in production (schema `packages/db/src/schema/content.ts`). The legacy import copied it from the legacy `article.is_draft`.
- The hide sets `is_draft = true`. The script changes no other column (not `updated_at`, not `is_published`).
- The CSV holds legacy cuid ids. The table `primary_legacy_id_map` maps them: `table_name = 'article'`, `legacy_id` (the cuid), `new_id` (the uuid of `articles.id`). The primary key is `(table_name, legacy_id)`, and `(table_name, new_id)` is unique, so each id maps to one row.

## How the library treats a hidden article

- The Read page list (`apps/primary-advantage/server/models/articleModel.ts`, `getArticlesWithParams`) always adds `is_draft = false`. A hidden article is not in the student library and not in the teacher list on the Read page. The count of the list also drops.
- The direct article page, the lesson page, the history, the reminders, and the assignments load an article by id without the flag. A student with progress on a hidden article still sees that history. An existing assignment still opens.
- No row is deleted. The rows in `user_activity`, `lesson_progress`, `assignments`, `article_activity_logs`, questions, and flashcards stay. The dry run prints their counts.
- The legacy app used the same rule (`isDraft: false` in its list query).

## Why no row is deleted

Daniel's answer is "hide only". A delete cascades to progress, assignments, and flashcards. A flag is reversible in one statement. The script has one write statement: `update articles set is_draft = true where id = any($1::uuid[]) and is_draft = false`. A test checks that the script has no `delete from`, no `truncate`, and no `alter table`.

## Live activity on hidden articles

The dry run of 2026-11-28 (`hide-log-20261128.md`) found rows that point at the 132 targets: 62 in `user_activity`, 4 in `lesson_progress`, 1 in `article_activity_logs`, and 0 in `assignments`.

- These rows stay. The hide changes no row except the `is_draft` flag of the 132 articles.
- The hidden articles still open by id (article page, lesson page, history). Only the library list drops them.
- The use counts in the prune proposal were from before the cutover. The live counts above are the current ones. Nobody can call a hidden article unused from the proposal counts alone.

## Apply guards

`--apply` refuses before any write unless both checks pass:

- `assertApprovedIds`: the ids file has the sha256 `e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53`. A file with the same ids and other bytes is refused.
- `assertTargetDatabase`: `current_database()` is exactly `primary_v2`.

`applyHide` then runs `BEGIN`, the parameterized `UPDATE` of `is_draft`, and a row-count check. It runs `COMMIT` only when the count matches the plan. Otherwise it runs `ROLLBACK`. It never deletes.

## Script

`dashboard/scripts/hide-library-articles.ts` (the Workbooks database scripts live in `dashboard/scripts/`, with `pg`, like `delete-legacy-articles.ts`). Test: `dashboard/__tests__/hide-library-articles.test.ts`.

The database URL comes from the Cloud SQL proxy on `127.0.0.1:5433` (`dashboard/scripts/db/proxy-url.js` changes the host). No step prints the URL.

```bash
# Proxy (keep it open in its own terminal)
cloud-sql-proxy --gcloud-auth --address 127.0.0.1 --port 5433 reading-advantage:asia-southeast1:cloud-sql

cd dashboard
export PRIMARY_V2_DATABASE_URL="$(gcloud secrets versions access latest --secret=PRIMARY_V2_DATABASE_URL --project=primary-advantage | node scripts/db/proxy-url.js)"
npx tsx scripts/hide-library-articles.ts --dry-run                 # READ ONLY: counts; writes ~/.cache/p46/before-others.json
npx tsx scripts/hide-library-articles.ts --export --cloud-backup   # READ ONLY: row backup, restore SQL, manifest; a Cloud SQL backup
npx tsx scripts/hide-library-articles.ts --apply                   # ONE transaction; refuses unless 132 found, 0 unexpected; rolls back on a count mismatch
npx tsx scripts/hide-library-articles.ts --readback                # expects targets hidden 132, inventory visible 439, other articles unchanged
```

## Unhide (reversal)

- All 132: run `~/.cache/p46/restore-is-draft.sql` (written by `--export`; it sets each row back to its value before the hide), or run this statement:

```sql
update articles a set is_draft = false
from primary_legacy_id_map m
where m.table_name = 'article' and m.new_id = a.id
  and m.legacy_id = any(:ids);  -- :ids = the array in hide-ids.json
```

- One article: the same statement with one legacy id.

## Backup before the write

- `--export` writes `~/.cache/p46/articles-132-rows.json` (the full rows), `restore-is-draft.sql`, and `manifest.json` (sha256 of both files). `--apply` refuses without the manifest or when a sha256 differs.
- `--export --cloud-backup` also takes a Cloud SQL backup of the instance `cloud-sql` and writes its id in the manifest.
