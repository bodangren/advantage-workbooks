import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  MATH_CHECK_IDS,
  checkMathPackage,
  listSlots,
} from '../lib/math/checks';
import {
  MATH_INDICATOR,
  MATH_PROCESS,
  buildMathPackage,
  buildStyledLesson,
  makeSyntheticRelease,
  makeSyntheticSnapshot,
  thaiText,
} from './fixtures/math-fixtures';

const EXPECTED_CHECK_IDS = [
  'schema',
  'steps',
  'kinds',
  'objectives',
  'node-ids',
  'meta-agree',
  'indicator-tagged',
  'release-pin',
  'answer-refs',
  'en-text',
  'th-slots',
  'thai-chars',
  'pictures',
  'raw-keys',
  'release-verify',
  'style-words',
  'style-paragraphs',
  'style-mcq',
  'style-match',
  'style-fill',
  'style-language',
  'style-reflection',
  'style-pictures',
  'style-order',
  'style-numbering',
] as const;

type Report = {
  checks: Array<{ id: string; label: string; status: string; detail?: string }>;
  counts: { steps: number; unknown_ids: number | null; thai_chars: number; slots: number };
  fails: number;
  warns: number;
};

function snapshotOf() {
  return makeSyntheticSnapshot() as unknown as {
    label: string;
    source: { knowledge_space_sha256: string };
    nodes: Array<{ id: string; kind: string }>;
  };
}

function statusOf(report: Report, id: string): string {
  const found = report.checks.find((check) => check.id === id);
  expect(found, `missing row ${id}`).toBeDefined();
  return found?.status as string;
}

function clonePackage(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(buildMathPackage())) as Record<string, unknown>;
}

function stepsOf(pkg: Record<string, unknown>): Array<Record<string, unknown>> {
  return (pkg['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
}

describe('MC1 package schema', () => {
  it('parses a valid Math package with meta, release pin, and draft approvals', async () => {
    const mod = await import('../lib/math/package');
    expect(mod.MathPackageSchema).toBeDefined();
    const result = (mod.MathPackageSchema as { safeParse: (v: unknown) => { success: boolean; data?: { approval: Record<string, { status: string }> } } }).safeParse(buildMathPackage());
    expect(result.success).toBe(true);
    const pkg = buildMathPackage();
    const meta = pkg['meta'] as Record<string, unknown>;
    expect(meta['book']).toBe('math-p3-synthetic');
    expect(meta['lesson_number']).toBe(1);
    expect(meta['title']).toBe('Counting Pebbles To Ten');
    expect(meta['grade']).toBe(3);
    expect(typeof meta['release_label']).toBe('string');
    expect(meta['indicator']).toBe(MATH_INDICATOR);
    const release = pkg['release'] as Record<string, unknown>;
    expect(typeof release['label']).toBe('string');
    expect(String(release['knowledge_space_sha256'])).toMatch(/^[0-9a-f]{64}$/);
    if (result.success) {
      expect(result.data?.approval['text'].status).toBe('draft');
      expect(result.data?.approval['thai'].status).toBe('draft');
      expect(result.data?.approval['pictures'].status).toBe('draft');
      expect(result.data?.approval['lesson'].status).toBe('draft');
    }
  });
  it('fails on an unknown key under meta', () => {
    const pkg = clonePackage();
    ((pkg['meta'] as Record<string, unknown>)['extra'] = 'x');
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'schema')).toBe('fail');
  });
  it('rejects a Math package with the Primary schema', async () => {
    const primary = await import('../lib/lesson-package/schema');
    expect(primary.LessonPackageSchema).toBeDefined();
    const result = (primary.LessonPackageSchema as { safeParse: (v: unknown) => { success: boolean } }).safeParse(buildMathPackage());
    expect(result.success).toBe(false);
  });
});

describe('MC2 fail rows versus style rows', () => {
  it('holds the 25 row ids in order', () => {
    const report = checkMathPackage(buildMathPackage(), { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(report.checks.map((c) => c.id)).toEqual([...EXPECTED_CHECK_IDS]);
    expect(EXPECTED_CHECK_IDS.length).toBe(25);
    expect([...(MATH_CHECK_IDS as readonly string[])]).toEqual([...EXPECTED_CHECK_IDS]);
  });
  it('fails no row on a valid package and warns on release-verify', () => {
    const report = checkMathPackage(buildMathPackage(), { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(report.fails).toBe(0);
    for (const id of ['schema', 'steps', 'kinds', 'objectives', 'node-ids', 'meta-agree', 'indicator-tagged', 'release-pin', 'answer-refs', 'en-text', 'th-slots', 'thai-chars', 'pictures', 'raw-keys']) {
      expect(statusOf(report, id)).toBe('pass');
    }
    expect(statusOf(report, 'release-verify')).toBe('warn');
  });
  it('warns and never fails on the styled lesson', () => {
    const pkg = clonePackage();
    (pkg['lesson'] as Record<string, unknown>)['steps'] = buildStyledLesson()['steps'];
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    for (const id of EXPECTED_CHECK_IDS.slice(15)) {
      expect(['pass', 'warn']).toContain(statusOf(report, id));
    }
    expect(report.checks.filter((c) => c.status === 'fail').length).toBe(0);
  });
});

describe('MC3 steps, kinds, objectives', () => {
  it('fails the steps row on a misplaced step', () => {
    const pkg = clonePackage();
    const steps = stepsOf(pkg);
    const first = steps[0];
    steps[0] = steps[1];
    steps[1] = first;
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'steps')).toBe('fail');
  });
  it('fails the kinds row on a wrong kind', () => {
    const pkg = clonePackage();
    stepsOf(pkg)[2]['kind'] = 'game';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'kinds')).toBe('fail');
  });
  it('fails the objectives row on an empty list', () => {
    const pkg = clonePackage();
    stepsOf(pkg)[0]['objectives'] = [];
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'objectives')).toBe('fail');
  });
});

describe('MC4 node ids', () => {
  it('fails on an unknown id and names it', () => {
    const pkg = clonePackage();
    ((stepsOf(pkg)[0]['objectives'] as Array<string>)[0]) = 'math.test.unknown.node';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'node-ids')).toBe('fail');
    const row = report.checks.find((c) => c.id === 'node-ids');
    expect(row?.detail).toContain('math.test.unknown.node');
  });
  it('fails on the domain kind and names it', () => {
    const pkg = clonePackage();
    ((stepsOf(pkg)[0]['objectives'] as Array<string>)[0]) = 'math.test';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'node-ids')).toBe('fail');
    const row = report.checks.find((c) => c.id === 'node-ids');
    expect(row?.detail).toContain('math.test');
  });
});

describe('MC5 meta agreement and release pin', () => {
  it('fails meta-agree when the indicators differ', () => {
    const pkg = clonePackage();
    (pkg['meta'] as Record<string, unknown>)['indicator'] = MATH_PROCESS;
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'meta-agree')).toBe('fail');
  });
  it('fails indicator-tagged when no step tags the indicator', () => {
    const pkg = clonePackage();
    for (const s of stepsOf(pkg)) {
      s['objectives'] = [MATH_PROCESS];
    }
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'indicator-tagged')).toBe('fail');
  });
  it('fails release-pin on a changed sha', () => {
    const pkg = clonePackage();
    (pkg['release'] as Record<string, unknown>)['knowledge_space_sha256'] = '0'.repeat(64);
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'release-pin')).toBe('fail');
  });
});

describe('MC6 English text and Thai slots', () => {
  it('fails en-text on a Thai character and counts zero in a clean package', () => {
    const snapshot = snapshotOf();
    const clean = checkMathPackage(buildMathPackage(), { snapshot: snapshot as never }) as unknown as Report;
    expect(clean.counts.thai_chars).toBe(0);
    expect(clean.counts.steps).toBe(12);
    expect(clean.counts.unknown_ids).toBe(0);
    expect(clean.counts.slots).toBeGreaterThan(10);
    const pkg = clonePackage();
    const lesson = pkg['lesson'] as Record<string, unknown>;
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) {
        for (const e of value) walk(e);
        return;
      }
      if (value !== null && typeof value === 'object') {
        const record = value as Record<string, unknown>;
        if (typeof record['en'] === 'string' && typeof record['th'] === 'string' && Object.keys(record).length === 2) {
          record['en'] = `hello ${thaiText(0x0e01)}`;
          return;
        }
        for (const k of Object.keys(record)) walk(record[k]);
      }
    };
    walk(lesson);
    const report = checkMathPackage(pkg, { snapshot: snapshot as never }) as unknown as Report;
    expect(statusOf(report, 'en-text')).toBe('fail');
  });
  it('fails th-slots on a plain English th', () => {
    const pkg = clonePackage();
    const lesson = pkg['lesson'] as Record<string, unknown>;
    const walk = (value: unknown): boolean => {
      if (Array.isArray(value)) {
        for (const e of value) if (walk(e)) return true;
        return false;
      }
      if (value !== null && typeof value === 'object') {
        const record = value as Record<string, unknown>;
        if (typeof record['en'] === 'string' && typeof record['th'] === 'string' && Object.keys(record).length === 2) {
          record['th'] = 'plain english';
          return true;
        }
        for (const k of Object.keys(record)) if (walk(record[k])) return true;
      }
      return false;
    };
    expect(walk(lesson)).toBe(true);
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'th-slots')).toBe('fail');
  });
  it('counts thai-chars above zero when Thai is present', () => {
    const pkg = clonePackage();
    ((pkg['lesson'] as Record<string, unknown>)['lesson_title'] as Record<string, string>)['th'] = thaiText(0x0e01);
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'thai-chars')).toBe('fail');
    expect(report.counts.thai_chars).toBeGreaterThan(0);
  });
});

describe('MC7 pictures, raw keys, answers, style', () => {
  it('fails pictures when forge_brief is missing', () => {
    const pkg = clonePackage();
    const pictures = (pkg['lesson'] as Record<string, unknown>)['pictures'] as Array<Record<string, unknown>>;
    delete pictures[0]['forge_brief'];
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'pictures')).toBe('fail');
  });
  it('fails pictures when a file key is present', () => {
    const pkg = clonePackage();
    const pictures = (pkg['lesson'] as Record<string, unknown>)['pictures'] as Array<Record<string, unknown>>;
    pictures[0]['file'] = 'pic.png';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'pictures')).toBe('fail');
  });
  it('fails raw-keys on an audio key', () => {
    const pkg = clonePackage();
    (pkg as Record<string, unknown>)['audio_track'] = 'x.mp3';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'raw-keys')).toBe('fail');
  });
  it('fails answer-refs on a missing practice answer', () => {
    const pkg = clonePackage();
    const items = (stepsOf(pkg)[4]['items'] as Array<Record<string, unknown>>);
    delete items[0]['answer'];
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'answer-refs')).toBe('fail');
  });
  it('fails answer-refs on a dangling option id', () => {
    const pkg = clonePackage();
    const items = (stepsOf(pkg)[7]['items'] as Array<Record<string, unknown>>);
    items[0]['answer_option_id'] = 'zzz';
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    expect(statusOf(report, 'answer-refs')).toBe('fail');
  });
  it('never fails a style row', () => {
    const pkg = clonePackage();
    stepsOf(pkg)[1]['words'] = [];
    const report = checkMathPackage(pkg, { snapshot: snapshotOf() as never }) as unknown as Report;
    for (const id of ['style-words', 'style-paragraphs', 'style-mcq', 'style-match', 'style-fill', 'style-language', 'style-reflection', 'style-pictures', 'style-order', 'style-numbering']) {
      expect(statusOf(report, id)).not.toBe('fail');
    }
  });
  it('lists slots with one line per bilingual field', () => {
    const slots = listSlots(buildMathPackage());
    expect(slots.length).toBeGreaterThan(10);
    for (const s of slots) {
      expect(s.path.length).toBeGreaterThan(0);
      expect(s.en.length).toBeGreaterThan(0);
    }
  });
  it('reads ids only from the raw JSON snapshot', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-raw-'));
    try {
      const made = makeSyntheticRelease(dir);
      expect(made.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(made.label.length).toBeGreaterThan(0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
