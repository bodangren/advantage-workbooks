import fs from 'fs/promises';
import path from 'path';
import Handlebars from 'handlebars';
import { escapeHtml } from '../document-wrapper/utils';
import { wrapSingleLessonDocument } from '../workbook-document-wrapper';
import { SCIENCE_STEP_IDS, type ScienceLesson } from '../workbook-schema';
import { scienceAnswerKey } from './answer-key';
import { getScienceStyles } from './styles';
import type { SciencePackage } from './package';

/** The CSS page size of a Science lesson: the 210 mm by 285 mm book page. */
export const SCIENCE_PAGE_SIZE = '210mm 285mm';

/** The series name of the Science book. */
const SERIES_NAME = 'Science Advantage';

/** The marker that the shell holds where the Science style block goes. */
const STYLE_MARKER = '<!--science:style-->';

/** The marker that the shell holds where the answer key goes. */
const KEY_MARKER = '<!--science:key-->';

/** The lesson step, as the schema types it. */
type Step = ScienceLesson['steps'][number];

/**
 * Gives the capital letter of a position: 0 is A, 1 is B.
 * @param index The zero-based position.
 * @returns The letter, one ASCII capital.
 */
function letterOf(index: number): string {
    return String.fromCharCode(65 + index);
}

/**
 * Adds the 1-based position of each item, so a numbered list prints 1 to n.
 * @param items The items of one list.
 * @returns A copy of each item with its `pos` field.
 */
function withPos<T extends object>(items: T[]): Array<T & { pos: number }> {
    return items.map((item, index) => ({ ...item, pos: index + 1 }));
}

/**
 * Builds the view of one step: its fields, its pictures, and the values that a partial prints.
 * @param step The step of the lesson.
 * @param lesson The lesson, for its pictures.
 * @returns The view of the step.
 */
function stepView(step: Step, lesson: ScienceLesson): Record<string, unknown> {
    const base: Record<string, unknown> = { ...step, pictures: lesson.pictures.filter((picture) => picture.step === step.id) };
    switch (step.id) {
        case 'read-the-article': {
            const read = step as ScienceLesson['steps'][2];
            return { ...base, paragraphs: withPos(read.paragraphs) };
        }
        case 'collect-vocabulary': {
            const collect = step as ScienceLesson['steps'][3];
            return { ...base, writeRows: Array.from({ length: collect.rows }, () => ({})) };
        }
        case 'investigate': {
            const investigate = step as ScienceLesson['steps'][4];
            return { ...base, procedure: withPos(investigate.procedure) };
        }
        case 'record-data': {
            const record = step as ScienceLesson['steps'][5];
            return {
                ...base,
                isTable: record.mode === 'table',
                rowCells: Array.from({ length: record.rows }, () => ({ cells: record.columns.map(() => ({})) })),
            };
        }
        case 'comprehension-check': {
            const check = step as ScienceLesson['steps'][6];
            return {
                ...base,
                questions: withPos(check.questions).map((question) => ({
                    ...question,
                    options: question.options.map((option, index) => ({ letter: letterOf(index), text: option.text })),
                })),
            };
        }
        case 'vocabulary-practice': {
            const vocab = step as ScienceLesson['steps'][8];
            const byId = new Map(vocab.match.map((item) => [item.id, item] as const));
            const definitions = vocab.definition_order.map((id, index) => {
                const item = byId.get(id);
                if (!item) throw new Error('A definition order names no match item.');
                return { letter: letterOf(index), definition: item.definition };
            });
            return {
                ...base,
                matchRows: vocab.match.map((item, index) => ({ pos: index + 1, word: item.word })),
                definitions,
                fill: withPos(vocab.fill),
                wordBank: vocab.word_bank.map((word) => ({ word })),
            };
        }
        case 'language-questions': {
            const language = step as ScienceLesson['steps'][10];
            return { ...base, questions: withPos(language.questions) };
        }
        default:
            return base;
    }
}

/**
 * Reads one partial or the shell of the Science folder.
 * @param name The file name without the `.html` suffix.
 * @returns The template source.
 */
async function readScienceTemplate(name: string): Promise<string> {
    return fs.readFile(path.join(process.cwd(), 'templates', 'partials', 'science', `${name}.html`), 'utf8');
}

/**
 * Renders the fragment of one Science lesson: the style block, the header, the 12 steps in order,
 * and the answer key last. It uses its own Handlebars environment, so the global Handlebars keeps
 * its partials and helpers. The fragment has no document head and no title element.
 * @param lesson The Science lesson, schema-checked.
 * @returns The HTML fragment, with one `style[data-science]` element.
 */
export async function renderScienceLesson(lesson: ScienceLesson): Promise<string> {
    const env = Handlebars.create();
    for (const id of [...SCIENCE_STEP_IDS, 'bilingual', 'picture']) {
        env.registerPartial(`science/${id}`, await readScienceTemplate(id));
    }
    const shell = env.compile(await readScienceTemplate('shell'));
    const view = { ...lesson, steps: lesson.steps.map((step) => stepView(step, lesson)) };
    const body = shell(view);
    const key = await scienceAnswerKey(lesson);
    const style = `<style data-science>\n${getScienceStyles()}\n</style>`;
    return body.replace(STYLE_MARKER, () => style).replace(KEY_MARKER, () => key);
}

/**
 * Builds the title of a Science lesson document, the text of its title element.
 * @param pkg The Science package, with its meta and its lesson.
 * @returns The title, with the lesson number and the English lesson title.
 */
export function scienceDocumentTitle(pkg: SciencePackage): string {
    return `Science Advantage Workbook - Lesson ${pkg.lesson.lesson_number}: ${pkg.meta.title}`;
}

/**
 * Renders the full HTML document of one Science lesson for Paged.js. The print wrapper builds the
 * head, and this function replaces its Primary title with the Science title.
 * @param pkg The Science package, schema-checked.
 * @returns The HTML document, with one title element.
 */
export async function renderScienceDocument(pkg: SciencePackage): Promise<string> {
    const lessonHtml = await renderScienceLesson(pkg.lesson);
    const html = wrapSingleLessonDocument(lessonHtml, null, {
        seriesName: SERIES_NAME,
        seriesLevel: `Grade ${pkg.lesson.grade}`,
        seriesTagline: '',
        type: 'primary',
        look: 'chibi-quest',
        pageSize: SCIENCE_PAGE_SIZE,
    });
    const title = `<title>${escapeHtml(scienceDocumentTitle(pkg))}</title>`;
    return html.replace(/<title>[\s\S]*?<\/title>/, () => title);
}
