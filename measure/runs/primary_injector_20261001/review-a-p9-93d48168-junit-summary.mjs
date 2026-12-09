import fs from 'node:fs';

const xml = fs.readFileSync('/tmp/opencode/p9-review/junit-regression.xml', 'utf8');

// Print counts and test names only. Never print failure text or fixture content.
const suite = xml.match(/<testsuite[^>]*>/g) ?? [];
for (const s of suite) {
    const attr = (name) => (s.match(new RegExp(`${name}="([^"]*)"`)) ?? [])[1] ?? '?';
    console.log(`suite tests=${attr('tests')} failures=${attr('failures')} errors=${attr('errors')} skipped=${attr('skipped')} time=${attr('time')}`);
}
const names = [...xml.matchAll(/<testcase[^>]*name="([^"]*)"[^>]*classname="([^"]*)"/g)].map((m) => `${m[2]} :: ${m[1]}`);
for (const n of names) console.log(`case ${n}`);
console.log('failure_blocks:', (xml.match(/<failure/g) ?? []).length);
const nonAscii = [...new Set([...xml].filter((c) => c.charCodeAt(0) > 126))].map((c) => c.charCodeAt(0));
console.log('non_ascii_code_points_in_report:', JSON.stringify(nonAscii));
