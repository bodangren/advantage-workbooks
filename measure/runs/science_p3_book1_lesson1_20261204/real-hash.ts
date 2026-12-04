import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { renderLessonTemplate } from '../../../dashboard/lib/template-renderer';

/**
 * PRIMARY_GUARD probe: renders every real workbook lesson in three variants.
 * Prints one `<path> <variant> <sha256> <length>` line per case plus labels.
 * It never prints a lesson field. `--mutate` appends one ASCII character
 * to the first string of the first lesson in memory (control run only).
 */

const VARIANTS = [
    { name: 'primary', type: 'primary', look: undefined },
    { name: 'secondary', type: 'secondary', look: undefined },
    { name: 'chibi-quest', type: 'primary', look: 'chibi-quest' },
] as const;

function listFiles(listFile?: string): string[] {
    if (listFile !== undefined && listFile !== '--mutate') {
        return fs.readFileSync(listFile, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line.length > 0);
    }
    const out = execSync(`git ls-files -- 'primary/*workbook.json' 'secondary/*workbook.json'`, { encoding: 'utf8' });
    return out.split('\n').map((line) => line.trim()).filter((line) => line.length > 0);
}

function appendOne(value: unknown): boolean {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        const record = value as Record<string, unknown>;
        for (const key of ['lesson_title', 'title', 'lesson_number']) {
            void key;
        }
        if (typeof record['lesson_title'] === 'string' && (record['lesson_title'] as string).length > 0) {
            record['lesson_title'] = `${record['lesson_title'] as string}X`;
            return true;
        }
    }
    if (Array.isArray(value)) {
        for (const entry of value) {
            if (appendOne(entry)) return true;
        }
        return false;
    }
    if (value !== null && typeof value === 'object') {
        for (const key of Object.keys(value as Record<string, unknown>)) {
            const record = value as Record<string, unknown>;
            if (typeof record[key] === 'string' && (record[key] as string).length > 0) {
                record[key] = `${record[key] as string}X`;
                return true;
            }
            if (appendOne(record[key])) return true;
        }
    }
    return false;
}

async function main(): Promise<void> {
    const args = process.argv.slice(2);
    const mutate = args.includes('--mutate');
    const listFile = args.find((arg) => arg !== '--mutate');
    const files = listFiles(listFile);
    await run(files, mutate, 0);
}

async function run(files: string[], mutate: boolean, errors: number): Promise<void> {
    let cases = 0;
    let failed = errors;
    for (const [index, file] of files.entries()) {
        const raw = fs.readFileSync(file, 'utf8');
        const lesson = JSON.parse(raw) as unknown as Parameters<typeof renderLessonTemplate>[0];
        if (mutate && index === 0) appendOne(lesson);
        for (const variant of VARIANTS) {
            try {
                const html = await renderLessonTemplate(lesson, { type: variant.type as 'primary' | 'secondary', look: variant.look as 'chibi-quest' | undefined });
                const sha = crypto.createHash('sha256').update(html, 'utf8').digest('hex');
                console.log(`${file} ${variant.name} ${sha} ${html.length}`);
                cases += 1;
            } catch {
                failed += 1;
            }
        }
    }
    console.log(`real_lesson_files: ${files.length}`);
    console.log(`real_cases: ${cases}`);
    console.log(`real_errors: ${failed}`);
}

void main();
