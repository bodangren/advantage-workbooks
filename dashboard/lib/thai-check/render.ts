import type { LessonPackage } from '../lesson-package/schema';

/** One package in a book, with its package id. */
export interface ThaiCheckPackage {
    id: string;
    pkg: LessonPackage;
}

/** One book with its packages in reading order. */
export interface ThaiCheckBook {
    id: string;
    packages: ThaiCheckPackage[];
}

/** The page input. */
export interface ThaiCheckInput {
    title: string;
    date: string;
    rev: number;
    books: ThaiCheckBook[];
}

/** One missing text on one side of a row. */
export interface ThaiCheckGap {
    row: string;
    reason: 'empty-thai' | 'no-thai-paragraph' | 'no-english-paragraph';
}

/** The rendered page and its counts. */
export interface ThaiCheckPage {
    html: string;
    books: number;
    packages: number;
    rows: number;
    gaps: ThaiCheckGap[];
    chars: number;
    rowIds: string[];
}

/** The text of a Thai cell with no Thai text. */
const MISSING_TEXT = '[MISSING: no Thai text]';

/** The text of an English cell with no English text. */
const MISSING_ENGLISH_TEXT = '[MISSING: no English text]';

/** The intro text of the page. */
const INTRO_TEXT =
    'Check the Thai text of each lesson below. Each row has an ID, the English, and the Thai. Reply in the Tasks item. Write All OK, or write the ID and the fix for each row to change. The approval of this level follows your word.';

/** The style of the page. */
const STYLE_TEXT =
    'body{font-family:"Noto Sans Thai","TH Sarabun New",Tahoma,sans-serif;margin:16px;color:#111111}' +
    'table.side{border-collapse:collapse;width:100%}' +
    'th,td{border:1px solid #999999;padding:4px;vertical-align:top}' +
    'pre{white-space:pre-wrap;margin:0;font-family:"Noto Sans Thai","TH Sarabun New",Tahoma,sans-serif}' +
    '.part td{background:#dddddd;font-weight:bold}' +
    'h1,h2,h3{font-family:"Noto Sans Thai","TH Sarabun New",Tahoma,sans-serif}';

/**
 * Escapes one string for a text or an attribute value.
 * @param value The raw string.
 * @returns The escaped string.
 */
function escapeText(value: string): string {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

/**
 * Decodes the five entities of the page. The amp entity decodes last.
 * @param text The escaped text.
 * @returns The decoded text.
 */
function decodeEntities(text: string): string {
    return text
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        .replaceAll('&amp;', '&');
}

/**
 * Tests one date value.
 * @param value The date text.
 * @returns True for a real form with month 01 to 12 and day 01 to 31.
 */
function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

/**
 * Gives the row prefix of one package id.
 * @param packageId The package id, for example `quest-5/l01`.
 * @returns The prefix, for example `Q5-L01`.
 */
export function rowPrefix(packageId: string): string {
    const slash = packageId.indexOf('/');
    const book = slash >= 0 ? packageId.slice(0, slash) : packageId;
    const stem = slash >= 0 ? packageId.slice(slash + 1) : '';
    const dash = book.indexOf('-');
    const letter = book.charAt(0).toUpperCase();
    const rest = book.slice(dash + 1);
    return `${letter}${rest}-${stem.toUpperCase()}`;
}

/** One row of a lesson table. */
interface RowData {
    id: string;
    en: string;
    th: string;
}

/**
 * Builds the markup of one data row.
 * @param row The row id and cell texts.
 * @returns The row markup.
 */
function rowHtml(row: RowData): string {
    const id = escapeText(row.id);
    return `<tr id="${id}"><td class="id">${id}</td><td><pre>${escapeText(row.en)}</pre></td><td><pre>${escapeText(row.th)}</pre></td></tr>`;
}

/**
 * Builds the markup of one part row.
 * @param label The part label.
 * @returns The row markup.
 */
function partHtml(label: string): string {
    return `<tr class="part"><td colspan="3">${escapeText(label)}</td></tr>`;
}

/**
 * Renders the Thai-check page from the input books.
 * @param input The title, date, revision, and books.
 * @returns The page markup and counts.
 */
export function renderThaiCheck(input: ThaiCheckInput): ThaiCheckPage {
    if (input.books.length === 0 || input.books.some((book) => book.packages.length === 0)) {
        throw new Error('no packages: the input holds no package');
    }
    if (!isValidDate(input.date)) {
        throw new Error(`invalid date: ${input.date}`);
    }
    if (typeof input.rev !== 'number' || !Number.isInteger(input.rev) || input.rev <= 0) {
        throw new Error(`invalid rev: ${String(input.rev)}`);
    }
    const seenPackageIds = new Set<string>();
    for (const book of input.books) {
        for (const entry of book.packages) {
            if (seenPackageIds.has(entry.id)) {
                throw new Error(`duplicate package id: ${entry.id}`);
            }
            seenPackageIds.add(entry.id);
        }
    }

    const gaps: ThaiCheckGap[] = [];
    const rowIds: string[] = [];
    const seenRowIds = new Set<string>();
    const bookParts: string[] = [];
    let packageCount = 0;

    for (const book of input.books) {
        packageCount += book.packages.length;
        bookParts.push(`<h2>${escapeText(book.id)} \u2014 ${book.packages.length} lessons</h2>`);
        for (const entry of book.packages) {
            const pkg = entry.pkg;
            const prefix = rowPrefix(entry.id);
            const lessonParts: string[] = [];
            lessonParts.push(`<h3>${escapeText(prefix)} \u2014 ${escapeText(pkg.meta.title)}</h3>`);
            lessonParts.push('<table class="side">');
            lessonParts.push('<tr><th>ID</th><th>English</th><th>Thai \u2014 OK / change?</th></tr>');

            let sentenceNo = 0;
            const addRow = (id: string, en: string, th: string): void => {
                if (seenRowIds.has(id)) {
                    throw new Error(`duplicate row id: ${id}`);
                }
                seenRowIds.add(id);
                rowIds.push(id);
                lessonParts.push(rowHtml({ id, en, th }));
            };

            pkg.text.paragraphs.forEach((paragraphText, paraIndex) => {
                lessonParts.push(partHtml(`Paragraph ${paraIndex + 1}`));
                const thaiPara = pkg.thai.paragraphs[paraIndex];
                if (!thaiPara || thaiPara.length === 0) {
                    sentenceNo += 1;
                    const id = `${prefix}-T${sentenceNo}`;
                    gaps.push({ row: id, reason: 'no-thai-paragraph' });
                    addRow(id, paragraphText, MISSING_TEXT);
                    return;
                }
                for (const pair of thaiPara) {
                    sentenceNo += 1;
                    const id = `${prefix}-T${sentenceNo}`;
                    if (pair.th.trim().length === 0) {
                        gaps.push({ row: id, reason: 'empty-thai' });
                        addRow(id, pair.en, MISSING_TEXT);
                    } else {
                        addRow(id, pair.en, pair.th);
                    }
                }
            });

            for (let paraIndex = pkg.text.paragraphs.length; paraIndex < pkg.thai.paragraphs.length; paraIndex += 1) {
                lessonParts.push(partHtml(`Paragraph ${paraIndex + 1}`));
                const thaiPara = pkg.thai.paragraphs[paraIndex];
                if (!thaiPara || thaiPara.length === 0) {
                    sentenceNo += 1;
                    const id = `${prefix}-T${sentenceNo}`;
                    gaps.push({ row: id, reason: 'no-english-paragraph' });
                    addRow(id, MISSING_ENGLISH_TEXT, MISSING_TEXT);
                } else {
                    for (const pair of thaiPara) {
                        sentenceNo += 1;
                        const id = `${prefix}-T${sentenceNo}`;
                        gaps.push({ row: id, reason: 'no-english-paragraph' });
                        addRow(id, MISSING_ENGLISH_TEXT, pair.th.trim().length === 0 ? MISSING_TEXT : pair.th);
                    }
                }
            }

            lessonParts.push(partHtml('Glossary'));
            pkg.glossary.forEach((item, glossIndex) => {
                const id = `${prefix}-G${glossIndex + 1}`;
                const en = `${item.word} (${item.pos})\n${item.definition}\nExample: ${item.example}`;
                if (item.thai.trim().length === 0) {
                    gaps.push({ row: id, reason: 'empty-thai' });
                    addRow(id, en, MISSING_TEXT);
                } else {
                    addRow(id, en, item.thai);
                }
            });

            lessonParts.push(partHtml('Summary'));
            const summaryId = `${prefix}-SUM`;
            if (pkg.thai.summary.trim().length === 0) {
                gaps.push({ row: summaryId, reason: 'empty-thai' });
                addRow(summaryId, pkg.text.summary, MISSING_TEXT);
            } else {
                addRow(summaryId, pkg.text.summary, pkg.thai.summary);
            }

            lessonParts.push('</table>');
            bookParts.push(lessonParts.join('\n'));
        }
    }

    const titleText = `Thai check \u2014 ${input.title} \u2014 ${input.date} (rev ${input.rev})`;
    const bodyParts: string[] = [
        `<h1>${escapeText(titleText)}</h1>`,
        `<p class="intro">${escapeText(INTRO_TEXT)}</p>`,
        `<p class="note">Lessons: ${packageCount}. Rows: ${rowIds.length}. Gaps: ${gaps.length}.</p>`,
        ...bookParts,
    ];
    const html = [
        '<!DOCTYPE html>',
        '<html lang="en"><head><meta charset="utf-8">',
        `<title>${escapeText(titleText)}</title>`,
        `<style>${STYLE_TEXT}</style></head><body>`,
        bodyParts.join('\n'),
        '</body></html>',
        '',
    ].join('\n');

    const bodyMatch = /<body[^>]*>([\s\S]*)<\/body>/.exec(html);
    const bodyText = bodyMatch ? decodeEntities(bodyMatch[1].replace(/<[^>]*>/g, '')) : '';
    return {
        html,
        books: input.books.length,
        packages: packageCount,
        rows: rowIds.length,
        gaps,
        chars: bodyText.length,
        rowIds,
    };
}
