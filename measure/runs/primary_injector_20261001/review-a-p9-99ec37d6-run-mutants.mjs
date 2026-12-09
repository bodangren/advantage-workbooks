// Scratch helper for the Review A Phase 9 audit (untracked, not committed). It runs the committed Phase 9 test file against each exporter copy.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const S = '/home/daniebo/.cache/tmp/p9-r2-99ec37d6-review-a';
const tree = `${S}/tree/dashboard`;
const target = `${tree}/lib/lesson-package/tag-export.ts`;
const headCopy = fs.readFileSync(target, 'utf8');
const files = ['CLEAN', 'M9-1', 'M9-2', 'M9-3', 'M9-3b', 'M9-4', 'M9-5', 'M9-6', 'M9-6b', 'M9-7', 'M9-8a', 'M9-8b', 'M9-9a', 'M9-9b', 'OLD-ae0243c4'];
for (const name of files) {
    fs.writeFileSync(target, name === 'CLEAN' ? headCopy : fs.readFileSync(`${S}/mut/${name}.ts`, 'utf8'));
    const outFile = `${S}/out/vitest-${name}.json`;
    const r = spawnSync('npx', ['vitest', 'run', '__tests__/tag-export-new-ids.test.ts', '--reporter=json', `--outputFile=${outFile}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: 'true' } });
    let line = `exit=${r.status}`;
    try {
        const j = JSON.parse(fs.readFileSync(outFile, 'utf8'));
        const rows = j.testResults.flatMap((t) => t.assertionResults).map((a) => `${String(a.title).split(' ')[0]}=${a.status}`);
        line += ` total=${j.numTotalTests} failed=${j.numFailedTests} passed=${j.numPassedTests} pending=${j.numPendingTests} | ${rows.join(' ')}`;
    } catch {
        line += ' NO-JSON-REPORT';
    }
    console.log(`${name}: ${line}`);
}
fs.writeFileSync(target, headCopy);
if (fs.readFileSync(target, 'utf8') !== headCopy) throw new Error('restore failed');
console.log('HEAD copy restored in the scratch tree');
