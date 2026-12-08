import fs from 'fs';
import { fileURLToPath } from 'url';
import { PGlite } from '@electric-sql/pglite';
import type { LessonPackage } from '../lesson-package/schema';
import { verifyPackageNew, type KnownIds } from './new-db';
import { formatPublishLine, planNewLesson, publishNewLessons, writeNewLesson } from './new-run';

/**
 * The local rehearsal of the new-database write (track primary_injector_20261001). It loads the copy of the
 * monorepo tables into a PGlite database in this process, seeds the old articles, and writes the packages
 * in two passes with `planNewLesson` and `writeNewLesson`, the same functions as the real run. It then seeds
 * the objective-link rows of a stand-in backfill and calls `publishNewLessons`, the same publish step as the
 * real run. It opens no network connection. Its own statements are the seed rows; every other check reads.
 */

/** One package of the rehearsal. The id is `<book>/<lesson>`. */
export interface RehearseItem {
    id: string;
    pkg: LessonPackage;
}

/** One old article that the rehearsal seeds. The five unowned fields are optional; the rehearsal fills a default. */
export interface OldSeed {
    id: string;
    level: number;
    title: string;
    sub_genre?: string;
    words?: string[];
    topic?: string;
    author_id?: string;
    is_public?: boolean;
}

/** The input of one rehearsal. */
export interface RehearseInput {
    items: RehearseItem[];
    olds: OldSeed[];
    /** Package id to old article id. It fills `meta.replaces` in memory when the package has none. */
    map?: Record<string, string>;
    now: Date;
    /** Runs between the two passes (a test changes the database here). */
    afterPass1?: (db: PGlite) => void | Promise<void>;
    /** Runs after the link rows are seeded and before the publish step (a test removes one link here). */
    afterLinkSeed?: (db: PGlite, articleIds: string[]) => void | Promise<void>;
}

/** The result of one rehearsal. The database stays open: the caller closes it. */
export interface RehearseResult {
    lines: string[];
    db: PGlite;
    /** The sum of the counts that must be 0 for a clean rehearsal. */
    problems: number;
}

/** The line that opens every report. */
export const REHEARSAL_MARKER = 'REHEARSAL (PGlite in this process; not a production write; draft packages allowed)';

/** The child rows of one seeded old article. */
const SEED_CHILDREN = { mcq: 3, saq: 2, laq: 1, flashcard: 1 };
const SEED_TIME = new Date('2026-01-01T00:00:00Z');
const CHILD_TABLES = ['multiple_choice_questions', 'short_answer_questions', 'long_answer_questions', 'sentencs_and_words_for_flashcard'] as const;
/** The values of the five unowned columns when an old article gives none. They are never NULL. */
const DEFAULT_UNOWNED = { sub_genre: 'rehearsal sub-genre', words: ['rehearsal word'], topic: 'rehearsal topic', author_id: 'rehearsal-author', is_public: true };
/** The release label of the seeded link rows. */
const LINK_RELEASE = 'rehearsal';

/** The five unowned article columns of one seeded old article. */
interface Unowned {
    sub_genre: string;
    words: string[];
    topic: string;
    author_id: string;
    is_public: boolean;
}

interface Seeded {
    articleId: string;
    childIds: string[];
    snapshot: string;
    createdAt: number;
    unowned: Unowned;
}

/** The preservation counts after pass one: each count is the replaced articles that keep the seeded value. */
interface Preserved {
    replaced: number;
    sub_genre: number;
    words: number;
    topic: number;
    author_id: number;
    is_public: number;
    staged_unpublished: number;
}

interface PassCounts {
    written: number;
    unchanged: number;
    refused: number;
    failed: number;
    articleUpdate: number;
    articleInsert: number;
    verifyDiffs: number;
}

const seedUuid = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** Reads one article row and its child rows as one JSON text. */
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

async function countRows(db: PGlite, table: string, articleId: string): Promise<number> {
    const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}" WHERE "article_id" = $1`, [articleId]);
    return rows[0].c;
}

async function readMapRows(db: PGlite): Promise<Map<string, string>> {
    const { rows } = await db.query<{ table_name: string; legacy_id: string; new_id: string }>('SELECT "table_name", "legacy_id", "new_id" FROM "primary_legacy_id_map"');
    return new Map(rows.map((r) => [`${r.table_name}:${r.legacy_id}`, r.new_id]));
}

/** Seeds the old articles: each has 3 MCQ, 2 SAQ, 1 LAQ, 1 flashcard row, and a map row for the article and each child. */
async function seedOlds(db: PGlite, olds: OldSeed[]): Promise<Map<string, Seeded>> {
    const seeded = new Map<string, Seeded>();
    let next = 0;
    const take = () => seedUuid(++next);
    for (const old of olds) {
        const articleId = take();
        const unowned: Unowned = {
            sub_genre: old.sub_genre ?? DEFAULT_UNOWNED.sub_genre,
            words: old.words ?? DEFAULT_UNOWNED.words,
            topic: old.topic ?? DEFAULT_UNOWNED.topic,
            author_id: old.author_id ?? DEFAULT_UNOWNED.author_id,
            is_public: old.is_public ?? DEFAULT_UNOWNED.is_public,
        };
        await db.query('INSERT INTO "users" ("id") VALUES ($1) ON CONFLICT ("id") DO NOTHING', [unowned.author_id]);
        await db.query(
            'INSERT INTO "articles" ("id", "title", "content", "level", "ra_level", "image", "sub_genre", "words", "topic", "author_id", "is_public", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $11)',
            [articleId, old.title, 'Seeded old passage.', old.level, old.id, unowned.sub_genre, JSON.stringify(unowned.words), unowned.topic, unowned.author_id, unowned.is_public, SEED_TIME],
        );
        const mapRows: [string, string, string][] = [['article', old.id, articleId]];
        const childIds: string[] = [];
        for (let i = 0; i < SEED_CHILDREN.mcq; i++) {
            const id = take();
            childIds.push(id);
            await db.query('INSERT INTO "multiple_choice_questions" ("id", "article_id", "question", "options", "correct_answer", "order", "updated_at", "created_at") VALUES ($1, $2, $3, $4::jsonb, 0, $5, $6, $6)', [
                id,
                articleId,
                `Seeded MCQ ${i + 1}`,
                JSON.stringify(['a', 'b', 'c', 'd']),
                i,
                SEED_TIME,
            ]);
            mapRows.push(['multiple_choice_questions', `${old.id}-mq${i + 1}`, id]);
        }
        for (let i = 0; i < SEED_CHILDREN.saq; i++) {
            const id = take();
            childIds.push(id);
            await db.query('INSERT INTO "short_answer_questions" ("id", "article_id", "question", "sample_answer", "order", "updated_at", "created_at") VALUES ($1, $2, $3, $4, $5, $6, $6)', [
                id,
                articleId,
                `Seeded SAQ ${i + 1}`,
                'Seeded answer.',
                i,
                SEED_TIME,
            ]);
            mapRows.push(['short_answer_questions', `${old.id}-sq${i + 1}`, id]);
        }
        const laqId = take();
        childIds.push(laqId);
        await db.query('INSERT INTO "long_answer_questions" ("id", "article_id", "question", "created_at", "updated_at") VALUES ($1, $2, $3, $4, $4)', [laqId, articleId, 'Seeded LAQ 1', SEED_TIME]);
        mapRows.push(['long_answer_questions', `${old.id}-lq1`, laqId]);
        const cardId = take();
        childIds.push(cardId);
        await db.query('INSERT INTO "sentencs_and_words_for_flashcard" ("id", "article_id", "sentence", "words", "created_at", "updated_at") VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $5)', [cardId, articleId, '[]', '[]', SEED_TIME]);
        mapRows.push(['sentencs_and_words_for_flashcard', `${old.id}-fl1`, cardId]);
        for (const [table, legacy, fresh] of mapRows) {
            await db.query('INSERT INTO "primary_legacy_id_map" ("table_name", "legacy_id", "new_id") VALUES ($1, $2, $3)', [table, legacy, fresh]);
        }
        const created = await db.query<{ created_at: Date }>('SELECT "created_at" FROM "articles" WHERE "id" = $1', [articleId]);
        seeded.set(old.id, { articleId, childIds, snapshot: await snapshotArticle(db, articleId), createdAt: new Date(created.rows[0].created_at).getTime(), unowned });
    }
    return seeded;
}

/** The seeded old articles that a written package replaced, keyed by the old id. */
function replacedSeeds(items: RehearseItem[], seeds: Map<string, Seeded>): Map<string, Seeded> {
    const replaced = new Map<string, Seeded>();
    for (const item of items) {
        const oldId = item.pkg.meta.replaces;
        const seed = oldId ? seeds.get(oldId) : undefined;
        if (oldId && seed && item.pkg.db.new) replaced.set(oldId, seed);
    }
    return replaced;
}

/**
 * Counts the replaced articles that keep each seeded unowned value, and that stay staged. It reads the
 * database, so a value that pass one or a test changed is not counted.
 * @param db The rehearsal database after pass one.
 * @param replaced The replaced seeds of `replacedSeeds`.
 * @returns The counts, labeled by column.
 */
async function countPreserved(db: PGlite, replaced: Map<string, Seeded>): Promise<Preserved> {
    const counts: Preserved = { replaced: replaced.size, sub_genre: 0, words: 0, topic: 0, author_id: 0, is_public: 0, staged_unpublished: 0 };
    const { rows } = await db.query<{
        id: string;
        sub_genre: string | null;
        words: unknown;
        topic: string | null;
        author_id: string | null;
        is_public: boolean;
        is_published: boolean;
        is_draft: boolean;
    }>('SELECT "id", "sub_genre", "words", "topic", "author_id", "is_public", "is_published", "is_draft" FROM "articles" WHERE "id" = ANY($1::uuid[])', [
        [...replaced.values()].map((seed) => seed.articleId),
    ]);
    const byId = new Map(rows.map((row) => [row.id, row]));
    for (const seed of replaced.values()) {
        const row = byId.get(seed.articleId);
        if (!row) continue;
        const want = seed.unowned;
        if (row.sub_genre === want.sub_genre) counts.sub_genre++;
        if (JSON.stringify(row.words) === JSON.stringify(want.words)) counts.words++;
        if (row.topic === want.topic) counts.topic++;
        if (row.author_id === want.author_id) counts.author_id++;
        if (row.is_public === want.is_public) counts.is_public++;
        if (row.is_published === false && row.is_draft === true) counts.staged_unpublished++;
    }
    return counts;
}

/**
 * Seeds the link rows of one written article: one article objective, one word node, and one question
 * objective for every current question row. The rows stand in for the monorepo backfill; the injector
 * writes none of them in production.
 * @param db The rehearsal database.
 * @param items The packages; each written package gets its rows.
 * @returns The ids of the written articles, in the order of `items`.
 */
async function seedLinks(db: PGlite, items: RehearseItem[]): Promise<string[]> {
    const articleIds: string[] = [];
    for (const item of items) {
        const planned = item.pkg.db.new as KnownIds | undefined;
        if (!planned) continue;
        const articleId = planned.articleId;
        articleIds.push(articleId);
        await db.query('INSERT INTO "primary_article_objectives" ("article_id", "short_id", "node_id", "role", "graph_release") VALUES ($1, $2, $3, $4, $5)', [
            articleId,
            'objective-1',
            'rehearsal-node-1',
            'primary',
            LINK_RELEASE,
        ]);
        await db.query('INSERT INTO "primary_article_word_nodes" ("article_id", "word", "pos", "node_id", "role", "graph_release") VALUES ($1, $2, $3, $4, $5, $6)', [
            articleId,
            'rehearsal',
            'noun',
            'rehearsal-word-1',
            'primary',
            LINK_RELEASE,
        ]);
        for (const [questionType, questions] of [
            ['mcq', planned.mcq],
            ['saq', planned.saq],
            ['laq', planned.laq],
        ] as const) {
            for (const [shortId, questionId] of Object.entries(questions)) {
                await db.query(
                    'INSERT INTO "primary_question_objectives" ("article_id", "question_id", "question_type", "short_id", "node_id", "graph_release") VALUES ($1, $2, $3, $4, $5, $6)',
                    [articleId, questionId, questionType, shortId, `rehearsal-${questionType}-${shortId}`, LINK_RELEASE],
                );
            }
        }
    }
    return articleIds;
}

/**
 * Runs one pass: plans each package, writes the ones that changed, and verifies each written or unchanged one.
 * The package gets `db.new` after a write, so the next pass finds it unchanged.
 */
async function runPass(db: PGlite, items: RehearseItem[], now: Date, failures?: string[]): Promise<PassCounts> {
    const counts: PassCounts = { written: 0, unchanged: 0, refused: 0, failed: 0, articleUpdate: 0, articleInsert: 0, verifyDiffs: 0 };
    for (const item of items) {
        try {
            const planned = await planNewLesson(db, item.pkg, { now, allowDraft: true });
            if (planned.status === 'refused') counts.refused++;
            else if (planned.status === 'unchanged') counts.unchanged++;
            else {
                const { ids } = await writeNewLesson(db, planned, now);
                item.pkg.db = { ...item.pkg.db, new: ids };
                counts.written++;
                if (planned.plan.article.action === 'update') counts.articleUpdate++;
                else counts.articleInsert++;
            }
        } catch (e) {
            counts.failed++;
            failures?.push(`failed: ${item.id}: ${(e as Error).message}`);
            continue;
        }
        if (!item.pkg.db.new) continue;
        const verified = await verifyPackageNew(db, item.pkg, now);
        counts.verifyDiffs += verified?.diffs.length ?? 0;
    }
    return counts;
}

const passLine = (label: string, packages: number, c: PassCounts) =>
    `${label} packages=${packages} written=${c.written} unchanged=${c.unchanged} refused=${c.refused} failed=${c.failed} article_update=${c.articleUpdate} article_insert=${c.articleInsert} verify_diffs=${c.verifyDiffs}`;

/**
 * Rehearses the new-database write on a local PGlite database. No package file changes.
 * @param input The packages, the old articles to seed, an optional package-to-old-article map, and the time.
 * @returns The report lines, the open database, and the count of problems (0 for a clean rehearsal).
 * @throws When the input has no package.
 */
export async function rehearseNew(input: RehearseInput): Promise<RehearseResult> {
    const { items, olds, now } = input;
    if (items.length === 0) throw new Error('The rehearsal has no package to write');

    // The map fills meta.replaces in memory; a package with another value keeps it and counts as a mismatch.
    const conflicts = new Set<string>();
    for (const item of items) {
        const wanted = input.map?.[item.id];
        if (!wanted) continue;
        if (!item.pkg.meta.replaces) item.pkg.meta.replaces = wanted;
        else if (item.pkg.meta.replaces !== wanted) conflicts.add(item.id);
    }

    const db = new PGlite();
    try {
        await db.exec(fs.readFileSync(fileURLToPath(new URL('./rehearsal-schema.sql', import.meta.url)), 'utf8'));
        const seeds = await seedOlds(db, olds);
        const mapBefore = await readMapRows(db);

        const failures: string[] = [];
        const pass1 = await runPass(db, items, now, failures);
        await input.afterPass1?.(db);
        const preserved = await countPreserved(db, replacedSeeds(items, seeds));
        const pass2 = await runPass(db, items, now);
        const articleIds = await seedLinks(db, items);
        await input.afterLinkSeed?.(db, articleIds);
        const publish = await publishNewLessons(db, articleIds);

        const written = items.filter((item) => item.pkg.db.new);
        const replacedOlds = new Set(written.map((item) => item.pkg.meta.replaces).filter((id): id is string => !!id && seeds.has(id)));
        let untouchedChanged = 0;
        for (const [oldId, seed] of seeds) {
            if (!replacedOlds.has(oldId) && (await snapshotArticle(db, seed.articleId)) !== seed.snapshot) untouchedChanged++;
        }
        let createdChanged = 0;
        let oldChildrenLeft = 0;
        for (const oldId of replacedOlds) {
            const seed = seeds.get(oldId) as Seeded;
            const created = await db.query<{ created_at: Date }>('SELECT "created_at" FROM "articles" WHERE "id" = $1', [seed.articleId]);
            if (!created.rows[0] || new Date(created.rows[0].created_at).getTime() !== seed.createdAt) createdChanged++;
            for (const table of CHILD_TABLES) {
                const left = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}" WHERE "id" = ANY($1::uuid[])`, [seed.childIds]);
                oldChildrenLeft += left.rows[0].c;
            }
        }
        let childrenWrong = 0;
        for (const item of written) {
            const id = (item.pkg.db.new as { articleId: string }).articleId;
            const exists = await db.query<{ c: number }>('SELECT count(*)::int AS c FROM "articles" WHERE "id" = $1', [id]);
            const right =
                exists.rows[0].c === 1 &&
                (await countRows(db, 'multiple_choice_questions', id)) === item.pkg.bank.mcq.length &&
                (await countRows(db, 'short_answer_questions', id)) === item.pkg.bank.saq.length &&
                (await countRows(db, 'long_answer_questions', id)) === item.pkg.bank.laq.length &&
                (await countRows(db, 'sentencs_and_words_for_flashcard', id)) === 1;
            if (!right) childrenWrong++;
        }

        const mapAfter = await readMapRows(db);
        let mapChanged = 0;
        for (const [key, fresh] of mapBefore) if (mapAfter.get(key) !== fresh) mapChanged++;
        for (const key of mapAfter.keys()) if (!mapBefore.has(key)) mapChanged++;

        const mapped = items.filter((item) => item.pkg.meta.replaces);
        const matched = mapped.filter((item) => {
            const seed = seeds.get(item.pkg.meta.replaces as string);
            return !conflicts.has(item.id) && !!seed && item.pkg.db.new?.articleId === seed.articleId;
        });
        const articles = (await db.query<{ c: number }>('SELECT count(*)::int AS c FROM "articles"')).rows[0].c;

        const dbCounts = {
            untouchedChanged,
            childrenWrong,
            oldChildrenLeft,
            mapChanged,
            createdChanged,
            mismatch: mapped.length - matched.length,
        };
        const lines = [
            REHEARSAL_MARKER,
            ...failures,
            passLine('PASS 1', items.length, pass1),
            passLine('PASS 2', items.length, pass2),
            `DB articles=${articles} seeded_old=${seeds.size} replaced=${replacedOlds.size} untouched_old=${seeds.size - replacedOlds.size} untouched_old_changed=${dbCounts.untouchedChanged} children_wrong=${dbCounts.childrenWrong} old_children_left=${dbCounts.oldChildrenLeft} map_rows_before=${mapBefore.size} map_rows_after=${mapAfter.size} map_rows_changed=${dbCounts.mapChanged} created_at_changed=${dbCounts.createdChanged}`,
            `MAP mapped=${mapped.length} matched=${matched.length} mismatch=${dbCounts.mismatch}`,
            `PRESERVED replaced=${preserved.replaced} sub_genre=${preserved.sub_genre} words=${preserved.words} topic=${preserved.topic} author_id=${preserved.author_id} is_public=${preserved.is_public} staged_unpublished=${preserved.staged_unpublished}`,
            formatPublishLine(publish),
        ];
        // Each preservation count that differs from the replaced total adds the difference. The absolute value keeps a wrong count from cancelling a problem.
        const preservedShortfall = [preserved.sub_genre, preserved.words, preserved.topic, preserved.author_id, preserved.is_public, preserved.staged_unpublished].reduce(
            (sum, kept) => sum + Math.abs(preserved.replaced - kept),
            0,
        );
        const problems =
            pass1.failed + pass2.failed + pass1.verifyDiffs + pass2.verifyDiffs + dbCounts.untouchedChanged + dbCounts.childrenWrong + dbCounts.oldChildrenLeft + dbCounts.mapChanged + dbCounts.createdChanged + dbCounts.mismatch + preservedShortfall + publish.blocked;
        return { lines, db, problems };
    } catch (e) {
        await db.close().catch(() => undefined);
        throw e;
    }
}
