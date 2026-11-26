// @vitest-environment node
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { describe, it, expect } from 'vitest';
import { READING_KEY_SNAPSHOT_FILE, isAdultObjectiveId, isAllowedObjectiveId } from '../lib/lesson-package/reading-key';
import { LessonPackageSchema, type LessonPackage } from '../lib/lesson-package/schema';
import { fixturePackage } from './fixtures/lesson-package-fixture';

/** Review A round 3 contracts for the reading key snapshot and adult id namespaces. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PINNED_SNAPSHOT = path.join(REPO_ROOT, 'docs', 'content-plans', 'data', READING_KEY_SNAPSHOT_FILE);
const DASHBOARD_SNAPSHOT = path.join(REPO_ROOT, 'dashboard', 'lib', 'lesson-package', READING_KEY_SNAPSHOT_FILE);

interface IdClass {
    label: string;
    id: string;
    adult: boolean;
    allowed: boolean;
    schema: boolean;
}

/** Every input class named by Review A finding F2. */
const ID_CLASSES: IdClass[] = [
    { label: 'young R', id: 'R22.2', adult: false, allowed: true, schema: true },
    { label: 'young L', id: 'L19.1', adult: false, allowed: true, schema: true },
    { label: 'AR in snapshot', id: 'AR22.1', adult: true, allowed: true, schema: true },
    { label: 'AL in snapshot', id: 'AL22.1', adult: true, allowed: true, schema: true },
    { label: 'literal AR', id: 'AR', adult: true, allowed: false, schema: false },
    { label: 'literal AL', id: 'AL', adult: true, allowed: false, schema: false },
    { label: 'AR with letters', id: 'ARjunk', adult: true, allowed: false, schema: false },
    { label: 'AL with letters', id: 'ALjunk', adult: true, allowed: false, schema: false },
    { label: 'AR with digits only', id: 'AR30', adult: true, allowed: false, schema: false },
    { label: 'AL with digits only', id: 'AL1', adult: true, allowed: false, schema: false },
    { label: 'AR not in snapshot', id: 'AR30.99', adult: true, allowed: false, schema: false },
    { label: 'AL not in snapshot', id: 'AL30.99', adult: true, allowed: false, schema: false },
    { label: 'empty', id: '', adult: false, allowed: true, schema: false },
    { label: 'lowercase ar', id: 'ar30.1', adult: false, allowed: true, schema: true },
    { label: 'leading space', id: ' AR30.1', adult: false, allowed: true, schema: true },
    { label: 'trailing space', id: 'AR30.1 ', adult: true, allowed: false, schema: false },
];

/** A parsed fixture package with one target id on the article and every question. */
function tagged(id: string): LessonPackage {
    const pkg = LessonPackageSchema.parse(fixturePackage());
    pkg.tags.targetObjectives = [id];
    pkg.tags.supportingObjectives = [];
    for (const q of [...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq]) q.objectives = [id];
    return pkg;
}

/** The sha256 of one file's exact bytes. */
function sha256(file: string): string {
    return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

describe('reading key dashboard boundary', () => {
    it('keeps the dashboard snapshot byte-identical to the pinned docs snapshot', () => {
        expect(sha256(DASHBOARD_SNAPSHOT)).toBe(sha256(PINNED_SNAPSHOT));
    });
});

describe('reading objective id classes', () => {
    it.each(ID_CLASSES)('$label', ({ id, adult, allowed, schema }) => {
        expect(isAdultObjectiveId(id), id).toBe(adult);
        expect(isAllowedObjectiveId(id), id).toBe(allowed);
        expect(LessonPackageSchema.safeParse(tagged(id)).success, id).toBe(schema);
    });
});
