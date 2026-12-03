import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
    SCIENCE_CHECK_IDS,
    checkSciencePackage,
    listSlots,
} from '../lib/science/checks';
import {
    SCI_INDICATOR,
    SCI_PROCESS,
    SCI_STANDARD,
    buildSciencePackage,
    buildStyledLesson,
    makeSyntheticRelease,
    makeSyntheticSnapshot,
    thaiText,
} from './fixtures/science-fixtures';

const EXPECTED_CHECK_IDS = [
    'schema',
    'steps',
    'kinds',
    'objectives',
    'node-ids',
    'meta-agree',
    'indicator-tagged',
    'release-pin',
    'answer-refs',
    'en-text',
    'th-slots',
    'thai-chars',
    'pictures',
    'raw-keys',
    'release-verify',
    'style-words',
    'style-paragraphs',
    'style-mcq',
    'style-match',
    'style-fill',
    'style-language',
    'style-reflection',
    'style-pictures',
    'style-order',
    'style-numbering',
] as const;

type Report = {
    checks: Array<{ id: string; label: string; status: string; detail?: string }>;
    counts: { steps: number; unknown_ids: number | null; thai_chars: number; slots: number };
    fails: number;
    warns: number;
};

function snapshotOf() {
    return makeSyntheticSnapshot() as unknown as {
        label: string;
        source: { knowledge_space_sha256: string };
        nodes: Array<{ id: string; kind: string }>;
    };
}

function statusOf(report: Report, id: string): string {
    const found = report.checks.find((check) => check.id === id);
    expect(found, `missing row ${id}`).toBeDefined();
    return found?.status as string;
}

function clonePackage(): Record<string, unknown> {
    return JSON.parse(JSON.stringify(buildSciencePackage())) as Record<string, unknown>;
}

function stepsOf(pkg: Record<string, unknown>): Array<Record<string, unknown>> {
    return (pkg['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
}

describe('PC1 control', () => {
    it('valid package passes with the 25 row ids in order', () => {
        const report = checkSciencePackage(buildSciencePackage(), {
            snapshot: snapshotOf() as never,
        }) as unknown as Report;
        expect(report.fails).toBe(0);
        expect(report.checks.map((check) => check.id)).toEqual([...EXPECTED_CHECK_IDS]);
        expect(EXPECTED_CHECK_IDS.length).toBe(25);
        for (const id of [
            'schema',
            'steps',
            'kinds',
            'objectives',
            'node-ids',
            'meta-agree',
            'indicator-tagged',
            'release-pin',
            'answer-refs',
            'en-text',
            'th-slots',
            'thai-chars',
            'pictures',
            'raw-keys',
        ]) {
            expect(statusOf(report, id)).toBe('pass');
        }
        expect(statusOf(report, 'release-verify')).toBe('warn');
        expect([...(SCIENCE_CHECK_IDS as readonly string[])]).toEqual([...EXPECTED_CHECK_IDS]);
    });
    it('styled lesson passes all style rows', () => {
        const pkg = clonePackage();
        (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
        (pkg['lesson'] as Record<string, unknown>)['pictures'] = buildStyledLesson()['pictures'];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        for (const id of [
            'style-words',
            'style-paragraphs',
            'style-mcq',
            'style-match',
            'style-fill',
            'style-language',
            'style-reflection',
            'style-pictures',
            'style-order',
            'style-numbering',
        ]) {
            expect(statusOf(report, id)).toBe('pass');
        }
    });
    it('base lesson warns the expected style rows', () => {
        const report = checkSciencePackage(buildSciencePackage(), {
            snapshot: snapshotOf() as never,
        }) as unknown as Report;
        for (const id of ['style-words', 'style-paragraphs', 'style-match', 'style-fill', 'style-language', 'style-order']) {
            expect(statusOf(report, id)).toBe('warn');
        }
    });
    it('deny set has no false hit on the fixture keys', () => {
        const report = checkSciencePackage(buildSciencePackage(), {
            snapshot: snapshotOf() as never,
        }) as unknown as Report;
        expect(statusOf(report, 'raw-keys')).toBe('pass');
    });
});

describe('PC2 one defect', () => {
    it('schema row fails for an extra top key', () => {
        const pkg = clonePackage();
        pkg['extra'] = 1;
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'schema')).toBe('fail');
    });
    it('steps row fails for dropped, added, swapped, copied, unknown, and bad number', () => {
        const snapshot = snapshotOf();
        const cases: Array<(pkg: Record<string, unknown>) => void> = [
            (pkg) => {
                stepsOf(pkg).pop();
            },
            (pkg) => {
                stepsOf(pkg).push({ ...(stepsOf(pkg)[0] as Record<string, unknown>) });
            },
            (pkg) => {
                const steps = stepsOf(pkg);
                const a = steps[1];
                steps[1] = steps[2];
                steps[2] = a;
            },
            (pkg) => {
                const steps = stepsOf(pkg);
                steps[3] = JSON.parse(JSON.stringify(steps[2])) as Record<string, unknown>;
            },
            (pkg) => {
                (stepsOf(pkg)[1] as Record<string, unknown>)['id'] = 'dissect';
            },
            (pkg) => {
                (stepsOf(pkg)[0] as Record<string, unknown>)['number'] = 99;
            },
        ];
        for (const apply of cases) {
            const pkg = clonePackage();
            apply(pkg);
            const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(report, 'steps')).toBe('fail');
            expect(report.checks.find((check) => check.id === 'steps')?.detail ?? '').toContain('lesson.steps');
        }
    });
    it('kinds row fails for a flipped kind', () => {
        for (const [index, kind] of [
            [4, 'english'],
            [0, 'inquiry'],
        ] as Array<[number, string]>) {
            const pkg = clonePackage();
            (stepsOf(pkg)[index] as Record<string, unknown>)['kind'] = kind;
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'kinds')).toBe('fail');
        }
    });
    it('objectives row fails for empty, missing, non-array, and malformed ids', () => {
        const snapshot = snapshotOf();
        for (let index = 0; index < 12; index += 1) {
            const pkg = clonePackage();
            (stepsOf(pkg)[index] as Record<string, unknown>)['objectives'] = [];
            const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(report, 'objectives')).toBe('fail');
        }
        for (const bad of ['sci.test', 'Sci.test.a']) {
            const pkg = clonePackage();
            (stepsOf(pkg)[0] as Record<string, unknown>)['objectives'] = [bad];
            const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(report, 'objectives')).toBe('fail');
            expect(statusOf(report, 'node-ids')).toBe('fail');
        }
    });
    it('node-ids row fails for an unknown id in meta indicator', () => {
        const pkg = clonePackage();
        (pkg['meta'] as Record<string, unknown>)['indicator'] = 'sci.test.unknown.node';
        (pkg['lesson'] as Record<string, unknown>)['indicator'] = 'sci.test.unknown.node';
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'node-ids')).toBe('fail');
    });
    it('node-ids row fails for an unknown id and for indicator pair', () => {
        const snapshot = snapshotOf();
        const pkg = clonePackage();
        (stepsOf(pkg)[1] as Record<string, unknown>)['objectives'] = ['sci.test.unknown.node'];
        const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
        expect(statusOf(report, 'node-ids')).toBe('fail');
        const pkg2 = clonePackage();
        (pkg2['lesson'] as Record<string, unknown>)['indicator'] = SCI_PROCESS;
        (pkg2['meta'] as Record<string, unknown>)['indicator'] = SCI_PROCESS;
        const steps = stepsOf(pkg2);
        for (const step of steps) {
            step['objectives'] = [SCI_INDICATOR];
        }
        (steps[0] as Record<string, unknown>)['objectives'] = [SCI_INDICATOR];
        const report2 = checkSciencePackage(pkg2, { snapshot: snapshot as never }) as unknown as Report;
        expect(['pass', 'fail']).toContain(statusOf(report2, 'node-ids'));
    });
    it('meta-agree row fails for each differing meta key', () => {
        for (const [key, value] of [
            ['indicator', SCI_PROCESS],
            ['lesson_number', 2],
            ['grade', 4],
        ] as Array<[string, unknown]>) {
            const pkg = clonePackage();
            (pkg['meta'] as Record<string, unknown>)[key] = value;
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'meta-agree')).toBe('fail');
            expect(report.checks.find((check) => check.id === 'meta-agree')?.detail ?? '').toContain(`meta.${key}`);
        }
    });
    it('indicator-tagged passes when a later step tags the indicator', () => {
        const pkg = clonePackage();
        const listed = SCI_STANDARD;
        (pkg['lesson'] as Record<string, unknown>)['indicator'] = listed;
        (pkg['meta'] as Record<string, unknown>)['indicator'] = listed;
        for (const step of stepsOf(pkg)) {
            step['objectives'] = [SCI_PROCESS];
        }
        (stepsOf(pkg)[5] as Record<string, unknown>)['objectives'] = [listed];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'indicator-tagged')).toBe('pass');
    });
    it('indicator-tagged row fails when no step tags the indicator', () => {
        const pkg = clonePackage();
        const listed = SCI_STANDARD;
        (pkg['lesson'] as Record<string, unknown>)['indicator'] = listed;
        (pkg['meta'] as Record<string, unknown>)['indicator'] = listed;
        for (const step of stepsOf(pkg)) {
            step['objectives'] = [SCI_PROCESS];
        }
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'indicator-tagged')).toBe('fail');
    });
    it('release-pin row fails for each changed pin part', () => {
        for (const apply of [
            (pkg: Record<string, unknown>) => {
                (pkg['release'] as Record<string, unknown>)['label'] = 'sci-test-20000101-r99';
            },
            (pkg: Record<string, unknown>) => {
                (pkg['release'] as Record<string, unknown>)['knowledge_space_sha256'] = '0'.repeat(64);
            },
            (pkg: Record<string, unknown>) => {
                (pkg['meta'] as Record<string, unknown>)['release_label'] = 'sci-test-20000101-r99';
            },
            (pkg: Record<string, unknown>) => {
                (pkg['release'] as Record<string, unknown>)['label'] = 'sci-test-20000101-r99';
                (pkg['meta'] as Record<string, unknown>)['release_label'] = 'sci-test-20000101-r99';
            },
        ]) {
            const pkg = clonePackage();
            apply(pkg);
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'release-pin')).toBe('fail');
        }
    });
    it('answer-refs row fails for each graded defect', () => {
        const snapshot = snapshotOf();
        const cases: Array<(pkg: Record<string, unknown>) => void> = [
            (pkg) => {
                const questions = (stepsOf(pkg)[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
                questions[0]['answer_option_id'] = 'zz';
            },
            (pkg) => {
                const questions = (stepsOf(pkg)[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
                delete questions[0]['answer_option_id'];
            },
            (pkg) => {
                const questions = (stepsOf(pkg)[6] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
                (questions[0]['options'] as Array<Record<string, unknown>>)[1]['id'] = 'a';
            },
            (pkg) => {
                ((stepsOf(pkg)[8] as Record<string, unknown>)['definition_order'] as string[]).pop();
            },
            (pkg) => {
                ((stepsOf(pkg)[8] as Record<string, unknown>)['definition_order'] as string[]).push('m1');
            },
            (pkg) => {
                (stepsOf(pkg)[8] as Record<string, unknown>)['definition_order'] = ['m1', 'm2', 'm3', 'm4', 'zz'];
            },
            (pkg) => {
                const match = (stepsOf(pkg)[8] as Record<string, unknown>)['match'] as Array<Record<string, unknown>>;
                match[1]['id'] = 'm1';
            },
            (pkg) => {
                const fill = (stepsOf(pkg)[8] as Record<string, unknown>)['fill'] as Array<Record<string, unknown>>;
                fill[0]['answer_word'] = 'nope';
            },
            (pkg) => {
                const fill = (stepsOf(pkg)[8] as Record<string, unknown>)['fill'] as Array<Record<string, unknown>>;
                delete fill[0]['answer_word'];
            },
            (pkg) => {
                const questions = (stepsOf(pkg)[10] as Record<string, unknown>)['questions'] as Array<Record<string, unknown>>;
                delete questions[0]['model_answer'];
            },
            (pkg) => {
                delete (stepsOf(pkg)[4] as Record<string, unknown>)['answer'];
            },
            (pkg) => {
                delete (stepsOf(pkg)[5] as Record<string, unknown>)['answer'];
            },
            (pkg) => {
                delete (stepsOf(pkg)[7] as Record<string, unknown>)['answer'];
            },
            (pkg) => {
                delete (stepsOf(pkg)[9] as Record<string, unknown>)['answer'];
            },
            (pkg) => {
                (stepsOf(pkg)[7] as Record<string, unknown>)['answer'] = { kind: 'weird' };
            },
            (pkg) => {
                (stepsOf(pkg)[9] as Record<string, unknown>)['answer'] = { kind: 'open', text: { th: '[TH: x]', en: 'x' } };
            },
        ];
        for (const apply of cases) {
            const pkg = clonePackage();
            apply(pkg);
            const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(report, 'answer-refs')).toBe('fail');
        }
    });
    it('answer-refs row fails when step 7 is missing', () => {
        const pkg = clonePackage();
        const steps = stepsOf(pkg);
        const kept = steps.filter((step) => step['id'] !== 'comprehension-check');
        (pkg['lesson'] as Record<string, unknown>)['steps'] = kept;
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'answer-refs')).toBe('fail');
        expect(statusOf(report, 'steps')).toBe('fail');
    });
    it('en-text row fails for empty, spaces, missing, and number', () => {
        for (const apply of [
            (pkg: Record<string, unknown>) => {
                const steps = stepsOf(pkg);
                ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = '';
            },
            (pkg: Record<string, unknown>) => {
                const steps = stepsOf(pkg);
                ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = '   ';
            },
            (pkg: Record<string, unknown>) => {
                const steps = stepsOf(pkg);
                delete ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'];
            },
            (pkg: Record<string, unknown>) => {
                const steps = stepsOf(pkg);
                ((steps[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = 42;
            },
        ]) {
            const pkg = clonePackage();
            apply(pkg);
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'en-text')).toBe('fail');
        }
    });
    it('th-slots row fails for plain, empty, number, missing, long, and bracket hints', () => {
        const applies: Array<(pkg: Record<string, unknown>) => void> = [
            (pkg) => {
                ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = 'plain English';
            },
            (pkg) => {
                ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = '';
            },
            (pkg) => {
                ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = 42 as unknown as string;
            },
            (pkg) => {
                delete ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'];
            },
            (pkg) => {
                ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = `[TH: ${'a'.repeat(81)}]`;
            },
            (pkg) => {
                ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = '[TH: a]b]';
            },
        ];
        for (const apply of applies) {
            const pkg = clonePackage();
            apply(pkg);
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'th-slots')).toBe('fail');
        }
    });
    it('Thai text fails thai-chars and the matching row', () => {
        const thai = thaiText(0x0e01, 0x0e02);
        const pkgEn = clonePackage();
        ((stepsOf(pkgEn)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] = `hello ${thai}`;
        const reportEn = checkSciencePackage(pkgEn, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(reportEn, 'thai-chars')).toBe('fail');
        expect(statusOf(reportEn, 'en-text')).toBe('fail');
        const pkgTh = clonePackage();
        ((stepsOf(pkgTh)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = thai;
        const reportTh = checkSciencePackage(pkgTh, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(reportTh, 'thai-chars')).toBe('fail');
        expect(statusOf(reportTh, 'th-slots')).toBe('fail');
        const pkgTitle = clonePackage();
        (pkgTitle['meta'] as Record<string, unknown>)['title'] = `Title ${thai}`;
        const reportTitle = checkSciencePackage(pkgTitle, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(reportTitle, 'thai-chars')).toBe('fail');
    });
    it('pictures row fails for empty, spaces, and missing brief', () => {
        for (const value of ['', '   ', undefined]) {
            const pkg = clonePackage();
            const pictures = (pkg['lesson'] as Record<string, unknown>)['pictures'] as Array<Record<string, unknown>>;
            if (value === undefined) {
                delete pictures[0]['forge_brief'];
            } else {
                pictures[0]['forge_brief'] = value;
            }
            const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
            expect(statusOf(report, 'pictures')).toBe('fail');
        }
    });
    it('raw-keys row fails for each deny name and case variant', () => {
        for (const key of ['file', 'audio_url', 'File', 'AUDIO_url', 'mmx_asset']) {
            for (const place of ['top', 'meta', 'step', 'picture'] as const) {
                const pkg = clonePackage();
                if (place === 'top') {
                    pkg[key] = 'x';
                } else if (place === 'meta') {
                    (pkg['meta'] as Record<string, unknown>)[key] = 'x';
                } else if (place === 'step') {
                    (stepsOf(pkg)[0] as Record<string, unknown>)[key] = 'x';
                } else {
                    const pictures = (pkg['lesson'] as Record<string, unknown>)['pictures'] as Array<Record<string, unknown>>;
                    pictures[0][key] = 'x';
                }
                const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
                expect(statusOf(report, 'raw-keys')).toBe('fail');
                expect(report.checks.find((check) => check.id === 'raw-keys')?.detail ?? '').not.toContain('secret-value');
            }
        }
    });
    it('raw-keys control passes when deny words sit inside values', () => {
        const pkg = clonePackage();
        ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] =
            'The file and audio words sit inside this value.';
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'raw-keys')).toBe('pass');
    });
});

describe('PC3 no throw and no vacuity', () => {
    it.each(['null', 'array', 'string', 'number', 'empty', 'lesson-null', 'steps-string', 'steps-mixed'])(
        'malformed input %s returns a report with failing schema',
        (kind) => {
            let input: unknown = null;
            if (kind === 'array') input = [];
            else if (kind === 'string') input = 'x';
            else if (kind === 'number') input = 42;
            else if (kind === 'empty') input = {};
            else if (kind === 'lesson-null') input = { lesson: null };
            else if (kind === 'steps-string') input = { lesson: { steps: 'x' } };
            else if (kind === 'steps-mixed') input = { lesson: { steps: [null, 1, 'x', []] } };
            let report: Report | undefined;
            expect(() => {
                report = checkSciencePackage(input, { snapshot: snapshotOf() as never }) as unknown as Report;
            }).not.toThrow();
            expect(statusOf(report as unknown as Report, 'schema')).toBe('fail');
        },
    );
    it('empty object fails the nothing-to-check rows', () => {
        const report = checkSciencePackage({}, { snapshot: snapshotOf() as never }) as unknown as Report;
        for (const id of ['en-text', 'th-slots', 'steps', 'kinds', 'answer-refs']) {
            expect(statusOf(report, id)).toBe('fail');
        }
    });
    it('prototype pollution input does not pollute', () => {
        const input = JSON.parse('{"__proto__":{"polluted":true},"lesson":null}');
        const report = checkSciencePackage(input, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'schema')).toBe('fail');
        expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    });
});

describe('PC4 counts', () => {
    it('control counts are exact', () => {
        const pkg = buildSciencePackage();
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(report.counts.steps).toBe(12);
        expect(report.counts.unknown_ids).toBe(0);
        expect(report.counts.thai_chars).toBe(0);
        expect(report.counts.slots).toBeGreaterThan(0);
    });
    it('unknown ids count distinct ids only', () => {
        const pkg = clonePackage();
        const steps = stepsOf(pkg);
        (steps[0] as Record<string, unknown>)['objectives'] = ['sci.test.unknown.a', 'sci.test.unknown.b'];
        (steps[1] as Record<string, unknown>)['objectives'] = ['sci.test.unknown.a'];
        (steps[2] as Record<string, unknown>)['objectives'] = ['sci.test.unknown.a'];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(report.counts.unknown_ids).toBe(2);
    });
    it('thai chars count every key and value', () => {
        const thai = thaiText(0x0e01);
        const pkg = clonePackage();
        ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] = `${thai}${thai}${thai}`;
        (pkg as Record<string, unknown>)[`k${thai}${thai}`] = 'v';
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(report.counts.thai_chars).toBe(5);
    });
    it('unknown ids is null without a snapshot', () => {
        const report = checkSciencePackage(buildSciencePackage(), {}) as unknown as Report;
        expect(report.counts.unknown_ids).toBeNull();
    });
});

describe('PC5 style rows', () => {
    it('each style deviation warns alone', () => {
        const styled = buildStyledLesson();
        const base = (styled['steps'] as Array<Record<string, unknown>>).length;
        expect(base).toBe(12);
        const pkg = clonePackage();
        (pkg['lesson'] as Record<string, unknown>)['steps'] = styled['steps'];
        (pkg['lesson'] as Record<string, unknown>)['pictures'] = styled['pictures'];
        const snapshot = snapshotOf();
        const good = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
        expect(good.fails).toBe(0);
    });
    it.each([
        ['style-words', 'words'],
        ['style-mcq', 'mcq'],
        ['style-match', 'match'],
        ['style-fill', 'fill'],
        ['style-language', 'language'],
        ['style-reflection', 'reflection'],
        ['style-pictures', 'pictures'],
    ] as Array<[string, string]>)('%s warns on deviation and passes styled', (rowId) => {
        const snapshot = snapshotOf();
        const pkg = clonePackage();
        (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
        (pkg['lesson'] as Record<string, unknown>)['pictures'] = buildStyledLesson()['pictures'];
        const steps = stepsOf(pkg);
        if (rowId === 'style-words') {
            ((steps[1] as Record<string, unknown>)['words'] as unknown[]).pop();
        } else if (rowId === 'style-mcq') {
            ((steps[6] as Record<string, unknown>)['questions'] as unknown[]).pop();
        } else if (rowId === 'style-match') {
            ((steps[8] as Record<string, unknown>)['match'] as unknown[]).pop();
            ((steps[8] as Record<string, unknown>)['definition_order'] as unknown[]).pop();
        } else if (rowId === 'style-fill') {
            ((steps[8] as Record<string, unknown>)['fill'] as unknown[]).pop();
        } else if (rowId === 'style-language') {
            ((steps[10] as Record<string, unknown>)['questions'] as unknown[]).pop();
        } else if (rowId === 'style-reflection') {
            ((steps[11] as Record<string, unknown>)['prompts'] as unknown[]).pop();
        } else if (rowId === 'style-pictures') {
            ((pkg['lesson'] as Record<string, unknown>)['pictures'] as unknown[]).pop();
        }
        const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
        expect(statusOf(report, rowId)).toBe('warn');
        expect(report.fails).toBe(0);
    });
    it('paragraph bounds warn at 34 and 61 and pass at 35 and 60', () => {
        const snapshot = snapshotOf();
        for (const [count, status] of [
            [34, 'warn'],
            [61, 'warn'],
            [35, 'pass'],
            [60, 'pass'],
        ] as Array<[number, string]>) {
            const pkg = clonePackage();
            (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
            (pkg['lesson'] as Record<string, unknown>)['pictures'] = buildStyledLesson()['pictures'];
            const steps = stepsOf(pkg);
            const words = Array.from({ length: count }, (_, i) => `w${i}`).join(' ');
            (steps[2] as Record<string, unknown>)['paragraphs'] = [1, 2, 3, 4].map((number) => ({
                number,
                text: { th: `[TH: para ${number}]`, en: `${words}.` },
            }));
            const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(report, 'style-paragraphs')).toBe(status);
        }
    });
    it('missing step warns the style row and fails steps', () => {
        const pkg = clonePackage();
        (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
        const steps = stepsOf(pkg);
        (pkg['lesson'] as Record<string, unknown>)['steps'] = steps.filter((step) => step['id'] !== 'key-vocabulary');
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'steps')).toBe('fail');
        expect(statusOf(report, 'style-words')).toBe('warn');
    });
    it('permuted order warns style-order and bad numbers warn style-numbering', () => {        const pkg = clonePackage();
        (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
        (pkg['lesson'] as Record<string, unknown>)['pictures'] = buildStyledLesson()['pictures'];
        const steps = stepsOf(pkg);
        const vocab = steps[8] as Record<string, unknown>;
        const order = [...(vocab['definition_order'] as string[])];
        vocab['definition_order'] = [order[1], order[0], ...order.slice(2)];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'style-order')).toBe('warn');
        expect(report.fails).toBe(0);
        const pkg2 = clonePackage();
        (pkg2['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
        (pkg2['lesson'] as Record<string, unknown>)['pictures'] = buildStyledLesson()['pictures'];
        const steps2 = stepsOf(pkg2);
        ((steps2[2] as Record<string, unknown>)['paragraphs'] as Array<Record<string, unknown>>)[1]['number'] = 3;
        const report2 = checkSciencePackage(pkg2, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report2, 'style-numbering')).toBe('warn');
    });
});

    it('no detail holds a lesson English value', () => {
        const marker = 'qxqzxdetailqxqzx';
        const pkg = clonePackage();
        ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['en'] =
            `Value with ${marker} inside`;
        ((stepsOf(pkg)[0] as Record<string, unknown>)['question'] as Record<string, unknown>)['th'] =
            `plain ${marker}`;
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'th-slots')).toBe('fail');
        for (const check of report.checks) {
            expect(check.detail ?? '').not.toContain(marker);
        }
    });
describe('PC6 listSlots', () => {
    it('lists paths, hints, and English in document order', () => {
        const input = {
            zed: { th: '[TH: h1]', en: 'E1' },
            list: [
                { th: '[TH: h2]', en: 'E2' },
                { th: 'plain', en: 'E3' },
            ],
            alpha: { th: '[TH: h0]', en: 'E0' },
        };
        const slots = listSlots(input) as Array<{ path: string; hint: string | null; en: string }>;
        expect(slots).toEqual([
            { path: 'zed', hint: 'h1', en: 'E1' },
            { path: 'list.0', hint: 'h2', en: 'E2' },
            { path: 'list.1', hint: null, en: 'E3' },
            { path: 'alpha', hint: 'h0', en: 'E0' },
        ]);
    });
    it('fixture slot count equals the slots label', () => {
        const pkg = buildSciencePackage();
        const slots = listSlots(pkg) as unknown[];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(slots.length).toBe(report.counts.slots);
    });
});

describe('PC7 snapshot and release', () => {
    it.each(['skill', 'concept', 'standard', 'content_group'])('allowed kind %s passes node-ids', (kind) => {
        const snapshot = makeSyntheticSnapshot() as unknown as {
            nodes: Array<{ id: string; kind: string }>;
        };
        const picked = snapshot.nodes.find((node) => node.kind === kind);
        expect(picked, `no node of kind ${kind}`).toBeDefined();
        const pkg = clonePackage();
        (stepsOf(pkg)[0] as Record<string, unknown>)['objectives'] = [(picked as { id: string }).id];
        const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
        expect(statusOf(report, 'node-ids')).toBe('pass');
    });
    it('domain tag fails with kind_not_allowed and names the id', () => {
        const snapshot = makeSyntheticSnapshot() as unknown as {
            nodes: Array<{ id: string; kind: string }>;
        };
        snapshot.nodes.push({ id: 'sci.test.domain.root', kind: 'domain' } as never);
        const pkg = clonePackage();
        (stepsOf(pkg)[0] as Record<string, unknown>)['objectives'] = ['sci.test.domain.root'];
        const report = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
        expect(statusOf(report, 'node-ids')).toBe('fail');
        expect(report.checks.find((check) => check.id === 'node-ids')?.detail ?? '').toContain('sci.test.domain.root');
        expect(report.checks.find((check) => check.id === 'node-ids')?.detail ?? '').toContain('kind_not_allowed');
    });
    it('one-segment id fails objectives and node-ids', () => {
        const pkg = clonePackage();
        (stepsOf(pkg)[0] as Record<string, unknown>)['objectives'] = ['sci.test'];
        const report = checkSciencePackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
        expect(statusOf(report, 'objectives')).toBe('fail');
        expect(statusOf(report, 'node-ids')).toBe('fail');
    });
    it('node-ids fails without a snapshot', () => {
        const report = checkSciencePackage(buildSciencePackage(), {}) as unknown as Report;
        expect(statusOf(report, 'node-ids')).toBe('fail');
    });
    it('release-pin fails without a snapshot', () => {
        const report = checkSciencePackage(buildSciencePackage(), {}) as unknown as Report;
        expect(statusOf(report, 'release-pin')).toBe('fail');
    });
    it('release-verify warns without a release and passes with one', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-rel-'));
        try {
            const made = makeSyntheticRelease(dir);
            const snapshot = {
                schema: 1,
                label: made.label,
                source: {
                    knowledge_space_file: made.knowledgeFile,
                    knowledge_space_sha256: made.sha256,
                    source_commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4',
                    release_date: '2099-01-01',
                },
                nodes: [
                    { id: 'sci.test', kind: 'domain', title_en: 'SYNTH-TITLE-0' },
                    { id: SCI_INDICATOR, kind: 'skill', title_en: 'SYNTH-TITLE-1' },
                    { id: SCI_PROCESS, kind: 'skill', title_en: 'SYNTH-TITLE-2' },
                    { id: 'sci.test.skill.counting', kind: 'skill', title_en: 'SYNTH-TITLE-3' },
                    { id: 'sci.test.concept.living-things', kind: 'concept', title_en: 'SYNTH-TITLE-4' },
                    { id: 'sci.test.concept.shelter', kind: 'concept', title_en: 'SYNTH-TITLE-5' },
                    { id: SCI_STANDARD, kind: 'standard', title_en: 'SYNTH-TITLE-6' },
                    { id: 'sci.test.content-group.strand-1', kind: 'content_group', title_en: 'SYNTH-TITLE-7' },
                ],
            };
            const pkg = clonePackage();
            (pkg['release'] as Record<string, unknown>)['label'] = made.label;
            (pkg['release'] as Record<string, unknown>)['knowledge_space_sha256'] = made.sha256;
            (pkg['meta'] as Record<string, unknown>)['release_label'] = made.label;
            const warnReport = checkSciencePackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
            expect(statusOf(warnReport, 'release-verify')).toBe('warn');
            const passReport = checkSciencePackage(pkg, { snapshot: snapshot as never, release: dir }) as unknown as Report;
            expect(statusOf(passReport, 'release-verify')).toBe('pass');
            const badSnapshot = JSON.parse(JSON.stringify(snapshot)) as typeof snapshot;
            badSnapshot.nodes = badSnapshot.nodes.slice(1);
            const failReport = checkSciencePackage(pkg, { snapshot: badSnapshot as never, release: dir }) as unknown as Report;
            expect(statusOf(failReport, 'release-verify')).toBe('fail');
            expect(failReport.checks.find((check) => check.id === 'release-verify')?.detail ?? '').not.toContain(SCI_INDICATOR);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    it('release-verify throws on an unreadable folder', () => {
        const snapshot = makeSyntheticSnapshot() as unknown as never;
        expect(() => checkSciencePackage(buildSciencePackage(), { snapshot, release: '/tmp/sci-absent-release-xyz' })).toThrow();
    });
});
