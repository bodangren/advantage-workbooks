// @vitest-environment node
// Red test for Task 5.5 (Phase 5, pair C): the dry run of --target new.
// Rows D1 to D9 of test-strategy.md section 5.4. Each row runs the CLI in a
// subprocess, so each row fails by itself. Contract (Green, Task 5.6):
// the last stdout line of a --target new dry run is
// SUMMARY packages=<n> approved=<n> draft=<n> workbook=<n> bank=<n>
// article_update=<n> article_insert=<n> rows_update=<n> rows_insert=<n> failed=<n>
// and an insert row id in a dry run is the fixed text <new uuid>.
// PIN rows also check the SUMMARY line when it exists, so they pass before
// Green and still catch their mutant after Green.
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { afterEach, describe, expect, it } from 'vitest';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { fixturePackage } from './fixtures/lesson-package-fixture';

const DASHBOARD = fileURLToPath(new URL('../', import.meta.url));
const REPLACES = 'cOLD0000000000000001';
const THAI_ESC = '\u0e01\u0e02\u0e04\u0e07';

interface Spec {
    book: string;
    file: string;
    role: 'workbook' | 'bank';
    title: string;
    approved: boolean;
    replaces?: string;
    mcq: number;
    saq: number;
    laq: number;
    thaiEsc?: boolean;
}

const tmpDirs: string[] = [];
afterEach(() => {
    for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

/** A ready package with the bank counts of the spec. Media paths are dry-run text only. */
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
    if (spec.thaiEsc) {
        for (const para of pkg.thai.paragraphs) for (const pair of para) pair.th = THAI_ESC;
        pkg.thai.summary = THAI_ESC;
        for (const g of pkg.glossary) g.thai = THAI_ESC;
    }
    pkg.approval.lesson = { status: spec.approved ? 'approved' : 'draft' };
    pkg.db = {};
    return pkg;
}

/** Writes the spec packages under one new temp content root. */
function makeScenario(specs: Spec[]): { root: string; files: string[] } {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-dry-run-red-'));
    tmpDirs.push(root);
    const files: string[] = [];
    for (const spec of specs) {
        const dir = path.join(root, spec.book);
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, `${spec.file}.json`);
        fs.writeFileSync(file, JSON.stringify(readyPackage(spec)));
        files.push(file);
    }
    return { root, files };
}

/** The three D1 packages: a draft workbook with replaces, an approved bank, a draft bank. */
function trioSpecs(): Spec[] {
    return [
        { book: 'quest-5', file: 'l01', role: 'workbook', title: 'Rebuilt Workbook', approved: false, replaces: REPLACES, mcq: 3, saq: 2, laq: 1 },
        { book: 'bank-5', file: 'b01', role: 'bank', title: 'Approved Bank', approved: true, mcq: 4, saq: 2, laq: 2 },
        { book: 'bank-5', file: 'b02', role: 'bank', title: 'Draft Bank', approved: false, mcq: 2, saq: 3, laq: 1 },
    ];
}

/** Computes the SUMMARY counts from the specs, by the contract in the header. */
function expectedSummary(specs: Spec[], failed: number): { text: string; values: Record<string, number> } {
    const planned = specs;
    const values: Record<string, number> = {
        packages: specs.length,
        approved: planned.filter((s) => s.approved).length,
        draft: planned.filter((s) => !s.approved).length,
        workbook: planned.filter((s) => s.role === 'workbook').length,
        bank: planned.filter((s) => s.role === 'bank').length,
        article_update: planned.filter((s) => s.replaces).length,
        article_insert: planned.filter((s) => !s.replaces).length,
        rows_update: 0,
        rows_insert: 0,
        failed,
    };
    for (const s of planned) {
        const children = s.mcq + s.saq + s.laq + 1;
        values.rows_update += s.replaces ? 1 : 0;
        values.rows_insert += children + (s.replaces ? 0 : 1);
    }
    const text =
        `SUMMARY packages=${values.packages} approved=${values.approved} draft=${values.draft} ` +
        `workbook=${values.workbook} bank=${values.bank} article_update=${values.article_update} ` +
        `article_insert=${values.article_insert} rows_update=${values.rows_update} rows_insert=${values.rows_insert} failed=${values.failed}`;
    return { text, values };
}

function cleanEnv(extra: Record<string, string>): NodeJS.ProcessEnv {
    const env = { ...process.env };
    for (const key of ['NEW_DATABASE_URL', 'LEGACY_DATABASE_URL', 'PRIMARY_V2_DATABASE_URL', 'DATABASE_URL']) delete env[key];
    return { ...env, ...extra };
}

function runCli(args: string[], env: NodeJS.ProcessEnv) {
    const script = path.join(DASHBOARD, 'scripts/inject-lessons.ts');
    const run = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], { cwd: DASHBOARD, encoding: 'utf8', timeout: 55_000, env });
    return { status: run.status, stdout: run.stdout ?? '', stderr: run.stderr ?? '' };
}

function dryNew(files: string[], env: NodeJS.ProcessEnv = cleanEnv({})) {
    return runCli(['--target', 'new', '--dry-run', '--no-tutor', ...files], env);
}

/** Returns the last non-empty line. */
function lastLine(text: string): string {
    const lines = text.split('\n').filter((line) => line.length > 0);
    return lines.length > 0 ? lines[lines.length - 1] : '';
}

const SUMMARY_RE =
    /^SUMMARY packages=(\d+) approved=(\d+) draft=(\d+) workbook=(\d+) bank=(\d+) article_update=(\d+) article_insert=(\d+) rows_update=(\d+) rows_insert=(\d+) failed=(\d+)$/;

/** Parses the labeled integers of the last line, which must be the SUMMARY line. */
function parseSummary(stdout: string): Record<string, number> {
    const match = SUMMARY_RE.exec(lastLine(stdout));
    if (!match) throw new Error(`last line is not a SUMMARY line: ${lastLine(stdout)}`);
    const keys = ['packages', 'approved', 'draft', 'workbook', 'bank', 'article_update', 'article_insert', 'rows_update', 'rows_insert', 'failed'];
    return Object.fromEntries(keys.map((key, i) => [key, Number(match[i + 1])]));
}

/** Returns the SUMMARY values when a SUMMARY line exists, else undefined. */
function maybeSummary(stdout: string): Record<string, number> | undefined {
    return stdout.split('\n').some((line) => line.startsWith('SUMMARY ')) ? parseSummary(stdout) : undefined;
}

function walkFiles(root: string): string[] {
    const found: string[] = [];
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
        const full = path.join(root, entry.name);
        if (entry.isDirectory()) found.push(...walkFiles(full));
        else found.push(full);
    }
    return found;
}

/** Maps each file under the root to its sha256 hex. */
function snapshot(root: string): Map<string, string> {
    return new Map(walkFiles(root).map((file) => [path.relative(root, file), crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]));
}

describe('inject-dry-run (rows D1 to D9)', () => {
    it('D1 exact SUMMARY line for three packages (falsified by M-C1, M-C4)', () => {
        const specs = trioSpecs();
        const { files } = makeScenario(specs);
        const run = dryNew(files);
        expect(run.status).toBe(0);
        expect(run.stderr).toBe('');
        expect(lastLine(run.stdout)).toBe(expectedSummary(specs, 0).text);
    }, 60_000);

    it('D2 two runs are byte-identical and insert ids are the fixed placeholder (falsified by M-C2)', () => {
        const { files } = makeScenario([
            { book: 'bank-5', file: 'b01', role: 'bank', title: 'Steady Bank', approved: true, mcq: 3, saq: 2, laq: 1 },
            { book: 'bank-5', file: 'b02', role: 'bank', title: 'Steady Draft Bank', approved: false, mcq: 2, saq: 1, laq: 1 },
        ]);
        const first = dryNew(files);
        const second = dryNew(files);
        expect(first.status).toBe(0);
        expect(second.status).toBe(0);
        expect(second.stdout).toBe(first.stdout);
        expect(first.stdout).toContain('<new uuid>');
        expect(first.stdout.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)).toBeNull();
    }, 60_000);

    it('D3 PIN draft headers carry the marker and the approved one does not (falsified by M-C1)', () => {
        const specs = trioSpecs();
        const { files } = makeScenario(specs);
        const run = dryNew(files);
        expect(run.status).toBe(0);
        const lines = run.stdout.split('\n');
        const marked = lines.filter((line) => line.includes('[NOT APPROVED: a real run refuses it]'));
        expect(marked).toHaveLength(2);
        const approvedLine = lines.find((line) => line.includes('Approved Bank')) ?? '';
        expect(approvedLine).not.toContain('[NOT APPROVED: a real run refuses it]');
        const summary = maybeSummary(run.stdout);
        if (summary) {
            expect(summary.draft).toBe(marked.length);
            expect(summary.approved).toBe(1);
        }
    }, 60_000);

    it('D4 replaced header shows update and the replaces key (falsified by M-C7)', () => {
        const { files } = makeScenario(trioSpecs());
        const run = dryNew(files);
        expect(run.status).toBe(0);
        expect(run.stdout).toContain(`(target new; update, bucket key ${REPLACES})`);
        expect(run.stdout.split('(target new; insert, bucket key <new uuid>)')).toHaveLength(3);
        const summary = parseSummary(run.stdout);
        expect(summary.article_update).toBe(1);
        expect(summary.article_insert).toBe(2);
    }, 60_000);

    it('D5 PIN canary database values never reach the output (falsified by M-C12)', () => {
        const { files } = makeScenario([
            { book: 'bank-5', file: 'b01', role: 'bank', title: "Lily's Password", approved: true, mcq: 2, saq: 1, laq: 1 },
            { book: 'bank-5', file: 'b02', role: 'bank', title: 'Canary Bank', approved: false, mcq: 1, saq: 1, laq: 1 },
        ]);
        const canary = ['postgres', '://canary_user', ':canary_pw_93f1', '@127.0.0.1', ':1/canary_db'].join('');
        const env = cleanEnv({
            NEW_DATABASE_URL: canary,
            LEGACY_DATABASE_URL: canary,
            PRIMARY_V2_DATABASE_URL: canary,
            DATABASE_URL: canary,
        });
        const run = dryNew(files, env);
        expect(run.status).toBe(0);
        const output = `${run.stdout}\n${run.stderr}`;
        for (const part of ['canary_user', 'canary_pw_93f1', '127.0.0.1:1']) expect(output).not.toContain(part);
        expect(output.match(new RegExp(['postgres', '(ql)?', ':', '/', '/'].join('')))).toBeNull();
        expect(run.stdout.split('\n').some((line) => line.includes("Lily's Password"))).toBe(true);
    }, 60_000);

    it('D6 PIN a dry run writes no file and no inject log (falsified by M-C3)', () => {
        const { root, files } = makeScenario(trioSpecs());
        const before = snapshot(root);
        const run = dryNew(files);
        expect(run.status).toBe(0);
        expect(snapshot(root)).toEqual(before);
        expect(walkFiles(root).some((file) => path.basename(file) === 'inject-log.jsonl')).toBe(false);
    }, 60_000);

    it('D7 PIN no file exits 2; a package that does not parse exits 1 and is named (falsified by M-C11)', () => {
        const noFile = runCli(['--target', 'new', '--dry-run', '--no-tutor'], cleanEnv({}));
        expect(noFile.status).toBe(2);
        expect(noFile.stderr).toContain('Usage:');

        const root = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-dry-run-red-'));
        tmpDirs.push(root);
        const dir = path.join(root, 'quest-5');
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, 'l01.json');
        fs.writeFileSync(file, '{"version": 1}\n');
        const bad = dryNew([file]);
        expect(bad.status).toBe(1);
        expect(bad.stderr).toContain('quest-5/l01');
        const summary = maybeSummary(bad.stdout);
        if (summary) {
            expect(summary.packages).toBe(1);
            expect(summary.failed).toBe(1);
        }
    }, 60_000);

    it('D8 PIN Thai text in the package never reaches the output (falsified by M-C13)', () => {
        const spec: Spec = { book: 'bank-5', file: 'b01', role: 'bank', title: 'Thai Fixture Bank', approved: false, mcq: 2, saq: 1, laq: 1, thaiEsc: true };
        const pkg = readyPackage(spec);
        expect(JSON.stringify(pkg.thai).match(/[\u0e00-\u0e7f]/)).not.toBeNull();
        const root = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-dry-run-red-'));
        tmpDirs.push(root);
        const dir = path.join(root, spec.book);
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, `${spec.file}.json`);
        fs.writeFileSync(file, JSON.stringify(pkg));
        const run = dryNew([file]);
        expect(run.status).toBe(0);
        expect(`${run.stdout}\n${run.stderr}`.match(/[\u0e00-\u0e7f]/)).toBeNull();
    }, 60_000);

    it('D9 PIN the legacy dry run prints no SUMMARY line (falsified by M-C10)', () => {
        const { files } = makeScenario([
            { book: 'bank-5', file: 'b01', role: 'bank', title: 'Legacy Bank', approved: false, mcq: 2, saq: 1, laq: 1 },
        ]);
        const run = runCli(['--target', 'legacy', '--dry-run', '--no-tutor', ...files], cleanEnv({}));
        expect(run.status).toBe(0);
        expect(run.stdout.split('\n').some((line) => line.startsWith('SUMMARY '))).toBe(false);
        const header = new RegExp('^bank-5/b01 "Legacy Bank" \\u2192 article \\S+ \\(new\\)');
        expect(run.stdout.split('\n').some((line) => header.test(line))).toBe(true);
        expect(run.stdout).toContain('[NOT APPROVED: a real run refuses it]');
    }, 60_000);

    it('D10 replaced package: two dry runs are byte-identical across a time gap (falsified by M-C14)', async () => {
        const { files } = makeScenario([
            { book: 'quest-5', file: 'l01', role: 'workbook', title: 'Steady Unmapped', approved: false, mcq: 2, saq: 1, laq: 1 },
            { book: 'quest-5', file: 'l02', role: 'workbook', title: 'Steady Replaced', approved: false, replaces: REPLACES, mcq: 2, saq: 1, laq: 1 },
            { book: 'bank-5', file: 'b01', role: 'bank', title: 'Steady Bank Ten', approved: true, mcq: 2, saq: 1, laq: 1 },
        ]);
        const first = dryNew(files);
        expect(first.status).toBe(0);
        await new Promise((resolve) => setTimeout(resolve, 1150));
        const second = dryNew(files);
        expect(second.status).toBe(0);
        expect(second.stdout).toBe(first.stdout);
        expect(first.stdout.match(/\d{8}-\d{6}/)).toBeNull();
    }, 60_000);
});
