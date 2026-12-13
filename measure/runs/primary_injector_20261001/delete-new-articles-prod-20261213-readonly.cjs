// read-only production counts; URL stays in env; prints counts and ids only
const { createRequire } = require('module');
const req = createRequire('/home/daniebo/Desktop/Workbooks/dashboard/package.json');
const { Client } = req('pg');
const fs = require('fs');
(async () => {
  const ids = fs.readFileSync(process.argv[2], 'utf8').match(/level=5 ([0-9a-f-]{36})/g).map((s) => s.slice(8));
  const unpub = (process.argv[3] || '').split(',').filter(Boolean);
  const c = new Client({ connectionString: process.env.PRIMARY_V2_DATABASE_URL });
  await c.connect();
  await c.query('BEGIN READ ONLY');
  const q = async (s, p) => (await c.query(s, p)).rows;
  const out = {};
  out.db = (await q('select current_database() d'))[0].d;
  out.targets = ids.length;
  const one = async (s, p) => Number((await q(s, p))[0].n);
  out.articles_total = await one('select count(*) n from articles');
  out.published_all = await one('select count(*) n from articles where is_published');
  out.published_targets = await one('select count(*) n from articles where id=any($1::uuid[]) and is_published', [ids]);
  out.draft_targets = await one('select count(*) n from articles where id=any($1::uuid[]) and is_draft', [ids]);
  for (const t of ['multiple_choice_questions','short_answer_questions','long_answer_questions','sentencs_and_words_for_flashcard']) {
    out[t + '_all'] = await one(`select count(*) n from "${t}"`);
    out[t + '_targets'] = await one(`select count(*) n from "${t}" where article_id=any($1::uuid[])`, [ids]);
  }
  const ans = await q(`select table_name from information_schema.tables where table_schema='public' and (table_name ilike '%answer%' or table_name ilike '%progress%') order by 1`);
  out.answer_progress_tables = {};
  for (const r of ans) {
    if (['short_answer_questions','long_answer_questions'].includes(r.table_name)) continue;
    out.answer_progress_tables[r.table_name] = await one(`select count(*) n from "${r.table_name}"`);
  }
  // dependents of articles by FK
  const fks = await q(`select conrelid::regclass::text t, a.attname col from pg_constraint k join pg_attribute a on a.attrelid=k.conrelid and a.attnum=k.conkey[1] where k.contype='f' and k.confrelid='public.articles'::regclass and array_length(k.conkey,1)=1`);
  out.dependents_on_targets = {};
  for (const f of fks) {
    const n = await one(`select count(*) n from ${f.t} where "${f.col}"=any($1::uuid[])`, [ids]);
    if (n) out.dependents_on_targets[f.t.replace(/"/g,'')+'.'+f.col] = n;
  }
  const lp = fks.filter((f) => /progress/i.test(f.t));
  out.lesson_progress_articles = [];
  for (const f of lp) {
    const rows = await q(`select "${f.col}" id, count(*)::int n from ${f.t} where "${f.col}"=any($1::uuid[]) group by 1`, [ids]);
    for (const r of rows) out.lesson_progress_articles.push({ table: f.t, id: r.id, n: r.n });
  }
  if (unpub.length) {
    out.expected_unpublished_now = await one('select count(*) n from articles where id=any($1::uuid[]) and not is_published', [unpub]);
    out.unpub_published_flags = await q('select is_published, is_draft, count(*)::int n from articles where id=any($1::uuid[]) group by 1,2', [unpub]);
    out.not_in_unpub_but_unpublished_total = await one('select count(*) n from articles where not is_published and not (id=any($1::uuid[]))', [unpub]);
  }
  await c.query('ROLLBACK');
  await c.end();
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error('ERR', String(e.message).replace(/postgres(ql)?:\/\/\S+/g, '[url]')); process.exit(1); });
