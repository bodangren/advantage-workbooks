import fs from 'fs/promises';
import path from 'path';
import Handlebars from 'handlebars';
import { escapeHtml } from '../document-wrapper/utils';
import { wrapSingleLessonDocument } from '../workbook-document-wrapper';
import { MATH_STEP_IDS, type MathLesson } from '../workbook-schema';
import { getMathStyles } from './styles';
import type { MathPackage } from './package';

/** The CSS page size of a Math lesson: the 210 mm by 285 mm book page. */
export const MATH_PAGE_SIZE = '210mm 285mm';

/** The series name of the Math book. */
const SERIES_NAME = 'Math Advantage';

/** The marker that the shell holds where the Math style block goes. */
const STYLE_MARKER = '<!--math:style-->';

/** The lesson step, as the schema types it. */
type Step = MathLesson['steps'][number];

/** One number token: a comma-grouped whole number, or a run of digits. */
const NUMBER_TOKEN = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)`;

/** The left boundary of one number token: no digit, comma, point, slash or letter before it. */
const TOKEN_LEFT = String.raw`(?<![\d,./A-Za-z])`;

/** The right boundary of one number token: no digit, slash or letter after it, and no decimal. */
const TOKEN_RIGHT = String.raw`(?![\d/A-Za-z]|[.,]\d)`;

/**
 * The typed fraction and mixed-number forms of the grade 4 print. The first branch reads a mixed
 * number (`2 1/3`, whole part plain or comma-grouped as `1,250 1/3`) and the second reads a
 * fraction (`1/2`). Each part is a whole number token, and the token boundaries keep a part of a
 * longer number, a decimal, a longer slash chain and a spaced slash out of the match.
 */
const MATH_TEXT_PATTERN = new RegExp(
    `${TOKEN_LEFT}(${NUMBER_TOKEN})[ \\u00A0]+(${NUMBER_TOKEN})\\/(${NUMBER_TOKEN})${TOKEN_RIGHT}` +
        `|${TOKEN_LEFT}(${NUMBER_TOKEN})\\/(${NUMBER_TOKEN})${TOKEN_RIGHT}`,
    'g',
);

/**
 * Builds the fraction markup of one numerator and one denominator.
 * @param num The escaped numerator text.
 * @param den The escaped denominator text.
 * @returns The fraction element, with its two children in order.
 */
function fractionMarkup(num: string, den: string): string {
    return `<span data-frac><span data-frac-num>${num}</span><span data-frac-den>${den}</span></span>`;
}

/**
 * Builds the HTML of one lesson text for the grade 4 print: a typed fraction becomes a stacked
 * fraction, a typed mixed number becomes a whole number and a stacked fraction, and every other
 * character prints as typed and escaped.
 * @param text The plain text of one field.
 * @returns The HTML text, with escaped plain text around the converted forms.
 */
function mathTextHtml(text: string): string {
    let html = '';
    let last = 0;
    for (const match of text.matchAll(MATH_TEXT_PATTERN)) {
        const index = match.index ?? 0;
        html += escapeHtml(text.slice(last, index));
        if (match[3] !== undefined) {
            html += `<span data-mixed>${escapeHtml(match[1])} ${fractionMarkup(
                escapeHtml(match[2]),
                escapeHtml(match[3]),
            )}</span>`;
        } else {
            html += fractionMarkup(escapeHtml(match[4]), escapeHtml(match[5]));
        }
        last = index + match[0].length;
    }
    return html + escapeHtml(text.slice(last));
}

/**
 * Converts the typed fraction forms of every field of a lesson view when the lesson grade is 4.
 * A view of grade 3, 5 or 6 stays as it is, so the body of those grades stays byte-equal. The
 * converted string is a safe string, so the bilingual partial prints its markup and keeps its
 * own bytes.
 * @param value A value of the lesson view.
 * @returns The value, with each `en` string of grade 4 converted.
 */
function convertLessonText(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(convertLessonText);
    }
    if (value === null || typeof value !== 'object' || value instanceof Handlebars.SafeString) {
        return value;
    }
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        out[key] =
            key === 'en' && typeof child === 'string'
                ? new Handlebars.SafeString(mathTextHtml(child))
                : convertLessonText(child);
    }
    return out;
}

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
 * The answer fields of the step stay out of the view, because the student book holds no key.
 * @param step The step of the lesson.
 * @param lesson The lesson, for its pictures.
 * @returns The view of the step.
 */
function stepView(step: Step, lesson: MathLesson): Record<string, unknown> {
    const base: Record<string, unknown> = {
        ...step,
        pictures: lesson.pictures.filter((picture) => picture.step === step.id),
        subtitle: `Step ${step.number} of ${MATH_STEP_IDS.length}`,
    };
    switch (step.id) {
        case 'warm-up': {
            const warmUp = step as MathLesson['steps'][0];
            return { ...base, items: withPos(warmUp.items) };
        }
        case 'key-words': {
            const keyWords = step as MathLesson['steps'][1];
            return { ...base, words: withPos(keyWords.words) };
        }
        case 'learn': {
            const learn = step as MathLesson['steps'][2];
            return { ...base, steps: withPos(learn.steps) };
        }
        case 'try-together': {
            const tryTogether = step as MathLesson['steps'][3];
            return { ...base, items: withPos(tryTogether.items) };
        }
        case 'practice': {
            const practice = step as MathLesson['steps'][4];
            return { ...base, items: withPos(practice.items) };
        }
        case 'check': {
            const check = step as MathLesson['steps'][7];
            return {
                ...base,
                items: withPos(check.items).map((item) => ({
                    ...item,
                    options: item.options.map((option, index) => ({ ...option, letter: letterOf(index) })),
                })),
            };
        }
        case 'play': {
            const play = step as MathLesson['steps'][8];
            return { ...base, items: withPos(play.items) };
        }
        case 'challenge': {
            const challenge = step as MathLesson['steps'][9];
            return { ...base, items: withPos(challenge.items) };
        }
        case 'language-questions': {
            const language = step as MathLesson['steps'][10];
            return { ...base, questions: withPos(language.questions) };
        }
        case 'lesson-reflection': {
            const reflection = step as MathLesson['steps'][11];
            return { ...base, prompts: withPos(reflection.prompts) };
        }
        default:
            return base;
    }
}

/**
 * Reads one partial or the shell of the Math folder.
 * @param name The file name without the `.html` suffix.
 * @returns The template source.
 */
async function readMathTemplate(name: string): Promise<string> {
    return fs.readFile(path.join(process.cwd(), 'templates', 'partials', 'math', `${name}.html`), 'utf8');
}

/**
 * Renders the fragment of one Math lesson: the style block, the header, and the 12 steps in order.
 * It uses its own Handlebars environment, so the global Handlebars keeps its partials and helpers.
 * The fragment has no document head and no title element.
 * @param lesson The Math lesson, schema-checked.
 * @returns The HTML fragment, with one `style[data-math]` element.
 */
export async function renderMathLesson(lesson: MathLesson): Promise<string> {
    const env = Handlebars.create();
    for (const id of [...MATH_STEP_IDS, 'bilingual', 'picture']) {
        env.registerPartial(`math/${id}`, await readMathTemplate(id));
    }
    const shell = env.compile(await readMathTemplate('shell'));
    const lessonView = { ...lesson, steps: lesson.steps.map((step) => stepView(step, lesson)) };
    const view = lesson.grade === 4 ? convertLessonText(lessonView) : lessonView;
    const body = shell(view);
    const style = `<style data-math>\n${getMathStyles()}\n</style>`;
    return body.replace(STYLE_MARKER, () => style);
}

/**
 * Builds the title of a Math lesson document, the text of its title element.
 * @param pkg The Math package, with its meta and its lesson.
 * @returns The title, with the lesson number and the English lesson title.
 */
export function mathDocumentTitle(pkg: MathPackage): string {
    return `Math Advantage Workbook - Lesson ${pkg.lesson.lesson_number}: ${pkg.meta.title}`;
}

/**
 * Renders the full HTML document of one Math lesson for Paged.js. The print wrapper builds the
 * head, and this function replaces its title with the Math title.
 * @param pkg The Math package, schema-checked.
 * @returns The HTML document, with one title element.
 */
export async function renderMathDocument(pkg: MathPackage): Promise<string> {
    const lessonHtml = await renderMathLesson(pkg.lesson);
    const html = wrapSingleLessonDocument(lessonHtml, null, {
        seriesName: SERIES_NAME,
        seriesLevel: `Grade ${pkg.lesson.grade}`,
        seriesTagline: '',
        type: 'primary',
        look: 'chibi-quest',
        pageSize: MATH_PAGE_SIZE,
    });
    const title = `<title>${escapeHtml(mathDocumentTitle(pkg))}</title>`;
    return html.replace(/<title>[\s\S]*?<\/title>/, () => title);
}
