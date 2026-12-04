import fs from 'fs/promises';
import path from 'path';
import Handlebars from 'handlebars';
import type { Bilingual, ScienceLesson } from '../workbook-schema';

/** The answer reference of an inquiry step: a model answer, or the open flag. */
type InquiryAnswer = { kind: 'model'; text: Bilingual } | { kind: 'open' };

/** One printed key item: its position number, its value, and the part of a match or fill item. */
type KeyItem = { n: number; value: string; part?: 'match' | 'fill' };

/** One key item that holds a bilingual model answer. */
type KeyModel = { n: number; model: Bilingual };

/** One graded step of the key. */
type KeyEntry = {
    step: string;
    number: number;
    open: boolean;
    model: Bilingual | null;
    items: KeyItem[];
    models: KeyModel[];
};

/**
 * Gives the capital letter of a position: 0 is A, 1 is B.
 * @param index The zero-based position.
 * @returns The letter, one ASCII capital.
 */
function letterOf(index: number): string {
    if (index < 0) throw new Error('A letter needs a position of zero or more.');
    return String.fromCharCode(65 + index);
}

/**
 * Builds the key entry of an inquiry step, from its answer reference.
 * @param step The step with an `answer` field.
 * @returns The entry: the open flag, or the model answer.
 */
function answerEntry(step: { id: string; number: number; answer: InquiryAnswer }): KeyEntry {
    const answer = step.answer;
    return {
        step: step.id,
        number: step.number,
        open: answer.kind === 'open',
        model: answer.kind === 'model' ? answer.text : null,
        items: [],
        models: [],
    };
}

/**
 * Builds the key entries of a lesson, in step order: steps 5 to 11, the graded steps.
 * Each printed number is the position of its item, and each letter is the position of its option.
 * @param lesson The Science lesson, with its answer references.
 * @returns The key entries, one for each graded step.
 */
function keyEntries(lesson: ScienceLesson): KeyEntry[] {
    const entries: KeyEntry[] = [];
    for (const step of lesson.steps) {
        if ('answer' in step) {
            entries.push(answerEntry(step));
        } else if (step.id === 'comprehension-check') {
            const check = step as ScienceLesson['steps'][6];
            const items = check.questions.map((question, index): KeyItem => {
                const at = question.options.findIndex((option) => option.id === question.answer_option_id);
                if (at < 0) throw new Error('The answer names no option of its question.');
                return { n: index + 1, value: letterOf(at) };
            });
            entries.push({ step: step.id, number: step.number, open: false, model: null, items, models: [] });
        } else if (step.id === 'vocabulary-practice') {
            const vocab = step as ScienceLesson['steps'][8];
            const matchItems = vocab.match.map((item, index): KeyItem => {
                const at = vocab.definition_order.indexOf(item.id);
                return { n: index + 1, value: letterOf(at), part: 'match' };
            });
            const fillItems = vocab.fill.map((item, index): KeyItem => ({ n: index + 1, value: item.answer_word, part: 'fill' }));
            entries.push({ step: step.id, number: step.number, open: false, model: null, items: [...matchItems, ...fillItems], models: [] });
        } else if (step.id === 'language-questions') {
            const language = step as ScienceLesson['steps'][10];
            const models = language.questions.map((question, index): KeyModel => ({ n: index + 1, model: question.model_answer }));
            entries.push({ step: step.id, number: step.number, open: false, model: null, items: [], models });
        }
    }
    return entries;
}

/**
 * Reads one partial of the Science folder.
 * @param name The file name without the `.html` suffix.
 * @returns The partial source.
 */
async function readScienceTemplate(name: string): Promise<string> {
    return fs.readFile(path.join(process.cwd(), 'templates', 'partials', 'science', `${name}.html`), 'utf8');
}

/**
 * Renders the answer key of a Science lesson as the last section of the lesson. It uses its own
 * Handlebars environment, so it registers no partial or helper in the global Handlebars.
 * @param lesson The Science lesson.
 * @returns The HTML of the key section, with the `data-answer-key` hook.
 */
export async function scienceAnswerKey(lesson: ScienceLesson): Promise<string> {
    const env = Handlebars.create();
    env.registerPartial('science/bilingual', await readScienceTemplate('bilingual'));
    const template = env.compile(await readScienceTemplate('answer-key'));
    return template({ entries: keyEntries(lesson) });
}
