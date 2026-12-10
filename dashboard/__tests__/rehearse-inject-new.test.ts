// @vitest-environment node
// Red test for Task 5.5 (Phase 5, pair C): the PGlite rehearsal.
// Rows H1 to H8 of test-strategy.md section 5.4. Each test loads the module
// under test with a dynamic import inside the test, so each row fails by itself.
// Contract (Green, Task 5.6):
//   lib/inject/rehearse.ts exports rehearseNew(input) returning { lines, db }.
//   input is { items: { id, pkg }[], olds: { id, level, title }[],
//     map?: Record<itemId, oldId>, now, afterPass1?(db) }. The db stays open.
//   lines are the marker, one failed line per failed item of pass 1, PASS 1,
//   PASS 2, DB and MAP lines in the shapes of test-strategy.md section 5.4.
//   scripts/rehearse-inject-new.ts exports main(argv, extra?) with flags
//   --content-root, --inventory, --map and --out (defaults from the repo root:
//   content/primary and the two data files of docs/content-plans/data).
//   extra.afterPass1 goes to rehearseNew. Exit 2 for an option error or
//   0 packages, 1 when a count in the report is not 0, else 0.
// PIN rows H3 and H4 check the files when they exist, so they pass before
// Green (no files) and catch their mutant after Green.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { fixturePackage } from './fixtures/lesson-package-fixture';

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const NOW = new Date('2026-12-08T03:00:00Z');
const MARKER = 'REHEARSAL (PGlite in this process; not a production write; draft packages allowed)';
const OLD_A = 'cOLD0000000000000001';
const OLD_B = 'cOLD0000000000000002';
const OLD_X = 'cOLD0000000000000003';
const OLD_Y = 'cOLD0000000000000004';

interface RehearseItem {
    id: string;
    pkg: LessonPackage;
}
interface OldSeed {
    id: string;
    level: number;
    title: string;
}
interface RehearseInput {
    items: RehearseItem[];
    olds: OldSeed[];
    map?: Record<string, string>;
    now: Date;
    afterPass1?: (db: PGlite) => void | Promise<void>;
}
interface RehearseResult {
    lines: string[];
    db: PGlite;
}
interface RehearseModule {
    rehearseNew(input: RehearseInput): Promise<RehearseResult>;
}
interface ScriptModule {
    main(argv: string[], extra?: { afterPass1?: (db: PGlite) => void | Promise<void> }): Promise<number>;
}

const tmpDirs: string[] = [];
afterEach(() => {
    vi.restoreAllMocks();
    for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

interface Spec {
    id: string;
    book: string;
    file: string;
    role: 'workbook' | 'bank';
    title: string;
    replaces?: string;
    mcq: number;
    saq: number;
    laq: number;
}

/** A draft package with the bank counts of the spec and media fields that plan. */
function readyPackage(spec: Spec): LessonPackage {
    const pkg = LessonPackageSchema.parse(fixturePackage());
    const number = Number(spec.file.replace(/^[lb]/, ''));
    pkg.meta.book = spec.book;
    pkg.meta.lesson = spec.file.toUpperCase();
    pkg.meta.number = number;
    pkg.meta.key = `${spec.book}/${number}`;
    pkg.meta.title = spec.title;
    pkg.meta.role = spec.role;
    if (spec.replaces) pkg.meta.replaces = spec.replaces;
    else delete pkg.meta.replaces;
    const [m1, m2, m3] = pkg.bank.mcq;
    pkg.bank.mcq = Array.from({ length: spec.mcq }, (_, i) => ({ ...[m1, m2, m3][i % 3], id: `m${i + 1}` }));
    const [s1, s2] = pkg.bank.saq;
    pkg.bank.saq = Array.from({ length: spec.saq }, (_, i) => ({ ...[s1, s2][i % 2], id: `s${i + 1}` }));
    const l1 = pkg.bank.laq[0];
    pkg.bank.laq = Array.from({ length: spec.laq }, (_, i) => ({ ...l1, id: `l${i + 1}` }));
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
    pkg.approval.lesson = { status: 'draft' };
    pkg.db = {};
    return pkg;
}

/** The four H1 packages: two with a seeded replaces, two new. */
function rehearsalSpecs(): Spec[] {
    return [
        { id: 'quest-5/l01', book: 'quest-5', file: 'l01', role: 'workbook', title: 'Rehearsal Rebuilt A', replaces: OLD_A, mcq: 3, saq: 2, laq: 1 },
        { id: 'bank-5/b01', book: 'bank-5', file: 'b01', role: 'bank', title: 'Rehearsal Rebuilt B', replaces: OLD_B, mcq: 4, saq: 3, laq: 2 },
        { id: 'quest-5/l02', book: 'quest-5', file: 'l02', role: 'workbook', title: 'Rehearsal New C', mcq: 2, saq: 1, laq: 1 },
        { id: 'bank-5/b02', book: 'bank-5', file: 'b02', role: 'bank', title: 'Rehearsal New D', mcq: 5, saq: 2, laq: 3 },
    ];
}

/** Two replaced olds and two extra olds that no package replaces. */
function rehearsalOlds(): OldSeed[] {
    return [
        { id: OLD_A, level: 5, title: 'Seeded Old A' },
        { id: OLD_B, level: 5, title: 'Seeded Old B' },
        { id: OLD_X, level: 5, title: 'Seeded Extra One' },
        { id: OLD_Y, level: 5, title: 'Seeded Extra Two' },
    ];
}

/** Returns the labeled integer of one report line. */
function labeled(line: string, label: string): number {
    const match = new RegExp(`${label}=(-?\\d+)`).exec(line);
    if (!match) throw new Error(`no ${label}= in line: ${line}`);
    return Number(match[1]);
}

/** Counts rows of one table for one article. */
async function countRows(db: PGlite, table: string, articleId: string): Promise<number> {
    const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}" WHERE article_id = $1`, [articleId]);
    return rows[0].c;
}

/** Counts rows of one table in the whole database. */
async function totalRows(db: PGlite, table: string): Promise<number> {
    const { rows } = await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM "${table}"`);
    return rows[0].c;
}

/** A JSON snapshot of one article row and its child rows. */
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

/** A JSON snapshot of every map row. */
async function mapSnapshot(db: PGlite): Promise<string> {
    const { rows } = await db.query('SELECT "table_name", "legacy_id", "new_id" FROM "primary_legacy_id_map" ORDER BY "table_name", "legacy_id"');
    return JSON.stringify(rows);
}

/** Removes block and line comments from a source text. */
function stripComments(source: string): string {
    return source
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .map((line) => {
            const at = line.indexOf('//');
            return at >= 0 ? line.slice(0, at) : line;
        })
        .join('\n');
}

/** Returns the module specifiers of the import declarations of a source text. */
function importSpecifiers(source: string): string[] {
    return [...source.matchAll(/import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map((m) => m[1]);
}

/** Runs the script main with console capture. */
async function runScriptMain(mod: ScriptModule, argv: string[], extra?: { afterPass1?: (db: PGlite) => void | Promise<void> }) {
    const savedExit = process.exitCode;
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
        const code = await mod.main(argv, extra);
        return {
            code,
            stdout: logSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n'),
            stderr: errSpy.mock.calls.map((c) => c.map(String).join(' ')).join('\n'),
        };
    } finally {
        process.exitCode = savedExit;
        logSpy.mockRestore();
        errSpy.mockRestore();
    }
}

/** Writes one package file, an inventory file and a map file for the script tests. */
function makeScriptScenario(specs: Spec[], olds: OldSeed[], newIds: string[]): { root: string; inventory: string; map: string } {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rehearse-new-red-'));
    tmpDirs.push(root);
    const contentRoot = path.join(root, 'content');
    for (const spec of specs) {
        const dir = path.join(contentRoot, spec.book);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${spec.file}.json`), JSON.stringify(readyPackage(spec)));
    }
    const inventory = path.join(root, 'inventory.json');
    fs.writeFileSync(inventory, JSON.stringify({ articles: olds }));
    const map = path.join(root, 'map.json');
    fs.writeFileSync(map, JSON.stringify({ source: 'fixture', levels: [5], map: specs.filter((s) => s.replaces).map((s) => ({ level: 5, keepId: s.replaces, package: s.id })), newIds: newIds.map((id) => ({ level: 5, package: id })) }));
    return { root: contentRoot, inventory, map };
}

describe('rehearse-inject-new (rows H1 to H8)', () => {
    it('H1 two passes over four packages with two seeded replaces (falsified by M-C7, M-C9)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        const specs = rehearsalSpecs();
        const result = await mod.rehearseNew({ items: specs.map((s) => ({ id: s.id, pkg: readyPackage(s) })), olds: rehearsalOlds(), now: NOW });
        try {
            expect(result.lines).toContain('PASS 1 packages=4 written=4 unchanged=0 refused=0 failed=0 article_update=2 article_insert=2 verify_diffs=0');
            expect(result.lines).toContain('PASS 2 packages=4 written=0 unchanged=4 refused=0 failed=0 article_update=0 article_insert=0 verify_diffs=0');
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 120_000);

    it('H2 the database itself: counts, kept ids and times, untouched rows (falsified by M-C7)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        const specs = rehearsalSpecs();
        let extraBefore = '';
        let mapBefore = '';
        const createdBefore = new Map<string, number>();
        const afterPass1 = async (db: PGlite) => {
            const extras = await db.query<{ id: string }>('SELECT "id" FROM "articles" WHERE "title" IN ($1, $2) ORDER BY "title"', ['Seeded Extra One', 'Seeded Extra Two']);
            extraBefore = '';
            for (const row of extras.rows) extraBefore += await snapshotArticle(db, row.id);
            mapBefore = await mapSnapshot(db);
            for (const oldId of [OLD_A, OLD_B]) {
                const found = await db.query<{ created_at: Date }>('SELECT "created_at" FROM "articles" WHERE "image" = $1', [oldId]);
                createdBefore.set(oldId, new Date(found.rows[0].created_at).getTime());
            }
        };
        const result = await mod.rehearseNew({ items: specs.map((s) => ({ id: s.id, pkg: readyPackage(s) })), olds: rehearsalOlds(), now: NOW, afterPass1 });
        const db = result.db;
        try {
            const { rows } = await db.query<{ c: number }>('SELECT count(*)::int AS c FROM "articles"');
            expect(rows[0].c).toBe(6);
            for (const spec of specs) {
                const byTitle = await db.query<{ id: string }>('SELECT "id" FROM "articles" WHERE "title" = $1', [spec.title]);
                expect(byTitle.rows, spec.id).toHaveLength(1);
                const articleId = byTitle.rows[0].id;
                if (spec.replaces) {
                    const byImage = await db.query<{ id: string }>('SELECT "id" FROM "articles" WHERE "image" = $1', [spec.replaces]);
                    expect(byImage.rows[0].id).toBe(articleId);
                    const created = await db.query<{ created_at: Date }>('SELECT "created_at" FROM "articles" WHERE "id" = $1', [articleId]);
                    expect(new Date(created.rows[0].created_at).getTime()).toBe(createdBefore.get(spec.replaces));
                }
                expect(await countRows(db, 'multiple_choice_questions', articleId), spec.id).toBe(spec.mcq);
                expect(await countRows(db, 'short_answer_questions', articleId), spec.id).toBe(spec.saq);
                expect(await countRows(db, 'long_answer_questions', articleId), spec.id).toBe(spec.laq);
                expect(await countRows(db, 'sentencs_and_words_for_flashcard', articleId), spec.id).toBe(1);
            }
            // Seed totals: each extra old keeps 3 MCQ, 2 SAQ, 1 LAQ and 1 flashcard row.
            const extra = { mcq: 6, saq: 4, laq: 2, flashcard: 2 };
            expect(await totalRows(db, 'multiple_choice_questions')).toBe(extra.mcq + specs.reduce((n, s) => n + s.mcq, 0));
            expect(await totalRows(db, 'short_answer_questions')).toBe(extra.saq + specs.reduce((n, s) => n + s.saq, 0));
            expect(await totalRows(db, 'long_answer_questions')).toBe(extra.laq + specs.reduce((n, s) => n + s.laq, 0));
            expect(await totalRows(db, 'sentencs_and_words_for_flashcard')).toBe(extra.flashcard + specs.length);
            const extras = await db.query<{ id: string }>('SELECT "id" FROM "articles" WHERE "title" IN ($1, $2) ORDER BY "title"', ['Seeded Extra One', 'Seeded Extra Two']);
            let extraAfter = '';
            for (const row of extras.rows) extraAfter += await snapshotArticle(db, row.id);
            expect(extraAfter).toBe(extraBefore);
            expect(await mapSnapshot(db)).toBe(mapBefore);
            const mapRows = occurrencesOfMapRows(4);
            expect(result.lines).toContain(
                `DB articles=6 seeded_old=4 replaced=2 untouched_old=2 untouched_old_changed=0 children_wrong=0 old_children_left=0 map_rows_before=${mapRows} map_rows_after=${mapRows} map_rows_changed=0 created_at_changed=0`,
            );
            expect(result.lines).toContain('MAP mapped=2 matched=2 mismatch=0');
        } finally {
            await db.close().catch(() => undefined);
        }
    }, 120_000);

    it('H3 PIN the rehearsal files import no network or gcloud module (falsified by M-C5)', () => {
        const libFile = path.join(DASHBOARD, 'lib/inject/rehearse.ts');
        const scriptFile = path.join(DASHBOARD, 'scripts/rehearse-inject-new.ts');
        const present = [libFile, scriptFile].filter((file) => fs.existsSync(file));
        if (present.length === 0) return;
        expect(present).toHaveLength(2);
        const banned = new Set(['pg', 'child_process', 'node:child_process', 'net', 'node:net', 'http', 'node:http', 'https', 'node:https']);
        for (const file of present) {
            const source = stripComments(fs.readFileSync(file, 'utf8'));
            for (const specifier of importSpecifiers(source)) {
                expect(banned.has(specifier), `${file}: ${specifier}`).toBe(false);
                expect(specifier.startsWith('@google-cloud/'), `${file}: ${specifier}`).toBe(false);
            }
            expect(source, file).not.toContain('process.env');
            expect(source, file).not.toContain('gcloud');
            expect(source, file).not.toContain('fetch(');
        }
    });

    it('H4 PIN the rehearsal writes through new-run and holds no SQL of its own (falsified by M-C6)', () => {
        const libFile = path.join(DASHBOARD, 'lib/inject/rehearse.ts');
        const scriptFile = path.join(DASHBOARD, 'scripts/rehearse-inject-new.ts');
        if (!fs.existsSync(libFile) && !fs.existsSync(scriptFile)) return;
        expect(fs.existsSync(libFile)).toBe(true);
        const source = stripComments(fs.readFileSync(libFile, 'utf8'));
        const imports = new Map<string, string[]>();
        for (const match of source.matchAll(/import\s*\{([\s\S]*?)\}\s*from\s*'([^']+)'/g)) {
            const names = match[1].split(',').map((part) => part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim()).filter(Boolean);
            imports.set(match[2], [...(imports.get(match[2]) ?? []), ...names]);
        }
        const names = imports.get('./new-run') ?? [];
        expect(names).toContain('planNewLesson');
        expect(names).toContain('writeNewLesson');
        expect(source).toMatch(/planNewLesson\s*\(/);
        expect(source).toMatch(/writeNewLesson\s*\(/);
        expect(source).not.toMatch(/\bUPDATE\b/);
        expect(source).not.toMatch(/\bDELETE\b/);
    });

    it('H5 marker line and draft packages are written, not refused (falsified by M-C1)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        const specs: Spec[] = [
            { id: 'quest-5/l01', book: 'quest-5', file: 'l01', role: 'workbook', title: 'Rehearsal Draft One', mcq: 2, saq: 1, laq: 1 },
            { id: 'bank-5/b01', book: 'bank-5', file: 'b01', role: 'bank', title: 'Rehearsal Draft Two', mcq: 1, saq: 2, laq: 1 },
        ];
        const result = await mod.rehearseNew({ items: specs.map((s) => ({ id: s.id, pkg: readyPackage(s) })), olds: [{ id: OLD_X, level: 5, title: 'Seeded Extra One' }], now: NOW });
        try {
            expect(result.lines[0]).toBe(MARKER);
            const pass1 = result.lines.find((line) => line.startsWith('PASS 1 ')) ?? '';
            expect(labeled(pass1, 'refused')).toBe(0);
            expect(labeled(pass1, 'written')).toBe(2);
            expect(labeled(pass1, 'failed')).toBe(0);
            const pass2 = result.lines.find((line) => line.startsWith('PASS 2 ')) ?? '';
            expect(labeled(pass2, 'refused')).toBe(0);
            expect(labeled(pass2, 'unchanged')).toBe(2);
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 120_000);

    it('H6 a title changed after pass 1 gives one verify diff in pass 2 and script exit 1 (falsified by M-C8)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        const spec: Spec = { id: 'quest-5/l01', book: 'quest-5', file: 'l01', role: 'workbook', title: 'Rehearsal Hook Title', replaces: OLD_A, mcq: 2, saq: 1, laq: 1 };
        const olds: OldSeed[] = [
            { id: OLD_A, level: 5, title: 'Seeded Old A' },
            { id: OLD_X, level: 5, title: 'Seeded Extra One' },
        ];
        const changeTitle = async (db: PGlite) => {
            const found = await db.query<{ id: string }>('SELECT "id" FROM "articles" WHERE "image" = $1', [OLD_A]);
            await db.query('UPDATE "articles" SET "title" = $1 WHERE "id" = $2', ['Hand Changed Title', found.rows[0].id]);
        };
        const result = await mod.rehearseNew({ items: [{ id: spec.id, pkg: readyPackage(spec) }], olds, now: NOW, afterPass1: changeTitle });
        try {
            expect(result.lines).toContain('PASS 2 packages=1 written=0 unchanged=1 refused=0 failed=0 article_update=0 article_insert=0 verify_diffs=1');
        } finally {
            await result.db.close().catch(() => undefined);
        }

        const scriptMod = (await import('../scripts/rehearse-inject-new')) as unknown as ScriptModule;
        const scenario = makeScriptScenario([spec], olds, []);
        const run = await runScriptMain(scriptMod, ['--content-root', scenario.root, '--inventory', scenario.inventory, '--map', scenario.map], { afterPass1: changeTitle });
        expect(run.code).toBe(1);
        expect(run.stdout).toContain('PASS 2 packages=1 written=0 unchanged=1 refused=0 failed=0 article_update=0 article_insert=0 verify_diffs=1');
    }, 180_000);

    it('H7 a real data slice of three packages over the 271 olds (falsified by M-C7)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        const repoRoot = path.resolve(DASHBOARD, '..');
        const mapJson = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/content-plans/data/rebuild-map-levels-5-9.json'), 'utf8')) as {
            map: { level: number; keepId: string; package: string }[];
            newIds: { level: number; package: string }[];
        };
        const inventory = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/content-plans/data/legacy-levels-5-9-2026-10-08.json'), 'utf8')) as {
            articles: { id: string; level: number; title: string }[];
        };
        const olds: OldSeed[] = inventory.articles.map((a) => {
            const level = Number(a.level);
            return { id: a.id, level: Number.isFinite(level) ? level : 5, title: a.title };
        });
        expect(olds.length).toBe(271);
        const loadPkg = (id: string): LessonPackage => {
            const slash = id.indexOf('/');
            const file = path.join(repoRoot, 'content/primary', id.slice(0, slash), `${id.slice(slash + 1)}.json`);
            const pkg = LessonPackageSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
            // A rehearsal runs on a fresh database, so every package must plan as new.
            // The production write stores db.new in the package files, and this copy drops
            // that block. Without the copy the rehearsal plans such a package as unchanged,
            // writes no article row, and the link seeding fails on a foreign key.
            const db = { ...pkg.db };
            delete db.new;
            return { ...pkg, db };
        };
        const mappedWorkbook = mapJson.map.find((row) => !row.package.startsWith('bank-'));
        const mappedBank = mapJson.map.find((row) => row.package.startsWith('bank-'));
        const unmapped = mapJson.newIds[0];
        if (!mappedWorkbook || !mappedBank || !unmapped) throw new Error('the committed map has no slice row');
        const items: RehearseItem[] = [];
        for (const row of [mappedWorkbook, mappedBank]) {
            const pkg = loadPkg(row.package);
            if (!pkg.meta.replaces) pkg.meta.replaces = row.keepId;
            items.push({ id: row.package, pkg });
        }
        items.push({ id: unmapped.package, pkg: loadPkg(unmapped.package) });
        const result = await mod.rehearseNew({ items, olds, now: NOW });
        try {
            expect(result.lines[0]).toBe(MARKER);
            expect(result.lines).toContain('PASS 1 packages=3 written=3 unchanged=0 refused=0 failed=0 article_update=2 article_insert=1 verify_diffs=0');
            const pass2 = result.lines.find((line) => line.startsWith('PASS 2 ')) ?? '';
            expect(labeled(pass2, 'packages')).toBe(3);
            expect(labeled(pass2, 'failed')).toBe(0);
            expect(labeled(pass2, 'verify_diffs')).toBe(0);
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 300_000);

    it('H8 zero packages and an unknown replaces id fail with the right codes (falsified by M-C11)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as RehearseModule;
        await expect(mod.rehearseNew({ items: [], olds: rehearsalOlds(), now: NOW })).rejects.toThrow(/package/i);

        const scriptMod = (await import('../scripts/rehearse-inject-new')) as unknown as ScriptModule;
        const empty = makeScriptScenario([], [rehearsalOlds()[0]], []);
        const emptyRun = await runScriptMain(scriptMod, ['--content-root', empty.root, '--inventory', empty.inventory, '--map', empty.map]);
        expect(emptyRun.code).toBe(2);

        const spec: Spec = { id: 'quest-5/l01', book: 'quest-5', file: 'l01', role: 'workbook', title: 'Rehearsal Missing Old', replaces: 'cMISSING000000000001', mcq: 2, saq: 1, laq: 1 };
        const result = await mod.rehearseNew({ items: [{ id: spec.id, pkg: readyPackage(spec) }], olds: [rehearsalOlds()[0]], now: NOW });
        try {
            const pass1 = result.lines.find((line) => line.startsWith('PASS 1 ')) ?? '';
            expect(labeled(pass1, 'packages')).toBe(1);
            expect(labeled(pass1, 'failed')).toBe(1);
            expect(labeled(pass1, 'written')).toBe(0);
            expect(result.lines.some((line) => new RegExp(`^failed: ${spec.id.replace('/', '\\/')}: .*legacy id map`).test(line))).toBe(true);
        } finally {
            await result.db.close().catch(() => undefined);
        }

        const scenario = makeScriptScenario([spec], [rehearsalOlds()[0]], []);
        const run = await runScriptMain(scriptMod, ['--content-root', scenario.root, '--inventory', scenario.inventory, '--map', scenario.map]);
        expect(run.code).toBe(1);
        expect(run.stdout).toContain(`failed: ${spec.id}:`);
        expect(run.stdout).toContain('legacy id map');
    }, 180_000);
});

/** The map rows the rehearsal seeds for n olds: the article and 7 children each. */
function occurrencesOfMapRows(n: number): number {
    return n * 8;
}

interface Phase7OldSeed extends OldSeed {
    sub_genre: string;
    words: string[];
    topic: string;
    author_id: string;
    is_public: boolean;
}

interface Phase7RehearseInput extends RehearseInput {
    afterLinkSeed?: (db: PGlite, articleIds: string[]) => void | Promise<void>;
}

interface Phase7RehearseModule extends RehearseModule {
    rehearseNew(input: Phase7RehearseInput): Promise<RehearseResult & { problems: number }>;
}

interface Phase7PublishModule {
    formatPublishLine(result: { requested: number; linked: number; published: number; blocked: number }): string;
}

function phase7Olds(): Phase7OldSeed[] {
    return Array.from({ length: 271 }, (_, index) => ({
        id: `cP7OLD${String(index + 1).padStart(12, '0')}`,
        level: 5,
        title: `Phase 7 old ${index + 1}`,
        sub_genre: `sub-genre-${index + 1}`,
        words: [`word-${index + 1}`],
        topic: `topic-${index + 1}`,
        author_id: `phase7-user-${index + 1}`,
        is_public: true,
    }));
}

function phase7Specs(): Spec[] {
    return Array.from({ length: 550 }, (_, index) => {
        const bank = index % 2 === 1;
        const book = bank ? 'bank-5' : 'quest-5';
        const file = `${bank ? 'b' : 'l'}${String(Math.floor(index / 2) + 1).padStart(3, '0')}`;
        const old = index < 229 ? phase7OldId(index) : undefined;
        return {
            id: `${book}/${file}`,
            book,
            file,
            role: bank ? 'bank' : 'workbook',
            title: `Phase 7 package ${index + 1}`,
            ...(old ? { replaces: old } : {}),
            mcq: 1,
            saq: 1,
            laq: 1,
        };
    });
}

function phase7OldId(index: number): string {
    return `cP7OLD${String(index + 1).padStart(12, '0')}`;
}

function phase7Items(specs = phase7Specs()): RehearseItem[] {
    return specs.map((spec) => ({ id: spec.id, pkg: readyPackage(spec) }));
}

function phase7Input(overrides: Partial<Phase7RehearseInput> = {}): Phase7RehearseInput {
    const olds = phase7Olds();
    const specs = phase7Specs();
    return {
        items: phase7Items(specs),
        olds,
        map: Object.fromEntries(specs.filter((spec) => spec.replaces).map((spec) => [spec.id, spec.replaces as string])),
        now: NOW,
        ...overrides,
    };
}

const TASK_5_9_LINES = [
    MARKER,
    'PASS 1 packages=550 written=550 unchanged=0 refused=0 failed=0 article_update=229 article_insert=321 verify_diffs=0',
    'PASS 2 packages=550 written=0 unchanged=550 refused=0 failed=0 article_update=0 article_insert=0 verify_diffs=0',
    'DB articles=592 seeded_old=271 replaced=229 untouched_old=42 untouched_old_changed=0 children_wrong=0 old_children_left=0 map_rows_before=2168 map_rows_after=2168 map_rows_changed=0 created_at_changed=0',
    'MAP mapped=229 matched=229 mismatch=0',
];

describe('rehearse-inject-new (rows H9 to H14)', () => {
    it('H9 schema pin has the three link tables, required columns and article foreign keys', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        const result = await mod.rehearseNew({
            items: [{ id: 'quest-5/l01', pkg: readyPackage(rehearsalSpecs()[0]) }],
            olds: [],
            now: NOW,
        });
        try {
            const { rows: columns } = await result.db.query<{ table_name: string; column_name: string }>(
                `SELECT table_name, column_name
                 FROM information_schema.columns
                 WHERE table_schema = 'public'
                   AND table_name = ANY($1::text[])
                 ORDER BY table_name, ordinal_position`,
                [['primary_article_objectives', 'primary_article_word_nodes', 'primary_question_objectives']],
            );
            const columnNames = new Set(columns.map((row) => `${row.table_name}.${row.column_name}`));
            expect([...columnNames]).toEqual(
                expect.arrayContaining([
                    'primary_article_objectives.article_id',
                    'primary_article_objectives.short_id',
                    'primary_article_objectives.node_id',
                    'primary_article_objectives.role',
                    'primary_article_objectives.graph_release',
                    'primary_article_word_nodes.article_id',
                    'primary_article_word_nodes.word',
                    'primary_article_word_nodes.pos',
                    'primary_article_word_nodes.node_id',
                    'primary_article_word_nodes.role',
                    'primary_article_word_nodes.graph_release',
                    'primary_question_objectives.article_id',
                    'primary_question_objectives.question_id',
                    'primary_question_objectives.question_type',
                    'primary_question_objectives.short_id',
                    'primary_question_objectives.node_id',
                    'primary_question_objectives.graph_release',
                ]),
            );
            const { rows: foreignKeys } = await result.db.query<{ table_name: string; column_name: string; foreign_table: string }>(
                `SELECT tc.table_name, kcu.column_name, ccu.table_name AS foreign_table
                 FROM information_schema.table_constraints tc
                 JOIN information_schema.key_column_usage kcu
                   ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
                 JOIN information_schema.constraint_column_usage ccu
                   ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
                 WHERE tc.constraint_type = 'FOREIGN KEY'
                   AND tc.table_schema = 'public'
                   AND tc.table_name = ANY($1::text[])
                   AND kcu.column_name = 'article_id'
                   AND ccu.table_name = 'articles'`,
                [['primary_article_objectives', 'primary_article_word_nodes', 'primary_question_objectives']],
            );
            expect(foreignKeys).toHaveLength(3);
            expect(new Set(foreignKeys.map((row) => row.table_name))).toEqual(
                new Set(['primary_article_objectives', 'primary_article_word_nodes', 'primary_question_objectives']),
            );
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 120_000);

    it('H10 seeds 271 old articles with five non-NULL values and valid users (falsified by R-M1)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        let seededRows: {
            legacy_id: string;
            sub_genre: string;
            words: string[];
            topic: string;
            author_id: string;
            author_exists: boolean;
            is_public: boolean;
        }[] = [];
        const olds = phase7Olds();
        const spec: Spec = { ...rehearsalSpecs()[0], replaces: olds[0].id };
        const result = await mod.rehearseNew({
            items: [{ id: spec.id, pkg: readyPackage(spec) }],
            olds,
            now: NOW,
            afterPass1: async (db) => {
                const { rows } = await db.query<(typeof seededRows)[number]>(
                    `SELECT m.legacy_id, a.sub_genre, a.words, a.topic, a.author_id,
                            (u.id IS NOT NULL) AS author_exists, a.is_public
                     FROM primary_legacy_id_map m
                     JOIN articles a ON a.id = m.new_id
                     LEFT JOIN users u ON u.id = a.author_id
                     WHERE m.table_name = 'article' AND m.legacy_id = ANY($1::text[])
                     ORDER BY m.legacy_id`,
                    [olds.map((old) => old.id)],
                );
                seededRows = rows;
            },
        });
        try {
            expect(seededRows).toHaveLength(271);
            expect(seededRows).toEqual(
                olds.map((old) => ({
                    legacy_id: old.id,
                    sub_genre: old.sub_genre,
                    words: old.words,
                    topic: old.topic,
                    author_id: old.author_id,
                    author_exists: true,
                    is_public: old.is_public,
                })),
            );
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 180_000);

    it('H11 computes preservation and staged counts from pass-one database state (falsified by R-M2, R-M3, R-M12)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        let stagedBeforePublish = 0;
        const olds = phase7Olds();
        const replacementIds = olds.slice(0, 229).map((old) => old.id);
        const input = phase7Input({
            afterPass1: async (db) => {
                const { rows } = await db.query<{ staged: number }>(
                    `SELECT count(*)::int AS staged
                     FROM primary_legacy_id_map m
                     JOIN articles a ON a.id = m.new_id
                     WHERE m.table_name = 'article'
                       AND m.legacy_id = ANY($1::text[])
                       AND a.is_published = false AND a.is_draft = true`,
                    [replacementIds],
                );
                stagedBeforePublish = rows[0].staged;
                const { rows: first } = await db.query<{ id: string }>(
                    `SELECT new_id AS id FROM primary_legacy_id_map
                     WHERE table_name = 'article' AND legacy_id = $1`,
                    [replacementIds[0]],
                );
                await db.query('UPDATE articles SET sub_genre = NULL WHERE id = $1', [first[0].id]);
            },
        });
        const result = await mod.rehearseNew(input);
        try {
            expect(stagedBeforePublish).toBe(229);
            expect(result.lines).toContain(
                'PRESERVED replaced=229 sub_genre=228 words=229 topic=229 author_id=229 is_public=229 staged_unpublished=229',
            );
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 300_000);

    it('H12 seeds every article and question link and publishes all 550 (falsified by R-M4 to R-M7, R-M11)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        const publish = (await import('../lib/inject/new-run')) as unknown as Phase7PublishModule;
        const input = phase7Input();
        const result = await mod.rehearseNew(input);
        try {
            const articleIds = input.items.map((item) => (item.pkg.db as { new: { articleId: string } }).new.articleId);
            const { rows: articles } = await result.db.query<{ total: number; published: number }>(
                `SELECT count(*)::int AS total,
                        count(*) FILTER (WHERE is_published = true AND is_draft = false)::int AS published
                 FROM articles WHERE id = ANY($1::uuid[])`,
                [articleIds],
            );
            const { rows: questionCounts } = await result.db.query<{ total: number; linked: number }>(
                `WITH current_questions AS (
                    SELECT id, article_id FROM multiple_choice_questions WHERE article_id = ANY($1::uuid[])
                    UNION ALL
                    SELECT id, article_id FROM short_answer_questions WHERE article_id = ANY($1::uuid[])
                    UNION ALL
                    SELECT id, article_id FROM long_answer_questions WHERE article_id = ANY($1::uuid[])
                 )
                 SELECT count(*)::int AS total,
                        count(*) FILTER (WHERE pqo.question_id IS NOT NULL)::int AS linked
                 FROM current_questions q
                 LEFT JOIN primary_question_objectives pqo
                   ON pqo.article_id = q.article_id AND pqo.question_id = q.id`,
                [articleIds],
            );
            const { rows: missingArticleLinks } = await result.db.query<{ c: number }>(
                `SELECT count(*)::int AS c FROM articles a
                 WHERE a.id = ANY($1::uuid[])
                   AND NOT EXISTS (SELECT 1 FROM primary_article_objectives x WHERE x.article_id = a.id)`,
                [articleIds],
            );
            const { rows: missingWordLinks } = await result.db.query<{ c: number }>(
                `SELECT count(*)::int AS c FROM articles a
                 WHERE a.id = ANY($1::uuid[])
                   AND NOT EXISTS (SELECT 1 FROM primary_article_word_nodes x WHERE x.article_id = a.id)`,
                [articleIds],
            );
            expect(articles[0]).toEqual({ total: 550, published: 550 });
            expect(questionCounts[0].linked).toBe(questionCounts[0].total);
            expect(missingArticleLinks[0].c).toBe(0);
            expect(missingWordLinks[0].c).toBe(0);
            expect(await totalRows(result.db, 'primary_article_objectives')).toBe(550);
            expect(await totalRows(result.db, 'primary_article_word_nodes')).toBe(550);
            expect(result.lines).toContain('PUBLISH requested=550 linked=550 published=550 blocked=0');
            expect(result.lines).toContain(publish.formatPublishLine({ requested: 550, linked: 550, published: 550, blocked: 0 }));
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 300_000);

    it('H13 keeps the original five lines first, then PRESERVED and PUBLISH (falsified by R-M8, R-M9)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        const publish = (await import('../lib/inject/new-run')) as unknown as Phase7PublishModule;
        const result = await mod.rehearseNew(phase7Input());
        try {
            expect(result.lines.slice(0, 5)).toEqual(TASK_5_9_LINES);
            expect(result.lines[5]).toBe(
                'PRESERVED replaced=229 sub_genre=229 words=229 topic=229 author_id=229 is_public=229 staged_unpublished=229',
            );
            const expectedPublish = publish.formatPublishLine({ requested: 550, linked: 550, published: 550, blocked: 0 });
            expect(result.lines[6]).toBe(expectedPublish);
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 300_000);

    it('H14 blocks one article when its link seed is omitted (falsified by R-M10, R-M11)', async () => {
        const mod = (await import('../lib/inject/rehearse')) as unknown as Phase7RehearseModule;
        const publish = (await import('../lib/inject/new-run')) as unknown as Phase7PublishModule;
        let blockedId = '';
        const result = await mod.rehearseNew(
            phase7Input({
                afterLinkSeed: async (db, articleIds) => {
                    blockedId = articleIds[0];
                    await db.query('DELETE FROM primary_article_objectives WHERE article_id = $1', [blockedId]);
                },
            }),
        );
        try {
            expect(result.lines).toContain('PUBLISH requested=550 linked=549 published=549 blocked=1');
            expect(result.lines).toContain(publish.formatPublishLine({ requested: 550, linked: 549, published: 549, blocked: 1 }));
            expect(result.problems).toBe(1);
            const { rows } = await result.db.query<{ is_published: boolean; is_draft: boolean }>(
                'SELECT is_published, is_draft FROM articles WHERE id = $1',
                [blockedId],
            );
            expect(rows).toEqual([{ is_published: false, is_draft: true }]);
        } finally {
            await result.db.close().catch(() => undefined);
        }
    }, 300_000);
});
