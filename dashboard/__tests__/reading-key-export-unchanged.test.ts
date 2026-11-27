// @vitest-environment node
import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { DEFAULT_GRAPH } from '../lib/lesson-package/context';
import { CONTENT_ROOT, OBJECTIVE_KEY_DIR, loadPackageFolder } from '../lib/lesson-package/files';
import { adultKeyObjectives } from '../lib/lesson-package/reading-key';
import type { LessonPackage } from '../lib/lesson-package/schema';
import { buildTagExport, vocabNodeFromGraph, type KeyObjective, type TagExport, type VocabNode } from '../lib/lesson-package/tag-export';

/** Tracked packages that cover every named book and one tagged package from every bank. */
const PINNED_PACKAGES = [
    'origins-1/l01.json',
    'origins-2/l01.json',
    'origins-3.1/l01.json',
    'origins-3.2/p01.json',
    'quest-4/l01.json',
    'bank-1/b001.json',
    'bank-2/b001.json',
    'bank-3/b001.json',
    'bank-4/b001.json',
    'bank-5/b001.json',
    'bank-6/b001.json',
    'bank-7/b001.json',
    'bank-7/b064.json',
    'bank-8/b001.json',
    'bank-8/b051.json',
    'bank-9/b001.json',
];

const GRAPHS: TagExport['graphs'] = {
    gse: { file: 'mastery-advantage/english/gse-knowledge-space.json', commit: 'fixture', commitDate: '2026-11-27', sha256: '0'.repeat(16) },
    vocabulary: { file: 'mastery-advantage/english/cefr-vocabulary/cefr-vocabulary-knowledge-space.json', commit: 'fixture', commitDate: '2026-11-27', sha256: '1'.repeat(16) },
};
const GENERATED_AT = '2026-11-27T00:00:00.000Z';

interface GraphFile {
    nodes: { id: string; kind: string; title?: string; metadata?: { normalizedForm?: string; matchForms?: string[] } }[];
}

/** Reads the pinned packages through the production folder loader. */
function loadPinnedPackages(): LessonPackage[] {
    const folders = new Set(PINNED_PACKAGES.map((file) => path.dirname(path.join(CONTENT_ROOT, file))));
    const loaded = new Map<string, LessonPackage | undefined>();
    for (const folder of folders) {
        for (const file of loadPackageFolder(folder)) loaded.set(file.file, file.pkg);
    }
    return PINNED_PACKAGES.map((relative) => {
        const file = path.join(CONTENT_ROOT, relative);
        const pkg = loaded.get(file);
        expect(pkg, `missing or invalid pinned package: ${relative}`).toBeDefined();
        return pkg as LessonPackage;
    });
}

/** Reads the old objective key files in the same order as the export script. */
function oldObjectives(): KeyObjective[] {
    return fs
        .readdirSync(OBJECTIVE_KEY_DIR)
        .filter((file) => file.endsWith('-objective-key.json'))
        .sort()
        .flatMap((file) => (JSON.parse(fs.readFileSync(path.join(OBJECTIVE_KEY_DIR, file), 'utf8')) as { objectives: KeyObjective[] }).objectives);
}

/** Reads the vocabulary graph used by the export script. */
function vocabulary(): Map<string, VocabNode> {
    expect(fs.existsSync(DEFAULT_GRAPH), `missing vocabulary graph: ${DEFAULT_GRAPH}`).toBe(true);
    const graph = JSON.parse(fs.readFileSync(DEFAULT_GRAPH, 'utf8')) as GraphFile;
    return new Map<string, VocabNode>(graph.nodes.flatMap((node) => {
        const vocab = vocabNodeFromGraph(node);
        return vocab ? [[vocab.id, vocab] as [string, VocabNode]] : [];
    }));
}

/** Every objective id that one package places in the export. */
function packageObjectiveIds(pkg: LessonPackage): string[] {
    return [
        ...pkg.tags.targetObjectives,
        ...pkg.tags.supportingObjectives,
        ...[...pkg.bank.mcq, ...pkg.bank.saq, ...pkg.bank.laq].flatMap((question) => question.objectives),
    ];
}

/** The export with its run time removed from the comparison. */
function stableExport(data: TagExport): TagExport {
    return { ...data, generatedAt: '' };
}

describe('reading key export compatibility', () => {
    const packages = loadPinnedPackages();
    const objectives = oldObjectives();
    const vocab = vocabulary();
    const adult = adultKeyObjectives();

    it('pins tagged packages from every named book and every bank', () => {
        const books = new Set(packages.map((pkg) => pkg.meta.book));
        for (const book of ['origins-1', 'origins-2', 'origins-3.1', 'origins-3.2', 'quest-4']) {
            expect(books.has(book), book).toBe(true);
        }
        for (let level = 1; level <= 9; level += 1) {
            expect(books.has(`bank-${level}`), `bank-${level}`).toBe(true);
        }
        for (const pkg of packages) expect(packageObjectiveIds(pkg).length, pkg.meta.key).toBeGreaterThan(0);
    });

    it('keeps the pre-change export and adds no AR or AL id for existing packages', () => {
        const before = buildTagExport(packages, objectives, vocab, GRAPHS, GENERATED_AT);
        const after = buildTagExport(packages, objectives, vocab, GRAPHS, GENERATED_AT, adult);
        expect(before.problems).toEqual([]);
        expect(after.problems).toEqual([]);
        expect(stableExport(after.data)).toEqual(stableExport(before.data));

        const exportedIds = [
            ...Object.keys(after.data.objectiveKey),
            ...after.data.packages.flatMap((entry) => [
                ...entry.articleObjectives.map((objective) => objective.shortId),
                ...entry.questions.flatMap((question) => question.objectives),
            ]),
        ];
        expect(exportedIds.filter((id) => /^A[RL]/.test(id))).toEqual([]);
    });
});
