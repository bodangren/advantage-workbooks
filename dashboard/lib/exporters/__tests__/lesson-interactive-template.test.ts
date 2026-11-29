import { readFileSync } from 'fs';
import path from 'path';
import Handlebars from 'handlebars';
import * as jsdomModule from 'jsdom';
import { describe, expect, it } from 'vitest';
import { getDigitalExportCss } from '../shared-styles';

/**
 * Live template tests for the review remediation round. All fixtures are English
 * and synthetic. Each test renders templates/digital/lesson-interactive.html with
 * Handlebars and runs its inline script inside jsdom with script execution on.
 */

type AnyWindow = any;
type AnyElement = any;

interface VirtualConsoleLike {
  on(event: string, listener: (arg: any) => void): void;
}

// The repo's ambient jsdom declaration covers only the constructor and window.
// Cast the module so these tests can request script execution and a virtual console.
const jsdomLib = jsdomModule as unknown as {
  JSDOM: new (
    html: string,
    options: {
      runScripts: 'dangerously';
      pretendToBeVisual?: boolean;
      virtualConsole?: VirtualConsoleLike;
      beforeParse?: (window: AnyWindow) => void;
    },
  ) => { window: AnyWindow };
  VirtualConsole: new () => VirtualConsoleLike;
};

interface LoadedPage {
  window: AnyWindow;
  document: Document;
  errors: string[];
  close: () => void;
}

function loadPage(html: string, beforeParse?: (window: AnyWindow) => void): LoadedPage {
  const errors: string[] = [];
  const virtualConsole = new jsdomLib.VirtualConsole();
  virtualConsole.on('jsdomError', event => {
    errors.push(String(event && event.message ? event.message : event));
  });
  const dom = new jsdomLib.JSDOM(`<!DOCTYPE html><html><body>${html}</body></html>`, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse: window => {
      // Flash timers stay queued, so tests inspect the state at the moment of the tap.
      window.setTimeout = () => 0;
      window.clearTimeout = () => {};
      if (beforeParse) { beforeParse(window); }
    },
  });
  const window = dom.window;
  return {
    window,
    document: window.document,
    errors,
    close: () => window.close(),
  };
}

interface LessonFixture {
  lesson_title: string;
  article_paragraphs: Array<{ number: number; text: string }>;
  vocabulary: Array<{ word: string; definition: string }>;
  comprehension_questions: Array<{ number: number; question: string; options: string[] }>;
  mc_answers?: Array<{ number: number; letter: string; text: string }>;
  vocab_match?: Array<{ number: number; word: string; letter: string; definition: string }>;
  vocab_match_answer_string?: string;
  vocab_fill?: Array<{ number: number; sentence: string }>;
  vocab_fill_answer_string?: string;
  vocab_word_bank?: string[];
  writing_prompt: string;
}

function makeLesson(overrides: Partial<LessonFixture> = {}): LessonFixture {
  return {
    lesson_title: 'Pets',
    article_paragraphs: [{ number: 1, text: 'The dog and the cat are pets.' }],
    vocabulary: [{ word: 'pet', definition: 'an animal kept at home' }],
    comprehension_questions: [],
    writing_prompt: 'Write about your pet.',
    ...overrides,
  };
}

const MATCH_PAIRS = [
  { number: 1, word: 'dog', letter: 'a', definition: 'a friendly animal' },
  { number: 2, word: 'cat', letter: 'b', definition: 'a small pet' },
];

const TEMPLATE_SOURCE = readFileSync(
  path.join(process.cwd(), 'templates', 'digital', 'lesson-interactive.html'),
  'utf8',
);
const compiledTemplate = Handlebars.compile(TEMPLATE_SOURCE);

function render(lesson: LessonFixture, scorm = false): string {
  return compiledTemplate({
    lesson,
    scorm,
    lessonIndex: 1,
    totalLessons: 1,
    css: getDigitalExportCss(),
  });
}

function wordCard(doc: Document, number: number): AnyElement {
  return doc.querySelector(`.match-word[data-number="${number}"]`);
}

function definitionCard(doc: Document, letter: string): AnyElement {
  return doc.querySelector(`.match-definition[data-letter="${letter}"]`);
}

function submit(doc: Document): void {
  (doc.querySelector('.submit-button') as AnyElement).click();
}

function scoreText(doc: Document): string {
  return doc.querySelector('.score-box')?.textContent ?? '';
}

function tapTouch(element: AnyElement, window: AnyWindow): void {
  for (const type of ['pointerdown', 'pointerup', 'click']) {
    const event = type === 'click'
      ? new window.MouseEvent('click', { bubbles: true, cancelable: true })
      : new window.Event(type, { bubbles: true, cancelable: true });
    if (type !== 'click') {
      Object.defineProperty(event, 'pointerType', { value: 'touch' });
    }
    element.dispatchEvent(event);
  }
}

function isPaired(element: AnyElement): boolean {
  return Boolean(element)
    && (element.classList.contains('paired') || element.getAttribute('data-paired') === 'true');
}

function hasNonColorMarker(element: AnyElement, kind: 'correct' | 'wrong'): boolean {
  if (!element) { return false; }
  const tokens = kind === 'correct'
    ? ['✓', '✔', 'correct', 'matched']
    : ['✗', '✘', '×', 'wrong', 'incorrect'];
  const accessible = [
    element.getAttribute('aria-label') ?? '',
    element.getAttribute('title') ?? '',
    element.textContent ?? '',
  ].join(' ').toLowerCase();
  return tokens.some(token => accessible.includes(token));
}

describe('lesson-interactive.html live behavior', () => {
  it('T1 (A-F1, C-F8): Submit marks both cards of an unmatched pair wrong and keeps a correct pair matched', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'a').click();
      submit(page.document);

      expect(wordCard(page.document, 1).classList.contains('matched')).toBe(true);
      expect(definitionCard(page.document, 'a').classList.contains('matched')).toBe(true);
      expect(wordCard(page.document, 2).classList.contains('wrong')).toBe(true);
      expect(definitionCard(page.document, 'b').classList.contains('wrong')).toBe(true);
    } finally {
      page.close();
    }
  });

  const keyFormats = ['1. a, 2. b', '1-a, 2-b', '1-A, 2-B'];
  for (const key of keyFormats) {
    it(`T2 (C-F2): match and fill keys parse in shipped format "${key}"`, () => {
      const matchLesson = makeLesson({
        vocab_match: MATCH_PAIRS,
        vocab_match_answer_string: key,
      });
      const matchPage = loadPage(render(matchLesson));
      try {
        expect(matchPage.errors).toEqual([]);
        wordCard(matchPage.document, 1).click();
        definitionCard(matchPage.document, 'a').click();
        expect(wordCard(matchPage.document, 1).classList.contains('matched')).toBe(true);
        expect(definitionCard(matchPage.document, 'a').classList.contains('matched')).toBe(true);
      } finally {
        matchPage.close();
      }

      const fillLesson = makeLesson({
        vocab_fill: [{ number: 1, sentence: 'The dog sleeps.' }],
        vocab_fill_answer_string: key === '1. a, 2. b' ? '1. dog' : (key === '1-a, 2-b' ? '1-dog' : '1-DOG'),
      });
      const fillPage = loadPage(render(fillLesson));
      try {
        expect(fillPage.errors).toEqual([]);
        const input = fillPage.document.querySelector('.fill-input') as AnyElement;
        input.value = 'dog';
        submit(fillPage.document);
        expect(input.classList.contains('feedback-correct')).toBe(true);
      } finally {
        fillPage.close();
      }
    });
  }

  it('T3 (A-F2): an unparseable key counts as absent for match and fill activities', () => {
    const lesson = makeLesson({
      comprehension_questions: [{ number: 1, question: 'Is this a pet?', options: ['Yes', 'No'] }],
      mc_answers: [{ number: 1, letter: 'a', text: 'Yes' }],
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: 'garbage',
      vocab_fill: [{ number: 1, sentence: 'The dog sleeps.' }],
      vocab_fill_answer_string: 'garbage',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'a').click();
      submit(page.document);

      for (const element of [wordCard(page.document, 1), definitionCard(page.document, 'a')]) {
        expect(element.classList.contains('matched')).toBe(false);
        expect(element.classList.contains('wrong')).toBe(false);
      }
      const matchResult = page.document.querySelector('[data-match-section] .mc-result') as AnyElement;
      expect(matchResult.hidden).toBe(true);
      expect(matchResult.textContent).toBe('');
      const input = page.document.querySelector('.fill-input') as AnyElement;
      expect(input.classList.contains('feedback-correct')).toBe(false);
      expect(input.classList.contains('feedback-incorrect')).toBe(false);
      expect(scoreText(page.document)).toBe('Score: 0 / 1');
    } finally {
      page.close();
    }
  });

  it('T4 (A-F3, C-F5): without a key a tap pairs cards without correctness feedback or score', () => {
    const lesson = makeLesson({ vocab_match: MATCH_PAIRS });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'a').click();

      expect(isPaired(wordCard(page.document, 1))).toBe(true);
      expect(isPaired(definitionCard(page.document, 'a'))).toBe(true);
      for (const element of [wordCard(page.document, 1), definitionCard(page.document, 'a')]) {
        expect(element.classList.contains('matched')).toBe(false);
        expect(element.classList.contains('wrong')).toBe(false);
      }
      submit(page.document);
      expect(scoreText(page.document)).toBe('No scored activities in this lesson.');
    } finally {
      page.close();
    }
  });

  it('T5 (C-F1, A-F6): a touch tap selects once, so word then definition matches', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      tapTouch(wordCard(page.document, 1), page.window);
      tapTouch(definitionCard(page.document, 'a'), page.window);
      expect(wordCard(page.document, 1).classList.contains('matched')).toBe(true);
      expect(definitionCard(page.document, 'a').classList.contains('matched')).toBe(true);
    } finally {
      page.close();
    }
  });

  it('T6 (C-F10): re-tapping a different word during the wrong flash leaves one selected card', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'b').click();
      wordCard(page.document, 2).click();

      const selected = page.document.querySelectorAll('.match-word.selected, .match-definition.selected');
      expect(selected.length).toBe(1);
      expect(selected[0]).toBe(wordCard(page.document, 2));
    } finally {
      page.close();
    }
  });

  it('T7 (A-F7, C-F3): a fill input sits at the blank position and no empty blank remains', () => {
    const lesson = makeLesson({
      vocab_fill: [{ number: 1, sentence: 'The <span class="blank"></span> sleeps.' }],
      vocab_fill_answer_string: '1. dog',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      const paragraph = Array.from(page.document.querySelectorAll('p')).find(
        p => p.querySelector('input.fill-input'),
      );
      expect(paragraph).toBeTruthy();
      const input = paragraph!.querySelector('input.fill-input') as AnyElement;
      const walker = page.document.createTreeWalker(paragraph!, NodeFilter.SHOW_TEXT);
      let textNode: Node | null = walker.nextNode();
      let before: Node | null = null;
      let after: Node | null = null;
      while (textNode) {
        const value = textNode.textContent ?? '';
        if (value.includes('The')) { before = textNode; }
        if (value.includes('sleeps')) { after = textNode; }
        textNode = walker.nextNode();
      }
      expect(before).toBeTruthy();
      expect(after).toBeTruthy();
      expect(input.compareDocumentPosition(before!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
      expect(input.compareDocumentPosition(after!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      const emptyBlanks = Array.from(paragraph!.querySelectorAll('.blank')).filter(
        blank => !blank.querySelector('input') && (blank.textContent ?? '').trim().length === 0,
      );
      expect(emptyBlanks).toEqual([]);
    } finally {
      page.close();
    }
  });

  it('T8a (A-F4): the SCORM raw score is an integer percent (3 of 4 gives 75)', () => {
    const lesson = makeLesson({
      comprehension_questions: [1, 2, 3, 4].map(number => ({
        number,
        question: `Question ${number}`,
        options: ['first', 'second'],
      })),
      mc_answers: [1, 2, 3, 4].map(number => ({
        number,
        letter: number === 4 ? 'b' : 'a',
        text: number === 4 ? 'second' : 'first',
      })),
    });
    const calls: Array<[string, string]> = [];
    const page = loadPage(render(lesson, true), window => {
      window.SCORM = {
        setvalue: (name: string, value: string) => { calls.push([name, String(value)]); },
      };
    });
    try {
      expect(page.errors).toEqual([]);
      const groups = page.document.querySelectorAll('.mc-question');
      for (const index of [0, 1, 2]) {
        const option = groups[index].querySelector('input[type="radio"]') as AnyElement;
        option.checked = true;
      }
      submit(page.document);
      expect(calls).toContainEqual(['cmi.core.score.raw', '75']);
      expect(calls).toContainEqual(['cmi.core.lesson_status', 'completed']);
    } finally {
      page.close();
    }
  });

  it('T8b (A-F4): zero scoreable items writes no raw score and no completed status', () => {
    const lesson = makeLesson({ vocab_match: MATCH_PAIRS });
    const calls: Array<[string, string]> = [];
    const page = loadPage(render(lesson, true), window => {
      window.SCORM = {
        setvalue: (name: string, value: string) => { calls.push([name, String(value)]); },
      };
    });
    try {
      expect(page.errors).toEqual([]);
      submit(page.document);
      expect(calls.some(call => call[0] === 'cmi.core.score.raw')).toBe(false);
      expect(calls.some(call => call[0] === 'cmi.core.lesson_status' && call[1] === 'completed')).toBe(false);
    } finally {
      page.close();
    }
  });

  it('T9 (C-F7): match cards expose aria-pressed, an instruction, and non-color state markers', () => {
    const pairs = [
      ...MATCH_PAIRS,
      { number: 3, word: 'bird', letter: 'c', definition: 'a small animal with wings' },
    ];
    const lesson = makeLesson({
      vocab_match: pairs,
      vocab_match_answer_string: '1. a, 2. b, 3. c',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      const section = page.document.querySelector('[data-match-section]') as AnyElement;
      const instruction = (section.textContent ?? '').toLowerCase();
      expect(/tap|click|select/.test(instruction)).toBe(true);
      expect(/word|meaning|definition/.test(instruction)).toBe(true);

      const firstWord = wordCard(page.document, 1);
      const firstDefinition = definitionCard(page.document, 'a');
      const secondWord = wordCard(page.document, 2);
      // Key gives word 2 to definition b, so word 2 with c is a wrong pair.
      const secondDefinition = definitionCard(page.document, 'c');
      const cards = [
        firstWord,
        firstDefinition,
        secondWord,
        definitionCard(page.document, 'b'),
        secondDefinition,
        wordCard(page.document, 3),
      ];
      expect(cards.every(card => card.getAttribute('aria-pressed') === 'false')).toBe(true);

      firstWord.click();
      expect(firstWord.getAttribute('aria-pressed')).toBe('true');
      firstDefinition.click();
      expect(firstWord.getAttribute('aria-pressed')).toBe('false');
      expect(firstDefinition.getAttribute('aria-pressed')).toBe('false');
      expect(hasNonColorMarker(firstWord, 'correct')).toBe(true);
      expect(hasNonColorMarker(firstDefinition, 'correct')).toBe(true);

      secondWord.click();
      secondDefinition.click();
      expect(hasNonColorMarker(secondWord, 'wrong')).toBe(true);
      expect(hasNonColorMarker(secondDefinition, 'wrong')).toBe(true);
    } finally {
      page.close();
    }
  });
});

describe('template-to-CSS class contract', () => {
  it('T10 (A-F5): every static template class has a selector in getDigitalExportCss() (guard at HEAD)', () => {
    const classTokens = new Set<string>();
    const attributes = /class="([^"]*)"/g;
    let match: RegExpExecArray | null = attributes.exec(TEMPLATE_SOURCE);
    while (match) {
      for (const token of match[1].split(/\s+/)) {
        if (token && !token.includes('{{') && !token.includes('}}')) {
          classTokens.add(token);
        }
      }
      match = attributes.exec(TEMPLATE_SOURCE);
    }
    expect(classTokens.size).toBeGreaterThan(0);

    const css = getDigitalExportCss();
    const missing = Array.from(classTokens).filter(token => {
      const selector = new RegExp(`\\.${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);
      return !selector.test(css);
    });
    expect(missing).toEqual([]);
  });
});

/**
 * Round 2 remediation tests. Each new test below fails at the role base for the
 * finding named in its title. Fixtures stay English and synthetic. No test
 * reads a lesson JSON file.
 */
describe('lesson-interactive.html round 2 remediation', () => {
  it('R3-1 (A-F2): a partial key scores and summarises keyed items only; unkeyed pairs stay neutral', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'a').click();
      submit(page.document);

      // Guard that already holds at the role base: the keyed pair is the only scoreable item.
      expect(scoreText(page.document)).toBe('Score: 1 / 1');
      const matchResult = page.document.querySelector('[data-match-section] .mc-result') as AnyElement;
      expect(matchResult.hidden).toBe(false);
      expect((matchResult.textContent ?? '').toLowerCase()).not.toContain('unmatched');

      wordCard(page.document, 2).click();
      definitionCard(page.document, 'b').click();
      expect(isPaired(wordCard(page.document, 2))).toBe(true);
      expect(isPaired(definitionCard(page.document, 'b'))).toBe(true);
      for (const card of [wordCard(page.document, 2), definitionCard(page.document, 'b')]) {
        expect(card.classList.contains('wrong')).toBe(false);
        expect(card.classList.contains('matched')).toBe(false);
      }
    } finally {
      page.close();
    }
  });

  it('R3-2 (A-F9, C-F8): a tap clears a Submit mark and lets the student pair and rescore', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      wordCard(page.document, 1).click();
      definitionCard(page.document, 'a').click();
      submit(page.document);
      // Guard: one right, one open, so the open pair is marked by Submit.
      expect(scoreText(page.document)).toBe('Score: 1 / 2');

      const w2 = wordCard(page.document, 2);
      const dB = definitionCard(page.document, 'b');
      expect(w2.classList.contains('wrong')).toBe(true);
      expect(dB.classList.contains('wrong')).toBe(true);

      w2.click();
      dB.click();
      expect(w2.classList.contains('wrong')).toBe(false);
      expect(dB.classList.contains('wrong')).toBe(false);
      expect(w2.classList.contains('matched')).toBe(true);
      expect(dB.classList.contains('matched')).toBe(true);
      expect(w2.getAttribute('aria-pressed')).toBe('false');

      submit(page.document);
      expect(scoreText(page.document)).toBe('Score: 2 / 2');
      const stillWrong = page.document.querySelectorAll('.match-word.wrong, .match-definition.wrong');
      expect(stillWrong.length).toBe(0);
    } finally {
      page.close();
    }
  });

  it('R3-3 (A-F9): Submit during a wrong flash cancels the flash and keeps every Submit mark', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const timers = new Map<number, () => void>();
    let nextTimer = 0;
    const page = loadPage(render(lesson), window => {
      window.setTimeout = (fn: () => void, ms: number) => {
        if (ms === 1500) {
          nextTimer += 1;
          timers.set(nextTimer, fn);
          return nextTimer;
        }
        return 0;
      };
      window.clearTimeout = (id: number) => { timers.delete(id); };
    });
    try {
      expect(page.errors).toEqual([]);
      const w1 = wordCard(page.document, 1);
      const dB = definitionCard(page.document, 'b');
      w1.click();
      dB.click();
      expect(w1.classList.contains('wrong')).toBe(true);
      expect(timers.size).toBe(1);

      submit(page.document);
      const scoreBeforeFlash = scoreText(page.document);
      expect(scoreBeforeFlash).toBe('Score: 0 / 2');

      for (const callback of Array.from(timers.values())) { callback(); }

      const w2 = wordCard(page.document, 2);
      const dA = definitionCard(page.document, 'a');
      for (const card of [w1, w2, dA, dB]) {
        expect(card.classList.contains('wrong'), 'a Submit mark survives the flash').toBe(true);
      }
      expect(scoreText(page.document)).toBe(scoreBeforeFlash);
    } finally {
      page.close();
    }
  });

  it('R3-4 (A-F10): with no key, re-pairing a word or a definition releases its previous partner', () => {
    const lesson = makeLesson({ vocab_match: MATCH_PAIRS });

    const rePairWord = loadPage(render(lesson));
    try {
      expect(rePairWord.errors).toEqual([]);
      const w1 = wordCard(rePairWord.document, 1);
      const dA = definitionCard(rePairWord.document, 'a');
      const dB = definitionCard(rePairWord.document, 'b');
      w1.click();
      dA.click();
      expect(isPaired(w1)).toBe(true);
      expect(isPaired(dA)).toBe(true);
      w1.click();
      dB.click();
      expect(isPaired(dA), 'the old definition is released').toBe(false);
      expect(isPaired(dB)).toBe(true);
      expect(isPaired(w1)).toBe(true);
    } finally {
      rePairWord.close();
    }

    const rePairDefinition = loadPage(render(lesson));
    try {
      expect(rePairDefinition.errors).toEqual([]);
      const w1 = wordCard(rePairDefinition.document, 1);
      const w2 = wordCard(rePairDefinition.document, 2);
      const dB = definitionCard(rePairDefinition.document, 'b');
      w2.click();
      dB.click();
      expect(isPaired(w2)).toBe(true);
      w1.click();
      dB.click();
      expect(isPaired(w2), 'the old word is released').toBe(false);
      expect(isPaired(w1)).toBe(true);
      expect(isPaired(dB)).toBe(true);
    } finally {
      rePairDefinition.close();
    }
  });

  it('R3-7 (Review C new nit): a focused selected card keeps a marker distinct from the focus ring', () => {
    const lesson = makeLesson({
      vocab_match: MATCH_PAIRS,
      vocab_match_answer_string: '1. a, 2. b',
    });
    const page = loadPage(render(lesson));
    try {
      expect(page.errors).toEqual([]);
      const w1 = wordCard(page.document, 1);
      w1.click();
      expect(w1.classList.contains('selected')).toBe(true);
      expect(w1.getAttribute('aria-pressed')).toBe('true');

      // The selected state must carry its own marker when :focus-visible applies.
      const rules = /([^{}]+)\{([^{}]*)\}/g;
      const distinct: string[] = [];
      let rule: RegExpExecArray | null = rules.exec(getDigitalExportCss());
      while (rule) {
        const selector = rule[1];
        if (selector.includes(':focus-visible')
            && (/\.selected\b/.test(selector) || /aria-pressed/.test(selector))
            && /(box-shadow|outline)/i.test(rule[2])) {
          distinct.push(selector.trim());
        }
        rule = rules.exec(getDigitalExportCss());
      }
      expect(distinct, 'a selected + focus rule defines a distinct marker').not.toEqual([]);
    } finally {
      page.close();
    }
  });
});

/**
 * Escalated third remediation round (Review A r3 F2 / Review C r3 F25).
 * The table drives two and three rendered pairs with a partial key, a full key,
 * and a key that names no rendered word. Guards that already pass at the role
 * base are named in each test. Every fixture is English and synthetic.
 */
interface PartialKeyCase {
  label: string;
  pairCount: 2 | 3;
  key: string;
  keyedWord: number | null;
  unkeyedWord: number | null;
  keyedDefLetter: string;
  keyedTotal: number;
  correctPairs: Array<[number, string]>;
  extraPair: [number, string] | null;
}

const PARTIAL_PAIRS = [
  ...MATCH_PAIRS,
  { number: 3, word: 'bird', letter: 'c', definition: 'a small animal with wings' },
];

const PARTIAL_KEY_CASES: PartialKeyCase[] = [
  { label: 'two pairs / partial key', pairCount: 2, key: '1. a', keyedWord: 1, unkeyedWord: 2, keyedDefLetter: 'a', keyedTotal: 1, correctPairs: [[1, 'a']], extraPair: [2, 'b'] },
  { label: 'three pairs / partial key', pairCount: 3, key: '1. a', keyedWord: 1, unkeyedWord: 2, keyedDefLetter: 'a', keyedTotal: 1, correctPairs: [[1, 'a']], extraPair: [2, 'b'] },
  { label: 'two pairs / full key', pairCount: 2, key: '1. a, 2. b', keyedWord: 1, unkeyedWord: null, keyedDefLetter: 'a', keyedTotal: 2, correctPairs: [[1, 'a'], [2, 'b']], extraPair: null },
  { label: 'three pairs / two-key form', pairCount: 3, key: '1. a, 2. b', keyedWord: 1, unkeyedWord: 3, keyedDefLetter: 'a', keyedTotal: 2, correctPairs: [[1, 'a'], [2, 'b']], extraPair: [3, 'c'] },
  { label: 'two pairs / orphan key', pairCount: 2, key: '99. a', keyedWord: null, unkeyedWord: 2, keyedDefLetter: 'a', keyedTotal: 0, correctPairs: [], extraPair: [2, 'b'] },
  { label: 'three pairs / orphan key', pairCount: 3, key: '99. a', keyedWord: null, unkeyedWord: 2, keyedDefLetter: 'a', keyedTotal: 0, correctPairs: [], extraPair: [2, 'b'] },
];

function partialLesson(testCase: PartialKeyCase): LessonFixture {
  return makeLesson({
    vocab_match: PARTIAL_PAIRS.slice(0, testCase.pairCount),
    vocab_match_answer_string: testCase.key,
  });
}

function hasWrongLabel(card: AnyElement): boolean {
  return /wrong/i.test(card.getAttribute('aria-label') ?? '');
}

function hasCorrectnessLabel(card: AnyElement): boolean {
  return /matched|wrong|correct/i.test(card.getAttribute('aria-label') ?? '');
}

function visibleMessages(doc: Document, selector: string): string[] {
  return Array.from(doc.querySelectorAll(selector))
    .filter(element => !(element as AnyElement).hidden)
    .map(element => ((element as AnyElement).textContent ?? '').trim())
    .filter(text => text.length > 0);
}

function matchSummary(doc: Document): string[] {
  return visibleMessages(doc, '[data-match-section] .mc-result');
}

function allMessages(doc: Document): string[] {
  return visibleMessages(doc, '.score-box, .mc-result');
}

describe('lesson-interactive.html round 3 remediation (escalated)', () => {
  it('R4-1 (A-F2 / C-F25): an unkeyed word paired with a keyed definition stays neutral before and after Submit', () => {
    for (const testCase of PARTIAL_KEY_CASES.filter(c => c.unkeyedWord !== null)) {
      const page = loadPage(render(partialLesson(testCase)));
      try {
        expect(page.errors, testCase.label).toEqual([]);
        const unkeyed = wordCard(page.document, testCase.unkeyedWord!);
        const keyedDef = definitionCard(page.document, testCase.keyedDefLetter);
        unkeyed.click();
        keyedDef.click();

        // Guard that passes at the role base: a pair without correctness feedback.
        for (const card of [unkeyed, keyedDef]) {
          expect(isPaired(card), `${testCase.label}: paired before Submit`).toBe(true);
          expect(card.classList.contains('wrong'), `${testCase.label}: neutral before Submit`).toBe(false);
          expect(hasWrongLabel(card), `${testCase.label}: no wrong label before Submit`).toBe(false);
        }

        submit(page.document);

        // Guard that passes at the role base: the score counts rendered words named by the key.
        expect(scoreText(page.document), `${testCase.label}: keyed-only score`).toBe(
          testCase.keyedTotal === 0
            ? 'No scored activities in this lesson.'
            : `Score: 0 / ${testCase.keyedTotal}`,
        );
        // Fails at HEAD for a partial key: Submit marks the keyed definition
        // that an unkeyed word already holds as a neutral partner.
        for (const card of [unkeyed, keyedDef]) {
          expect(card.classList.contains('wrong'), `${testCase.label}: no wrong after Submit`).toBe(false);
          expect(hasWrongLabel(card), `${testCase.label}: no wrong aria-label after Submit`).toBe(false);
          expect(isPaired(card), `${testCase.label}: paired after Submit`).toBe(true);
        }
      } finally {
        page.close();
      }
    }
  });

  it('R4-2 (A-F2 / C-F25): an unkeyed pair after Submit and a later re-pair leave no stale wrong state', () => {
    for (const testCase of PARTIAL_KEY_CASES) {
      // A full key has no unkeyed word. Pairing word 1 with definition a after
      // Submit is a keyed-correct pair, so it must show matched, not paired.
      if (testCase.unkeyedWord === null) { continue; }
      const afterSubmit = loadPage(render(partialLesson(testCase)));
      try {
        expect(afterSubmit.errors, testCase.label).toEqual([]);
        submit(afterSubmit.document);
        const word = wordCard(afterSubmit.document, testCase.unkeyedWord ?? 1);
        const def = definitionCard(afterSubmit.document, testCase.unkeyedWord === null ? 'a' : 'b');
        word.click();
        def.click();
        expect(isPaired(word), `${testCase.label}: word paired after Submit`).toBe(true);
        expect(isPaired(def), `${testCase.label}: definition paired after Submit`).toBe(true);
        // Guard that passes at the role base: the first tap clears a Submit mark.
        expect(word.classList.contains('wrong'), `${testCase.label}: no wrong on word`).toBe(false);
        expect(def.classList.contains('wrong'), `${testCase.label}: no wrong on definition`).toBe(false);
        expect(hasWrongLabel(word), `${testCase.label}: no wrong label on word`).toBe(false);
        expect(hasWrongLabel(def), `${testCase.label}: no wrong label on definition`).toBe(false);
      } finally {
        afterSubmit.close();
      }

      const rePair = loadPage(render(partialLesson(testCase)));
      try {
        expect(rePair.errors, testCase.label).toEqual([]);
        const word = wordCard(rePair.document, testCase.unkeyedWord!);
        const oldDef = definitionCard(rePair.document, testCase.keyedDefLetter);
        const newDef = definitionCard(rePair.document, 'b');
        word.click();
        oldDef.click();
        submit(rePair.document);
        // Guard that passes at the role base: the keyed word without its partner is marked.
        if (testCase.keyedWord !== null) {
          expect(wordCard(rePair.document, testCase.keyedWord!).classList.contains('wrong'), `${testCase.label}: keyed word marked`).toBe(true);
        }
        word.click();
        newDef.click();
        expect(isPaired(newDef), `${testCase.label}: new partner paired`).toBe(true);
        expect(oldDef.classList.contains('paired'), `${testCase.label}: released card unpaired`).toBe(false);
        expect(oldDef.hasAttribute('data-paired'), `${testCase.label}: released flag gone`).toBe(false);
        // Fails at HEAD for a partial key: releasePartner removes the label but
        // leaves the wrong class that Submit added to the keyed definition.
        expect(oldDef.classList.contains('wrong'), `${testCase.label}: no stale wrong`).toBe(false);
        expect(hasWrongLabel(oldDef), `${testCase.label}: no stale wrong aria-label`).toBe(false);
      } finally {
        rePair.close();
      }
    }
  });

  it('R4-3 (A-F2 / C-F25): a correct keyed pair with an unkeyed pair scores keyed items and yields one summary', () => {
    for (const testCase of PARTIAL_KEY_CASES) {
      const page = loadPage(render(partialLesson(testCase)));
      try {
        expect(page.errors, testCase.label).toEqual([]);
        for (const [number, letter] of testCase.correctPairs) {
          wordCard(page.document, number).click();
          definitionCard(page.document, letter).click();
        }
        if (testCase.extraPair) {
          wordCard(page.document, testCase.extraPair[0]).click();
          definitionCard(page.document, testCase.extraPair[1]).click();
        }
        submit(page.document);
        if (testCase.keyedTotal > 0) {
          // Guard that passes at the role base: the correct keyed pairs score
          // and an unkeyed pair does not add a scoreable item.
          expect(scoreText(page.document), `${testCase.label}: keyed-only score`).toBe(
            `Score: ${testCase.keyedTotal} / ${testCase.keyedTotal}`,
          );
          expect(matchSummary(page.document), `${testCase.label}: one match summary`).toEqual(['All pairs matched']);
          expect(allMessages(page.document).some(m => /no scored activities/i.test(m)), `${testCase.label}: no empty-score message`).toBe(false);
        } else {
          // Fails at HEAD: keyedMatched === keyedTotal === 0 still prints
          // "All pairs matched" beside "No scored activities in this lesson."
          expect(allMessages(page.document), `${testCase.label}: exactly one summary message`).toEqual([
            'No scored activities in this lesson.',
          ]);
        }
      } finally {
        page.close();
      }
    }
  });

  it('R4-4 (A-F2 / C-F25): a key with no rendered word is absent: no score, no feedback, one summary', () => {
    for (const testCase of PARTIAL_KEY_CASES.filter(c => c.key === '99. a')) {
      const page = loadPage(render(partialLesson(testCase)));
      try {
        expect(page.errors, testCase.label).toEqual([]);
        const section = page.document.querySelector('[data-match-section]') as AnyElement;
        // Fails at HEAD: parsePairs accepts "99. a", so the section claims a key.
        expect(section.getAttribute('data-has-key'), `${testCase.label}: key absent`).toBe('false');

        const word = wordCard(page.document, testCase.unkeyedWord!);
        const def = definitionCard(page.document, 'a');
        word.click();
        def.click();
        for (const card of [word, def]) {
          // Guard that passes at the role base: no key means no correctness feedback.
          expect(card.classList.contains('matched'), `${testCase.label}: no matched`).toBe(false);
          expect(card.classList.contains('wrong'), `${testCase.label}: no wrong`).toBe(false);
          expect(hasCorrectnessLabel(card), `${testCase.label}: no correctness label`).toBe(false);
          expect(isPaired(card), `${testCase.label}: neutral pair`).toBe(true);
        }

        submit(page.document);
        expect(scoreText(page.document), `${testCase.label}: no score`).toBe('No scored activities in this lesson.');
        // Fails at HEAD: the match summary is shown with "All pairs matched".
        expect(matchSummary(page.document), `${testCase.label}: no match feedback`).toEqual([]);
        expect(allMessages(page.document), `${testCase.label}: exactly one summary`).toEqual([
          'No scored activities in this lesson.',
        ]);
        for (const card of [word, def]) {
          expect(card.classList.contains('wrong'), `${testCase.label}: no wrong after Submit`).toBe(false);
          expect(hasCorrectnessLabel(card), `${testCase.label}: no correctness label after Submit`).toBe(false);
        }
      } finally {
        page.close();
      }
    }
  });
});

/**
 * PM cap 2026-11-29, wrong-result item PA3. An orphan fill key names no rendered
 * blank. The fill activity must then count as absent, like an unparseable key.
 * The table keeps a partial key and a full key as guards that already hold.
 * All fixtures are English and synthetic. No lesson JSON file is read.
 */
interface FillKeyCase {
  label: string;
  blanks: number[];
  key: string;
  answers: Record<number, string>;
  expectedHasKey: string;
  expectedFillSummary: string[];
  expectedMessages: string[];
  expectedScore: string;
}

const FILL_KEY_CASES: FillKeyCase[] = [
  {
    label: 'orphan fill key',
    blanks: [1],
    key: '99. cat',
    answers: { 1: 'cat' },
    expectedHasKey: 'false',
    expectedFillSummary: [],
    expectedMessages: ['No scored activities in this lesson.'],
    expectedScore: 'No scored activities in this lesson.',
  },
  {
    label: 'partial fill key',
    blanks: [1, 2],
    key: '1. cat',
    answers: { 1: 'cat', 2: 'dog' },
    expectedHasKey: 'true',
    expectedFillSummary: ['All blanks correct'],
    expectedMessages: ['All blanks correct', 'Score: 1 / 1'],
    expectedScore: 'Score: 1 / 1',
  },
  {
    label: 'full fill key',
    blanks: [1, 2],
    key: '1. cat, 2. dog',
    answers: { 1: 'cat', 2: 'dog' },
    expectedHasKey: 'true',
    expectedFillSummary: ['All blanks correct'],
    expectedMessages: ['All blanks correct', 'Score: 2 / 2'],
    expectedScore: 'Score: 2 / 2',
  },
];

describe('lesson-interactive.html PM cap PA3 (orphan fill key)', () => {
  it('PA3-1 (wrong-result): an orphan fill key gives one summary and counts as absent; partial and full keys score', () => {
    for (const testCase of FILL_KEY_CASES) {
      const lesson = makeLesson({
        vocab_fill: testCase.blanks.map(number => ({
          number,
          sentence: `A <span class="blank"></span> blank ${number}.`,
        })),
        vocab_fill_answer_string: testCase.key,
      });
      const page = loadPage(render(lesson));
      try {
        expect(page.errors, testCase.label).toEqual([]);
        const inputs = page.document.querySelectorAll('[data-fill-section] .fill-input');
        for (let i = 0; i < inputs.length; i += 1) {
          const input = inputs[i] as AnyElement;
          input.value = testCase.answers[Number(input.getAttribute('data-number'))] ?? '';
        }
        submit(page.document);

        // Fails at HEAD for the orphan key: parseFill keeps "99. cat", so
        // Submit prints "All blanks correct" beside "No scored activities".
        expect(allMessages(page.document), `${testCase.label}: exactly one summary message`)
          .toEqual(testCase.expectedMessages);
        expect(visibleMessages(page.document, '[data-fill-section] .mc-result'), `${testCase.label}: fill summary`)
          .toEqual(testCase.expectedFillSummary);
        expect(scoreText(page.document), `${testCase.label}: score box`).toBe(testCase.expectedScore);
        // An orphan key must count as absent, as the match section already does.
        const section = page.document.querySelector('[data-fill-section]') as AnyElement;
        expect(section.getAttribute('data-has-key'), `${testCase.label}: key applicability`)
          .toBe(testCase.expectedHasKey);
      } finally {
        page.close();
      }
    }
  });
});
