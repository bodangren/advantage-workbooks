// @vitest-environment node
// Red test for Task 7.9 (Phase 7): the real publish step has no entry point.
//
// Contract (Green, Task 7.10):
//   lib/inject/publish-run.ts exports:
//     collectPublishIds(packages) -> string[]
//       packages: { id, pkg }[]; id is the package id (such as "quest-5/l01"); pkg is the package.
//       Every item also carries the package fields, so a function that takes the packages
//       directly reads the same db.new.articleId.
//       The result holds the unique db.new.articleId of every package, in request order.
//       A package with no db.new.articleId throws PublishInputError (error.name is
//       "PublishInputError"). An id that is not a uuid throws the same error. The message
//       names the package id only; it never holds the lesson title or any lesson text.
//     runPublish(db, packages) -> Promise<{ lines: string[]; exitCode: number }>
//       db is a Queryable (a pg Client, or PGlite in this test).
//       The function calls publishNewLessons(db, ids) of lib/inject/new-run.ts, then runs a
//       fresh read-only SELECT of is_published = true and is_draft = false for the requested ids.
//       lines[0] is formatPublishLine(result): "PUBLISH requested=N linked=N published=N blocked=N".
//       lines[1] is "PUBLISH_VERIFY requested=N published=N blocked=N" with the counts of the
//       fresh SELECT (published = the published and not draft rows; blocked = requested - published).
//       A blocked id has a line of its own.
//       exitCode is 0 only when requested = published, blocked = 0, and the fresh SELECT agrees
//       with the publish result. Otherwise the exit code is 1.
//   scripts/publish-lessons.ts exports:
//     parsePublishArgs(argv) -> { ok: true; files: string[]; target: 'new'; dbEnv: string }
//                              | { ok: false; error: string }
//       The function is pure. It refuses no files, an unknown flag, "--target legacy", and a
//       missing "--target". The default dbEnv is NEW_DATABASE_URL; --db-env NAME overrides it.
//     main(argv) -> Promise<number>
//       The exit code is 1 for "--target legacy" and for a missing "--target", and no database
//       connection is made. The module does not run when it is imported (this test imports it).
//   No line of the library or of the CLI holds a URL, a secret, or lesson text.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import type { Queryable } from '../lib/inject/run';
import { fixturePackage } from './fixtures/lesson-package-fixture';

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_SQL = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');

const ARTICLE_A = '30000000-0000-4000-8000-000000000001';
const ARTICLE_B = '30000000-0000-4000-8000-000000000002';
const PACKAGE_A = 'quest-5/l01';
const PACKAGE_B = 'bank-5/b01';
const TITLE_A = 'Lesson Title Alpha';
const TITLE_B = 'Lesson Title Beta';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The pg client of the CLI. The mock records every client, so a test can prove that no connection was made. */
const pgState = vi.hoisted(() => ({ clients: [] as { connectionString?: string }[] }));

vi.mock('pg', () => ({
    Client: class {
        constructor(config: { connectionString?: string }) {
            pgState.clients.push(config ?? {});
        }
        async connect(): Promise<void> {
            throw new Error('the test forbids a database connection');
        }
        async query(): Promise<{ rows: unknown[] }> {
            throw new Error('the test forbids a database query');
        }
        async end(): Promise<void> {
            return undefined;
        }
    },
}));

/** One package of the publish run: the package id and the package. */
interface PublishItem {
    id: string;
    pkg: LessonPackage;
}

/** The module of the library under test. */
interface PublishRunModule {
    collectPublishIds(packages: PublishItem[]): string[] | Promise<string[]>;
    runPublish(db: Queryable, packages: PublishItem[]): Promise<{ lines: string[]; exitCode: number }>;
}

/** The result of the pure argument parser of the CLI. */
interface PublishArgsOk {
    ok: true;
    files: string[];
    target: 'new';
    dbEnv: string;
}
interface PublishArgsBad {
    ok: false;
    error: string;
}
type PublishArgsResult = PublishArgsOk | PublishArgsBad;

/** The module of the CLI under test. */
interface PublishScriptModule {
    parsePublishArgs(argv: string[]): PublishArgsResult | Promise<PublishArgsResult>;
    main(argv: string[]): number | Promise<number>;
}

const dbs: PGlite[] = [];
const tempDirs: string[] = [];
afterEach(async () => {
    vi.restoreAllMocks();
    while (dbs.length) await dbs.pop()!.close().catch(() => undefined);
    for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

async function makeDb(): Promise<PGlite> {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA_SQL);
    return db;
}

/** A package of the run: the id, the title, and the new article id (or none). */
function publishItem(id: string, articleId: string | undefined, title: string): PublishItem {
    const base = fixturePackage();
    const slash = id.indexOf('/');
    const book = id.slice(0, slash);
    const pkg = LessonPackageSchema.parse({
        ...base,
        meta: { ...base.meta, book, lesson: id.slice(slash + 1).toUpperCase(), number: 1, key: `${book}/1`, title },
        db: articleId === undefined ? {} : { new: { articleId, mcq: {}, saq: {}, laq: {} } },
    });
    return { id, pkg, ...pkg } as PublishItem;
}

const ITEM_A = publishItem(PACKAGE_A, ARTICLE_A, TITLE_A);
const ITEM_B = publishItem(PACKAGE_B, ARTICLE_B, TITLE_B);
const ITEM_NO_ID = publishItem(PACKAGE_A, undefined, TITLE_A);
const ITEM_BAD_ID = publishItem(PACKAGE_A, 'not-a-uuid', TITLE_A);

const QUESTION_IDS_A = [
    '40000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000002',
    '40000000-0000-4000-8000-000000000003',
];
const QUESTION_IDS_B = [
    '40000000-0000-4000-8000-000000000011',
    '40000000-0000-4000-8000-000000000012',
    '40000000-0000-4000-8000-000000000013',
];

function questionIdsFor(articleId: string): string[] {
    return articleId === ARTICLE_A ? QUESTION_IDS_A : QUESTION_IDS_B;
}

async function seedArticle(db: PGlite, articleId: string): Promise<void> {
    const ids = questionIdsFor(articleId);
    await db.query(
        'INSERT INTO articles (id, title, content, is_published, is_draft) VALUES ($1, $2, $3, false, true)',
        [articleId, `Article ${articleId}`, 'Synthetic passage.'],
    );
    await db.query(
        'INSERT INTO multiple_choice_questions (id, article_id, question, options, correct_answer, "order") VALUES ($1, $2, $3, $4::jsonb, 0, 0)',
        [ids[0], articleId, 'Synthetic MCQ?', JSON.stringify(['yes', 'no'])],
    );
    await db.query('INSERT INTO short_answer_questions (id, article_id, question) VALUES ($1, $2, $3)', [ids[1], articleId, 'Synthetic SAQ?']);
    await db.query('INSERT INTO long_answer_questions (id, article_id, question) VALUES ($1, $2, $3)', [ids[2], articleId, 'Synthetic LAQ?']);
}

async function addArticleObjective(db: PGlite, articleId: string): Promise<void> {
    await db.query(
        'INSERT INTO primary_article_objectives (article_id, short_id, node_id, role, graph_release) VALUES ($1, $2, $3, $4, $5)',
        [articleId, 'OBJ1', 'node-objective', 'article', 'synthetic'],
    );
}

async function addWordNode(db: PGlite, articleId: string): Promise<void> {
    await db.query(
        'INSERT INTO primary_article_word_nodes (article_id, word, pos, node_id, role, graph_release) VALUES ($1, $2, $3, $4, $5, $6)',
        [articleId, 'word', 'noun', 'node-word', 'vocabulary', 'synthetic'],
    );
}

async function addQuestionLinks(db: PGlite, articleId: string): Promise<void> {
    const ids = questionIdsFor(articleId);
    for (const [i, questionId] of ids.entries()) {
        await db.query(
            'INSERT INTO primary_question_objectives (article_id, question_id, question_type, short_id, node_id, graph_release) VALUES ($1, $2, $3, $4, $5, $6)',
            [articleId, questionId, ['mcq', 'saq', 'laq'][i], `Q${i + 1}`, `node-question-${i + 1}`, 'synthetic'],
        );
    }
}

async function addAllLinks(db: PGlite, articleId: string): Promise<void> {
    await addArticleObjective(db, articleId);
    await addWordNode(db, articleId);
    await addQuestionLinks(db, articleId);
}

async function articleState(db: PGlite, articleId: string): Promise<{ is_published: boolean; is_draft: boolean }> {
    const { rows } = await db.query<{ is_published: boolean; is_draft: boolean }>('SELECT is_published, is_draft FROM articles WHERE id = $1', [articleId]);
    return rows[0];
}

/** The message of a refusal, whatever key holds it. */
function refusalText(result: unknown): string {
    const row = (result ?? {}) as Record<string, unknown>;
    for (const key of ['error', 'message', 'reason']) {
        const value = row[key];
        if (typeof value === 'string' && value.length > 0) return value;
    }
    return '';
}

/** A package file for the rows of the CLI. */
function writeTempPackage(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'publish-run-'));
    tempDirs.push(dir);
    const file = path.join(dir, 'l01.json');
    fs.writeFileSync(file, `${JSON.stringify(LessonPackageSchema.parse(fixturePackage()), null, 2)}\n`);
    return file;
}

async function importLibrary(): Promise<PublishRunModule> {
    return (await import('../lib/inject/publish-run')) as unknown as PublishRunModule;
}

async function importScript(): Promise<PublishScriptModule> {
    return (await import('../scripts/publish-lessons')) as unknown as PublishScriptModule;
}

describe('publish-run (rows Q1 to Q9)', () => {
    it('Q1: collectPublishIds gives the unique new article ids in request order', async () => {
        const mod = await importLibrary();
        expect(mod.collectPublishIds).toBeTypeOf('function');
        const ids = await mod.collectPublishIds([ITEM_A, ITEM_B, ITEM_A]);
        expect(ids).toEqual([ARTICLE_A, ARTICLE_B]);
        for (const id of ids) expect(id).toMatch(UUID_RE);
    });

    it('Q2: collectPublishIds throws a named error for a package with no new article id', async () => {
        const mod = await importLibrary();
        let error: unknown;
        try {
            await mod.collectPublishIds([ITEM_NO_ID]);
        } catch (e) {
            error = e;
        }
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).name).toBe('PublishInputError');
        expect((error as Error).message).toContain('quest-5');
        expect((error as Error).message).not.toContain(TITLE_A);
        expect((error as Error).message).not.toContain('puppy');
    });

    it('Q3: collectPublishIds throws a named error for an id that is not a uuid', async () => {
        const mod = await importLibrary();
        let error: unknown;
        try {
            await mod.collectPublishIds([ITEM_BAD_ID]);
        } catch (e) {
            error = e;
        }
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).name).toBe('PublishInputError');
        expect((error as Error).message).not.toContain(TITLE_A);
    });

    it('Q4: runPublish publishes the requested articles and reports the counts', async () => {
        const mod = await importLibrary();
        expect(mod.runPublish).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await addAllLinks(db, ARTICLE_B);

        const result = await mod.runPublish(db, [ITEM_A, ITEM_B]);

        expect(result.exitCode).toBe(0);
        expect(result.lines[0]).toBe('PUBLISH requested=2 linked=2 published=2 blocked=0');
        expect(result.lines[1]).toBe('PUBLISH_VERIFY requested=2 published=2 blocked=0');
        expect(result.lines).toHaveLength(2);
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: true, is_draft: false });
        expect(await articleState(db, ARTICLE_B)).toEqual({ is_published: true, is_draft: false });
    });

    it('Q5: an article without one link class stays unpublished and the exit code is 1', async () => {
        const mod = await importLibrary();
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        // The article objective is missing, so the link predicate of publishNewLessons fails.
        await addWordNode(db, ARTICLE_B);
        await addQuestionLinks(db, ARTICLE_B);

        const result = await mod.runPublish(db, [ITEM_A, ITEM_B]);

        expect(result.exitCode).toBe(1);
        expect(result.lines[0]).toBe('PUBLISH requested=2 linked=1 published=1 blocked=1');
        expect(result.lines[1]).toBe('PUBLISH_VERIFY requested=2 published=1 blocked=1');
        const blockedLine = result.lines.find((line) => line.includes(ARTICLE_B)) ?? '';
        expect(blockedLine).not.toBe('');
        expect(blockedLine).toMatch(/^[A-Z][A-Z_]*( [a-z_]+=[^\s]+)*$/);
        // The linked article of the same call still publishes: that is the behavior of publishNewLessons.
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: true, is_draft: false });
        expect(await articleState(db, ARTICLE_B)).toEqual({ is_published: false, is_draft: true });
    });

    it('Q6: a second run on published articles gives the same counts and the exit code 0', async () => {
        const mod = await importLibrary();
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);

        const first = await mod.runPublish(db, [ITEM_A]);
        const second = await mod.runPublish(db, [ITEM_A]);

        expect(first.exitCode).toBe(0);
        expect(second.exitCode).toBe(0);
        expect(second.lines).toEqual(first.lines);
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: true, is_draft: false });
    });

    it('Q7: the verify line comes from a fresh SELECT after the publish', async () => {
        const mod = await importLibrary();
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await addAllLinks(db, ARTICLE_B);
        let articleSelects = 0;
        const counting: Queryable = {
            async query(text, values) {
                const result = await db.query(text, values);
                if (/^\s*select/i.test(text) && /\barticles\b/i.test(text)) articleSelects++;
                return result;
            },
        };

        const result = await mod.runPublish(counting, [ITEM_A, ITEM_B]);

        const truth = await db.query<{ c: number }>(
            'SELECT count(*)::int AS c FROM articles WHERE id = ANY($1::uuid[]) AND is_published = true AND is_draft = false',
            [[ARTICLE_A, ARTICLE_B]],
        );
        const published = Number(truth.rows[0].c);
        expect(published).toBe(2);
        expect(result.lines[1]).toBe(`PUBLISH_VERIFY requested=2 published=${published} blocked=${2 - published}`);
        // The publish step reads the articles once; the re-check reads them again.
        expect(articleSelects).toBeGreaterThanOrEqual(2);
    });

    it('Q8: an article that is published without its links is not a success', async () => {
        const mod = await importLibrary();
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await db.query('UPDATE articles SET is_published = true, is_draft = false WHERE id = $1', [ARTICLE_B]);

        const result = await mod.runPublish(db, [ITEM_A, ITEM_B]);

        // The publish result counts one published article; the fresh SELECT counts two. The run is not a success.
        expect(result.lines[0]).toBe('PUBLISH requested=2 linked=1 published=1 blocked=1');
        expect(result.lines[1]).toBe('PUBLISH_VERIFY requested=2 published=2 blocked=0');
        expect(result.exitCode).toBe(1);
    });

    it('Q9: no line of runPublish holds a URL, a secret, or lesson text', async () => {
        const mod = await importLibrary();
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await addWordNode(db, ARTICLE_B);

        const result = await mod.runPublish(db, [ITEM_A, ITEM_B]);

        expect(result.lines.length).toBeGreaterThan(0);
        for (const line of result.lines) {
            expect(line).not.toContain(TITLE_A);
            expect(line).not.toContain(TITLE_B);
            expect(line).not.toContain('puppy');
            expect(line).not.toMatch(/postgres|:\/\//i);
            expect(line).toMatch(/^[A-Z][A-Z_]*( [a-z_]+=[^\s]+)*$/);
        }
    });
});

describe('publish-lessons CLI (rows Q10 to Q14)', () => {
    it('Q10: importing the CLI module runs nothing', async () => {
        const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        try {
            const mod = await importScript();
            expect(mod.parsePublishArgs).toBeTypeOf('function');
            expect(mod.main).toBeTypeOf('function');
            expect(log).not.toHaveBeenCalled();
            expect(error).not.toHaveBeenCalled();
            expect(pgState.clients).toHaveLength(0);
        } finally {
            log.mockRestore();
            error.mockRestore();
        }
    });

    it('Q11: parsePublishArgs refuses a call with no package file', async () => {
        const mod = await importScript();
        const result = await mod.parsePublishArgs(['--target', 'new']);
        expect(result.ok).toBe(false);
        expect(refusalText(result)).toMatch(/file|package/i);
    });

    it('Q12: parsePublishArgs refuses an unknown flag', async () => {
        const mod = await importScript();
        const file = writeTempPackage();
        const result = await mod.parsePublishArgs(['--target', 'new', file, '--not-a-flag']);
        expect(result.ok).toBe(false);
        expect(refusalText(result)).toMatch(/flag|option|unknown/i);
    });

    it('Q13: parsePublishArgs refuses the legacy target and a missing target, and gives the default db env', async () => {
        const mod = await importScript();
        const file = writeTempPackage();
        const legacy = await mod.parsePublishArgs(['--target', 'legacy', file]);
        expect(legacy.ok).toBe(false);
        expect(refusalText(legacy)).toMatch(/legacy|target/i);
        const missing = await mod.parsePublishArgs([file]);
        expect(missing.ok).toBe(false);
        expect(refusalText(missing)).toMatch(/target/i);

        const good = await mod.parsePublishArgs(['--target', 'new', file]);
        expect(good.ok).toBe(true);
        if (good.ok) {
            expect(good.target).toBe('new');
            expect(good.dbEnv).toBe('NEW_DATABASE_URL');
            expect(good.files).toHaveLength(1);
            expect(path.basename(good.files[0])).toBe(path.basename(file));
        }
        const custom = await mod.parsePublishArgs(['--target', 'new', file, '--db-env', 'OTHER_DATABASE_URL']);
        expect(custom.ok).toBe(true);
        if (custom.ok) expect(custom.dbEnv).toBe('OTHER_DATABASE_URL');
    });

    it('Q14: the CLI refuses the legacy target and a missing target with exit 1 and no connection', async () => {
        const mod = await importScript();
        const file = writeTempPackage();
        const beforeNew = process.env.NEW_DATABASE_URL;
        const beforeLegacy = process.env.LEGACY_DATABASE_URL;
        process.env.NEW_DATABASE_URL = 'postgres://127.0.0.1:1/never';
        process.env.LEGACY_DATABASE_URL = 'postgres://127.0.0.1:1/never';
        const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        try {
            expect(await mod.main(['--target', 'legacy', file])).toBe(1);
            expect(await mod.main([file])).toBe(1);
            expect(pgState.clients).toHaveLength(0);
            const output = [...log.mock.calls, ...error.mock.calls].flat().join('\n');
            expect(output).not.toMatch(/postgres|:\/\/|127\.0\.0\.1|ECONNREFUSED/i);
        } finally {
            log.mockRestore();
            error.mockRestore();
            if (beforeNew === undefined) delete process.env.NEW_DATABASE_URL;
            else process.env.NEW_DATABASE_URL = beforeNew;
            if (beforeLegacy === undefined) delete process.env.LEGACY_DATABASE_URL;
            else process.env.LEGACY_DATABASE_URL = beforeLegacy;
        }
    });
});
