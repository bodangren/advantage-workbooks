// Scratch helper for the Review A Phase 9 audit (untracked, not committed). It writes mutant copies of the HEAD exporter from fixed string replacements.
import fs from 'node:fs';

const S = '/home/daniebo/.cache/tmp/p9-r2-99ec37d6-review-a';
const src = fs.readFileSync(`${S}/tree/dashboard/lib/lesson-package/tag-export.ts`, 'utf8');
const NEW = '? { articleId: newIds.articleId, mcq: { ...newIds.mcq }, saq: { ...newIds.saq }, laq: { ...newIds.laq } }';
const muts = [
    ['M9-1', '{ articleId: newIds.articleId,', '{ article_id: newIds.articleId,'],
    ['M9-2', ', laq: { ...newIds.laq } }', ' }'],
    ['M9-3', 'saq: { ...newIds.saq }, laq: { ...newIds.laq }', 'saq: { ...newIds.laq }, laq: { ...newIds.saq }'],
    ['M9-3b', 'mcq: { ...newIds.mcq }, saq: { ...newIds.saq }, laq: { ...newIds.laq }', 'questions: { ...newIds.mcq, ...newIds.saq, ...newIds.laq }'],
    ['M9-4', '{ articleId: ids.articleId, questions:', "{ articleId: 'mutant-legacy', questions:"],
    ['M9-5', 'const legacy = ids ? {', 'const legacy = ids && !pkg.db.new ? {'],
    ['M9-6', '...(newTarget ? { new: newTarget } : {})', '...(newTarget ? { new: newTarget } : { new: null })'],
    ['M9-6b', '...(newTarget ? { new: newTarget } : {})', '...(newTarget ? { new: newTarget } : { new: {} })'],
    ['M9-7', 'const packages = pkgs.map((p) => {', 'const packages = pkgs.slice().reverse().map((p) => {'],
    ['M9-8a', 'return { data: { version: 1, generatedAt,', "return { data: { version: 1, generatedAt: generatedAt + '-' + Math.random(),"],
    ['M9-8b', 'return { data: { version: 1, generatedAt,', "return { data: { version: 1, generatedAt: generatedAt + '-' + Date.now(),"],
    ['M9-9a', '{ articleId: newIds.articleId,', "{ articleId: 'not-a-uuid',"],
    ['M9-9b', ', laq: { ...newIds.laq } }', ", laq: { ...newIds.laq }, flashcardId: 'x' }"],
];
if (!src.includes(NEW)) throw new Error('HEAD line not found');
for (const [name, from, to] of muts) {
    const n = src.split(from).length - 1;
    if (n !== 1) throw new Error(`${name}: expected one match, found ${n}`);
    fs.writeFileSync(`${S}/mut/${name}.ts`, src.replace(from, to));
}
fs.copyFileSync(`${S}/old/dashboard/lib/lesson-package/tag-export.ts`, `${S}/mut/OLD-ae0243c4.ts`);
console.log(`wrote ${muts.length + 1} exporter copies`);
