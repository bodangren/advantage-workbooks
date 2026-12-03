import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
    SCIENCE_APPROVAL_PARTS,
    SciencePackageSchema,
    loadSciencePackage,
    readPackageFile,
} from '../lib/science/package';
import { LessonPackageSchema } from '../lib/lesson-package/schema';
import { fixturePackage } from './fixtures/lesson-package-fixture';
import { SCI_INDICATOR, SCI_LABEL, buildSciencePackage, thaiText } from './fixtures/science-fixtures';
import { expectTypeOf } from 'vitest';
import type { SciencePackage } from '../lib/science/package';

type ParseResult = { success: boolean; error?: { issues: Array<{ path: Array<string | number>; code: string }> } };

function hasIssueAt(result: ParseResult, path: Array<string | number>): boolean {
    if (result.success) return false;
    const issues = result.error?.issues ?? [];
    expect(issues.length).toBeGreaterThan(0);
    return issues.some((issue) => JSON.stringify(issue.path) === JSON.stringify(path));
}

function hasIssueUnder(result: ParseResult, prefix: Array<string | number>): boolean {
    if (result.success) return false;
    return (result.error?.issues ?? []).some((issue) =>
        prefix.every((seg, index) => issue.path[index] === seg),
    );
}

function mutatePackage(fn: (pkg: Record<string, unknown>) => void): ParseResult {
    const pkg = buildSciencePackage();
    fn(pkg);
    return (SciencePackageSchema as z.ZodTypeAny).safeParse(pkg) as ParseResult;
}

function meta(): Record<string, unknown> {
    return (buildSciencePackage()['meta'] as Record<string, unknown>);
}

describe('PS1 control and defaults', () => {
    it('a valid package parses', () => {
        const result = (SciencePackageSchema as z.ZodTypeAny).safeParse(buildSciencePackage());
        expect(result.success).toBe(true);
    });
    it('approval defaults to four draft parts', () => {
        const parsed = (SciencePackageSchema as z.ZodTypeAny).parse(buildSciencePackage()) as {
            approval: Record<string, { status: string }>;
        };
        expect(parsed.approval).toEqual({
            text: { status: 'draft' },
            thai: { status: 'draft' },
            pictures: { status: 'draft' },
            lesson: { status: 'draft' },
        });
    });
    it('approval parts literal holds the four names', () => {
        expect([...(SCIENCE_APPROVAL_PARTS as readonly string[])]).toEqual(['text', 'thai', 'pictures', 'lesson']);
    });
});

describe('PS2 meta', () => {
    it.each(['book', 'lesson_number', 'title', 'grade', 'release_label', 'indicator'])(
        'missing meta key %s fails at its path',
        (key) => {
            const result = mutatePackage((pkg) => {
                delete (pkg['meta'] as Record<string, unknown>)[key];
            });
            expect(result.success).toBe(false);
            expect(hasIssueAt(result, ['meta', key])).toBe(true);
        },
    );
    it.each([0, -1, 1.5, '1'])('bad lesson_number %s fails', (value) => {
        const result = mutatePackage((pkg) => {
            (pkg['meta'] as Record<string, unknown>)['lesson_number'] = value;
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['meta', 'lesson_number'])).toBe(true);
    });
    it('grade 1 and 6 pass', () => {
        for (const grade of [1, 6]) {
            const pkg = buildSciencePackage();
            (pkg['meta'] as Record<string, unknown>)['grade'] = grade;
            expect((SciencePackageSchema as z.ZodTypeAny).safeParse(pkg).success).toBe(true);
        }
    });
    it.each([0, 7, 3.5, '3'])('bad grade %s fails', (value) => {
        const result = mutatePackage((pkg) => {
            (pkg['meta'] as Record<string, unknown>)['grade'] = value;
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['meta', 'grade'])).toBe(true);
    });
    it.each(['Bad Book', 'book with space', 'Book'])('bad book %s fails', (value) => {
        const result = mutatePackage((pkg) => {
            (pkg['meta'] as Record<string, unknown>)['book'] = value;
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['meta', 'book'])).toBe(true);
    });
    it('empty and Thai titles fail at meta title', () => {
        for (const value of ['', '   ', `Title ${thaiText(0x0e01)}`]) {
            const result = mutatePackage((pkg) => {
                (pkg['meta'] as Record<string, unknown>)['title'] = value;
            });
            expect(result.success).toBe(false);
            expect(hasIssueAt(result, ['meta', 'title'])).toBe(true);
        }
    });
    it('unknown key under meta fails under meta', () => {
        const result = mutatePackage((pkg) => {
            (pkg['meta'] as Record<string, unknown>)['extra'] = 'x';
        });
        expect(result.success).toBe(false);
        expect(hasIssueUnder(result, ['meta'])).toBe(true);
    });
    it('bad indicator fails at meta indicator', () => {
        const result = mutatePackage((pkg) => {
            (pkg['meta'] as Record<string, unknown>)['indicator'] = 'bad-id';
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['meta', 'indicator'])).toBe(true);
    });
});

describe('PS3 release pin', () => {
    it.each(['label', 'knowledge_space_sha256'])('missing release key %s fails', (key) => {
        const result = mutatePackage((pkg) => {
            delete (pkg['release'] as Record<string, unknown>)[key];
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['release', key])).toBe(true);
    });
    it.each(['a'.repeat(63), 'a'.repeat(65), 'A'.repeat(64), `${'a'.repeat(63)}g`])(
        'bad sha256 fails',
        (value) => {
            const result = mutatePackage((pkg) => {
                (pkg['release'] as Record<string, unknown>)['knowledge_space_sha256'] = value;
            });
            expect(result.success).toBe(false);
            expect(hasIssueAt(result, ['release', 'knowledge_space_sha256'])).toBe(true);
        },
    );
    it('bad label fails', () => {
        const result = mutatePackage((pkg) => {
            (pkg['release'] as Record<string, unknown>)['label'] = 'Bad Label';
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['release', 'label'])).toBe(true);
    });
    it('unknown key under release fails', () => {
        const result = mutatePackage((pkg) => {
            (pkg['release'] as Record<string, unknown>)['extra'] = 1;
        });
        expect(result.success).toBe(false);
        expect(hasIssueUnder(result, ['release'])).toBe(true);
    });
});

describe('PS4 approval', () => {
    it('partial approval keeps other parts in draft', () => {
        const pkg = buildSciencePackage();
        pkg['approval'] = { text: { status: 'approved', date: '2099-01-01' } };
        const parsed = (SciencePackageSchema as z.ZodTypeAny).parse(pkg) as {
            approval: Record<string, { status: string }>;
        };
        expect(parsed.approval['text']).toEqual({ status: 'approved', date: '2099-01-01' });
        expect(parsed.approval['thai']).toEqual({ status: 'draft' });
        expect(parsed.approval['pictures']).toEqual({ status: 'draft' });
        expect(parsed.approval['lesson']).toEqual({ status: 'draft' });
    });
    it('bad status fails at its part path', () => {
        const result = mutatePackage((pkg) => {
            pkg['approval'] = { text: { status: 'done' } };
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['approval', 'text', 'status'])).toBe(true);
    });
    it('unknown part fails', () => {
        const result = mutatePackage((pkg) => {
            pkg['approval'] = { print: { status: 'draft' } };
        });
        expect(result.success).toBe(false);
        expect(hasIssueUnder(result, ['approval'])).toBe(true);
    });
    it('unknown key in a part fails', () => {
        const result = mutatePackage((pkg) => {
            pkg['approval'] = { text: { status: 'draft', extra: 1 } };
        });
        expect(result.success).toBe(false);
        expect(hasIssueUnder(result, ['approval', 'text'])).toBe(true);
    });
});

describe('PS5 wrapping', () => {
    it('dangling answer reference fails at the leaf', () => {
        const result = mutatePackage((pkg) => {
            const steps = (pkg['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
            const questions = (steps[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
            questions[0]['answer_option_id'] = 'zz';
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['lesson', 'steps', 6, 'questions', 0, 'answer_option_id'])).toBe(true);
    });
    it('missing lesson fails at lesson', () => {
        const result = mutatePackage((pkg) => {
            delete pkg['lesson'];
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['lesson'])).toBe(true);
    });
    it('version 2 fails at version', () => {
        const result = mutatePackage((pkg) => {
            pkg['version'] = 2;
        });
        expect(result.success).toBe(false);
        expect(hasIssueAt(result, ['version'])).toBe(true);
    });
    it('unknown top-level key fails', () => {
        const result = mutatePackage((pkg) => {
            pkg['extra'] = 1;
        });
        expect(result.success).toBe(false);
        expect(hasIssueUnder(result, [])).toBe(true);
    });
});

describe('PS6 cross-shape', () => {
    it('Primary package schema rejects the Science package', () => {
        const result = (LessonPackageSchema as z.ZodTypeAny).safeParse(buildSciencePackage());
        expect(result.success).toBe(false);
    });
    it('Science schema rejects the Primary fixture', () => {
        const result = (SciencePackageSchema as z.ZodTypeAny).safeParse(fixturePackage());
        expect(result.success).toBe(false);
    });
});

describe('PS7 loader', () => {
    it('loads a good file and reads the raw value', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'pkg.json');
            const pkg = buildSciencePackage();
            fs.writeFileSync(file, JSON.stringify(pkg));
            const loaded = loadSciencePackage(file) as Record<string, unknown>;
            expect((loaded['meta'] as Record<string, unknown>)['book']).toBe('science-p3-synthetic');
            const raw = readPackageFile(file) as Record<string, unknown>;
            expect(raw['version']).toBe(1);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('missing path gives missing_file', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'absent.json');
            try {
                readPackageFile(file);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('missing_file');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('directory gives bad_file', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            try {
                readPackageFile(dir);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('bad_file');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('oversize file gives bad_file', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'big.json');
            fs.writeFileSync(file, `{"k":"${'a'.repeat(2 * 1024 * 1024)}"}`);
            try {
                readPackageFile(file);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('bad_file');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('invalid JSON gives bad_json', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'bad.json');
            fs.writeFileSync(file, '{oops');
            try {
                readPackageFile(file);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('bad_json');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it.each(['array', 'null', 'number'])('bad root %s gives bad_package', (kind) => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'root.json');
            const value = kind === 'array' ? [] : kind === 'null' ? null : 42;
            fs.writeFileSync(file, JSON.stringify(value));
            try {
                loadSciencePackage(file);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('bad_package');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('schema-invalid package gives bad_package', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'invalid.json');
            const pkg = buildSciencePackage();
            delete (pkg['meta'] as Record<string, unknown>)['book'];
            fs.writeFileSync(file, JSON.stringify(pkg));
            try {
                loadSciencePackage(file);
                expect.unreachable();
            } catch (error) {
                expect((error as { kind: string }).kind).toBe('bad_package');
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('error message hides the field value', () => {
        const marker = 'qxqzxmarkerqxqzx';
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-pkg-'));
        try {
            const file = path.join(dir, 'marker.json');
            const pkg = buildSciencePackage();
            (pkg['meta'] as Record<string, unknown>)['grade'] = marker;
            fs.writeFileSync(file, JSON.stringify(pkg));
            try {
                loadSciencePackage(file);
                expect.unreachable();
            } catch (error) {
                expect(String((error as Error).message)).not.toContain(marker);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});

describe('PS8 type export', () => {
    it('SciencePackage matches the schema inference', () => {
        expectTypeOf<SciencePackage['version']>().toEqualTypeOf<1>();
        expect(SCI_INDICATOR).toBe('sci.test.indicator.x.p3.1');
        expect(SCI_LABEL).toBe('sci-test-20990101-r01');
        expect(meta()['book']).toBe('science-p3-synthetic');
    });
});
