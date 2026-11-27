// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';

/**
 * Red tests for `dashboard/scripts/propose-library-prune.ts` (Phase 4, Task 4.2).
 *
 * The script does not exist yet, so every test below fails at HEAD with the
 * same root reason: the module `../scripts/propose-library-prune` cannot be
 * found (and its source file cannot be read). Green implements the exact
 * contract pinned here:
 *
 *   export interface PruneArticleUse { progress: number; assignments: number; activityLogs: number }
 *   export interface PruneArticle {
 *     id: string; raLevel: number; cefrLevel: string; title: string;
 *     type: string; genre: string; subGenre?: string;
 *     published?: boolean; approved?: boolean; draft?: boolean;
 *     createdAt?: string; updatedAt?: string; words?: number; printed?: boolean;
 *     use?: PruneArticleUse;
 *   }
 *   export interface PruneInput { source: string; articles: PruneArticle[] }
 *   export interface ProposePruneOptions {
 *     generatedFrom: string[];
 *     groups: { keep: string; articles: { id: string; [key: string]: unknown }[] }[];
 *     packageIds: string[];
 *   }
 *   export interface PruneItem { id: string; raLevel: number; title: string; reason: string }
 *   export interface PruneProposal {
 *     source: string; generatedFrom: string[];
 *     levelsSeen: number[]; levelsNotSeen: number[];
 *     keep: PruneItem[]; hide: PruneItem[];
 *     counts: { keep: number; hide: number; total: number }; rule: string;
 *   }
 *   export function proposePrune(input: PruneInput, options: ProposePruneOptions): PruneProposal;
 *   export function main(argv: string[]): number;
 *
 * CLI flags: `--input <path> --out <path> [--groups <path> ...] [--packages <path>]`.
 * The groups file holds `{ groups: [{ level, keep, articles: [{ id, ... }] }] }`.
 * The packages file holds a JSON array of article ids.
 *
 * Keep/discard precedence pinned here (first match wins):
 * 1. draft, or published === false -> keep 'already not shown' (never hidden)
 * 2. printed -> keep 'printed'
 * 3. any use count above 0 -> keep 'in use'
 * 4. id is a group keep -> keep 'group keep'
 * 5. id is in the packages list -> keep 'referred by package'
 * 6. use missing -> keep 'no use data: kept'
 * 7. id in no group, or its group keep is absent from the input -> keep 'no group: kept'
 * 8. otherwise -> hide 'similar to <keep id>'
 *
 * All fixtures are synthetic English text invented in this file. No real
 * article, passage, or student datum appears here.
 */

interface PruneArticleUse {
  progress: number;
  assignments: number;
  activityLogs: number;
}

interface PruneArticle {
  id: string;
  raLevel: number;
  cefrLevel: string;
  title: string;
  type: string;
  genre: string;
  published?: boolean;
  draft?: boolean;
  words?: number;
  printed?: boolean;
  use?: PruneArticleUse;
}

interface PruneInput {
  source: string;
  articles: PruneArticle[];
}

interface ProposePruneOptions {
  generatedFrom: string[];
  groups: { keep: string; articles: { id: string; [key: string]: unknown }[] }[];
  packageIds: string[];
}

interface PruneItem {
  id: string;
  raLevel: number;
  title: string;
  reason: string;
}

interface PruneProposal {
  source: string;
  generatedFrom: string[];
  levelsSeen: number[];
  levelsNotSeen: number[];
  keep: PruneItem[];
  hide: PruneItem[];
  counts: { keep: number; hide: number; total: number };
  rule: string;
}

interface PruneModule {
  proposePrune: (input: PruneInput, options: ProposePruneOptions) => PruneProposal;
  main: (argv: string[]) => number;
}

const MODULE_SPECIFIER = '../scripts/propose-library-prune';
const SCRIPT_PATH = path.join(__dirname, '..', 'scripts', 'propose-library-prune.ts');

let mod: PruneModule | undefined;

function needMod(): PruneModule {
  if (!mod) throw new Error(`script module not loaded: ${MODULE_SPECIFIER} does not exist yet (Green Task 4.3)`);
  return mod;
}

const tmpDirs: string[] = [];

function makeTmp(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'propose-prune-red-'));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.restoreAllMocks();
});

/** One invented article. Published with zero use unless the overrides say otherwise. */
function article(id: string, raLevel: number, overrides: Partial<PruneArticle> = {}): PruneArticle {
  return {
    id,
    raLevel,
    cefrLevel: 'A0',
    title: `Invented tale ${id}`,
    type: 'fiction',
    genre: 'Animals',
    published: true,
    words: 40,
    printed: false,
    use: { progress: 0, assignments: 0, activityLogs: 0 },
    ...overrides,
  };
}

function optionsOf(
  groups: ProposePruneOptions['groups'] = [],
  packageIds: string[] = [],
  generatedFrom: string[] = ['input.json'],
): ProposePruneOptions {
  return { generatedFrom, groups, packageIds };
}

function groupOf(keep: string, ids: string[], withPassage = false): ProposePruneOptions['groups'][number] {
  return {
    keep,
    articles: ids.map((id) => (withPassage ? { id, passage: `The womble of ${id} hops twice.` } : { id })),
  };
}

function reasonOf(proposal: PruneProposal, id: string): string | undefined {
  const found = [...proposal.keep, ...proposal.hide].find((item) => item.id === id);
  return found?.reason;
}

function collectKeys(value: unknown, into: Set<string>): void {
  if (Array.isArray(value)) {
    for (const entry of value) collectKeys(entry, into);
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      into.add(key);
      collectKeys(entry, into);
    }
  }
}

describe('module contract', () => {
  it('the script module exists and exports proposePrune and main', async () => {
    const loaded = (await import(/* @vite-ignore */ MODULE_SPECIFIER)) as unknown as PruneModule;
    expect(typeof loaded.proposePrune).toBe('function');
    expect(typeof loaded.main).toBe('function');
    mod = loaded;
  });

  it('the script source exports proposePrune and main by name', () => {
    const source = fs.readFileSync(SCRIPT_PATH, 'utf8');
    expect(source).toContain('export function proposePrune');
    expect(source).toContain('export function main');
  });

  it('the script source imports no database client and reads no credential', () => {
    const source = fs.readFileSync(SCRIPT_PATH, 'utf8');
    expect(source).not.toMatch(/from\s+['"]pg['"]/);
    expect(source).not.toMatch(/require\(\s*['"]pg['"]/);
    expect(source).not.toMatch(/\bprisma\b/i);
    expect(source).not.toMatch(/DATABASE_URL/);
    expect(source).not.toMatch(/\bdrizzle\b/);
    expect(source).not.toMatch(/\bfetch\s*\(/);
  });
});

describe('keep rules', () => {
  it('keeps a printed article with reason printed', () => {
    const a = article('p1', 1, { printed: true });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a, article('p2', 1)] },
      optionsOf([groupOf('p2', ['p2', 'p1'])]),
    );
    expect(proposal.keep.map((item) => item.id)).toContain('p1');
    expect(reasonOf(proposal, 'p1')).toBe('printed');
  });

  it('keeps an article with progress use and reason in use', () => {
    const a = article('u1', 2, { use: { progress: 3, assignments: 0, activityLogs: 0 } });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a, article('u2', 2)] },
      optionsOf([groupOf('u2', ['u2', 'u1'])]),
    );
    expect(reasonOf(proposal, 'u1')).toBe('in use');
    expect(proposal.hide.map((item) => item.id)).not.toContain('u1');
  });

  it('keeps an article with assignment use and reason in use', () => {
    const a = article('u3', 2, { use: { progress: 0, assignments: 1, activityLogs: 0 } });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a] },
      optionsOf([groupOf('u3', ['u3'])]),
    );
    expect(reasonOf(proposal, 'u3')).toBe('in use');
  });

  it('keeps an article with activity-log use and reason in use', () => {
    const a = article('u4', 2, { use: { progress: 0, assignments: 0, activityLogs: 7 } });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a] },
      optionsOf([groupOf('u4', ['u4'])]),
    );
    expect(reasonOf(proposal, 'u4')).toBe('in use');
  });

  it('keeps a group keep with zero use and reason group keep', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('k1', 3), article('k2', 3)] },
      optionsOf([groupOf('k1', ['k1', 'k2'])]),
    );
    expect(reasonOf(proposal, 'k1')).toBe('group keep');
    expect(reasonOf(proposal, 'k2')).toBe('similar to k1');
    expect(proposal.hide.map((item) => item.id)).toEqual(['k2']);
  });

  it('keeps a package-referred similar article with reason referred by package', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('r1', 4), article('r2', 4)] },
      optionsOf([groupOf('r1', ['r1', 'r2'])], ['r2']),
    );
    expect(reasonOf(proposal, 'r2')).toBe('referred by package');
    expect(proposal.hide.map((item) => item.id)).not.toContain('r2');
  });

  it('keeps an article with no use data and reason no use data: kept', () => {
    const a = article('n1', 1);
    delete a.use;
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a] },
      optionsOf([groupOf('n1', ['n1'])]),
    );
    expect(reasonOf(proposal, 'n1')).toBe('no use data: kept');
    expect(proposal.hide).toHaveLength(0);
  });

  it('keeps an article in no group with reason no group: kept', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('g1', 5), article('g2', 5)] },
      optionsOf([groupOf('g1', ['g1'])]),
    );
    expect(reasonOf(proposal, 'g2')).toBe('no group: kept');
    expect(proposal.hide).toHaveLength(0);
  });

  it('never hides a draft article: reason already not shown', () => {
    const a = article('d1', 2, { draft: true });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a, article('d2', 2)] },
      optionsOf([groupOf('d2', ['d2', 'd1'])]),
    );
    expect(reasonOf(proposal, 'd1')).toBe('already not shown');
    expect(proposal.hide.map((item) => item.id)).not.toContain('d1');
  });

  it('never hides an unpublished article: reason already not shown', () => {
    const a = article('d3', 2, { published: false });
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [a, article('d4', 2)] },
      optionsOf([groupOf('d4', ['d4', 'd3'])]),
    );
    expect(reasonOf(proposal, 'd3')).toBe('already not shown');
    expect(proposal.hide.map((item) => item.id)).not.toContain('d3');
  });

  it('hides nothing without groups: no article is a hide candidate', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('w1', 6), article('w2', 6), article('w3', 6)] },
      optionsOf([]),
    );
    expect(proposal.hide).toHaveLength(0);
    expect(proposal.keep).toHaveLength(3);
  });

  it('never cuts a group below one kept article: a group of 2 unused keeps 1', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('t1', 3), article('t2', 3)] },
      optionsOf([groupOf('t1', ['t1', 't2'])]),
    );
    expect(proposal.keep.map((item) => item.id)).toEqual(['t1']);
    expect(proposal.hide.map((item) => item.id)).toEqual(['t2']);
  });

  it('keeps a printed group keep and hides the unused similar article', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('pk', 1, { printed: true }), article('ps', 1)] },
      optionsOf([groupOf('pk', ['pk', 'ps'])]),
    );
    expect(reasonOf(proposal, 'pk')).toBe('printed');
    expect(reasonOf(proposal, 'ps')).toBe('similar to pk');
  });

  it('keeps a similar article referred by a package above the group verdict', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('s1', 7), article('s2', 7)] },
      optionsOf([groupOf('s1', ['s1', 's2'])], ['s2']),
    );
    expect(proposal.keep.map((item) => item.id).sort()).toEqual(['s1', 's2']);
    expect(proposal.hide).toHaveLength(0);
  });

  it('keeps a similar article whose group keep is absent from the input', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('m1', 8)] },
      optionsOf([groupOf('ghost-keep', ['ghost-keep', 'm1'])]),
    );
    expect(proposal.hide).toHaveLength(0);
    expect(reasonOf(proposal, 'm1')).toBe('no group: kept');
  });
});

describe('output shape', () => {
  it('holds source, generatedFrom, levelsSeen, levelsNotSeen, keep, hide, counts, rule', () => {
    const proposal = needMod().proposePrune(
      { source: 'legacy-export', articles: [article('o1', 2), article('o2', 5)] },
      optionsOf([groupOf('o1', ['o1'])], [], ['legacy.json', 'groups.json']),
    );
    expect(proposal.source).toBe('legacy-export');
    expect(proposal.generatedFrom).toEqual(['legacy.json', 'groups.json']);
    expect(proposal.levelsSeen).toEqual([2, 5]);
    expect(proposal.levelsNotSeen).toEqual([1, 3, 4, 6, 7, 8, 9]);
    expect(proposal.counts).toEqual({ keep: 2, hide: 0, total: 2 });
    expect(typeof proposal.rule).toBe('string');
    expect(proposal.rule.length).toBeGreaterThan(0);
  });

  it('lists hide items with id, raLevel, title, and reason only', () => {
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('h1', 3), article('h2', 3)] },
      optionsOf([groupOf('h1', ['h1', 'h2'])]),
    );
    expect(proposal.hide).toHaveLength(1);
    expect(Object.keys(proposal.hide[0]).sort()).toEqual(['id', 'raLevel', 'reason', 'title']);
    expect(proposal.hide[0]).toEqual({ id: 'h2', raLevel: 3, title: 'Invented tale h2', reason: 'similar to h1' });
  });

  it('orders keep and hide by raLevel then id', () => {
    const proposal = needMod().proposePrune(
      {
        source: 'fixture',
        articles: [article('z9', 9), article('a1', 1), article('m5', 5), article('b1', 1)],
      },
      optionsOf([]),
    );
    expect(proposal.keep.map((item) => item.id)).toEqual(['a1', 'b1', 'm5', 'z9']);
  });

  it('states the keep rule in plain words', () => {
    const proposal = needMod().proposePrune({ source: 'fixture', articles: [article('q1', 1)] }, optionsOf([]));
    expect(proposal.rule).toContain('printed');
    expect(proposal.rule).toContain('similar to');
  });

  it('prints no passage text and no student datum in the output', () => {
    const witness = 'The womble of q2 hops twice.';
    const proposal = needMod().proposePrune(
      { source: 'fixture', articles: [article('q1', 4), article('q2', 4)] },
      optionsOf([groupOf('q1', ['q1', 'q2'], true)]),
    );
    const text = JSON.stringify(proposal);
    expect(text).not.toContain(witness);
    expect(text).not.toContain('passage');
    const keys = new Set<string>();
    collectKeys(proposal, keys);
    const allowed = new Set([
      'source',
      'generatedFrom',
      'levelsSeen',
      'levelsNotSeen',
      'keep',
      'hide',
      'counts',
      'rule',
      'id',
      'raLevel',
      'title',
      'reason',
      'total',
    ]);
    for (const key of keys) expect(allowed.has(key)).toBe(true);
  });

  it('holds no timestamp field that changes between runs', () => {
    const input: PruneInput = { source: 'fixture', articles: [article('e1', 2), article('e2', 2)] };
    const opts = optionsOf([groupOf('e1', ['e1', 'e2'])]);
    const first = JSON.stringify(needMod().proposePrune(input, opts));
    const second = JSON.stringify(needMod().proposePrune(input, opts));
    expect(first).toBe(second);
    expect(first).not.toContain('"generatedAt"');
    expect(first).not.toContain('"timestamp"');
  });

  it('passes a happy fixture with the exact keep and hide split', () => {
    const proposal = needMod().proposePrune(
      {
        source: 'happy',
        articles: [
          article('keep-printed', 1, { printed: true }),
          article('keep-used', 2, { use: { progress: 0, assignments: 2, activityLogs: 0 } }),
          article('keep-group', 3),
          article('hide-similar', 3),
          article('keep-package', 4),
          article('keep-unknown-use', 5, { use: undefined }),
        ],
      },
      optionsOf(
        [groupOf('keep-group', ['keep-group', 'hide-similar']), groupOf('keep-package', ['keep-package'])],
        ['keep-package'],
      ),
    );
    expect(proposal.keep.map((item) => item.id)).toEqual([
      'keep-printed',
      'keep-used',
      'keep-group',
      'keep-package',
      'keep-unknown-use',
    ]);
    expect(proposal.hide.map((item) => item.id)).toEqual(['hide-similar']);
    expect(proposal.counts).toEqual({ keep: 5, hide: 1, total: 6 });
  });
});

describe('mutants: one field flips the verdict', () => {
  function hideablePair(): { input: PruneInput; opts: ProposePruneOptions } {
    return {
      input: { source: 'mutant', articles: [article('mk', 3), article('ms', 3)] },
      opts: optionsOf([groupOf('mk', ['mk', 'ms'])]),
    };
  }

  it('M1: printed false to true flips hide to keep', () => {
    const { input, opts } = hideablePair();
    expect(needMod().proposePrune(input, opts).hide.map((item) => item.id)).toEqual(['ms']);
    const flipped: PruneInput = {
      source: 'mutant',
      articles: [input.articles[0], article('ms', 3, { printed: true })],
    };
    const after = needMod().proposePrune(flipped, opts);
    expect(after.hide).toHaveLength(0);
    expect(reasonOf(after, 'ms')).toBe('printed');
  });

  it('M2: use 0 to 1 flips hide to keep', () => {
    const { input, opts } = hideablePair();
    const flipped: PruneInput = {
      source: 'mutant',
      articles: [input.articles[0], article('ms', 3, { use: { progress: 0, assignments: 0, activityLogs: 1 } })],
    };
    const after = needMod().proposePrune(flipped, opts);
    expect(after.hide).toHaveLength(0);
    expect(reasonOf(after, 'ms')).toBe('in use');
  });

  it('M3: making the similar article the keep flips the verdict', () => {
    const { input } = hideablePair();
    const flippedOpts = optionsOf([groupOf('ms', ['mk', 'ms'])]);
    const after = needMod().proposePrune(input, flippedOpts);
    expect(reasonOf(after, 'ms')).toBe('group keep');
    expect(reasonOf(after, 'mk')).toBe('similar to ms');
  });

  it('M4: adding the similar id to packages flips hide to keep', () => {
    const { input, opts } = hideablePair();
    expect(reasonOf(needMod().proposePrune(input, opts), 'ms')).toBe('similar to mk');
    const after = needMod().proposePrune(input, optionsOf(opts.groups, ['ms'], opts.generatedFrom));
    expect(reasonOf(after, 'ms')).toBe('referred by package');
    expect(after.hide).toHaveLength(0);
  });

  it('M5: changing the keep id changes the similar-to target', () => {
    const input: PruneInput = { source: 'mutant', articles: [article('a', 6), article('b', 6), article('c', 6)] };
    const before = needMod().proposePrune(input, optionsOf([groupOf('a', ['a', 'b', 'c'])]));
    expect(before.hide.map((item) => item.id).sort()).toEqual(['b', 'c']);
    const after = needMod().proposePrune(input, optionsOf([groupOf('c', ['a', 'b', 'c'])]));
    expect(after.hide.map((item) => item.id).sort()).toEqual(['a', 'b']);
    expect(reasonOf(after, 'a')).toBe('similar to c');
  });

  it('M6: dropping the use object flips hide to kept without use data', () => {
    const { input, opts } = hideablePair();
    expect(reasonOf(needMod().proposePrune(input, opts), 'ms')).toBe('similar to mk');
    const dropped: PruneInput = {
      source: 'mutant',
      articles: [input.articles[0], { ...input.articles[1], use: undefined }],
    };
    const after = needMod().proposePrune(dropped, opts);
    expect(reasonOf(after, 'ms')).toBe('no use data: kept');
    expect(after.hide).toHaveLength(0);
  });
});

describe('CLI main', () => {
  function writeRunFiles(dir: string): { inputPath: string; groupsPath: string; packagesPath: string; outPath: string } {
    const inputPath = path.join(dir, 'legacy.json');
    const groupsPath = path.join(dir, 'groups.json');
    const packagesPath = path.join(dir, 'packages.json');
    const outPath = path.join(dir, 'prune-proposal.json');
    fs.writeFileSync(
      inputPath,
      JSON.stringify({
        source: 'legacy-export',
        articles: [
          article('c1', 1, { printed: true }),
          article('c2', 2),
          article('c3', 2),
          { ...article('c4', 2), use: undefined },
        ],
      }),
    );
    fs.writeFileSync(
      groupsPath,
      JSON.stringify({ groups: [{ level: 2, keep: 'c2', articles: [{ id: 'c2' }, { id: 'c3' }] }] }),
    );
    fs.writeFileSync(packagesPath, JSON.stringify(['c4']));
    return { inputPath, groupsPath, packagesPath, outPath };
  }

  function silence(): { log: ReturnType<typeof vi.spyOn>; err: ReturnType<typeof vi.spyOn> } {
    return {
      log: vi.spyOn(console, 'log').mockImplementation(() => {}),
      err: vi.spyOn(console, 'error').mockImplementation(() => {}),
    };
  }

  it('writes the proposal file and exits 0', () => {
    const dir = makeTmp();
    const { inputPath, groupsPath, packagesPath, outPath } = writeRunFiles(dir);
    const { log, err } = silence();
    let code = 2;
    try {
      code = needMod().main([
        '--input',
        inputPath,
        '--groups',
        groupsPath,
        '--packages',
        packagesPath,
        '--out',
        outPath,
      ]);
    } finally {
      log.mockRestore();
      err.mockRestore();
    }
    expect(code).toBe(0);
    const written = JSON.parse(fs.readFileSync(outPath, 'utf8')) as PruneProposal;
    expect(written.source).toBe('legacy-export');
    expect(written.keep.map((item) => item.id).sort()).toEqual(['c1', 'c2', 'c4']);
    expect(written.hide.map((item) => item.id)).toEqual(['c3']);
    expect(written.counts).toEqual({ keep: 3, hide: 1, total: 4 });
  });

  it('produces identical bytes on two runs', () => {
    const dir = makeTmp();
    const { inputPath, groupsPath, packagesPath, outPath } = writeRunFiles(dir);
    const argv = ['--input', inputPath, '--groups', groupsPath, '--packages', packagesPath, '--out', outPath];
    const { log, err } = silence();
    try {
      expect(needMod().main(argv)).toBe(0);
    } finally {
      log.mockRestore();
      err.mockRestore();
    }
    const first = fs.readFileSync(outPath, 'utf8');
    const { log: log2, err: err2 } = silence();
    try {
      expect(needMod().main(argv)).toBe(0);
    } finally {
      log2.mockRestore();
      err2.mockRestore();
    }
    expect(fs.readFileSync(outPath, 'utf8')).toBe(first);
  });

  it('writes only inside the output directory and changes no tracked file', () => {
    const dir = makeTmp();
    const { inputPath, groupsPath, packagesPath, outPath } = writeRunFiles(dir);
    const before = execSync('git status --porcelain', { encoding: 'utf8' });
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => {});
    const { log, err } = silence();
    let code = 2;
    try {
      code = needMod().main([
        '--input',
        inputPath,
        '--groups',
        groupsPath,
        '--packages',
        packagesPath,
        '--out',
        outPath,
      ]);
    } finally {
      log.mockRestore();
      err.mockRestore();
    }
    expect(code).toBe(0);
    expect(writeSpy).toHaveBeenCalledTimes(1);
    const writtenPath = String(writeSpy.mock.calls[0][0]);
    expect(writtenPath.startsWith(dir + path.sep)).toBe(true);
    expect(execSync('git status --porcelain', { encoding: 'utf8' })).toBe(before);
  });

  it('names a missing input file and exits 2', () => {
    const dir = makeTmp();
    const missing = path.join(dir, 'no-such-legacy.json');
    const outPath = path.join(dir, 'prune-proposal.json');
    const { log, err } = silence();
    let code = 0;
    let stderr = '';
    try {
      code = needMod().main(['--input', missing, '--out', outPath]);
    } finally {
      stderr = err.mock.calls.map((c: unknown[]) => c.map(String).join(' ')).join('\n');
      log.mockRestore();
      err.mockRestore();
    }
    expect(code).toBe(2);
    expect(stderr).toContain(missing);
    expect(fs.existsSync(outPath)).toBe(false);
  });

  it('prints usage and exits 2 when --input is missing', () => {
    const { log, err } = silence();
    let code = 0;
    let stderr = '';
    try {
      code = needMod().main(['--out', path.join(makeTmp(), 'prune-proposal.json')]);
    } finally {
      stderr = err.mock.calls.map((c: unknown[]) => c.map(String).join(' ')).join('\n');
      log.mockRestore();
      err.mockRestore();
    }
    expect(code).toBe(2);
    expect(stderr).toContain('Usage');
  });
});
