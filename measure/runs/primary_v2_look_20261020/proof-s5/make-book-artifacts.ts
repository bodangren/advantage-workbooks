/**
 * The S6 book HTML (track primary_v2_look_20261020, Phase S6).
 *
 * It calls the same compile route as `scripts/print/make-book-pdf.ts`, with the same default
 * query, and writes the book HTML, its stripped print copy, and the local-picture copy (the unpkg tag removed, as the
 * product script removes it) into a folder. It renders nothing. Checks P7 and P10 and the
 * Thai-lines input read these files.
 *
 * Usage: npx tsx ../measure/runs/primary_v2_look_20261020/proof-s5/make-book-artifacts.ts <project> --folder <dir>
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createHash } from 'crypto';
import { NextRequest } from '../../../../dashboard/node_modules/next/server';
import { CONTENT_ROOT } from '../../../../dashboard/lib/lesson-package/files';
import { localPictures } from '../../../../dashboard/lib/print/lesson-pdf';
import { GET } from '../../../../dashboard/app/api/projects/[projectId]/compile/route';

/**
 * Writes the book HTML and its print copy.
 * @param argv The command arguments.
 * @returns The exit code.
 */
async function main(argv: string[]): Promise<number> {
    const project = argv[0];
    const folder = path.resolve(argv[argv.indexOf('--folder') + 1]);
    const res = await GET(new NextRequest(`http://localhost/api/projects/${encodeURIComponent(project)}/compile?`), { params: Promise.resolve({ projectId: project }) });
    const data = (await res.json()) as { html?: string; lessonCount?: number; error?: string };
    if (!res.ok || !data.html) {
        console.error(`${project}: ${data.error ?? `compile failed (${res.status})`}`);
        return 1;
    }
    const stripped = data.html.replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
    if (stripped.includes('unpkg')) throw new Error('the print copy still holds an unpkg reference after the strip');
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, `${project}.html`), data.html);
    fs.writeFileSync(path.join(folder, `${project}.print.html`), stripped);
    // The local copy holds file:// picture sources, as `make-book-pdf.ts` builds it before Chrome prints.
    const cache = path.join(os.homedir(), '.cache', 'workbooks-print', 'images');
    const local = localPictures(stripped, cache, CONTENT_ROOT);
    fs.writeFileSync(path.join(folder, `${project}.local.html`), local.html);
    const sum = (text: string) => createHash('sha256').update(text).digest('hex');
    console.log(`book html ${project}: lessons ${data.lessonCount}, html sha256 ${sum(data.html)}, print sha256 ${sum(stripped)}, local sha256 ${sum(local.html)}, downloads still needed ${local.downloads.length}`);
    return 0;
}

main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e) => {
        console.error(e instanceof Error ? e.message : e);
        process.exitCode = 1;
    },
);
