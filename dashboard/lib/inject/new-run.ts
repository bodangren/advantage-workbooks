import type { LessonPackage } from '../lesson-package/schema';
import { appArticleId } from './legacy';
import { newRows, newRowsHash, newStatements, planIds, readLegacyMap, verifyNew, type IdPlan, type KnownIds, type NewRows } from './new-db';
import { applyStatements, type Queryable } from './run';

/**
 * The write path of one lesson into the new database (the monorepo schema): the approval check, the
 * plan, and the write. The script and the local rehearsal both call these functions, so there is one writer.
 * The publish step at the end of this file runs after the monorepo backfill has filled the link tables.
 */

/** The options of one run. */
export interface NewRunOptions {
    /** The update time, and the time for the legacy checks. */
    now: Date;
    /** Plan a package whose `approval.lesson` is not approved. Library only: the CLI has no such option. */
    allowDraft?: boolean;
    /** Write even when the content hash has not changed. */
    force?: boolean;
    /** Content that goes into the hash with the rows (the Tutor manifest without its time). A function gets the bucket key of the plan and returns that content. */
    hashExtra?: unknown;
    /** Makes the uuid of an inserted row (tests replace it). */
    newId?: () => string;
}

/** The result of `planNewLesson`. */
export type NewLessonPlan =
    | { status: 'refused'; reason: 'not approved' }
    | { status: 'unchanged'; plan: IdPlan; rows: NewRows; hash: string }
    | { status: 'ready'; plan: IdPlan; rows: NewRows; hash: string; counts: { update: number; insert: number } };

/**
 * The approval check. Only `approval.lesson` counts: it is the human gate of the whole lesson.
 * @param pkg A parsed package.
 * @param opts `allowDraft` lets a draft package pass.
 * @returns The reason for a refusal; undefined when the package may be written.
 */
export function approvalRefusal(pkg: LessonPackage, opts: { allowDraft?: boolean }): 'not approved' | undefined {
    if (opts.allowDraft) return undefined;
    return pkg.approval.lesson.status === 'approved' ? undefined : 'not approved';
}

/**
 * Plans one lesson. A refused package gets no query. Otherwise the function reads the id map (only a
 * read), decides update or insert for each row, builds the rows, and hashes them.
 * @param client A connected client of the new database.
 * @param pkg A parsed package with its media.
 * @param opts See `NewRunOptions`.
 * @returns `refused`, `unchanged` (the hash equals `db.new.contentHash` and `force` is off), or `ready`.
 * @throws When the package has an old id that the id map does not know, or when `newRows` finds the package not ready.
 */
export async function planNewLesson(client: Queryable, pkg: LessonPackage, opts: NewRunOptions): Promise<NewLessonPlan> {
    if (approvalRefusal(pkg, opts)) return { status: 'refused', reason: 'not approved' };
    // A package with legacy ids was moved by the cutover ETL; its rows are updated through the id map.
    const legacyArticleId = appArticleId(pkg);
    const bank = { mcq: pkg.bank.mcq.map((q) => q.id), saq: pkg.bank.saq.map((q) => q.id), laq: pkg.bank.laq.map((q) => q.id) };
    const map = await readLegacyMap(client, pkg.db.legacy, legacyArticleId);
    const plan = planIds({ legacyArticleId, legacy: pkg.db.legacy, current: pkg.db.new, bank }, map, { newId: opts.newId });
    const rows = newRows(pkg, plan, opts.now);
    const extra = typeof opts.hashExtra === 'function' ? (opts.hashExtra as (key: string) => unknown)(plan.key) : opts.hashExtra;
    const hash = newRowsHash(rows, extra);
    if (pkg.db.new?.contentHash === hash && !opts.force) return { status: 'unchanged', plan, rows, hash };
    const all = [plan.article, ...Object.values(plan.mcq), ...Object.values(plan.saq), ...Object.values(plan.laq), plan.flashcard];
    return { status: 'ready', plan, rows, hash, counts: { update: all.filter((x) => x.action === 'update').length, insert: all.filter((x) => x.action === 'insert').length } };
}

/**
 * Writes a planned lesson in one transaction, then compares the database with the rows.
 * @param client A connected client of the new database.
 * @param planned A `ready` result of `planNewLesson`.
 * @param now The update time.
 * @returns The differences (empty when the database matches) and the ids for `recordInjection`.
 * @throws When a statement fails; the transaction is rolled back first.
 */
export async function writeNewLesson(
    client: Queryable,
    planned: Extract<NewLessonPlan, { status: 'ready' }>,
    now: Date,
): Promise<{ diffs: string[]; ids: KnownIds & { contentHash: string; injectedAt: string } }> {
    await applyStatements(client, newStatements(planned.rows, planned.plan, now));
    const diffs = await verifyNew(client, planned.rows);
    return { diffs, ids: { ...planned.rows.ids, contentHash: planned.hash, injectedAt: now.toISOString() } };
}

// ─── The publish step ───────────────────────────────────────────────────────

/**
 * The result of `publishNewLessons`: the requested ids, the ones with every link, the ones that are
 * published, and the ones that stay hidden.
 */
export type PublishResult = {
    requested: number;
    linked: number;
    published: number;
    blocked: number;
    publishedIds: string[];
    blockedIds: string[];
};

/**
 * The link predicate of one article. The four parts are the four gates of `plan.md`: an article
 * objective, an article word node, a question objective, and a question objective for every current
 * question row. The three link tables belong to the monorepo backfill; the injector writes none of
 * them. The predicate is the SQL of `plan.md`, with the check of the link table added: an article
 * with no question objective stays hidden.
 */
const LINK_ARTICLE_OBJECTIVE = `EXISTS (SELECT 1 FROM "primary_article_objectives" pao WHERE pao."article_id" = "articles"."id")`;
const LINK_WORD_NODE = `EXISTS (SELECT 1 FROM "primary_article_word_nodes" pawn WHERE pawn."article_id" = "articles"."id")`;
const LINK_QUESTION_OBJECTIVE = `EXISTS (SELECT 1 FROM "primary_question_objectives" pqo WHERE pqo."article_id" = "articles"."id")`;
const LINK_EVERY_QUESTION_LINKED = `NOT EXISTS (SELECT 1 FROM (SELECT "id" FROM "multiple_choice_questions" WHERE "article_id" = "articles"."id"
        UNION ALL SELECT "id" FROM "short_answer_questions" WHERE "article_id" = "articles"."id"
        UNION ALL SELECT "id" FROM "long_answer_questions" WHERE "article_id" = "articles"."id") q
        WHERE NOT EXISTS (SELECT 1 FROM "primary_question_objectives" pqoq WHERE pqoq."article_id" = "articles"."id" AND pqoq."question_id" = q."id"))`;

/** The link predicate of one article: all four gates must hold. */
const LINK_PREDICATE = [LINK_ARTICLE_OBJECTIVE, LINK_WORD_NODE, LINK_QUESTION_OBJECTIVE, LINK_EVERY_QUESTION_LINKED].join(' AND ');

/** The state of one requested article after the publish update. */
interface PublishState {
    id: string;
    is_published: boolean;
    is_draft: boolean;
    linked: boolean;
}

/**
 * Publishes the requested articles that hold every link, and checks the result. The function runs in
 * one transaction: it commits on success and rolls back on error. The update carries the link
 * predicate, so an article whose link disappears cannot be published. The update writes the two
 * publication columns of `articles` only, and the function writes no link table.
 * @param db A connected client of the new database.
 * @param articleIds The article uuids to publish. A repeated id counts once.
 * @returns The labeled counts and the two id lists. The lists hold the unique ids in the order of the request.
 * @throws When the check finds a published row without its links or with a wrong state; the transaction is rolled back first.
 */
export async function publishNewLessons(db: Queryable, articleIds: readonly string[]): Promise<PublishResult> {
    const requested = [...new Set(articleIds)];
    if (requested.length === 0) {
        return { requested: 0, linked: 0, published: 0, blocked: 0, publishedIds: [], blockedIds: [] };
    }
    await db.query('BEGIN');
    try {
        const updated = await db.query(
            `UPDATE "articles" SET "is_published" = true, "is_draft" = false WHERE "id" = ANY($1::uuid[]) AND ${LINK_PREDICATE} RETURNING "id"`,
            [requested],
        );
        const { rows } = await db.query(
            `SELECT "id", "is_published", "is_draft", (${LINK_PREDICATE}) AS "linked" FROM "articles" WHERE "id" = ANY($1::uuid[])`,
            [requested],
        );
        const state = new Map(rows.map((row: PublishState) => [row.id, row]));
        const linkedIds = requested.filter((id) => state.get(id)?.linked === true);
        const publishedIds = requested.filter((id) => {
            const row = state.get(id);
            return row?.linked === true && row.is_published === true && row.is_draft === false;
        });
        // The check: every row of the update is published and holds its links, and every linked row is published.
        for (const row of updated.rows as PublishState[]) {
            const after = state.get(row.id);
            if (!after || after.linked !== true || after.is_published !== true || after.is_draft !== false) {
                throw new Error(`Article ${row.id}: the publish update did not leave the article published with its links`);
            }
        }
        for (const id of linkedIds) {
            if (!publishedIds.includes(id)) throw new Error(`Article ${id}: the publish update left a linked article unpublished`);
        }
        await db.query('COMMIT');
        return {
            requested: requested.length,
            linked: linkedIds.length,
            published: publishedIds.length,
            blocked: requested.length - publishedIds.length,
            publishedIds,
            blockedIds: requested.filter((id) => !publishedIds.includes(id)),
        };
    } catch (e) {
        await db.query('ROLLBACK');
        throw e;
    }
}

/**
 * The report line of one publish run.
 * @param r The result of `publishNewLessons`.
 * @returns The labeled counts of the run.
 */
export function formatPublishLine(r: PublishResult): string {
    return `PUBLISH requested=${r.requested} linked=${r.linked} published=${r.published} blocked=${r.blocked}`;
}
