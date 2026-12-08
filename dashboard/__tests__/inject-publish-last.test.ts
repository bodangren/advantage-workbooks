// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import type { Queryable } from '../lib/inject/run';

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_SQL = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');
const LINK_SCHEMA_SQL = `
CREATE TABLE primary_article_objectives (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id uuid NOT NULL,
    short_id text NOT NULL,
    node_id text NOT NULL,
    role text NOT NULL,
    graph_release text NOT NULL
);
CREATE TABLE primary_article_word_nodes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id uuid NOT NULL,
    word text NOT NULL,
    pos text NOT NULL,
    node_id text NOT NULL,
    role text NOT NULL,
    graph_release text NOT NULL
);
CREATE TABLE primary_question_objectives (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id uuid NOT NULL,
    question_id uuid NOT NULL,
    question_type text NOT NULL,
    short_id text NOT NULL,
    node_id text NOT NULL,
    graph_release text NOT NULL
);
`;

const ARTICLE_A = '30000000-0000-4000-8000-000000000001';
const ARTICLE_B = '30000000-0000-4000-8000-000000000002';
const ARTICLE_UNKNOWN = '30000000-0000-4000-8000-000000000003';
const MCQ_A = '40000000-0000-4000-8000-000000000001';
const SAQ_A = '40000000-0000-4000-8000-000000000002';
const LAQ_A = '40000000-0000-4000-8000-000000000003';
const QUESTION_IDS = [MCQ_A, SAQ_A, LAQ_A];
const QUESTION_IDS_B = [
    '40000000-0000-4000-8000-000000000011',
    '40000000-0000-4000-8000-000000000012',
    '40000000-0000-4000-8000-000000000013',
];

interface PublishResult {
    requested: number;
    linked: number;
    published: number;
    blocked: number;
    publishedIds: string[];
    blockedIds: string[];
}

interface PublishModule {
    publishNewLessons(db: Queryable, articleIds: readonly string[]): Promise<PublishResult>;
    formatPublishLine(result: PublishResult): string;
}

const dbs: PGlite[] = [];
afterEach(async () => {
    while (dbs.length) await dbs.pop()!.close().catch(() => undefined);
});

async function makeDb(): Promise<PGlite> {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA_SQL);
    await db.exec(LINK_SCHEMA_SQL);
    return db;
}

function questionIdsFor(articleId: string): string[] {
    return articleId === ARTICLE_A ? QUESTION_IDS : QUESTION_IDS_B;
}

async function seedArticle(db: PGlite, articleId: string, questionIds?: string[]): Promise<void> {
    const ids = questionIds ?? questionIdsFor(articleId);
    await db.query(
        'INSERT INTO articles (id, title, content, is_published, is_draft) VALUES ($1, $2, $3, false, true)',
        [articleId, `Article ${articleId}`, 'Synthetic passage.'],
    );
    for (const [i, questionId] of ids.entries()) {
        if (i === 0) {
            await db.query(
                'INSERT INTO multiple_choice_questions (id, article_id, question, options, correct_answer, "order") VALUES ($1, $2, $3, $4::jsonb, 0, 0)',
                [questionId, articleId, 'Synthetic MCQ?', JSON.stringify(['yes', 'no'])],
            );
        } else if (i === 1) {
            await db.query(
                'INSERT INTO short_answer_questions (id, article_id, question) VALUES ($1, $2, $3)',
                [questionId, articleId, 'Synthetic SAQ?'],
            );
        } else {
            await db.query(
                'INSERT INTO long_answer_questions (id, article_id, question) VALUES ($1, $2, $3)',
                [questionId, articleId, 'Synthetic LAQ?'],
            );
        }
    }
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

async function addQuestionLinks(db: PGlite, articleId: string, questionIds?: string[]): Promise<void> {
    const ids = questionIds ?? questionIdsFor(articleId);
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
    const { rows } = await db.query<{ is_published: boolean; is_draft: boolean }>(
        'SELECT is_published, is_draft FROM articles WHERE id = $1',
        [articleId],
    );
    return rows[0];
}

describe('inject-publish-last (rows P1 to P9)', () => {
    it('P1: blocks publication when article objectives are absent', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addWordNode(db, ARTICLE_A);
        await addQuestionLinks(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result).toMatchObject({
            requested: 1, linked: 0, published: 0, blocked: 1,
            publishedIds: [], blockedIds: [ARTICLE_A],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
    });

    it('P2: blocks publication when article word nodes are absent', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addArticleObjective(db, ARTICLE_A);
        await addQuestionLinks(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result).toMatchObject({
            requested: 1, linked: 0, published: 0, blocked: 1,
            publishedIds: [], blockedIds: [ARTICLE_A],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
    });

    it('P3: blocks publication when question objective links are absent', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addArticleObjective(db, ARTICLE_A);
        await addWordNode(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result).toMatchObject({
            requested: 1, linked: 0, published: 0, blocked: 1,
            publishedIds: [], blockedIds: [ARTICLE_A],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
    });

    it('P4: blocks when one current question has no objective link', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addArticleObjective(db, ARTICLE_A);
        await addWordNode(db, ARTICLE_A);
        await addQuestionLinks(db, ARTICLE_A, QUESTION_IDS.slice(0, 2));

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result).toMatchObject({
            requested: 1, linked: 0, published: 0, blocked: 1,
            publishedIds: [], blockedIds: [ARTICLE_A],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
    });

    it('P5: publishes an article with every link and formats labeled counts', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result).toMatchObject({
            requested: 1, linked: 1, published: 1, blocked: 0,
            publishedIds: [ARTICLE_A], blockedIds: [],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: true, is_draft: false });
        expect(mod.formatPublishLine(result)).toBe('PUBLISH requested=1 linked=1 published=1 blocked=0');
    });

    it('P6: publishes only requested article ids', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await addAllLinks(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_B);

        const result = await mod.publishNewLessons(db, [ARTICLE_A]);

        expect(result.publishedIds).toEqual([ARTICLE_A]);
        expect(result).toMatchObject({ requested: 1, linked: 1, published: 1, blocked: 0 });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: true, is_draft: false });
        expect(await articleState(db, ARTICLE_B)).toEqual({ is_published: false, is_draft: true });
    });

    it('P7: repeat publication returns the same result and changes no row', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);

        const first = await mod.publishNewLessons(db, [ARTICLE_A]);
        const before = await db.query('SELECT * FROM articles WHERE id = $1', [ARTICLE_A]);
        const second = await mod.publishNewLessons(db, [ARTICLE_A]);
        const after = await db.query('SELECT * FROM articles WHERE id = $1', [ARTICLE_A]);

        expect(second).toEqual(first);
        expect(after.rows).toEqual(before.rows);
    });

    it('P8: reports unique requested, linked, published, and blocked counts', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);
        await addAllLinks(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, [ARTICLE_A, ARTICLE_B, ARTICLE_B, ARTICLE_UNKNOWN]);

        expect(result).toMatchObject({
            requested: 3, linked: 1, published: 1, blocked: 2,
            publishedIds: [ARTICLE_A], blockedIds: [ARTICLE_B, ARTICLE_UNKNOWN],
        });
        expect(mod.formatPublishLine(result)).toBe('PUBLISH requested=3 linked=1 published=1 blocked=2');
    });

    it('P9: staged articles stay hidden before links exist', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await seedArticle(db, ARTICLE_B);

        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
        expect(await articleState(db, ARTICLE_B)).toEqual({ is_published: false, is_draft: true });
        const result = await mod.publishNewLessons(db, [ARTICLE_A, ARTICLE_B]);

        expect(result).toMatchObject({ requested: 2, linked: 0, published: 0, blocked: 2 });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
        expect(await articleState(db, ARTICLE_B)).toEqual({ is_published: false, is_draft: true });
    });

    it('P10: an empty request reports zero counts and publishes no article', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        await seedArticle(db, ARTICLE_A);
        await addAllLinks(db, ARTICLE_A);

        const result = await mod.publishNewLessons(db, []);

        expect(result).toMatchObject({
            requested: 0, linked: 0, published: 0, blocked: 0,
            publishedIds: [], blockedIds: [],
        });
        expect(await articleState(db, ARTICLE_A)).toEqual({ is_published: false, is_draft: true });
    });
});

describe('inject-publish-last (row P11)', () => {
    it('P11: rolls back a linked batch when verification fails on the last article, then retries cleanly', async () => {
        const mod = (await import('../lib/inject/new-run')) as unknown as PublishModule;
        expect(mod.publishNewLessons).toBeTypeOf('function');
        const db = await makeDb();
        const batchIds = [ARTICLE_A, ARTICLE_B];
        for (const articleId of batchIds) {
            await seedArticle(db, articleId);
            await addAllLinks(db, articleId);
        }

        let failedVerification = false;
        const failingDb: Queryable = {
            async query(text, values) {
                const result = await db.query(text, values);
                if (
                    !failedVerification &&
                    text.startsWith('SELECT "id", "is_published", "is_draft"') &&
                    result.rows.some((row: { id: string }) => row.id === ARTICLE_B)
                ) {
                    failedVerification = true;
                    throw new Error(`Synthetic verification failure for last article ${ARTICLE_B}`);
                }
                return result;
            },
        };

        await expect(mod.publishNewLessons(failingDb, batchIds)).rejects.toThrow(
            `Synthetic verification failure for last article ${ARTICLE_B}`,
        );
        for (const articleId of batchIds) {
            expect(await articleState(db, articleId)).toEqual({ is_published: false, is_draft: true });
        }

        const retry = await mod.publishNewLessons(db, batchIds);
        expect(retry).toMatchObject({
            requested: 2, linked: 2, published: 2, blocked: 0,
            publishedIds: batchIds, blockedIds: [],
        });
        for (const articleId of batchIds) {
            expect(await articleState(db, articleId)).toEqual({ is_published: true, is_draft: false });
        }
    });
});
