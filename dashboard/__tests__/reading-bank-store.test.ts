// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkPackage, type PackageCheckContext } from '../lib/lesson-package/checks';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { approvePart, readPackageFile } from '../lib/lesson-package/store';
import { fixtureIndex, fixturePackage, FIXTURE_OBJECTIVES, FIXTURE_PROFILE, FIXTURE_SHAPE } from './fixtures/lesson-package-fixture';

const CACHE_ROOT = '/home/daniebo/.cache/p2-green2';
const KNOWN_IDS = new Set(['R17.2', 'R21.2']);
const BOOK = 'test-book';
const LESSON = 't01';
const DATE = '2026-11-27';

let root: string;

/** Builds a valid synthetic Primary package in memory. */
function primaryPackage(): LessonPackage {
    const pkg = LessonPackageSchema.parse(fixturePackage());
    pkg.meta.lesson = LESSON;
    return pkg;
}

/** Marks a cloned package as a Reading package. */
function asReading(pkg: LessonPackage): LessonPackage {
    (pkg.meta as { program?: string }).program = 'reading';
    return pkg;
}

/** The fixture key and bank shape used by the Reading question-bank tests. */
function readingContext(): PackageCheckContext {
    return { index: fixtureIndex, prior: [], profile: FIXTURE_PROFILE, shape: { ...FIXTURE_SHAPE, mcq: 10, saq: 3, laq: 1 }, objectiveIds: KNOWN_IDS };
}

/** The existing Primary fixture context. */
function primaryContext(): PackageCheckContext {
    return { index: fixtureIndex, prior: [], profile: FIXTURE_PROFILE, shape: FIXTURE_SHAPE, objectiveIds: FIXTURE_OBJECTIVES };
}

function mcq(id: string, objectives: string[]) {
    return {
        id,
        question: `Reading store MCQ ${id}: what is Pip?`,
        options: ['A puppy', 'A cat', 'A bird', 'A fish'],
        answer: 'A puppy',
        evidence: 'Pip is a small brown puppy.',
        objectives: [...objectives],
    };
}

function saq(id: string, objectives: string[]) {
    return {
        id,
        question: `Reading store SAQ ${id}: what is the puppy's name?`,
        answer: "The puppy's name is Pip.",
        objectives: [...objectives],
    };
}

function laq(id: string, objectives: string[]) {
    return {
        id,
        question: `Reading store LAQ ${id}: tell about something soft in your home.`,
        objectives: [...objectives],
    };
}

/** Builds a Reading package with 10 MCQ, 3 SAQ, 1 LAQ, and 2 questions per target. */
function passingReading(): LessonPackage {
    const pkg = asReading(primaryPackage());
    const pool = ['R17.2', 'R21.2'];
    const deal = (i: number): string[] => [pool[i % pool.length]];
    pkg.bank = {
        mcq: Array.from({ length: 10 }, (_, i) => mcq(`m${i + 1}`, deal(i))),
        saq: Array.from({ length: 3 }, (_, i) => saq(`s${i + 1}`, deal(i))),
        laq: [laq('l1', deal(1))],
    };
    pkg.tags = { targetObjectives: [...pool], supportingObjectives: [], glossedNodes: [], recycledNodes: [] };
    return pkg;
}

/** Writes one synthetic package below the approved cache root. */
function put(pkg: LessonPackage) {
    fs.mkdirSync(path.join(root, BOOK), { recursive: true });
    fs.writeFileSync(path.join(root, BOOK, `${LESSON}.json`), JSON.stringify(pkg));
}

beforeEach(() => {
    fs.mkdirSync(CACHE_ROOT, { recursive: true });
    root = fs.mkdtempSync(path.join(CACHE_ROOT, 'reading-bank-store-'));
});

afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
});

describe('Reading bank approval', () => {
    it('refuses the bank part when reading-bank is the only failing check', () => {
        const pkg = passingReading();
        for (const question of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) question.objectives = ['R17.2'];
        put(pkg);

        const report = checkPackage(pkg, readingContext());
        expect(report.checks.filter((check) => check.status === 'fail').map((check) => check.id)).toEqual(['reading-bank']);
        expect(() => approvePart(root, BOOK, LESSON, 'bank', readingContext(), DATE)).toThrow('bank: checks fail: reading-bank');
        expect((readPackageFile(root, BOOK, LESSON) as LessonPackage).approval.bank.status).toBe('draft');
    });

    it('approves the bank part for a passing Reading package', () => {
        const pkg = passingReading();
        put(pkg);

        const approved = approvePart(root, BOOK, LESSON, 'bank', readingContext(), DATE);
        expect(approved.approval.bank).toEqual({ status: 'approved', date: DATE });
    });

    it('keeps Primary bank approval unchanged', () => {
        const pkg = primaryPackage();
        put(pkg);

        const report = checkPackage(pkg, primaryContext());
        expect(report.checks.some((check) => check.id === 'reading-bank')).toBe(false);
        const approved = approvePart(root, BOOK, LESSON, 'bank', primaryContext(), DATE);
        expect(approved.approval.bank).toEqual({ status: 'approved', date: DATE });
    });
});
