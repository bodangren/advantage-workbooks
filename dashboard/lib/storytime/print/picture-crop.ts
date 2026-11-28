import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STORYTIME_ROOT } from '../files';

/**
 * The thumbnail crop table (Task 5.5d, audit finding m-5): a book-only cut of one line-art file.
 * The Read-it thumbnail of the student book shows the cut. The resolver and the A3 reader pages
 * keep the whole line art, so the readers do not change.
 */

/** One entry of the crop table. */
export interface StorytimePictureCropEntry {
    /** The line-art file name that the Forge manifest gives. */
    sourceFile: string;
    /** The SHA-256 of the source bytes. */
    sourceSha256: string;
    /** The box `[x, y, width, height]` in source pixels. The cut keeps these pixels with no resample. */
    box: [number, number, number, number];
}

/** The crop table, by picture row id. */
export type StorytimePictureCropTable = Record<string, StorytimePictureCropEntry>;

/** The data file of the table (Level 2). */
const CROP_TABLE_FILE = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures-crop.json');

/** The folder of the committed cut files, one `<rowId>-crop-v1.png` for each table entry. */
const CROP_FOLDER = path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures-fix');

/** The SHA-256 of one file, in lower-case hex. */
const sha256Of = (file: string): string => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/**
 * Reads the crop table from its data file. A content tree with no data file has an empty table.
 * @returns The table, by picture row id.
 * @throws Error When the data file is not valid JSON, or a read fails for a reason other than a missing file.
 */
export function readStorytimePictureCropTable(): StorytimePictureCropTable {
    let text: string;
    try {
        text = fs.readFileSync(CROP_TABLE_FILE, 'utf8');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};
        throw error;
    }
    return JSON.parse(text) as StorytimePictureCropTable;
}

/**
 * Gives the file that a student-book thumbnail loads. A listed row gets its committed cut. An
 * unlisted row keeps its file.
 * @param rowId The picture-list row id.
 * @param file The absolute path of the resolved line-art file of the row.
 * @param table The crop table; the data file when absent.
 * @returns The absolute path of the cut, or `file` when the row has no entry.
 * @throws Error When the source bytes differ from the table, or the cut file is missing. The message starts with `picture crop:`.
 */
export function storytimePictureCropFile(rowId: string, file: string, table: StorytimePictureCropTable = readStorytimePictureCropTable()): string {
    if (!Object.prototype.hasOwnProperty.call(table, rowId)) return file;
    const entry = table[rowId];
    if (path.basename(file) !== entry.sourceFile || sha256Of(file) !== entry.sourceSha256) {
        throw new Error(`picture crop: the source of the row ${rowId} is not the table source ${entry.sourceFile}`);
    }
    const cut = path.join(CROP_FOLDER, `${rowId}-crop-v1.png`);
    if (!fs.existsSync(cut)) throw new Error(`picture crop: the cut of the row ${rowId} is missing`);
    return cut;
}
