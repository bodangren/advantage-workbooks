// Read-only check of the level 9 tags.json export (track primary_injector_20261001).
// Prints counts and keys only: no lesson text, no titles, no Thai.
// It reads the `db.new.articleId` of each level 9 package file and prints counts only.
import fs from 'node:fs';
import path from 'node:path';

const PRE = '/tmp/opencode/tags-pre-l9.json';
const POST = new URL('../../../content/primary/tags.json', import.meta.url).pathname;
const CONTENT = new URL('../../../content/primary/', import.meta.url).pathname;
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
ok(pre.version === post.version, 'header_version');
ok(pre.source === post.source, 'header_source');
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
ok(!graphsChanged, 'header_graphs');
console.log(`HEADER_FIELD graphs changed=${graphsChanged}`);
const keyEqual = JSON.stringify(pre.objectiveKey) === JSON.stringify(post.objectiveKey);
ok(keyEqual, 'objective_key');
console.log(`OBJECTIVE_KEY equal=${keyEqual}`);

const idx = new Map(postPkgs.map((p) => [p.key, p]));
const preIdx = new Map(prePkgs.map((p) => [p.key, p]));
const byLevel = (n) => postPkgs.filter((p) => p.level === n);
const l5 = byLevel(5);
const l6 = byLevel(6);
const l7 = byLevel(7);
const l8 = byLevel(8);
const l9 = byLevel(9);
const other = postPkgs.filter((p) => ![5, 6, 7, 8, 9].includes(p.level));
console.log(`LEVEL5_ENTRIES=${l5.length} LEVEL6_ENTRIES=${l6.length} LEVEL7_ENTRIES=${l7.length} LEVEL8_ENTRIES=${l8.length} LEVEL9_ENTRIES=${l9.length} OTHER_ENTRIES=${other.length}`);
ok(l5.length === 50, 'l5_count');
ok(l6.length === 100, 'l6_count');
ok(l7.length === 100, 'l7_count');
ok(l8.length === 150, 'l8_count');
ok(l9.length === 150, 'l9_count');
ok(other.length === 250, 'other_count');

// L5, L6, L7 and L8: byte-equal to the file before the export, and every one holds its new block.
for (const [lvl, n] of [[5, 50], [6, 100], [7, 100], [8, 150]]) {
    let equal = 0, withNew = 0;
    for (const p of prePkgs.filter((x) => x.level === lvl)) {
        const q = idx.get(p.key);
        if (!q) { fail.push(`l${lvl}_missing`); continue; }
        if (JSON.stringify(q) === JSON.stringify(p)) equal += 1;
        if (q.new) withNew += 1;
    }
    ok(equal === n, `l${lvl}_equal`);
    ok(withNew === n, `l${lvl}_new`);
    console.log(`LEVEL${lvl}_ENTRIES_EQUAL=${equal} LEVEL${lvl}_WITH_NEW=${withNew}`);
}

// Other 250: byte-equal and no new block.
let oEqual = 0, oWithNew = 0, oDiff = 0;
for (const p of prePkgs.filter((x) => ![5, 6, 7, 8, 9].includes(x.level))) {
    const q = idx.get(p.key);
    if (!q) { fail.push('other_missing'); continue; }
    if (JSON.stringify(q) === JSON.stringify(p)) oEqual += 1; else oDiff += 1;
    if (q.new) oWithNew += 1;
}
ok(oEqual === 250, 'other_equal');
ok(oWithNew === 0, 'other_new');
console.log(`OTHER_ENTRIES_EQUAL=${oEqual} OTHER_ENTRIES_DIFFER=${oDiff} OTHER_LEVELS_WITH_NEW=${oWithNew}`);

// L9: valid UUID articleId, non-empty maps, valid keys and values, totals.
let badArticle = 0, emptyMap = 0, badValue = 0, badKey = 0, missingNew = 0;
const totals = { mcq: 0, saq: 0, laq: 0 };
const books = {};
const articleIds = new Set();
for (const p of l9) {
    books[p.book] = (books[p.book] ?? 0) + 1;
    const n = p.new;
    if (!n) { missingNew += 1; continue; }
    if (!UUID.test(String(n.articleId ?? ''))) badArticle += 1;
    articleIds.add(n.articleId);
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
ok(missingNew === 0, 'l9_missing_new');
ok(badArticle === 0, 'l9_article_uuid');
ok(articleIds.size === 150, 'l9_article_unique');
ok(emptyMap === 0, 'l9_empty_map');
ok(badValue === 0, 'l9_bad_value');
ok(badKey === 0, 'l9_bad_key');
ok(totals.mcq === 1500 && totals.saq === 750 && totals.laq === 750, 'l9_totals');
const bookStr = Object.entries(books).map(([b, c]) => `${b}:${c}`).join(' ');
ok(bookStr === 'adventure-9.1:14 adventure-9.2:14 adventure-9.3:14 bank-9:108', 'l9_books');
console.log(`LEVEL9_WITH_NEW=${l9.length - missingNew} LEVEL9_WITHOUT_NEW=${missingNew}`);
console.log(`LEVEL9_BAD_ARTICLE_UUID=${badArticle} LEVEL9_UNIQUE_ARTICLE_IDS=${articleIds.size} LEVEL9_EMPTY_MAP=${emptyMap} LEVEL9_BAD_VALUE_UUID=${badValue} LEVEL9_BAD_KEY=${badKey}`);
console.log(`LEVEL9_MAP_MCQ=${totals.mcq} LEVEL9_MAP_SAQ=${totals.saq} LEVEL9_MAP_LAQ=${totals.laq}`);
console.log(`LEVEL9_BOOKS=${bookStr}`);

// L9: the only change against the file before the export is the new block.
let l9BaseSame = 0;
for (const p of l9) {
    const old = preIdx.get(p.key);
    if (!old) { fail.push('l9_missing'); continue; }
    const { new: _drop, ...rest } = p;
    if (JSON.stringify(rest) === JSON.stringify(old)) l9BaseSame += 1;
}
ok(l9BaseSame === 150, 'l9_base_same');
console.log(`LEVEL9_ENTRIES_EQUAL_WITHOUT_NEW=${l9BaseSame}`);

// L9: each article id equals the db.new articleId in its package file (counts only).
let fileMatch = 0, fileMismatch = 0, fileMissing = 0, fileNoDb = 0;
for (const p of l9) {
    const file = path.join(CONTENT, p.book, `${String(p.lesson).toLowerCase()}.json`);
    if (!fs.existsSync(file)) { fileMissing += 1; continue; }
    const db = JSON.parse(fs.readFileSync(file, 'utf8')).db;
    const id = db?.new?.articleId;
    if (!id) { fileNoDb += 1; continue; }
    if (id === p.new?.articleId) fileMatch += 1; else fileMismatch += 1;
}
ok(fileMatch === 150 && fileMismatch === 0 && fileMissing === 0 && fileNoDb === 0, 'l9_file_article_id');
console.log(`LEVEL9_ARTICLE_ID_EQUALS_PACKAGE_DB=${fileMatch} MISMATCH=${fileMismatch} FILE_MISSING=${fileMissing} NO_DB_NEW=${fileNoDb}`);
console.log(`LEVEL9_KEY_SAMPLE=${l9.slice(0, 6).map((p) => p.key).join(' ')}`);

// new blocks: pre 400, post 550; post-only 150 all level 9.
const preNew = prePkgs.filter((p) => p.new).length;
const postNew = postPkgs.filter((p) => p.new).length;
const addedNew = [];
for (const p of postPkgs) {
    if (p.new && !preIdx.get(p.key)?.new) addedNew.push(p.key);
}
ok(preNew === 400 && postNew === 550 && addedNew.length === 150, 'new_counts');
console.log(`ENTRIES_WITH_NEW a=${preNew} b=${postNew}`);
console.log(`ADDED_NEW_COUNT=${addedNew.length} ADDED_NEW_ALL_LEVEL9=${addedNew.every((k) => idx.get(k).level === 9)}`);
ok(addedNew.every((k) => idx.get(k).level === 9), 'added_all_l9');

console.log(fail.length === 0 ? 'TAGS_CHECK=PASS' : `TAGS_CHECK=FAIL ${fail.join(',')}`);
process.exit(fail.length === 0 ? 0 : 1);
