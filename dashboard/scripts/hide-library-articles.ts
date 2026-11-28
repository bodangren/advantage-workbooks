import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Client } from 'pg';

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const TRACK_ID = 'reading_content_tags_20261127';

/**
 * Finds the folder of this track: measure/tracks first, measure/archive after closeout.
 * @param repoRoot The repository root.
 * @returns The path of the track folder. Throws when neither folder exists.
 */
export function resolveTrackDir(repoRoot: string): string {
    for (const parent of ['tracks', 'archive']) {
        const dir = path.join(repoRoot, 'measure', parent, TRACK_ID);
        if (fs.existsSync(dir)) return dir;
    }
    throw new Error(`track folder not found: measure/tracks/${TRACK_ID} or measure/archive/${TRACK_ID}`);
}

const USAGE = `Hides old Primary library articles on the live Primary database (primary_v2).
Track reading_content_tags_20261127, Task 4.6. Daniel (2026-11-28, Task cVE0OUh5R2NCZDBYbTRzTA):
hide the 132 candidates; hide only, never delete rows.

The hide flag is articles.is_draft. The student library query (apps/primary-advantage,
getArticlesWithParams) always filters is_draft = false. No row is deleted. Progress, activity,
assignment, and flashcard rows stay. Unhide: set is_draft back to false (see hide-plan.md).

Usage: npx tsx scripts/hide-library-articles.ts <mode> [options]

Modes:
  --dry-run    READ ONLY. Maps the legacy ids through primary_legacy_id_map. Prints found, not
               found, already hidden, the flag counts, and the write right. Writes the fingerprint
               of every other article to <cache>/before-others.json. Never writes to the database.
  --export     READ ONLY. Writes the full rows of the target articles, a restore SQL, and a
               manifest with sha256 to <cache>/ (the row backup). Never writes to the database.
               With --cloud-backup it also takes a Cloud SQL backup and puts its id in the manifest.
  --apply      Checks the manifest and the export files, then in ONE transaction sets
               is_draft = true on exactly the target rows. It refuses when an id is not found or
               unexpected, and it rolls back when the UPDATE row count is not the planned count.
  --readback   READ ONLY. Prints hidden among the targets, visible among the inventory, and
               compares every other article with <cache>/before-others.json.

Options:
  --ids <file>        Target ids: a JSON array or a CSV with an "id" column
                      (default hide-ids.json in measure/tracks/reading_content_tags_20261127,
                      or measure/archive/reading_content_tags_20261127 after closeout)
  --inventory <file>  prune-proposal.json with keep and hide (default: the track file)
  --db-env <NAME>     Env var with the database URL (default PRIMARY_V2_DATABASE_URL); never printed
  --cache <dir>       Backup and fingerprint folder (default ~/.cache/p46)
  --cloud-backup      With --export: a Cloud SQL backup of instance cloud-sql (project reading-advantage)`;

/** A legacy id resolved to a live article row. */
export interface MappedRow {
    legacyId: string;
    newId: string;
    isDraft: boolean;
    raLevel: number | null;
}

/** The result of planning the hide. */
export interface HidePlan {
    ok: boolean;
    errors: string[];
    found: number;
    notFound: string[];
    unexpected: string[];
    levelMismatch: string[];
    alreadyHidden: string[];
    toHide: string[];
    expectedRowCount: number;
    sql: string;
}

/** The only write statement of this script. It changes one flag and never deletes. */
export const HIDE_SQL = 'update articles set is_draft = true where id = any($1::uuid[]) and is_draft = false';

/** The sha256 of the approved hide-ids.json (Daniel, 2026-11-28). --apply refuses any other ids file. */
export const APPROVED_IDS_SHA256 = 'e5ff91fd6268068e8c8d8d102b56c3a092b8f4e9d4a1401e1cd0096540369a53';

/** The only database that --apply may write to: the live Primary database. */
export const TARGET_DATABASE = 'primary_v2';

const CUID = /^c[a-z0-9]{24}$/;

/**
 * Checks that the ids file is byte for byte the approved hide-ids.json.
 * @param buf The raw bytes (or text) of the ids file.
 * Throws when the sha256 differs, even if the ids are the same set.
 */
export function assertApprovedIds(buf: Buffer | string): void {
    const actual = crypto.createHash('sha256').update(buf).digest('hex');
    if (actual !== APPROVED_IDS_SHA256) {
        throw new Error(`Refused: the ids file is not the approved ids file (sha256 ${actual}, approved ${APPROVED_IDS_SHA256})`);
    }
}

/**
 * Checks that the connection points at the live Primary database.
 * @param name The value of current_database().
 * Throws unless the name is exactly primary_v2.
 */
export function assertTargetDatabase(name: string): void {
    if (name !== TARGET_DATABASE) throw new Error(`Refused: the target database is "${name}", not ${TARGET_DATABASE}`);
}

/**
 * Reads the target legacy ids from a JSON array or from a CSV with an "id" column.
 * @param text The file text.
 * @returns The ids, sorted. Throws on a duplicate, an empty list, or an id that is not a legacy cuid.
 */
export function parseHideIds(text: string): string[] {
    const trimmed = text.trim();
    let ids: string[];
    if (trimmed.startsWith('[')) {
        ids = JSON.parse(trimmed) as string[];
    } else {
        const lines = trimmed.split(/\r?\n/);
        const col = lines[0].split(',').indexOf('id');
        if (col < 0) throw new Error('the CSV has no "id" column');
        ids = lines.slice(1).filter((l) => l.trim()).map((l) => l.split(',')[col]);
    }
    if (!ids.length) throw new Error('no ids');
    const bad = ids.filter((i) => typeof i !== 'string' || !CUID.test(i));
    if (bad.length) throw new Error(`not a legacy id: ${bad.slice(0, 5).join(', ')}`);
    if (new Set(ids).size !== ids.length) throw new Error('duplicate ids');
    return [...ids].sort();
}

/**
 * Plans the hide: exactly the expected ids, nothing else. Rows that are hidden already are left out
 * of the UPDATE, so a second run plans 0 rows.
 * @param expectedIds The legacy ids that Daniel approved.
 * @param mapped The live rows that the database returned for those ids.
 * @param expectedLevels Optional level of each expected id; a different live level is an error.
 * @returns The plan; `ok` is false when any id is not found, unexpected, duplicated, or at another level.
 */
export function planHide(expectedIds: string[], mapped: MappedRow[], expectedLevels?: Map<string, number>): HidePlan {
    const expected = new Set(expectedIds);
    const errors: string[] = [];
    const byLegacy = new Map<string, MappedRow>();
    const newIds = new Set<string>();
    const unexpected: string[] = [];
    for (const r of mapped) {
        if (!expected.has(r.legacyId)) {
            unexpected.push(r.legacyId);
            continue;
        }
        if (byLegacy.has(r.legacyId) || newIds.has(r.newId)) errors.push(`duplicate mapping for ${r.legacyId}`);
        byLegacy.set(r.legacyId, r);
        newIds.add(r.newId);
    }
    const notFound = expectedIds.filter((i) => !byLegacy.has(i));
    const levelMismatch = expectedLevels
        ? [...byLegacy.values()].filter((r) => expectedLevels.has(r.legacyId) && expectedLevels.get(r.legacyId) !== r.raLevel).map((r) => r.legacyId)
        : [];
    if (notFound.length) errors.push(`${notFound.length} id(s) not found`);
    if (unexpected.length) errors.push(`${unexpected.length} unexpected id(s)`);
    if (levelMismatch.length) errors.push(`${levelMismatch.length} id(s) at another level`);
    const rows = [...byLegacy.values()];
    const alreadyHidden = rows.filter((r) => r.isDraft).map((r) => r.legacyId).sort();
    const toHide = rows.filter((r) => !r.isDraft).map((r) => r.newId).sort();
    return {
        ok: errors.length === 0,
        errors,
        found: byLegacy.size,
        notFound,
        unexpected: unexpected.sort(),
        levelMismatch: levelMismatch.sort(),
        alreadyHidden,
        toHide,
        expectedRowCount: toHide.length,
        sql: HIDE_SQL,
    };
}

/**
 * Checks the UPDATE row count against the plan.
 * @param expected The planned row count.
 * @param actual The row count that the database returned.
 * Throws when the two differ, so the caller rolls back.
 */
export function assertRowCount(expected: number, actual: number | null): void {
    if (actual !== expected) throw new Error(`row count ${actual} is not the planned ${expected}: rolled back`);
}

/** The part of a pg client that applyHide uses. */
export interface HideClient {
    query(sql: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number | null }>;
}

/**
 * Runs the hide in ONE transaction: BEGIN, a locked read of the target rows (FOR UPDATE), the plan
 * check on those locked rows, the parameterized UPDATE of is_draft, and a row-count check. It runs
 * COMMIT only on a match and ROLLBACK on any failure. It never deletes.
 * @param client A connected pg client (or a stand-in with the same query method).
 * @param ids The approved legacy ids.
 * @param levels Optional expected level of each id.
 * @returns The number of rows hidden. Throws when a locked row is missing, unexpected, or at another level, or when the count differs.
 */
export async function applyHide(client: HideClient, ids: string[], levels?: Map<string, number>): Promise<number> {
    await client.query('BEGIN');
    try {
        const locked = (await client.query(READS.mapForUpdate, [ids])).rows as { legacy_id: string; new_id: string; is_draft: boolean; ra_level: number | null }[];
        const plan = planHide(ids, toMapped(locked), levels);
        if (!plan.ok || plan.found !== ids.length) throw new Error(`Refused: ${plan.errors.join('; ') || 'not every id found'}`);
        const res = await client.query(plan.sql, [plan.toHide]);
        assertRowCount(plan.expectedRowCount, res.rowCount);
        await client.query('COMMIT');
        return plan.expectedRowCount;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    }
}

const READS = {
    mapForUpdate: `select m.legacy_id, a.id::text as new_id, a.is_draft, a.ra_level
        from primary_legacy_id_map m join articles a on a.id = m.new_id
        where m.table_name = 'article' and m.legacy_id = any($1) for update of a`,
    map: `select m.legacy_id, a.id::text as new_id, a.is_draft, a.ra_level
        from primary_legacy_id_map m join articles a on a.id = m.new_id
        where m.table_name = 'article' and m.legacy_id = any($1)`,
    others: `select count(*)::int as total, count(*) filter (where is_draft)::int as hidden,
        md5(coalesce(string_agg(id::text || ':' || is_draft::text, ',' order by id), '')) as fingerprint
        from articles where not (id = any($1::uuid[]))`,
    rights: `select has_table_privilege(current_user, 'public.articles', 'UPDATE') as can_update,
        (select rolsuper from pg_roles where rolname = current_user) as superuser,
        current_setting('default_transaction_read_only') as default_read_only`,
    links: `select
        (select count(*)::int from user_activity where target_id = any($1)) as user_activity,
        (select count(*)::int from lesson_progress where article_id = any($1::uuid[])) as lesson_progress,
        (select count(*)::int from assignments where article_id = any($1::uuid[])) as assignments,
        (select count(*)::int from article_activity_logs where article_id = any($1::uuid[])) as activity_logs`,
};

function sha256(file: string): string {
    return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function toMapped(rows: { legacy_id: string; new_id: string; is_draft: boolean; ra_level: number | null }[]): MappedRow[] {
    return rows.map((r) => ({ legacyId: r.legacy_id, newId: r.new_id, isDraft: r.is_draft, raLevel: r.ra_level }));
}

function list(ids: string[]): string {
    return ids.length ? ` (${ids.join(', ')})` : '';
}

function printPlan(plan: HidePlan, total: number): void {
    console.log(`targets: ${total}`);
    console.log(`found: ${plan.found} of ${total}`);
    console.log(`not found: ${plan.notFound.length}${list(plan.notFound)}`);
    console.log(`unexpected: ${plan.unexpected.length}${list(plan.unexpected)}`);
    console.log(`level mismatch: ${plan.levelMismatch.length}${list(plan.levelMismatch)}`);
    console.log(`already hidden (is_draft = true): ${plan.alreadyHidden.length}${list(plan.alreadyHidden)}`);
    console.log(`visible now (is_draft = false): ${plan.toHide.length}`);
    console.log(`planned UPDATE rows: ${plan.expectedRowCount}`);
}

/**
 * Starts a Cloud SQL backup of the instance and waits until it is done.
 * @param instance The Cloud SQL instance.
 * @param project The Google Cloud project.
 * @returns The id of the newest backup after the run.
 */
export function cloudSqlBackup(instance: string, project: string): string {
    const run = (args: string[]) => {
        const r = spawnSync('gcloud', args, { encoding: 'utf8', timeout: 1_800_000 });
        if (r.status !== 0) throw new Error(`gcloud ${args.slice(0, 3).join(' ')} failed: ${(r.stderr || String(r.error)).trim().slice(-400)}`);
        return r.stdout.trim();
    };
    run(['sql', 'backups', 'create', '--instance', instance, '--project', project, '--description', `hide 132 library articles ${new Date().toISOString()}`]);
    return run(['sql', 'backups', 'list', '--instance', instance, '--project', project, '--limit', '1', '--sort-by', '~windowStartTime', '--format', 'value(id)']);
}

interface Inventory {
    keep: { id: string; raLevel: number }[];
    hide: { id: string; raLevel: number }[];
}

async function main(argv: string[]): Promise<number> {
    let mode = '';
    let idsFile = '';
    let invFile = '';
    let dbEnv = 'PRIMARY_V2_DATABASE_URL';
    let cache = path.join(os.homedir(), '.cache/p46');
    let cloudBackup = false;
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--help' || a === '-h') {
            console.log(USAGE);
            return 0;
        } else if (['--dry-run', '--export', '--apply', '--readback'].includes(a)) {
            if (mode) {
                console.error('Give one mode');
                return 2;
            }
            mode = a.slice(2);
        } else if (a === '--ids') idsFile = argv[++i];
        else if (a === '--inventory') invFile = argv[++i];
        else if (a === '--db-env') dbEnv = argv[++i];
        else if (a === '--cache') cache = argv[++i];
        else if (a === '--cloud-backup') cloudBackup = true;
        else {
            console.error(USAGE);
            return 2;
        }
    }
    if (!mode) {
        console.error(USAGE);
        return 2;
    }
    const url = process.env[dbEnv];
    if (!url) {
        console.error(`Set ${dbEnv} to the database URL`);
        return 2;
    }
    if (!idsFile || !invFile) {
        const trackDir = resolveTrackDir(REPO_ROOT);
        idsFile ||= path.join(trackDir, 'hide-ids.json');
        invFile ||= path.join(trackDir, 'prune-proposal.json');
    }
    const idsBuf = fs.readFileSync(idsFile);
    if (mode === 'apply') {
        try {
            assertApprovedIds(idsBuf);
        } catch (e) {
            console.error(e instanceof Error ? e.message : e);
            return 1;
        }
    }
    const ids = parseHideIds(idsBuf.toString('utf8'));
    const inv = JSON.parse(fs.readFileSync(invFile, 'utf8')) as Inventory;
    if (JSON.stringify(inv.hide.map((h) => h.id).sort()) !== JSON.stringify(ids)) {
        console.error('Refused: the ids are not the hide list of the inventory file');
        return 1;
    }
    const levels = new Map(inv.hide.map((h) => [h.id, h.raLevel] as [string, number]));
    console.log(`mode: ${mode}`);
    console.log(`ids file: ${path.basename(idsFile)} (${ids.length} ids) sha256 ${sha256(idsFile)}`);
    console.log(`inventory: ${inv.keep.length} keep + ${inv.hide.length} hide = ${inv.keep.length + inv.hide.length}`);
    fs.mkdirSync(cache, { recursive: true });
    const beforeFile = path.join(cache, 'before-others.json');
    const manifestFile = path.join(cache, 'manifest.json');

    const client = new Client({ connectionString: url });
    await client.connect();
    try {
        const db = (await client.query('select current_database() as name')).rows[0].name as string;
        console.log(`database: ${db}`);
        if (mode !== 'apply') {
            await client.query('BEGIN READ ONLY');
            try {
                const mapped = toMapped((await client.query(READS.map, [ids])).rows);
                const plan = planHide(ids, mapped, levels);
                const targetIds = mapped.filter((r) => ids.includes(r.legacyId)).map((r) => r.newId).sort();
                if (mode === 'dry-run') {
                    printPlan(plan, ids.length);
                    const r = (await client.query(READS.rights)).rows[0];
                    console.log(`write right: can_update=${r.can_update} superuser=${r.superuser} default_read_only=${r.default_read_only}`);
                    const l = (await client.query(READS.links, [targetIds])).rows[0];
                    console.log(`rows that point at the targets (they stay): user_activity ${l.user_activity}, lesson_progress ${l.lesson_progress}, assignments ${l.assignments}, article_activity_logs ${l.activity_logs}`);
                    const o = (await client.query(READS.others, [targetIds])).rows[0];
                    fs.writeFileSync(beforeFile, `${JSON.stringify({ time: new Date().toISOString(), database: db, targets: targetIds, others: o }, null, 1)}\n`);
                    console.log(`other articles: ${o.total} (hidden ${o.hidden}); fingerprint ${o.fingerprint}`);
                    console.log(`before file: ${beforeFile}`);
                    console.log(plan.ok ? 'plan: OK' : `plan: REFUSED (${plan.errors.join('; ')})`);
                    return plan.ok ? 0 : 1;
                }
                if (mode === 'export') {
                    if (!plan.ok) {
                        console.error(`Refused: ${plan.errors.join('; ')}`);
                        return 1;
                    }
                    const rows = (await client.query('select * from articles where id = any($1::uuid[]) order by id', [targetIds])).rows;
                    const stamp = new Date().toISOString();
                    const rowsFile = path.join(cache, 'articles-132-rows.json');
                    const restoreFile = path.join(cache, 'restore-is-draft.sql');
                    fs.writeFileSync(rowsFile, `${JSON.stringify({ time: stamp, database: db, rows }, null, 1)}\n`);
                    const restore = ['-- Restores is_draft of the target articles to the values before the hide.', 'begin;']
                        .concat([...mapped].sort((a, b) => (a.newId < b.newId ? -1 : 1)).map((m) => `update articles set is_draft = ${m.isDraft} where id = '${m.newId}'; -- ${m.legacyId}`))
                        .concat(['commit;']);
                    fs.writeFileSync(restoreFile, `${restore.join('\n')}\n`);
                    const backupId = cloudBackup ? cloudSqlBackup('cloud-sql', 'reading-advantage') : undefined;
                    const manifest = {
                        time: stamp,
                        database: db,
                        rows: rows.length,
                        cloudSqlBackup: backupId ? { instance: 'cloud-sql', project: 'reading-advantage', id: backupId } : null,
                        files: { [path.basename(rowsFile)]: sha256(rowsFile), [path.basename(restoreFile)]: sha256(restoreFile) },
                    };
                    fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 1)}\n`);
                    console.log(`exported rows: ${rows.length}`);
                    console.log(`row backup: ${rowsFile} sha256 ${manifest.files[path.basename(rowsFile)]}`);
                    console.log(`restore SQL: ${restoreFile} sha256 ${manifest.files[path.basename(restoreFile)]}`);
                    console.log(`cloud sql backup: ${backupId ?? 'not taken'}`);
                    console.log(`manifest: ${manifestFile} sha256 ${sha256(manifestFile)}`);
                    return rows.length === ids.length ? 0 : 1;
                }
                // readback
                const invIds = [...inv.keep.map((k) => k.id), ...ids];
                const invRows = toMapped((await client.query(READS.map, [invIds])).rows);
                const keepSet = new Set(inv.keep.map((k) => k.id));
                const hidden = plan.alreadyHidden.length;
                console.log(`targets hidden: ${hidden} of ${ids.length}; targets visible: ${plan.toHide.length}`);
                console.log(`inventory found: ${invRows.length} of ${invIds.length}`);
                console.log(`inventory visible (is_draft = false): ${invRows.filter((r) => !r.isDraft).length}`);
                console.log(`inventory hidden (is_draft = true): ${invRows.filter((r) => r.isDraft).length}`);
                console.log(`keep articles hidden: ${invRows.filter((r) => keepSet.has(r.legacyId) && r.isDraft).length} of ${inv.keep.length}`);
                if (!fs.existsSync(beforeFile)) {
                    console.error(`No ${beforeFile}: run --dry-run first`);
                    return 1;
                }
                const before = JSON.parse(fs.readFileSync(beforeFile, 'utf8')) as { targets: string[]; others: { total: number; hidden: number; fingerprint: string } };
                const o = (await client.query(READS.others, [before.targets])).rows[0];
                const same = o.fingerprint === before.others.fingerprint;
                console.log(`other articles: before ${before.others.total} (hidden ${before.others.hidden}), now ${o.total} (hidden ${o.hidden}); fingerprint ${same ? 'unchanged' : 'CHANGED'}`);
                const pass = hidden === ids.length && same;
                console.log(pass ? 'readback: OK' : 'readback: NOT OK');
                return pass ? 0 : 1;
            } finally {
                await client.query('ROLLBACK');
            }
        }

        // apply
        try {
            assertTargetDatabase(db);
        } catch (e) {
            console.error(e instanceof Error ? e.message : e);
            return 1;
        }
        if (!fs.existsSync(manifestFile)) {
            console.error(`Refused: no backup manifest ${manifestFile}; run --export first`);
            return 1;
        }
        const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as { database: string; rows: number; files: Record<string, string> };
        for (const [name, sum] of Object.entries(manifest.files)) {
            const f = path.join(cache, name);
            if (!fs.existsSync(f) || sha256(f) !== sum) {
                console.error(`Refused: backup file ${f} is missing or its sha256 differs from the manifest`);
                return 1;
            }
        }
        if (manifest.database !== db || manifest.rows !== ids.length) {
            console.error('Refused: the backup manifest is for another database or another row count');
            return 1;
        }
        console.log(`backup: ${manifestFile} (${manifest.rows} rows; sha256 checked)`);
        if (!fs.existsSync(beforeFile)) {
            console.error(`Refused: no ${beforeFile}; run --dry-run first`);
            return 1;
        }
        const hidden = await applyHide(client, ids, levels);
        console.log(`hidden now: ${hidden} row(s) (is_draft = true); deleted: 0`);
        return 0;
    } finally {
        await client.end();
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
    main(process.argv.slice(2)).then(
        (code) => (process.exitCode = code),
        (e) => {
            console.error(e instanceof Error ? e.message : e);
            process.exitCode = 1;
        },
    );
}
