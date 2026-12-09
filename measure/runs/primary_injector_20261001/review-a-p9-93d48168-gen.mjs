import { execSync } from 'node:child_process';
import fs from 'node:fs';

const REPO = '/home/daniebo/Desktop/Workbooks';
const OUT = '/tmp/opencode/p9-review';
const SCHEMA = '/home/daniebo/Desktop/Workbooks/dashboard/lib/lesson-package/schema';

function show(ref, file) {
    return execSync(`git show ${ref}:${file}`, { cwd: REPO, encoding: 'utf8' });
}

function rewrite(src) {
    return src.split("from './schema'").join(`from ${JSON.stringify(SCHEMA)}`);
}

fs.mkdirSync(OUT, { recursive: true });

const base = rewrite(show('a6a5ca76cd39e9ab8ff70510d6cb513a570c20e0', 'dashboard/lib/lesson-package/tag-export.ts'));
const head = rewrite(show('HEAD', 'dashboard/lib/lesson-package/tag-export.ts'));
fs.writeFileSync(`${OUT}/base-tag-export.ts`, base);
fs.writeFileSync(`${OUT}/head-tag-export.ts`, head);

const MERGE = '{ ...newIds.mcq, ...newIds.saq, ...newIds.laq }';
const NEW_LINE = `const newTarget = newIds ? { articleId: newIds.articleId, questions: ${MERGE} } : undefined;`;
const SPREAD = '...(newTarget ? { new: newTarget } : {})';
const LEGACY_LINE = 'const legacy = ids ? { articleId: ids.articleId, questions: { ...ids.mcq, ...ids.saq, ...ids.laq } } : null;';

function mutant(name, from, to) {
    if (!head.includes(from)) throw new Error(`mutant ${name}: pattern not found: ${from}`);
    if (head.split(from).length - 1 !== 1) throw new Error(`mutant ${name}: pattern not unique`);
    fs.writeFileSync(`${OUT}/mutant-${name}.ts`, head.split(from).join(to));
}

mutant('M9-1', MERGE, 'undefined');
mutant('M9-2', MERGE, '{ ...newIds.mcq, ...newIds.saq }');
mutant('M9-3', MERGE, '{ ...newIds.laq, ...newIds.saq, ...newIds.mcq }');
mutant('M9-4', LEGACY_LINE, "const legacy = ids ? { articleId: pkg.meta.replaces ?? ids.articleId, questions: { ...ids.mcq, ...ids.saq, ...ids.laq } } : null;");
mutant('M9-5', SPREAD, '...(newTarget && !legacy ? { new: newTarget } : {})');
mutant('M9-6', NEW_LINE, "const newTarget = { articleId: newIds?.articleId ?? '', questions: { ...(newIds?.mcq ?? {}), ...(newIds?.saq ?? {}), ...(newIds?.laq ?? {}) } };");
mutant('M9-7', 'const packages = pkgs.map((p) => {', 'const packages = [...pkgs].reverse().map((p) => {');
mutant('M9-8', NEW_LINE, `const newTarget = newIds ? { articleId: newIds.articleId, questions: ${MERGE}, generatedAt: String(Date.now()) } : undefined;`);
mutant('M9-9', NEW_LINE, "const newTarget = newIds ? { articleId: newIds.articleId, questions: { ...newIds.mcq, ...newIds.saq, ...newIds.laq }, flashcardId: newIds.flashcardId } : undefined;");

console.log('generated base, head and 9 mutants in ' + OUT);
