// Read-only extractor of the legacy article ids that committed lesson packages refer to.
// Usage: node extract-package-article-ids.mjs <out.json>
// Reads every JSON file under content/primary. Collects only these string fields:
//   meta.replaces, meta.printed.articleId, db.legacy.articleId, locales.articleId.
// Writes a sorted JSON array of unique ids to <out.json>. Prints only counts, never package text.
import fs from 'node:fs';
import path from 'node:path';

const repo = path.resolve(new URL('../../..', import.meta.url).pathname);
const root = path.join(repo, 'content/primary');
const outPath = path.resolve(process.argv[2] ?? 'package-article-ids.json');

const FIELD_PATHS = [
  ['meta', 'replaces'],
  ['meta', 'printed', 'articleId'],
  ['db', 'legacy', 'articleId'],
  ['locales', 'articleId'],
];

function listJson(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listJson(full));
    else if (entry.isFile() && entry.name.endsWith('.json')) files.push(full);
  }
  return files.sort();
}

function pick(value, fieldPath) {
  let node = value;
  for (const key of fieldPath) {
    if (node === null || typeof node !== 'object') return undefined;
    node = node[key];
  }
  return typeof node === 'string' && node.length > 0 ? node : undefined;
}

const ids = new Set();
let filesRead = 0;
let packageFiles = 0;
let unreadable = 0;
for (const file of listJson(root)) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    unreadable++;
    continue;
  }
  filesRead++;
  if (data && typeof data === 'object' && data.meta && typeof data.meta === 'object') packageFiles++;
  for (const fieldPath of FIELD_PATHS) {
    const id = pick(data, fieldPath);
    if (id !== undefined) ids.add(id);
  }
}

const sorted = [...ids].sort();
fs.writeFileSync(outPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`json files read: ${filesRead}`);
console.log(`package files (with meta): ${packageFiles}`);
console.log(`unreadable files: ${unreadable}`);
console.log(`unique article ids: ${sorted.length}`);
