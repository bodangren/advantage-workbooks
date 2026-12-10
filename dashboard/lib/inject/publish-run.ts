import type { LessonPackage } from '../lesson-package/schema';
import { formatPublishLine, publishNewLessons, type PublishResult } from './new-run';
import type { Queryable } from './run';

/**
 * The publish step of the new database (track primary_injector_20261001). The write path stages an
 * article with `is_published = false` and `is_draft = true`. The monorepo backfill fills the three
 * link tables. This module publishes the requested articles and checks the result with a fresh read.
 */

/** One package of a publish run: the package id and the parsed package. */
export interface PublishItem {
    /** The package id of the run, such as `quest-5/l01`. It is the only label a refusal names. */
    id: string;
    /** The parsed package. A `db.new.articleId` selects the article of the new database. */
    pkg: LessonPackage;
}

/** The result of a publish run: the report lines and the process exit code. */
export interface PublishRunResult {
    /** The report lines: the publish counts, the verify counts, and one line for each blocked article. */
    lines: string[];
    /** 0 only when every requested article is published and the fresh read agrees with the publish result. */
    exitCode: number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The refusal of a package that cannot join a publish run. The message names the package id only. */
export class PublishInputError extends Error {
    /** @param message The refusal text. It holds the package id and never lesson text. */
    constructor(message: string) {
        super(message);
        this.name = 'PublishInputError';
    }
}

/** The label of an item. A package passed without an id gets a neutral label. */
function itemLabel(item: PublishItem): string {
    return typeof item.id === 'string' && item.id.length > 0 ? item.id : '(package)';
}

/** The package of an item. A caller may pass the package itself; it reads the same `db.new.articleId`. */
function itemPackage(item: PublishItem): LessonPackage {
    return item.pkg ?? (item as unknown as LessonPackage);
}

/**
 * Collects the new-database article ids of the run.
 * @param packages The items of the run, in request order. A repeated article id counts once.
 * @returns The unique `db.new.articleId` of every package, in request order.
 * @throws {PublishInputError} When a package has no `db.new.articleId`, or when the id is not a uuid.
 */
export function collectPublishIds(packages: readonly PublishItem[]): string[] {
    const ids: string[] = [];
    const seen = new Set<string>();
    for (const item of packages) {
        const label = itemLabel(item);
        const articleId = itemPackage(item)?.db?.new?.articleId;
        if (!articleId) throw new PublishInputError(`package ${label}: no db.new.articleId`);
        if (!UUID_RE.test(articleId)) throw new PublishInputError(`package ${label}: db.new.articleId is not a uuid`);
        if (seen.has(articleId)) continue;
        seen.add(articleId);
        ids.push(articleId);
    }
    return ids;
}

/** Reads the published and not-draft articles of the request. It is the independent check of the run. */
async function readPublished(db: Queryable, ids: readonly string[]): Promise<string[]> {
    if (ids.length === 0) return [];
    const { rows } = await db.query(
        'SELECT "id" FROM "articles" WHERE "id" = ANY($1::uuid[]) AND "is_published" = true AND "is_draft" = false',
        [ids],
    );
    return rows.map((row: { id: string }) => row.id);
}

/**
 * Publishes the requested articles, then reads the same articles again for an independent count.
 * The publish itself is one transaction inside `publishNewLessons`.
 * @param db A connected client of the new database (a `pg` client). The `--target new` URL is the caller's.
 * @param packages The items of the run, in request order.
 * @returns The report lines and the exit code. If `lines.length > 2`, the extra lines are blocked articles.
 * @throws {PublishInputError} When a package cannot join the run, before any query.
 * @throws When the publish transaction fails; the transaction is rolled back first.
 */
export async function runPublish(db: Queryable, packages: readonly PublishItem[]): Promise<PublishRunResult> {
    const ids = collectPublishIds(packages);
    const result: PublishResult = await publishNewLessons(db, ids);
    const published = await readPublished(db, ids);
    const verify = { published: published.length, blocked: ids.length - published.length };
    const lines = [formatPublishLine(result), `PUBLISH_VERIFY requested=${ids.length} published=${verify.published} blocked=${verify.blocked}`];
    for (const id of result.blockedIds) lines.push(`PUBLISH_BLOCKED id=${id}`);
    const agree = verify.published === result.published && verify.blocked === result.blocked;
    const allPublished = result.published === result.requested && result.blocked === 0;
    return { lines, exitCode: agree && allPublished ? 0 : 1 };
}
