// @vitest-environment node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSciencePackage, writeSyntheticPackage, writeSyntheticSnapshot } from './fixtures/science-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const SCRIPT = path.join(dashboardRoot, 'scripts', 'check-science-package.ts');
const ROW_COUNT = 25;
const FIXED_LINES = 1 + ROW_COUNT + 7;

type RunResult = { exit: number; out: string };

function runCli(args: string[]): RunResult {
    const result = spawnSync(process.execPath, ['--import', 'tsx', SCRIPT, ...args], {
        cwd: dashboardRoot,
        encoding: 'utf8',
        timeout: 60000,
    });
    return { exit: result.status ?? 99, out: String(result.stdout ?? '') };
}

/**
 * Writes a package whose top-level keys hold a separator, with its snapshot.
 * @param dir The temporary folder.
 * @param keys The extra top-level key names.
 * @returns The package file and the snapshot file.
 */
function makeCase(dir: string, keys: string[]): { pkg: string; snapshot: string } {
    const pkg = path.join(dir, 'pkg.json');
    const snapshot = path.join(dir, 'snapshot.json');
    const value = buildSciencePackage();
    for (const key of keys) value[key] = 'x';
    writeSyntheticPackage(pkg, value);
    writeSyntheticSnapshot(snapshot);
    return { pkg, snapshot };
}

const SEPARATORS: Array<[string, string]> = [
    ['line feed', '\n'],
    ['carriage return', '\r'],
    ['tab', '\t'],
    ['carriage return and line feed', '\r\n'],
    ['line separator', '\u2028'],
    ['vertical tab', '\u000b'],
];

describe('GAP-C1 one line per row in the text report', () => {
    it.each(SEPARATORS)('a key with a %s keeps every row on one line', (_name, sep) => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-gap-'));
        try {
            const { pkg, snapshot } = makeCase(dir, [`extra${sep}key`, `audio${sep}track`]);
            const run = runCli([pkg, '--snapshot', snapshot]);
            expect(run.exit).toBe(1);
            expect(run.out).not.toMatch(/[\r\t]/);
            const lines = run.out.split('\n');
            expect(lines.pop()).toBe('');
            const rows = lines.filter((line) => /^ {2}(?:PASS|WARN|FAIL) {1,2}[a-z0-9-]+ {1,}\S/.test(line));
            expect(rows.length).toBe(ROW_COUNT);
            expect(lines.length).toBe(FIXED_LINES);
            expect(lines[0]).toMatch(/^check: pkg\.json$/);
            expect(lines.some((line) => /^ {2}FAIL {2}schema\s.*unrecognized_keys/.test(line))).toBe(true);
            expect(lines.some((line) => /^ {2}FAIL {2}raw-keys\s/.test(line))).toBe(true);
            expect(run.out).toMatch(/^fails: 2$/m);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('the row count does not change for a clean package', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-gap-'));
        try {
            const { pkg, snapshot } = makeCase(dir, []);
            const run = runCli([pkg, '--snapshot', snapshot]);
            expect(run.exit).toBe(0);
            const lines = run.out.split('\n');
            expect(lines.pop()).toBe('');
            expect(lines.length).toBe(FIXED_LINES);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('GAP-C1 the json report stays valid', () => {
    it.each(SEPARATORS)('a key with a %s gives parsing json with the raw key in the detail', (_name, sep) => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-gap-'));
        try {
            const key = `extra${sep}key`;
            const { pkg, snapshot } = makeCase(dir, [key]);
            const run = runCli([pkg, '--snapshot', snapshot, '--json']);
            expect(run.exit).toBe(1);
            expect(/[^\x00-\x7F]/.test(run.out)).toBe(false);
            const parsed = JSON.parse(run.out) as {
                checks: Array<{ id: string; status: string; detail?: string }>;
                result: string;
            };
            expect(parsed.checks.length).toBe(ROW_COUNT);
            const schemaRow = parsed.checks.find((check) => check.id === 'schema');
            expect(schemaRow?.status).toBe('fail');
            expect(schemaRow?.detail ?? '').toContain(key);
            expect(parsed.result).toBe('fail');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
