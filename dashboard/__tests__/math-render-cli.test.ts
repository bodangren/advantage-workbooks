// @vitest-environment node
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { thaiText } from './fixtures/math-fixtures';
import { buildRenderPackage } from './fixtures/math-render-fixtures';

const dashboardRoot = path.resolve(__dirname, '..');
const SCRIPT = path.join(dashboardRoot, 'scripts', 'print', 'make-math-lesson-pdf.ts');

type RunResult = { exit: number; out: string; err: string };
type CaseDirs = { dir: string; repo: string; pkg: string; out: string };

function runCli(args: string[], workbooksRoot?: string): RunResult {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (workbooksRoot === undefined) {
    delete env['WORKBOOKS_ROOT'];
  } else {
    env['WORKBOOKS_ROOT'] = workbooksRoot;
  }
  const result = spawnSync(process.execPath, ['--import', 'tsx', SCRIPT, ...args], {
    cwd: dashboardRoot,
    env,
    encoding: 'utf8',
    timeout: 60000,
  });
  return { exit: result.status ?? 99, out: String(result.stdout ?? ''), err: String(result.stderr ?? '') };
}

function makeCase(): CaseDirs {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-render-cli-'));
  const repo = path.join(dir, 'fake-repo');
  fs.mkdirSync(repo, { recursive: true });
  const pkg = path.join(dir, 'pkg.json');
  fs.writeFileSync(pkg, JSON.stringify(buildRenderPackage()));
  return { dir, repo, pkg, out: path.join(dir, 'out.pdf') };
}

function isAscii(text: string): boolean {
  return !/[^\x00-\x7F]/.test(text);
}

function shaOf(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function stepsOf(pkg: Record<string, unknown>): Array<Record<string, unknown>> {
  return (pkg['lesson'] as Record<string, unknown>)['steps'] as Array<Record<string, unknown>>;
}

describe('MX1 help', () => {
  it('--help exits 0 with usage naming the script, flags and exit codes', () => {
    const { dir, repo } = makeCase();
    try {
      const run = runCli(['--help'], repo);
      expect(run.exit).toBe(0);
      expect(run.out).toContain('make-math-lesson-pdf');
      expect(run.out).toContain('--out');
      expect(run.out).toContain('--dry-run');
      expect(run.out).toContain('0');
      expect(run.out).toContain('1');
      expect(run.out).toContain('2');
      expect(isAscii(run.out)).toBe(true);
      expect(isAscii(run.err)).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('MX2 usage errors', () => {
  it.each([
    'no-arg',
    'unknown-flag',
    'missing-package',
    'directory',
    'invalid-json',
    'schema-fail',
    'missing-out',
  ])('%s exits 2 with empty stdout and nothing written', (kind) => {
    const { dir, repo, pkg, out } = makeCase();
    try {
      let args: string[] = [];
      if (kind === 'no-arg') {
        args = [];
      } else if (kind === 'unknown-flag') {
        args = [pkg, '--out', out, '--nope'];
      } else if (kind === 'missing-package') {
        args = [path.join(dir, 'absent.json'), '--out', out];
      } else if (kind === 'directory') {
        args = [dir, '--out', out];
      } else if (kind === 'invalid-json') {
        const bad = path.join(dir, 'bad.json');
        fs.writeFileSync(bad, '{oops');
        args = [bad, '--out', out];
      } else if (kind === 'schema-fail') {
        const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
        const steps = stepsOf(value);
        (steps[7] as Record<string, unknown> & { items: Array<Record<string, unknown>> }).items[0][
          'answer_option_id'
        ] = 'zz';
        fs.writeFileSync(pkg, JSON.stringify(value));
        args = [pkg, '--out', out];
      } else {
        args = [pkg];
      }
      const before = fs.readdirSync(dir).sort();
      const run = runCli(args, repo);
      expect(run.exit).toBe(2);
      expect(run.out).toBe('');
      expect(fs.existsSync(out)).toBe(false);
      expect(fs.readdirSync(dir).sort()).toEqual(before);
      if (kind === 'schema-fail') {
        expect(run.err).toMatch(/[\w.[\]]+:\s*\w+/);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('MX3 dry run', () => {
  it('prints package ok, out ok and dry-run with no file written', () => {
    const { dir, repo, pkg, out } = makeCase();
    try {
      const beforePkg = shaOf(pkg);
      const beforeDir = fs.readdirSync(dir).sort();
      const beforeRepo = fs.readdirSync(repo).sort();
      const run = runCli([pkg, '--out', out, '--dry-run'], repo);
      expect(run.exit).toBe(0);
      expect(run.out).toMatch(/^package: ok$/m);
      expect(run.out).toMatch(/^out: ok$/m);
      expect(run.out).toMatch(/^result: dry-run$/m);
      expect(fs.existsSync(out)).toBe(false);
      expect(shaOf(pkg)).toBe(beforePkg);
      expect(fs.readdirSync(dir).sort()).toEqual(beforeDir);
      expect(fs.readdirSync(repo).sort()).toEqual(beforeRepo);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('MX4 output path', () => {
  it.each(['inside', 'nested', 'dotdot', 'symlink'])(
    '%s refuses with exit 2 and writes nothing',
    (kind) => {
      const { dir, repo, pkg } = makeCase();
      try {
        let target = '';
        if (kind === 'inside') {
          target = path.join(repo, 'inside.pdf');
        } else if (kind === 'nested') {
          target = path.join(repo, 'a', 'b', 'c.pdf');
        } else if (kind === 'dotdot') {
          target = `${repo}/sub/../inside.pdf`;
        } else {
          try {
            fs.symlinkSync(repo, path.join(dir, 'link-repo'));
          } catch {
            fs.writeFileSync(path.join(dir, 'link-repo'), 'x');
          }
          target = path.join(dir, 'link-repo', 'inside.pdf');
        }
        const before = fs.readdirSync(dir).sort();
        const beforeRepo = fs.readdirSync(repo).sort();
        const run = runCli([pkg, '--out', target, '--dry-run'], repo);
        expect(run.exit).toBe(2);
        expect(run.out).toBe('');
        expect(fs.readdirSync(dir).sort()).toEqual(before);
        expect(fs.readdirSync(repo).sort()).toEqual(beforeRepo);
        expect(fs.existsSync(target)).toBe(false);
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    },
  );
  it('sibling prefix passes the dry run', () => {
    const { dir, repo, pkg } = makeCase();
    try {
      const target = path.join(`${repo}-sibling`, 'out.pdf');
      const run = runCli([pkg, '--out', target, '--dry-run'], repo);
      expect(run.exit).toBe(0);
      expect(fs.existsSync(target)).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
  it('default root refuses a path inside the real repository', () => {
    const { dir, pkg } = makeCase();
    const target = path.join(dashboardRoot, '__tests__', '__never-written-math.pdf');
    try {
      const run = runCli([pkg, '--out', target, '--dry-run']);
      expect(run.exit).toBe(2);
      expect(fs.existsSync(target)).toBe(false);
    } finally {
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('MX5 ascii hygiene', () => {
  it('every run output stays ASCII with no lesson text and no node id', () => {
    const marker = 'qxqzxmarkerqxqzx';
    const { dir, repo, pkg, out } = makeCase();
    try {
      const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
      ((stepsOf(value)[0] as Record<string, unknown>)['prompt'] as Record<string, unknown>)['en'] =
        `Line with ${marker} here.`;
      fs.writeFileSync(pkg, JSON.stringify(value));
      const runs = [
        runCli([pkg, '--out', out, '--dry-run'], repo),
        runCli([pkg, '--out', path.join(repo, 'blocked.pdf'), '--dry-run'], repo),
        runCli(['--help'], repo),
      ];
      expect(runs[0].exit).toBe(0);
      expect(runs[1].exit).toBe(2);
      expect(runs[2].exit).toBe(0);
      for (const run of runs) {
        expect(isAscii(run.out)).toBe(true);
        expect(isAscii(run.err)).toBe(true);
        expect(run.out).not.toContain(marker);
        expect(run.err).not.toContain(marker);
        expect(run.out).not.toContain('math.test.');
        expect(run.err).not.toContain('math.test.');
        expect(run.out).not.toContain('math-test-20990101-r01');
        expect(run.err).not.toContain('math-test-20990101-r01');
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
  it('thai in the package keeps every output ASCII', () => {
    const { dir, repo, pkg, out } = makeCase();
    try {
      const value = JSON.parse(fs.readFileSync(pkg, 'utf8')) as Record<string, unknown>;
      ((stepsOf(value)[0] as Record<string, unknown>)['prompt'] as Record<string, unknown>)['en'] =
        `Line ${thaiText(0x0e01)} here.`;
      fs.writeFileSync(pkg, JSON.stringify(value));
      const run = runCli([pkg, '--out', out, '--dry-run'], repo);
      expect(run.exit).toBe(2);
      expect(isAscii(run.out)).toBe(true);
      expect(isAscii(run.err)).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
