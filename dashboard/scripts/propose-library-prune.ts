import fs from 'fs';
import path from 'path';

/** One student-use count triple of a legacy article. */
export interface PruneArticleUse {
  progress: number;
  assignments: number;
  activityLogs: number;
}

/** One legacy article of an exported inventory. No passage is read or kept. */
export interface PruneArticle {
  id: string;
  raLevel: number;
  cefrLevel: string;
  title: string;
  type: string;
  genre: string;
  subGenre?: string;
  published?: boolean;
  approved?: boolean;
  draft?: boolean;
  createdAt?: string;
  updatedAt?: string;
  words?: number;
  printed?: boolean;
  use?: PruneArticleUse;
}

/** The exported article list that a person or the PM supplies. */
export interface PruneInput {
  source: string;
  articles: PruneArticle[];
}

/** The source paths, similarity groups, and package ids of one run. */
export interface ProposePruneOptions {
  generatedFrom: string[];
  groups: { keep: string; articles: { id: string; [key: string]: unknown }[] }[];
  packageIds: string[];
}

/** One keep or hide candidate of the proposal. */
export interface PruneItem {
  id: string;
  raLevel: number;
  title: string;
  reason: string;
}

/** The read-only proposal. It names candidates and hides nothing. */
export interface PruneProposal {
  source: string;
  generatedFrom: string[];
  levelsSeen: number[];
  levelsNotSeen: number[];
  keep: PruneItem[];
  hide: PruneItem[];
  counts: { keep: number; hide: number; total: number };
  rule: string;
}

/** The legacy levels the inventory can cover. */
const ALL_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The keep rule in plain words. */
const RULE = 'Keep an article when it is printed, in use, a group keep, referred by a package, or has no use data. Hide an unused article similar to a kept one. This proposal hides nothing before approval.';

/** The command-line help text. */
const USAGE = `Proposes a legacy library prune list. Reads files only and writes only the --out path.

Usage: npx tsx scripts/propose-library-prune.ts --input <article-list.json> --out <proposal.json> [options]

  --input <path>     the exported article list (required)
  --out <path>       the proposal file to write (required)
  --groups <path>    a similarity group file; repeat the flag for more files
  --packages <path>  a JSON array of article ids referred to by packages`;

/** The verdict of one article. */
interface Verdict {
  keep: boolean;
  reason: string;
}

/** The value of the first occurrence of a flag, if present. */
function optionValue(argv: string[], flag: string): string | undefined {
  const index = argv.indexOf(flag);
  return index === -1 ? undefined : argv[index + 1];
}

/** The values of every occurrence of a repeatable flag. */
function optionValues(argv: string[], flag: string): string[] {
  const values: string[] = [];
  for (let index = 0; index < argv.length; index++) {
    if (argv[index] === flag && argv[index + 1] !== undefined) values.push(argv[index + 1]);
  }
  return values;
}

/** The keep or hide verdict of one article under the keep rules. */
function decide(
  article: PruneArticle,
  keepIds: ReadonlySet<string>,
  packageIds: ReadonlySet<string>,
  groupKeepById: ReadonlyMap<string, string>,
  inputIds: ReadonlySet<string>,
): Verdict {
  if (article.draft === true || article.published === false) return { keep: true, reason: 'already not shown' };
  if (article.printed === true) return { keep: true, reason: 'printed' };
  const use = article.use;
  if (use && (use.progress > 0 || use.assignments > 0 || use.activityLogs > 0)) {
    return { keep: true, reason: 'in use' };
  }
  if (!use) return { keep: true, reason: 'no use data: kept' };
  if (keepIds.has(article.id)) return { keep: true, reason: 'group keep' };
  if (packageIds.has(article.id)) return { keep: true, reason: 'referred by package' };
  const groupKeep = groupKeepById.get(article.id);
  if (groupKeep === undefined || !inputIds.has(groupKeep)) return { keep: true, reason: 'no group: kept' };
  return { keep: false, reason: `similar to ${groupKeep}` };
}

/**
 * Builds a read-only prune proposal from an exported article list.
 * @param input The exported article list supplied by the caller.
 * @param options The source paths, similarity groups, and package ids of the run.
 * @returns The keep and hide candidates with a reason for each, and the counts.
 */
export function proposePrune(input: PruneInput, options: ProposePruneOptions): PruneProposal {
  const keepIds = new Set<string>();
  const groupKeepById = new Map<string, string>();
  for (const group of options.groups ?? []) {
    keepIds.add(group.keep);
    for (const member of group.articles ?? []) groupKeepById.set(member.id, group.keep);
  }
  const packageIds = new Set<string>(options.packageIds ?? []);
  const inputIds = new Set(input.articles.map((article) => article.id));

  const keep: PruneItem[] = [];
  const hide: PruneItem[] = [];
  for (const article of input.articles) {
    const verdict = decide(article, keepIds, packageIds, groupKeepById, inputIds);
    const item: PruneItem = {
      id: article.id,
      raLevel: article.raLevel,
      title: article.title,
      reason: verdict.reason,
    };
    (verdict.keep ? keep : hide).push(item);
  }

  const byLevelThenId = (a: PruneItem, b: PruneItem): number => a.raLevel - b.raLevel || a.id.localeCompare(b.id);
  keep.sort(byLevelThenId);
  hide.sort(byLevelThenId);

  const seen = new Set(input.articles.map((article) => article.raLevel));
  const levelsSeen = [...seen].sort((a, b) => a - b);
  const levelsNotSeen = ALL_LEVELS.filter((level) => !seen.has(level));

  return {
    source: input.source,
    generatedFrom: [...(options.generatedFrom ?? [])],
    levelsSeen,
    levelsNotSeen,
    keep,
    hide,
    counts: { keep: keep.length, hide: hide.length, total: input.articles.length },
    rule: RULE,
  };
}

/**
 * Runs the prune proposal command line. Only the --out path is written.
 * @param argv The command line without the script name.
 * @returns Zero on success, and two when an option or an input file fails.
 */
export function main(argv: string[]): number {
  const inputPath = optionValue(argv, '--input');
  const outPath = optionValue(argv, '--out');
  if (inputPath === undefined || outPath === undefined) {
    console.error(USAGE);
    return 2;
  }
  const groupPaths = optionValues(argv, '--groups');
  const packagesPath = optionValue(argv, '--packages');

  const sourcePath = path.resolve(inputPath);
  if (!fs.existsSync(sourcePath)) {
    console.error(`input file not found: ${inputPath}`);
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(sourcePath, 'utf8')) as PruneInput;

  const groups: ProposePruneOptions['groups'] = [];
  for (const groupPath of groupPaths) {
    const resolved = path.resolve(groupPath);
    if (!fs.existsSync(resolved)) {
      console.error(`groups file not found: ${groupPath}`);
      return 2;
    }
    const file = JSON.parse(fs.readFileSync(resolved, 'utf8')) as { groups?: ProposePruneOptions['groups'] };
    groups.push(...(file.groups ?? []));
  }

  const packageIds: string[] = [];
  if (packagesPath !== undefined) {
    const resolved = path.resolve(packagesPath);
    if (!fs.existsSync(resolved)) {
      console.error(`packages file not found: ${packagesPath}`);
      return 2;
    }
    packageIds.push(...(JSON.parse(fs.readFileSync(resolved, 'utf8')) as string[]));
  }

  const generatedFrom = [inputPath, ...groupPaths, ...(packagesPath === undefined ? [] : [packagesPath])];
  const proposal = proposePrune(input, { generatedFrom, groups, packageIds });
  fs.writeFileSync(path.resolve(outPath), `${JSON.stringify(proposal, null, 2)}\n`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  process.exitCode = main(process.argv.slice(2));
}
