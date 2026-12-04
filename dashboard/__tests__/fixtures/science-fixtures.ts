import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Synthetic Science fixtures for Phase 1 Red tests.
 *
 * Every id uses the `sci.test.*` grammar. No real release id, title,
 * or label appears here. All text is English ASCII. The lesson topic
 * (shadows) is not the lesson 1 topic.
 */

export const SCI_INDICATOR = 'sci.test.indicator.x.p3.1';
export const SCI_PROCESS = 'sci.test.process-term.describe';
export const SCI_STANDARD = 'sci.test.standard.1-2';
export const SCI_DOMAIN = 'sci.test';
export const SCI_SKILL = 'sci.test.skill.counting';
export const SCI_CONCEPT = 'sci.test.concept.living-things';
export const SCI_CONCEPT_TWO = 'sci.test.concept.shelter';
export const SCI_GROUP = 'sci.test.content-group.strand-1';
export const SCI_LABEL = 'sci-test-20990101-r01';
export const SCI_KNOWLEDGE_FILE = 'sci-test-knowledge-space.json';
export const SCI_SOURCE_COMMIT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4';
export const SCI_RELEASE_DATE = '2099-01-01';

export type Bilingual = { th: string; en: string };

/**
 * Builds a Thai slot marker with an English hint.
 * @param hint English hint of 1 to 80 characters with no bracket.
 * @returns A bilingual field whose Thai side is the slot marker.
 */
export function slot(hint: string): Bilingual {
    return { th: `[TH: ${hint}]`, en: hint };
}

/**
 * Builds a string from Unicode code points, so tests hold no Thai text.
 * @param codePoints Code points such as 0x0e01 for a Thai character.
 * @returns The built string.
 */
export function thaiText(...codePoints: number[]): string {
    return String.fromCodePoint(...codePoints);
}

/**
 * Builds one bilingual field with distinct Thai slot and English text.
 * @param en English text shown after the slot.
 * @param hint Short hint used inside the slot marker.
 * @returns The bilingual field.
 */
function b(en: string, hint: string): Bilingual {
    return { th: `[TH: ${hint}]`, en };
}

/** The 12 Science step ids in spec order. */
export const SYN_STEP_IDS = [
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

/** The synthetic snapshot node list shared by the builders. */
export function syntheticNodes(): Array<{ id: string; kind: string; title_en: string }> {
    return [
        { id: SCI_DOMAIN, kind: 'domain', title_en: 'SYNTH-TITLE-0' },
        { id: SCI_INDICATOR, kind: 'skill', title_en: 'SYNTH-TITLE-1' },
        { id: SCI_PROCESS, kind: 'skill', title_en: 'SYNTH-TITLE-2' },
        { id: SCI_SKILL, kind: 'skill', title_en: 'SYNTH-TITLE-3' },
        { id: SCI_CONCEPT, kind: 'concept', title_en: 'SYNTH-TITLE-4' },
        { id: SCI_CONCEPT_TWO, kind: 'concept', title_en: 'SYNTH-TITLE-5' },
        { id: SCI_STANDARD, kind: 'standard', title_en: 'SYNTH-TITLE-6' },
        { id: SCI_GROUP, kind: 'content_group', title_en: 'SYNTH-TITLE-7' },
    ];
}

/**
 * Builds a fresh valid synthetic Science lesson on every call.
 * @returns A plain object that the Red schema tests parse.
 */
export function buildScienceLesson(): Record<string, unknown> {
    const step = (
        id: string,
        number: number,
        kind: string,
        titleHint: string,
        objectives: string[],
        rest: Record<string, unknown>,
    ): Record<string, unknown> => ({
        id,
        number,
        kind,
        title: slot(titleHint),
        objectives: [...objectives],
        ...rest,
    });
    const IND = [SCI_INDICATOR];
    const steps: Record<string, unknown>[] = [
        step('before-you-explore', 1, 'english', 'before explore title', IND, {
            question: b('What makes a shadow grow big or small?', 'before question'),
            prediction_prompt: b('Guess what happens when the light moves closer.', 'before prediction'),
        }),
        step('key-vocabulary', 2, 'english', 'key words title', IND, {
            words: [
                { word: 'shadow', definition: b('A dark shape made when light is blocked.', 'shadow definition') },
                { word: 'beam', definition: b('A line of light that moves in one direction.', 'beam definition') },
            ],
        }),
        step('read-the-article', 3, 'english', 'article title', IND, {
            paragraphs: [
                { number: 1, text: b('Nina held a lamp near the wall. A long shadow rose behind the toy.', 'article para one') },
                { number: 2, text: b('She moved the lamp back. The shadow grew short and round.', 'article para two') },
            ],
        }),
        step('collect-vocabulary', 4, 'english', 'collect title', IND, {
            prompt: b('Write the light words you found in the article.', 'collect prompt'),
            rows: 4,
        }),
        step('investigate', 5, 'inquiry', 'try it title', [SCI_INDICATOR, SCI_PROCESS], {
            materials: [b('A small lamp with a safe cool bulb.', 'lamp material'), b('A white wall or a big sheet of paper.', 'wall material')],
            safety: b('Keep the lamp away from paper and ask a grown-up for help.', 'lamp safety'),
            procedure: [b('Put the toy in front of the wall.', 'try step one'), b('Move the lamp near and far and watch the shadow.', 'try step two')],
            answer: { kind: 'model', text: b('The shadow grows when the light moves closer.', 'try answer') },
        }),
        step('record-data', 6, 'inquiry', 'write it down title', [SCI_INDICATOR, SCI_PROCESS], {
            mode: 'table',
            columns: [b('Lamp place', 'lamp place column'), b('Shadow shape', 'shadow shape column')],
            rows: 3,
            answer: { kind: 'open' },
        }),
        step('comprehension-check', 7, 'english', 'check title', IND, {
            questions: [
                {
                    number: 1,
                    question: b('What makes the shadow?', 'check one'),
                    options: [
                        { id: 'a', text: b('The toy blocks the light.', 'check one a') },
                        { id: 'b', text: b('The wall drinks the light.', 'check one b') },
                        { id: 'c', text: b('The lamp cools the air.', 'check one c') },
                    ],
                    answer_option_id: 'a',
                },
                {
                    number: 2,
                    question: b('What happens when the lamp moves closer?', 'check two'),
                    options: [
                        { id: 'a', text: b('The shadow sings.', 'check two a') },
                        { id: 'b', text: b('The shadow turns red.', 'check two b') },
                        { id: 'c', text: b('The shadow grows big.', 'check two c') },
                    ],
                    answer_option_id: 'c',
                },
                {
                    number: 3,
                    question: b('What do you need to see a shadow?', 'check three'),
                    options: [
                        { id: 'a', text: b('Light and a thing that blocks it.', 'check three a') },
                        { id: 'b', text: b('Only a dark room.', 'check three b') },
                        { id: 'c', text: b('Only a song.', 'check three c') },
                    ],
                    answer_option_id: 'a',
                },
                {
                    number: 4,
                    question: b('Where did Nina put the toy?', 'check four'),
                    options: [
                        { id: 'a', text: b('Under the table.', 'check four a') },
                        { id: 'b', text: b('In front of the wall.', 'check four b') },
                        { id: 'c', text: b('Inside the lamp.', 'check four c') },
                    ],
                    answer_option_id: 'b',
                },
            ],
        }),
        step('explain', 8, 'inquiry', 'tell why title', [SCI_INDICATOR, SCI_PROCESS], {
            claim_frame: b('A shadow grows when blank.', 'claim frame'),
            evidence_frame: b('I saw blank when the lamp moved.', 'evidence frame'),
            reasoning_frame: b('This shows blank about light.', 'reasoning frame'),
            answer: { kind: 'model', text: b('Light moves in a line, so a near light makes a big shadow.', 'tell why answer') },
        }),
        step('vocabulary-practice', 9, 'english', 'word work title', IND, {
            match: [
                { id: 'm1', number: 1, word: 'shadow', definition: b('A dark shape on a wall.', 'shadow match') },
                { id: 'm2', number: 2, word: 'beam', definition: b('A line of light.', 'beam match') },
                { id: 'm3', number: 3, word: 'screen', definition: b('A flat face that shows the shadow.', 'screen match') },
                { id: 'm4', number: 4, word: 'block', definition: b('To stop light from passing.', 'block match') },
                { id: 'm5', number: 5, word: 'lamp', definition: b('A tool that makes light.', 'lamp match') },
            ],
            definition_order: ['m3', 'm1', 'm5', 'm2', 'm4'],
            fill: [
                { number: 1, sentence: b('The blank moved on the wall.', 'fill one'), answer_word: 'shadow' },
                { number: 2, sentence: b('The blank shone on the toy.', 'fill two'), answer_word: 'beam' },
                { number: 3, sentence: b('We hung a white blank.', 'fill three'), answer_word: 'screen' },
            ],
            word_bank: ['screen', 'shadow', 'lamp', 'beam', 'block'],
        }),
        step('apply', 10, 'inquiry', 'use it title', IND, {
            question: b('Where in your home can you make a shadow show?', 'use it question'),
            answer: { kind: 'open' },
        }),
        step('language-questions', 11, 'english', 'word order title', IND, {
            questions: [
                { number: 1, question: b('Say the sentence with the word shadow.', 'word order one'), model_answer: b('I see a long shadow on the wall.', 'word order one answer') },
                { number: 2, question: b('Ask a friend about the lamp.', 'word order two'), model_answer: b('Where did you put the lamp?', 'word order two answer') },
            ],
        }),
        step('lesson-reflection', 12, 'english', 'think back title', [SCI_INDICATOR, SCI_STANDARD], {
            prompts: [
                b('One thing I learned about shadows.', 'think back one'),
                b('One thing I still wonder about light.', 'think back two'),
                b('One word I can use to tell a friend.', 'think back three'),
            ],
        }),
    ];
    return {
        lesson_shape: 'science-12',
        lesson_number: 1,
        lesson_title: slot('Shadows Move When Light Moves'),
        grade: 3,
        indicator: SCI_INDICATOR,
        steps,
        pictures: [
            { slot_id: 'pic-1', step: 'read-the-article', caption: slot('Toy and shadow on the wall'), forge_brief: 'A small toy car on a table with a long soft shadow on a white wall.' },
            { slot_id: 'pic-2', step: 'investigate', caption: slot('Lamp near and far test'), forge_brief: 'A child hand moves a small lamp near and far from a toy block.' },
            { slot_id: 'pic-3', step: 'record-data', caption: slot('Table of lamp places'), forge_brief: 'An empty school table with three rows for drawing lamp places.' },
        ],
    };
}

export type SyntheticReleaseOptions = {
    thaiTitle?: boolean;
    duplicateId?: boolean;
    labelMismatch?: boolean;
    missingFile?: 'knowledge' | 'idmap' | 'manifest' | 'notice';
};

/**
 * Writes a synthetic release folder with the real 4-file layout.
 * @param dir Folder that receives the 4 files.
 * @param options Hostile variants for the negative rows.
 * @returns The folder and the knowledge-space sha256.
 */
export function makeSyntheticRelease(
    dir: string,
    options: SyntheticReleaseOptions = {},
): { dir: string; knowledgeFile: string; sha256: string; label: string } {
    fs.mkdirSync(dir, { recursive: true });
    const label = SCI_LABEL;
    const noticeLabel = options.labelMismatch === true ? 'sci-test-20000101-r99' : SCI_LABEL;
    const nodes = syntheticNodes().map((n, index) => ({
        id: options.duplicateId === true && index === 2 ? syntheticNodes()[1].id : n.id,
        kind: n.kind,
        title: options.thaiTitle === true && index === 1 ? `Title ${thaiText(0x0e01, 0x0e02)}` : n.title_en,
        domain: 'sci.test',
        metadata: { grade: 'p3' },
        reviewStatus: 'reviewed',
        sourceRefs: ['SYN-SOURCE'],
    }));
    const knowledge = {
        meta: { converter: 'synthetic-fixture', sourceSha256: '' },
        nodes,
        edges: [{ from: SCI_GROUP, type: 'contains', to: SCI_INDICATOR }],
    };
    const knowledgeText = JSON.stringify(knowledge, null, 2);
    const sha256 = crypto.createHash('sha256').update(knowledgeText, 'utf8').digest('hex');
    (knowledge.meta as { sourceSha256: string }).sourceSha256 = sha256;
    const knowledgeTextFinal = JSON.stringify(knowledge, null, 2);
    const sha256Final = crypto.createHash('sha256').update(knowledgeTextFinal, 'utf8').digest('hex');
    const idmap = {
        meta: { label, schema: 'sci-test-1', sourceSha256: sha256Final },
        entries: nodes.map((n) => ({ id: n.id, kind: n.kind })),
    };
    if (options.missingFile !== 'knowledge') {
        fs.writeFileSync(path.join(dir, SCI_KNOWLEDGE_FILE), knowledgeTextFinal);
    }
    if (options.missingFile !== 'idmap') {
        fs.writeFileSync(path.join(dir, 'id-map.json'), JSON.stringify(idmap, null, 2));
    }
    if (options.missingFile !== 'manifest') {
        const manifest = [
            `sha256: ${sha256Final} ${SCI_KNOWLEDGE_FILE}`,
            `source commit: ${SCI_SOURCE_COMMIT}`,
            `release date: ${SCI_RELEASE_DATE}`,
            'sender: synthetic-fixture',
            '',
        ].join('\n');
        fs.writeFileSync(path.join(dir, 'MANIFEST.txt'), manifest);
    }
    if (options.missingFile !== 'notice') {
        fs.writeFileSync(path.join(dir, 'source-notice.txt'), `note: synthetic fixture\nlabel: ${noticeLabel}\n`);
    }
    return { dir, knowledgeFile: SCI_KNOWLEDGE_FILE, sha256: sha256Final, label };
}

/**
 * Builds a synthetic snapshot object that matches the default release.
 * @returns The snapshot value with schema 1 and 8 nodes.
 */
export function makeSyntheticSnapshot(): {
    schema: number;
    label: string;
    source: { knowledge_space_file: string; knowledge_space_sha256: string; source_commit: string; release_date: string };
    nodes: Array<{ id: string; kind: string; title_en: string }>;
} {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sci-snap-build-'));
    try {
        const made = makeSyntheticRelease(dir);
        return {
            schema: 1,
            label: made.label,
            source: {
                knowledge_space_file: made.knowledgeFile,
                knowledge_space_sha256: made.sha256,
                source_commit: SCI_SOURCE_COMMIT,
                release_date: SCI_RELEASE_DATE,
            },
            nodes: syntheticNodes(),
        };
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

/**
 * Builds a fresh valid synthetic Science package on every call.
 * @returns A plain object with version, meta, release, and lesson.
 */
export function buildSciencePackage(): Record<string, unknown> {
    const snapshot = makeSyntheticSnapshot();
    const lesson = buildScienceLesson() as Record<string, unknown>;
    return {
        version: 1,
        meta: {
            book: 'science-p3-synthetic',
            lesson_number: 1,
            title: 'Shadows Move When Light Moves',
            grade: 3,
            release_label: SCI_LABEL,
            indicator: SCI_INDICATOR,
        },
        release: {
            label: snapshot.label,
            knowledge_space_sha256: snapshot.source.knowledge_space_sha256,
        },
        lesson,
    };
}

/**
 * Builds a fresh synthetic Science lesson that meets the style defaults.
 * @returns A plain lesson object with styled counts and identity order.
 */
export function buildStyledLesson(): Record<string, unknown> {
    const lesson = buildScienceLesson() as Record<string, unknown>;
    const steps = lesson['steps'] as Array<Record<string, unknown>>;
    const b = (en: string, hint: string): Bilingual => ({ th: `[TH: ${hint}]`, en });
    const words = ['shadow', 'beam', 'screen', 'block', 'lamp', 'mirror', 'shade', 'glow'];
    const keyStep = steps[1];
    keyStep['words'] = words.map((word, index) => ({
        word,
        definition: b(`A school word about light number ${index + 1} for class use.`, `word ${index + 1} definition`),
    }));
    const forty = Array.from({ length: 40 }, (_, i) => `light${i}`).join(' ');
    const articleStep = steps[2];
    articleStep['paragraphs'] = [1, 2, 3, 4].map((number) => ({
        number,
        text: b(`${forty}.`, `article para ${number}`),
    }));
    const vocabStep = steps[8] as Record<string, unknown>;
    const matchIds = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'];
    const matchWords = ['shadow', 'beam', 'screen', 'block', 'lamp', 'mirror', 'shade', 'glow'];
    vocabStep['match'] = matchIds.map((id, index) => ({
        id,
        number: index + 1,
        word: matchWords[index],
        definition: b(`A short line for word ${index + 1} in class.`, `match ${index + 1}`),
    }));
    vocabStep['definition_order'] = [...matchIds];
    const fillWords = ['shadow', 'beam', 'screen', 'lamp'];
    vocabStep['fill'] = fillWords.map((answer_word, index) => ({
        number: index + 1,
        sentence: b(`We see the blank in test ${index + 1} at school.`, `fill ${index + 1}`),
        answer_word,
    }));
    vocabStep['word_bank'] = [...fillWords, 'block'];
    const langStep = steps[10] as Record<string, unknown>;
    langStep['questions'] = [1, 2, 3].map((number) => ({
        number,
        question: b(`Say line ${number} with a school word.`, `language ${number}`),
        model_answer: b(`I say line ${number} with a school word.`, `language ${number} answer`),
    }));
    return lesson;
}

/**
 * Writes a synthetic snapshot JSON file.
 * @param file Path of the file to write.
 * @returns The snapshot value that was written.
 */
export function writeSyntheticSnapshot(file: string): Record<string, unknown> {
    const snapshot = makeSyntheticSnapshot() as unknown as Record<string, unknown>;
    fs.writeFileSync(file, JSON.stringify(snapshot, null, 2));
    return snapshot;
}

/**
 * Writes a package JSON file.
 * @param file Path of the file to write.
 * @param pkg Package value to write.
 */
export function writeSyntheticPackage(file: string, pkg: unknown): void {
    fs.writeFileSync(file, JSON.stringify(pkg, null, 2));
}

/**
 * Builds a permuted synthetic Science lesson for position-based rows.
 * Option ids run in reverse of position order, the definition order is
 * not the identity, and number values hold duplicates and zeros.
 * @returns A plain object with the same shape as buildScienceLesson.
 */
export function buildPermutedScienceLesson(): Record<string, unknown> {
    const lesson = buildScienceLesson();
    const steps = lesson['steps'] as Array<Record<string, unknown>>;
    const comp = steps[6] as Record<string, unknown>;
    const questions = comp['questions'] as Array<Record<string, unknown>>;
    for (const q of questions) {
        const options = q['options'] as Array<Record<string, unknown>>;
        const current = options.find((o) => o['id'] === q['answer_option_id']) as Record<string, unknown>;
        const correctEn = (current['text'] as Bilingual).en;
        const ids = options.map((o) => o['id'] as string).reverse();
        options.forEach((o, i) => {
            o['id'] = ids[i];
        });
        const correct = options.find((o) => (o['text'] as Bilingual).en === correctEn) as Record<string, unknown>;
        q['answer_option_id'] = correct['id'] as string;
    }
    const duplicateNumbers = [2, 2, 0, 0];
    questions.forEach((q, i) => {
        q['number'] = duplicateNumbers[i];
    });
    const article = steps[2] as Record<string, unknown>;
    const paragraphs = article['paragraphs'] as Array<Record<string, unknown>>;
    paragraphs.forEach((p) => {
        p['number'] = 0;
    });
    const vocab = steps[8] as Record<string, unknown>;
    const match = vocab['match'] as Array<Record<string, unknown>>;
    match.forEach((m) => {
        m['number'] = 0;
    });
    vocab['definition_order'] = ['m4', 'm2', 'm5', 'm1', 'm3'];
    const fill = vocab['fill'] as Array<Record<string, unknown>>;
    fill.forEach((f) => {
        f['number'] = 1;
    });
    const lang = steps[10] as Record<string, unknown>;
    const langQuestions = lang['questions'] as Array<Record<string, unknown>>;
    langQuestions.forEach((q) => {
        q['number'] = 0;
    });
    return lesson;
}

/**
 * Builds a hostile synthetic Science lesson with every bilingual en set to text.
 * @param text The hostile text for every English field.
 * @returns A plain object with the same shape as buildScienceLesson.
 */
export function hostileScienceLesson(text: string): Record<string, unknown> {
    const lesson = buildScienceLesson();
    const walk = (value: unknown): void => {
        if (Array.isArray(value)) {
            for (const entry of value) walk(entry);
            return;
        }
        if (value !== null && typeof value === 'object') {
            const record = value as Record<string, unknown>;
            const keys = Object.keys(record);
            if (keys.length === 2 && typeof record['th'] === 'string' && typeof record['en'] === 'string') {
                record['en'] = text;
                return;
            }
            for (const key of keys) walk(record[key]);
        }
    };
    walk(lesson);
    return lesson;
}
