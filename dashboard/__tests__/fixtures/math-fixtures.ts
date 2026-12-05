import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Synthetic Math fixtures for Phase 1 Red tests.
 *
 * Every id uses the `math.test.*` grammar. No real release id, title,
 * or label appears here. All text is English ASCII. The lesson topic
 * (counting pebbles) is not the lesson 1 topic.
 */

export const MATH_INDICATOR = 'math.test.indicator.a.p3.1';
export const MATH_PROCESS = 'math.test.process.counting';
export const MATH_STANDARD = 'math.test.standard.1';
export const MATH_DOMAIN = 'math.test';
export const MATH_SKILL = 'math.test.skill.adding';
export const MATH_CONCEPT = 'math.test.concept.number-line';
export const MATH_CONCEPT_TWO = 'math.test.concept.tens';
export const MATH_GROUP = 'math.test.content-group.strand-1';
export const MATH_LABEL = 'math-test-20990101-r01';
export const MATH_KNOWLEDGE_FILE = 'math-test-knowledge-space.json';
export const MATH_SOURCE_COMMIT = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
export const MATH_RELEASE_DATE = '2099-01-01';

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

/** The 12 Math step ids in spec order. */
export const MATH_SYN_STEP_IDS = [
  'warm-up',
  'key-words',
  'learn',
  'try-together',
  'practice',
  'read-the-problem',
  'explain-your-thinking',
  'check',
  'play',
  'challenge',
  'language-questions',
  'lesson-reflection',
] as const;

/** The synthetic snapshot node list shared by the builders. */
export function syntheticNodes(): Array<{ id: string; kind: string; title_en: string }> {
  return [
    { id: MATH_DOMAIN, kind: 'domain', title_en: 'SYNTH-TITLE-0' },
    { id: MATH_INDICATOR, kind: 'skill', title_en: 'SYNTH-TITLE-1' },
    { id: MATH_PROCESS, kind: 'skill', title_en: 'SYNTH-TITLE-2' },
    { id: MATH_SKILL, kind: 'skill', title_en: 'SYNTH-TITLE-3' },
    { id: MATH_CONCEPT, kind: 'concept', title_en: 'SYNTH-TITLE-4' },
    { id: MATH_CONCEPT_TWO, kind: 'concept', title_en: 'SYNTH-TITLE-5' },
    { id: MATH_STANDARD, kind: 'standard', title_en: 'SYNTH-TITLE-6' },
    { id: MATH_GROUP, kind: 'content_group', title_en: 'SYNTH-TITLE-7' },
  ];
}

/**
 * Builds a fresh valid synthetic Math lesson on every call.
 * @returns A plain object that the Red schema tests parse.
 */
export function buildMathLesson(): Record<string, unknown> {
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
  const IND = [MATH_INDICATOR];
  const steps: Record<string, unknown>[] = [
    step('warm-up', 1, 'opening', 'warm up title', IND, {
      prompt: b('Talk with a friend about numbers you see in class.', 'warm prompt'),
      items: [
        { id: 'w1', text: b('Count the desks in the room with a friend.', 'warm one') },
        { id: 'w2', text: b('Say one number you like and why.', 'warm two') },
      ],
    }),
    step('key-words', 2, 'vocabulary', 'key words title', IND, {
      words: [
        { word: 'plus', definition: b('Add two groups to make one big group.', 'plus definition') },
        { word: 'minus', definition: b('Take one small group away from a big group.', 'minus definition') },
      ],
    }),
    step('learn', 3, 'teaching', 'learn title', [MATH_INDICATOR, MATH_PROCESS], {
      worked_example: b('Two pebbles plus three pebbles make five pebbles.', 'learn example'),
      steps: [
        b('Put two pebbles on the left side of the mat.', 'learn step one'),
        b('Put three pebbles on the right side of the mat.', 'learn step two'),
      ],
    }),
    step('try-together', 4, 'guided', 'try title', [MATH_INDICATOR, MATH_PROCESS], {
      prompt: b('Work with a friend to add small groups.', 'try prompt'),
      items: [
        { id: 't1', text: b('One pebble plus two pebbles make how many?', 'try one'), answer: b('Three pebbles in one group.', 'try one answer') },
        { id: 't2', text: b('Two shells plus one shell make how many?', 'try two'), answer: b('Three shells in one group.', 'try two answer') },
      ],
    }),
    step('practice', 5, 'practice', 'practice title', [MATH_INDICATOR, MATH_PROCESS], {
      items: [
        { id: 'p1', prompt: b('Add: 1 + 2 = ?', 'practice one'), answer: b('3', 'practice one answer') },
        { id: 'p2', prompt: b('Add: 2 + 1 = ?', 'practice two'), answer: b('3', 'practice two answer') },
      ],
    }),
    step('read-the-problem', 6, 'problem', 'story title', IND, {
      problem: b('Mina has two red pebbles and one blue pebble in a box.', 'story problem'),
      question: b('How many pebbles are in the box in all?', 'story question'),
      answer: b('Three pebbles are in the box in all.', 'story answer'),
    }),
    step('explain-your-thinking', 7, 'explain', 'tell why title', [MATH_INDICATOR, MATH_PROCESS], {
      claim_frame: b('The total is blank pebbles in all.', 'claim frame'),
      evidence_frame: b('I counted blank on the left and blank on the right.', 'evidence frame'),
      reasoning_frame: b('Adding means blank groups join into one group.', 'reasoning frame'),
      answer: { kind: 'model', text: b('Three pebbles, because two plus one makes three.', 'tell why answer') },
    }),
    step('check', 8, 'check', 'check title', IND, {
      items: [
        {
          id: 'c1',
          prompt: b('What is 1 + 2?', 'check one'),
          options: [
            { id: 'a', text: b('2', 'check one a') },
            { id: 'b', text: b('3', 'check one b') },
            { id: 'c', text: b('4', 'check one c') },
          ],
          answer_option_id: 'b',
        },
        {
          id: 'c2',
          prompt: b('What is 2 + 1?', 'check two'),
          options: [
            { id: 'a', text: b('5', 'check two a') },
            { id: 'b', text: b('2', 'check two b') },
            { id: 'c', text: b('3', 'check two c') },
          ],
          answer_option_id: 'c',
        },
        {
          id: 'c3',
          prompt: b('What is 3 + 1?', 'check three'),
          options: [
            { id: 'a', text: b('4', 'check three a') },
            { id: 'b', text: b('5', 'check three b') },
            { id: 'c', text: b('6', 'check three c') },
          ],
          answer_option_id: 'a',
        },
        {
          id: 'c4',
          prompt: b('What is 5 + 2?', 'check four'),
          options: [
            { id: 'a', text: b('6', 'check four a') },
            { id: 'b', text: b('7', 'check four b') },
            { id: 'c', text: b('8', 'check four c') },
          ],
          answer_option_id: 'b',
        },
        {
          id: 'c5',
          prompt: b('What is 4 + 4?', 'check five'),
          options: [
            { id: 'a', text: b('7', 'check five a') },
            { id: 'b', text: b('8', 'check five b') },
            { id: 'c', text: b('9', 'check five c') },
          ],
          answer_option_id: 'b',
        },
        {
          id: 'c6',
          prompt: b('What is 6 + 1?', 'check six'),
          options: [
            { id: 'a', text: b('7', 'check six a') },
            { id: 'b', text: b('8', 'check six b') },
            { id: 'c', text: b('9', 'check six c') },
          ],
          answer_option_id: 'a',
        },
      ],
    }),
    step('play', 9, 'game', 'game title', IND, {
      prompt: b('Play a dice game with a friend to add fast.', 'game prompt'),
      items: [
        { id: 'g1', text: b('Roll the dice and add the two faces.', 'game one') },
        { id: 'g2', text: b('Say the total before your friend says it.', 'game two') },
      ],
    }),
    step('challenge', 10, 'challenge', 'hard title', IND, {
      prompt: b('Try a hard adding task on your own.', 'hard prompt'),
      items: [
        { id: 'h1', text: b('Add three groups: 1 + 1 + 1 = ?', 'hard one'), answer: b('3', 'hard one answer') },
        { id: 'h2', text: b('Add three groups: 2 + 0 + 1 = ?', 'hard two'), answer: b('3', 'hard two answer') },
      ],
    }),
    step('language-questions', 11, 'language', 'say it title', IND, {
      questions: [
        { question: b('Say the sum of two plus one in a full line.', 'say one'), model_answer: b('Two plus one equals three.', 'say one answer') },
        { question: b('Ask a friend about the total of one plus one.', 'say two'), model_answer: b('What is one plus one?', 'say two answer') },
        { question: b('Tell a friend one adding fact you know.', 'say three'), model_answer: b('One plus two equals three.', 'say three answer') },
      ],
    }),
    step('lesson-reflection', 12, 'reflection', 'think back title', [MATH_INDICATOR, MATH_STANDARD], {
      prompts: [
        b('One adding fact I know well now.', 'think one'),
        b('One part I still want to try again.', 'think two'),
        b('One word I can use to tell a friend.', 'think three'),
      ],
    }),
  ];
  return {
    lesson_shape: 'math-12',
    lesson_number: 1,
    lesson_title: slot('Counting Pebbles To Ten'),
    grade: 3,
    indicator: MATH_INDICATOR,
    steps,
    pictures: [
      { slot_id: 'pic-1', step: 'learn', caption: slot('Pebbles on a mat'), forge_brief: 'Two small pebbles on the left of a school mat and three on the right.' },
      { slot_id: 'pic-2', step: 'try-together', caption: slot('Hands move pebbles'), forge_brief: 'Two child hands move small pebbles into one group on a desk.' },
      { slot_id: 'pic-3', step: 'play', caption: slot('Dice game at desks'), forge_brief: 'An empty school dice game board with two big dice for adding.' },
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
  const label = MATH_LABEL;
  const noticeLabel = options.labelMismatch === true ? 'math-test-20000101-r99' : MATH_LABEL;
  const nodes = syntheticNodes().map((n, index) => ({
    id: options.duplicateId === true && index === 2 ? syntheticNodes()[1].id : n.id,
    kind: n.kind,
    title: options.thaiTitle === true && index === 1 ? `Title ${thaiText(0x0e01, 0x0e02)}` : n.title_en,
    domain: 'math.test',
    metadata: { grade: 'p3' },
    reviewStatus: 'reviewed',
    sourceRefs: ['SYN-SOURCE'],
  }));
  const knowledge = {
    meta: { converter: 'synthetic-fixture', sourceSha256: '' },
    nodes,
    edges: [{ from: MATH_GROUP, type: 'contains', to: MATH_INDICATOR }],
  };
  const knowledgeText = JSON.stringify(knowledge, null, 2);
  const sha256 = crypto.createHash('sha256').update(knowledgeText, 'utf8').digest('hex');
  (knowledge.meta as { sourceSha256: string }).sourceSha256 = sha256;
  const knowledgeTextFinal = JSON.stringify(knowledge, null, 2);
  const sha256Final = crypto.createHash('sha256').update(knowledgeTextFinal, 'utf8').digest('hex');
  const idmap = {
    meta: { label, schema: 'math-test-1', sourceSha256: sha256Final },
    entries: nodes.map((n) => ({ id: n.id, kind: n.kind })),
  };
  if (options.missingFile !== 'knowledge') {
    fs.writeFileSync(path.join(dir, MATH_KNOWLEDGE_FILE), knowledgeTextFinal);
  }
  if (options.missingFile !== 'idmap') {
    fs.writeFileSync(path.join(dir, 'id-map.json'), JSON.stringify(idmap, null, 2));
  }
  if (options.missingFile !== 'manifest') {
    const manifest = [
      `sha256: ${sha256Final} ${MATH_KNOWLEDGE_FILE}`,
      `source commit: ${MATH_SOURCE_COMMIT}`,
      `release date: ${MATH_RELEASE_DATE}`,
      'sender: synthetic-fixture',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(dir, 'MANIFEST.txt'), manifest);
  }
  if (options.missingFile !== 'notice') {
    fs.writeFileSync(path.join(dir, 'source-notice.txt'), `note: synthetic fixture\nlabel: ${noticeLabel}\n`);
  }
  return { dir, knowledgeFile: MATH_KNOWLEDGE_FILE, sha256: sha256Final, label };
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-snap-build-'));
  try {
    const made = makeSyntheticRelease(dir);
    return {
      schema: 1,
      label: made.label,
      source: {
        knowledge_space_file: made.knowledgeFile,
        knowledge_space_sha256: made.sha256,
        source_commit: MATH_SOURCE_COMMIT,
        release_date: MATH_RELEASE_DATE,
      },
      nodes: syntheticNodes(),
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Builds a fresh valid synthetic Math package on every call.
 * @returns A plain object with version, meta, release, and lesson.
 */
export function buildMathPackage(): Record<string, unknown> {
  const snapshot = makeSyntheticSnapshot();
  const lesson = buildMathLesson() as Record<string, unknown>;
  return {
    version: 1,
    meta: {
      book: 'math-p3-synthetic',
      lesson_number: 1,
      title: 'Counting Pebbles To Ten',
      grade: 3,
      release_label: MATH_LABEL,
      indicator: MATH_INDICATOR,
    },
    release: {
      label: snapshot.label,
      knowledge_space_sha256: snapshot.source.knowledge_space_sha256,
    },
    lesson,
  };
}

/**
 * Builds a fresh synthetic Math lesson that meets the style defaults.
 * @returns A plain lesson object with styled counts and identity order.
 */
export function buildStyledLesson(): Record<string, unknown> {
  const lesson = buildMathLesson() as Record<string, unknown>;
  const steps = lesson['steps'] as Array<Record<string, unknown>>;
  const mk = (en: string, hint: string): Bilingual => ({ th: `[TH: ${hint}]`, en });
  const words = ['plus', 'minus', 'total', 'add', 'sum', 'count', 'group', 'join'];
  const keyStep = steps[1];
  keyStep['words'] = words.map((word, index) => ({
    word,
    definition: mk(`A school math word number ${index + 1} for class use.`, `word ${index + 1} definition`),
  }));
  const forty = Array.from({ length: 40 }, (_, i) => `count${i}`).join(' ');
  const learnStep = steps[2] as Record<string, unknown>;
  learnStep['steps'] = [1, 2, 3, 4].map((n) => mk(`${forty}.`, `learn para ${n}`));
  const practiceStep = steps[4] as Record<string, unknown>;
  practiceStep['items'] = Array.from({ length: 10 }, (_, i) => ({
    id: `p${i + 1}`,
    prompt: mk(`Add: ${(i % 5) + 1} + ${(i % 3) + 1} = ?`, `practice ${i + 1}`),
    answer: mk('3', `practice ${i + 1} answer`),
  }));
  const checkStep = steps[7] as Record<string, unknown>;
  checkStep['items'] = Array.from({ length: 6 }, (_, i) => ({
    id: `c${i + 1}`,
    prompt: mk(`What is ${(i % 3) + 1} + 1?`, `check ${i + 1}`),
    options: [
      { id: 'a', text: mk('2', `check ${i + 1} a`) },
      { id: 'b', text: mk('3', `check ${i + 1} b`) },
      { id: 'c', text: mk('4', `check ${i + 1} c`) },
    ],
    answer_option_id: 'b',
  }));
  const langStep = steps[10] as Record<string, unknown>;
  langStep['questions'] = [1, 2, 3].map((n) => ({
    question: mk(`Say line ${n} with a school math word.`, `language ${n}`),
    model_answer: mk(`I say line ${n} with a school math word.`, `language ${n} answer`),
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
