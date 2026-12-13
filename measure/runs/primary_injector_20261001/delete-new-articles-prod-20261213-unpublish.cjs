// Production unpublish of the 41 deletable level 5 articles (Task 10.6, approved gate). One transaction.
const { createRequire } = require('module');
const req = createRequire('/home/daniebo/Desktop/Workbooks/dashboard/package.json');
const { Client } = req('pg');
const fs = require('fs');
const KEEP = '25476c46-6134-4674-8dc4-328151ef17d4';
(async () => {
  const ids = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean);
  if (ids.length !== 41 || ids.includes(KEEP) || new Set(ids).size !== 41) throw new Error('id list is not the expected 41');
  const c = new Client({ connectionString: process.env.PRIMARY_V2_DATABASE_URL });
  await c.connect();
  const one = async (s, p) => Number((await c.query(s, p)).rows[0].n);
  const others = await one(`select count(*) n from pg_stat_activity where datname=current_database() and pid<>pg_backend_pid() and state<>'idle' and backend_type='client backend'`);
  console.log('other_active_sessions_before=' + others);
  await c.query('BEGIN');
  try {
    const before = await one('select count(*) n from articles where is_published');
    const res = await c.query('UPDATE articles SET is_published = false WHERE id = ANY($1::uuid[]) AND is_published = true RETURNING id', [ids]);
    const after = await one('select count(*) n from articles where is_published');
    console.log(`published_before=${before} updated=${res.rowCount} published_after_in_tx=${after}`);
    const keepPub = await one('select count(*) n from articles where id=$1 and is_published', [KEEP]);
    if (res.rowCount !== 41 || after !== before - 41 || keepPub !== 1) throw new Error('count check failed; rolling back');
    await c.query('COMMIT');
    console.log('COMMITTED');
  } catch (e) {
    await c.query('ROLLBACK');
    console.log('ROLLED BACK: ' + e.message);
    process.exitCode = 1;
  }
  await c.end();
})().catch((e) => { console.error('ERR', String(e.message).replace(/postgres(ql)?:\/\/\S+/g, '[url]')); process.exit(1); });
