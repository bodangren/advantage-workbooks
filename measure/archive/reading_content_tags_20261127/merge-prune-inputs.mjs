// One-off merge for the prune proposal. Usage: node merge-prune-inputs.mjs <outdir>
// Reads the two legacy inventory files and the two group files. Writes merged-export.json and merged-groups.json.
import fs from 'node:fs';
import path from 'node:path';

const repo = path.resolve(new URL('../../..', import.meta.url).pathname);
const data = path.join(repo, 'docs/content-plans/data');
const outDir = path.resolve(process.argv[2] ?? '.');
fs.mkdirSync(outDir, { recursive: true });

const read = (name) => JSON.parse(fs.readFileSync(path.join(data, name), 'utf8'));
const inventoryNames = ['legacy-levels-1-4-2026-10-02.json', 'legacy-levels-5-9-2026-10-08.json'];
const groupNames = ['duplicates-levels-1-4.json', 'duplicates-levels-5-9.json'];

const articles = inventoryNames.flatMap((name) => read(name).articles);
const ids = new Set(articles.map((article) => article.id));
if (ids.size !== articles.length) throw new Error('article ids are not unique');

const merged = {
  source: `Merge of docs/content-plans/data/${inventoryNames[0]} and docs/content-plans/data/${inventoryNames[1]}. Article metadata and use counts only; no passages, no student data.`,
  articles,
};
const groups = {
  source: `Merge of docs/content-plans/data/${groupNames[0]} and docs/content-plans/data/${groupNames[1]}.`,
  groups: groupNames.flatMap((name) => read(name).groups),
};

fs.writeFileSync(path.join(outDir, 'merged-export.json'), `${JSON.stringify(merged, null, 2)}\n`);
fs.writeFileSync(path.join(outDir, 'merged-groups.json'), `${JSON.stringify(groups, null, 2)}\n`);
