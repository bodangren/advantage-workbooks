import snapshot from './reading-objectives-l1-6.snapshot.json';
import type { KeyObjective } from './tag-export';

/**
 * The D3 objective key of the Reading levels 1 to 6 (track reading_content_tags_20261127).
 * The ids are data: they come from the committed snapshot of the published Mastery Advantage file,
 * so a new adult id needs a new snapshot and no code change.
 */

/** One row of the committed snapshot. */
export interface ReadingKeyRow {
    id: string;
    nodeId: string;
    gse: number;
    band: string;
    skill: string;
    audience: string;
    groupId: string | null;
    titleEn: string;
    titleTh: string | null;
}

/** The snapshot file name in `docs/content-plans/data` and `dashboard/lib/lesson-package`. */
export const READING_KEY_SNAPSHOT_FILE = 'reading-objectives-l1-6.snapshot.json';

/** Every row of the snapshot, in the published order. */
export const READING_KEY_ROWS: readonly ReadingKeyRow[] = snapshot.rows;

/** The leading letters of a published objective id, for example `AR` for `AR22.1`. */
function idPrefix(id: string): string {
    return /^[A-Za-z]+/.exec(id)?.[0] ?? '';
}

/** The id prefixes that the snapshot lists for adult rows. The snapshot decides them. */
const ADULT_PREFIXES: ReadonlySet<string> = new Set(READING_KEY_ROWS.filter((r) => r.audience === 'adult').map((r) => idPrefix(r.id)));

const SNAPSHOT_IDS: ReadonlySet<string> = new Set(READING_KEY_ROWS.map((r) => r.id));

/**
 * Whether an id starts with a prefix that the snapshot uses for adult rows.
 * @param id An objective id.
 * @returns `true` for the `AR` and `AL` namespaces, including malformed ids.
 */
export function isAdultObjectiveId(id: string): boolean {
    for (const prefix of ADULT_PREFIXES) if (id.startsWith(prefix)) return true;
    return false;
}

/**
 * Whether an id may appear in a package.
 * @param id An objective id.
 * @returns `true` for an id that is not adult, and for an adult id that the snapshot lists.
 *   Young `R` and `L` ids keep their old rule: the objective key checks them, not the package schema.
 */
export function isAllowedObjectiveId(id: string): boolean {
    return !isAdultObjectiveId(id) || SNAPSHOT_IDS.has(id);
}

/**
 * The adult rows of the snapshot as objective key entries, for the tag file.
 * @returns One entry per adult row, in the published order.
 */
export function adultKeyObjectives(): KeyObjective[] {
    return READING_KEY_ROWS.filter((r) => r.audience === 'adult').map((r) => ({ id: r.id, node: r.nodeId, gse: r.gse, skill: r.skill, text: r.titleEn }));
}
