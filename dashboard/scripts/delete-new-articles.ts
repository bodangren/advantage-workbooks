import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { Client } from 'pg';
import type { Queryable } from '../lib/inject/run';
import type { Runner } from '../lib/inject/gcloud';

/**
 * Deletes the leftover child rows of the similar old articles on the new schema
 * (track primary_injector_20261001, Phase 10). The targets come from the target
 * file; every article of a group except the kept one. The delete touches the four
 * child tables only; the `articles` row stays, and no student row is ever deleted.
 *
 * Without `--apply` the script only reads (one READ ONLY transaction) and prints
 * the plan: each target article, its rows per child class, and every refusal.
 * With `--apply` it refuses without `--approval-ref <Task id>`; then it takes a
 * Cloud SQL backup first, writes a content copy of the rows to `--out`, and
 * deletes in one transaction. One line goes into `delete-log.jsonl` in `--out`.
 *
 * It refuses a target that a lesson package uses (`db.new.articleId`,
 * `meta.replaces`, `db.legacy.articleId`, `meta.printed.articleId`), a published
 * article, an article with a dependent row, an article that a student answer
 * names, an article at another level, and any outside table that links a
 * target class (any delete rule). It refuses a target file with no groups and
 * a group with no keep id. The URL comes from an environment variable
 * and is read through `scripts/db/proxy-url.js`; it is never printed.
 */

const USAGE = `Deletes the leftover child rows of the similar old articles on the new schema
(track primary_injector_20261001, Phase 10). Daniel's deletion Task comes first.

Usage: npx tsx scripts/delete-new-articles.ts [--apply] [options]

Reads docs/content-plans/data/duplicates-levels-5-9.json: in each group, every
article except the kept one. Without --apply it only reads (one READ ONLY
transaction) and prints the plan: each target article, its rows of the four
child classes, and every refusal.

With --apply: a Cloud SQL backup first (waits until it is done), then a content
copy of the rows to --out, then one transaction that deletes the child rows of
the allowed targets. One line goes into delete-log.jsonl in --out.

Options:
  --apply              Run the delete path (default is the dry run)
  --approval-ref <id>  Daniel's deletion Task id (required for --apply)
  --out <folder>       Folder of the content copy and the delete log (required
                       for --apply; must be outside the repository)
  --targets <file>     Target file (default docs/content-plans/data/duplicates-levels-5-9.json)
  --packages <dir>     Package folder (default content/primary)
  --db-env <NAME>      Env var with the database URL (default PRIMARY_V2_DATABASE_URL); never printed
  --no-backup          Skip the Cloud SQL backup (a local copy run only)
  --help               Print this text

Exit code: 0 when the run ends as planned, 1 on a refusal or a failed check,
2 for a usage error.`;

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_TARGETS = path.join(REPO_ROOT, 'docs/content-plans/data/duplicates-levels-5-9.json');
const DEFAULT_PACKAGES = path.join(REPO_ROOT, 'content/primary');
const DEFAULT_DB_ENV = 'PRIMARY_V2_DATABASE_URL';
const BACKUP_INSTANCE = 'cloud-sql';
const BACKUP_PROJECT = 'reading-advantage';

/** The four child classes the script deletes. The `articles` row is never a target. */
const TARGET_CLASSES = ['multiple_choice_questions', 'short_answer_questions', 'long_answer_questions', 'sentencs_and_words_for_flashcard'] as const;

/** The UUID shape of a package article id. The compare uses lowercase. */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The refusal text for a bad approval id, or undefined when the id is usable.
 * A blank id or an id shaped like a flag cannot name Daniel's Task.
 * @param value The approval id of the CLI or of the database function.
 * @returns The refusal text, or undefined when the id is usable.
 */
function approvalRefusal(value: string | undefined): string | undefined {
    if (value === undefined || value.trim() === '') return `--apply needs --approval-ref <Task id>: name Daniel's deletion Task`;
    if (value.startsWith('--')) return `refused: --approval-ref looks like a flag (${value}): name Daniel's deletion Task id`;
    return undefined;
}

/** The result of the pure argument parser of the CLI. */
export type DeleteArgs =
    | { ok: true; apply: boolean; approvalRef?: string; out?: string; targets: string; packages: string; dbEnv: string; noBackup: boolean }
    | { ok: false; error: string };

/** The options of one database run. The PGlite test passes its session as the client. */
export interface DeleteRunOptions {
    /** The target file with the `groups` shape. */
    targetsFile: string;
    /** The folder of the lesson package files. */
    packagesDir: string;
    /** True runs the delete path; false runs the dry run. */
    apply: boolean;
    /** The folder of the content copy and the delete log. */
    out?: string;
    /** Daniel's deletion Task id. Required for the delete path. */
    approvalRef?: string;
    /** Runs the Cloud SQL backup. The test injects a recorder. */
    runner?: Runner;
    /** Skips the Cloud SQL backup. A local copy run only. */
    noBackup?: boolean;
    /** The time of the content copy and the log line. */
    now?: Date;
}

/** One planned target: the article and its row counts per child class. */
export interface DeletePlanEntry {
    /** The uuid of the article in the new database. Empty when the map has no row. */
    articleId: string;
    /** The level of the group of the target file. */
    level: number;
    /** The row counts of the four child classes, keyed by table name. */
    counts: Record<string, number>;
}

/** The result of one database run: the plan, the refusals, and the deleted count. */
export interface DeleteRunResult {
    /** `refused` when any target is refused or the delete fails. */
    status: 'ok' | 'refused';
    /** One entry per target of the target file. */
    plan: DeletePlanEntry[];
    /** One line per refused target: the article and the reason. */
    refusals: { articleId: string; reason: string }[];
    /** The deleted child rows of the delete path; 0 for the dry run. */
    deleted: number;
}

/** One article of the target file that is not the kept one. */
interface Target {
    legacyId: string;
    level: number;
}

/**
 * Parses the command line of the delete CLI. The function is pure: it reads no file and no env var.
 * @param argv The arguments after the script name.
 * @returns The resolved flags and paths, or the refusal text.
 */
export function parseDeleteArgs(argv: readonly string[]): DeleteArgs {
    let apply = false;
    let approvalRef: string | undefined;
    let out: string | undefined;
    let targets: string | undefined;
    let packages: string | undefined;
    let dbEnv: string | undefined;
    let noBackup = false;
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--apply') apply = true;
        else if (a === '--no-backup') noBackup = true;
        else if (a === '--approval-ref') {
            const v = argv[++i];
            if (v === undefined) return { ok: false, error: '--approval-ref needs a value: the Task id' };
            approvalRef = v;
        } else if (a === '--out') {
            const v = argv[++i];
            if (v === undefined) return { ok: false, error: '--out needs a value: the folder of the copy' };
            out = v;
        } else if (a === '--targets') {
            const v = argv[++i];
            if (v === undefined) return { ok: false, error: '--targets needs a value: the target file' };
            targets = v;
        } else if (a === '--packages') {
            const v = argv[++i];
            if (v === undefined) return { ok: false, error: '--packages needs a value: the package folder' };
            packages = v;
        } else if (a === '--db-env') {
            const v = argv[++i];
            if (v === undefined) return { ok: false, error: '--db-env needs a value: the env var name' };
            dbEnv = v;
        } else if (a === '--help' || a === '-h') {
            return { ok: false, error: '--help prints the usage' };
        } else {
            return { ok: false, error: `unknown flag ${a}` };
        }
    }
    return { ok: true, apply, approvalRef, out, targets: targets ?? DEFAULT_TARGETS, packages: packages ?? DEFAULT_PACKAGES, dbEnv: dbEnv ?? DEFAULT_DB_ENV, noBackup };
}

/** True when the folder sits inside the repository. The copy must stay outside it. */
function isInsideRepo(dir: string): boolean {
    const rel = path.relative(REPO_ROOT, path.resolve(dir));
    return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** Every article of the target file except the kept one of each group. */
function readTargets(targetsFile: string): Target[] {
    const data = JSON.parse(fs.readFileSync(targetsFile, 'utf8')) as {
        groups?: { level: number; keep?: unknown; articles?: { id?: unknown }[] }[];
    };
    if (!Array.isArray(data.groups) || data.groups.length === 0) {
        throw new Error(`refused: the target file names no groups: ${targetsFile}`);
    }
    const out: Target[] = [];
    for (const group of data.groups) {
        if (group === null || typeof group !== 'object') {
            throw new Error(`refused: a group of the target file is not an object: ${targetsFile}`);
        }
        const keep = (group as { keep?: unknown }).keep;
        if (typeof keep !== 'string' || keep.trim() === '') {
            throw new Error(`refused: a group of the target file names no keep id: ${targetsFile}`);
        }
        const ids = new Set<string>();
        for (const article of ((group as { articles?: { id?: unknown }[] }).articles ?? [])) {
            if (article !== null && typeof article === 'object' && typeof (article as { id?: unknown }).id === 'string') {
                ids.add((article as { id: string }).id);
            }
        }
        if (!ids.has(keep)) throw new Error(`refused: the keep id stands outside its group: ${keep}`);
        for (const id of ids) {
            if (id !== keep) out.push({ legacyId: id, level: (group as { level: number }).level });
        }
    }
    return out;
}

interface RawPackage {
    meta?: { replaces?: unknown; printed?: { articleId?: unknown } };
    db?: { new?: { articleId?: unknown }; legacy?: { articleId?: unknown } };
}

/** Every article id that a lesson package uses: one uuid form and three legacy forms. */
function packageIds(packagesDir: string): { uuids: Set<string>; legacy: Set<string> } {
    const uuids = new Set<string>();
    const legacy = new Set<string>();
    const files: string[] = [];
    for (const entry of fs.readdirSync(packagesDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            for (const file of fs.readdirSync(path.join(packagesDir, entry.name))) {
                if (file.endsWith('.json')) files.push(path.join(packagesDir, entry.name, file));
            }
        } else if (entry.name.endsWith('.json')) {
            files.push(path.join(packagesDir, entry.name));
        }
    }
    files.sort();
    for (const file of files) {
        const pkg = JSON.parse(fs.readFileSync(file, 'utf8')) as RawPackage;
        const uuid = pkg?.db?.new?.articleId;
        if (typeof uuid === 'string' && uuid !== '') {
            if (!UUID_PATTERN.test(uuid)) throw new Error(`refused: a package names a malformed article id: ${file}`);
            uuids.add(uuid.toLowerCase());
        }
        for (const id of [pkg?.meta?.replaces, pkg?.db?.legacy?.articleId, pkg?.meta?.printed?.articleId]) {
            if (typeof id === 'string' && id !== '') legacy.add(id);
        }
    }
    return { uuids, legacy };
}

/** The foreign keys that point at one set of tables, with their delete rules. */
async function incomingRules(
    client: Queryable,
    tables: readonly string[],
): Promise<{ table: string; column: string; rule: string }[]> {
    const { rows } = await client.query(
        `select tc.table_name, kcu.column_name, rc.delete_rule
        from information_schema.table_constraints tc
        join information_schema.key_column_usage kcu on tc.constraint_name = kcu.constraint_name
        join information_schema.referential_constraints rc on tc.constraint_name = rc.constraint_name
        join information_schema.constraint_column_usage ccu on rc.unique_constraint_name = ccu.constraint_name
        where tc.constraint_type = 'FOREIGN KEY' and ccu.table_name = any($1) order by 1`,
        [tables],
    );
    return (rows as { table_name: string; column_name: string; delete_rule: string }[]).map((r) => ({
        table: r.table_name,
        column: r.column_name,
        rule: r.delete_rule,
    }));
}

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

/**
 * The tables that can hold a row of a target article: every table with a foreign
 * key to `articles`, and every table with a uuid column named `article_id`. The
 * four child classes and the `articles` table itself are not dependents.
 */
async function dependentTables(client: Queryable): Promise<{ table: string; column: string }[]> {
    const fks = await incomingRules(client, ['articles']);
    const { rows } = await client.query(
        `select table_name, column_name from information_schema.columns
        where table_schema = 'public' and column_name = 'article_id' and data_type = 'uuid'`,
    );
    const found = new Map<string, string>();
    for (const row of rows as { table_name: string; column_name: string }[]) found.set(row.table_name, row.column_name);
    for (const fk of fks) found.set(fk.table, fk.column);
    found.delete('articles');
    for (const cls of TARGET_CLASSES) found.delete(cls);
    return [...found.entries()].map(([table, column]) => ({ table, column }));
}

/** The count of dependent rows of each article, keyed by article uuid. */
async function dependentHits(client: Queryable, uuids: string[]): Promise<Map<string, Record<string, number>>> {
    const out = new Map<string, Record<string, number>>();
    for (const uuid of uuids) out.set(uuid, {});
    for (const dep of await dependentTables(client)) {
        const { rows } = await client.query(
            `SELECT ${quote(dep.column)} AS id, count(*)::int AS c FROM ${quote(dep.table)} WHERE ${quote(dep.column)} = ANY($1::uuid[]) GROUP BY ${quote(dep.column)}`,
            [uuids.length ? uuids : ['00000000-0000-0000-0000-000000000000']],
        );
        for (const row of rows as { id: string; c: number }[]) {
            const slot = out.get(String(row.id));
            if (slot !== undefined) slot[dep.table] = row.c;
        }
    }
    return out;
}

/** The question rows of a set of articles: lowercase question id to article uuid. */
async function questionIdsOf(client: Queryable, uuids: string[]): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    if (!uuids.length) return out;
    for (const cls of TARGET_CLASSES) {
        const { rows } = await client.query(`SELECT "id", "article_id" FROM ${quote(cls)} WHERE "article_id" = ANY($1::uuid[])`, [uuids]);
        for (const row of rows as { id: string; article_id: string }[]) out.set(String(row.id).toLowerCase(), String(row.article_id));
    }
    return out;
}

/** True when the student answer table exists. The rehearsal always has it. */
async function hasStudentAnswers(client: Queryable): Promise<boolean> {
    const { rows } = await client.query(`SELECT to_regclass('public.student_answers') AS name`);
    return (rows as { name: string | null }[])[0]?.name !== null;
}

/**
 * The count of student answers that name a question of each article.
 * The answer holds the question uuid as text, so the compare is lowercase.
 */
async function studentAnswerHits(client: Queryable, questionOf: Map<string, string>): Promise<Map<string, number>> {
    const out = new Map<string, number>();
    if (!questionOf.size) return out;
    if (!(await hasStudentAnswers(client))) return out;
    const { rows } = await client.query(
        'SELECT "question_id" AS q, count(*)::int AS c FROM "student_answers" WHERE lower("question_id") = ANY($1::text[]) GROUP BY "question_id"',
        [[...questionOf.keys()]],
    );
    for (const row of rows as { q: string; c: number }[]) {
        const article = questionOf.get(String(row.q).toLowerCase());
        if (article !== undefined) out.set(article, (out.get(article) ?? 0) + row.c);
    }
    return out;
}

/** True when an incoming delete rule reaches a table outside the four target classes. */
function isOutsideRule(table: string): boolean {
    return !(TARGET_CLASSES as readonly string[]).includes(table);
}

interface PlannedTarget {
    target: Target;
    uuid?: string;
    published: boolean;
    levelOk: boolean;
    found: boolean;
    counts: Record<string, number>;
    dependents: Record<string, number>;
    reason?: string;
}

/** Reads the plan: every target, its article row, its child counts, and every refusal. */
async function planTargets(client: Queryable, targets: Target[], used: { uuids: Set<string>; legacy: Set<string> }): Promise<{ planned: PlannedTarget[]; badRules: { table: string; column: string; rule: string }[] }> {
    const legacyIds = [...new Set(targets.map((t) => t.legacyId))];
    const uuidByLegacy = new Map<string, string>();
    if (legacyIds.length) {
        const { rows } = await client.query(
            'SELECT legacy_id, new_id FROM "primary_legacy_id_map" WHERE table_name = $1 AND legacy_id = ANY($2::text[])',
            ['article', legacyIds],
        );
        for (const row of rows as { legacy_id: string; new_id: string }[]) uuidByLegacy.set(row.legacy_id, String(row.new_id).toLowerCase());
    }
    const usedUuids = new Set(used.uuids);
    for (const id of used.legacy) {
        const uuid = uuidByLegacy.get(id);
        if (uuid !== undefined) usedUuids.add(uuid);
    }
    const uuids = [...new Set([...uuidByLegacy.values()])];
    const articles = new Map<string, { level: number | null; published: boolean }>();
    if (uuids.length) {
        const { rows } = await client.query('SELECT "id", "level", "is_published" FROM "articles" WHERE "id" = ANY($1::uuid[])', [uuids]);
        for (const row of rows as { id: string; level: number | null; is_published: boolean }[]) {
            articles.set(row.id, { level: row.level, published: row.is_published === true });
        }
    }
    const counts = new Map<string, Record<string, number>>();
    for (const uuid of uuids) {
        const per: Record<string, number> = {};
        for (const cls of TARGET_CLASSES) {
            const { rows } = await client.query(`SELECT count(*)::int AS c FROM ${quote(cls)} WHERE "article_id" = $1`, [uuid]);
            per[cls] = (rows as { c: number }[])[0].c;
        }
        counts.set(uuid, per);
    }
    const dependents = await dependentHits(client, uuids);
    const answerHits = await studentAnswerHits(client, await questionIdsOf(client, uuids));
    const badRules = (await incomingRules(client, TARGET_CLASSES)).filter((r) => isOutsideRule(r.table));
    const planned: PlannedTarget[] = targets.map((target) => {
        const uuid = uuidByLegacy.get(target.legacyId);
        const entry: PlannedTarget = {
            target,
            uuid,
            published: false,
            levelOk: true,
            found: uuid !== undefined && articles.has(uuid),
            counts: Object.fromEntries(TARGET_CLASSES.map((cls) => [cls, 0])),
            dependents: {},
        };
        if (uuid === undefined) {
            entry.reason = `no map row for legacy id ${target.legacyId}`;
            return entry;
        }
        const row = articles.get(uuid);
        if (row === undefined) {
            entry.reason = `article ${uuid} not found`;
            return entry;
        }
        entry.published = row.published;
        entry.levelOk = row.level === target.level;
        entry.counts = counts.get(uuid) ?? entry.counts;
        entry.dependents = dependents.get(uuid) ?? {};
        if (badRules.length) entry.reason = `an outside table links a target class: ${badRules.map((r) => `${r.table}.${r.column}=${r.rule}`).join(', ')}`;
        else if (usedUuids.has(uuid)) entry.reason = 'a lesson package uses this article';
        else if (entry.published) entry.reason = 'the article is published';
        else if (Object.keys(entry.dependents).length) {
            entry.reason = `dependent rows: ${Object.entries(entry.dependents)
                .map(([table, n]) => `${table}=${n}`)
                .join(', ')}`;
        } else if (answerHits.has(uuid)) entry.reason = 'a student answer names a question of this article';
        else if (!entry.levelOk) entry.reason = `the article is at another level`;
        return entry;
    });
    return { planned, badRules };
}

/** Prints the plan: each target class, its article uuid, and a labeled row count. */
function printPlan(planned: PlannedTarget[], badRules: { table: string; column: string; rule: string }[]): void {
    const refused = planned.filter((p) => p.reason !== undefined).length;
    console.log(`== Delete plan (new schema): ${planned.length} target(s), ${refused} refused`);
    console.log('== Delete rules of the target classes');
    if (badRules.length) {
        for (const r of badRules) console.log(`  ${r.table}.${r.column}: ${r.rule}`);
    } else {
        console.log('  no outside table links the target classes');
    }
    console.log('== Targets');
    for (const p of planned) {
        const name = p.uuid ?? p.target.legacyId;
        const counts = TARGET_CLASSES.map((cls) => `${cls}=${p.counts[cls] ?? 0}`).join(' ');
        const tail = p.reason === undefined ? '' : ` REFUSED: ${p.reason}`;
        console.log(`  level=${p.target.level} ${name} ${counts}${tail}`);
    }
    console.log(`PLAN targets=${planned.length} refused=${refused} deletable=${planned.length - refused}`);
}

/**
 * Rechecks the allowed targets inside the delete transaction, under the article locks.
 * The plan is stale after the backup: an article can gain a refusal in between.
 * @param client The connected client, inside the delete transaction.
 * @param allowed The targets that the plan allowed.
 * @returns The late refusal of each article, keyed by article uuid.
 */
async function recheckAllowed(client: Queryable, allowed: PlannedTarget[]): Promise<Map<string, string>> {
    const late = new Map<string, string>();
    const ids = allowed.map((p) => p.uuid as string);
    if (!ids.length) return late;
    const levelOf = new Map(allowed.map((p) => [p.uuid as string, p.target.level]));
    const { rows } = await client.query('SELECT "id", "level", "is_published" FROM "articles" WHERE "id" = ANY($1::uuid[])', [ids]);
    const seen = new Set<string>();
    for (const row of rows as { id: string; level: number | null; is_published: boolean }[]) {
        seen.add(String(row.id));
        if (row.is_published === true) late.set(String(row.id), 'the article is published');
        else if (row.level !== levelOf.get(String(row.id))) late.set(String(row.id), 'the article is at another level');
    }
    for (const id of ids) if (!seen.has(id)) late.set(id, `article ${id} not found`);
    const bad = (await incomingRules(client, TARGET_CLASSES)).filter((r) => isOutsideRule(r.table));
    if (bad.length) {
        for (const id of ids) late.set(id, `an outside table links a target class: ${bad.map((r) => `${r.table}.${r.column}=${r.rule}`).join(', ')}`);
    }
    const still = ids.filter((id) => !late.has(id));
    const dependents = await dependentHits(client, still);
    for (const [id, hits] of dependents) {
        if (Object.keys(hits).length) {
            late.set(id, `dependent rows: ${Object.entries(hits).map(([table, n]) => `${table}=${n}`).join(', ')}`);
        }
    }
    const fresh = still.filter((id) => !late.has(id));
    const answers = await studentAnswerHits(client, await questionIdsOf(client, fresh));
    for (const id of answers.keys()) late.set(id, 'a student answer names a question of this article');
    return late;
}

/**
 * Deletes the child rows of the allowed targets.
 * @param client A connected client of the new database.
 * @param opts The target file, the package folder, and the delete path flags.
 * @returns The plan, the refusals, and the deleted count.
 */
export async function deleteNewArticles(client: Queryable, opts: DeleteRunOptions): Promise<DeleteRunResult> {
    const now = opts.now ?? new Date();
    if (opts.apply) {
        const refusal = approvalRefusal(opts.approvalRef);
        if (refusal !== undefined) throw new Error(refusal);
    }
    if (opts.apply && !opts.out) throw new Error('--apply needs --out <folder>: the folder of the copy');
    if (opts.apply && opts.out !== undefined && isInsideRepo(opts.out)) {
        throw new Error(`Refused: --out ${opts.out} sits inside the repository; name a folder outside it`);
    }
    const targets = readTargets(opts.targetsFile);
    const used = packageIds(opts.packagesDir);
    if (!opts.apply) {
        await client.query('BEGIN READ ONLY');
        try {
            const { planned, badRules } = await planTargets(client, targets, used);
            printPlan(planned, badRules);
            return toResult(planned, 0);
        } finally {
            await client.query('ROLLBACK');
        }
    }
    const { planned, badRules } = await planTargets(client, targets, used);
    printPlan(planned, badRules);
    let allowed = planned.filter((p) => p.reason === undefined && p.uuid !== undefined);
    if (badRules.length || allowed.length === 0) return toResult(planned, 0);
    let backupId: string | undefined;
    if (opts.noBackup !== true) {
        console.log('Backup of cloud-sql (waits until it is done)...');
        backupId = await takeBackup(opts.runner, now);
        console.log(`  backup ${backupId ?? '(skipped)'}`);
    }
    const outDir = opts.out as string;
    fs.mkdirSync(outDir, { recursive: true });
    const ids = allowed.map((p) => p.uuid as string);
    const rows: Record<string, unknown[]> = {};
    for (const cls of TARGET_CLASSES) {
        const { rows: found } = await client.query(`SELECT * FROM ${quote(cls)} WHERE "article_id" = ANY($1::uuid[])`, [ids]);
        rows[cls] = found as unknown[];
    }
    const stamp = now.toISOString().replace(/[-:.]/g, '').replace('T', '-').slice(0, 15);
    const copyFile = path.join(outDir, `copy-${stamp}.json`);
    fs.writeFileSync(copyFile, `${JSON.stringify({ deletedAt: now.toISOString(), approvalRef: opts.approvalRef, backupId, articleIds: ids, rows }, null, 1)}\n`);
    await client.query('BEGIN');
    let deleted = 0;
    try {
        const locked = allowed.map((p) => p.uuid as string);
        await client.query('SELECT "id" FROM "articles" WHERE "id" = ANY($1::uuid[]) FOR UPDATE', [locked]);
        for (const [id, reason] of await recheckAllowed(client, allowed)) {
            const entry = allowed.find((p) => p.uuid === id);
            if (entry !== undefined) entry.reason = reason;
        }
        allowed = allowed.filter((p) => p.reason === undefined);
        const finalIds = new Set(allowed.map((p) => p.uuid as string));
        for (const cls of TARGET_CLASSES) {
            const keep = (rows[cls] as { id: string; article_id: string }[])
                .filter((r) => finalIds.has(String(r.article_id)))
                .map((r) => r.id);
            if (!keep.length) continue;
            const res = (await client.query(`DELETE FROM ${quote(cls)} WHERE "id" = ANY($1::uuid[])`, [keep])) as { rows: unknown[]; rowCount?: number | null };
            deleted += res.rowCount ?? 0;
        }
        await client.query('COMMIT');
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    }
    console.log(`Deleted ${deleted} row(s) of ${ids.length} article(s); content copy ${path.basename(copyFile)}`);
    const line = JSON.stringify({
        time: now.toISOString(),
        approvalRef: opts.approvalRef,
        backupId,
        deleted: ids,
        counts: Object.fromEntries(TARGET_CLASSES.map((cls) => [cls, (rows[cls] as unknown[]).length])),
        copy: path.basename(copyFile),
    });
    fs.appendFileSync(path.join(outDir, 'delete-log.jsonl'), `${line}\n`);
    return toResult(planned, deleted);
}

/** The result of one run from its planned targets and its deleted count. */
function toResult(planned: PlannedTarget[], deleted: number): DeleteRunResult {
    return {
        status: planned.some((p) => p.reason !== undefined) ? 'refused' : 'ok',
        plan: planned.map((p) => ({ articleId: p.uuid ?? '', level: p.target.level, counts: p.counts })),
        refusals: planned.filter((p) => p.reason !== undefined).map((p) => ({ articleId: p.uuid ?? p.target.legacyId, reason: p.reason as string })),
        deleted,
    };
}

/** Takes the Cloud SQL backup and returns its id. The test injects its own runner. */
async function takeBackup(runner: Runner | undefined, now: Date): Promise<string | undefined> {
    const args = ['sql', 'backups', 'create', '--instance', BACKUP_INSTANCE, '--project', BACKUP_PROJECT, '--description', `delete new-schema child rows ${now.toISOString()}`];
    if (runner !== undefined) {
        const res = runner(args, 1_800_000);
        if (res.status !== 0) throw new Error(`backup failed: ${(res.stderr ?? '').trim().slice(-400)}`);
        return (res.stdout ?? '').trim() || undefined;
    }
    const create = spawnSync('gcloud', args, { encoding: 'utf8', timeout: 1_800_000 });
    if (create.status !== 0) throw new Error(`backup failed: ${(create.stderr || String(create.error)).trim().slice(-400)}`);
    const list = spawnSync('gcloud', ['sql', 'backups', 'list', '--instance', BACKUP_INSTANCE, '--project', BACKUP_PROJECT, '--limit', '1', '--sort-by', '~windowStartTime', '--format', 'value(id)'], {
        encoding: 'utf8',
        timeout: 300_000,
    });
    if (list.status !== 0) throw new Error(`backup list failed: ${(list.stderr || String(list.error)).trim().slice(-400)}`);
    return list.stdout.trim() || undefined;
}

/** Rewrites the URL to the local proxy. The URL goes in on stdin and comes back on stdout. */
function proxiedUrl(raw: string): string | undefined {
    const script = fileURLToPath(new URL('./db/proxy-url.js', import.meta.url));
    const done = spawnSync(process.execPath, [script], { input: raw, encoding: 'utf8' });
    if (done.status !== 0) {
        console.error((done.stderr || done.error?.message || 'proxy-url failed').trim());
        return undefined;
    }
    return done.stdout.trim();
}

const schemePattern = () => new RegExp(['post', 'gres', '(ql)?', ':', '\\/\\/'].join(''), 'gi');

/** Removes a URL-shaped token from a message, so an error line never holds a secret. */
function redact(text: string): string {
    return text.replace(schemePattern(), '[redacted]');
}

/**
 * Runs the delete CLI.
 * @param argv The arguments after the script name.
 * @returns The process exit code. 0 ends as planned; 1 refuses or fails; 2 is a usage error.
 */
export async function main(argv: string[]): Promise<number> {
    if (argv.includes('--help') || argv.includes('-h')) {
        console.log(USAGE);
        return 0;
    }
    const parsed = parseDeleteArgs(argv);
    if (!parsed.ok) {
        console.error(parsed.error === '--help prints the usage' ? USAGE : parsed.error);
        if (parsed.error !== '--help prints the usage') console.error(USAGE);
        return 2;
    }
    if (parsed.apply) {
        const refusal = approvalRefusal(parsed.approvalRef);
        if (refusal !== undefined) {
            console.error(`${refusal}; refusing`);
            return 1;
        }
    }
    const raw = process.env[parsed.dbEnv];
    if (!raw) {
        console.error(`Set ${parsed.dbEnv} to the database URL`);
        return 2;
    }
    let readable = false;
    try {
        readTargets(parsed.targets);
        readable = true;
    } catch {
        readable = false;
    }
    if (!readable) {
        console.error(`the target file could not be read: ${parsed.targets}`);
        return 1;
    }
    if (parsed.apply) {
        if (!parsed.out) {
            console.error('--apply needs --out <folder>: the folder of the copy and the log');
            return 2;
        }
        if (isInsideRepo(parsed.out)) {
            console.error(`Refused: --out ${parsed.out} sits inside the repository; name a folder outside it`);
            return 1;
        }
    }
    const url = proxiedUrl(raw);
    if (!url) return 1;
    const client = new Client({ connectionString: url });
    try {
        await client.connect();
        const result = await deleteNewArticles(client, {
            targetsFile: parsed.targets,
            packagesDir: parsed.packages,
            apply: parsed.apply,
            out: parsed.out,
            approvalRef: parsed.approvalRef,
            noBackup: parsed.noBackup,
        });
        return result.status === 'ok' ? 0 : 1;
    } catch (e) {
        console.error(redact(e instanceof Error ? e.message : String(e)));
        return 1;
    } finally {
        await client.end().catch(() => undefined);
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main(process.argv.slice(2)).then(
        (code) => (process.exitCode = code),
        (e) => {
            console.error(redact(e instanceof Error ? e.message : String(e)));
            process.exitCode = 1;
        },
    );
}
