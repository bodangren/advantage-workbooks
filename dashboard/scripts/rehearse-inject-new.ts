import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { PGlite } from '@electric-sql/pglite';
import { REPO_ROOT } from '../lib/lesson-package/files';
import { LEVEL_BOOKS } from '../lib/lesson-package/bank-plan';
import { LessonPackageSchema } from '../lib/lesson-package/schema';
import { rehearseNew, type OldSeed, type RehearseItem } from '../lib/inject/rehearse';

const DEFAULT_CONTENT_ROOT = path.join(REPO_ROOT, 'content', 'primary');
const DEFAULT_INVENTORY = path.join(REPO_ROOT, 'docs/content-plans/data/legacy-levels-5-9-2026-10-08.json');
const DEFAULT_MAP = path.join(REPO_ROOT, 'docs/content-plans/data/rebuild-map-levels-5-9.json');

/** The levels of the rehearsal. */
const LEVELS = [5, 6, 7, 8, 9];

const USAGE = `Rehearses the write into the new database on a local PGlite copy. It is not a production write.
Draft packages are allowed. It reads the packages of the levels 5 to 9 and changes no file except --out.

Usage: npx tsx scripts/rehearse-inject-new.ts [options]

  --content-root <path>  the package folders (default content/primary)
  --inventory <path>     the legacy inventory, the old articles to seed (default docs/content-plans/data/legacy-levels-5-9-2026-10-08.json)
  --map <path>           the rebuild map (default docs/content-plans/data/rebuild-map-levels-5-9.json)
  --out <path>           also write the report lines to this file

Exit 0 when every count that must be 0 is 0, 1 otherwise, 2 for an option or read error or 0 packages.`;

/** Hooks for a test. */
export interface RehearseScriptExtra {
    afterPass1?: (db: PGlite) => void | Promise<void>;
}

/** Reads a JSON file. The error text names the file only, never the content. */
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

/** Reads the package files of the level books and the bank folders, in level and file-name order. */
function readItems(contentRoot: string): RehearseItem[] {
    const items: RehearseItem[] = [];
    for (const level of LEVELS) {
        for (const book of [...(LEVEL_BOOKS[level] ?? []), `bank-${level}`]) {
            const dir = path.join(contentRoot, book);
            if (!fs.existsSync(dir)) continue;
            for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.json')).sort()) {
                const id = `${book}/${name.replace(/\.json$/, '')}`;
                const parsed = LessonPackageSchema.safeParse(readJson(path.join(dir, name), `package ${id}`));
                if (!parsed.success) throw new Error(`the package does not parse: ${id}`);
                items.push({ id, pkg: parsed.data });
            }
        }
    }
    return items;
}

/** Reads the old articles of the inventory. The file holds `{ articles: [{ id, raLevel, title }] }`. */
function readOlds(file: string): OldSeed[] {
    const raw = readJson(file, 'inventory') as { articles?: unknown };
    if (!Array.isArray(raw.articles)) throw new Error(`inventory holds no articles: ${file}`);
    return raw.articles.map((a: { id: unknown; raLevel?: unknown; level?: unknown; title: unknown }) => {
        const level = Number(a.raLevel ?? a.level);
        return { id: String(a.id), level: Number.isFinite(level) ? level : 5, title: String(a.title) };
    });
}

/** Reads the rebuild map as package id to old article id. */
function readMap(file: string): Record<string, string> {
    const raw = readJson(file, 'map') as { map?: { keepId: string; package: string }[] };
    if (!Array.isArray(raw.map)) throw new Error(`map holds no map list: ${file}`);
    return Object.fromEntries(raw.map.map((row) => [row.package, row.keepId]));
}

/**
 * Runs the script.
 * @param argv The command line without the script name.
 * @param extra Hooks for a test.
 * @returns 0 when every count that must be 0 is 0, 1 otherwise, 2 for an option or read error or 0 packages.
 */
export async function main(argv: string[], extra: RehearseScriptExtra = {}): Promise<number> {
    const values: Record<string, string> = {};
    for (let i = 0; i < argv.length; i += 2) {
        const flag = argv[i];
        const value = argv[i + 1];
        if (!['--content-root', '--inventory', '--map', '--out'].includes(flag) || value === undefined || value === '' || value.startsWith('--')) {
            console.error(`bad option: ${flag}`);
            console.error(USAGE);
            return 2;
        }
        values[flag] = value;
    }
    const resolve = (flag: string, fallback: string) => (values[flag] !== undefined ? path.resolve(values[flag]) : fallback);
    let items: RehearseItem[];
    let olds: OldSeed[];
    let map: Record<string, string>;
    try {
        items = readItems(resolve('--content-root', DEFAULT_CONTENT_ROOT));
        olds = readOlds(resolve('--inventory', DEFAULT_INVENTORY));
        map = readMap(resolve('--map', DEFAULT_MAP));
    } catch (e) {
        console.error((e as Error).message);
        return 2;
    }
    if (items.length === 0) {
        console.error('no package found in the content root');
        return 2;
    }
    const result = await rehearseNew({ items, olds, map, now: new Date(), afterPass1: extra.afterPass1 });
    try {
        for (const line of result.lines) console.log(line);
        if (values['--out'] !== undefined) fs.writeFileSync(path.resolve(values['--out']), `${result.lines.join('\n')}\n`);
    } finally {
        await result.db.close().catch(() => undefined);
    }
    return result.problems > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main(process.argv.slice(2)).then(
        (code) => (process.exitCode = code),
        (e) => {
            console.error(e instanceof Error ? e.message : e);
            process.exitCode = 1;
        },
    );
}
