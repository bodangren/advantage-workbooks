import fs from 'node:fs';
import {
    RELEASE_ALLOWED_KINDS,
    ReleaseError,
    buildSnapshot,
    checkNodeId,
    verifyAgainstRelease,
} from '../science/release';
import type {
    NodeIdCheck,
    ReleaseErrorKind,
    ReleaseLabelAgreement,
    ReleaseNode,
    ReleaseSnapshot,
    ReleaseSource,
    ReleaseVerification,
} from '../science/release';

/**
 * The Math release module reuses the generic helpers of `lib/science/release.ts` by import.
 * It changes no file of `lib/science/`. Only the node id grammar of a Math snapshot is its own,
 * because the Science grammar starts with `sci` and the Math grammar starts with `math`.
 */

export { ReleaseError, buildSnapshot, checkNodeId, verifyAgainstRelease };

/** The node kinds that a Math lesson may tag. */
export const MATH_ALLOWED_KINDS = RELEASE_ALLOWED_KINDS;

/** One node of a Math release snapshot. */
export type MathReleaseNode = ReleaseNode;

/** The source pins of a Math release snapshot. */
export type MathReleaseSource = ReleaseSource;

/** A snapshot of one Math release. */
export type MathReleaseSnapshot = ReleaseSnapshot;

/** The reason why a release or snapshot file cannot be used. */
export type MathReleaseErrorKind = ReleaseErrorKind;

/** The result of checking one node id against a snapshot. */
export type MathNodeIdCheck = NodeIdCheck;

/** The label sources of one release, and whether they agree. */
export type MathReleaseLabelAgreement = ReleaseLabelAgreement;

/** The result of verifying a snapshot against a release folder. */
export type MathReleaseVerification = ReleaseVerification;

/** A Thai character: the Thai block runs from U+0E00 to U+0E7F. */
const THAI_CHARACTER = /[\u0E00-\u{0E7F}]/u;

/** A sha256 value: 64 lowercase hex characters. */
const SHA256_VALUE = /^[0-9a-f]{64}$/;

/** A Math release node id: `math` and one or more lowercase segments. */
const RELEASE_NODE_ID = /^math(\.[a-z0-9-]+)+$/;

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
 * Reads a snapshot value.
 * @param raw The parsed value of a snapshot file.
 * @returns The snapshot.
 */
function readSnapshotValue(raw: unknown): MathReleaseSnapshot {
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
 * Loads a Math snapshot file.
 * @param file The path of the snapshot file.
 * @returns The snapshot of the file.
 */
export function loadSnapshot(file: string): MathReleaseSnapshot {
    if (!fs.existsSync(file)) throw new ReleaseError('missing_file', 'The snapshot file is missing.');
    let text: string;
    try {
        text = fs.readFileSync(file, 'utf8');
    } catch {
        throw new ReleaseError('missing_file', 'The snapshot file cannot be read.');
    }
    if (THAI_CHARACTER.test(text)) throw new ReleaseError('bad_file', 'The snapshot holds a Thai character.');
    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch {
        throw new ReleaseError('bad_file', 'The snapshot file is not JSON.');
    }
    return readSnapshotValue(raw);
}
