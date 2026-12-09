// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import type { PackageCheckContext } from '../lib/lesson-package/checks';

const checkState = vi.hoisted(() => ({ failingIds: [] as string[] }));

vi.mock('../lib/lesson-package/checks', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../lib/lesson-package/checks')>();
    return {
        ...actual,
        checkPackage: vi.fn((pkg: { meta: { lesson: string; title: string } }, ctx: unknown) => {
            void ctx;
            return {
                lesson: pkg.meta.lesson,
                title: pkg.meta.title,
                checks: [
                'schema',
                'text',
                'thai',
                'glossary',
                'bank-size',
                'mcq-answer',
                'mcq-evidence',
                'bank-unique',
                'print-set',
                'activities',
                'tags',
                'reading-bank',
                'images',
            ].map((id) => ({
                id,
                status: checkState.failingIds.includes(id) ? 'fail' : 'pass',
            })),
            };
        }),
    };
});

const BOOK = 'synthetic-book';
const LESSON = 'lesson-01';
const DATE = '2026-12-09';
const APPROVAL_PARTS = ['text', 'thai', 'bank', 'images', 'audio', 'lesson'] as const;
let root: string;

function syntheticPackage(program?: 'primary' | 'reading'): LessonPackage {
    const input: Record<string, unknown> = {
        version: 1,
        meta: {
            book: BOOK,
            lesson: LESSON,
            number: 1,
            key: 'synthetic/1',
            title: 'Synthetic lesson',
            raLevel: 5,
            cefrLevel: 'A1',
            textType: 'story',
            genre: 'fiction',
            profile: 'synthetic',
            ...(program ? { program } : {}),
        },
        text: {
            paragraphs: ['EN paragraph.'],
            summary: 'EN summary.',
            glossed: [],
        },
        glossary: [],
        bank: { mcq: [], saq: [], laq: [] },
        thai: { paragraphs: [], summary: '' },
        images: [],
        audio: {
            article: `${BOOK}/media/${LESSON}/article.mp3`,
            sentences: [{ text: 'EN sentence.', startTime: 0, endTime: 1 }],
        },
        tags: { targetObjectives: [] },
        approval: Object.fromEntries(APPROVAL_PARTS.map((part) => [part, { status: 'draft' }])),
    };
    return LessonPackageSchema.parse(input);
}

function context(): PackageCheckContext {
    return { index: {} as never, prior: [] } as PackageCheckContext;
}

function packageFile(book = BOOK, lesson = LESSON): string {
    return path.join(root, book, `${lesson}.json`);
}

function writePackage(pkg: unknown, book = BOOK, lesson = LESSON): string {
    const folder = path.join(root, book);
    fs.mkdirSync(folder, { recursive: true });
    const audio = path.join(root, BOOK, 'media', LESSON, 'article.mp3');
    fs.mkdirSync(path.dirname(audio), { recursive: true });
    fs.writeFileSync(audio, 'synthetic-audio');
    const file = packageFile(book, lesson);
    fs.writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
    return file;
}

function setFailingChecks(...ids: string[]) {
    checkState.failingIds = ids;
}

function withoutApproval(value: Record<string, unknown>) {
    const remaining = { ...value };
    delete remaining.approval;
    return remaining;
}

beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'approve-only-approval-'));
    setFailingChecks();
});

afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
});

describe('approval changes only the approval key', () => {
    it('A1 (O-M1, O-M2): keeps meta.program absent when approving a package', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const pkg = syntheticPackage();
        delete (pkg.meta as { program?: string }).program;
        writePackage(pkg);
        store.approvePart(root, BOOK, LESSON, 'text', context(), DATE);

        const output = JSON.parse(fs.readFileSync(packageFile(), 'utf8')) as Record<string, unknown>;
        expect((output.meta as Record<string, unknown>).program).toBeUndefined();
        expect((output.approval as Record<string, { status: string; date?: string }>).text).toEqual({
            status: 'approved',
            date: DATE,
        });
    });

    it('A2 (no named Phase 8 mutant): preserves a non-default meta.program value', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        writePackage(syntheticPackage('reading'));
        store.approvePart(root, BOOK, LESSON, 'text', context(), DATE);

        const output = JSON.parse(fs.readFileSync(packageFile(), 'utf8')) as Record<string, unknown>;
        expect((output.meta as Record<string, unknown>).program).toBe('reading');
    });

    it('A3 (O-M3, O-M5): preserves raw bytes outside approval, key order, indentation, and final newline', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const pkg = syntheticPackage('reading');
        const ordered = Object.fromEntries(Object.entries(pkg).reverse());
        const file = writePackage(ordered);
        const before = fs.readFileSync(file, 'utf8');
        const expectedObject = JSON.parse(before) as Record<string, unknown>;
        (expectedObject.approval as Record<string, unknown>).text = { status: 'approved', date: DATE };
        const expected = `${JSON.stringify(expectedObject, null, 2)}\n`;

        store.approvePart(root, BOOK, LESSON, 'text', context(), DATE);

        const after = fs.readFileSync(file, 'utf8');
        const afterObject = JSON.parse(after) as Record<string, unknown>;
        expect(withoutApproval(afterObject)).toEqual(withoutApproval(expectedObject));
        expect(after).toBe(expected);
        expect(after.endsWith('\n')).toBe(true);
    });

    it('A4 (O-M7): changes the requested approval and retains other approved dates', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const pkg = syntheticPackage('reading');
        for (const part of APPROVAL_PARTS) {
            pkg.approval[part] = { status: 'approved', date: `2026-11-${String(APPROVAL_PARTS.indexOf(part) + 1).padStart(2, '0')}` };
        }
        pkg.approval.text = { status: 'draft' };
        writePackage(pkg);

        const approved = store.approvePart(root, BOOK, LESSON, 'text', context(), DATE);

        expect(approved.approval.text).toEqual({ status: 'approved', date: DATE });
        for (const part of APPROVAL_PARTS.filter((item) => item !== 'text')) {
            expect(approved.approval[part]).toEqual(pkg.approval[part]);
        }
    });

    it('A5 (O-M6, O-M9): skips a package with a failing text check and preserves its bytes', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approveBook).toBe('function');

        setFailingChecks('text');
        const file = writePackage(syntheticPackage('reading'));
        const before = fs.readFileSync(file);

        const result = store.approveBook(root, BOOK, context(), DATE);

        expect(result.approved).toEqual([]);
        expect(result.skipped).toHaveLength(1);
        expect(result.skipped[0].lesson).toBe(LESSON);
        expect(fs.readFileSync(file).equals(before)).toBe(true);
    });

    it('A6 (no named Phase 8 mutant): a second approveBook call changes no bytes', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approveBook).toBe('function');

        const file = writePackage(syntheticPackage('reading'));
        const first = store.approveBook(root, BOOK, context(), DATE);
        const afterFirst = fs.readFileSync(file);
        const second = store.approveBook(root, BOOK, context(), DATE);

        expect(first.approved).toEqual([LESSON]);
        expect(first.skipped).toEqual([]);
        expect(second.approved).toEqual([]);
        expect(second.skipped).toEqual([]);
        expect(fs.readFileSync(file).equals(afterFirst)).toBe(true);
    });

    it('A7 (O-M1, O-M4): preserves every non-approval key, including an unknown sentinel', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const pkg = syntheticPackage('reading');
        const raw = { ...pkg, unknownSentinel: { marker: 'keep-this-value' } };
        const expected = withoutApproval(raw);
        writePackage(raw);

        store.approvePart(root, BOOK, LESSON, 'text', context(), DATE);

        const output = JSON.parse(fs.readFileSync(packageFile(), 'utf8')) as Record<string, unknown>;
        expect(withoutApproval(output)).toEqual(expected);
    });

    it('A8 (O-M8): keeps the approve-all result fields and review-page field use', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approveBook).toBe('function');

        writePackage(syntheticPackage('reading'));
        const result = store.approveBook(root, BOOK, context(), DATE);
        expect(result).toEqual({ approved: [LESSON], skipped: [] });

        const here = path.dirname(fileURLToPath(import.meta.url));
        const route = fs.readFileSync(path.resolve(here, '../app/api/packages/[book]/approve-all/route.ts'), 'utf8');
        const page = fs.readFileSync(path.resolve(here, '../app/review/page.tsx'), 'utf8');
        expect(route).toMatch(/NextResponse\.json\(approveBook\(/);
        expect(page).toMatch(/out\.approved\.length/);
        expect(page).toMatch(/out\.skipped\.length/);
    });

    it('A9 (O-M10): a failed rename leaves the original file bytes unchanged', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const file = writePackage(syntheticPackage('reading'));
        const before = fs.readFileSync(file);
        vi.spyOn(fs, 'renameSync').mockImplementation(() => {
            throw new Error('synthetic rename failure');
        });

        expect(() => store.approvePart(root, BOOK, LESSON, 'text', context(), DATE)).toThrow('synthetic rename failure');
        expect(fs.existsSync(file)).toBe(true);
        expect(fs.readFileSync(file).equals(before)).toBe(true);
    });

    it('A10 (no named Phase 8 mutant): store imports and source contain no network call or environment read', async () => {
        const store = await import('../lib/lesson-package/store');
        expect(typeof store.approvePart).toBe('function');

        const source = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../lib/lesson-package/store.ts'), 'utf8');
        const imports = source.match(/^import .*;$/gm) ?? [];
        expect(imports.join('\n')).not.toMatch(/from ['"](?:node:)?(?:net|http|https)['"]/);
        expect(source).not.toMatch(/\bfetch\s*\(/);
        expect(source).not.toMatch(/\bprocess\.env\b/);
        expect(source).toMatch(/checkPackage\(pkg, contextFor\(ctx, pkg\)\)/);
    });
});
