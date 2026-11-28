import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { backText } from '../lib/covers/back-text';
import { COVER_BOOKS, coverBook } from '../lib/covers/catalogue';
import { checkCoverText } from '../lib/covers/check';
import { CoverDataSchema, CoverSeriesSchema } from '../lib/covers/schema';

// Track book_covers_20261007, Phase 4: the copy check (R5) and the "first book" wording. The wording
// is true only for the first book of each series: Origins 1, Quest 4, and Adventure 7.1. The Thai
// is written as \u escapes: these are the forms of the approved Origins 1 and Quest 4 back texts.
const RULE = 'first-book-wording';
const THAI = /[฀-๿]/;

const PHRASES = {
    'first step (English)': 'the first step of your journey',
    'first book (English)': 'the first book',
    'first book of the series (English)': 'First Book of the Series',
    'first step (Thai, Origins 1 back text)': 'ก้าวแรก',
    'is the first book (Thai, Quest 4 back text)': 'เป็นเล่มแรก',
    'first book of the series (Thai, Quest 4 back text)': 'เป็นเล่มแรกของซีรีส์',
};

const FIRST_BOOKS = COVER_BOOKS.filter((id, i) => i === 0 || coverBook(COVER_BOOKS[i - 1]).series !== coverBook(id).series);
const LATER_BOOKS = COVER_BOOKS.filter((id) => !FIRST_BOOKS.includes(id));

const coversDir = path.join(process.cwd(), '..', 'content', 'covers');
const readJson = (file: string) => JSON.parse(fs.readFileSync(path.join(coversDir, file), 'utf8'));
const series = CoverSeriesSchema.parse(readJson('series.json'));
const approved = (id: string) => CoverDataSchema.parse(readJson(`${id}.json`));

/** The error text of a call that must throw. */
const thrown = (fn: () => unknown): string => {
    try {
        fn();
    } catch (e) {
        return (e as Error).message;
    }
    return '';
};

describe('first book of each series (the catalogue)', () => {
    it('is Origins 1, Quest 4, and Adventure 7.1', () => {
        expect(FIRST_BOOKS).toEqual(['origins-1', 'quest-4', 'adventure-7.1']);
        expect(LATER_BOOKS).toHaveLength(COVER_BOOKS.length - 3);
    });
});

describe('copy check: first-book wording on a book that is not first', () => {
    for (const [name, phrase] of Object.entries(PHRASES)) {
        it(`flags "${name}" on every book that is not the first of its series, with the rule and the book id`, () => {
            for (const id of LATER_BOOKS) {
                const errors = checkCoverText(coverBook(id), [{ field: 'back.book', text: `**{book}** ${phrase} **{lessons}**` }]);
                expect(errors.length, id).toBeGreaterThanOrEqual(1);
                for (const error of errors) {
                    expect(error, id).toContain(RULE);
                    expect(error, id).toContain(id);
                    expect(error, id).toContain('back.book');
                    expect(error, id).not.toMatch(THAI);
                }
            }
        });

        it(`allows "${name}" on Origins 1, Quest 4, and Adventure 7.1`, () => {
            for (const id of FIRST_BOOKS) {
                expect(checkCoverText(coverBook(id), [{ field: 'back.book', text: `**{book}** ${phrase} **{lessons}**` }]), id).toEqual([]);
            }
        });
    }

    it('checks every field and names the field of the wording', () => {
        const errors = checkCoverText(coverBook('quest-5'), [
            { field: 'series.Quest[0]', text: '{series}' },
            { field: 'back.canDo[1]', text: PHRASES['first step (Thai, Origins 1 back text)'] },
        ]);
        expect(errors.length).toBeGreaterThanOrEqual(1);
        expect(errors.every((e) => e.startsWith('back.canDo[1]') && e.includes(RULE) && e.includes('quest-5'))).toBe(true);
    });

    it('does not flag other uses of the word "first"', () => {
        for (const id of LATER_BOOKS) {
            expect(checkCoverText(coverBook(id), [{ field: 'f', text: 'Read the first story. **{book}** has **{lessons}** lessons.' }]), id).toEqual([]);
        }
    });
});

describe('copy check: the approved back texts', () => {
    it('still pass for the five approved books (no false alarm)', () => {
        for (const id of ['origins-1', 'origins-2', 'origins-3.1', 'origins-3.2', 'quest-4']) {
            expect(() => backText(coverBook(id), approved(id), series), id).not.toThrow();
        }
    });

    it('fail for the Quest 4 text on every later book, with the rule and the book id, not the Thai text', () => {
        for (const id of LATER_BOOKS) {
            const message = thrown(() => backText(coverBook(id), approved('quest-4'), series));
            expect(message, id).toContain(RULE);
            expect(message, id).toContain(id);
            expect(message, id).toContain('back.book');
            expect(message, id).not.toMatch(THAI);
        }
    });

    it('fail for the Origins 1 text ("first step") on every later book, with the rule and the book id', () => {
        for (const id of LATER_BOOKS) {
            const message = thrown(() => backText(coverBook(id), approved('origins-1'), series));
            expect(message, id).toContain(RULE);
            expect(message, id).toContain(id);
            expect(message, id).not.toMatch(THAI);
        }
    });

    it('allow the Quest 4 text on Quest 4, and the Origins 1 text on Origins 1', () => {
        expect(() => backText(coverBook('quest-4'), approved('quest-4'), series)).not.toThrow();
        expect(() => backText(coverBook('origins-1'), approved('origins-1'), series)).not.toThrow();
    });
});
