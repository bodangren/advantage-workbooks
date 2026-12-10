import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { LessonPackageSchema } from '../lib/lesson-package/schema';
import { PublishInputError, runPublish, type PublishItem } from '../lib/inject/publish-run';

/**
 * The publish step of the new database (track primary_injector_20261001): publishes the articles of
 * approved packages that hold every link, and checks the result with a fresh read. The publish itself
 * is one transaction inside `publishNewLessons`; this script writes no other row.
 *
 * The URL comes from an environment variable and is read through `scripts/db/proxy-url.js`, so the
 * connection goes to the Cloud SQL proxy on 127.0.0.1:5433. The URL is never printed.
 */

const USAGE = `Publishes the new-database articles of lesson packages that hold every link (track primary_injector_20261001).

Usage: npx tsx scripts/publish-lessons.ts <package.json>... --target new [--db-env NAME]

  --target new    Required. The legacy database has no publish step.
  --db-env NAME   Env var with the database URL (default NEW_DATABASE_URL); never printed.

The URL is read through scripts/db/proxy-url.js. Every printed line holds labels, counts and uuids only.
Exit code: 0 when every requested article is published, 1 otherwise.`;

/** The result of the pure argument parser of the CLI. */
export type PublishArgs =
    | { ok: true; files: string[]; target: 'new'; dbEnv: string }
    | { ok: false; error: string };

/**
 * Parses the command line of the publish CLI. The function is pure: it reads no file and no env var.
 * @param argv The arguments after the script name.
 * @returns The resolved files, target and env name, or the refusal text.
 */
export function parsePublishArgs(argv: readonly string[]): PublishArgs {
    const files: string[] = [];
    let target: 'new' | undefined;
    let dbEnv: string | undefined;
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--target') {
            const t = argv[++i];
            if (t === undefined) return { ok: false, error: '--target needs a value: only "new" is supported' };
            if (t === 'legacy') return { ok: false, error: 'the legacy target has no publish step; use --target new' };
            if (t !== 'new') return { ok: false, error: `unknown target ${t}; only "new" is supported` };
            target = 'new';
        } else if (a === '--db-env') {
            const name = argv[++i];
            if (!name) return { ok: false, error: '--db-env needs an environment variable name' };
            dbEnv = name;
        } else if (a.startsWith('-')) {
            return { ok: false, error: `unknown flag ${a}` };
        } else {
            files.push(path.resolve(a));
        }
    }
    if (target === undefined) return { ok: false, error: 'missing --target: only "new" is supported' };
    if (files.length === 0) return { ok: false, error: 'no package file: give one or more package JSON files' };
    return { ok: true, files, target, dbEnv: dbEnv ?? 'NEW_DATABASE_URL' };
}

/** The label of a package file: `<book>/<lesson>`. It holds a file name, never lesson text. */
function packageLabel(file: string): string {
    return `${path.basename(path.dirname(file))}/${path.basename(file, path.extname(file))}`;
}

/** Reads one package file. A refusal names the label only, so no lesson text can reach a report line. */
function readItems(files: readonly string[]): PublishItem[] {
    return files.map((file) => {
        const id = packageLabel(file);
        let raw: unknown;
        try {
            raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        } catch {
            throw new PublishInputError(`package ${id}: the file is missing or is not JSON`);
        }
        const parsed = LessonPackageSchema.safeParse(raw);
        if (!parsed.success) throw new PublishInputError(`package ${id}: not a valid lesson package`);
        return { id, pkg: parsed.data };
    });
}

/** Rewrites the URL to the local proxy. The URL goes in on stdin and comes back on stdout; neither is printed. */
function proxiedUrl(raw: string): string | undefined {
    const script = fileURLToPath(new URL('./db/proxy-url.js', import.meta.url));
    const done = spawnSync(process.execPath, [script], { input: raw, encoding: 'utf8' });
    if (done.status !== 0) {
        console.error((done.stderr || done.error?.message || 'proxy-url failed').trim());
        return undefined;
    }
    return done.stdout.trim();
}

/** Removes a URL and every URL-shaped token from a message, so an error line never holds a secret. */
function redact(text: string): string {
    return text.replace(/postgres(?:ql)?:\/\/\S+/gi, '[url]').replace(/\S*:\S+@\S*/g, '[url]').replace(/[^\s]*:[0-9]{2,5}[^\s]*/g, '[url]');
}

/**
 * Runs the publish CLI.
 * @param argv The arguments after the script name.
 * @returns The process exit code. 0 when every requested article is published; 1 on a refusal or a failed check.
 */
export async function main(argv: string[]): Promise<number> {
    if (argv.includes('--help') || argv.includes('-h')) {
        console.log(USAGE);
        return 0;
    }
    const parsed = parsePublishArgs(argv);
    if (!parsed.ok) {
        console.error(parsed.error);
        return 1;
    }
    const raw = process.env[parsed.dbEnv];
    if (!raw) {
        console.error(`Set ${parsed.dbEnv} to the database URL`);
        return 1;
    }
    let items: PublishItem[];
    try {
        items = readItems(parsed.files);
    } catch (e) {
        console.error(e instanceof PublishInputError ? e.message : 'the package files could not be read');
        return 1;
    }
    const url = proxiedUrl(raw);
    if (!url) return 1;
    const client = new Client({ connectionString: url });
    try {
        await client.connect();
        const result = await runPublish(client, items);
        for (const line of result.lines) console.log(line);
        return result.exitCode;
    } catch (e) {
        console.error(redact(e instanceof Error ? e.message : String(e)));
        return 1;
    } finally {
        await client.end().catch(() => undefined);
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main(process.argv.slice(2)).then(
        (code) => (process.exitCode = code),
        (e) => {
            console.error(redact(e instanceof Error ? e.message : String(e)));
            process.exitCode = 1;
        },
    );
}
