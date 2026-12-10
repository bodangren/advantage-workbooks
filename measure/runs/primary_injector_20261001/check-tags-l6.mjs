// Read-only check of the level 6 tags.json export (track primary_injector_20261001).
// Prints counts and keys only: no lesson text, no titles, no Thai.
import fs from 'node:fs';

const PRE = '/tmp/opencode/tags-pre-l6.json';
const POST = new URL('../../../content/primary/tags.json', import.meta.url).pathname;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const pre = JSON.parse(fs.readFileSync(PRE, 'utf8'));
const post = JSON.parse(fs.readFileSync(POST, 'utf8'));
const fail = [];
const ok = (cond, name) => { if (!cond) fail.push(name); };

const prePkgs = pre.packages;
const postPkgs = post.packages;
console.log(`TAGS_FILE=content/primary/tags.json`);
console.log(`TAGS_PACKAGES=${postPkgs.length}`);

ok(prePkgs.length === 800, 'pre_count');
ok(postPkgs.length === 800, 'post_count');

const preKeys = prePkgs.map((p) => p.key);
const postKeys = postPkgs.map((p) => p.key);
const orderSame = JSON.stringify(preKeys) === JSON.stringify(postKeys);
ok(orderSame, 'order');
console.log(`ORDER_SAME=${orderSame} PRE_KEYS=${preKeys.length} POST_KEYS=${postKeys.length}`);

// Header compare.
const graphFields = ['file', 'commit', 'commitDate', 'sha256', 'schemaVersion'];
console.log(`HEADER version a=${pre.version} b=${post.version}`);
console.log(`HEADER_FIELD version changed=${pre.version !== post.version}`);
console.log(`HEADER_FIELD generatedAt changed=${pre.generatedAt !== post.generatedAt}`);
console.log(`HEADER_FIELD source changed=${pre.source !== post.source}`);
const graphNames = ['gse', 'vocabulary'];
let graphsChanged = false;
for (const name of graphNames) {
    const a = pre.graphs?.[name] ?? {};
    const b = post.graphs?.[name] ?? {};
    const fields = graphFields.filter((f) => String(a[f]) !== String(b[f]));
    if (fields.length) graphsChanged = true;
    console.log(`GRAPH ${name} fields_changed=${fields.join(',') || 'none'}`);
    for (const f of fields) console.log(`GRAPH ${name} ${f} a=${a[f]} b=${b[f]}`);
}
console.log(`HEADER_FIELD graphs changed=${graphsChanged}`);
const keyEqual = JSON.stringify(pre.objectiveKey) === JSON.stringify(post.objectiveKey);
ok(keyEqual, 'objective_key');
console.log(`OBJECTIVE_KEY equal=${keyEqual}`);

const idx = new Map(postPkgs.map((p) => [p.key, p]));
const l5 = postPkgs.filter((p) => p.level === 5);
const l6 = postPkgs.filter((p) => p.level === 6);
const other = postPkgs.filter((p) => p.level !== 5 && p.level !== 6);
console.log(`LEVEL5_ENTRIES=${l5.length} LEVEL6_ENTRIES=${l6.length} OTHER_ENTRIES=${other.length}`);
ok(l5.length === 50, 'l5_count');
ok(l6.length === 100, 'l6_count');
ok(other.length === 650, 'other_count');

// L5: byte-equal to the file before the export, and every one holds a new block.
let l5Equal = 0, l5WithNew = 0;
for (const p of prePkgs.filter((x) => x.level === 5)) {
    const q = idx.get(p.key);
    if (!q) { fail.push('l5_missing'); continue; }
    if (JSON.stringify(q) === JSON.stringify(p)) l5Equal += 1;
    if (q.new) l5WithNew += 1;
}
ok(l5Equal === 50, 'l5_equal');
ok(l5WithNew === 50, 'l5_new');
console.log(`LEVEL5_ENTRIES_EQUAL=${l5Equal} LEVEL5_WITH_NEW=${l5WithNew}`);

// Other 650: byte-equal and no new block.
let oEqual = 0, oWithNew = 0, oDiff = 0;
for (const p of prePkgs.filter((x) => x.level !== 5 && x.level !== 6)) {
    const q = idx.get(p.key);
    if (!q) { fail.push('other_missing'); continue; }
    if (JSON.stringify(q) === JSON.stringify(p)) oEqual += 1; else oDiff += 1;
    if (q.new) oWithNew += 1;
}
ok(oEqual === 650, 'other_equal');
ok(oWithNew === 0, 'other_new');
console.log(`OTHER_ENTRIES_EQUAL=${oEqual} OTHER_ENTRIES_DIFFER=${oDiff} OTHER_LEVELS_WITH_NEW=${oWithNew}`);

// L6: valid UUID articleId, non-empty maps, valid keys and values, totals.
let badArticle = 0, emptyMap = 0, badValue = 0, badKey = 0, missingNew = 0;
const totals = { mcq: 0, saq: 0, laq: 0 };
const books = {};
for (const p of l6) {
    books[p.book] = (books[p.book] ?? 0) + 1;
    const n = p.new;
    if (!n) { missingNew += 1; continue; }
    if (!UUID.test(String(n.articleId ?? ''))) badArticle += 1;
    for (const cls of ['mcq', 'saq', 'laq']) {
        const m = n[cls] ?? {};
        const keys = Object.keys(m);
        if (keys.length === 0) emptyMap += 1;
        totals[cls] += keys.length;
        for (const k of keys) {
            if (!/^[A-Za-z0-9_.:-]+$/.test(k)) badKey += 1;
            if (!UUID.test(String(m[k] ?? ''))) badValue += 1;
        }
    }
}
ok(missingNew === 0, 'l6_missing_new');
ok(badArticle === 0, 'l6_article_uuid');
ok(emptyMap === 0, 'l6_empty_map');
ok(badValue === 0, 'l6_bad_value');
ok(badKey === 0, 'l6_bad_key');
ok(totals.mcq === 1000 && totals.saq === 500 && totals.laq === 500, 'l6_totals');
console.log(`LEVEL6_WITH_NEW=${l6.length - missingNew} LEVEL6_WITHOUT_NEW=${missingNew}`);
console.log(`LEVEL6_BAD_ARTICLE_UUID=${badArticle} LEVEL6_EMPTY_MAP=${emptyMap} LEVEL6_BAD_VALUE_UUID=${badValue} LEVEL6_BAD_KEY=${badKey}`);
console.log(`LEVEL6_MAP_MCQ=${totals.mcq} LEVEL6_MAP_SAQ=${totals.saq} LEVEL6_MAP_LAQ=${totals.laq}`);
console.log(`LEVEL6_BOOKS=${Object.entries(books).map(([b, c]) => `${b}:${c}`).join(' ')}`);

// L6: the only change against the file before the export is the new block.
let l6BaseSame = 0;
for (const p of l6) {
    const old = prePkgs.find((x) => x.key === p.key);
    if (!old) { fail.push('l6_missing'); continue; }
    const { new: _drop, ...rest } = p;
    if (JSON.stringify(rest) === JSON.stringify(old)) l6BaseSame += 1;
}
ok(l6BaseSame === 100, 'l6_base_same');
console.log(`LEVEL6_ENTRIES_EQUAL_WITHOUT_NEW=${l6BaseSame}`);
const sample = l6.slice(0, 6).map((p) => p.key).join(' ');
console.log(`LEVEL6_KEY_SAMPLE=${sample}`);

// new blocks: pre 50, post 150; post-only 100 all level 6.
const preNew = prePkgs.filter((p) => p.new).length;
const postNew = postPkgs.filter((p) => p.new).length;
const addedNew = [];
for (const p of postPkgs) {
    const old = prePkgs.find((x) => x.key === p.key);
    if (p.new && !old?.new) addedNew.push(p.key);
}
ok(preNew === 50 && postNew === 150 && addedNew.length === 100, 'new_counts');
console.log(`ENTRIES_WITH_NEW a=${preNew} b=${postNew}`);
console.log(`ADDED_NEW_COUNT=${addedNew.length} ADDED_NEW_ALL_LEVEL6=${addedNew.every((k) => idx.get(k).level === 6)}`);

console.log(fail.length === 0 ? 'TAGS_CHECK=PASS' : `TAGS_CHECK=FAIL ${fail.join(',')}`);
process.exit(fail.length === 0 ? 0 : 1);
