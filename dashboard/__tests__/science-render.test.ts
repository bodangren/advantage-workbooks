import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { SCIENCE_STEP_IDS } from '../lib/workbook-schema';
import { scienceAnswerKey } from '../lib/science/answer-key';
import { SCIENCE_PAGE_SIZE, renderScienceDocument, renderScienceLesson, scienceDocumentTitle } from '../lib/science/render';
import { getScienceStyles } from '../lib/science/styles';
import { renderLessonTemplate } from '../lib/template-renderer';
import { FULL } from './fixtures/section-order-lessons';
import {
    buildPermutedScienceLesson,
    buildScienceLesson,
    buildSciencePackage,
    hostileScienceLesson,
    thaiText,
} from './fixtures/science-fixtures';

const STEP_IDS = [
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
];

const STEP_KINDS: Record<string, string> = {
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

const PINNED_TITLE = 'Science Advantage Workbook - Lesson 1: Shadows Move When Light Moves';
const KEY7 = ['A', 'C', 'A', 'B'];
const MATCH_BY_ITEM = ['B', 'D', 'A', 'E', 'C'];
const FILL_WORDS = ['shadow', 'beam', 'screen'];
const PERM_KEY7 = ['A', 'C', 'A', 'B'];
const PERM_IDS7 = ['c', 'a', 'c', 'b'];
const PERM_MATCH_BY_ITEM = ['D', 'B', 'E', 'A', 'C'];
const INVESTIGATE_EN = 'The shadow grows when the light moves closer.';
const EXPLAIN_EN = 'Light moves in a line, so a near light makes a big shadow.';
const LANG1_EN = 'I see a long shadow on the wall.';
const LANG2_EN = 'Where did you put the lamp?';
const KEY_STEPS = ['investigate', 'record-data', 'comprehension-check', 'explain', 'vocabulary-practice', 'apply', 'language-questions'];
const WALK_FLOOR = 59;
const THAI_CHAR = String.fromCodePoint(0x0e01);

function parse(html: string): Document {
    return new DOMParser().parseFromString(html, 'text/html');
}

function textOf(el: Element | null | undefined): string {
    return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function stepSections(doc: Document): Element[] {
    return Array.from(doc.querySelectorAll('section.science-step'));
}

type BilingualFound = { stepId: string; en: string; th: string };

function walkSteps(lesson: Record<string, unknown>): BilingualFound[] {
    const out: BilingualFound[] = [];
    const steps = lesson['steps'] as Array<Record<string, unknown>>;
    const visit = (value: unknown, stepId: string): void => {
        if (Array.isArray(value)) {
            for (const entry of value) visit(entry, stepId);
            return;
        }
        if (value !== null && typeof value === 'object') {
            const record = value as Record<string, unknown>;
            const keys = Object.keys(record).sort();
            if (keys.length === 2 && keys[0] === 'en' && keys[1] === 'th') {
                out.push({ stepId, en: String(record['en']), th: String(record['th']) });
                return;
            }
            for (const key of Object.keys(record)) {
                if (key === 'answer' || key === 'model_answer') continue;
                visit(record[key], stepId);
            }
        }
    };
    for (const step of steps) visit(step, String(step['id']));
    return out;
}

function lessonOf(pkg: Record<string, unknown>): Record<string, unknown> {
    return pkg['lesson'] as Record<string, unknown>;
}

function stepsOf(lesson: Record<string, unknown>): Array<Record<string, unknown>> {
    return lesson['steps'] as Array<Record<string, unknown>>;
}

describe('RN1 structure', () => {
    it('renders 12 step sections in SCIENCE_STEP_IDS order with badges 1 to 12', async () => {
        expect(SCIENCE_STEP_IDS).toEqual(STEP_IDS);
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const sections = stepSections(doc);
        expect(sections.length).toBe(12);
        sections.forEach((section, index) => {
            expect(section.getAttribute('data-step-id')).toBe(STEP_IDS[index]);
            expect(section.getAttribute('data-step-number')).toBe(String(index + 1));
            expect(section.getAttribute('data-step-kind')).toBe(STEP_KINDS[STEP_IDS[index]]);
            const badge = section.querySelector('[data-step-badge]');
            expect(textOf(badge)).toBe(String(index + 1));
        });
    });
    it('step headings hold the bilingual title with th before en', async () => {
        const lesson = buildScienceLesson();
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const sections = stepSections(doc);
        const steps = stepsOf(lesson);
        sections.forEach((section, index) => {
            const title = (steps[index]['title'] as { th: string; en: string }).en;
            const th = (steps[index]['title'] as { th: string; en: string }).th;
            const heading = section.querySelector('h2');
            expect(textOf(heading)).toContain(title);
            const first = heading?.querySelector('span.bl > span:first-child');
            const second = heading?.querySelector('span.bl > span:nth-child(2)');
            expect(first?.className).toBe('bl-th');
            expect(second?.className).toBe('bl-en');
            expect(textOf(first)).toBe(th);
            expect(textOf(second)).toBe(title);
        });
    });
});

describe('RN2 bodies', () => {
    it('every bilingual step field prints with th first inside its own step', async () => {
        const lesson = buildScienceLesson();
        const fields = walkSteps(lesson);
        expect(fields.length).toBe(WALK_FLOOR);
        expect(fields.length).toBeGreaterThanOrEqual(WALK_FLOOR);
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        for (const field of fields) {
            const section = doc.querySelector(`section.science-step[data-step-id="${field.stepId}"]`);
            expect(section, `missing section ${field.stepId}`).not.toBeNull();
            const boxes = Array.from(section?.querySelectorAll('span.bl') ?? []);
            const match = boxes.find((box) => textOf(box.querySelector('.bl-en')) === field.en);
            expect(match, `missing en ${field.en}`).toBeDefined();
            const kids = Array.from(match?.children ?? []).map((kid) => kid.className);
            expect(kids).toEqual(['bl-th', 'bl-en']);
            expect(textOf(match?.querySelector('.bl-th') ?? null)).toBe(field.th);
        }
    });
});

describe('RN3 numbers', () => {
    it('permuted numbers print 1 to n by position', async () => {
        const lesson = buildPermutedScienceLesson();
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const numbers = (type: string): string[] =>
            Array.from(doc.querySelectorAll(`[data-item][data-item-type="${type}"] [data-item-number]`)).map((el) => textOf(el));
        expect(numbers('paragraph')).toEqual(['1', '2']);
        expect(numbers('question').slice(0, 4)).toEqual(['1', '2', '3', '4']);
        expect(numbers('match')).toEqual(['1', '2', '3', '4', '5']);
        expect(numbers('fill')).toEqual(['1', '2', '3']);
        expect(numbers('language')).toEqual(['1', '2']);
        expect(numbers('procedure')).toEqual(['1', '2']);
    });
    it('key numbers equal the printed question numbers', async () => {
        const html = await renderScienceLesson(buildPermutedScienceLesson() as never);
        const doc = parse(html);
        const keyNs = Array.from(doc.querySelectorAll('section[data-answer-key] [data-key-step="comprehension-check"] [data-key-item]')).map((el) =>
            el.getAttribute('data-key-n'),
        );
        expect(keyNs).toEqual(['1', '2', '3', '4']);
    });
});

describe('RN4 letters', () => {
    it('options print A B C by position and definitions follow definition_order', async () => {
        const lesson = buildScienceLesson();
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const step = doc.querySelector('section.science-step[data-step-id="comprehension-check"]');
        const letters = Array.from(step?.querySelectorAll('[data-option-letter]') ?? []).map((el) => textOf(el));
        expect(letters).toEqual(['A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C']);
        const defLetters = Array.from(doc.querySelectorAll('[data-definition-letter]')).map((el) => textOf(el));
        expect(defLetters).toEqual(['A', 'B', 'C', 'D', 'E']);
        const defTexts = Array.from(doc.querySelectorAll('[data-definition] .bl-en')).map((el) => textOf(el));
        const vocab = stepsOf(lesson)[8];
        const defs = vocab['match'] as Array<Record<string, unknown>>;
        const byId: Record<string, string> = {};
        for (const item of defs) byId[String(item['id'])] = ((item['definition'] as { en: string }).en);
        const order = vocab['definition_order'] as string[];
        expect(defTexts).toEqual(order.map((id) => byId[id]));
        const words = Array.from(doc.querySelectorAll('section.science-step[data-step-id="vocabulary-practice"] [data-item-type="match"]')).map((el) =>
            textOf(el),
        );
        expect(words.length).toBe(5);
        expect(words[0]).toContain('shadow');
        expect(words[4]).toContain('lamp');
    });
    it('reversed option ids still letter by position', async () => {
        const html = await renderScienceLesson(buildPermutedScienceLesson() as never);
        const doc = parse(html);
        const step = doc.querySelector('section.science-step[data-step-id="comprehension-check"]');
        const letters = Array.from(step?.querySelectorAll('[data-option-letter]') ?? []).map((el) => textOf(el));
        expect(letters).toEqual(['A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C']);
    });
});

describe('RN5 key structure', () => {
    it('key is the last section with the 7 graded steps in order', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const root = doc.querySelector('div.science-lesson');
        expect(root).not.toBeNull();
        const last = root?.lastElementChild;
        expect(last?.tagName.toLowerCase()).toBe('section');
        expect(last?.hasAttribute('data-answer-key')).toBe(true);
        const ids = Array.from(doc.querySelectorAll('section[data-answer-key] [data-key-step]')).map((el) =>
            el.getAttribute('data-key-step'),
        );
        expect(ids).toEqual(KEY_STEPS);
    });
    it('key is last in the full document and starts a new page', async () => {
        const pkg = buildSciencePackage();
        const html = await renderScienceDocument(pkg as never);
        const doc = parse(html);
        const key = doc.querySelector('section[data-answer-key]');
        expect(key).not.toBeNull();
        expect(key?.nextElementSibling).toBeNull();
        const css: string = getScienceStyles().replace(/\/\*[\s\S]*?\*\//g, '');
        expect(css).toMatch(/section\[data-answer-key\][^{]*\{[^}]*page-break-before:\s*always/);
    });
});

describe('RN6 key values', () => {
    it('printed key equals the hand oracle for the base fixture', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const key = doc.querySelector('section[data-answer-key]');
        expect(key).not.toBeNull();
        const stepKey = (id: string): Element | null => key?.querySelector(`[data-key-step="${id}"]`) ?? null;
        const letters7 = Array.from(stepKey('comprehension-check')?.querySelectorAll('[data-key-item]') ?? []).map((el) => textOf(el));
        expect(letters7).toEqual(KEY7);
        const matchItems = Array.from(stepKey('vocabulary-practice')?.querySelectorAll('[data-key-item][data-key-part="match"]') ?? []).map((el) =>
            textOf(el),
        );
        expect(matchItems).toEqual(MATCH_BY_ITEM);
        const fillItems = Array.from(stepKey('vocabulary-practice')?.querySelectorAll('[data-key-item][data-key-part="fill"]') ?? []).map((el) =>
            textOf(el),
        );
        expect(fillItems).toEqual(FILL_WORDS);
        const lang = textOf(stepKey('language-questions'));
        expect(lang).toContain(LANG1_EN);
        expect(lang).toContain(LANG2_EN);
        expect(textOf(stepKey('record-data'))).toBe('Answers vary');
        expect(textOf(stepKey('apply'))).toBe('Answers vary');
        expect(textOf(stepKey('investigate'))).toContain(INVESTIGATE_EN);
        expect(textOf(stepKey('explain'))).toContain(EXPLAIN_EN);
    });
    it('printed key equals the hand oracle for the permuted fixture', async () => {
        const lesson = buildPermutedScienceLesson();
        const questions = (stepsOf(lesson)[6]['questions'] as Array<Record<string, unknown>>);
        expect(questions.map((q) => q['answer_option_id'])).toEqual(PERM_IDS7);
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const key = doc.querySelector('section[data-answer-key]');
        const stepKey = (id: string): Element | null => key?.querySelector(`[data-key-step="${id}"]`) ?? null;
        const letters7 = Array.from(stepKey('comprehension-check')?.querySelectorAll('[data-key-item]') ?? []).map((el) => textOf(el));
        expect(letters7).toEqual(PERM_KEY7);
        const matchItems = Array.from(stepKey('vocabulary-practice')?.querySelectorAll('[data-key-item][data-key-part="match"]') ?? []).map((el) =>
            textOf(el),
        );
        expect(matchItems).toEqual(PERM_MATCH_BY_ITEM);
    });
});

describe('RN7 key against the page', () => {
    it('key letters match the printed option and definition letters', async () => {
        const lesson = buildScienceLesson();
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const steps = stepsOf(lesson);
        const comp = steps[6] as Record<string, unknown>;
        const questions = comp['questions'] as Array<Record<string, unknown>>;
        const printed = Array.from(
            doc.querySelectorAll('section.science-step[data-step-id="comprehension-check"] [data-option]'),
        ).map((opt) => ({ letter: textOf(opt.querySelector('[data-option-letter]')), text: textOf(opt.querySelector('.bl-en')) }));
        const keyLetters = Array.from(
            doc.querySelectorAll('section[data-answer-key] [data-key-step="comprehension-check"] [data-key-item]'),
        ).map((el) => textOf(el));
        questions.forEach((q, qi) => {
            const options = q['options'] as Array<Record<string, unknown>>;
            const correct = options.find((o) => o['id'] === q['answer_option_id']) as Record<string, unknown>;
            const correctText = ((correct['text'] as { en: string }).en);
            const found = printed.find((p) => p.text === correctText);
            expect(found, `option text missing q${qi}`).toBeDefined();
            expect(keyLetters[qi]).toBe(found?.letter);
        });
        const vocab = steps[8] as Record<string, unknown>;
        const order = vocab['definition_order'] as string[];
        const defCells = Array.from(doc.querySelectorAll('[data-definition]')).map((cell) => ({
            letter: textOf(cell.querySelector('[data-definition-letter]')),
            text: textOf(cell.querySelector('.bl-en')),
        }));
        const keyMatch = Array.from(
            doc.querySelectorAll('section[data-answer-key] [data-key-step="vocabulary-practice"] [data-key-item][data-key-part="match"]'),
        ).map((el) => textOf(el));
        const match = vocab['match'] as Array<Record<string, unknown>>;
        match.forEach((item, i) => {
            const defEn = ((item['definition'] as { en: string }).en);
            const cell = defCells.find((c) => c.text === defEn);
            expect(cell, `definition missing ${item['id']}`).toBeDefined();
            expect(keyMatch[i]).toBe(cell?.letter);
            expect(cell?.letter).toBe(String.fromCharCode(65 + order.indexOf(String(item['id']))));
        });
    });
});

describe('RN8 changed reference', () => {
    it('a changed answer_option_id changes only that key line', async () => {
        const first = await renderScienceLesson(buildScienceLesson() as never);
        const altered = buildScienceLesson();
        const questions = (stepsOf(altered)[6]['questions'] as Array<Record<string, unknown>>);
        questions[0]['answer_option_id'] = 'b';
        const second = await renderScienceLesson(altered as never);
        const keyOf = (html: string): string[] =>
            Array.from(parse(html).querySelectorAll('section[data-answer-key] [data-key-step="comprehension-check"] [data-key-item]')).map((el) =>
                textOf(el),
            );
        const before = keyOf(first);
        const after = keyOf(second);
        expect(after[0]).toBe('B');
        expect(after[0]).not.toBe(before[0]);
        expect(after.slice(1)).toEqual(before.slice(1));
    });
    it('swapped definition_order entries swap two key letters', async () => {
        const first = await renderScienceLesson(buildScienceLesson() as never);
        const altered = buildScienceLesson();
        (stepsOf(altered)[8] as Record<string, unknown>)['definition_order'] = ['m1', 'm3', 'm5', 'm2', 'm4'];
        const second = await renderScienceLesson(altered as never);
        const keyOf = (html: string): string[] =>
            Array.from(
                parse(html).querySelectorAll('section[data-answer-key] [data-key-step="vocabulary-practice"] [data-key-item][data-key-part="match"]'),
            ).map((el) => textOf(el));
        expect(keyOf(first)).toEqual(MATCH_BY_ITEM);
        expect(keyOf(second)).toEqual(['A', 'D', 'B', 'E', 'C']);
    });
    it('a changed answer_word, model_answer, and open flag change the key', async () => {
        const altered = buildScienceLesson();
        ((stepsOf(altered)[8]['fill'] as Array<Record<string, unknown>>)[0] as Record<string, unknown>)['answer_word'] = 'lamp';
        const html = await renderScienceLesson(altered as never);
        const fill = Array.from(
            parse(html).querySelectorAll('section[data-answer-key] [data-key-step="vocabulary-practice"] [data-key-item][data-key-part="fill"]'),
        ).map((el) => textOf(el));
        expect(fill[0]).toBe('lamp');
        const alteredTwo = buildScienceLesson();
        (((stepsOf(alteredTwo)[10]['questions'] as Array<Record<string, unknown>>)[0] as Record<string, unknown>)['model_answer'] as Record<string, unknown>)['en'] =
            'A changed model line for the key.';
        const htmlTwo = await renderScienceLesson(alteredTwo as never);
        expect(textOf(parse(htmlTwo).querySelector('section[data-answer-key] [data-key-step="language-questions"]'))).toContain(
            'A changed model line for the key.',
        );
        const alteredThree = buildScienceLesson();
        (stepsOf(alteredThree)[5] as Record<string, unknown>)['answer'] = {
            kind: 'model',
            text: { th: '[TH: write down answer]', en: 'We wrote lamp near and far.' },
        };
        const htmlThree = await renderScienceLesson(alteredThree as never);
        expect(textOf(parse(htmlThree).querySelector('section[data-answer-key] [data-key-step="record-data"]'))).toContain(
            'We wrote lamp near and far.',
        );
    });
});

describe('RN9 inquiry fields', () => {
    it('table mode prints header cells and write rows; drawing mode prints no table', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const section = doc.querySelector('section.science-step[data-step-id="record-data"]');
        const table = section?.querySelector('table[data-record-table]');
        expect(table).not.toBeNull();
        expect(table?.querySelectorAll('th').length).toBe(2);
        expect(table?.querySelectorAll('[data-write-row]').length).toBe(3);
        const altered = buildScienceLesson();
        (stepsOf(altered)[5] as Record<string, unknown>)['mode'] = 'drawing';
        const drawing = parse(await renderScienceLesson(altered as never));
        const drawingSection = drawing.querySelector('section.science-step[data-step-id="record-data"]');
        expect(drawingSection?.querySelector('[data-record-drawing]')).not.toBeNull();
        expect(drawingSection?.querySelector('table')).toBeNull();
    });
    it('collect step prints rows and investigate prints safety with ordered lists', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const collect = doc.querySelector('section.science-step[data-step-id="collect-vocabulary"]');
        expect(collect?.querySelectorAll('[data-write-row]').length).toBe(4);
        const investigate = doc.querySelector('section.science-step[data-step-id="investigate"]');
        expect(investigate?.querySelectorAll('[data-safety]').length).toBe(1);
        expect(textOf(investigate?.querySelector('[data-safety]') ?? null)).toContain('Keep the lamp');
        const materials = Array.from(investigate?.querySelectorAll('[data-item-type="material"]') ?? []).map((el) => textOf(el));
        expect(materials.length).toBe(2);
        expect(materials[0]).toContain('small lamp');
    });
});

describe('RN10 pictures', () => {
    it('each picture prints one labeled placeholder box in its step', async () => {
        const lesson = buildScienceLesson();
        const html = await renderScienceLesson(lesson as never);
        const doc = parse(html);
        const pictures = lesson['pictures'] as Array<Record<string, unknown>>;
        expect(pictures.length).toBe(3);
        expect(doc.querySelector('img')).toBeNull();
        for (const picture of pictures) {
            expect(html).not.toContain(String(picture['forge_brief']));
        }
        for (const picture of pictures) {
            const slot = String(picture['slot_id']);
            const boxes = doc.querySelectorAll(`figure[data-picture-slot="${slot}"]`);
            expect(boxes.length).toBe(1);
            const label = boxes[0].querySelector('[data-picture-label]');
            expect(textOf(label)).toContain('Picture');
            expect(textOf(label)).toContain(slot);
            const caption = picture['caption'] as { th: string; en: string };
            expect(textOf(boxes[0])).toContain(caption.en);
            const section = boxes[0].closest('section.science-step');
            expect(section?.getAttribute('data-step-id')).toBe(String(picture['step']));
        }
    });
    it('a lesson with no pictures still renders', async () => {
        const lesson = buildScienceLesson();
        lesson['pictures'] = [];
        const html = await renderScienceLesson(lesson as never);
        expect(parse(html).querySelector('figure[data-picture-slot]')).toBeNull();
        expect(stepSections(parse(html)).length).toBe(12);
    });
});

describe('RN11 shell and brand', () => {
    it('brand is Science Advantage with no Primary string or translation section', async () => {
        const pkg = buildSciencePackage();
        const html = await renderScienceDocument(pkg as never);
        const doc = parse(html);
        const brand = doc.querySelector('[data-brand]');
        expect(textOf(brand)).toBe('Science Advantage');
        expect(html).not.toContain('Primary Advantage');
        expect(html).not.toContain('Reading Advantage');
        expect(doc.querySelector('translation-section')).toBeNull();
        expect(doc.querySelector('[class*="translation-section"]')).toBeNull();
        expect(doc.querySelector('[class*="translation"]')).toBeNull();
        expect(new RegExp(THAI_CHAR).test(html)).toBe(false);
    });
});

describe('RN12 document', () => {
    it('title equals the pinned Science title with exactly one title element', async () => {
        expect(SCIENCE_PAGE_SIZE).toBe('210mm 285mm');
        const pkg = buildSciencePackage();
        const title = scienceDocumentTitle(pkg as never);
        expect(title).toBe(PINNED_TITLE);
        const html = await renderScienceDocument(pkg as never);
        const doc = parse(html);
        expect(doc.querySelectorAll('title').length).toBe(1);
        expect(doc.title).toBe(PINNED_TITLE);
        expect(doc.title).not.toContain('Primary Advantage');
        expect(doc.title).not.toContain('Reading Advantage');
        expect(doc.body.className).toContain('look-chibi-quest');
        expect(html).toContain('size: 210mm 285mm');
        expect(html).not.toContain('210mm 297mm');
        expect(parse(html).querySelectorAll('style[data-science]').length).toBe(1);
        const again = await renderScienceDocument(pkg as never);
        expect(again).toBe(html);
    });
    it('hostile titles stay raw text with no script element', async () => {
        for (const hostile of ['Fish & Chips', 'A < B', 'Say "hi"', 'X</title><script>alert(1)</script>']) {
            const pkg = buildSciencePackage() as Record<string, unknown>;
            (pkg['meta'] as Record<string, unknown>)['title'] = hostile;
            const html = await renderScienceDocument(pkg as never);
            const doc = parse(html);
            expect(doc.querySelectorAll('title').length).toBe(1);
            expect(doc.title).toBe(`Science Advantage Workbook - Lesson 1: ${hostile}`);
            const inline = Array.from(doc.querySelectorAll('script')).filter((el) => !el.getAttribute('src'));
            expect(inline.length).toBe(0);
        }
    });
});

describe('RN13 escaping', () => {
    it('hostile English prints as text with no img or script element', async () => {
        const hostile = '<img src=x onerror=1> & "quotes"';
        const html = await renderScienceLesson(hostileScienceLesson(hostile) as never);
        const doc = parse(html);
        expect(doc.querySelector('img')).toBeNull();
        const inline = Array.from(doc.querySelectorAll('script')).filter((el) => !el.getAttribute('src'));
        expect(inline.length).toBe(0);
        const fields = walkSteps(hostileScienceLesson(hostile));
        expect(fields.length).toBe(WALK_FLOOR);
        const boxes = Array.from(doc.querySelectorAll('section.science-step span.bl > .bl-en'));
        expect(boxes.length).toBeGreaterThanOrEqual(WALK_FLOOR);
        for (const box of boxes) {
            expect(textOf(box)).toBe(hostile);
        }
        expect(html).toContain('&lt;img');
        expect(html).toContain('&amp;');
    });
});

describe('RN14 no leak', () => {
    it('document holds no ids, label, sha, sci string, body answers, or option markers', async () => {
        const pkg = buildSciencePackage() as Record<string, unknown>;
        const lesson = lessonOf(pkg);
        const html = await renderScienceDocument(pkg as never);
        const doc = parse(html);
        expect(html).not.toContain(String(lesson['indicator']));
        expect(html).not.toContain('sci-test-20990101-r01');
        expect(html).not.toContain(String((pkg['release'] as Record<string, unknown>)['knowledge_space_sha256']));
        expect(html).not.toContain('sci.');
        const bodies = Array.from(doc.querySelectorAll('section.science-step'))
            .map((el) => textOf(el))
            .join(' ');
        expect(bodies).not.toContain(INVESTIGATE_EN);
        expect(bodies).not.toContain(EXPLAIN_EN);
        expect(bodies).not.toContain(LANG1_EN);
        expect(html).not.toContain('data-correct');
        expect(html).not.toContain('aria-checked');
        expect(doc.querySelector('[checked]')).toBeNull();
        expect(doc.querySelector('[aria-checked]')).toBeNull();
        expect(doc.querySelector('[data-correct]')).toBeNull();
        const keyText = textOf(doc.querySelector('section[data-answer-key]'));
        expect(keyText).toContain(INVESTIGATE_EN);
    });
});

describe('RN15 isolation', () => {
    it('Primary renders equal before and after a Science render with clean globals', async () => {
        vi.resetModules();
        const freshHandlebars = (await import('handlebars')).default;
        const freshRenderer = await import('../lib/template-renderer');
        const freshScience = await import('../lib/science/render');
        const spy = vi.spyOn(freshRenderer, 'clearTemplateCache');
        await freshRenderer.renderLessonTemplate(FULL, { type: 'primary', look: 'chibi-quest' });
        const beforeKeys = Object.keys(freshHandlebars.partials).sort();
        const beforeHelpers = Object.keys(freshHandlebars.helpers).sort();
        const primaryBefore = await freshRenderer.renderLessonTemplate(FULL, { type: 'primary', look: 'chibi-quest' });
        await freshScience.renderScienceLesson(buildScienceLesson() as never);
        const primaryAfter = await freshRenderer.renderLessonTemplate(FULL, { type: 'primary', look: 'chibi-quest' });
        expect(primaryAfter).toBe(primaryBefore);
        expect(Object.keys(freshHandlebars.partials).sort()).toEqual(beforeKeys);
        expect(Object.keys(freshHandlebars.helpers).sort()).toEqual(beforeHelpers);
        expect(Object.keys(freshHandlebars.partials).filter((k) => k.startsWith('science/'))).toEqual([]);
        expect(Object.keys(freshHandlebars.helpers).filter((k) => /science/i.test(k))).toEqual([]);
        expect(spy).not.toHaveBeenCalled();
        spy.mockRestore();
    });
    it('secondary Primary render is stable across a Science render after reset', async () => {
        const alone = await renderLessonTemplate(FULL, { type: 'secondary' });
        await renderScienceLesson(buildScienceLesson() as never);
        vi.resetModules();
        const { renderLessonTemplate: fresh } = await import('../lib/template-renderer');
        const after = await fresh(FULL, { type: 'secondary' });
        expect(after).toBe(alone);
    });
});

describe('RN16 CSS safety', () => {
    it('Science CSS has no forbidden token, registered fonts, and tall write rows', () => {
        const raw = getScienceStyles();
        const css: string = raw.replace(/\/\*[\s\S]*?\*\//g, '');
        for (const token of [
            'rgba(',
            'hsla(',
            'opacity',
            'box-shadow',
            'text-shadow',
            'gradient',
            'filter',
            'backdrop-filter',
            'mix-blend-mode',
            '@import',
            'url(',
        ]) {
            expect(css.includes(token), `forbidden ${token}`).toBe(false);
        }
        const families = Array.from(css.matchAll(/font-family:\s*([^;]+);/g)).map((m) => m[1]);
        expect(families.length).toBeGreaterThan(0);
        const allowed = ['Merriweather', 'Open Sans', 'Sarabun', 'Fredoka', 'Mitr', 'Quicksand', 'serif', 'sans-serif', 'monospace'];
        for (const list of families) {
            for (const name of list.split(',')) {
                const clean = name.replace(/["']/g, '').trim();
                expect(allowed).toContain(clean);
            }
        }
        const rules = css.split('}');
        for (const rule of rules) {
            const lower = rule.toLowerCase();
            if (lower.includes('dashed') || lower.includes('dotted')) {
                expect(rule.includes('border-radius')).toBe(false);
            }
        }
        const writeRule = rules.find((rule) => rule.includes('[data-write-row]'));
        expect(writeRule).toBeDefined();
        const height = writeRule?.match(/min-height:\s*([\d.]+)mm/);
        expect(height).not.toBeNull();
        expect(Number(height?.[1])).toBeGreaterThanOrEqual(9);
    });
});

describe('RN17 type export', () => {
    it('scienceDocumentTitle and renderers hold the promised types', async () => {
        expectTypeOf<Awaited<ReturnType<typeof renderScienceDocument>>>().toEqualTypeOf<string>();
        expectTypeOf<ReturnType<typeof scienceDocumentTitle>>().toEqualTypeOf<string>();
        const pkg = buildSciencePackage();
        const title: string = scienceDocumentTitle(pkg as never);
        expect(typeof title).toBe('string');
        const key: string = await scienceAnswerKey(lessonOf(pkg) as never);
        expect(typeof key).toBe('string');
    });
});

describe('thai slot order', () => {
    it('synthetic fixture holds no Thai character', () => {
        const raw = JSON.stringify(buildSciencePackage());
        expect(new RegExp(THAI_CHAR).test(raw)).toBe(false);
        expect(thaiText(0x0e01).length).toBe(1);
    });
});
