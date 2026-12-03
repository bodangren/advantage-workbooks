import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The node kinds that a lesson may tag. */
export const RELEASE_ALLOWED_KINDS = ['skill', 'concept', 'standard', 'content_group'] as const;

/** One node of a release snapshot. */
export type ReleaseNode = {
    id: string;
    kind: string;
    title_en: string;
};

/** The source pins of a release snapshot. */
export type ReleaseSource = {
    knowledge_space_file: string;
    knowledge_space_sha256: string;
    source_commit: string;
    release_date: string;
};

/** A snapshot of one release. */
export type ReleaseSnapshot = {
    schema: 1;
    label: string;
    source: ReleaseSource;
    nodes: ReleaseNode[];
};

/** The reason why a release or snapshot file cannot be used. */
export type ReleaseErrorKind = 'missing_file' | 'bad_file' | 'bad_data';

/** An error from the release reader. */
export class ReleaseError extends Error {
    /** The reason of the failure. */
    readonly kind: ReleaseErrorKind;

    /** The short reason of the failure, such as `label_mismatch`. */
    readonly reason: string;

    /**
     * Builds the error.
     * @param kind The reason of the failure.
     * @param message The message of the failure.
     * @param reason The short reason of the failure.
     */
    constructor(kind: ReleaseErrorKind, message: string, reason = 'release_data') {
        super(message);
        this.name = 'ReleaseError';
        this.kind = kind;
        this.reason = reason;
    }
}

/** The result of checking one node id against a snapshot. */
export type NodeIdCheck =
    | { ok: true; kind: string }
    | { ok: false; reason: 'unknown_id' | 'kind_not_allowed'; message: string };

/** The result of verifying a snapshot against a release folder. */
export type ReleaseVerification = {
    ok: boolean;
    label: ReleaseLabelAgreement;
    sha256: { expected: string; actual: string; match: boolean };
    ids: { expected: number; actual: number; match: boolean; missing: string[]; extra: string[] };
    problems: string[];
};

/** The label sources of one release, and whether they agree. */
export type ReleaseLabelAgreement = {
    match: boolean;
    release: string;
    notice: string;
    snapshot: string;
    folder: string;
};

/** A Thai character: the Thai block runs from U+0E00 to U+0E7F. */
const THAI_CHARACTER = /[\u0E00-\u{0E7F}]/u;

/** A sha256 value: 64 lowercase hex characters. */
const SHA256_VALUE = /^[0-9a-f]{64}$/;

/** A release node id: `sci` and one or more lowercase segments. */
const RELEASE_NODE_ID = /^sci(\.[a-z0-9-]+)+$/;

/** The name of a release folder that holds a label: a name, a date, and a revision. */
const RELEASE_LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*-\d{8}-r\d+$/;

/** The knowledge-space file of a release folder ends with this text. */
const KNOWLEDGE_SPACE_FILE = /-knowledge-space\.json$/;

/** The id map file of a release folder. */
const ID_MAP_FILE = 'id-map.json';

/** The manifest file of a release folder. */
const MANIFEST_FILE = 'MANIFEST.txt';

/** The source notice file of a release folder. */
const NOTICE_FILE = 'source-notice.txt';

/**
 * Reads a file as text.
 * @param file The path of the file.
 * @param label The name of the file, used in the message.
 * @returns The text of the file.
 */
function readTextFile(file: string, label: string): string {
    if (!fs.existsSync(file)) throw new ReleaseError('missing_file', `The ${label} file is missing.`);
    try {
        return fs.readFileSync(file, 'utf8');
    } catch {
        throw new ReleaseError('missing_file', `The ${label} file cannot be read.`);
    }
}

/**
 * Reads a JSON file.
 * @param file The path of the file.
 * @param label The name of the file, used in the message.
 * @returns The parsed value of the file.
 */
function readJsonFile(file: string, label: string): unknown {
    const text = readTextFile(file, label);
    try {
        return JSON.parse(text);
    } catch {
        throw new ReleaseError('bad_file', `The ${label} file is not JSON.`);
    }
}

/**
 * Reads a plain object.
 * @param value The value to read.
 * @param label The name of the value, used in the message.
 * @returns The value as an object.
 */
function asObject(value: unknown, label: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new ReleaseError('bad_file', `The ${label} holds no object.`);
    }
    return value as Record<string, unknown>;
}

/**
 * Reads a text field.
 * @param value The value to read.
 * @param label The name of the field, used in the message.
 * @param allowEmpty True when an empty text is allowed.
 * @returns The text of the field.
 */
function asText(value: unknown, label: string, allowEmpty = false): string {
    if (typeof value !== 'string' || (!allowEmpty && value.length === 0)) {
        throw new ReleaseError('bad_file', `The ${label} holds no text.`);
    }
    return value;
}

/**
 * Checks that an object holds exactly the expected keys.
 * @param value The object to check.
 * @param expected The expected keys.
 * @param label The name of the object, used in the message.
 */
function hasExactKeys(value: Record<string, unknown>, expected: string[], label: string): void {
    const keys = Object.keys(value).sort();
    const wanted = [...expected].sort();
    if (keys.length !== wanted.length || keys.some((key, index) => key !== wanted[index])) {
        throw new ReleaseError('bad_file', `The ${label} holds an unknown key.`);
    }
}

/**
 * Computes the sha256 of a text.
 * @param text The text to hash.
 * @returns The sha256 value in lowercase hex.
 */
function sha256Of(text: string): string {
    return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * Finds the knowledge-space file of a release folder.
 * @param releaseDir The folder of the release.
 * @returns The path of the knowledge-space file.
 */
function findKnowledgeSpaceFile(releaseDir: string): string {
    if (!fs.existsSync(releaseDir) || !fs.statSync(releaseDir).isDirectory()) {
        throw new ReleaseError('missing_file', 'The release folder is missing.');
    }
    const names = fs.readdirSync(releaseDir).filter((name) => KNOWLEDGE_SPACE_FILE.test(name));
    if (names.length === 0) throw new ReleaseError('missing_file', 'The release folder holds no knowledge-space file.');
    if (names.length > 1) throw new ReleaseError('bad_data', 'The release folder holds more than one knowledge-space file.');
    return path.join(releaseDir, names[0]);
}

/**
 * Reads the label of a source notice.
 * @param text The text of the source notice.
 * @returns The label of the notice.
 */
function readNoticeLabel(text: string): string {
    for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('label:')) {
            const label = trimmed.slice('label:'.length).trim();
            if (label !== '') return label;
        }
    }
    throw new ReleaseError('bad_data', 'The source notice holds no label.');
}

/**
 * Reads the source pins of a manifest.
 * @param text The text of the manifest.
 * @returns The source commit and the release date.
 */
function readManifestPins(text: string): { sourceCommit: string; releaseDate: string } {
    let sourceCommit = '';
    let releaseDate = '';
    for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('source commit:')) sourceCommit = trimmed.slice('source commit:'.length).trim();
        if (trimmed.startsWith('release date:')) releaseDate = trimmed.slice('release date:'.length).trim();
    }
    if (sourceCommit === '' || releaseDate === '') {
        throw new ReleaseError('bad_data', 'The manifest holds no source pin.');
    }
    return { sourceCommit, releaseDate };
}

/** One node of a release folder, with its generic English title. */
type ReleaseReading = {
    knowledgeFileName: string;
    knowledgeSha256: string;
    nodes: Array<{ id: string; kind: string; title: string }>;
    label: string;
    noticeLabel: string;
    folderLabel: string;
    sourceCommit: string;
    releaseDate: string;
};

/**
 * Reads the four files of a release folder.
 * @param releaseDir The folder of the release.
 * @returns The reading of the release folder.
 */
function readRelease(releaseDir: string): ReleaseReading {
    const knowledgePath = findKnowledgeSpaceFile(releaseDir);
    const knowledgeText = readTextFile(knowledgePath, 'knowledge-space');
    let parsed: unknown;
    try {
        parsed = JSON.parse(knowledgeText);
    } catch {
        throw new ReleaseError('bad_file', 'The knowledge-space file is not JSON.');
    }
    const knowledge = asObject(parsed, 'knowledge space');
    const rawNodes = knowledge['nodes'];
    if (!Array.isArray(rawNodes) || rawNodes.length === 0) {
        throw new ReleaseError('bad_data', 'The knowledge space holds no nodes.');
    }
    const nodes = rawNodes.map((rawNode) => {
        const node = asObject(rawNode, 'release node');
        return {
            id: asText(node['id'], 'node id'),
            kind: asText(node['kind'], 'node kind'),
            title: asText(node['title'], 'node title', true),
        };
    });
    const idMap = asObject(readJsonFile(path.join(releaseDir, ID_MAP_FILE), 'id map'), 'id map');
    const idMapMeta = asObject(idMap['meta'], 'id map meta');
    const label = asText(idMapMeta['label'], 'release label');
    const noticeLabel = readNoticeLabel(readTextFile(path.join(releaseDir, NOTICE_FILE), 'source notice'));
    const pins = readManifestPins(readTextFile(path.join(releaseDir, MANIFEST_FILE), 'manifest'));
    const folderName = path.basename(path.resolve(releaseDir));
    return {
        knowledgeFileName: path.basename(knowledgePath),
        knowledgeSha256: sha256Of(knowledgeText),
        nodes,
        label,
        noticeLabel,
        folderLabel: RELEASE_LABEL.test(folderName) ? folderName : '',
        sourceCommit: pins.sourceCommit,
        releaseDate: pins.releaseDate,
    };
}

/**
 * Reads the label sources of a release and a snapshot.
 * @param release The reading of the release folder.
 * @param snapshotLabel The label of the snapshot.
 * @returns The label sources and whether they all agree.
 */
function readLabelAgreement(release: ReleaseReading, snapshotLabel: string): ReleaseLabelAgreement {
    const sources = [release.label, release.noticeLabel, snapshotLabel];
    if (release.folderLabel !== '') sources.push(release.folderLabel);
    const match = sources.every((value) => value === release.label);
    return {
        match,
        release: release.label,
        notice: release.noticeLabel,
        snapshot: snapshotLabel,
        folder: release.folderLabel,
    };
}

/**
 * Reads a snapshot value.
 * @param raw The parsed value of a snapshot file.
 * @returns The snapshot.
 */
function readSnapshotValue(raw: unknown): ReleaseSnapshot {
    const snapshot = asObject(raw, 'snapshot');
    hasExactKeys(snapshot, ['schema', 'label', 'source', 'nodes'], 'snapshot');
    if (snapshot['schema'] !== 1) throw new ReleaseError('bad_file', 'The snapshot schema is not 1.');
    const label = asText(snapshot['label'], 'snapshot label');
    const source = asObject(snapshot['source'], 'snapshot source');
    hasExactKeys(source, ['knowledge_space_file', 'knowledge_space_sha256', 'source_commit', 'release_date'], 'snapshot source');
    const knowledgeSpaceFile = asText(source['knowledge_space_file'], 'knowledge-space file name');
    const knowledgeSpaceSha256 = asText(source['knowledge_space_sha256'], 'knowledge-space sha256');
    if (!SHA256_VALUE.test(knowledgeSpaceSha256)) {
        throw new ReleaseError('bad_file', 'The knowledge-space sha256 is not 64 lowercase hex characters.');
    }
    const sourceCommit = asText(source['source_commit'], 'source commit');
    const releaseDate = asText(source['release_date'], 'release date');
    const rawNodes = snapshot['nodes'];
    if (!Array.isArray(rawNodes) || rawNodes.length === 0) {
        throw new ReleaseError('bad_file', 'The snapshot holds no nodes.');
    }
    const seen = new Set<string>();
    const nodes = rawNodes.map((rawNode) => {
        const node = asObject(rawNode, 'snapshot node');
        hasExactKeys(node, ['id', 'kind', 'title_en'], 'snapshot node');
        const id = asText(node['id'], 'node id');
        if (!RELEASE_NODE_ID.test(id)) throw new ReleaseError('bad_file', 'A node id breaks the release id grammar.');
        if (seen.has(id)) throw new ReleaseError('bad_file', `The snapshot holds the node id ${id} twice.`);
        seen.add(id);
        const kind = asText(node['kind'], 'node kind');
        const titleEn = asText(node['title_en'], 'node title', true);
        return { id, kind, title_en: titleEn };
    });
    return {
        schema: 1,
        label,
        source: {
            knowledge_space_file: knowledgeSpaceFile,
            knowledge_space_sha256: knowledgeSpaceSha256,
            source_commit: sourceCommit,
            release_date: releaseDate,
        },
        nodes,
    };
}

/**
 * Loads a snapshot file.
 * @param file The path of the snapshot file.
 * @returns The snapshot of the file.
 */
export function loadSnapshot(file: string): ReleaseSnapshot {
    const text = readTextFile(file, 'snapshot');
    if (THAI_CHARACTER.test(text)) throw new ReleaseError('bad_file', 'The snapshot holds a Thai character.');
    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch {
        throw new ReleaseError('bad_file', 'The snapshot file is not JSON.');
    }
    return readSnapshotValue(raw);
}

/**
 * Checks one node id against a snapshot.
 * @param snapshot The snapshot to search.
 * @param id The node id to check.
 * @returns The kind of the node, or the reason why the id fails.
 */
export function checkNodeId(snapshot: ReleaseSnapshot, id: string): NodeIdCheck {
    const node = snapshot.nodes.find((entry) => entry.id === id);
    if (!node) {
        return { ok: false, reason: 'unknown_id', message: `The snapshot holds no node id ${id}.` };
    }
    if (!([...RELEASE_ALLOWED_KINDS] as string[]).includes(node.kind)) {
        return {
            ok: false,
            reason: 'kind_not_allowed',
            message: `The node id ${id} has a kind that a lesson may not tag.`,
        };
    }
    return { ok: true, kind: node.kind };
}

/**
 * Checks whether a snapshot lists a node id that a lesson may tag.
 * @param snapshot The snapshot to search.
 * @param id The node id to check.
 * @returns True when the id is listed and its kind is allowed.
 */
export function isReleaseNodeId(snapshot: ReleaseSnapshot, id: string): boolean {
    return checkNodeId(snapshot, id).ok;
}

/**
 * Verifies a snapshot against a release folder.
 * @param releaseDir The folder of the release.
 * @param snapshot The snapshot to verify.
 * @returns The comparison of the label, the sha256, and the node ids.
 */
export function verifyAgainstRelease(releaseDir: string, snapshot: ReleaseSnapshot): ReleaseVerification {
    const release = readRelease(releaseDir);
    const expectedSha256 = snapshot.source.knowledge_space_sha256;
    const actualSha256 = release.knowledgeSha256;
    const shaMatch = expectedSha256 === actualSha256;
    const releasePairs = release.nodes.map((node) => `${node.id}|${node.kind}`);
    const snapshotPairs = snapshot.nodes.map((node) => `${node.id}|${node.kind}`);
    const releaseSet = new Set(releasePairs);
    const snapshotSet = new Set(snapshotPairs);
    const missing = releasePairs.filter((pair) => !snapshotSet.has(pair));
    const extra = snapshotPairs.filter((pair) => !releaseSet.has(pair));
    const idsMatch = missing.length === 0 && extra.length === 0;
    const label = readLabelAgreement(release, snapshot.label);
    const problems: string[] = [];
    if (!shaMatch) problems.push('sha256');
    if (!idsMatch) problems.push('ids');
    if (!label.match) problems.push('label');
    return {
        ok: shaMatch && idsMatch && label.match,
        label,
        sha256: { expected: expectedSha256, actual: actualSha256, match: shaMatch },
        ids: {
            expected: releasePairs.length,
            actual: snapshotPairs.length,
            match: idsMatch,
            missing,
            extra,
        },
        problems,
    };
}

/**
 * Builds a snapshot from a release folder.
 * @param releaseDir The folder of the release.
 * @returns The snapshot of the release folder.
 */
export function buildSnapshot(releaseDir: string): ReleaseSnapshot {
    const release = readRelease(releaseDir);
    const label = readLabelAgreement(release, release.label);
    if (!label.match) {
        throw new ReleaseError(
            'bad_data',
            'The release labels of the id map, the source notice and the folder do not agree.',
            'label_mismatch',
        );
    }
    const seen = new Set<string>();
    const nodes = release.nodes.map((node) => {
        if (THAI_CHARACTER.test(node.title)) {
            throw new ReleaseError('bad_data', 'A release title holds a Thai character.', 'thai_title');
        }
        if (seen.has(node.id)) {
            throw new ReleaseError('bad_data', `The release holds the node id ${node.id} twice.`, 'duplicate_node_id');
        }
        seen.add(node.id);
        return { id: node.id, kind: node.kind, title_en: node.title };
    });
    return {
        schema: 1,
        label: release.label,
        source: {
            knowledge_space_file: release.knowledgeFileName,
            knowledge_space_sha256: release.knowledgeSha256,
            source_commit: release.sourceCommit,
            release_date: release.releaseDate,
        },
        nodes,
    };
}
