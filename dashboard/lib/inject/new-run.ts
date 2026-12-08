import type { LessonPackage } from '../lesson-package/schema';
import { appArticleId } from './legacy';
import { newRows, newRowsHash, newStatements, planIds, readLegacyMap, verifyNew, type IdPlan, type KnownIds, type NewRows } from './new-db';
import { applyStatements, type Queryable } from './run';

/**
 * The write path of one lesson into the new database (the monorepo schema): the approval check, the
 * plan, and the write. The script and the local rehearsal both call these functions, so there is one writer.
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
