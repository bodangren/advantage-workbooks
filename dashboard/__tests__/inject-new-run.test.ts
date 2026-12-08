// @vitest-environment node
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { afterEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { newRows, newStatements, planIds, verifyNew, type IdPlan, type KnownIds, type NewRows } from '../lib/inject/new-db';
import type { Queryable } from '../lib/inject/run';
import { bucketObjects } from '../lib/inject/legacy';
import { tutorItems, tutorManifest, tutorUploads } from '../lib/media/tutor-audio';
import { fixturePackage } from './fixtures/lesson-package-fixture';

/**
 * Rows N1 to N13 of test-strategy.md (Phase 5, pair A). The database tests run real SQL on
 * PGlite with rehearsal-schema.sql. No database mock. Each Red test loads
 * ../lib/inject/new-run with a dynamic import inside the test, so each row fails by itself.
 */

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_SQL = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');
const NOW = new Date('2026-12-08T03:00:00Z');
const LATER = new Date('2026-12-08T04:00:00Z');
const SEED_TIME = new Date('2026-01-01T00:00:00Z');

interface NewRunOptions {
    now: Date;
    allowDraft?: boolean;
    force?: boolean;
    hashExtra?: unknown;
    newId?: () => string;
}
type NewLessonPlan =
    | { status: 'refused'; reason: 'not approved' }
    | { status: 'unchanged'; plan: IdPlan; rows: NewRows; hash: string }
    | { status: 'ready'; plan: IdPlan; rows: NewRows; hash: string; counts: { update: number; insert: number } };
type ReadyPlan = Extract<NewLessonPlan, { status: 'ready' }>;
interface NewRunModule {
    approvalRefusal(pkg: LessonPackage, opts: { allowDraft?: boolean }): 'not approved' | undefined;
    planNewLesson(client: Queryable, pkg: LessonPackage, opts: NewRunOptions): Promise<NewLessonPlan>;
    writeNewLesson(client: Queryable, planned: ReadyPlan, now: Date): Promise<{ diffs: string[]; ids: KnownIds & { contentHash: string; injectedAt: string } }>;
}

const dbs: PGlite[] = [];
afterEach(async () => {
    while (dbs.length) await dbs.pop()!.close().catch(() => undefined);
});

async function makeDb(): Promise<PGlite> {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA_SQL);
    return db;
}

/** A recorder around the real PGlite client. It records every statement and forwards it. */
function spyOn(db: PGlite) {
    const queries: { text: string; values?: unknown[] }[] = [];
    const client: Queryable = {
        async query(text: string, values?: unknown[]) {
            queries.push({ text, values });
            return db.query(text, values ?? []);
        },
    };
    const writes = () => queries.filter((q) => /^\s*(INSERT|UPDATE|DELETE)/i.test(q.text));
    const mapQueries = () => queries.filter((q) => q.text.includes('primary_legacy_id_map'));
    return { client, queries, writes, mapQueries, clear: () => queries.splice(0, queries.length) };
}

const uuidCounter = (start = 0) => {
    let n = start;
    return () => `10000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
};
const seedUuid = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** A package with media, 10 MCQ, 5 SAQ and 5 LAQ, and approval.lesson approved. */
function readyPackage(): LessonPackage {
    const pkg = LessonPackageSchema.parse(fixturePackage());
    const [m1, m2, m3] = pkg.bank.mcq;
    pkg.bank.mcq = Array.from({ length: 10 }, (_, i) => ({ ...[m1, m2, m3][i % 3], id: `m${i + 1}` }));
    const [s1, s2] = pkg.bank.saq;
    pkg.bank.saq = Array.from({ length: 5 }, (_, i) => ({ ...[s1, s2][i % 2], id: `s${i + 1}` }));
    const l1 = pkg.bank.laq[0];
    pkg.bank.laq = Array.from({ length: 5 }, (_, i) => ({ ...l1, id: `l${i + 1}` }));
    pkg.images[0].file = 'tb/media/1/hero.jpg';
    pkg.audio = {
        voice: 'English_expressive_narrator',
        article: 'tb/media/1/article.mp3',
        words: 'tb/media/1/words.mp3',
        flashcard: 'tb/media/1/sentences.mp3',
        sentences: pkg.thai.paragraphs.flat().map((s, i) => ({ text: s.en, startTime: i * 2, endTime: i * 2 + 1.5 })),
        wordTimes: pkg.glossary.map((g, i) => ({ text: g.word, startTime: i, endTime: i + 0.6 })),
        flashcardTimes: [{ text: 'It is under the sofa!', startTime: 0, endTime: 1.4 }],
    };
    pkg.approval.lesson = { status: 'approved' };
    return pkg;
}

function clone(pkg: LessonPackage): LessonPackage {
    return JSON.parse(JSON.stringify(pkg)) as LessonPackage;
}

function assertReady(plan: NewLessonPlan): ReadyPlan {
    expect(plan.status).toBe('ready');
    return plan as ReadyPlan;
}

const bankOf = (pkg: LessonPackage) => ({ mcq: pkg.bank.mcq.map((q) => q.id), saq: pkg.bank.saq.map((q) => q.id), laq: pkg.bank.laq.map((q) => q.id) });

async function countRows(db: PGlite, table: string, articleId: string): Promise<number> {
    const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}" WHERE article_id = $1`, [articleId]);
    return rows[0].c;
}

async function childCounts(db: PGlite, articleId: string) {
    return {
        mcq: await countRows(db, 'multiple_choice_questions', articleId),
        saq: await countRows(db, 'short_answer_questions', articleId),
        laq: await countRows(db, 'long_answer_questions', articleId),
        flashcard: await countRows(db, 'sentencs_and_words_for_flashcard', articleId),
    };
}

async function mapSnapshot(db: PGlite): Promise<string> {
    const { rows } = await db.query('SELECT "table_name", "legacy_id", "new_id" FROM "primary_legacy_id_map" ORDER BY "table_name", "legacy_id"');
    return JSON.stringify(rows);
}

interface Seeded {
    articleId: string;
    mcq: string[];
    saq: string[];
    laq: string[];
    flashcard: string;
}

/** One old article with 3 MCQ, 2 SAQ, 1 LAQ and 1 flashcard row, and a map row for each row. */
async function seedOld(db: PGlite, base: number, legacyId: string, title: string): Promise<Seeded> {
    const articleId = seedUuid(base);
    const mcq = [1, 2, 3].map((i) => seedUuid(base + i));
    const saq = [4, 5].map((i) => seedUuid(base + i));
    const laq = [seedUuid(base + 6)];
    const flashcard = seedUuid(base + 7);
    await db.query(
        'INSERT INTO "articles" ("id", "title", "content", "image", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $5, $5)',
        [articleId, title, 'Seeded old passage.', legacyId, SEED_TIME],
    );
    for (const [i, id] of mcq.entries()) {
        await db.query('INSERT INTO "multiple_choice_questions" ("id", "article_id", "question", "options", "correct_answer", "order", "updated_at", "created_at") VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $7)', [
            id,
            articleId,
            `Seeded MCQ ${i + 1}`,
            JSON.stringify(['a', 'b', 'c', 'd']),
            0,
            i,
            SEED_TIME,
        ]);
    }
    for (const [i, id] of saq.entries()) {
        await db.query('INSERT INTO "short_answer_questions" ("id", "article_id", "question", "sample_answer", "order", "updated_at", "created_at") VALUES ($1, $2, $3, $4, $5, $6, $6)', [
            id,
            articleId,
            `Seeded SAQ ${i + 1}`,
            'Seeded answer.',
            i,
            SEED_TIME,
        ]);
    }
    await db.query('INSERT INTO "long_answer_questions" ("id", "article_id", "question", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $4)', [laq[0], articleId, 'Seeded LAQ 1', SEED_TIME]);
    await db.query('INSERT INTO "sentencs_and_words_for_flashcard" ("id", "article_id", "sentence", "words", "created_at", "updated_at") VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $5)', [
        flashcard,
        articleId,
        '[]',
        '[]',
        SEED_TIME,
    ]);
    const mapRows: [string, string, string][] = [
        ['article', legacyId, articleId],
        ...mcq.map((id, i): [string, string, string] => ['multiple_choice_questions', `${legacyId}-mq${i + 1}`, id]),
        ...saq.map((id, i): [string, string, string] => ['short_answer_questions', `${legacyId}-sq${i + 1}`, id]),
        ['long_answer_questions', `${legacyId}-lq1`, laq[0]],
        ['sentencs_and_words_for_flashcard', `${legacyId}-fl1`, flashcard],
    ];
    for (const [table, legacy, fresh] of mapRows) {
        await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', [table, legacy, fresh]);
    }
    return { articleId, mcq, saq, laq, flashcard };
}

async function snapshotArticle(db: PGlite, articleId: string): Promise<string> {
    const grab = async (sql: string) => (await db.query(sql, [articleId])).rows;
    return JSON.stringify({
        article: await grab('SELECT * FROM "articles" WHERE "id" = $1'),
        mcq: await grab('SELECT * FROM "multiple_choice_questions" WHERE "article_id" = $1 ORDER BY "id"'),
        saq: await grab('SELECT * FROM "short_answer_questions" WHERE "article_id" = $1 ORDER BY "id"'),
        laq: await grab('SELECT * FROM "long_answer_questions" WHERE "article_id" = $1 ORDER BY "id"'),
        flashcard: await grab('SELECT * FROM "sentencs_and_words_for_flashcard" WHERE "article_id" = $1 ORDER BY "id"'),
    });
}

describe('inject-new-run (rows N1 to N13)', () => {
    it('N1 insert path: one article with 10 MCQ, 5 SAQ, 5 LAQ and 1 flashcard row; the map is unchanged', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', ['article', 'cOther', seedUuid(900)]);
        const mapBefore = await mapSnapshot(db);
        const spy = spyOn(db);
        const pkg = readyPackage();
        const planned = assertReady(await mod.planNewLesson(spy.client, pkg, { now: NOW, newId: uuidCounter() }));
        const result = await mod.writeNewLesson(spy.client, planned, NOW);
        expect(result.diffs).toEqual([]);
        const articleId = planned.rows.article.id;
        expect(await childCounts(db, articleId)).toEqual({ mcq: 10, saq: 5, laq: 5, flashcard: 1 });
        expect((await db.query<{ total: number }>('SELECT count(*)::int AS total FROM "articles"')).rows[0].total).toBe(1);
        const { rows } = await db.query<{ image: string }>('SELECT "image" FROM "articles" WHERE "id" = $1', [articleId]);
        expect(rows[0].image).toBe(articleId);
        expect(await verifyNew(db, planned.rows)).toEqual([]);
        expect(await mapSnapshot(db)).toBe(mapBefore);
        // Row N12 checks this spy property in N1 and N2: the map is read, never written.
        expect(spy.mapQueries().every((q) => /^\s*SELECT/i.test(q.text))).toBe(true);
    }, 60_000);

    it('N2 same-id rebuild: the old article keeps its id and creation time; seeded child ids are gone', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const seeded = await seedOld(db, 100, 'cOLD', 'Seeded Old Title');
        const createdBefore = (await db.query<{ created_at: Date }>('SELECT "created_at" FROM "articles" WHERE "id" = $1', [seeded.articleId])).rows[0].created_at;
        const mapBefore = await mapSnapshot(db);
        const spy = spyOn(db);
        const pkg = readyPackage();
        pkg.meta.replaces = 'cOLD';
        const planned = assertReady(await mod.planNewLesson(spy.client, pkg, { now: NOW, newId: uuidCounter() }));
        expect(planned.plan.article).toMatchObject({ id: seeded.articleId, action: 'update' });
        const result = await mod.writeNewLesson(spy.client, planned, NOW);
        expect(result.diffs).toEqual([]);
        expect((await db.query<{ total: number }>('SELECT count(*)::int AS total FROM "articles"')).rows[0].total).toBe(1);
        const { rows } = await db.query<{ title: string; image: string; created_at: Date }>('SELECT "title", "image", "created_at" FROM "articles" WHERE "id" = $1', [seeded.articleId]);
        expect(rows[0].title).toBe(pkg.meta.title);
        expect(rows[0].image).toBe('cOLD');
        expect(new Date(rows[0].created_at).getTime()).toBe(new Date(createdBefore).getTime());
        expect(await childCounts(db, seeded.articleId)).toEqual({ mcq: 10, saq: 5, laq: 5, flashcard: 1 });
        for (const [table, ids] of [
            ['multiple_choice_questions', seeded.mcq],
            ['short_answer_questions', seeded.saq],
            ['long_answer_questions', seeded.laq],
            ['sentencs_and_words_for_flashcard', [seeded.flashcard]],
        ] as const) {
            for (const id of ids) {
                const found = await db.query(`SELECT "id" FROM "${table}" WHERE "id" = $1`, [id]);
                expect(found.rows).toHaveLength(0);
            }
        }
        expect(await mapSnapshot(db)).toBe(mapBefore);
        expect(await verifyNew(db, planned.rows)).toEqual([]);
        expect(spy.mapQueries().every((q) => /^\s*SELECT/i.test(q.text))).toBe(true);
        expect(spy.mapQueries().length).toBeGreaterThan(0);
    }, 60_000);

    it('N3 second run: unchanged with no write statement; force writes in place with the same ids', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const spy = spyOn(db);
        const pkg = readyPackage();
        const planned = assertReady(await mod.planNewLesson(spy.client, pkg, { now: NOW, newId: uuidCounter() }));
        const first = await mod.writeNewLesson(spy.client, planned, NOW);
        const articleId = planned.rows.article.id;
        const countsBefore = await childCounts(db, articleId);

        const again = clone(pkg);
        again.db.new = first.ids;
        spy.clear();
        const second = await mod.planNewLesson(spy.client, again, { now: LATER });
        expect(second.status).toBe('unchanged');
        expect(spy.writes()).toHaveLength(0);
        expect(await childCounts(db, articleId)).toEqual(countsBefore);

        const updatedBefore = (await db.query<{ updated_at: Date }>('SELECT "updated_at" FROM "articles" WHERE "id" = $1', [articleId])).rows[0].updated_at;
        const forced = assertReady(await mod.planNewLesson(spy.client, again, { now: LATER, force: true }));
        const forcedResult = await mod.writeNewLesson(spy.client, forced, LATER);
        expect(forcedResult.diffs).toEqual([]);
        expect(forcedResult.ids.articleId).toBe(articleId);
        expect(forcedResult.ids.mcq).toEqual(first.ids.mcq);
        expect(await childCounts(db, articleId)).toEqual(countsBefore);
        const updatedAfter = (await db.query<{ updated_at: Date }>('SELECT "updated_at" FROM "articles" WHERE "id" = $1', [articleId])).rows[0].updated_at;
        expect(new Date(updatedAfter).getTime()).toBeGreaterThan(new Date(updatedBefore).getTime());
    }, 60_000);

    it('N4 update in place keeps row ids; verify reports each hand change with its exact text', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const pkg = readyPackage();
        const planned = assertReady(await mod.planNewLesson(db, pkg, { now: NOW, newId: uuidCounter() }));
        const first = await mod.writeNewLesson(db, planned, NOW);

        const edited = clone(pkg);
        edited.db.new = first.ids;
        edited.bank.mcq[0].question = 'Where is the red ball?';
        const editedPlan = assertReady(await mod.planNewLesson(db, edited, { now: LATER }));
        const editedResult = await mod.writeNewLesson(db, editedPlan, LATER);
        expect(editedResult.diffs).toEqual([]);
        const row = (await db.query<{ question: string }>('SELECT "question" FROM "multiple_choice_questions" WHERE "id" = $1', [first.ids.mcq.m1])).rows[0];
        expect(row.question).toBe('Where is the red ball?');
        expect(await verifyNew(db, editedPlan.rows)).toEqual([]);

        const articleId = first.ids.articleId;
        const mcqId = first.ids.mcq.m1;
        const cases: { sql: string; params: unknown[]; expected: string }[] = [
            { sql: 'UPDATE "articles" SET "title" = $1 WHERE "id" = $2', params: ['Hand changed', articleId], expected: 'articles.title differs' },
            { sql: 'UPDATE "articles" SET "summary" = $1 WHERE "id" = $2', params: ['Hand changed', articleId], expected: 'articles.summary differs' },
            { sql: `UPDATE "articles" SET "sentences" = '[]'::jsonb WHERE "id" = $1`, params: [articleId], expected: 'articles.sentences differs' },
            { sql: `UPDATE "articles" SET "translated_passage" = '{}'::jsonb WHERE "id" = $1`, params: [articleId], expected: 'articles.translated_passage differs' },
            { sql: 'UPDATE "articles" SET "image" = $1 WHERE "id" = $2', params: ['hand', articleId], expected: 'articles.image differs' },
            { sql: 'UPDATE "articles" SET "ra_level" = $1 WHERE "id" = $2', params: [99, articleId], expected: 'articles.ra_level differs' },
            { sql: 'UPDATE "multiple_choice_questions" SET "correct_answer" = "correct_answer" + 1 WHERE "id" = $1', params: [mcqId], expected: `multiple_choice_questions[${mcqId}].correct_answer differs` },
        ];
        for (const c of cases) {
            await db.query(c.sql, c.params);
            expect(await verifyNew(db, editedPlan.rows)).toEqual([c.expected]);
            const restore = assertReady(await mod.planNewLesson(db, edited, { now: LATER, force: true }));
            await mod.writeNewLesson(db, restore, LATER);
            expect(await verifyNew(db, editedPlan.rows)).toEqual([]);
        }
    }, 120_000);

    it('N5 refusal: a draft package gives no query; allowDraft and approval.lesson give ready by the lesson part', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const spy = spyOn(db);
        const draft = readyPackage();
        draft.approval.lesson = { status: 'draft' };

        expect(mod.approvalRefusal(draft, {})).toBe('not approved');
        expect(mod.approvalRefusal(draft, { allowDraft: true })).toBeUndefined();
        expect(await mod.planNewLesson(spy.client, draft, { now: NOW })).toEqual({ status: 'refused', reason: 'not approved' });
        expect(spy.queries).toHaveLength(0);

        spy.clear();
        expect((await mod.planNewLesson(spy.client, draft, { now: NOW, allowDraft: true })).status).toBe('ready');

        const lessonOnly = clone(draft);
        lessonOnly.approval = {
            text: { status: 'draft' },
            thai: { status: 'approved' },
            bank: { status: 'approved' },
            images: { status: 'approved' },
            audio: { status: 'approved' },
            lesson: { status: 'approved' },
        };
        expect((await mod.planNewLesson(spy.client, lessonOnly, { now: NOW })).status).toBe('ready');

        const othersOnly = clone(lessonOnly);
        othersOnly.approval.lesson = { status: 'draft' };
        spy.clear();
        expect(await mod.planNewLesson(spy.client, othersOnly, { now: NOW })).toEqual({ status: 'refused', reason: 'not approved' });
        expect(spy.queries).toHaveLength(0);
    }, 60_000);

    it('N5b refusal before the map read: a draft package with meta.replaces gives 0 queries', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const spy = spyOn(db);
        const pkg = readyPackage();
        pkg.approval.lesson = { status: 'draft' };
        pkg.meta.replaces = 'cOLD';
        expect(await mod.planNewLesson(spy.client, pkg, { now: NOW })).toEqual({ status: 'refused', reason: 'not approved' });
        expect(spy.queries).toHaveLength(0);
        // Control: the same package under allowDraft does read the map (and then stops at the unknown id).
        await expect(mod.planNewLesson(spy.client, pkg, { now: NOW, allowDraft: true })).rejects.toThrow(/cOLD.*legacy id map/);
        expect(spy.mapQueries().length).toBeGreaterThan(0);
        expect(spy.mapQueries().every((q) => /^\s*SELECT/i.test(q.text))).toBe(true);
    }, 60_000);

    it('N6 unknown old id: the error names the id and the legacy id map; no write happens', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const spy = spyOn(db);
        const pkg = readyPackage();
        pkg.meta.replaces = 'cMISSING';
        await expect(mod.planNewLesson(spy.client, pkg, { now: NOW })).rejects.toThrow(/cMISSING.*legacy id map/);
        expect(spy.writes()).toHaveLength(0);
        expect((await db.query<{ total: number }>('SELECT count(*)::int AS total FROM "articles"')).rows[0].total).toBe(0);
    }, 60_000);

    it('N7 atomic write: a bad SAQ order rejects and the seeded article stays whole', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const seeded = await seedOld(db, 300, 'cOLD', 'Seeded Title');
        const pkg = readyPackage();
        pkg.meta.replaces = 'cOLD';
        const planned = assertReady(await mod.planNewLesson(db, pkg, { now: NOW, newId: uuidCounter() }));
        (planned.rows.saq[1] as unknown as Record<string, unknown>).order = 'x';
        await expect(mod.writeNewLesson(db, planned, NOW)).rejects.toThrow();
        const { rows } = await db.query<{ title: string }>('SELECT "title" FROM "articles" WHERE "id" = $1', [seeded.articleId]);
        expect(rows[0].title).toBe('Seeded Title');
        expect(await childCounts(db, seeded.articleId)).toEqual({ mcq: 3, saq: 2, laq: 1, flashcard: 1 });
        expect((await db.query<{ total: number }>('SELECT count(*)::int AS total FROM "multiple_choice_questions"')).rows[0].total).toBe(3);
    }, 60_000);

    it('N8 delete scope: the rows of a second article are byte-equal after the first article is rebuilt', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const a = await seedOld(db, 400, 'cA', 'Article A');
        const b = await seedOld(db, 500, 'cB', 'Article B');
        const before = await snapshotArticle(db, b.articleId);
        const pkg = readyPackage();
        pkg.meta.replaces = 'cA';
        const planned = assertReady(await mod.planNewLesson(db, pkg, { now: NOW, newId: uuidCounter() }));
        const result = await mod.writeNewLesson(db, planned, NOW);
        expect(result.diffs).toEqual([]);
        expect(await childCounts(db, a.articleId)).toEqual({ mcq: 10, saq: 5, laq: 5, flashcard: 1 });
        expect(await snapshotArticle(db, b.articleId)).toBe(before);
    }, 60_000);

    it('N9 columns the injector does not write stay empty after an insert', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const pkg = readyPackage();
        const planned = assertReady(await mod.planNewLesson(db, pkg, { now: NOW, newId: uuidCounter() }));
        await mod.writeNewLesson(db, planned, NOW);
        const { rows } = await db.query<{ author_id: string | null; is_public: boolean; topic: string | null; sub_genre: string | null; words: unknown }>(
            'SELECT "author_id", "is_public", "topic", "sub_genre", "words" FROM "articles" WHERE "id" = $1',
            [planned.rows.article.id],
        );
        expect(rows[0]).toEqual({ author_id: null, is_public: false, topic: null, sub_genre: null, words: null });
    }, 60_000);

    it('N10 PIN CLI refusal: a draft package exits 1 with not approved and no canary value in the output', () => {
        const { dir, file } = writeTempPackage(readyPackage());
        try {
            const draft = clone(readyPackage());
            draft.approval.lesson = { status: 'draft' };
            fs.writeFileSync(file, JSON.stringify(draft));
            const canary = ['postgres', '://canary_user', ':canary_pw_93f1', '@127.0.0.1', ':1/canary_db'].join('');
            const env = cleanEnv({ NEW_DATABASE_URL: canary });
            const run = runCli(['--target', 'new', '--no-tutor', '--no-backup', '--no-upload', file], env);
            expect(run.status).toBe(1);
            expect(run.stderr).toContain('not approved');
            const output = `${run.stdout}\n${run.stderr}`;
            for (const secretPart of ['canary_user', 'canary_pw_93f1', '127.0.0.1:1', 'ECONNREFUSED']) {
                expect(output).not.toContain(secretPart);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }, 60_000);

    it('N11 PIN no bypass: --allow-draft exits 2 with the usage; allowDraft appears in no script or app file', () => {
        const { dir, file } = writeTempPackage(readyPackage());
        try {
            const run = runCli(['--target', 'new', '--no-tutor', '--no-backup', '--no-upload', file, '--allow-draft'], cleanEnv({}));
            expect(run.status).toBe(2);
            expect(`${run.stdout}\n${run.stderr}`).toContain('Usage:');
            const hits: string[] = [];
            for (const root of [path.join(DASHBOARD, 'scripts'), path.join(DASHBOARD, 'app')]) {
                for (const found of walkFiles(root)) {
                    if (fs.readFileSync(found, 'utf8').includes('allowDraft')) hits.push(path.relative(DASHBOARD, found));
                }
            }
            expect(hits).toEqual([]);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }, 60_000);

    it('N12 PIN the map is read only: no statement of newStatements names primary_legacy_id_map', () => {
        const pkg = readyPackage();
        const bank = bankOf(pkg);
        const insertPlan = planIds({ bank }, new Map(), { newId: uuidCounter() });
        const replacePlan = planIds({ legacyArticleId: 'cOLD', bank }, new Map([['article:cOLD', seedUuid(950)]]), { newId: uuidCounter(50) });
        for (const plan of [insertPlan, replacePlan]) {
            const statements = newStatements(newRows(pkg, plan, NOW), plan, NOW);
            expect(statements.length).toBeGreaterThan(0);
            for (const statement of statements) expect(statement.text).not.toContain('primary_legacy_id_map');
        }
        // The spy part of row N12 is in N1 and N2: every map query there is a SELECT.
    }, 60_000);

    it('N13 PIN one writer: inject-lessons.ts imports the three functions from new-run and calls no write of its own', () => {
        const source = fs.readFileSync(path.join(DASHBOARD, 'scripts/inject-lessons.ts'), 'utf8');
        const imports = new Map<string, string[]>();
        for (const match of source.matchAll(/import\s*\{([\s\S]*?)\}\s*from\s*'([^']+)'/g)) {
            const names = match[1].split(',').map((part) => part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim()).filter(Boolean);
            imports.set(match[2], [...(imports.get(match[2]) ?? []), ...names]);
        }
        const names = imports.get('../lib/inject/new-run') ?? [];
        expect(names).toContain('planNewLesson');
        expect(names).toContain('writeNewLesson');
        expect(names).toContain('approvalRefusal');
        const start = source.indexOf('async function injectNew');
        const end = source.indexOf('\nasync function main', start);
        expect(start).toBeGreaterThan(-1);
        expect(end).toBeGreaterThan(start);
        const body = source.slice(start, end);
        expect(body).not.toContain('applyStatements(');
        expect(body).not.toContain('verifyNew(');
    }, 60_000);

    it('N14 new article with Tutor clips: the manifest and object keys use the uuid of the inserted article', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as NewRunModule;
        const db = await makeDb();
        const pkg = readyPackage();
        pkg.audio.tutor = 'tb/media/1/tutor';
        const items = tutorItems(pkg);
        const seenKeys: string[] = [];
        const hashExtra = (key: string) => {
            seenKeys.push(key);
            const manifest = tutorManifest(items, {
                articleId: key,
                bucket: 'tutor-test-bucket',
                title: pkg.meta.title,
                narratorVoice: 'narrator',
                teacherVoice: 'teacher',
                speed: 0.75,
                generatedAt: NOW.toISOString(),
            });
            return { ...manifest, generatedAt: undefined };
        };
        const planned = assertReady(await mod.planNewLesson(db, pkg, { now: NOW, newId: uuidCounter(700), hashExtra }));
        const articleId = planned.rows.article.id;
        expect(planned.plan.key).toBe(articleId);
        expect(planned.rows.article.image).toBe(articleId);
        expect(seenKeys.length).toBeGreaterThan(0);
        for (const key of seenKeys) expect(key).toBe(articleId);

        const key = seenKeys[0];
        const manifest = tutorManifest(items, {
            articleId: key,
            bucket: 'tutor-test-bucket',
            title: pkg.meta.title,
            narratorVoice: 'narrator',
            teacherVoice: 'teacher',
            speed: 0.75,
            generatedAt: NOW.toISOString(),
        });
        expect(manifest.articleId).toBe(articleId);
        expect(`articles/${manifest.articleId}/manifest.json`).toContain(articleId);
        const uploads = tutorUploads(items, pkg.audio.tutor, key);
        expect(uploads.length).toBeGreaterThan(0);
        for (const upload of uploads) expect(upload.to.startsWith(`articles/${articleId}/`)).toBe(true);
        const objects = bucketObjects(pkg, key);
        expect(objects.length).toBeGreaterThan(0);
        for (const object of objects) expect(object.to).toContain(articleId);

        // The script seam: injectNew rebuilds the Tutor data and the objects from the real plan key.
        const source = fs.readFileSync(path.join(DASHBOARD, 'scripts/inject-lessons.ts'), 'utf8');
        const realignAt = source.indexOf('({ plan, rows } = planned)');
        expect(realignAt).toBeGreaterThan(-1);
        expect(source.indexOf('tutor = tutorFor(plan.key).tutor;', realignAt)).toBeGreaterThan(realignAt);
        expect(source.indexOf('objects = bucketObjects(pkg, plan.key);', realignAt)).toBeGreaterThan(realignAt);

        const result = await mod.writeNewLesson(db, planned, NOW);
        expect(result.diffs).toEqual([]);
        const { rows } = await db.query<{ id: string; image: string }>('SELECT "id", "image" FROM "articles" WHERE "id" = $1', [articleId]);
        expect(rows[0]).toEqual({ id: articleId, image: articleId });
    }, 60_000);
});

function writeTempPackage(pkg: LessonPackage): { dir: string; file: string } {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-new-run-'));
    const bookDir = path.join(dir, 'test-book');
    fs.mkdirSync(bookDir, { recursive: true });
    const file = path.join(bookDir, 'l01.json');
    fs.writeFileSync(file, JSON.stringify(pkg));
    return { dir, file };
}

function cleanEnv(extra: Record<string, string>): NodeJS.ProcessEnv {
    const env = { ...process.env };
    for (const key of ['NEW_DATABASE_URL', 'LEGACY_DATABASE_URL', 'PRIMARY_V2_DATABASE_URL', 'DATABASE_URL']) delete env[key];
    return { ...env, ...extra };
}

function runCli(args: string[], env: NodeJS.ProcessEnv) {
    const script = path.join(DASHBOARD, 'scripts/inject-lessons.ts');
    const run = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], { cwd: DASHBOARD, encoding: 'utf8', timeout: 55_000, env });
    return { status: run.status, stdout: run.stdout ?? '', stderr: run.stderr ?? '' };
}

function walkFiles(root: string): string[] {
    const found: string[] = [];
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
        const full = path.join(root, entry.name);
        if (entry.isDirectory()) found.push(...walkFiles(full));
        else if (/\.(ts|tsx)$/.test(entry.name)) found.push(full);
    }
    return found;
}
