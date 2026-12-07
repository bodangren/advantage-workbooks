import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Print rules for the partial files (test-strategy 6.10, groups PR1 to PR3). The existing scans of
 * `print-transparency.test.ts` read the primary template only, so the partials need their own scan.
 * PDF/X-1a has no transparency: no rgba, opacity, shadow, filter, gradient, or dashed rounded box with a background.
 */

const PARTIALS = path.join(process.cwd(), 'templates', 'partials');

/** Every file under the partials folder, as a path relative to it. */
function listPartials(): string[] {
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [path.relative(PARTIALS, full)];
    });
  return walk(PARTIALS).sort();
}

const read = (relative: string): string => fs.readFileSync(path.join(PARTIALS, relative), 'utf8');

/** CSS without the @media screen blocks (screen preview only), as `print-transparency.test.ts` does. */
function printCss(css: string): string {
  let out = css;
  for (;;) {
    const at = out.search(/@media\s+screen\s*\{/);
    if (at < 0) return out;
    let depth = 0;
    let i = out.indexOf('{', at);
    for (; i < out.length; i++) {
      if (out[i] === '{') depth++;
      else if (out[i] === '}' && --depth === 0) break;
    }
    out = out.slice(0, at) + out.slice(i + 1);
  }
}

/** The rule violations of one file, as short labels. */
function violations(text: string): string[] {
  const css = printCss(text);
  const found: string[] = [];
  for (const hit of css.match(/rgba\([^)]*\)/g) ?? []) found.push(`rgba ${hit}`);
  for (const hit of css.match(/opacity:(?!\s*1\s*;)[^;]+;/g) ?? []) found.push(`opacity ${hit}`);
  for (const hit of css.match(/(box|text)-shadow:(?!\s*none)[^;]+;/g) ?? []) found.push(`shadow ${hit}`);
  for (const hit of css.match(/(^|[\s;{])filter:\s*[^;]+;/g) ?? []) found.push(`filter ${hit.trim()}`);
  for (const hit of text.match(/(linear|radial|conic)-gradient\([^;]*/g) ?? []) found.push(`gradient ${hit}`);
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const body = m[2];
    if (!/border[a-z-]*:[^;]*(dashed|dotted)/.test(body) || !/border-radius:\s*(?!0[;\s])/.test(body)) continue;
    const bg = body.match(/background(-color)?:\s*([^;]+)/)?.[2].trim();
    if (bg && !/^(none|transparent)$/.test(bg)) found.push(`dashed rounded box ${m[1].trim().split('\n').pop()}`);
  }
  return found;
}

describe('partial print rules', () => {
  it('PR1 finds the partials folder with its 28 files', () => {
    expect(fs.existsSync(PARTIALS), 'templates/partials exists').toBe(true);
    // This pin counts the Primary groups only. PR2 and PR3 still scan the science and math groups.
    const files = listPartials().filter(
      (file) => !file.startsWith(`science${path.sep}`) && !file.startsWith(`math${path.sep}`),
    );
    expect(files.length, 'file count').toBe(28);
    expect(files.filter((file) => file.startsWith(`primary${path.sep}`)).length, 'primary files').toBe(13);
    expect(files.filter((file) => file.startsWith(`secondary${path.sep}`)).length, 'secondary files').toBe(13);
    expect(files.filter((file) => file.startsWith(`shared${path.sep}`)).length, 'shared files').toBe(2);
  });

  it('PR2 keeps every partial free of transparency, shadow, filter, gradient, and dashed rounded boxes', () => {
    expect(fs.existsSync(PARTIALS), 'templates/partials exists').toBe(true);
    const files = listPartials();
    expect(files.length > 0, 'files found').toBe(true);
    for (const file of files) {
      expect(violations(read(file)), file).toEqual([]);
    }
  });

  it('PR2 control: the scan flags a violation', () => {
    expect(violations('<style>.a { box-shadow: 0 0 2px #000; }</style>').length).toBe(1);
    expect(violations('<style>.a { background: rgba(0,0,0,0.5); }</style>').length).toBe(1);
    expect(violations('<style>.a { color: #000; }</style>')).toEqual([]);
  });

  it('PR3 keeps the two shared partials ASCII only, with no triple-stash and no script', () => {
    expect(fs.existsSync(PARTIALS), 'templates/partials exists').toBe(true);
    const shared = listPartials().filter((file) => file.startsWith(`shared${path.sep}`));
    expect(shared.length, 'shared files').toBe(2);
    for (const file of shared) {
      const text = read(file);
      expect(/[^\x00-\x7F]/.test(text), `${file} is ASCII only`).toBe(false);
      expect(text.includes('{{{'), `${file} holds no triple-stash`).toBe(false);
      expect(/<script/i.test(text), `${file} holds no script`).toBe(false);
    }
  });
});
