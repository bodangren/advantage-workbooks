// Review A round 3 probe for Task 10.4 (run_id 10329). PGlite only; no database access.
// It prints counts, ids and refusal reasons only. The orchestrator can delete this file after the review.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const DASHBOARD = '/home/daniebo/Desktop/Workbooks/dashboard';
const REPO = '/home/daniebo/Desktop/Workbooks';
const require = createRequire(path.join(DASHBOARD, 'package.json'));
const { PGlite } = require('@electric-sql/pglite') as { PGlite: new () => { exec(sql: string): Promise<void>; query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }> ; close(): Promise<void> } };
type Db = InstanceType<typeof PGlite>;
type DeleteFn = (client: unknown, opts: Record<string, unknown>) => Promise<{ status: string; deleted: number; refusals: { reason: string }[] }>;
const load = (): Promise<{ deleteNewArticles: DeleteFn }> => import(path.join(DASHBOARD, 'scripts/delete-new-articles.ts'));

const SCHEMA = fs.readFileSync(path.join(DASHBOARD, 'lib/inject/rehearsal-schema.sql'), 'utf8');
const EXTRA = `
CREATE TABLE "student_answers" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "question_id" text NOT NULL, "user_id" text);
CREATE TABLE "assignments" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "article_id" uuid NOT NULL REFERENCES "articles" ("id"));
CREATE TABLE "other_ref" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "source_article_id" uuid REFERENCES "articles" ("id"));
CREATE TABLE "user_word_records" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "article_id" uuid);
`;
const CLASSES = ['multiple_choice_questions', 'short_answer_questions', 'long_answer_questions', 'sentencs_and_words_for_flashcard'];
const roots: string[] = [];
const dbs: Db[] = [];

interface Spec {
    uuid: string;
    legacyId: string;
    level: number;
    mcq?: number;
    flash?: number;
}

async function setup(deleteNewArticles: DeleteFn, specs: Spec[], answerOn?: (children: Map<string, string[]>) => string) {
    const db = new PGlite();
    dbs.push(db);
    await db.exec(SCHEMA);
    await db.exec(EXTRA);
    const root = fs.mkdtempSync(path.join('/tmp/opencode', 'probe-r3-'));
    roots.push(root);
    fs.mkdirSync(path.join(root, 'packages', 'book'), { recursive: true });
    fs.mkdirSync(path.join(root, 'out'));
    const children = new Map<string, string[]>();
    let n = 300000;
    for (const s of specs) {
        await db.query('INSERT INTO "articles" ("id","title","content","level","is_published","published") VALUES ($1,$2,$3,$4,$5,$5)', [s.uuid, 'Probe', 'Probe passage.', s.level, false]);
        await db.query('INSERT INTO "primary_legacy_id_map" ("table_name","legacy_id","new_id") VALUES ($1,$2,$3)', ['article', s.legacyId, s.uuid]);
        const ids: string[] = [];
        for (let i = 0; i < (s.mcq ?? 0); i++) {
            const id = `30000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
            ids.push(id);
            await db.query('INSERT INTO "multiple_choice_questions" ("id","article_id","question","options","correct_answer") VALUES ($1,$2,$3,$4::jsonb,0)', [id, s.uuid, 'Probe MCQ', '["a","b"]']);
        }
        for (let i = 0; i < (s.flash ?? 0); i++) {
            const id = `30000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
            ids.push(id);
            await db.query('INSERT INTO "sentencs_and_words_for_flashcard" ("id","article_id","sentence","words") VALUES ($1,$2,$3::jsonb,$4::jsonb)', [id, s.uuid, '[]', '[]']);
        }
        children.set(s.legacyId, ids);
    }
    const groups = specs.map((s) => ({ level: s.level, keep: `keep-${s.legacyId}`, articles: [{ id: s.legacyId }, { id: `keep-${s.legacyId}` }] }));
    const targetsFile = path.join(root, 'targets.json');
    fs.writeFileSync(targetsFile, JSON.stringify({ groups }));
    if (answerOn) await db.query('INSERT INTO "student_answers" ("question_id","user_id") VALUES ($1,$2)', [answerOn(children), 'u']);
    const queries: string[] = [];
    let beforeBegin: (() => Promise<void>) | undefined;
    const client = {
        async query(text: string, values?: unknown[]) {
            if (beforeBegin && /^\s*begin/i.test(text) && !/read\s+only/i.test(text)) {
                const f = beforeBegin;
                beforeBegin = undefined;
                await f();
            }
            queries.push(text);
            return db.query(text, values ?? []);
        },
    };
    const out = path.join(root, 'out');
    const run = () =>
        deleteNewArticles(client, { targetsFile, packagesDir: path.join(root, 'packages'), apply: true, out, approvalRef: 'probe-task', noBackup: true, now: new Date('2026-12-12T04:00:00Z') });
    return { db, root, out, children, queries, run, setBeforeBegin: (f: () => Promise<void>) => (beforeBegin = f) };
}

async function counts(db: Db, uuid: string) {
    const o: Record<string, number> = {};
    for (const c of CLASSES) {
        const { rows } = await db.query(`SELECT count(*)::int AS c FROM "${c}" WHERE "article_id" = $1`, [uuid]);
        o[c] = (rows[0] as { c: number }).c;
    }
    return o;
}

async function main() {
const { deleteNewArticles } = await load();
const results: Record<string, unknown> = {};

// S1: a new MCQ of the target arrives after the copy read and before BEGIN.
{
    const t: Spec = { uuid: '40000000-0000-4000-8000-000000000001', legacyId: 'L1', level: 5, mcq: 2 };
    const fx = await setup(deleteNewArticles, [t]);
    fx.setBeforeBegin(async () => {
        await fx.db.query('INSERT INTO "multiple_choice_questions" ("id","article_id","question","options","correct_answer") VALUES ($1,$2,$3,$4::jsonb,0)', ['40000000-0000-4000-8000-0000000000ff', t.uuid, 'Late MCQ', '["a","b"]']);
    });
    const r = await fx.run();
    const copy = fs.readdirSync(fx.out).find((f) => f.startsWith('copy-')) ?? '';
    results.S1_late_new_row = { status: r.status, deleted: r.deleted, after: await counts(fx.db, t.uuid), copyListsLateRow: copy !== '' && fs.readFileSync(path.join(fx.out, copy), 'utf8').includes('Late MCQ') };
}
// S2: a student answer names a flashcard of the target.
{
    const uuid = '40000000-0000-4000-8000-000000000002';
    const fx = await setup(deleteNewArticles, [{ uuid, legacyId: 'L2', level: 5, mcq: 1, flash: 1 }], (children) => children.get('L2')![1]);
    const r = await fx.run();
    results.S2_answer_on_flashcard = { status: r.status, deleted: r.deleted, after: await counts(fx.db, uuid), refusals: r.refusals.map((x) => x.reason) };
}
// S3: a row moves from allowed target A to allowed target B after the copy read.
{
    const a: Spec = { uuid: '40000000-0000-4000-8000-000000000003', legacyId: 'L3', level: 5, mcq: 1 };
    const b: Spec = { uuid: '40000000-0000-4000-8000-000000000004', legacyId: 'L4', level: 5, mcq: 1 };
    const fx = await setup(deleteNewArticles, [a, b]);
    fx.setBeforeBegin(async () => {
        await fx.db.query('UPDATE "multiple_choice_questions" SET "article_id" = $1 WHERE "id" = $2', [b.uuid, fx.children.get('L3')![0]]);
    });
    const r = await fx.run();
    results.S3_row_moved_between_targets = { status: r.status, deleted: r.deleted, a: await counts(fx.db, a.uuid), b: await counts(fx.db, b.uuid), refusals: r.refusals.map((x) => x.reason) };
}
// S4: a dependent row through a foreign key with another column name, and through a uuid column with no key.
{
    const t1: Spec = { uuid: '40000000-0000-4000-8000-000000000005', legacyId: 'L5', level: 5, mcq: 1 };
    const t2: Spec = { uuid: '40000000-0000-4000-8000-000000000006', legacyId: 'L6', level: 5, mcq: 1 };
    const fx = await setup(deleteNewArticles, [t1, t2]);
    await fx.db.query('INSERT INTO "other_ref" ("source_article_id") VALUES ($1)', [t1.uuid]);
    await fx.db.query('INSERT INTO "user_word_records" ("article_id") VALUES ($1)', [t2.uuid]);
    const r = await fx.run();
    results.S4_dependents = { status: r.status, deleted: r.deleted, t1: await counts(fx.db, t1.uuid), t2: await counts(fx.db, t2.uuid), refusals: r.refusals.map((x) => x.reason) };
}
// S5: every table that a statement after LOCK TABLE names is in the lock list; no write comes before the lock.
{
    const fx = await setup(deleteNewArticles, [{ uuid: '40000000-0000-4000-8000-000000000007', legacyId: 'L7', level: 5, mcq: 1, flash: 1 }]);
    await fx.run();
    const at = fx.queries.findIndex((q) => /^\s*lock\s+table/i.test(q));
    const locked = new Set([...fx.queries[at].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
    const { rows } = await fx.db.query(`SELECT table_name AS t FROM information_schema.tables WHERE table_schema = 'public'`);
    const after = fx.queries.slice(at + 1).join('\n');
    const usedUnlocked = rows.map((x) => (x as { t: string }).t).filter((name) => after.includes(`"${name}" `) && !locked.has(name));
    const writeRe = /^\s*(insert|update|delete)\b/i;
    results.S5_lock_list = {
        locked: [...locked].sort(),
        usedAfterLockButNotLocked: usedUnlocked,
        statementsAfterLock: fx.queries.length - at - 1,
        writesBeforeLock: fx.queries.slice(0, at + 1).filter((q) => writeRe.test(q)).length,
    };
}
// S6: a late package that names the target by an uppercase uuid, then by a legacy form.
{
    const out: unknown[] = [];
    const uuid = '40000000-0000-4000-8000-000000000008';
    for (const body of [{ db: { new: { articleId: uuid.toUpperCase() } } }, { meta: { replaces: 'L8' } }]) {
        const t: Spec = { uuid, legacyId: 'L8', level: 5, mcq: 1 };
        const fx = await setup(deleteNewArticles, [t]);
        fx.setBeforeBegin(async () => {
            fs.writeFileSync(path.join(fx.root, 'packages', 'book', 'late.json'), JSON.stringify(body));
        });
        const r = await fx.run();
        out.push({ status: r.status, deleted: r.deleted, after: await counts(fx.db, t.uuid), reasons: r.refusals.map((x) => x.reason) });
    }
    results.S6_late_package_forms = out;
}
// S7: a late dependent row in a NO ACTION table.
{
    const t: Spec = { uuid: '40000000-0000-4000-8000-000000000009', legacyId: 'L9', level: 5, mcq: 1 };
    const fx = await setup(deleteNewArticles, [t]);
    fx.setBeforeBegin(async () => {
        await fx.db.query('INSERT INTO "assignments" ("article_id") VALUES ($1)', [t.uuid]);
    });
    const r = await fx.run();
    results.S7_late_no_action_dependent = { status: r.status, deleted: r.deleted, after: await counts(fx.db, t.uuid), reasons: r.refusals.map((x) => x.reason) };
}
// S8: the real target file and the real package folder: counts only, no lesson text.
{
    const targets = JSON.parse(fs.readFileSync(path.join(REPO, 'docs/content-plans/data/duplicates-levels-5-9.json'), 'utf8')) as { groups: { keep: string; articles: { id: string }[] }[] };
    const targetIds = new Set<string>();
    const keeps = new Set<string>();
    for (const g of targets.groups) {
        keeps.add(g.keep);
        for (const a of g.articles) if (a.id !== g.keep) targetIds.add(a.id);
    }
    const walk = (d: string, acc: string[]) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) walk(p, acc);
            else if (e.name.endsWith('.json')) acc.push(p);
        }
        return acc;
    };
    const files = walk(path.join(REPO, 'content/primary'), []);
    let hitTarget = 0;
    let keepByLegacy = 0;
    let deepWithNew = 0;
    for (const f of files) {
        const pkg = JSON.parse(fs.readFileSync(f, 'utf8')) as { meta?: { replaces?: unknown; printed?: { articleId?: unknown } }; db?: { new?: { articleId?: unknown }; legacy?: { articleId?: unknown } } };
        const forms = [pkg?.db?.new?.articleId, pkg?.meta?.replaces, pkg?.db?.legacy?.articleId, pkg?.meta?.printed?.articleId].filter((x): x is string => typeof x === 'string');
        if (path.relative(path.join(REPO, 'content/primary'), f).split('/').length > 2 && typeof pkg?.db?.new?.articleId === 'string') deepWithNew++;
        if (forms.some((x) => targetIds.has(x))) hitTarget++;
        if (forms.slice(1).some((x) => keeps.has(x))) keepByLegacy++;
    }
    results.S8_real_packages = { files: files.length, targets: targetIds.size, keeps: keeps.size, filesNamingATargetInAnyForm: hitTarget, filesNamingAKeepByALegacyForm: keepByLegacy, deepFilesWithDbNew: deepWithNew };
}

for (const d of roots) fs.rmSync(d, { recursive: true, force: true });
for (const d of dbs) await d.close();
const text = JSON.stringify(results, null, 1);
const thai = [...text].filter((ch) => ch.charCodeAt(0) >= 3584 && ch.charCodeAt(0) <= 3711).length;
const uriRe = new RegExp(['post', 'gres', '(ql)?', ':', '\\/\\/'].join(''), 'gi');
console.log(text);
console.log(`PROBE thai_chars=${thai} uri_hits=${(text.match(uriRe) ?? []).length}`);
}

main().catch((e: unknown) => {
    console.log(`PROBE_ERROR ${String(e instanceof Error ? e.message : e).slice(0, 600)}`);
});
