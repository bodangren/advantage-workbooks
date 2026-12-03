import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import * as WB from '../lib/workbook-schema';
import { FULL } from './fixtures/section-order-lessons';
import {
    SCI_INDICATOR,
    SCI_PROCESS,
    SCI_STANDARD,
    buildScienceLesson,
    slot,
    thaiText,
} from './fixtures/science-fixtures';
import type { ScienceLesson } from '../lib/workbook-schema';
import { expectTypeOf } from 'vitest';

const EXPECTED_STEP_IDS = [
    'before-you-explore',
    'key-vocabulary',
    'read-the-article',
    'collect-vocabulary',
    'investigate',
    'record-data',
    'comprehension-check',
    'explain',
    'vocabulary-practice',
    'apply',
    'language-questions',
    'lesson-reflection',
] as const;

const EXPECTED_STEP_KIND: Record<string, string> = {
    'before-you-explore': 'english',
    'key-vocabulary': 'english',
    'read-the-article': 'english',
    'collect-vocabulary': 'english',
    investigate: 'inquiry',
    'record-data': 'inquiry',
    'comprehension-check': 'english',
    explain: 'inquiry',
    'vocabulary-practice': 'english',
    apply: 'inquiry',
    'language-questions': 'english',
    'lesson-reflection': 'english',
};

const STEP_SCHEMA_NAMES = [
    'ScienceBeforeYouExploreStepSchema',
    'ScienceKeyVocabularyStepSchema',
    'ScienceReadTheArticleStepSchema',
    'ScienceCollectVocabularyStepSchema',
    'ScienceInvestigateStepSchema',
    'ScienceRecordDataStepSchema',
    'ScienceComprehensionCheckStepSchema',
    'ScienceExplainStepSchema',
    'ScienceVocabularyPracticeStepSchema',
    'ScienceApplyStepSchema',
    'ScienceLanguageQuestionsStepSchema',
    'ScienceLessonReflectionStepSchema',
] as const;

/** Reads the Red Science schema, which is undefined until Green lands. */
function scienceSchema(): { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ path: Array<string | number> }> } } } {
    const found = (WB as Record<string, unknown>)['ScienceLessonSchema'] as
        | { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ path: Array<string | number> }> } } }
        | undefined;
    expect(found, 'ScienceLessonSchema export is missing').toBeDefined();
    return found as { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ path: Array<string | number> }> } } };
}

type ParseResult = { success: boolean; error?: { issues: Array<{ path: Array<string | number>; code: string }> } };

/** True when an issue sits at exactly this path. It fails on a successful parse. */
function hasIssueAt(result: ParseResult, path: Array<string | number>): boolean {
    if (result.success) return false;
    const issues = result.error?.issues ?? [];
    expect(issues.length).toBeGreaterThan(0);
    return issues.some((issue) => JSON.stringify(issue.path) === JSON.stringify(path));
}

/** True when an issue sits at or under this path prefix. */
function hasIssueUnder(result: ParseResult, prefix: Array<string | number>): boolean {
    if (result.success) return false;
    const issues = result.error?.issues ?? [];
    return issues.some((issue) => prefix.every((seg, index) => issue.path[index] === seg));
}

/** Returns the issue at exactly this path, or undefined. */
function issueAt(result: ParseResult, path: Array<string | number>): { code: string } | undefined {
    if (result.success) return undefined;
    return result.error?.issues.find((issue) => JSON.stringify(issue.path) === JSON.stringify(path)) as { code: string } | undefined;
}

/** Clones the valid lesson, applies one defect, and parses the clone. */
function mutate(fn: (lesson: Record<string, unknown>) => void): ParseResult {
    const lesson = buildScienceLesson();
    fn(lesson);
    return scienceSchema().safeParse(lesson) as ParseResult;
}

/** Reads one step of a cloned lesson. */
function stepAt(lesson: Record<string, unknown>, index: number): Record<string, unknown> {
    return (lesson['steps'] as Array<Record<string, unknown>>)[index];
}

/** Collects every object with exactly the keys th and en, with its path. */
function bilingualPaths(root: unknown): Array<Array<string | number>> {
    const found: Array<Array<string | number>> = [];
    const walk = (value: unknown, path: Array<string | number>): void => {
        if (Array.isArray(value)) {
            value.forEach((entry, index) => walk(entry, [...path, index]));
            return;
        }
        if (value !== null && typeof value === 'object') {
            const keys = Object.keys(value as Record<string, unknown>);
            if (keys.length === 2 && keys.includes('th') && keys.includes('en')) {
                found.push(path);
            }
            for (const key of keys) {
                walk((value as Record<string, unknown>)[key], [...path, key]);
            }
        }
    };
    walk(root, []);
    return found;
}

describe('SC1 Science step constants', () => {
    it('holds the 12 step ids in spec order', () => {
        expect(STEP_SCHEMA_NAMES.length).toBeGreaterThan(0);
        expect((WB as Record<string, unknown>)['SCIENCE_STEP_IDS']).toEqual([...EXPECTED_STEP_IDS]);
    });

    it('maps each of the 12 ids to its spec kind', () => {
        expect(Object.keys(EXPECTED_STEP_KIND).length).toEqual(12);
        expect((WB as Record<string, unknown>)['SCIENCE_STEP_KIND']).toEqual(EXPECTED_STEP_KIND);
    });

    it('counts 8 english and 4 inquiry entries in the literal map', () => {
        const values = Object.values(EXPECTED_STEP_KIND);
        expect(values.filter((kind) => kind === 'english').length).toEqual(8);
        expect(values.filter((kind) => kind === 'inquiry').length).toEqual(4);
        expect((WB as Record<string, unknown>)['SCIENCE_STEP_KIND']).toEqual(EXPECTED_STEP_KIND);
    });

    it.each([...STEP_SCHEMA_NAMES])('exports the step schema %s', (name) => {
        expect((WB as Record<string, unknown>)[name], `missing export ${name}`).toBeDefined();
    });
});

describe('SC2 control: the valid fixture parses', () => {
    it('parses and round-trips the valid lesson', () => {
        const lesson = buildScienceLesson();
        const parsed = scienceSchema().safeParse(lesson) as { success: boolean; data?: unknown };
        expect(parsed.success).toEqual(true);
        expect(parsed.data).toEqual(lesson);
    });

    it('numbers the 12 steps 1 to 12 with matching ids and kinds', () => {
        const lesson = buildScienceLesson();
        const steps = lesson['steps'] as Array<Record<string, unknown>>;
        expect(steps.length).toEqual(12);
        const ids = (WB as Record<string, unknown>)['SCIENCE_STEP_IDS'] as readonly string[];
        const kinds = (WB as Record<string, unknown>)['SCIENCE_STEP_KIND'] as Record<string, string>;
        steps.forEach((step, index) => {
            expect(step['number']).toEqual(index + 1);
            expect(step['id']).toEqual(ids[index]);
            expect(step['kind']).toEqual(kinds[ids[index]]);
        });
    });
});

describe('SC3 lesson shape, numbers, and grade', () => {
    it('rejects a missing or wrong lesson_shape at the shape path', () => {
        for (const shape of ['science-11', 'Science-12', '', 12]) {
            const result = mutate((lesson) => {
                lesson['lesson_shape'] = shape;
            });
            expect(hasIssueAt(result, ['lesson_shape'])).toEqual(true);
        }
        const missing = mutate((lesson) => {
            delete lesson['lesson_shape'];
        });
        expect(hasIssueAt(missing, ['lesson_shape'])).toEqual(true);
    });

    it('rejects an unknown key in the lesson', () => {
        const result = mutate((lesson) => {
            lesson['extra_key'] = 'nope';
        });
        expect(hasIssueUnder(result, [])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('rejects a bad lesson_number', () => {
        for (const number of [0, -1, 1.5, '1']) {
            const result = mutate((lesson) => {
                lesson['lesson_number'] = number;
            });
            expect(hasIssueAt(result, ['lesson_number'])).toEqual(true);
        }
    });

    it('accepts grade 3 and 4 and rejects grade 0, 7, 3.5, "3", and null', () => {
        for (const grade of [3, 4]) {
            const lesson = buildScienceLesson();
            lesson['grade'] = grade;
            expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
        }
        for (const grade of [0, 7, 3.5, '3', null]) {
            const result = mutate((lesson) => {
                lesson['grade'] = grade;
            });
            expect(hasIssueAt(result, ['grade'])).toEqual(true);
        }
    });
});

describe('SC4 step list', () => {
    it('rejects eleven steps at the steps path', () => {
        const result = mutate((lesson) => {
            lesson['steps'] = (lesson['steps'] as unknown[]).slice(0, 11);
        });
        expect(hasIssueAt(result, ['steps'])).toEqual(true);
    });

    it('rejects a removed middle step', () => {
        const result = mutate((lesson) => {
            const steps = lesson['steps'] as unknown[];
            lesson['steps'] = [...steps.slice(0, 4), ...steps.slice(5)];
        });
        expect(hasIssueUnder(result, ['steps'])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('rejects thirteen steps at the steps path', () => {
        const result = mutate((lesson) => {
            const steps = lesson['steps'] as Array<Record<string, unknown>>;
            lesson['steps'] = [...steps, { ...steps[0] }];
        });
        expect(hasIssueAt(result, ['steps'])).toEqual(true);
    });

    it('rejects an empty, object, or null steps value at the steps path', () => {
        for (const steps of [[], {}, null]) {
            const result = mutate((lesson) => {
                lesson['steps'] = steps as unknown;
            });
            expect(hasIssueAt(result, ['steps'])).toEqual(true);
        }
    });

    it('rejects a copied step id at the step id path', () => {
        const result = mutate((lesson) => {
            const steps = lesson['steps'] as Array<Record<string, unknown>>;
            steps[3] = { ...steps[3], id: steps[2]['id'] };
        });
        expect(hasIssueAt(result, ['steps', 3, 'id'])).toEqual(true);
    });

    it('rejects swapped steps at both step id paths', () => {
        const result = mutate((lesson) => {
            const steps = lesson['steps'] as Array<Record<string, unknown>>;
            const first = steps[1];
            steps[1] = steps[2];
            steps[2] = first;
        });
        expect(hasIssueAt(result, ['steps', 1, 'id'])).toEqual(true);
        expect(hasIssueAt(result, ['steps', 2, 'id'])).toEqual(true);
    });

    it('rejects unknown or miscased step ids at the step id path', () => {
        for (const id of ['dissect', 'Investigate', 'read_the_article']) {
            const result = mutate((lesson) => {
                stepAt(lesson, 4)['id'] = id;
            });
            expect(hasIssueAt(result, ['steps', 4, 'id'])).toEqual(true);
        }
    });

    it('rejects a wrong kind or number at the step kind and number paths', () => {
        const kind = mutate((lesson) => {
            stepAt(lesson, 4)['kind'] = 'english';
        });
        expect(hasIssueAt(kind, ['steps', 4, 'kind'])).toEqual(true);
        for (const number of [6, 0, '5']) {
            const result = mutate((lesson) => {
                stepAt(lesson, 4)['number'] = number;
            });
            expect(hasIssueAt(result, ['steps', 4, 'number'])).toEqual(true);
        }
    });

    it('rejects a step without an id and a step with an unknown key', () => {
        const missing = mutate((lesson) => {
            delete stepAt(lesson, 4)['id'];
        });
        expect(hasIssueUnder(missing, ['steps', 4])).toEqual(true);
        expect(missing.success).toEqual(false);
        const extra = mutate((lesson) => {
            stepAt(lesson, 4)['extra_key'] = 'nope';
        });
        expect(hasIssueUnder(extra, ['steps', 4])).toEqual(true);
        expect(extra.success).toEqual(false);
    });
});

describe('SC5 objectives', () => {
    const indexes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

    it('covers all 12 steps', () => {
        expect(indexes.length).toEqual(12);
    });

    it.each(indexes)('rejects empty, missing, or non-array objectives at step %i', (index) => {
        const empty = mutate((lesson) => {
            stepAt(lesson, index)['objectives'] = [];
        });
        expect(hasIssueAt(empty, ['steps', index, 'objectives'])).toEqual(true);
        const missing = mutate((lesson) => {
            delete stepAt(lesson, index)['objectives'];
        });
        expect(hasIssueAt(missing, ['steps', index, 'objectives'])).toEqual(true);
    });

    it('rejects bad node ids at the objectives entry path', () => {
        const bad = [
            '',
            'sci',
            'sci.test',
            'sci..test.a',
            'sci.test.',
            '.sci.test.a',
            'sci.Test.a',
            'sci.test.a_b',
            'sci.test.a b',
            ' sci.test.a',
            'sci.test.a ',
            'sci.test.a\n',
            'math.test.a',
            'SCI.test.a',
        ];
        expect(bad.length).toBeGreaterThan(0);
        const thaiId = `sci.test.${thaiText(0x0e01)}`;
        for (const id of [...bad, thaiId]) {
            const result = mutate((lesson) => {
                stepAt(lesson, 0)['objectives'] = [id];
            });
            expect(hasIssueAt(result, ['steps', 0, 'objectives', 0])).toEqual(true);
        }
    });

    it('accepts good node ids', () => {
        const good = ['sci.test.a.b', SCI_INDICATOR, 'sci.test.a-b.c1', 'sci.test.a.b.c.d.e.f'];
        expect(good.length).toBeGreaterThan(0);
        for (const id of good) {
            const lesson = buildScienceLesson();
            stepAt(lesson, 0)['objectives'] = [id];
            expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
        }
    });

    it('rejects a bad indicator at the indicator path', () => {
        const result = mutate((lesson) => {
            lesson['indicator'] = 'not-an-id';
        });
        expect(hasIssueAt(result, ['indicator'])).toEqual(true);
    });
});

describe('SC6 bilingual fields', () => {
    it('accepts a slot marker and Thai text from code points', () => {
        const lesson = buildScienceLesson();
        stepAt(lesson, 0)['question'] = { th: slot('hint text').th, en: 'Plain English here.' };
        expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
        const thai = buildScienceLesson();
        stepAt(thai, 0)['question'] = { th: thaiText(0x0e01, 0x0e02, 0x0e03), en: 'Plain English here.' };
        expect((scienceSchema().safeParse(thai) as ParseResult).success).toEqual(true);
        const mixed = buildScienceLesson();
        mixed['lesson_title'] = { th: `See ${thaiText(0x0e01)} now`, en: 'Mixed title.' };
        expect((scienceSchema().safeParse(mixed) as ParseResult).success).toEqual(true);
    });

    it('rejects a bad th value at the th path', () => {
        const badTh = [
            '',
            '   ',
            'plain English',
            '[TH:]',
            '[TH: ]',
            '[TH:x]',
            '[th: hello world]',
            42,
            null,
        ];
        expect(badTh.length).toBeGreaterThan(0);
        for (const th of badTh) {
            const result = mutate((lesson) => {
                (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = th;
            });
            expect(hasIssueAt(result, ['steps', 0, 'question', 'th'])).toEqual(true);
        }
        const missing = mutate((lesson) => {
            delete (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'];
        });
        expect(hasIssueAt(missing, ['steps', 0, 'question', 'th'])).toEqual(true);
        const trailing = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = `${slot('hint text').th}\n`;
        });
        expect(hasIssueAt(trailing, ['steps', 0, 'question', 'th'])).toEqual(true);
        const leading = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = ` ${slot('hint text').th}`;
        });
        expect(hasIssueAt(leading, ['steps', 0, 'question', 'th'])).toEqual(true);
        const bracket = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = '[TH: bad]hint]';
        });
        expect(hasIssueAt(bracket, ['steps', 0, 'question', 'th'])).toEqual(true);
        const thaiHint = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = `[TH: see ${thaiText(0x0e01)}]`;
        });
        expect(hasIssueAt(thaiHint, ['steps', 0, 'question', 'th'])).toEqual(true);
        const longHint = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = `[TH: ${'h'.repeat(81)}]`;
        });
        expect(hasIssueAt(longHint, ['steps', 0, 'question', 'th'])).toEqual(true);
        const trailingText = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = `${slot('hint text').th} extra`;
        });
        expect(hasIssueAt(trailingText, ['steps', 0, 'question', 'th'])).toEqual(true);
    });

    it('accepts a 1-character and an 80-character hint', () => {
        for (const hint of ['x', 'h'.repeat(80)]) {
            const lesson = buildScienceLesson();
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['th'] = `[TH: ${hint}]`;
            expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
        }
    });

    it('rejects a bad en value at the en path', () => {
        for (const en of ['', '   ', 42, null]) {
            const result = mutate((lesson) => {
                (stepAt(lesson, 0)['question'] as Record<string, unknown>)['en'] = en;
            });
            expect(hasIssueAt(result, ['steps', 0, 'question', 'en'])).toEqual(true);
        }
        const missing = mutate((lesson) => {
            delete (stepAt(lesson, 0)['question'] as Record<string, unknown>)['en'];
        });
        expect(hasIssueAt(missing, ['steps', 0, 'question', 'en'])).toEqual(true);
        for (const en of [
            `${thaiText(0x0e01)} start`,
            `mid ${thaiText(0x0e02)} dle`,
            `end ${thaiText(0x0e03)}`,
        ]) {
            const result = mutate((lesson) => {
                (stepAt(lesson, 0)['question'] as Record<string, unknown>)['en'] = en;
            });
            expect(hasIssueAt(result, ['steps', 0, 'question', 'en'])).toEqual(true);
        }
    });

    it('rejects an extra key in a bilingual field', () => {
        const result = mutate((lesson) => {
            (stepAt(lesson, 0)['question'] as Record<string, unknown>)['extra'] = 'nope';
        });
        expect(hasIssueUnder(result, ['steps', 0, 'question'])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('walks every bilingual field: plain English th fails, Thai en fails, Thai th parses', () => {
        const paths = bilingualPaths(buildScienceLesson());
        expect(paths.length).toBeGreaterThanOrEqual(60);
        for (const path of paths) {
            const plain = mutate((lesson) => {
                let node: unknown = lesson;
                for (const seg of path) {
                    node = (node as Record<string, unknown>)[seg as string];
                }
                (node as Record<string, unknown>)['th'] = 'plain English';
            });
            expect(hasIssueAt(plain, [...path, 'th'])).toEqual(true);
            const thai = mutate((lesson) => {
                let node: unknown = lesson;
                for (const seg of path) {
                    node = (node as Record<string, unknown>)[seg as string];
                }
                (node as Record<string, unknown>)['en'] = `bad ${thaiText(0x0e01)}`;
            });
            expect(hasIssueAt(thai, [...path, 'en'])).toEqual(true);
            const ok = buildScienceLesson();
            let node: unknown = ok;
            for (const seg of path) {
                node = (node as Record<string, unknown>)[seg as string];
            }
            (node as Record<string, unknown>)['th'] = thaiText(0x0e01, 0x0e02);
            expect((scienceSchema().safeParse(ok) as ParseResult).success).toEqual(true);
        }
    });
});

describe('SC7 answer references', () => {
    it('rejects a step 7 question without an answer_option_id at the leaf path', () => {
        for (let q = 0; q < 4; q += 1) {
            const result = mutate((lesson) => {
                const questions = (stepAt(lesson, 6)['questions'] as Array<Record<string, unknown>>);
                delete questions[q]['answer_option_id'];
            });
            expect(hasIssueAt(result, ['steps', 6, 'questions', q, 'answer_option_id'])).toEqual(true);
            expect(issueAt(result, ['steps', 6, 'questions', q, 'answer_option_id'])?.code).toEqual('invalid_type');
        }
    });

    it('accepts each option id as the answer and rejects a text, a letter, or a missing id', () => {
        const questions = (stepAt(buildScienceLesson(), 6)['questions'] as Array<Record<string, unknown>>);
        expect(questions.length).toEqual(4);
        for (let q = 0; q < questions.length; q += 1) {
            const optionIds = ((questions[q]['options'] as Array<Record<string, unknown>>)).map((o) => o['id']);
            expect(optionIds.length).toBeGreaterThan(0);
            for (const id of optionIds) {
                const lesson = buildScienceLesson();
                ((stepAt(lesson, 6)['questions'] as Array<Record<string, unknown>>)[q]['answer_option_id']) = id;
                expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
            }
        }
        for (const bad of ['The toy blocks the light.', 'A', 'zzz']) {
            const result = mutate((lesson) => {
                ((stepAt(lesson, 6)['questions'] as Array<Record<string, unknown>>)[0]['answer_option_id']) = bad;
            });
            expect(hasIssueAt(result, ['steps', 6, 'questions', 0, 'answer_option_id'])).toEqual(true);
        }
    });

    it('rejects duplicate option ids under the question options path', () => {
        const result = mutate((lesson) => {
            const options = ((stepAt(lesson, 6)['questions'] as Array<Record<string, unknown>>)[0]['options'] as Array<Record<string, unknown>>);
            options[1]['id'] = options[0]['id'];
        });
        expect(hasIssueUnder(result, ['steps', 6, 'questions', 0, 'options'])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('accepts a reversed and a rotated definition_order and rejects bad orders', () => {
        for (const order of [
            ['m5', 'm4', 'm3', 'm2', 'm1'],
            ['m3', 'm1', 'm5', 'm2', 'm4'],
            ['m2', 'm3', 'm4', 'm5', 'm1'],
        ]) {
            const lesson = buildScienceLesson();
            stepAt(lesson, 8)['definition_order'] = order;
            expect((scienceSchema().safeParse(lesson) as ParseResult).success).toEqual(true);
        }
        const cases: Array<{ order: unknown; path: Array<string | number> }> = [
            { order: ['m3', 'm1', 'm5', 'm2'], path: ['steps', 8, 'definition_order'] },
            { order: ['m3', 'm1', 'm5', 'm2', 'm4', 'm1'], path: ['steps', 8, 'definition_order'] },
            { order: ['m3', 'm1', 'm5', 'm2', 'm2'], path: ['steps', 8, 'definition_order'] },
            { order: ['m3', 'm1', 'm5', 'm2', 'zzz'], path: ['steps', 8, 'definition_order'] },
            { order: ['M3', 'm1', 'm5', 'm2', 'm4'], path: ['steps', 8, 'definition_order'] },
            { order: [], path: ['steps', 8, 'definition_order'] },
            { order: 'm3', path: ['steps', 8, 'definition_order'] },
        ];
        expect(cases.length).toBeGreaterThan(0);
        for (const entry of cases) {
            const result = mutate((lesson) => {
                stepAt(lesson, 8)['definition_order'] = entry.order;
            });
            expect(hasIssueUnder(result, entry.path)).toEqual(true);
            expect(result.success).toEqual(false);
        }
        const missing = mutate((lesson) => {
            delete stepAt(lesson, 8)['definition_order'];
        });
        expect(hasIssueAt(missing, ['steps', 8, 'definition_order'])).toEqual(true);
    });

    it('rejects a missing match id at the leaf and duplicate match ids under match', () => {
        const missing = mutate((lesson) => {
            delete ((stepAt(lesson, 8)['match'] as Array<Record<string, unknown>>)[0])['id'];
        });
        expect(hasIssueAt(missing, ['steps', 8, 'match', 0, 'id'])).toEqual(true);
        const duplicate = mutate((lesson) => {
            const match = stepAt(lesson, 8)['match'] as Array<Record<string, unknown>>;
            match[1]['id'] = match[0]['id'];
        });
        expect(hasIssueUnder(duplicate, ['steps', 8, 'match'])).toEqual(true);
        expect(duplicate.success).toEqual(false);
    });

    it('rejects an answer_word that is missing or not in word_bank at the leaf', () => {
        const missing = mutate((lesson) => {
            delete ((stepAt(lesson, 8)['fill'] as Array<Record<string, unknown>>)[0])['answer_word'];
        });
        expect(hasIssueAt(missing, ['steps', 8, 'fill', 0, 'answer_word'])).toEqual(true);
        for (const word of ['shadow ', 'SHADOW', 'cloud']) {
            const result = mutate((lesson) => {
                ((stepAt(lesson, 8)['fill'] as Array<Record<string, unknown>>)[0]['answer_word']) = word;
            });
            expect(hasIssueAt(result, ['steps', 8, 'fill', 0, 'answer_word'])).toEqual(true);
        }
        const empty = mutate((lesson) => {
            stepAt(lesson, 8)['word_bank'] = [];
        });
        expect(empty.success).toEqual(false);
    });

    it('rejects a language question without a model_answer at the leaf', () => {
        for (let q = 0; q < 2; q += 1) {
            const result = mutate((lesson) => {
                delete ((stepAt(lesson, 10)['questions'] as Array<Record<string, unknown>>)[q])['model_answer'];
            });
            expect(hasIssueAt(result, ['steps', 10, 'questions', q, 'model_answer'])).toEqual(true);
        }
    });

    it('requires an answer on every inquiry step at the answer path', () => {
        for (const index of [4, 5, 7, 9]) {
            const result = mutate((lesson) => {
                delete stepAt(lesson, index)['answer'];
            });
            expect(hasIssueAt(result, ['steps', index, 'answer'])).toEqual(true);
        }
    });

    it('accepts model with text and open, and rejects other answer shapes', () => {
        const model = buildScienceLesson();
        stepAt(model, 9)['answer'] = { kind: 'model', text: slot('use it answer') };
        expect((scienceSchema().safeParse(model) as ParseResult).success).toEqual(true);
        const open = buildScienceLesson();
        expect((scienceSchema().safeParse(open) as ParseResult).success).toEqual(true);
        const cases: Array<{ answer: unknown; path: Array<string | number>; under: boolean }> = [
            { answer: { kind: 'model' }, path: ['steps', 7, 'answer', 'text'], under: false },
            { answer: { kind: 'weird' }, path: ['steps', 7, 'answer', 'kind'], under: false },
            { answer: { kind: 'open', text: slot('extra') }, path: ['steps', 7, 'answer'], under: true },
            { answer: 'open', path: ['steps', 7, 'answer'], under: false },
            { answer: null, path: ['steps', 7, 'answer'], under: false },
            { answer: {}, path: ['steps', 7, 'answer', 'kind'], under: false },
        ];
        expect(cases.length).toBeGreaterThan(0);
        for (const entry of cases) {
            const result = mutate((lesson) => {
                stepAt(lesson, 7)['answer'] = entry.answer;
            });
            if (entry.under) {
                expect(hasIssueUnder(result, entry.path)).toEqual(true);
            } else {
                expect(hasIssueAt(result, entry.path)).toEqual(true);
            }
        }
        const badText = mutate((lesson) => {
            stepAt(lesson, 7)['answer'] = { kind: 'model', text: { th: 'plain English', en: 'Fine.' } };
        });
        expect(hasIssueAt(badText, ['steps', 7, 'answer', 'text', 'th'])).toEqual(true);
    });

    it('rejects an answer key on an english step', () => {
        const result = mutate((lesson) => {
            stepAt(lesson, 0)['answer'] = { kind: 'open' };
        });
        expect(result.success).toEqual(false);
    });
});

describe('SC8 cross-shape guards', () => {
    it('rejects the Primary FULL lesson at the lesson_shape path', () => {
        const result = (scienceSchema().safeParse(FULL) as ParseResult);
        expect(result.success).toEqual(false);
        expect(hasIssueAt(result, ['lesson_shape'])).toEqual(true);
    });

    it('rejects the Science lesson with the Primary schema', () => {
        const result = WB.WorkbookLessonSchema.safeParse(buildScienceLesson());
        expect(result.success).toEqual(false);
    });

    it('still parses the Primary FULL lesson with the Primary schema', () => {
        const result = WB.WorkbookLessonSchema.safeParse(FULL) as { success: boolean; data?: unknown };
        expect(result.success).toEqual(true);
        expect(result.data).toEqual(FULL);
    });
});

describe('SC9 pictures', () => {
    it('rejects a file key under the picture path', () => {
        const result = mutate((lesson) => {
            ((lesson['pictures'] as Array<Record<string, unknown>>)[0])['file'] = 'pic.png';
        });
        expect(hasIssueUnder(result, ['pictures', 0])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('rejects a step that is not a step id at the picture step path', () => {
        const result = mutate((lesson) => {
            ((lesson['pictures'] as Array<Record<string, unknown>>)[0])['step'] = 'dissect';
        });
        expect(hasIssueAt(result, ['pictures', 0, 'step'])).toEqual(true);
    });

    it('rejects a duplicate slot_id under the pictures path', () => {
        const result = mutate((lesson) => {
            ((lesson['pictures'] as Array<Record<string, unknown>>)[1])['slot_id'] = 'pic-1';
        });
        expect(hasIssueUnder(result, ['pictures'])).toEqual(true);
        expect(result.success).toEqual(false);
    });

    it('rejects an empty, blank, or Thai forge_brief at the leaf path', () => {
        for (const brief of ['', '   ', `see ${thaiText(0x0e01)}`]) {
            const result = mutate((lesson) => {
                ((lesson['pictures'] as Array<Record<string, unknown>>)[0])['forge_brief'] = brief;
            });
            expect(hasIssueAt(result, ['pictures', 0, 'forge_brief'])).toEqual(true);
        }
    });

    it('accepts an empty pictures list and rejects a missing one', () => {
        const empty = buildScienceLesson();
        empty['pictures'] = [];
        expect((scienceSchema().safeParse(empty) as ParseResult).success).toEqual(true);
        const missing = mutate((lesson) => {
            delete lesson['pictures'];
        });
        expect(missing.success).toEqual(false);
    });
});

describe('SC10 type export', () => {
    it('keeps the ScienceLesson type equal to the schema inference', () => {
        expectTypeOf<ScienceLesson>().toEqualTypeOf<z.infer<typeof WB.ScienceLessonSchema>>();
    });
});

describe('SC11 decisions P1-D12 and P1-D13', () => {
    it('holds the synthetic indicator, process term, and standard tags', () => {
        const lesson = buildScienceLesson();
        expect(lesson['indicator']).toEqual(SCI_INDICATOR);
        const steps = lesson['steps'] as Array<Record<string, unknown>>;
        for (const step of steps) {
            expect((step['objectives'] as string[]).includes(SCI_INDICATOR)).toEqual(true);
        }
        expect((steps[11]['objectives'] as string[]).includes(SCI_STANDARD)).toEqual(true);
        expect((steps[4]['objectives'] as string[]).includes(SCI_PROCESS)).toEqual(true);
    });

    it('accepts slot markers in every th of the valid lesson', () => {
        const paths = bilingualPaths(buildScienceLesson());
        expect(paths.length).toBeGreaterThanOrEqual(60);
        for (const path of paths) {
            let node: unknown = buildScienceLesson();
            for (const seg of path) {
                node = (node as Record<string, unknown>)[seg as string];
            }
            expect(String((node as Record<string, unknown>)['th']).startsWith('[TH: ')).toEqual(true);
        }
    });
});
