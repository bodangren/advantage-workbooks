// @vitest-environment node
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import type { Queryable } from '../lib/inject/run';
import type { Runner } from '../lib/inject/gcloud';

/**
 * Rows D10-1 to D10-12 of test-strategy.md (Phase 10, deletion script for the new schema).
 *
 * The script `dashboard/scripts/delete-new-articles.ts` does not exist yet. Every test loads it
 * with a dynamic import inside the test, so each row fails by itself.
 *
 * The contract of the module (the Red role writes it; the Green role implements it):
 *
 *   export function parseDeleteArgs(argv: string[]): unknown
 *   export async function main(argv: string[]): Promise<number>
 *   export async function deleteNewArticles(client: Queryable, opts: DeleteRunOptions): Promise<DeleteRunResult>
 *
 * `main` is the CLI. It reads the env var named by `--db-env` (the default is
 * `PRIMARY_V2_DATABASE_URL`) and connects with `pg`. `deleteNewArticles` holds the database work
 * and takes a `Queryable`, so the PGlite session of this test is the database. It prints the plan
 * (the dry run) and it writes the content copy and the log line (the apply path).
 *
 * The delete touches the four child tables only:
 * `multiple_choice_questions`, `short_answer_questions`, `long_answer_questions`, and
 * `sentencs_and_words_for_flashcard`. The `articles` row is not a target class, so it stays.
 * The delete rule check reads the rules of the tables that point at those four tables.
 *
 * The target file holds groups. Each group holds `level`, `keep`, and `articles`. Each article
 * entry holds `id` (the legacy id) and `title`. The script reads the legacy id of a target and
 * finds its uuid in `primary_legacy_id_map`.
 *
 * The package folder holds ASCII package files. The script reads the four id forms of a package:
 * `db.new.articleId`, `meta.replaces`, `db.legacy.articleId`, and `meta.printed.articleId`.
 */

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_SQL = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');
const SCRIPT_PATH = path.join(DASHBOARD, 'scripts/delete-new-articles.ts');
const SEED_TIME = new Date('2026-01-01T00:00:00Z');

const TARGET_CLASSES = ['multiple_choice_questions', 'short_answer_questions', 'long_answer_questions', 'sentencs_and_words_for_flashcard'] as const;
type TargetClass = (typeof TARGET_CLASSES)[number];

/** The tables that the fixture adds. The rehearsal schema holds no student table (F1). */
const EXTRA_SQL = `
CREATE TABLE "student_answers" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "question_id" text NOT NULL,
    "user_id" text,
    "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "lesson_progress" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid NOT NULL REFERENCES "articles" ("id") ON DELETE CASCADE,
    "user_id" text,
    "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "primary_lesson_attempts" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid NOT NULL REFERENCES "articles" ("id") ON DELETE CASCADE,
    "user_id" text,
    "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE "assignments" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "article_id" uuid NOT NULL REFERENCES "articles" ("id"),
    "user_id" text,
    "created_at" timestamp NOT NULL DEFAULT now()
);
`;

/** The fixture-only table of row D10-7: a foreign key to a target table with no ON DELETE clause. */
const RULE_FIXTURE_SQL = `
CREATE TABLE "fixture_question_notes" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "question_id" uuid NOT NULL REFERENCES "multiple_choice_questions" ("id"),
    "note" text NOT NULL
);
`;

/**
 * The fixture-only table of row R3: a foreign key to a target table with the rule CASCADE.
 * A delete of the target row takes the note row with it, so the delete reaches a table
 * outside the four target classes.
 */
const CASCADE_RULE_FIXTURE_SQL = `
CREATE TABLE "fixture_cascade_notes" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "question_id" uuid NOT NULL REFERENCES "multiple_choice_questions" ("id") ON DELETE CASCADE,
    "note" text NOT NULL
);
`;

/**
 * The fixture-only foreign key of row R12: a link from one target class to another
 * target class, with the rule CASCADE. The new schema holds no such key.
 */
const QUESTION_CASCADE_FIXTURE_SQL = `
ALTER TABLE "short_answer_questions" ADD COLUMN "mcq_ref" uuid REFERENCES "multiple_choice_questions" ("id") ON DELETE CASCADE;
`;

/** The canary URL of the CLI test. The parts stay apart, so no line holds a URL. */
const CANARY = ['post' + 'gres', '://canary_' + 'user', ':canary_' + 'pw_93f1', '@127.0.0.1', ':1/canary_db'].join('');
const SECRET_USER = 'canary_' + 'user';
const SECRET_PASSWORD = 'canary_' + 'pw_93f1';
/** The URL pattern of row D10-11. The parts stay apart, so the test file holds no URL. */
const URL_PATTERN = new RegExp(['post', 'gres', '(ql)?', ':', '\\/\\/'].join(''), 'i');

interface DeleteRunOptions {
    targetsFile: string;
    packagesDir: string;
    apply: boolean;
    out?: string;
    approvalRef?: string;
    runner?: Runner;
    now?: Date;
}
interface DeletePlanEntry {
    articleId: string;
    level: number;
    counts: Record<string, number>;
}
interface DeleteRunResult {
    status: 'ok' | 'refused';
    plan: DeletePlanEntry[];
    refusals: { articleId: string; reason: string }[];
    deleted: number;
}
interface DeleteModule {
    parseDeleteArgs(argv: string[]): unknown;
    main(argv: string[]): Promise<number>;
    deleteNewArticles(client: Queryable, opts: DeleteRunOptions): Promise<DeleteRunResult>;
}

/** The `pg` module is mocked only for the CLI test, to prove that a refusal makes no connection. */
const pgCalls = vi.hoisted(() => ({ connects: [] as string[] }));
vi.mock('pg', () => {
    class FakeClient {
        constructor(private readonly config: { connectionString?: string }) {}
        async connect(): Promise<void> {
            pgCalls.connects.push(this.config.connectionString ?? '');
        }
        async query(): Promise<{ rows: unknown[]; rowCount: number }> {
            return { rows: [], rowCount: 0 };
        }
        async end(): Promise<void> {}
    }
    class FakePool extends FakeClient {}
    return { Client: FakeClient, Pool: FakePool, default: FakeClient };
});

const dbs: PGlite[] = [];
const tempDirs: string[] = [];
afterEach(async () => {
    while (dbs.length) await dbs.pop()!.close().catch(() => undefined);
    while (tempDirs.length) fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
    delete process.env.PRIMARY_V2_DATABASE_URL;
});

function tempDir(prefix: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    tempDirs.push(dir);
    return dir;
}

const seedUuid = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

interface ArticleSpec {
    uuid: string;
    legacyId: string;
    level: number;
    /** The level of the group of the target file. It differs from `level` in row D10-6. */
    groupLevel?: number;
    title: string;
    published?: boolean;
    counts?: Record<TargetClass, number>;
    /** The article is not a target of the target file. */
    untargeted?: boolean;
}

interface Fixture {
    db: PGlite;
    client: Queryable;
    queries: { text: string; values?: unknown[] }[];
    /** The delete statements, with the place of the copy file at that moment. */
    deletes: { text: string; copyAtDelete: boolean }[];
    /** The order of the steps: 'backup' and 'delete'. */
    events: string[];
    root: string;
    packagesDir: string;
    targetsFile: string;
    outDir: string;
    articles: ArticleSpec[];
    /** The keep article of each group of the target file. */
    keeps: ArticleSpec[];
    /** The seeded child rows of each article, keyed by its legacy id. */
    children: Map<string, SeededChildren>;
}

async function makeDb(extra = ''): Promise<PGlite> {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA_SQL);
    await db.exec(EXTRA_SQL + extra);
    return db;
}

/** A recorder around the real PGlite client. It records every statement and forwards it. */
function spyOn(db: PGlite, copyPath: () => string, events: string[]) {
    const queries: { text: string; values?: unknown[] }[] = [];
    const deletes: { text: string; copyAtDelete: boolean }[] = [];
    const client: Queryable = {
        async query(text: string, values?: unknown[]) {
            queries.push({ text, values });
            if (/^\s*DELETE/i.test(text)) {
                const copy = copyPath();
                deletes.push({ text, copyAtDelete: copy !== '' && fs.existsSync(copy) });
                events.push('delete');
            }
            return db.query(text, values ?? []);
        },
    };
    return { client, queries, deletes };
}

async function seedArticle(db: PGlite, spec: ArticleSpec): Promise<SeededChildren> {
    await db.query(
        'INSERT INTO "articles" ("id", "title", "content", "level", "ra_level", "is_published", "published", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $4, $5, $5, $6, $6)',
        [spec.uuid, spec.title, 'Fixture passage.', spec.level, spec.published === true, SEED_TIME],
    );
    await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', ['article', spec.legacyId, spec.uuid]);
    const counts = spec.counts ?? { multiple_choice_questions: 0, short_answer_questions: 0, long_answer_questions: 0, sentencs_and_words_for_flashcard: 0 };
    const children: SeededChildren = { mcq: [], saq: [], laq: [], flashcard: [] };
    for (let i = 1; i <= counts.multiple_choice_questions; i++) {
        const id = childUuid();
        children.mcq.push(id);
        await db.query(
            'INSERT INTO "multiple_choice_questions" ("id", "article_id", "question", "options", "correct_answer", "order", "created_at", "updated_at") VALUES ($1, $2, $3, $4::jsonb, 0, $5, $6, $6)',
            [id, spec.uuid, `Fixture MCQ ${i}`, JSON.stringify(['a', 'b']), i, SEED_TIME],
        );
    }
    for (let i = 1; i <= counts.short_answer_questions; i++) {
        const id = childUuid();
        children.saq.push(id);
        await db.query(
            'INSERT INTO "short_answer_questions" ("id", "article_id", "question", "sample_answer", "order", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $5, $6, $6)',
            [id, spec.uuid, `Fixture SAQ ${i}`, 'Fixture answer.', i, SEED_TIME],
        );
    }
    for (let i = 1; i <= counts.long_answer_questions; i++) {
        const id = childUuid();
        children.laq.push(id);
        await db.query(
            'INSERT INTO "long_answer_questions" ("id", "article_id", "question", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $4)',
            [id, spec.uuid, `Fixture LAQ ${i}`, SEED_TIME],
        );
    }
    for (let i = 1; i <= counts.sentencs_and_words_for_flashcard; i++) {
        const id = childUuid();
        children.flashcard.push(id);
        await db.query(
            'INSERT INTO "sentencs_and_words_for_flashcard" ("id", "article_id", "sentence", "words", "created_at", "updated_at") VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $5)',
            [id, spec.uuid, '[]', '[]', SEED_TIME],
        );
    }
    return children;
}

/** Every seeded child row gets its own uuid. */
let childCounter = 0;
const childUuid = () => seedUuid(900000 + ++childCounter);

/** Every seeded keep article gets its own uuid. */
let keepCounter = 0;

interface SeededChildren {
    mcq: string[];
    saq: string[];
    laq: string[];
    flashcard: string[];
}

interface PackageFile {
    name: string;
    body: Record<string, unknown>;
}

interface FixtureOptions {
    articles: ArticleSpec[];
    packages?: PackageFile[];
    /** A dependent row in one of the three dependent tables of the fixture. */
    dependents?: { legacyId: string; table: 'lesson_progress' | 'primary_lesson_attempts' | 'assignments' }[];
    /** A student answer row that names a question of the article. */
    studentAnswers?: boolean;
    /** A student answer row whose question_id is the uuid of an MCQ of this article (row R1). */
    studentAnswerOnMcqOf?: string;
    /** The fixture-only table of row D10-7. */
    ruleFixture?: boolean;
    /** The fixture-only table of row R3. */
    cascadeRuleFixture?: boolean;
    /** The fixture-only foreign key of row R12. */
    questionCascadeFixture?: boolean;
    /**
     * The parsed content of the target file. The default holds one group per target, and
     * every group holds the keep entry of that group (row R6 writes a broken manifest).
     */
    targetFile?: unknown;
}

async function fixture(opts: FixtureOptions): Promise<Fixture> {
    const extraSql = `${opts.ruleFixture === true ? RULE_FIXTURE_SQL : ''}${opts.cascadeRuleFixture === true ? CASCADE_RULE_FIXTURE_SQL : ''}${opts.questionCascadeFixture === true ? QUESTION_CASCADE_FIXTURE_SQL : ''}`;
    const db = await makeDb(extraSql);
    const root = tempDir('delete-new-articles-');
    const events: string[] = [];
    const packagesDir = path.join(root, 'packages');
    const bookDir = path.join(packagesDir, 'fixture-book');
    fs.mkdirSync(bookDir, { recursive: true });
    const outDir = path.join(root, 'out');
    fs.mkdirSync(outDir, { recursive: true });
    const copyPath = () => {
        const found = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => f !== 'delete-log.jsonl') : [];
        return found.length ? path.join(outDir, found[0]) : '';
    };
    const { client, queries, deletes } = spyOn(db, copyPath, events);
    const children = new Map<string, SeededChildren>();

    for (const spec of opts.articles) children.set(spec.legacyId, await seedArticle(db, spec));

    /**
     * The keep article of each group. It holds a map row and no child row, and its entry
     * stands in the group of the target file. The kept article is never a target.
     */
    const keeps: ArticleSpec[] = [];
    if (opts.targetFile === undefined) {
        for (const spec of opts.articles) {
            if (spec.untargeted === true) continue;
            const keep: ArticleSpec = {
                uuid: seedUuid(700000 + ++keepCounter),
                legacyId: `cKeep-${spec.legacyId}`,
                level: spec.groupLevel ?? spec.level,
                title: `Fixture Title Keep ${spec.legacyId}`,
                counts: NO_CHILDREN,
            };
            keeps.push(keep);
            await seedArticle(db, keep);
        }
    }

    const byLegacy = new Map(opts.articles.map((a) => [a.legacyId, a]));
    for (const dep of opts.dependents ?? []) {
        const article = byLegacy.get(dep.legacyId)!;
        await db.query(`INSERT INTO "${dep.table}" ("article_id", "user_id") VALUES ($1, $2)`, [article.uuid, 'fixture-user']);
    }
    if (opts.studentAnswers === true) {
        for (const spec of opts.articles) {
            await db.query('INSERT INTO "student_answers" ("question_id", "user_id") VALUES ($1, $2)', [`fixture-question-${spec.legacyId}`, 'fixture-user']);
        }
    }
    if (opts.studentAnswerOnMcqOf !== undefined) {
        const article = byLegacy.get(opts.studentAnswerOnMcqOf)!;
        const seeded = children.get(article.legacyId)!;
        await db.query('INSERT INTO "student_answers" ("question_id", "user_id") VALUES ($1, $2)', [seeded.mcq[0], 'fixture-user']);
    }

    const groups = opts.articles
        .filter((a) => a.untargeted !== true)
        .map((a) => ({
            level: a.groupLevel ?? a.level,
            keep: `cKeep-${a.legacyId}`,
            articles: [
                { id: a.legacyId, title: a.title },
                { id: `cKeep-${a.legacyId}`, title: `Fixture Title Keep ${a.legacyId}` },
            ],
        }));
    const targetsFile = path.join(root, 'targets.json');
    fs.writeFileSync(targetsFile, `${JSON.stringify(opts.targetFile === undefined ? { groups } : opts.targetFile, null, 1)}\n`);

    for (const file of opts.packages ?? []) {
        fs.writeFileSync(path.join(bookDir, file.name), `${JSON.stringify(file.body, null, 1)}\n`);
    }

    return { db, client, queries, deletes, events, root, packagesDir, targetsFile, outDir, articles: opts.articles, keeps, children };
}

const ALL_TABLES = [
    'articles',
    'multiple_choice_questions',
    'short_answer_questions',
    'long_answer_questions',
    'sentencs_and_words_for_flashcard',
    'primary_legacy_id_map',
    'student_answers',
    'lesson_progress',
    'primary_lesson_attempts',
    'assignments',
];

/** The row counts of every table of the fixture. */
async function countsOf(db: PGlite, tables: string[]): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const table of tables) {
        const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}"`);
        out[table] = rows[0].c;
    }
    return out;
}

/** The row counts of the four target classes of one article. */
async function childCounts(db: PGlite, articleId: string): Promise<Record<TargetClass, number>> {
    const out = {} as Record<TargetClass, number>;
    for (const table of TARGET_CLASSES) {
        const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}" WHERE "article_id" = $1`, [articleId]);
        out[table] = rows[0].c;
    }
    return out;
}

/** Collects every printed line of one run. */
async function captureOutput(fn: () => Promise<void>): Promise<string> {
    const lines: string[] = [];
    const log = console.log;
    const info = console.info;
    const warn = console.warn;
    const error = console.error;
    const write = process.stdout.write.bind(process.stdout);
    const push = (...args: unknown[]) => {
        lines.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
    };
    console.log = (...args: unknown[]) => push(...args);
    console.info = (...args: unknown[]) => push(...args);
    console.warn = (...args: unknown[]) => push(...args);
    console.error = (...args: unknown[]) => push(...args);
    process.stdout.write = ((chunk: string | Uint8Array) => {
        lines.push(String(chunk));
        return true;
    }) as unknown as typeof process.stdout.write;
    try {
        await fn();
    } finally {
        console.log = log;
        console.info = info;
        console.warn = warn;
        console.error = error;
        process.stdout.write = write;
    }
    return lines.join('\n');
}

interface RunOutcome {
    outcome: 'ok' | 'refused' | 'threw';
    result?: DeleteRunResult;
    error?: Error;
    output: string;
}

/** One run of the database function of the script. */
async function runDelete(mod: DeleteModule, fx: Fixture, opts: Partial<DeleteRunOptions> & { apply?: boolean }): Promise<RunOutcome> {
    const full: DeleteRunOptions = {
        targetsFile: fx.targetsFile,
        packagesDir: fx.packagesDir,
        apply: opts.apply === true,
        out: opts.out ?? fx.outDir,
        approvalRef: opts.approvalRef,
        runner: opts.runner,
        now: opts.now ?? new Date('2026-12-12T03:00:00Z'),
    };
    let outcome: RunOutcome['outcome'] = 'ok';
    let result: DeleteRunResult | undefined;
    let error: Error | undefined;
    const output = await captureOutput(async () => {
        try {
            result = await mod.deleteNewArticles(fx.client, full);
        } catch (e) {
            outcome = 'threw';
            error = e instanceof Error ? e : new Error(String(e));
        }
    });
    if (outcome === 'ok' && result && result.status === 'refused') outcome = 'refused';
    return { outcome, result, error, output };
}

/** The backup runner of the tests. It records the call and returns a backup id. */
function fakeRunner(events: string[]): Runner {
    return () => {
        events.push('backup');
        return { status: 0, stdout: 'fixture-backup-id' };
    };
}

/** The number that the printed plan holds for one class. The uuid tokens do not count. */
function labeledCount(output: string, label: string): number | undefined {
    const strip = (text: string) => text.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ' ');
    let best: number | undefined;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const raw of output.split('\n')) {
        const at = raw.indexOf(label);
        if (at < 0) continue;
        const line = strip(raw);
        for (const match of line.matchAll(/\d+/g)) {
            const start = match.index ?? 0;
            const end = start + match[0].length;
            const distance = end <= at ? at - end : start >= at ? start - at : 0;
            if (distance < bestDistance) {
                bestDistance = distance;
                best = Number(match[0]);
            }
        }
    }
    return best;
}

/** Two runs of the dry run print the same plan. The time of the run may differ. */
function stripTimes(text: string): string {
    return text
        .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?Z?/g, 'TIME')
        .replace(/\d{4}-\d{2}-\d{2}/g, 'DATE')
        .replace(/\d{2}\/\d{2}\/\d{4}/g, 'DATE')
        .replace(/\d{1,2}:\d{2}(:\d{2})?(\s?[AP]M)?/g, 'TIME');
}

/** The output names an article by its uuid or by its legacy id. Either name is a refusal. */
function mentions(output: string, article: ArticleSpec): boolean {
    return output.includes(article.uuid) || output.includes(article.legacyId);
}

/** Runs one action once, just before the first write transaction begins. */
function hookBeforeBegin(fx: Fixture, action: () => Promise<void>): void {
    const inner = fx.client;
    let fired = false;
    fx.client = {
        async query(text: string, values?: unknown[]) {
            if (!fired && /^\s*begin/i.test(text) && !/read\s+only/i.test(text)) {
                fired = true;
                await action();
            }
            return inner.query(text, values);
        },
    };
}

/** Runs one action once, just before the first DELETE statement. */
function hookBeforeFirstDelete(fx: Fixture, action: () => Promise<void>): void {
    const inner = fx.client;
    let fired = false;
    fx.client = {
        async query(text: string, values?: unknown[]) {
            if (!fired && /^\s*delete\b/i.test(text)) {
                fired = true;
                await action();
            }
            return inner.query(text, values);
        },
    };
}

/** Writes one ASCII package file into the package folder of the fixture. */
function writePackage(fx: Fixture, name: string, body: Record<string, unknown>): void {
    fs.writeFileSync(path.join(fx.packagesDir, 'fixture-book', name), `${JSON.stringify(body, null, 1)}\n`);
}

/** A package file that holds one of the four id forms. */
function packageBody(form: 'new' | 'replaces' | 'legacy' | 'printed', article: ArticleSpec): Record<string, unknown> {
    if (form === 'new') return { meta: { title: 'Fixture Package' }, db: { new: { articleId: article.uuid } } };
    if (form === 'replaces') return { meta: { title: 'Fixture Package', replaces: article.legacyId }, db: {} };
    if (form === 'legacy') return { meta: { title: 'Fixture Package' }, db: { legacy: { articleId: article.legacyId } } };
    return { meta: { title: 'Fixture Package', printed: { articleId: article.legacyId } }, db: {} };
}

const PLAN_COUNTS = { multiple_choice_questions: 3, short_answer_questions: 2, long_answer_questions: 1, sentencs_and_words_for_flashcard: 1 };
const NO_CHILDREN = { multiple_choice_questions: 0, short_answer_questions: 0, long_answer_questions: 0, sentencs_and_words_for_flashcard: 0 };
/** The row counts of row R6: one MCQ and no other child row. */
const ONE_MCQ = { multiple_choice_questions: 1, short_answer_questions: 0, long_answer_questions: 0, sentencs_and_words_for_flashcard: 0 };

describe('delete-new-articles (rows D10-1 to D10-12)', () => {
    it('D10-1 dry run: one read-only transaction, no row written, and the same plan on a second run', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(1), legacyId: 'cDryOne', level: 5, title: 'Fixture Title One', counts: PLAN_COUNTS },
                { uuid: seedUuid(2), legacyId: 'cDryTwo', level: 6, title: 'Fixture Title Two', counts: PLAN_COUNTS },
            ],
            studentAnswers: true,
        });
        const before = await countsOf(fx.db, ALL_TABLES);
        const first = await runDelete(mod, fx, { apply: false });
        expect(first.outcome).toBe('ok');
        const begins = fx.queries.filter((q) => /^\s*begin/i.test(q.text));
        expect(begins).toHaveLength(1);
        expect(begins[0].text).toMatch(/read\s+only/i);
        expect(fx.queries.filter((q) => /^\s*rollback/i.test(q.text))).toHaveLength(1);
        expect(fx.queries.findIndex((q) => /^\s*begin/i.test(q.text))).toBeLessThan(
            fx.queries.findIndex((q) => /^\s*rollback/i.test(q.text)),
        );
        expect(fx.queries.filter((q) => /^\s*(insert|update|delete)\b/i.test(q.text))).toHaveLength(0);
        expect(await countsOf(fx.db, ALL_TABLES)).toEqual(before);
        const second = await runDelete(mod, fx, { apply: false });
        expect(stripTimes(second.output)).toBe(stripTimes(first.output));
    });

    it('D10-2 plan: every target class, its article uuid, and a labeled row count', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(11), legacyId: 'cPlanOne', level: 5, title: 'Fixture Title Plan One', counts: PLAN_COUNTS },
                { uuid: seedUuid(12), legacyId: 'cPlanTwo', level: 6, title: 'Fixture Title Plan Two', counts: PLAN_COUNTS },
            ],
        });
        const run = await runDelete(mod, fx, { apply: false });
        expect(run.outcome).toBe('ok');
        for (const article of fx.articles) expect(run.output).toContain(article.uuid);
        for (const cls of TARGET_CLASSES) {
            expect(labeledCount(run.output, cls)).toBe(PLAN_COUNTS[cls]);
        }
    });

    it('D10-3 refuses an id that a package uses, in all four forms', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const used = [
            { legacyId: 'cUsedNew', form: 'new' as const },
            { legacyId: 'cUsedReplaces', form: 'replaces' as const },
            { legacyId: 'cUsedLegacy', form: 'legacy' as const },
            { legacyId: 'cUsedPrinted', form: 'printed' as const },
        ];
        const articles: ArticleSpec[] = used.map((u, i) => ({
            uuid: seedUuid(20 + i),
            legacyId: u.legacyId,
            level: 5,
            title: `Fixture Title Used ${i}`,
            counts: PLAN_COUNTS,
        }));
        articles.push({ uuid: seedUuid(30), legacyId: 'cFreeTarget', level: 5, title: 'Fixture Title Free', counts: PLAN_COUNTS });
        const fx = await fixture({
            articles,
            packages: used.map((u, i) => ({ name: `fixture-${i}.json`, body: packageBody(u.form, articles[i]) })),
        });
        const dry = await runDelete(mod, fx, { apply: false });
        for (const u of used) {
            const article = fx.articles.find((a) => a.legacyId === u.legacyId)!;
            expect(mentions(dry.output, article)).toBe(true);
        }
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        for (const u of used) {
            const article = fx.articles.find((a) => a.legacyId === u.legacyId)!;
            expect(await childCounts(fx.db, article.uuid)).toEqual(PLAN_COUNTS);
        }
    });

    it('D10-4 refuses an article that is published', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(40), legacyId: 'cPublished', level: 5, title: 'Fixture Title Published', published: true, counts: PLAN_COUNTS },
                { uuid: seedUuid(41), legacyId: 'cQuiet', level: 5, title: 'Fixture Title Quiet', counts: PLAN_COUNTS },
            ],
        });
        const dry = await runDelete(mod, fx, { apply: false });
        expect(mentions(dry.output, fx.articles[0])).toBe(true);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        const published = fx.articles[0];
        expect(await childCounts(fx.db, published.uuid)).toEqual(PLAN_COUNTS);
    });

    it('D10-5 refuses an article that holds a dependent row, and never deletes a student answer row', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(50), legacyId: 'cHasProgress', level: 5, title: 'Fixture Title Progress', counts: PLAN_COUNTS },
                { uuid: seedUuid(51), legacyId: 'cHasAttempt', level: 5, title: 'Fixture Title Attempt', counts: PLAN_COUNTS },
                { uuid: seedUuid(52), legacyId: 'cHasAssignment', level: 5, title: 'Fixture Title Assignment', counts: PLAN_COUNTS },
                { uuid: seedUuid(53), legacyId: 'cNoDependent', level: 5, title: 'Fixture Title Free', counts: PLAN_COUNTS },
            ],
            dependents: [
                { legacyId: 'cHasProgress', table: 'lesson_progress' },
                { legacyId: 'cHasAttempt', table: 'primary_lesson_attempts' },
                { legacyId: 'cHasAssignment', table: 'assignments' },
            ],
            studentAnswers: true,
        });
        const answersBefore = (await countsOf(fx.db, ['student_answers'])).student_answers;
        const dry = await runDelete(mod, fx, { apply: false });
        for (const legacyId of ['cHasProgress', 'cHasAttempt', 'cHasAssignment']) {
            const article = fx.articles.find((a) => a.legacyId === legacyId)!;
            expect(mentions(dry.output, article)).toBe(true);
        }
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        for (const legacyId of ['cHasProgress', 'cHasAttempt', 'cHasAssignment']) {
            const article = fx.articles.find((a) => a.legacyId === legacyId)!;
            expect(await childCounts(fx.db, article.uuid)).toEqual(PLAN_COUNTS);
        }
        expect((await countsOf(fx.db, ['student_answers'])).student_answers).toBe(answersBefore);
    });

    it('D10-6 refuses an article whose level differs from the level of its group', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(60), legacyId: 'cWrongLevel', level: 6, groupLevel: 5, title: 'Fixture Title Wrong Level', counts: PLAN_COUNTS },
                { uuid: seedUuid(61), legacyId: 'cRightLevel', level: 5, title: 'Fixture Title Right Level', counts: PLAN_COUNTS },
            ],
        });
        const dry = await runDelete(mod, fx, { apply: false });
        expect(mentions(dry.output, fx.articles[0])).toBe(true);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        const wrong = fx.articles[0];
        expect(await childCounts(fx.db, wrong.uuid)).toEqual(PLAN_COUNTS);
    });

    it('D10-7 refuses a delete rule that is not CASCADE', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(70), legacyId: 'cRuleTarget', level: 5, title: 'Fixture Title Rule', counts: PLAN_COUNTS },
                { uuid: seedUuid(71), legacyId: 'cOtherTarget', level: 5, title: 'Fixture Title Other', counts: PLAN_COUNTS },
            ],
            ruleFixture: true,
        });
        const target = fx.articles[0];
        await fx.db.query('INSERT INTO "fixture_question_notes" ("question_id", "note") VALUES ($1, $2)', [fx.children.get(target.legacyId)!.mcq[0], 'Fixture note']);
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.output).toMatch(/fixture_question_notes|NO ACTION/i);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);
    });

    it('D10-8 --apply refuses without --approval-ref, and makes no connection', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        expect(typeof mod.parseDeleteArgs).toBe('function');
        expect(typeof mod.main).toBe('function');
        const fx = await fixture({
            articles: [{ uuid: seedUuid(80), legacyId: 'cApproval', level: 5, title: 'Fixture Title Approval', counts: PLAN_COUNTS }],
        });
        process.env.PRIMARY_V2_DATABASE_URL = CANARY;
        const before = await countsOf(fx.db, ALL_TABLES);
        for (const extra of [[], ['--approval-ref', '']]) {
            pgCalls.connects.length = 0;
            let code = -1;
            const output = await captureOutput(async () => {
                code = await mod.main(['--apply', ...extra, '--targets', fx.targetsFile, '--packages', fx.packagesDir, '--out', fx.outDir]);
            });
            expect(code).toBe(1);
            expect(pgCalls.connects).toHaveLength(0);
            expect(output).toMatch(/approval/i);
        }
        expect(await countsOf(fx.db, ALL_TABLES)).toEqual(before);
    });

    it('D10-9 apply: the backup first, then the content copy, then one delete transaction; a failed delete leaves every row', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(90), legacyId: 'cOrder', level: 5, title: 'Fixture Title Order', counts: PLAN_COUNTS }],
        });
        const target = fx.articles[0];
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('ok');
        expect(fx.events).toContain('backup');
        expect(fx.events).toContain('delete');
        expect(fx.events.indexOf('backup')).toBeLessThan(fx.events.indexOf('delete'));
        expect(fx.deletes.length).toBeGreaterThan(0);
        expect(fx.deletes.every((d) => d.copyAtDelete)).toBe(true);
        expect(fx.queries.filter((q) => /^\s*commit/i.test(q.text))).toHaveLength(1);
        expect(await childCounts(fx.db, target.uuid)).toEqual(NO_CHILDREN);

        const blocked = await fixture({
            articles: [{ uuid: seedUuid(91), legacyId: 'cBlocked', level: 5, title: 'Fixture Title Blocked', counts: PLAN_COUNTS }],
        });
        await blocked.db.exec(
            "CREATE FUNCTION fixture_block_delete() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'fixture blocks the delete'; END; $$ LANGUAGE plpgsql;",
        );
        await blocked.db.exec('CREATE TRIGGER fixture_block_delete_trigger BEFORE DELETE ON multiple_choice_questions FOR EACH ROW EXECUTE FUNCTION fixture_block_delete();');
        const failed = await runDelete(mod, blocked, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(blocked.events) });
        expect(failed.outcome).not.toBe('ok');
        expect(await childCounts(blocked.db, blocked.articles[0].uuid)).toEqual(PLAN_COUNTS);
        expect(blocked.queries.filter((q) => /^\s*rollback/i.test(q.text))).toHaveLength(1);
    });
    it('D10-10 apply writes exactly one line to delete-log.jsonl; the dry run writes no file', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(100), legacyId: 'cLog', level: 5, title: 'Fixture Title Log', counts: PLAN_COUNTS }],
        });
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.outcome).toBe('ok');
        expect(fs.readdirSync(fx.outDir)).toEqual([]);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('ok');
        expect(fs.readdirSync(fx.outDir)).toContain('delete-log.jsonl');
        const lines = fs.readFileSync(path.join(fx.outDir, 'delete-log.jsonl'), 'utf8')
            .split('\n')
            .filter((line) => line.trim() !== '');
        expect(lines).toHaveLength(1);
        expect(lines[0]).not.toMatch(URL_PATTERN);
        expect(lines[0]).not.toContain('Fixture MCQ');
        expect(lines[0]).not.toContain('Fixture passage');
    });

    it('D10-11 no line of the script or of the test holds a URL, a password, or lesson text', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        expect(mod).toBeTruthy();
        const script = fs.readFileSync(SCRIPT_PATH, 'utf8');
        const test = fs.readFileSync(path.join(DASHBOARD, '__tests__/delete-new-articles.test.ts'), 'utf8');
        for (const source of [script, test]) {
            expect(source.match(URL_PATTERN) ?? []).toHaveLength(0);
            expect(source).not.toContain(SECRET_USER);
            expect(source).not.toContain(SECRET_PASSWORD);
        }
        expect(script).not.toContain('Fixture MCQ');
        expect(script).not.toContain('Fixture passage');
        expect(script).not.toContain('Fixture Title');
    });

    it('D10-12 the delete touches only the rows of the plan; the deleted count equals the sum of the plan counts', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(110), legacyId: 'cScopeTarget', level: 5, title: 'Fixture Title Scope', counts: PLAN_COUNTS },
                { uuid: seedUuid(111), legacyId: 'cScopeOther', level: 5, title: 'Fixture Title Scope Other', counts: PLAN_COUNTS, untargeted: true },
            ],
            studentAnswers: true,
        });
        const before = await countsOf(fx.db, ALL_TABLES);
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.outcome).toBe('ok');
        const planTotal = TARGET_CLASSES.reduce((sum, cls) => sum + (labeledCount(dry.output, cls) ?? 0), 0);
        expect(planTotal).toBe(7);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('ok');
        const after = await countsOf(fx.db, ALL_TABLES);
        const deletedMcq = before.multiple_choice_questions - after.multiple_choice_questions;
        const deletedSaq = before.short_answer_questions - after.short_answer_questions;
        const deletedLaq = before.long_answer_questions - after.long_answer_questions;
        const deletedFlash = before.sentencs_and_words_for_flashcard - after.sentencs_and_words_for_flashcard;
        expect(deletedMcq).toBe(3);
        expect(deletedSaq).toBe(2);
        expect(deletedLaq).toBe(1);
        expect(deletedFlash).toBe(1);
        expect(deletedMcq + deletedSaq + deletedLaq + deletedFlash).toBe(planTotal);
        expect(after.articles).toBe(before.articles);
        expect(after.primary_legacy_id_map).toBe(before.primary_legacy_id_map);
        expect(after.student_answers).toBe(before.student_answers);
        expect(await childCounts(fx.db, fx.articles[1].uuid)).toEqual(PLAN_COUNTS);
    });
});

/**
 * Rows R1 to R6 of the Red remediation of 2026-12-12.
 *
 * Review A of Task 10.4 (commit 5c9d86db) found six blocking findings in
 * `dashboard/scripts/delete-new-articles.ts`. Each row below is one finding and holds a
 * falsifiable PGlite scenario that follows the repro of the review. The script of the
 * current commit holds none of the six fixes, so every row fails on its own.
 *
 * The rows share the fixture of the rows D10-1 to D10-12. The fixture now writes the keep
 * entry of every group into the target file, because a valid manifest names the kept
 * article in its group (finding F6).
 */
describe('delete-new-articles remediation (rows R1 to R6)', () => {
    it('R1 refuses an article whose MCQ a student answer names; the MCQ and the answer stay', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(120), legacyId: 'cAnswerOnMcq', level: 5, title: 'Fixture Title Answer', counts: PLAN_COUNTS }],
            studentAnswerOnMcqOf: 'cAnswerOnMcq',
        });
        const target = fx.articles[0];
        const answersBefore = (await countsOf(fx.db, ['student_answers'])).student_answers;
        expect(answersBefore).toBe(1);
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.output).toContain(target.uuid);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('refused');
        expect(applied.result?.deleted).toBe(0);
        expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);
        expect((await countsOf(fx.db, ['student_answers'])).student_answers).toBe(answersBefore);
    });

    it('R2 refuses an article that becomes published between the plan and the delete', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(130), legacyId: 'cLatePublish', level: 5, title: 'Fixture Title Late Publish', counts: PLAN_COUNTS }],
        });
        const target = fx.articles[0];
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.output).toContain(target.uuid);
        // The article becomes published before the delete transaction starts.
        const inner = fx.client;
        fx.client = {
            async query(text: string, values?: unknown[]) {
                if (/^\s*begin/i.test(text) && !/read\s+only/i.test(text)) {
                    await fx.db.query('UPDATE "articles" SET "is_published" = true WHERE "id" = $1', [target.uuid]);
                    fx.events.push('published');
                }
                return inner.query(text, values);
            },
        };
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(fx.events).toContain('published');
        expect(applied.outcome).toBe('refused');
        expect(applied.result?.deleted).toBe(0);
        expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);
    });

    it('R3 refuses a target class that an outside table links with the rule CASCADE; the MCQ and the note stay', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(140), legacyId: 'cCascadeTarget', level: 5, title: 'Fixture Title Cascade', counts: PLAN_COUNTS }],
            cascadeRuleFixture: true,
        });
        const target = fx.articles[0];
        const mcqId = fx.children.get(target.legacyId)!.mcq[0];
        await fx.db.query('INSERT INTO "fixture_cascade_notes" ("question_id", "note") VALUES ($1, $2)', [mcqId, 'Fixture note']);
        expect((await countsOf(fx.db, ['fixture_cascade_notes'])).fixture_cascade_notes).toBe(1);
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.output).toContain(target.uuid);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('refused');
        expect(applied.result?.deleted).toBe(0);
        expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);
        expect((await countsOf(fx.db, ['fixture_cascade_notes'])).fixture_cascade_notes).toBe(1);
    });

    it('R4 refuses an approval value that is a flag or blank, before any connection', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(150), legacyId: 'cApprovalValue', level: 5, title: 'Fixture Title Approval Value', counts: PLAN_COUNTS }],
        });
        const target = fx.articles[0];
        const before = await countsOf(fx.db, ALL_TABLES);
        process.env.PRIMARY_V2_DATABASE_URL = CANARY;
        for (const value of ['--no-backup', ' ']) {
            pgCalls.connects.length = 0;
            let code = -1;
            const output = await captureOutput(async () => {
                code = await mod.main(['--apply', '--approval-ref', value, '--out', fx.outDir, '--targets', fx.targetsFile, '--packages', fx.packagesDir]);
            });
            expect([1, 2]).toContain(code);
            expect(pgCalls.connects).toHaveLength(0);
            expect(output).toMatch(/approval|task id/i);
        }
        expect(await countsOf(fx.db, ALL_TABLES)).toEqual(before);
        for (const value of ['--no-backup', ' ']) {
            await captureOutput(async () => {
                await expect(mod.deleteNewArticles(fx.client, {
                    targetsFile: fx.targetsFile,
                    packagesDir: fx.packagesDir,
                    apply: true,
                    out: fx.outDir,
                    approvalRef: value,
                    runner: fakeRunner(fx.events),
                    now: new Date('2026-12-12T03:00:00Z'),
                })).rejects.toThrow(/approval|task id/i);
            });
            expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);
        }
    });

    it('R5 refuses a package uuid that differs in letter case, and a malformed package uuid', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const lower = 'aaaaaaaa-0000-4000-8000-000000000001';
        const upper = lower.toUpperCase();
        const fx = await fixture({
            articles: [{ uuid: lower, legacyId: 'cCaseUuid', level: 5, title: 'Fixture Title Case', counts: PLAN_COUNTS }],
            packages: [{ name: 'fixture-case.json', body: { meta: { title: 'Fixture Package' }, db: { new: { articleId: upper } } } }],
        });
        const target = fx.articles[0];
        const dry = await runDelete(mod, fx, { apply: false });
        expect(dry.output).toContain(target.uuid);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).toBe('refused');
        expect(applied.result?.deleted).toBe(0);
        expect(await childCounts(fx.db, target.uuid)).toEqual(PLAN_COUNTS);

        const bad = await fixture({
            articles: [{ uuid: seedUuid(160), legacyId: 'cBadUuid', level: 5, title: 'Fixture Title Bad Uuid', counts: PLAN_COUNTS }],
            packages: [{ name: 'fixture-bad.json', body: { meta: { title: 'Fixture Package' }, db: { new: { articleId: 'not-a-uuid' } } } }],
        });
        const badTarget = bad.articles[0];
        const badRun = await runDelete(mod, bad, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(bad.events) });
        expect(badRun.result?.deleted ?? 0).toBe(0);
        expect(await childCounts(bad.db, badTarget.uuid)).toEqual(PLAN_COUNTS);
    });

    it('R6 refuses a manifest whose group has no keep id, and a manifest without groups', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const keeper: ArticleSpec = { uuid: seedUuid(170), legacyId: 'cKeeper', level: 5, title: 'Fixture Title Keeper', counts: ONE_MCQ };
        const duplicate: ArticleSpec = { uuid: seedUuid(171), legacyId: 'cDuplicate', level: 5, title: 'Fixture Title Duplicate', counts: ONE_MCQ };
        const manifests: { name: string; body: unknown }[] = [
            {
                name: 'no keep key',
                body: { groups: [{ level: 5, articles: [{ id: keeper.legacyId, title: keeper.title }, { id: duplicate.legacyId, title: duplicate.title }] }] },
            },
            {
                name: 'empty keep key',
                body: { groups: [{ level: 5, keep: '', articles: [{ id: keeper.legacyId, title: keeper.title }, { id: duplicate.legacyId, title: duplicate.title }] }] },
            },
            { name: 'no groups', body: { groups: [] } },
        ];
        for (const manifest of manifests) {
            const fx = await fixture({ articles: [keeper, duplicate], targetFile: manifest.body });
            expect(await childCounts(fx.db, keeper.uuid)).toEqual(ONE_MCQ);
            const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
            expect(applied.result?.deleted ?? 0).toBe(0);
            expect(await childCounts(fx.db, keeper.uuid)).toEqual(ONE_MCQ);
            expect(await childCounts(fx.db, duplicate.uuid)).toEqual(ONE_MCQ);
            process.env.PRIMARY_V2_DATABASE_URL = CANARY;
            pgCalls.connects.length = 0;
            let code = -1;
            await captureOutput(async () => {
                code = await mod.main(['--apply', '--approval-ref', 'fixture-task-1', '--out', fx.outDir, '--targets', fx.targetsFile, '--packages', fx.packagesDir]);
            });
            expect([1, 2]).toContain(code);
            expect(pgCalls.connects).toHaveLength(0);
        }
    });
});

/**
 * Rows R7 to R14 of Red remediation round 2 (2026-12-12).
 *
 * Review A round 2 (`measure/runs/primary_injector_20261001/review-a-p10-77ec8ef7.json`)
 * found eight blocking findings, F14 to F21. Each row below is one finding and holds a
 * falsifiable PGlite scenario that follows the repro of the review. The script of the
 * current commit holds none of the eight fixes, so every row fails on its own.
 */
describe('delete-new-articles remediation round 2 (rows R7 to R14)', () => {
    it('R7 keeps a question that moves to an untargeted published keeper before the delete transaction', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const keeper: ArticleSpec = {
            uuid: seedUuid(180),
            legacyId: 'cMoveKeeper',
            level: 5,
            title: 'Fixture Title Move Keeper',
            published: true,
            untargeted: true,
        };
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(181), legacyId: 'cMoveTarget', level: 5, title: 'Fixture Title Move Target', counts: ONE_MCQ },
                keeper,
            ],
        });
        const target = fx.articles[0];
        const question = fx.children.get(target.legacyId)!.mcq[0];
        hookBeforeBegin(fx, async () => {
            await fx.db.query('UPDATE "multiple_choice_questions" SET "article_id" = $1 WHERE "id" = $2', [keeper.uuid, question]);
            fx.events.push('moved');
        });
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        expect(fx.events).toContain('moved');
        const { rows } = await fx.db.query<{ article_id: string; c: number }>(
            'SELECT "article_id", count(*)::int AS c FROM "multiple_choice_questions" WHERE "id" = $1 GROUP BY "article_id"',
            [question],
        );
        expect(rows).toHaveLength(1);
        expect(rows[0].article_id).toBe(keeper.uuid);
        expect(rows[0].c).toBe(1);
        expect(await childCounts(fx.db, keeper.uuid)).toEqual(ONE_MCQ);
    });

    it('R8 keeps a question that gains a student answer just before the first DELETE', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const fx = await fixture({
            articles: [{ uuid: seedUuid(190), legacyId: 'cLateAnswer', level: 5, title: 'Fixture Title Late Answer', counts: ONE_MCQ }],
        });
        const target = fx.articles[0];
        const question = fx.children.get(target.legacyId)!.mcq[0];
        hookBeforeFirstDelete(fx, async () => {
            await fx.db.query('INSERT INTO "student_answers" ("question_id", "user_id") VALUES ($1, $2)', [question, 'fixture-user']);
            fx.events.push('answered');
        });
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        expect(fx.events).toContain('answered');
        expect(await childCounts(fx.db, target.uuid)).toEqual(ONE_MCQ);
        expect((await countsOf(fx.db, ['student_answers'])).student_answers).toBe(1);
        expect(applied.result?.deleted).toBe(0);
    });

    it('R9 keeps the rows when a package appears or the map row goes before the delete transaction', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;

        const byPackage = await fixture({
            articles: [{ uuid: seedUuid(200), legacyId: 'cLatePackage', level: 5, title: 'Fixture Title Late Package', counts: ONE_MCQ }],
        });
        const packageTarget = byPackage.articles[0];
        hookBeforeBegin(byPackage, async () => {
            writePackage(byPackage, 'late-package.json', packageBody('new', packageTarget));
            byPackage.events.push('packaged');
        });
        const packaged = await runDelete(mod, byPackage, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(byPackage.events) });
        expect(packaged.outcome).not.toBe('threw');
        expect(byPackage.events).toContain('packaged');
        expect(await childCounts(byPackage.db, packageTarget.uuid)).toEqual(ONE_MCQ);

        const byMap = await fixture({
            articles: [{ uuid: seedUuid(201), legacyId: 'cLateMap', level: 5, title: 'Fixture Title Late Map', counts: ONE_MCQ }],
        });
        const mapTarget = byMap.articles[0];
        hookBeforeBegin(byMap, async () => {
            await byMap.db.query('DELETE FROM "primary_legacy_id_map" WHERE "table_name" = $1 AND "legacy_id" = $2', ['article', mapTarget.legacyId]);
            byMap.events.push('unmapped');
        });
        const unmapped = await runDelete(mod, byMap, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(byMap.events) });
        expect(unmapped.outcome).not.toBe('threw');
        expect(byMap.events).toContain('unmapped');
        expect(await childCounts(byMap.db, mapTarget.uuid)).toEqual(ONE_MCQ);
    });

    it('R10 refuses a manifest with repeated membership, and a late publication keeps every entry', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const k: ArticleSpec = { uuid: seedUuid(210), legacyId: 'cDupKeep', level: 5, title: 'Fixture Title Dup Keep', counts: ONE_MCQ };
        const a: ArticleSpec = { uuid: seedUuid(211), legacyId: 'cDupA', level: 5, title: 'Fixture Title Dup A', counts: ONE_MCQ };
        const b: ArticleSpec = { uuid: seedUuid(212), legacyId: 'cDupB', level: 5, title: 'Fixture Title Dup B', counts: ONE_MCQ };
        const targetFile = {
            groups: [
                { level: 5, keep: k.legacyId, articles: [{ id: k.legacyId, title: k.title }, { id: a.legacyId, title: a.title }] },
                {
                    level: 5,
                    keep: b.legacyId,
                    articles: [{ id: b.legacyId, title: b.title }, { id: k.legacyId, title: k.title }, { id: a.legacyId, title: a.title }],
                },
            ],
        };
        const fx = await fixture({ articles: [k, a, b], targetFile });
        const before = (await countsOf(fx.db, ['multiple_choice_questions'])).multiple_choice_questions;
        process.env.PRIMARY_V2_DATABASE_URL = CANARY;
        pgCalls.connects.length = 0;
        let code = -1;
        const output = await captureOutput(async () => {
            code = await mod.main(['--apply', '--approval-ref', 'fixture-task-1', '--out', fx.outDir, '--targets', fx.targetsFile, '--packages', fx.packagesDir]);
        });
        expect([1, 2]).toContain(code);
        expect(pgCalls.connects).toHaveLength(0);
        expect(output.length).toBeGreaterThan(0);
        expect((await countsOf(fx.db, ['multiple_choice_questions'])).multiple_choice_questions).toBe(before);

        hookBeforeBegin(fx, async () => {
            await fx.db.query('UPDATE "articles" SET "is_published" = true WHERE "id" = $1', [a.uuid]);
            fx.events.push('published');
        });
        await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        for (const article of [k, a]) {
            expect(await childCounts(fx.db, article.uuid)).toEqual(ONE_MCQ);
        }
    });

    it('R11 keeps an MCQ and a short-answer row that share one question UUID when an answer arrives', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const shared = seedUuid(30303);
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(220), legacyId: 'cSharedMcq', level: 5, title: 'Fixture Title Shared Mcq', counts: ONE_MCQ },
                {
                    uuid: seedUuid(221),
                    legacyId: 'cSharedSaq',
                    level: 5,
                    title: 'Fixture Title Shared Saq',
                    counts: { multiple_choice_questions: 0, short_answer_questions: 1, long_answer_questions: 0, sentencs_and_words_for_flashcard: 0 },
                },
            ],
        });
        const mcqArticle = fx.articles[0];
        const saqArticle = fx.articles[1];
        const oldMcq = fx.children.get(mcqArticle.legacyId)!.mcq[0];
        const oldSaq = fx.children.get(saqArticle.legacyId)!.saq[0];
        await fx.db.query('UPDATE "multiple_choice_questions" SET "id" = $1 WHERE "id" = $2', [shared, oldMcq]);
        await fx.db.query('UPDATE "short_answer_questions" SET "id" = $1 WHERE "id" = $2', [shared, oldSaq]);
        hookBeforeBegin(fx, async () => {
            await fx.db.query('INSERT INTO "student_answers" ("question_id", "user_id") VALUES ($1, $2)', [shared, 'fixture-user']);
            fx.events.push('answered');
        });
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        expect(fx.events).toContain('answered');
        expect(await childCounts(fx.db, mcqArticle.uuid)).toEqual(ONE_MCQ);
        expect((await childCounts(fx.db, saqArticle.uuid)).short_answer_questions).toBe(1);
        expect((await countsOf(fx.db, ['student_answers'])).student_answers).toBe(1);
        expect(applied.result?.deleted).toBe(0);
    });

    it('R12 keeps a keeper row that a CASCADE key from a target class points at', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const keeper: ArticleSpec = {
            uuid: seedUuid(230),
            legacyId: 'cCascadeKeeper',
            level: 5,
            title: 'Fixture Title Cascade Keeper',
            untargeted: true,
            counts: { multiple_choice_questions: 0, short_answer_questions: 1, long_answer_questions: 0, sentencs_and_words_for_flashcard: 0 },
        };
        const fx = await fixture({
            articles: [
                { uuid: seedUuid(231), legacyId: 'cCascadeOwner', level: 5, title: 'Fixture Title Cascade Owner', counts: ONE_MCQ },
                keeper,
            ],
            questionCascadeFixture: true,
        });
        const target = fx.articles[0];
        const question = fx.children.get(target.legacyId)!.mcq[0];
        const keeperRow = fx.children.get(keeper.legacyId)!.saq[0];
        await fx.db.query('UPDATE "short_answer_questions" SET "mcq_ref" = $1 WHERE "id" = $2', [question, keeperRow]);
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(applied.outcome).not.toBe('threw');
        expect(await childCounts(fx.db, target.uuid)).toEqual(ONE_MCQ);
        const { rows } = await fx.db.query<{ mcq_ref: string }>('SELECT "mcq_ref" FROM "short_answer_questions" WHERE "id" = $1', [keeperRow]);
        expect(rows[0]?.mcq_ref).toBe(question);
    });

    it('R13 refuses a whitespace-prefixed or single-dash approval token before any query', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        process.env.PRIMARY_V2_DATABASE_URL = CANARY;
        for (const token of [' --no-backup', '-x']) {
            const fx = await fixture({
                articles: [{ uuid: seedUuid(240), legacyId: 'cToken', level: 5, title: 'Fixture Title Token', counts: ONE_MCQ }],
            });
            const target = fx.articles[0];
            const queriesBefore = fx.queries.length;
            const applied = await runDelete(mod, fx, { apply: true, approvalRef: token, runner: fakeRunner(fx.events) });
            expect(applied.outcome).toBe('threw');
            expect(applied.error?.message ?? '').toMatch(/approval|task id/i);
            expect(fx.queries).toHaveLength(queriesBefore);
            expect(await childCounts(fx.db, target.uuid)).toEqual(ONE_MCQ);

            pgCalls.connects.length = 0;
            let code = -1;
            const output = await captureOutput(async () => {
                code = await mod.main(['--apply', '--approval-ref', token, '--out', fx.outDir, '--targets', fx.targetsFile, '--packages', fx.packagesDir]);
            });
            expect([1, 2]).toContain(code);
            expect(pgCalls.connects).toHaveLength(0);
            expect(output).toMatch(/approval|task id/i);
            expect(await childCounts(fx.db, target.uuid)).toEqual(ONE_MCQ);
        }
    });

    it('R14 refuses a package whose article id is a non-string value that holds the target UUID', async () => {
        const mod = (await import('../scripts/delete-new-articles')) as unknown as DeleteModule;
        const uuid = seedUuid(250);
        const fx = await fixture({
            articles: [{ uuid, legacyId: 'cArrayUuid', level: 5, title: 'Fixture Title Array Uuid', counts: ONE_MCQ }],
            packages: [{ name: 'fixture-array.json', body: { meta: { title: 'Fixture Package' }, db: { new: { articleId: [uuid] } } } }],
        });
        const target = fx.articles[0];
        const applied = await runDelete(mod, fx, { apply: true, approvalRef: 'fixture-task-1', runner: fakeRunner(fx.events) });
        expect(['threw', 'refused']).toContain(applied.outcome);
        expect(await childCounts(fx.db, target.uuid)).toEqual(ONE_MCQ);
        expect(applied.result?.deleted ?? 0).toBe(0);
    });
});
