// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { checkPackage, type PackageCheck, type PackageCheckContext, type PackageReport } from '../lib/lesson-package/checks';
import { fixtureIndex, FIXTURE_PROFILE } from './fixtures/lesson-package-fixture';

/**
 * The Reading question-bank rule (track reading_content_tags_20261127, Phase 2, FR-2.1 to FR-2.5).
 * A Reading package (`meta.program` 'reading', plan Task 2.1) must hold at least 10 multiple-choice,
 * 3 short-answer, and 1 long-answer question; every question carries at least one objective id from
 * the key; every target objective has at least 2 questions. The check reports with level 'fail' and
 * names the package, the question type, the missing count, and the objective in plain words.
 * A Primary package (no `meta.program`) gets no entry from this check (FR-2.4).
 * Red: the check id 'reading-bank' does not exist in checks.ts yet, so every rule test below fails
 * with `missing check 'reading-bank'` (Green Task 2.3).
 */

/** The check id that Green Task 2.3 adds to checks.ts. */
const READING_BANK_CHECK_ID = 'reading-bank';

/** Objective ids that the Red fixtures treat as the key. Both pass the package schema. */
const KNOWN_IDS = new Set(['R17.2', 'R21.2']);

/** A young-prefix id that passes the package schema but is not in the fixture key. */
const UNKNOWN_ID = 'R99.99';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PRIMARY_PACKAGE_FILE = path.join(REPO_ROOT, 'content', 'primary', 'origins-2', 'l01.json');

/** The committed Primary package that the Red fixtures start from. */
function primaryPackage(): LessonPackage {
    return LessonPackageSchema.parse(JSON.parse(fs.readFileSync(PRIMARY_PACKAGE_FILE, 'utf8')) as unknown);
}

/** Marks a cloned package as a Reading package (the Task 2.1 marker; the schema gains it in Green). */
function asReading(pkg: LessonPackage): LessonPackage {
    (pkg.meta as { program?: string }).program = 'reading';
    return pkg;
}

/** The check context of a Red fixture: the fixture key is the known objective set. */
function readingContext(): PackageCheckContext {
    return { index: fixtureIndex, prior: [], profile: FIXTURE_PROFILE, objectiveIds: KNOWN_IDS };
}

function mcq(id: string, n: number, objectives: string[]) {
    return {
        id,
        question: `Reading check MCQ ${n}: what is Pip?`,
        options: ['A puppy', 'A cat', 'A bird', 'A fish'],
        answer: 'A puppy',
        evidence: 'Pip is a puppy.',
        objectives: [...objectives],
    };
}

function saq(id: string, n: number, objectives: string[]) {
    return {
        id,
        question: `Reading check SAQ ${n}: what is the puppy's name?`,
        answer: "The puppy's name is Pip.",
        objectives: [...objectives],
    };
}

function laq(id: string, n: number, objectives: string[]) {
    return {
        id,
        question: `Reading check LAQ ${n}: tell about something soft in your home.`,
        objectives: [...objectives],
    };
}

const POOL = ['R17.2', 'R21.2'];
const deal = (i: number): string[] => [POOL[i % POOL.length]];

/** A bank that satisfies the rule: 10 MCQ, 3 SAQ, 1 LAQ, all tagged, 7 questions per target. */
function passingBank() {
    return {
        mcq: Array.from({ length: 10 }, (_, i) => mcq(`m${i + 1}`, i + 1, deal(i))),
        saq: Array.from({ length: 3 }, (_, i) => saq(`s${i + 1}`, i + 1, deal(i))),
        laq: [laq('l1', 1, deal(1))],
    };
}

const READING_TAGS = {
    targetObjectives: ['R17.2', 'R21.2'],
    supportingObjectives: [],
    glossedNodes: [],
    recycledNodes: [],
};

/** A synthetic Reading package built from the committed Primary package: marker changed, bank rebuilt. */
function passingReading(): LessonPackage {
    const pkg = asReading(primaryPackage());
    pkg.bank = passingBank();
    pkg.tags = { ...READING_TAGS };
    return pkg;
}

/**
 * The reading-bank entry of a report. Fails with the Red reason while the check is missing.
 * @param report The package report.
 * @returns The reading-bank entry.
 */
function readingBank(report: PackageReport): PackageCheck {
    const found = report.checks.find((c) => c.id === READING_BANK_CHECK_ID);
    expect(
        found,
        `missing check '${READING_BANK_CHECK_ID}': the Reading question-bank rule is not in checks.ts yet (Green Task 2.3)`,
    ).toBeDefined();
    return found as PackageCheck;
}

describe('reading question-bank rule', () => {
    it('starts from the committed Primary package, which parses', () => {
        const pkg = primaryPackage();
        expect(pkg.meta.book).toBe('origins-2');
        expect(pkg.bank.mcq.length).toBe(10);
    });

    it('passes a Reading package with 10 MCQ, 3 SAQ, and 1 LAQ, all tagged, 2+ questions per target', () => {
        const entry = readingBank(checkPackage(passingReading(), readingContext()));
        expect(entry.status).toBe('pass');
    });

    it('fails a Reading package with 9 MCQ and names the missing multiple-choice count (FR-2.1)', () => {
        const pkg = passingReading();
        pkg.bank.mcq = pkg.bank.mcq.slice(0, 9);
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        const detail = entry.detail ?? '';
        expect(detail).toContain(pkg.meta.lesson);
        expect(detail).toMatch(/multiple-choice/i);
        expect(detail).toMatch(/missing 1|need 10/);
    });

    it('fails a Reading package with 2 SAQ and names the missing short-answer count (FR-2.1)', () => {
        const pkg = passingReading();
        pkg.bank.saq = pkg.bank.saq.slice(0, 2);
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        const detail = entry.detail ?? '';
        expect(detail).toContain(pkg.meta.lesson);
        expect(detail).toMatch(/short-answer/i);
        expect(detail).toMatch(/missing 1|need 3/);
    });

    it('fails a Reading package with 0 LAQ and names the missing long-answer count (FR-2.1)', () => {
        const pkg = passingReading();
        pkg.bank.laq = [];
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        const detail = entry.detail ?? '';
        expect(detail).toContain(pkg.meta.lesson);
        expect(detail).toMatch(/long-answer/i);
        expect(detail).toMatch(/missing 1|need 1/);
    });

    it('passes a Reading package with 11 MCQ, one more than the minimum (mutant above the edge)', () => {
        const pkg = passingReading();
        pkg.bank.mcq = [...pkg.bank.mcq, mcq('m11', 11, ['R17.2'])];
        expect(readingBank(checkPackage(pkg, readingContext())).status).toBe('pass');
    });

    it('passes a Reading package with 4 SAQ, one more than the minimum (mutant above the edge)', () => {
        const pkg = passingReading();
        pkg.bank.saq = [...pkg.bank.saq, saq('s4', 4, ['R21.2'])];
        expect(readingBank(checkPackage(pkg, readingContext())).status).toBe('pass');
    });

    it('passes a Reading package with 2 LAQ, one more than the minimum (mutant above the edge)', () => {
        const pkg = passingReading();
        pkg.bank.laq = [...pkg.bank.laq, laq('l2', 2, ['R17.2'])];
        expect(readingBank(checkPackage(pkg, readingContext())).status).toBe('pass');
    });

    it('fails a Reading package with a multiple-choice question that carries no objective (FR-2.2)', () => {
        const pkg = passingReading();
        pkg.bank.mcq[2] = mcq('m3', 3, []);
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        expect(entry.detail ?? '').toContain('m3');
    });

    it('fails a Reading package with a short-answer question that carries no objective (FR-2.2 mutant)', () => {
        const pkg = passingReading();
        pkg.bank.saq[1] = saq('s2', 2, []);
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        expect(entry.detail ?? '').toContain('s2');
    });

    it('fails a Reading package whose target objective has only 1 question (FR-2.3)', () => {
        const pkg = passingReading();
        for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = ['R17.2'];
        pkg.bank.laq[0].objectives = ['R21.2'];
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        expect(entry.detail ?? '').toContain('R21.2');
    });

    it('passes a Reading package whose target objective has exactly 2 questions (boundary)', () => {
        const pkg = passingReading();
        for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = ['R17.2'];
        pkg.bank.laq[0].objectives = ['R21.2'];
        pkg.bank.saq[0].objectives = ['R21.2'];
        expect(readingBank(checkPackage(pkg, readingContext())).status).toBe('pass');
    });

    it('fails a Reading package with an objective id that the key does not list (FR-2.2)', () => {
        const pkg = passingReading();
        pkg.bank.mcq[0] = mcq('m1', 1, [UNKNOWN_ID]);
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        expect(entry.detail ?? '').toContain(UNKNOWN_ID);
    });

    it('names the package, the question type, the missing count, and the objective in plain words (FR-2.5)', () => {
        const pkg = passingReading();
        pkg.bank.mcq = pkg.bank.mcq.slice(0, 9);
        for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = ['R17.2'];
        pkg.bank.saq[0].objectives = ['R21.2'];
        const entry = readingBank(checkPackage(pkg, readingContext()));
        expect(entry.status).toBe('fail');
        const detail = entry.detail ?? '';
        expect(detail).toContain(pkg.meta.lesson);
        expect(detail).toMatch(/multiple-choice/i);
        expect(detail).toMatch(/missing \d+|need \d+/);
        expect(detail).toContain('R21.2');
    });

    it('gives a Primary package no entry from this check while a Reading package gets one (FR-2.4)', () => {
        const primaryReport = checkPackage(primaryPackage(), readingContext());
        expect(primaryReport.checks.some((c) => c.id === READING_BANK_CHECK_ID)).toBe(false);
        expect(primaryReport.checks.map((c) => c.id)).toEqual([
            'schema',
            'text',
            'bank-size',
            'mcq-answer',
            'mcq-evidence',
            'bank-level',
            'bank-unique',
            'print-set',
            'glossary',
            'thai',
            'activities',
            'images',
            'image-text',
            'media',
            'tags',
            'tags-coverage',
            'locked',
            'todo',
        ]);
        const readingReport = checkPackage(passingReading(), readingContext());
        expect(readingReport.checks.some((c) => c.id === READING_BANK_CHECK_ID)).toBe(true);
    });
});
