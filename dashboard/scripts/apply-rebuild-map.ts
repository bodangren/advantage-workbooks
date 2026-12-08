import fs from 'fs';
import path from 'path';
import { REPO_ROOT } from '../lib/lesson-package/files';
import { LEVEL_BOOKS } from '../lib/lesson-package/bank-plan';
import type { RebuildMapJson } from './rebuild-map';

/** The options of one run of the script. */
export interface ApplyArgsOptions {
    map: string;
    contentRoot: string;
    inventory: string;
    write: boolean;
}

/** The result of the option parsing. */
export type ApplyArgsParse =
    | { ok: true; options: ApplyArgsOptions }
    | { ok: false; message: string; usage: string };

/** The facts that the plan needs from one package file. */
export interface PackageFact {
    id: string;
    level: number;
    replaces?: string;
    dbLegacyId?: string;
    printedId?: string;
}

/** One problem of the plan. */
export interface ReplacesProblem {
    key: string;
    subject: string;
}

/** The plan: packages that need `meta.replaces`, packages that have it, and the problems. */
export interface ReplacesPlan {
    set: string[];
    same: string[];
    problems: ReplacesProblem[];
}

/** The levels of the map. */
const LEVELS = [5, 6, 7, 8, 9];

/** The form of a package id: `<book>/<lesson>`. */
const PACKAGE_ID = /^[a-z0-9][a-z0-9.-]*\/[lb][0-9]+$/;

const DEFAULT_MAP = path.join(REPO_ROOT, 'docs/content-plans/data/rebuild-map-levels-5-9.json');
const DEFAULT_CONTENT_ROOT = path.join(REPO_ROOT, 'content', 'primary');
const DEFAULT_INVENTORY = path.join(REPO_ROOT, 'docs/content-plans/data/legacy-levels-5-9-2026-10-08.json');

const USAGE = `Writes meta.replaces into the packages of the levels 5 to 9: the kept old article id of the rebuild map.
The default is a dry run. It prints counts and problems only, never package text.

Usage: npx tsx scripts/apply-rebuild-map.ts [options]

  --map <path>           the rebuild map (default docs/content-plans/data/rebuild-map-levels-5-9.json)
  --content-root <path>  the package folders (default content/primary)
  --inventory <path>     the legacy inventory (default docs/content-plans/data/legacy-levels-5-9-2026-10-08.json)
  --write                write meta.replaces (all files or none)

Exit 0 with 0 problems, 1 with problems (nothing written), 2 for an option or read error.`;

/**
 * Parses the options of the run.
 * @param argv The command line without the script name.
 * @returns The options, or a message and the usage text.
 */
export function parseApplyArgs(argv: string[]): ApplyArgsParse {
    const fail = (message: string): ApplyArgsParse => ({ ok: false, message, usage: USAGE });
    const values: Record<string, string> = {};
    let write = false;
    const flags = ['--map', '--content-root', '--inventory'];
    for (let i = 0; i < argv.length; i++) {
        const flag = argv[i];
        if (flag === '--write') {
            write = true;
            continue;
        }
        if (!flags.includes(flag)) return fail(`unknown option: ${flag}`);
        const value = argv[i + 1];
        if (value === undefined || value === '' || value.startsWith('--')) return fail(`missing value for ${flag}`);
        values[flag] = value;
        i++;
    }
    return {
        ok: true,
        options: {
            map: values['--map'] !== undefined ? path.resolve(values['--map']) : DEFAULT_MAP,
            contentRoot: values['--content-root'] !== undefined ? path.resolve(values['--content-root']) : DEFAULT_CONTENT_ROOT,
            inventory: values['--inventory'] !== undefined ? path.resolve(values['--inventory']) : DEFAULT_INVENTORY,
            write,
        },
    };
}

/**
 * Plans the `meta.replaces` writes. The function reads and writes nothing.
 * @param map The rebuild map.
 * @param facts The facts of the package files on disk.
 * @param inventoryIds The article ids of the legacy inventory.
 * @param subjects The subjects of a no-packages problem (the defaults are generic names).
 * @returns The packages to set, the packages that are right, and the problems.
 */
export function planReplaces(
    map: RebuildMapJson,
    facts: PackageFact[],
    inventoryIds: string[],
    subjects: { map: string; contentRoot: string } = { map: 'map', contentRoot: 'content-root' },
): ReplacesPlan {
    const problems: ReplacesProblem[] = [];
    const rows = [...map.map.map((row) => row.package), ...map.newIds.map((row) => row.package)];
    if (rows.length === 0) problems.push({ key: 'no-packages', subject: subjects.map });
    if (facts.length === 0) problems.push({ key: 'no-packages', subject: subjects.contentRoot });
    if (problems.length > 0) return { set: [], same: [], problems };

    const factById = new Map(facts.map((fact) => [fact.id, fact]));
    const inventory = new Set(inventoryIds);
    const set: string[] = [];
    const same: string[] = [];
    const seenKeep = new Set<string>();
    const seenPackage = new Set<string>();
    const badPaths = new Set<string>();

    const checkPackage = (value: string, level: number): PackageFact | undefined => {
        if (seenPackage.has(value)) problems.push({ key: 'repeat-package', subject: value });
        seenPackage.add(value);
        if (!isSafePackageId(value)) {
            problems.push({ key: 'bad-path', subject: value });
            badPaths.add(value);
            return undefined;
        }
        const fact = factById.get(value);
        if (!fact) {
            problems.push({ key: 'missing-file', subject: value });
            return undefined;
        }
        if (fact.level !== level) problems.push({ key: 'level', subject: value });
        return fact;
    };

    for (const row of map.map) {
        if (seenKeep.has(row.keepId)) problems.push({ key: 'repeat-keep', subject: row.keepId });
        seenKeep.add(row.keepId);
        if (!inventory.has(row.keepId)) problems.push({ key: 'not-in-inventory', subject: row.keepId });
        const fact = checkPackage(row.package, row.level);
        if (!fact) continue;
        let clean = true;
        if (fact.replaces !== undefined && fact.replaces !== row.keepId) {
            problems.push({ key: 'conflict', subject: row.package });
            clean = false;
        }
        const printedClash = fact.printedId !== undefined && fact.printedId !== row.keepId;
        const dbClash = fact.dbLegacyId !== undefined && fact.dbLegacyId !== row.keepId;
        if (printedClash || dbClash) {
            problems.push({ key: 'id-conflict', subject: row.package });
            clean = false;
        }
        if (!clean) continue;
        const target = fact.replaces === row.keepId ? same : set;
        if (!target.includes(row.package)) target.push(row.package);
    }
    for (const row of map.newIds) checkPackage(row.package, row.level);

    const listed = new Set(rows);
    for (const fact of facts) if (!listed.has(fact.id)) problems.push({ key: 'not-covered', subject: fact.id });
    for (const id of listed) if (!factById.has(id) && !badPaths.has(id)) problems.push({ key: 'not-covered', subject: id });
    return { set, same, problems };
}

/**
 * Tells if a package id has the right form and stays inside a content root.
 * @param id The raw package value of the map.
 * @returns True when the id matches the form and its file path stays inside the root.
 */
function isSafePackageId(id: string): boolean {
    if (!PACKAGE_ID.test(id)) return false;
    const root = path.resolve('/content-root');
    const slash = id.indexOf('/');
    const resolved = path.resolve(root, id.slice(0, slash), `${id.slice(slash + 1)}.json`);
    return resolved.startsWith(`${root}${path.sep}`);
}

/**
 * Gives the file of a package id.
 * @param contentRoot The folder that holds the book folders.
 * @param id A package id that passed `isSafePackageId`.
 * @returns The absolute file path.
 */
function packageFile(contentRoot: string, id: string): string {
    const slash = id.indexOf('/');
    return path.join(contentRoot, id.slice(0, slash), `${id.slice(slash + 1)}.json`);
}

/**
 * Lists the package ids of the level 5 to 9 book folders.
 * @param contentRoot The folder that holds the book folders.
 * @returns The ids, `book/lesson`, in level and file-name order.
 */
function listDiskIds(contentRoot: string): string[] {
    const out: string[] = [];
    for (const level of LEVELS) {
        for (const book of [...(LEVEL_BOOKS[level] ?? []), `bank-${level}`]) {
            const dir = path.join(contentRoot, book);
            if (!fs.existsSync(dir)) continue;
            const files = fs
                .readdirSync(dir)
                .filter((file) => file.endsWith('.json'))
                .sort();
            for (const file of files) out.push(`${book}/${file.replace(/\.json$/, '')}`);
        }
    }
    return out;
}

/**
 * Reads a JSON file. The error text names the file only, never the content.
 * @param file The absolute path.
 * @param label What the file is, for the error text.
 * @returns The parsed value.
 * @throws With a message that holds the label and the path.
 */
function readJson(file: string, label: string): unknown {
    let raw: string;
    try {
        raw = fs.readFileSync(file, 'utf8');
    } catch {
        throw new Error(`cannot read ${label}: ${file}`);
    }
    try {
        return JSON.parse(raw);
    } catch {
        throw new Error(`cannot parse ${label}: ${file}`);
    }
}

/**
 * Reads the ids of the inventory file.
 * @param file The inventory path.
 * @returns The article ids. The file holds `{ articles: [{ id }] }` or a plain id array.
 * @throws When the file is unreadable or has no ids.
 */
function readInventoryIds(file: string): string[] {
    const raw = readJson(file, 'inventory') as { articles?: unknown } | unknown[];
    const list = Array.isArray(raw) ? raw : (raw as { articles?: unknown }).articles;
    if (!Array.isArray(list)) throw new Error(`inventory holds no articles: ${file}`);
    return list.map((item) => String(typeof item === 'string' ? item : (item as { id?: unknown }).id));
}

/**
 * Reads the rebuild map.
 * @param file The map path.
 * @returns The map with the two row lists.
 * @throws When the file is unreadable or the lists are missing.
 */
function readMap(file: string): RebuildMapJson {
    const raw = readJson(file, 'map') as Partial<RebuildMapJson> | null;
    if (!raw || !Array.isArray(raw.map) || !Array.isArray(raw.newIds)) throw new Error(`map holds no map and newIds lists: ${file}`);
    return raw as RebuildMapJson;
}

/**
 * Reads the facts of every package file on disk.
 * @param contentRoot The folder that holds the book folders.
 * @param ids The package ids on disk.
 * @returns The facts and the raw text of each file.
 * @throws When a file is unreadable. The message names the path only.
 */
function readFacts(contentRoot: string, ids: string[]): { facts: PackageFact[]; raw: Map<string, string> } {
    const facts: PackageFact[] = [];
    const raw = new Map<string, string>();
    for (const id of ids) {
        const file = packageFile(contentRoot, id);
        const obj = readJson(file, 'package') as {
            meta?: { raLevel?: unknown; replaces?: unknown; printed?: { articleId?: unknown } };
            db?: { legacy?: { articleId?: unknown } };
        };
        raw.set(id, fs.readFileSync(file, 'utf8'));
        const fact: PackageFact = { id, level: Number(obj.meta?.raLevel) };
        if (typeof obj.meta?.replaces === 'string') fact.replaces = obj.meta.replaces;
        if (typeof obj.db?.legacy?.articleId === 'string') fact.dbLegacyId = obj.db.legacy.articleId;
        if (typeof obj.meta?.printed?.articleId === 'string') fact.printedId = obj.meta.printed.articleId;
        facts.push(fact);
    }
    return { facts, raw };
}

/**
 * Removes a file when it exists. An error does not escape.
 * @param file The absolute path.
 */
function removeQuietly(file: string): void {
    try {
        fs.rmSync(file, { force: true });
    } catch {
        // A file that stays is a leftover; the caller has nothing more to do with it.
    }
}

/**
 * Writes `meta.replaces` into the files, all or none. Every temporary file is written before the first rename.
 * The original bytes of each file are kept. When a rename fails, every file already renamed gets its original
 * bytes back (a temporary file in the same folder, then a rename) and every staged file is removed.
 * Every restore is attempted, also when an earlier restore or a cleanup step fails.
 * @param contentRoot The folder that holds the book folders.
 * @param edits The package ids and their keep ids.
 * @param raw The current text of each file.
 * @throws When a file does not round-trip, a write fails, or a rename fails. A failure leaves no changed package file.
 *   When a restore fails too, the message names the package ids that could not be restored.
 */
function writeReplaces(contentRoot: string, edits: Map<string, string>, raw: Map<string, string>): void {
    const staged: { id: string; file: string; temp: string; original: Buffer }[] = [];
    try {
        for (const [id, keepId] of edits) {
            const file = packageFile(contentRoot, id);
            const obj = JSON.parse(raw.get(id) as string) as { meta: Record<string, unknown> };
            if (`${JSON.stringify(obj, null, 2)}\n` !== raw.get(id)) throw new Error(`file does not round-trip: ${file}`);
            obj.meta.replaces = keepId;
            const temp = `${file}.tmp-${process.pid}`;
            staged.push({ id, file, temp, original: fs.readFileSync(file) });
            fs.writeFileSync(temp, `${JSON.stringify(obj, null, 2)}\n`);
        }
    } catch (e) {
        for (const item of staged) removeQuietly(item.temp);
        throw e;
    }
    let renamed = 0;
    try {
        for (const item of staged) {
            fs.renameSync(item.temp, item.file);
            renamed++;
        }
    } catch (e) {
        const failed: string[] = [];
        for (const item of staged.slice(0, renamed)) {
            const restore = `${item.file}.restore-${process.pid}`;
            try {
                fs.writeFileSync(restore, item.original);
                fs.renameSync(restore, item.file);
            } catch {
                failed.push(item.id);
            }
            removeQuietly(restore);
        }
        for (const item of staged) removeQuietly(item.temp);
        if (failed.length > 0) throw new Error(`cannot restore packages: ${failed.join(', ')}`);
        throw e;
    }
}

/**
 * Runs the script.
 * @param argv The command line without the script name.
 * @returns 0 with no problem, 1 with problems (nothing written), 2 for an option or read error.
 */
export function main(argv: string[]): number {
    const parsed = parseApplyArgs(argv);
    if (!parsed.ok) {
        console.error(parsed.message);
        console.error(parsed.usage);
        return 2;
    }
    const { options } = parsed;
    let map: RebuildMapJson;
    let inventoryIds: string[];
    let facts: PackageFact[];
    let raw: Map<string, string>;
    try {
        map = readMap(options.map);
        inventoryIds = readInventoryIds(options.inventory);
        ({ facts, raw } = readFacts(options.contentRoot, listDiskIds(options.contentRoot)));
    } catch (e) {
        console.error((e as Error).message);
        console.error(USAGE);
        return 2;
    }

    const plan = planReplaces(map, facts, inventoryIds, { map: options.map, contentRoot: options.contentRoot });
    for (const problem of plan.problems) console.error(`problem: ${problem.key}: ${problem.subject}`);
    if (plan.problems.length === 0 && options.write && plan.set.length > 0) {
        const keepOf = new Map(map.map.map((row) => [row.package, row.keepId]));
        const edits = new Map(plan.set.map((id) => [id, keepOf.get(id) as string]));
        try {
            writeReplaces(options.contentRoot, edits, raw);
        } catch (e) {
            console.error((e as Error).message);
            return 2;
        }
    }
    console.log(
        `APPLY mapped=${map.map.length} set=${plan.set.length} same=${plan.same.length} problems=${plan.problems.length} write=${options.write}`,
    );
    return plan.problems.length > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
    process.exitCode = main(process.argv.slice(2));
}
