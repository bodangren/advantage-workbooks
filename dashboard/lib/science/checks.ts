import { SCIENCE_STEP_IDS, SCIENCE_STEP_KIND, ScienceNodeIdSchema } from '../workbook-schema';
import type { ScienceStepId } from '../workbook-schema';
import { SciencePackageSchema } from './package';
import { checkNodeId, verifyAgainstRelease } from './release';
import type { ReleaseSnapshot } from './release';

/** The 25 row ids of the package check, in report order. */
export const SCIENCE_CHECK_IDS = [
    'schema', 'steps', 'kinds', 'objectives', 'node-ids', 'meta-agree', 'indicator-tagged',
    'release-pin', 'answer-refs', 'en-text', 'th-slots', 'thai-chars', 'pictures', 'raw-keys',
    'release-verify',
    'style-words', 'style-paragraphs', 'style-mcq', 'style-match', 'style-fill',
    'style-language', 'style-reflection', 'style-pictures', 'style-order', 'style-numbering',
] as const;

/** One row id of the package check. */
export type ScienceCheckId = (typeof SCIENCE_CHECK_IDS)[number];

/** The status of one row. */
export type CheckStatus = 'pass' | 'fail' | 'warn';

/** One row of the report. The detail holds paths, counts, and node ids, never a value. */
export type PackageCheck = {
    id: ScienceCheckId;
    label: string;
    status: CheckStatus;
    detail?: string;
};

/** The counts of one report. `unknown_ids` is null when no snapshot was given. */
export type PackageCounts = {
    steps: number;
    unknown_ids: number | null;
    thai_chars: number;
    slots: number;
};

/** The report of one package check. */
export type PackageReport = {
    checks: PackageCheck[];
    counts: PackageCounts;
    fails: number;
    warns: number;
};

/** The inputs of a package check besides the package. */
export type CheckContext = {
    /** The release snapshot for the node id rows and the release pin. */
    snapshot?: ReleaseSnapshot;
    /** The release folder for the release-verify row. */
    release?: string;
};

/** One bilingual field of a package, as the slot list shows it. */
export type SlotEntry = {
    /** The path of the field in dot notation, with array indexes. */
    path: string;
    /** The hint of a valid slot marker, else null. */
    hint: string | null;
    /** The English text, else an empty string. */
    en: string;
};

/** A raw JSON object. */
type Raw = Record<string, unknown>;

/** A link in the path of a walked value. */
type PathNode = { parent: PathNode | null; part: string };

/** One value of a walk with the path that leads to it. */
type WalkNode = { value: unknown; path: PathNode | null };

/** The result of one row before it gets its id and label. */
type Outcome = { status: CheckStatus; detail?: string };

/** The most items that a detail prints before `+N more`. */
const MAX_DETAIL_ITEMS = 5;

/** A Thai character: the Thai block runs from U+0E00 to U+0E7F. */
const THAI_CHARACTER = /[\u0E00-\u0E7F]/;

/** Every Thai character of a text. */
const THAI_CHARACTERS = /[\u0E00-\u0E7F]/g;

/** A Thai slot marker: the text `[TH: `, a hint of 1 to 80 characters, then `]`. */
const SLOT_MARKER = /^\[TH: ([^\]]{1,80})\]$/;

/** The key names that are never allowed, in lower case. */
const DENIED_KEYS = ['file', 'files', 'path', 'url', 'src', 'href', 'image', 'images', 'media'];

/** The key name starts that are never allowed, in lower case. */
const DENIED_KEY_START = /^(audio|speech|voice|music|video|mm[x])/;

/** The labels of the rows. */
const LABELS: Record<ScienceCheckId, string> = {
    'schema': 'Package matches the Science package schema',
    'steps': 'Twelve steps in order with the right numbers',
    'kinds': 'Each step has the kind of its id',
    'objectives': 'Each step has node id objectives',
    'node-ids': 'Each tagged node id is in the snapshot',
    'meta-agree': 'Meta agrees with the lesson',
    'indicator-tagged': 'A step tags the indicator',
    'release-pin': 'Release pin equals the snapshot',
    'answer-refs': 'Each graded item has its answer reference',
    'en-text': 'Each English text is plain and not empty',
    'th-slots': 'Each Thai side is a slot marker',
    'thai-chars': 'The package holds no Thai character',
    'pictures': 'Each picture has a forge brief',
    'raw-keys': 'The package holds no file, audio, or paid-media key',
    'release-verify': 'Snapshot equals the release folder',
    'style-words': 'Style: 8 key words',
    'style-paragraphs': 'Style: 4 paragraphs of 35 to 60 words',
    'style-mcq': 'Style: 4 questions with 3 options',
    'style-match': 'Style: 8 match items',
    'style-fill': 'Style: 4 fill items',
    'style-language': 'Style: 3 language questions',
    'style-reflection': 'Style: 3 reflection prompts',
    'style-pictures': 'Style: 3 pictures',
    'style-order': 'Style: identity definition order',
    'style-numbering': 'Style: numbers 1 to n in the five numbered lists',
};

/**
 * Tells whether a value is a plain JSON object.
 * @param value The value to read.
 * @returns True for an object that is not null and not an array.
 */
function isRecord(value: unknown): value is Raw {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Reads one own key of a value.
 * @param value The value to read.
 * @param key The key name.
 * @returns The own value of the key, or undefined when the value is no object or has no such key.
 */
function field(value: unknown, key: string): unknown {
    if (!isRecord(value) || !Object.hasOwn(value, key)) return undefined;
    return value[key];
}

/**
 * Tells whether a value is a known step id.
 * @param value The value to read.
 * @returns True for one of the 12 step ids.
 */
function isStepId(value: unknown): value is ScienceStepId {
    return typeof value === 'string' && (SCIENCE_STEP_IDS as readonly string[]).includes(value);
}

/**
 * Tells whether a value is a well-formed node id.
 * @param value The value to read.
 * @returns True for a string that matches the node id grammar.
 */
function isNodeId(value: unknown): value is string {
    return typeof value === 'string' && ScienceNodeIdSchema.safeParse(value).success;
}

/**
 * Tells whether a value is a string with one non-space character.
 * @param value The value to read.
 * @returns True for a string that is not empty after trimming.
 */
function hasText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Writes the path of a walked value.
 * @param node The last link of the path.
 * @returns The path in dot notation, with array indexes.
 */
function pathText(node: PathNode | null): string {
    const parts: string[] = [];
    for (let link = node; link !== null; link = link.parent) parts.push(link.part);
    return parts.reverse().join('.');
}

/**
 * Lists every value of a JSON tree in document order, without recursion.
 * @param root The root value.
 * @returns The root, then every nested value, each with its path.
 */
function walkValue(root: unknown): WalkNode[] {
    const out: WalkNode[] = [];
    const stack: WalkNode[] = [{ value: root, path: null }];
    for (let node = stack.pop(); node !== undefined; node = stack.pop()) {
        out.push(node);
        const { value } = node;
        const children: WalkNode[] = [];
        if (Array.isArray(value)) {
            value.forEach((item, index) => {
                children.push({ value: item, path: { parent: node.path, part: String(index) } });
            });
        } else if (isRecord(value)) {
            for (const [key, item] of Object.entries(value)) {
                children.push({ value: item, path: { parent: node.path, part: key } });
            }
        }
        for (let index = children.length - 1; index >= 0; index -= 1) stack.push(children[index]);
    }
    return out;
}

/**
 * Finds the bilingual fields of a walk: the objects with an own `th` or an own `en` key.
 * @param nodes The walked values.
 * @returns The fields in document order.
 */
function bilingualFields(nodes: WalkNode[]): Array<{ path: PathNode | null; value: Raw }> {
    const fields: Array<{ path: PathNode | null; value: Raw }> = [];
    for (const node of nodes) {
        const { value } = node;
        if (isRecord(value) && (Object.hasOwn(value, 'th') || Object.hasOwn(value, 'en'))) {
            fields.push({ path: node.path, value });
        }
    }
    return fields;
}

/**
 * Reads the hint of a slot marker.
 * @param th The Thai side of a field.
 * @returns The hint of a valid marker, else null.
 */
function slotHint(th: unknown): string | null {
    if (typeof th !== 'string') return null;
    const match = SLOT_MARKER.exec(th);
    if (match === null || THAI_CHARACTER.test(match[1])) return null;
    return match[1];
}

/**
 * Counts the Thai code points of every key and every string value of a walk.
 * @param nodes The walked values.
 * @returns The count.
 */
function countThai(nodes: WalkNode[]): number {
    let count = 0;
    for (const node of nodes) {
        const { value } = node;
        if (typeof value === 'string') {
            count += value.match(THAI_CHARACTERS)?.length ?? 0;
        } else if (isRecord(value)) {
            for (const key of Object.keys(value)) count += key.match(THAI_CHARACTERS)?.length ?? 0;
        }
    }
    return count;
}

/**
 * Writes a list of items for a detail.
 * @param items The items, such as paths.
 * @returns The first items, then `+N more` when the list is longer.
 */
function formatItems(items: string[]): string {
    const shown = items.slice(0, MAX_DETAIL_ITEMS);
    if (items.length > MAX_DETAIL_ITEMS) shown.push(`+${items.length - MAX_DETAIL_ITEMS} more`);
    return shown.join(', ');
}

/**
 * Builds the outcome of a row that fails when it has items.
 * @param items The items of the failure.
 * @returns A pass without items, else a fail with the items as the detail.
 */
function failOn(items: string[]): Outcome {
    return items.length === 0 ? { status: 'pass' } : { status: 'fail', detail: formatItems(items) };
}

/**
 * Builds the outcome of a style row that warns when it has items.
 * @param items The items of the deviation.
 * @returns A pass without items, else a warn with the items as the detail.
 */
function warnOn(items: string[]): Outcome {
    return items.length === 0 ? { status: 'pass' } : { status: 'warn', detail: formatItems(items) };
}

/**
 * Reads the steps of a raw package.
 * @param input The raw package.
 * @returns The `lesson.steps` array, or null when it is no array.
 */
function stepList(input: unknown): unknown[] | null {
    const steps = field(field(input, 'lesson'), 'steps');
    return Array.isArray(steps) ? steps : null;
}

/** A step found by its id, with its position. */
type FoundStep = { prefix: string; step: Raw };

/**
 * Finds a step by its id, never by its position.
 * @param steps The raw step list.
 * @param id The step id.
 * @returns The first step with that id, or null.
 */
function findStep(steps: unknown[] | null, id: string): FoundStep | null {
    if (steps === null) return null;
    const index = steps.findIndex((step) => isRecord(step) && field(step, 'id') === id);
    return index < 0 ? null : { prefix: `lesson.steps.${index}`, step: steps[index] as Raw };
}

/**
 * Reads the match ids of a vocabulary step.
 * @param step The raw step.
 * @returns The ids when every match item has a string id, else null.
 */
function matchIdsOf(step: Raw): string[] | null {
    const match = field(step, 'match');
    if (!Array.isArray(match)) return null;
    const ids = match.map((item) => field(item, 'id'));
    return ids.every((id): id is string => typeof id === 'string') ? ids : null;
}

/**
 * Tells whether an order holds every id once and nothing else.
 * @param order The raw order.
 * @param ids The ids.
 * @returns True when the order is a permutation of the ids.
 */
function isPermutation(order: unknown, ids: string[]): boolean {
    if (!Array.isArray(order) || order.length !== ids.length) return false;
    const seen = new Set<unknown>(order);
    return seen.size === ids.length && ids.every((id) => seen.has(id));
}

/**
 * Tells whether an inquiry answer is `open` alone or `model` with a text object.
 * @param answer The raw answer.
 * @returns True for a valid answer shape.
 */
function isAnswerShape(answer: unknown): boolean {
    if (!isRecord(answer)) return false;
    const keys = Object.keys(answer);
    const kind = field(answer, 'kind');
    if (kind === 'open') return keys.length === 1;
    if (kind === 'model') return keys.length === 2 && isRecord(field(answer, 'text'));
    return false;
}

/**
 * Runs the steps row.
 * @param steps The raw step list.
 * @returns Pass when 12 steps stand in order with their numbers.
 */
function checkSteps(steps: unknown[] | null): Outcome {
    if (steps === null) return failOn(['lesson.steps']);
    const bad: string[] = [];
    if (steps.length !== SCIENCE_STEP_IDS.length) bad.push('lesson.steps');
    steps.slice(0, SCIENCE_STEP_IDS.length).forEach((step, index) => {
        if (field(step, 'id') !== SCIENCE_STEP_IDS[index]) bad.push(`lesson.steps.${index}.id`);
        if (field(step, 'number') !== index + 1) bad.push(`lesson.steps.${index}.number`);
    });
    return failOn(bad);
}

/**
 * Runs the kinds row.
 * @param steps The raw step list.
 * @returns Pass when each step with a known id has the kind of that id.
 */
function checkKinds(steps: unknown[] | null): Outcome {
    if (steps === null) return failOn(['lesson.steps']);
    const bad: string[] = [];
    let known = 0;
    steps.forEach((step, index) => {
        const id = field(step, 'id');
        if (!isStepId(id)) return;
        known += 1;
        if (field(step, 'kind') !== SCIENCE_STEP_KIND[id]) bad.push(`lesson.steps.${index}.kind`);
    });
    if (known === 0) bad.push('lesson.steps');
    return failOn(bad);
}

/**
 * Runs the objectives row.
 * @param input The raw package.
 * @param steps The raw step list.
 * @returns Pass when each step has objectives with valid ids, and the indicator is valid.
 */
function checkObjectives(input: unknown, steps: unknown[] | null): Outcome {
    if (steps === null || steps.length === 0) return failOn(['lesson.steps']);
    const bad: string[] = [];
    steps.forEach((step, index) => {
        const prefix = `lesson.steps.${index}`;
        const objectives = field(step, 'objectives');
        if (!Array.isArray(objectives) || objectives.length === 0) {
            bad.push(`${prefix}.objectives`);
            return;
        }
        objectives.forEach((id, position) => {
            if (!isNodeId(id)) bad.push(`${prefix}.objectives.${position}`);
        });
    });
    if (!isNodeId(field(field(input, 'lesson'), 'indicator'))) bad.push('lesson.indicator');
    return failOn(bad);
}

/**
 * Lists the distinct node ids of the step objectives and of both indicators.
 * @param input The raw package.
 * @param steps The raw step list.
 * @returns The ids in first-seen order.
 */
function taggedIds(input: unknown, steps: unknown[] | null): string[] {
    const ids = new Set<string>();
    for (const step of steps ?? []) {
        const objectives = field(step, 'objectives');
        if (!Array.isArray(objectives)) continue;
        for (const id of objectives) if (typeof id === 'string') ids.add(id);
    }
    for (const value of [field(field(input, 'lesson'), 'indicator'), field(field(input, 'meta'), 'indicator')]) {
        if (typeof value === 'string') ids.add(value);
    }
    return [...ids];
}

/**
 * Runs the node-ids row.
 * @param ids The distinct tagged ids.
 * @param snapshot The release snapshot, if given.
 * @returns The outcome and the distinct ids that failed (null without a snapshot).
 */
function checkNodeIds(ids: string[], snapshot: ReleaseSnapshot | undefined): { outcome: Outcome; unknown: number | null } {
    if (snapshot === undefined) return { outcome: failOn(['no snapshot given']), unknown: null };
    if (ids.length === 0) return { outcome: failOn(['no node ids found']), unknown: 0 };
    const bad: string[] = [];
    for (const id of ids) {
        const result = checkNodeId(snapshot, id);
        if (!result.ok) bad.push(`${id} (${result.reason})`);
    }
    return { outcome: failOn(bad), unknown: bad.length };
}

/**
 * Runs the meta-agree row.
 * @param input The raw package.
 * @returns Pass when the meta indicator, lesson number, and grade equal those of the lesson.
 */
function checkMetaAgree(input: unknown): Outcome {
    const meta = field(input, 'meta');
    const lesson = field(input, 'lesson');
    const bad: string[] = [];
    if (!isRecord(meta)) bad.push('meta');
    if (!isRecord(lesson)) bad.push('lesson');
    if (bad.length > 0) return failOn(bad);
    for (const key of ['indicator', 'lesson_number', 'grade']) {
        const value = field(meta, key);
        if (value === undefined || value !== field(lesson, key)) bad.push(`meta.${key}`);
    }
    return failOn(bad);
}

/**
 * Runs the indicator-tagged row.
 * @param input The raw package.
 * @param steps The raw step list.
 * @returns Pass when the lesson indicator is a string that at least one step tags.
 */
function checkIndicatorTagged(input: unknown, steps: unknown[] | null): Outcome {
    const indicator = field(field(input, 'lesson'), 'indicator');
    if (typeof indicator !== 'string') return failOn(['lesson.indicator']);
    const tagged = (steps ?? []).some((step) => {
        const objectives = field(step, 'objectives');
        return Array.isArray(objectives) && objectives.includes(indicator);
    });
    return failOn(tagged ? [] : ['no step tags the indicator']);
}

/**
 * Runs the release-pin row.
 * @param input The raw package.
 * @param snapshot The release snapshot, if given.
 * @returns Pass when the pin equals the snapshot and the meta label equals the pin label.
 */
function checkReleasePin(input: unknown, snapshot: ReleaseSnapshot | undefined): Outcome {
    if (snapshot === undefined) return failOn(['no snapshot given']);
    const release = field(input, 'release');
    const label = field(release, 'label');
    const bad: string[] = [];
    if (label === undefined || label !== snapshot.label) bad.push('label');
    const sha = field(release, 'knowledge_space_sha256');
    if (sha === undefined || sha !== snapshot.source.knowledge_space_sha256) bad.push('sha256');
    const metaLabel = field(field(input, 'meta'), 'release_label');
    if (metaLabel === undefined || metaLabel !== label) bad.push('meta');
    return failOn(bad.length === 0 ? [] : [`differs: ${bad.join(' ')}`]);
}

/**
 * Lists the problems of the answer references of one question list.
 * @param found The step that holds the list.
 * @param key The key of the list.
 * @param each Reads one question and returns the problem paths.
 * @returns The problem paths.
 */
function questionProblems(found: FoundStep, key: string, each: (question: unknown, prefix: string) => string[]): string[] {
    const questions = field(found.step, key);
    const base = `${found.prefix}.${key}`;
    if (!Array.isArray(questions) || questions.length === 0) return [base];
    return questions.flatMap((question, index) => each(question, `${base}.${index}`));
}

/**
 * Runs the answer-refs row.
 * @param steps The raw step list.
 * @returns Pass when every graded item has its answer reference.
 */
function checkAnswerRefs(steps: unknown[] | null): Outcome {
    const bad: string[] = [];
    const need = (id: string): FoundStep | null => {
        const found = findStep(steps, id);
        if (found === null) bad.push(`${id} missing`);
        return found;
    };
    const comprehension = need('comprehension-check');
    if (comprehension !== null) {
        bad.push(...questionProblems(comprehension, 'questions', (question, prefix) => {
            const out: string[] = [];
            const options = field(question, 'options');
            const ids = Array.isArray(options) ? options.map((option) => field(option, 'id')) : null;
            if (ids === null || ids.some((id) => typeof id !== 'string') || new Set(ids).size !== ids.length) {
                out.push(`${prefix}.options`);
            }
            const answer = field(question, 'answer_option_id');
            if (typeof answer !== 'string' || ids === null || !ids.includes(answer)) out.push(`${prefix}.answer_option_id`);
            return out;
        }));
    }
    const vocabulary = need('vocabulary-practice');
    if (vocabulary !== null) {
        const matchIds = matchIdsOf(vocabulary.step);
        if (matchIds === null || matchIds.length === 0 || new Set(matchIds).size !== matchIds.length) {
            bad.push(`${vocabulary.prefix}.match`);
        }
        if (matchIds === null || !isPermutation(field(vocabulary.step, 'definition_order'), matchIds)) {
            bad.push(`${vocabulary.prefix}.definition_order`);
        }
        const bank = field(vocabulary.step, 'word_bank');
        bad.push(...questionProblems(vocabulary, 'fill', (item, prefix) => {
            const word = field(item, 'answer_word');
            return typeof word === 'string' && Array.isArray(bank) && bank.includes(word) ? [] : [`${prefix}.answer_word`];
        }));
    }
    const language = need('language-questions');
    if (language !== null) {
        bad.push(...questionProblems(language, 'questions', (question, prefix) =>
            isRecord(field(question, 'model_answer')) ? [] : [`${prefix}.model_answer`]));
    }
    for (const id of ['investigate', 'record-data', 'explain', 'apply']) {
        const found = need(id);
        if (found !== null && !isAnswerShape(field(found.step, 'answer'))) bad.push(`${found.prefix}.answer`);
    }
    return failOn(bad);
}

/**
 * Runs the en-text row.
 * @param fields The bilingual fields.
 * @returns Pass when there is a field and each `en` is plain text with a non-space character.
 */
function checkEnText(fields: Array<{ path: PathNode | null; value: Raw }>): Outcome {
    if (fields.length === 0) return failOn(['no bilingual fields']);
    const bad = fields
        .filter(({ value }) => {
            const en = field(value, 'en');
            return !hasText(en) || THAI_CHARACTER.test(en);
        })
        .map(({ path }) => `${pathText({ parent: path, part: 'en' })}`);
    return failOn(bad);
}

/**
 * Runs the th-slots row.
 * @param fields The bilingual fields.
 * @returns Pass when there is a field and each `th` is a valid slot marker.
 */
function checkThSlots(fields: Array<{ path: PathNode | null; value: Raw }>): Outcome {
    if (fields.length === 0) return failOn(['no bilingual fields']);
    const bad = fields
        .filter(({ value }) => slotHint(field(value, 'th')) === null)
        .map(({ path }) => pathText({ parent: path, part: 'th' }));
    return failOn(bad);
}

/**
 * Runs the pictures row.
 * @param input The raw package.
 * @returns Pass when the pictures are an array and each has a forge brief.
 */
function checkPictures(input: unknown): Outcome {
    const pictures = field(field(input, 'lesson'), 'pictures');
    if (!Array.isArray(pictures)) return failOn(['lesson.pictures']);
    const bad: string[] = [];
    pictures.forEach((picture, index) => {
        if (!hasText(field(picture, 'forge_brief'))) bad.push(`lesson.pictures.${index}.forge_brief`);
    });
    return failOn(bad);
}

/**
 * Runs the raw-keys row.
 * @param nodes The walked values.
 * @returns Pass when no object key is a file, audio, or paid-media key.
 */
function checkRawKeys(nodes: WalkNode[]): Outcome {
    const bad: string[] = [];
    for (const node of nodes) {
        if (!isRecord(node.value)) continue;
        for (const key of Object.keys(node.value)) {
            const lower = key.toLowerCase();
            if (DENIED_KEYS.includes(lower) || DENIED_KEY_START.test(lower)) {
                bad.push(pathText({ parent: node.path, part: key }));
            }
        }
    }
    return failOn(bad);
}

/**
 * Runs the release-verify row.
 * @param ctx The check inputs.
 * @returns Warn without a release folder, else pass or fail by the release comparison.
 */
function checkReleaseVerify(ctx: CheckContext): Outcome {
    if (ctx.release === undefined) return { status: 'warn', detail: 'release not given' };
    if (ctx.snapshot === undefined) return failOn(['no snapshot given']);
    const result = verifyAgainstRelease(ctx.release, ctx.snapshot);
    return failOn(result.ok ? [] : [`differs: ${result.problems.join(' ')}`]);
}

/**
 * Runs a style row that counts the items of one list.
 * @param steps The raw step list.
 * @param id The step id.
 * @param key The list key.
 * @param expected The default count.
 * @returns Pass at the default count, else warn.
 */
function styleCount(steps: unknown[] | null, id: string, key: string, expected: number): Outcome {
    const found = findStep(steps, id);
    if (found === null) return warnOn([`${id} missing`]);
    const list = field(found.step, key);
    const count = Array.isArray(list) ? list.length : -1;
    return warnOn(count === expected ? [] : [`${found.prefix}.${key}: count ${count}, expected ${expected}`]);
}

/**
 * Counts the words of a text.
 * @param text The text.
 * @returns The number of runs of non-space characters.
 */
function wordCount(text: string): number {
    return text.split(/\s+/).filter((word) => word.length > 0).length;
}

/**
 * Runs the style-pictures row.
 * @param input The raw package.
 * @returns Pass for 3 pictures, else warn.
 */
function stylePictures(input: unknown): Outcome {
    const pictures = field(field(input, 'lesson'), 'pictures');
    const count = Array.isArray(pictures) ? pictures.length : -1;
    return warnOn(count === 3 ? [] : [`lesson.pictures: count ${count}, expected 3`]);
}

/**
 * Runs the style-paragraphs row.
 * @param steps The raw step list.
 * @returns Pass for 4 paragraphs of 35 to 60 words, else warn.
 */
function styleParagraphs(steps: unknown[] | null): Outcome {
    const found = findStep(steps, 'read-the-article');
    if (found === null) return warnOn(['read-the-article missing']);
    const paragraphs = field(found.step, 'paragraphs');
    const base = `${found.prefix}.paragraphs`;
    if (!Array.isArray(paragraphs)) return warnOn([base]);
    const bad: string[] = [];
    if (paragraphs.length !== 4) bad.push(`${base}: count ${paragraphs.length}, expected 4`);
    paragraphs.forEach((paragraph, index) => {
        const en = field(field(paragraph, 'text'), 'en');
        const words = typeof en === 'string' ? wordCount(en) : -1;
        if (words < 35 || words > 60) bad.push(`${base}.${index}.text.en: ${words} words`);
    });
    return warnOn(bad);
}

/**
 * Runs the style-mcq row.
 * @param steps The raw step list.
 * @returns Pass for 4 questions with 3 options each, else warn.
 */
function styleMcq(steps: unknown[] | null): Outcome {
    const found = findStep(steps, 'comprehension-check');
    if (found === null) return warnOn(['comprehension-check missing']);
    const questions = field(found.step, 'questions');
    const base = `${found.prefix}.questions`;
    if (!Array.isArray(questions)) return warnOn([base]);
    const bad: string[] = [];
    if (questions.length !== 4) bad.push(`${base}: count ${questions.length}, expected 4`);
    questions.forEach((question, index) => {
        const options = field(question, 'options');
        if (!Array.isArray(options) || options.length !== 3) bad.push(`${base}.${index}.options`);
    });
    return warnOn(bad);
}

/**
 * Runs the style-order row.
 * @param steps The raw step list.
 * @returns Pass when the definition order equals the match ids in item order, else warn.
 */
function styleOrder(steps: unknown[] | null): Outcome {
    const found = findStep(steps, 'vocabulary-practice');
    if (found === null) return warnOn(['vocabulary-practice missing']);
    const ids = matchIdsOf(found.step);
    const order = field(found.step, 'definition_order');
    const same = ids !== null && Array.isArray(order) && order.length === ids.length
        && ids.every((id, index) => order[index] === id);
    return warnOn(same ? [] : [`${found.prefix}.definition_order`]);
}

/**
 * Runs the style-numbering row.
 * @param steps The raw step list.
 * @returns Pass when the numbers of the five numbered lists run from 1 to n in order, else warn.
 */
function styleNumbering(steps: unknown[] | null): Outcome {
    const bad: string[] = [];
    const lists: Array<[string, string]> = [
        ['read-the-article', 'paragraphs'],
        ['comprehension-check', 'questions'],
        ['vocabulary-practice', 'match'],
        ['vocabulary-practice', 'fill'],
        ['language-questions', 'questions'],
    ];
    for (const [id, key] of lists) {
        const found = findStep(steps, id);
        if (found === null) {
            bad.push(`${id} missing`);
            continue;
        }
        const list = field(found.step, key);
        const base = `${found.prefix}.${key}`;
        if (!Array.isArray(list)) {
            bad.push(base);
            continue;
        }
        list.forEach((item, index) => {
            if (field(item, 'number') !== index + 1) bad.push(`${base}.${index}.number`);
        });
    }
    return warnOn(bad);
}

/**
 * Counts the Thai code points of every key and every string value of a raw value.
 * @param input The raw value.
 * @returns The count of code points from U+0E00 to U+0E7F.
 */
export function countThaiChars(input: unknown): number {
    return countThai(walkValue(input));
}

/**
 * Lists the bilingual fields of a package for the Thai draft.
 * @param input The raw package.
 * @returns One entry for each bilingual field, in document order.
 */
export function listSlots(input: unknown): SlotEntry[] {
    return bilingualFields(walkValue(input)).map(({ path, value }) => {
        const en = field(value, 'en');
        return {
            path: pathText(path),
            hint: slotHint(field(value, 'th')),
            en: typeof en === 'string' ? en : '',
        };
    });
}

/**
 * Checks a raw package. Every row reads the raw JSON, so one defect fails one row.
 * @param input The raw value of a package file.
 * @param ctx The snapshot and the release folder.
 * @returns The 25 rows and the counts. It throws only a ReleaseError for an unreadable release folder.
 */
export function checkSciencePackage(input: unknown, ctx: CheckContext): PackageReport {
    const nodes = walkValue(input);
    const fields = bilingualFields(nodes);
    const steps = stepList(input);
    const parsed = SciencePackageSchema.safeParse(input);
    const schemaItems: string[] = [];
    if (!parsed.success) {
        for (const issue of parsed.error.issues) {
            const base = issue.path.map(String);
            if (issue.code === 'unrecognized_keys') {
                for (const key of issue.keys) schemaItems.push(`${[...base, key].join('.')}: unrecognized_keys`);
            } else {
                schemaItems.push(`${base.length === 0 ? '(root)' : base.join('.')}: ${issue.code}`);
            }
        }
    }
    const nodeIds = checkNodeIds(taggedIds(input, steps), ctx.snapshot);
    const thaiChars = countThai(nodes);
    const outcomes: Record<ScienceCheckId, Outcome> = {
        'schema': failOn(schemaItems),
        'steps': checkSteps(steps),
        'kinds': checkKinds(steps),
        'objectives': checkObjectives(input, steps),
        'node-ids': nodeIds.outcome,
        'meta-agree': checkMetaAgree(input),
        'indicator-tagged': checkIndicatorTagged(input, steps),
        'release-pin': checkReleasePin(input, ctx.snapshot),
        'answer-refs': checkAnswerRefs(steps),
        'en-text': checkEnText(fields),
        'th-slots': checkThSlots(fields),
        'thai-chars': thaiChars === 0 ? { status: 'pass' } : { status: 'fail', detail: `count ${thaiChars}` },
        'pictures': checkPictures(input),
        'raw-keys': checkRawKeys(nodes),
        'release-verify': checkReleaseVerify(ctx),
        'style-words': styleCount(steps, 'key-vocabulary', 'words', 8),
        'style-paragraphs': styleParagraphs(steps),
        'style-mcq': styleMcq(steps),
        'style-match': styleCount(steps, 'vocabulary-practice', 'match', 8),
        'style-fill': styleCount(steps, 'vocabulary-practice', 'fill', 4),
        'style-language': styleCount(steps, 'language-questions', 'questions', 3),
        'style-reflection': styleCount(steps, 'lesson-reflection', 'prompts', 3),
        'style-pictures': stylePictures(input),
        'style-order': styleOrder(steps),
        'style-numbering': styleNumbering(steps),
    };
    const checks: PackageCheck[] = SCIENCE_CHECK_IDS.map((id) => {
        const outcome = outcomes[id];
        return outcome.detail === undefined
            ? { id, label: LABELS[id], status: outcome.status }
            : { id, label: LABELS[id], status: outcome.status, detail: outcome.detail };
    });
    return {
        checks,
        counts: {
            steps: steps === null ? 0 : steps.length,
            unknown_ids: nodeIds.unknown,
            thai_chars: thaiChars,
            slots: fields.length,
        },
        fails: checks.filter((check) => check.status === 'fail').length,
        warns: checks.filter((check) => check.status === 'warn').length,
    };
}
