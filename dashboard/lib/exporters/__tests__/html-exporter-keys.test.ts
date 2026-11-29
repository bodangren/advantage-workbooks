import { describe, expect, it } from 'vitest';
import type { WorkbookLesson } from '../../workbook-schema';
import { generateStandaloneHtml } from '../html-exporter';
import { BLANK_MARKER, fullLesson, makeLesson, makeProjectMeta, noKeyLesson } from './fixtures/digital-lessons';
import { loadPage, must } from './fixtures/load-page';

/**
 * Answer-key guards (K1 to K5). A lesson without keys scores nothing. A partial
 * or orphan key never marks an unkeyed card wrong. The keyed full lesson is the
 * control, so a differential assertion can fail.
 */

function render(lessons: WorkbookLesson[]): string {
  return generateStandaloneHtml(lessons, makeProjectMeta());
}

function scoreParts(text: string): { score: number; total: number } {
  const match = /^Score: (\d+) \/ (\d+)$/.exec((text ?? '').trim());
  if (!match) { throw new Error(`Unexpected score text: ${text}`); }
  return { score: Number(match[1]), total: Number(match[2]) };
}

function scoreText(doc: Document, lesson: number): string {
  return must(doc, `#lesson-${lesson} .score-box`).textContent ?? '';
}

function submit(doc: Document, lesson: number): void {
  (must(doc, `#lesson-${lesson} .submit-button`) as HTMLElement).click();
}

function matchedCount(doc: Document, lesson: number): number {
  return doc.querySelectorAll(`#lesson-${lesson} .matched`).length;
}

function wrongCount(doc: Document, lesson: number): number {
  return doc.querySelectorAll(`#lesson-${lesson} .wrong`).length;
}

const PARTIAL_MATCH = [
  { number: 1, word: 'dog', letter: 'a', definition: 'a friendly animal' },
  { number: 2, word: 'cat', letter: 'b', definition: 'a small pet' },
];

function partialLesson(answer: string): WorkbookLesson {
  return makeLesson({
    lesson_title: 'Partial Keys',
    vocab_match: PARTIAL_MATCH,
    vocab_match_answer_string: answer,
    vocab_fill: [{ number: 1, sentence: `The ${BLANK_MARKER} sleeps.` }],
    vocab_fill_answer_string: '99. cat',
  });
}

describe('html-exporter answer keys', () => {
  it('K1: the keyed control has keys and its twin has none', () => {
    const keyed = loadPage(render([fullLesson]));
    const bare = loadPage(render([noKeyLesson]));
    try {
      for (const [section, attribute] of [
        ['[data-mc-section]', 'data-mc-key'],
        ['[data-match-section]', 'data-match-key'],
        ['[data-fill-section]', 'data-fill-key'],
      ]) {
        expect((must(keyed.document, section).getAttribute(attribute) ?? '').length).toBeGreaterThan(0);
        expect(must(bare.document, section).getAttribute(attribute) ?? '').toBe('');
      }
    } finally {
      keyed.close();
      bare.close();
    }
  });

  it('K2: an unkeyed lesson scores nothing while the keyed twin scores', () => {
    const bare = loadPage(render([noKeyLesson]));
    try {
      expect(bare.errors).toEqual([]);
      (must(bare.document, '#lesson-1 input[type="radio"]') as HTMLInputElement).click();
      (must(bare.document, '#lesson-1 .match-word[data-number="1"]') as HTMLElement).click();
      (must(bare.document, '#lesson-1 .match-definition[data-letter="a"]') as HTMLElement).click();
      (must(bare.document, '#lesson-1 .fill-input') as HTMLInputElement).value = 'cat';
      submit(bare.document, 1);
      expect(bare.document.querySelectorAll('#lesson-1 .feedback-correct').length).toBe(0);
      expect(bare.document.querySelectorAll('#lesson-1 .feedback-incorrect').length).toBe(0);
      expect(matchedCount(bare.document, 1)).toBe(0);
      expect(wrongCount(bare.document, 1)).toBe(0);
      for (const result of Array.from(bare.document.querySelectorAll('#lesson-1 .mc-result'))) {
        expect((result as HTMLElement).hidden).toBe(true);
      }
      expect(scoreText(bare.document, 1)).toBe('No scored activities in this lesson.');
    } finally {
      bare.close();
    }

    const keyed = loadPage(render([fullLesson]));
    try {
      expect(keyed.errors).toEqual([]);
      submit(keyed.document, 1);
      expect(scoreText(keyed.document, 1)).toMatch(/^Score: \d+ \/ \d+$/);
      expect(scoreParts(scoreText(keyed.document, 1)).total).toBe(12);
    } finally {
      keyed.close();
    }
  });

  it('K3: an MC-only key counts the three MC questions', () => {
    const mcOnly = makeLesson({
      comprehension_questions: fullLesson.comprehension_questions,
      mc_answers: fullLesson.mc_answers,
    });
    const page = loadPage(render([mcOnly]));
    try {
      expect(page.errors).toEqual([]);
      submit(page.document, 1);
      expect(scoreParts(scoreText(page.document, 1)).total).toBe(3);
    } finally {
      page.close();
    }
  });

  it('K4: a partial key never marks an unkeyed card wrong, and lesson 1 stays clean', () => {
    // The key names only word 1 -> definition a. An unkeyed word paired with
    // the keyed definition stays neutral (Phase 1 R4-1). An unmatched keyed
    // card still gains .wrong on Submit (Phase 1 R3-3 and spec section 6).
    const cases = [
      {
        name: 'unkeyed word 2 paired with keyed definition a before Submit (R4-1)',
        before: 'a', after: '', neutral: ['2', 'a', 'b'], wrong: ['1'],
      },
      {
        name: 'unkeyed pair made after Submit (R3-3 keeps definition a wrong)',
        before: '', after: 'b', neutral: ['2', 'b'], wrong: ['1', 'a'],
      },
      {
        name: 'keyed definition a re-paired to unkeyed word 2 after Submit',
        before: 'a', after: 'b', neutral: ['2', 'a', 'b'], wrong: ['1'],
      },
    ];
    for (const testCase of cases) {
      const page = loadPage(render([fullLesson, partialLesson('1. a')]));
      try {
        expect(page.errors).toEqual([]);
        const word1 = must(page.document, '#lesson-2 .match-word[data-number="1"]') as HTMLElement;
        const word2 = must(page.document, '#lesson-2 .match-word[data-number="2"]') as HTMLElement;
        const defA = must(page.document, '#lesson-2 .match-definition[data-letter="a"]') as HTMLElement;
        const defB = must(page.document, '#lesson-2 .match-definition[data-letter="b"]') as HTMLElement;
        const cardFor = (token: string): HTMLElement => {
          if (token === '1') { return word1; }
          if (token === '2') { return word2; }
          return token === 'a' ? defA : defB;
        };

        if (testCase.before) {
          cardFor(testCase.before).click();
          word2.click();
        }
        submit(page.document, 2);
        if (testCase.after) {
          word2.click();
          cardFor(testCase.after).click();
        }

        for (const token of testCase.neutral) {
          const card = cardFor(token);
          expect(card.classList.contains('wrong'), `${testCase.name}: ${token} stays neutral`).toBe(false);
          expect(card.getAttribute('aria-label') ?? '').not.toContain('wrong');
        }
        for (const token of testCase.wrong) {
          const card = cardFor(token);
          expect(card.classList.contains('wrong'), `${testCase.name}: ${token} is wrong`).toBe(true);
          expect(card.getAttribute('aria-label') ?? '').toContain('wrong');
        }
        expect(page.document.querySelectorAll('#lesson-2 .mc-result:not([hidden])').length).toBe(1);
        expect(scoreParts(scoreText(page.document, 2)).total).toBe(1);
        expect((must(page.document, '#lesson-1 .score-box') as HTMLElement).hidden).toBe(true);
      } finally {
        page.close();
      }
    }
  });

  it('K4: a key that names no rendered word is an absent key', () => {
    for (const answer of ['99. a', 'garbage', '99. cat']) {
      const page = loadPage(render([fullLesson, partialLesson(answer)]));
      try {
        expect(page.errors).toEqual([]);
        const section = must(page.document, '#lesson-2 [data-match-section]');
        expect(section.getAttribute('data-has-key')).toBe('false');
        submit(page.document, 2);
        expect(wrongCount(page.document, 2)).toBe(0);
        expect(scoreText(page.document, 2)).toBe('No scored activities in this lesson.');
      } finally {
        page.close();
      }
    }
  });

  it('K5: an unparseable key renders true but the script recomputes false', () => {
    const lesson = makeLesson({
      vocab_match: PARTIAL_MATCH,
      vocab_match_answer_string: 'garbage',
    });
    const html = render([lesson]);
    expect(html).toContain('data-has-key="true"');
    const page = loadPage(html);
    try {
      expect(page.errors).toEqual([]);
      const section = must(page.document, '#lesson-1 [data-match-section]');
      expect(section.getAttribute('data-has-key')).toBe('false');
    } finally {
      page.close();
    }
  });
});
