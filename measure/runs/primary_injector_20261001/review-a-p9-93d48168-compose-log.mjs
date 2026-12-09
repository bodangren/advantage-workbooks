import fs from 'node:fs';

const dir = '/home/daniebo/Desktop/Workbooks/measure/runs/primary_injector_20261001';
const jsonPath = `${dir}/review-a-p9-93d48168.json`;
const logPath = `${dir}/review-a-p9-93d48168.log`;
const audit = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const block = [
    'MEASURE_AGENT_RESULT',
    'role: measure-review-a-correctness',
    'status: complete',
    'track: primary_injector_20261001',
    'phase: Phase 9: Export the new database IDs for the monorepo backfill',
    'commits: none; audited e70cb146, 34689c80, ae0243c4 inside a6a5ca76..93d48168',
    'tests_run: heavy-run vitest __tests__/tag-export-new-ids.test.ts 6 passed 0 skipped exit 0; heavy-run vitest __tests__/lesson-package-tag-export.test.ts junit summary 8 tests 0 failures 0 skipped exit 0; heavy-run tsc --noEmit TSC_EXIT=0; eslint on tag-export.ts and tag-export-new-ids.test.ts ESLINT_EXIT=0; scratch tsx run base and HEAD rows, byte equality and mutant matrix; scratch tsx contract check against the real monorepo tagsPackageSchema and tagsExportSchema',
    'files_changed: measure/runs/primary_injector_20261001/review-a-p9-93d48168.json; measure/runs/primary_injector_20261001/review-a-p9-93d48168.log; measure/runs/primary_injector_20261001/review-a-p9-93d48168-gen.mjs; measure/runs/primary_injector_20261001/review-a-p9-93d48168-run.mjs; measure/runs/primary_injector_20261001/review-a-p9-93d48168-contract-check.mjs; measure/runs/primary_injector_20261001/review-a-p9-93d48168-junit-summary.mjs',
    'plan_updates: none; this role may not edit plan.md, and Task 9.3 still shows [ ]',
    'known_failures: F1 Blocker, the exported new block is { articleId, questions } and the merged monorepo contract takes { articleId, mcq, saq, laq }; the real tagsPackageSchema rejects the HEAD entry with 4 issues and the whole export file fails at packages.0.new; F2 Blocker, the committed test rows T9-1, T9-2 and T9-6 pin the same wrong shape',
    'handoff: route F1 and F2 to Green with the merged shape as the target, new: { articleId, mcq, saq, laq } from pkg.db.new, per packages/domain/src/primary-mastery/contracts.ts:82-91 and backfill.ts:177; route F3 to the plan owner because plan.md line 434, plan.md line 438 and test-strategy.md line 940 state the merged contract as one questions map; the role gate reports two items now, the audit status fail with F1 and F2, and the phase check with 3 incomplete tasks, so mark Task 9.3 done when the fix lands; run Task 9.4 acceptance only after a Green fix and a fresh review on the new HEAD; scope the acceptance closed file check to the Phase 9 commits because ef935d41, 6ed2cfee and 579ddb04 sit in the audited range under the same track id',
    'END_MEASURE_AGENT_RESULT',
].join('\n');

const log = `${block}\n\nAudit result JSON:\n\n${JSON.stringify(audit, null, 2)}\n`;
fs.writeFileSync(logPath, log);
console.log(`log written: ${logPath} bytes=${log.length}`);
const check = fs.readFileSync(logPath, 'utf8').split('\n');
console.log('start lines:', check.filter((l) => l.trim() === 'MEASURE_AGENT_RESULT').length);
console.log('end lines:', check.filter((l) => l.trim() === 'END_MEASURE_AGENT_RESULT').length);
const thai = [...log].filter((c) => c.charCodeAt(0) >= 0x0e00 && c.charCodeAt(0) <= 0x0e7f).length;
console.log('thai chars in log:', thai);
