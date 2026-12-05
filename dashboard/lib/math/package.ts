import fs from 'node:fs';
import { z } from 'zod';
import { BilingualSchema, MathLessonSchema, MathNodeIdSchema } from '../workbook-schema';

/** The four parts of a Math package that an approval can name. */
export const MATH_APPROVAL_PARTS = ['text', 'thai', 'pictures', 'lesson'] as const;

/** The largest package file that the reader accepts: 1 MiB. */
const MAX_PACKAGE_BYTES = 1024 * 1024;

/** The most `path: code` items that an error message holds. */
const MAX_MESSAGE_ITEMS = 5;

/** A label of a release or a book: lowercase letters, digits, and hyphens. */
const LABEL_PATTERN = /^[a-z0-9-]+$/;

/** A sha256 value: 64 lowercase hex characters. */
const SHA256_PATTERN = /^[0-9a-f]{64}$/;

/** The approval of one part: a status and an optional date. */
const ApprovalPartSchema = z.strictObject({
    status: z.enum(['draft', 'approved']),
    date: z.string().optional(),
});

/** One approval part that starts in draft. */
const DraftApprovalPart = ApprovalPartSchema.default({ status: 'draft' });

/** The approval of a package: every part defaults to draft. */
const ApprovalSchema = z.strictObject({
    text: DraftApprovalPart,
    thai: DraftApprovalPart,
    pictures: DraftApprovalPart,
    lesson: DraftApprovalPart,
});

/** The Math package: the lesson with its meta, its release pin, and its approval. */
export const MathPackageSchema = z.strictObject({
    version: z.literal(1),
    meta: z.strictObject({
        book: z.string().regex(LABEL_PATTERN),
        lesson_number: z.number().int().min(1),
        title: BilingualSchema.shape.en,
        grade: z.number().int().min(1).max(6),
        release_label: z.string().regex(LABEL_PATTERN),
        indicator: MathNodeIdSchema,
    }),
    release: z.strictObject({
        label: z.string().regex(LABEL_PATTERN),
        knowledge_space_sha256: z.string().regex(SHA256_PATTERN),
    }),
    lesson: MathLessonSchema,
    approval: ApprovalSchema.prefault({}),
});

/** A Math package. */
export type MathPackage = z.infer<typeof MathPackageSchema>;

/** The reason why a package file cannot be used. */
export type MathPackageFileErrorKind = 'missing_file' | 'bad_file' | 'bad_json' | 'bad_package';

/** An error from the package reader. Its message holds the kind and paths, never a value. */
export class MathPackageFileError extends Error {
    /** The reason of the failure. */
    readonly kind: MathPackageFileErrorKind;

    /**
     * Builds the error.
     * @param kind The reason of the failure.
     * @param message The message of the failure.
     */
    constructor(kind: MathPackageFileErrorKind, message: string) {
        super(message);
        this.name = 'MathPackageFileError';
        this.kind = kind;
    }
}

/**
 * Reads a package file as raw JSON.
 * @param file The path of the package file.
 * @returns The parsed JSON value of the file, with no schema check.
 */
export function readMathPackageFile(file: string): unknown {
    let stats: fs.Stats;
    try {
        stats = fs.statSync(file);
    } catch {
        throw new MathPackageFileError('missing_file', 'missing_file: the package file is missing.');
    }
    if (!stats.isFile()) throw new MathPackageFileError('bad_file', 'bad_file: the package path is not a regular file.');
    if (stats.size > MAX_PACKAGE_BYTES) {
        throw new MathPackageFileError('bad_file', 'bad_file: the package file is larger than 1 MiB.');
    }
    let text: string;
    try {
        text = fs.readFileSync(file, 'utf8');
    } catch {
        throw new MathPackageFileError('bad_file', 'bad_file: the package file cannot be read.');
    }
    try {
        return JSON.parse(text);
    } catch {
        throw new MathPackageFileError('bad_json', 'bad_json: the package file is not JSON.');
    }
}

/**
 * Loads and validates a package file.
 * @param file The path of the package file.
 * @returns The package, parsed with the Math package schema.
 */
export function loadMathPackage(file: string): MathPackage {
    const raw = readMathPackageFile(file);
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
        throw new MathPackageFileError('bad_package', 'bad_package: the package root is not an object.');
    }
    const result = MathPackageSchema.safeParse(raw);
    if (result.success) return result.data;
    const items = result.error.issues.map((issue) => {
        const where = issue.path.length === 0 ? '(root)' : issue.path.map(String).join('.');
        return `${where}: ${issue.code}`;
    });
    const shown = items.slice(0, MAX_MESSAGE_ITEMS);
    if (items.length > MAX_MESSAGE_ITEMS) shown.push(`+${items.length - MAX_MESSAGE_ITEMS} more`);
    throw new MathPackageFileError('bad_package', `bad_package: ${shown.join(', ')}`);
}
