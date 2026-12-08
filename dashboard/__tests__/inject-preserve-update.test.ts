// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { LessonPackageSchema } from '../lib/lesson-package/schema';
import type { Queryable } from '../lib/inject/run';

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const DB_MODULE = path.join(DASHBOARD, 'lib/inject/new-db.ts');
const RUN_MODULE = path.join(DASHBOARD, 'lib/inject/new-run.ts');
const SCHEMA = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');
const NOW = new Date('2026-12-09T00:00:00Z');
const ARTICLE_ID = '20000000-0000-4000-8000-000000000101';
const AUTHOR_ID = 'author-before';
const DEFAULT_AUTHOR_ID = 'author-default';
const OLD_VALUES = {
    topic: 'topic-before',
    sub_genre: 'subgenre-before',
    words: ['word-before'],
    author_id: AUTHOR_ID,
    is_public: true,
};

const dbs: PGlite[] = [];
afterEach(async () => {
    while (dbs.length) await dbs.pop()!.close().catch(() => undefined);
});

function packageFor(replaces?: string) {
    return LessonPackageSchema.parse({
        version: 1,
        meta: {
            book: 'synthetic-book',
            lesson: 'l01',
            number: 1,
            key: 'synthetic-book/1',
            title: 'Synthetic lesson',
            raLevel: 1,
            cefrLevel: 'A0-',
            textType: 'story',
            genre: 'fiction',
            profile: 'synthetic',
            ...(replaces ? { replaces } : {}),
        },
        text: { paragraphs: ['A synthetic sentence.'], summary: 'A synthetic summary.', glossed: [] },
        glossary: [],
        bank: {
            mcq: [{ id: 'm1', question: 'Question?', options: ['A', 'B'], answer: 'A', evidence: 'A synthetic sentence.', objectives: [] }],
            saq: [],
            laq: [],
        },
        thai: { paragraphs: [[{ en: 'A synthetic sentence.', th: '' }]], summary: '' },
        images: [{ position: 'hero', prompt: 'Synthetic image.', characters: [], caption: '', file: 'synthetic.jpg' }],
        audio: {
            article: 'article.mp3',
            words: 'words.mp3',
            flashcard: 'flashcard.mp3',
            sentences: [{ text: 'A synthetic sentence.', startTime: 0, endTime: 1 }],
            wordTimes: [],
            flashcardTimes: [{ text: 'A synthetic sentence.', startTime: 0, endTime: 1 }],
        },
        tags: { targetObjectives: [] },
        approval: { lesson: { status: 'approved' } },
    });
}

async function makeDb() {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA);
    await db.query('INSERT INTO "users" ("id") VALUES ($1)', [AUTHOR_ID]);
    await db.query(
        'INSERT INTO "articles" ("id", "title", "content", "level", "ra_level", "image", "topic", "sub_genre", "words", "author_id", "is_public", "is_draft", "is_published") VALUES ($1, $2, $3, 1, 1, $4, $5, $6, $7::jsonb, $8, $9, false, true)',
        [ARTICLE_ID, 'Old title', 'Old passage.', 'c-old', OLD_VALUES.topic, OLD_VALUES.sub_genre, JSON.stringify(OLD_VALUES.words), OLD_VALUES.author_id, OLD_VALUES.is_public],
    );
    await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', ['article', 'c-old', ARTICLE_ID]);
    return db;
}

function assertSourceFiles() {
    expect(fs.existsSync(DB_MODULE)).toBe(true);
    expect(fs.existsSync(RUN_MODULE)).toBe(true);
}

async function updateField(field: keyof typeof OLD_VALUES) {
    assertSourceFiles();
    const mod = await import('../lib/inject/new-run');
    const db = await makeDb();
    const pkg = packageFor('c-old');
    const plan = await mod.planNewLesson(db as unknown as Queryable, pkg, { now: NOW });
    expect(plan.status).toBe('ready');
    if (plan.status !== 'ready') throw new Error('Expected a ready update plan.');
    await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
    const { rows } = await db.query<Record<string, unknown>>(`SELECT "${field}" FROM "articles" WHERE "id" = $1`, [ARTICLE_ID]);
    const expected = OLD_VALUES[field];
    expect(rows[0][field]).toEqual(expected);
}

describe('inject update preservation and staged publication', () => {
    it('U1 preserves topic on update', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        expect(mod).toBeDefined();
        await updateField('topic');
    });

    it('U2 preserves sub_genre on update', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        expect(mod).toBeDefined();
        await updateField('sub_genre');
    });

    it('U3 preserves words on update', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        expect(mod).toBeDefined();
        await updateField('words');
    });

    it('U4 preserves author_id on update', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        expect(mod).toBeDefined();
        await updateField('author_id');
    });

    it('U5 preserves is_public on update', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        expect(mod).toBeDefined();
        await updateField('is_public');
    });

    it('U6 omits all five unowned columns on insert and keeps their database defaults', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        const db = await makeDb();
        await db.query('INSERT INTO "users" ("id") VALUES ($1)', [DEFAULT_AUTHOR_ID]);
        await db.exec(`
            ALTER TABLE "articles" ALTER COLUMN "topic" SET DEFAULT 'topic-default';
            ALTER TABLE "articles" ALTER COLUMN "sub_genre" SET DEFAULT 'subgenre-default';
            ALTER TABLE "articles" ALTER COLUMN "words" SET DEFAULT '["word-default"]'::jsonb;
            ALTER TABLE "articles" ALTER COLUMN "author_id" SET DEFAULT 'author-default';
            ALTER TABLE "articles" ALTER COLUMN "is_public" SET DEFAULT true;
        `);
        const plan = await mod.planNewLesson(db as unknown as Queryable, packageFor(), { now: NOW, newId: () => '20000000-0000-4000-8000-000000000202' });
        expect(plan.status).toBe('ready');
        if (plan.status !== 'ready') throw new Error('Expected a ready insert plan.');
        await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
        const { rows } = await db.query(
            'SELECT "topic", "sub_genre", "words", "author_id", "is_public" FROM "articles" WHERE "id" = $1',
            [plan.rows.article.id],
        );
        expect(rows[0]).toEqual({
            topic: 'topic-default',
            sub_genre: 'subgenre-default',
            words: ['word-default'],
            author_id: DEFAULT_AUTHOR_ID,
            is_public: true,
        });
    });

    it('U7 stages an updated article as unpublished and draft', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        const db = await makeDb();
        const plan = await mod.planNewLesson(db as unknown as Queryable, packageFor('c-old'), { now: NOW });
        expect(plan.status).toBe('ready');
        if (plan.status !== 'ready') throw new Error('Expected a ready update plan.');
        await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
        const { rows } = await db.query<{ is_published: boolean; is_draft: boolean }>(
            'SELECT "is_published", "is_draft" FROM "articles" WHERE "id" = $1',
            [ARTICLE_ID],
        );
        expect(rows[0]).toEqual({ is_published: false, is_draft: true });
    });

    it('U8 stages an inserted article as unpublished and draft', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        const db = await makeDb();
        const plan = await mod.planNewLesson(db as unknown as Queryable, packageFor(), { now: NOW, newId: () => '20000000-0000-4000-8000-000000000303' });
        expect(plan.status).toBe('ready');
        if (plan.status !== 'ready') throw new Error('Expected a ready insert plan.');
        await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
        const { rows } = await db.query<{ is_published: boolean; is_draft: boolean }>(
            'SELECT "is_published", "is_draft" FROM "articles" WHERE "id" = $1',
            [plan.rows.article.id],
        );
        expect(rows[0]).toEqual({ is_published: false, is_draft: true });
    });

    it('U9 verifies preserved values and still detects a package-owned title change', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        const verifier = await import('../lib/inject/new-db');
        const db = await makeDb();
        const pkg = packageFor('c-old');
        const plan = await mod.planNewLesson(db as unknown as Queryable, pkg, { now: NOW });
        expect(plan.status).toBe('ready');
        if (plan.status !== 'ready') throw new Error('Expected a ready update plan.');
        await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
        await db.query(
            'UPDATE "articles" SET "topic" = $1, "sub_genre" = $2, "words" = $3::jsonb, "author_id" = $4, "is_public" = $5 WHERE "id" = $6',
            [OLD_VALUES.topic, OLD_VALUES.sub_genre, JSON.stringify(OLD_VALUES.words), OLD_VALUES.author_id, OLD_VALUES.is_public, ARTICLE_ID],
        );
        expect(await verifier.verifyNew(db as unknown as Queryable, plan.rows)).toEqual([]);
        await db.query('UPDATE "articles" SET "title" = $1 WHERE "id" = $2', ['Changed title', ARTICLE_ID]);
        expect(await verifier.verifyNew(db as unknown as Queryable, plan.rows)).toEqual(['articles.title differs']);
    });

    it('U10 preserves all five values across a batch of 229 updates', async () => {
        assertSourceFiles();
        const mod = await import('../lib/inject/new-run');
        const db = await makeDb();
        await db.query('DELETE FROM "articles" WHERE "id" = $1', [ARTICLE_ID]);
        const items = Array.from({ length: 229 }, (_, index) => ({
            id: `c-old-${index}`,
            articleId: `20000000-0000-4000-8000-${String(index + 1000).padStart(12, '0')}`,
        }));
        for (const item of items) {
            await db.query(
                'INSERT INTO "articles" ("id", "title", "content", "level", "ra_level", "image", "topic", "sub_genre", "words", "author_id", "is_public") VALUES ($1, $2, $3, 1, 1, $4, $5, $6, $7::jsonb, $8, $9)',
                [item.articleId, 'Old title', 'Old passage.', item.id, OLD_VALUES.topic, OLD_VALUES.sub_genre, JSON.stringify(OLD_VALUES.words), OLD_VALUES.author_id, OLD_VALUES.is_public],
            );
            await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', ['article', item.id, item.articleId]);
        }
        const expected = {
            topic: OLD_VALUES.topic,
            sub_genre: OLD_VALUES.sub_genre,
            words: OLD_VALUES.words,
            author_id: OLD_VALUES.author_id,
            is_public: OLD_VALUES.is_public,
        };
        for (const item of items) {
            const pkg = packageFor(item.id);
            const plan = await mod.planNewLesson(db as unknown as Queryable, pkg, { now: NOW });
            if (plan.status !== 'ready') throw new Error(`Expected a ready update plan for ${item.id}.`);
            await mod.writeNewLesson(db as unknown as Queryable, plan, NOW);
        }
        const { rows } = await db.query<Record<string, unknown>>(
            'SELECT "topic", "sub_genre", "words", "author_id", "is_public" FROM "articles" WHERE "id" IN (SELECT new_id FROM "primary_legacy_id_map" WHERE table_name = $1)',
            ['article'],
        );
        expect(rows).toHaveLength(229);
        for (const row of rows) expect(row).toEqual(expected);
    }, 120_000);
});
