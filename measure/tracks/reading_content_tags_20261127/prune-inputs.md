# Prune inputs: Task 4.1

Track `reading_content_tags_20261127`, Phase 4. English only. Read only look on 2026-11-28. No database was opened. No credential was used. No file outside this notes file was written.

## Answer first

- An exported article list file exists. Two files hold the legacy Primary library as metadata, with no passage.
- Both files are in `docs/content-plans/data/`. They cover levels 1 to 4 and levels 5 to 9 only.
- No export of the whole library (all levels) exists. No CSV or JSON Article export was found under `~/Desktop` for the legacy Primary database.
- Task 4.3 can use the two files as the default input. A person can supply a newer export in the same shape.

## Inputs

All paths are relative to `/home/daniebo/Desktop` unless a repository name is given.

| # | Path | Size (bytes) | sha256 |
|---|---|---|---|
| 1 | `mastery-advantage/english/cefr-vocabulary/cefr-vocabulary-knowledge-space.json` | 13884176 | `4fee1cd407d86dd6c959d107e325d4918acad17984b1f23c312f76059dca3f8c` |
| 2 | `mastery-advantage/english/cefr-vocabulary/data/cambridge-vocabulary-inventory.json` | 1540694 | `170eac334625f5fe4397b364d39f489228d98a414a7bb6c97c4a773fddb98470` |
| 3 | `mastery-advantage/english/gse-to-primary-advantage.csv` | 346 | `4c19248fec5f1183d3a7395ef9e53eecd3ad2d3810c5c275a188252c8736f095` |
| 4 | `mastery-advantage/english/reading-levels/reading-objectives-l1-6.json` | 122712 | `3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987` |
| 5 | `Workbooks/docs/content-plans/data/reading-objectives-l1-6.snapshot.json` | 122712 | `3535bb2b307f025c85376526c48b19359813b18b6cfecdb7766108c9bda6d987` |
| 6 | `Workbooks/docs/content-plans/data/legacy-levels-1-4-2026-10-02.json` | 101211 | `ae5387df32dec08be49a8e1d42990320e2d8b2895b629f9b72f8fb13b00b31df` |
| 7 | `Workbooks/docs/content-plans/data/legacy-levels-5-9-2026-10-08.json` | 139171 | `7e07f843b5ccc439701f2da39d0a44502853785f59e1ea0decac513e85b0799a` |
| 8 | `Workbooks/docs/content-plans/data/duplicates-levels-1-4.json` | 308261 | `a5ab0dc0c018ccc7899a1af3cba42ea41e6182de8c211da431a83f3c079f0c56` |
| 9 | `Workbooks/docs/content-plans/data/duplicates-levels-5-9.json` | 515094 | `1df3f1ec6fdfbe6869f6ed0cce70530e365324c1e5315b42300deb621c949466` |
| 10 | `Workbooks/docs/content-plans/data/rebuild-map-levels-5-9.json` | 39495 | `d93bda9dfe5c1626a95f7f92d9705d9d8d5773ceab4b855eba0725b8965de8ab` |

## 1. Vocabulary graph (input 1)

- Top-level keys: `nodes` (3848) and `edges` (18065).
- Node fields: `id`, `kind`, `title`, `domain`, `description`, `sourceRefs`, `reviewStatus`, `metadata`.
- Node kinds: `skill` 3769, `content_group` 73, `standard` 5, `domain` 1. Every node has `reviewStatus` `draft` and domain `english.vocabulary`.
- Skill node `metadata` keys: `lexicalForm`, `normalizedForm`, `matchForms`, `sourceNormalizedForm`, `partsOfSpeech`, `cefr`, `cefrAlignments`, `examAlignments`, `modality`, `lexicalUnit`.
- `cefr` values on skill nodes: `b1` 1577, `a2` 1299, `pre-a1` 495, `a1` 398.
- `examAlignments` values: `b1-preliminary-for-schools` 3060, `a2-key-for-schools` 1684, `a2-flyers` 513, `pre-a1-starters` 495, `a1-movers` 399.
- Edge types: `contains` 10536, `aligned_to_standard` 5821, `supports` 1708.
- The graph has 0 Thai characters.
- What it gives the prune script: a word-to-level lookup (by `normalizedForm` and `matchForms`). It does not list articles. It is an optional input.
- Input 2 is the Cambridge Starters, Movers, and Flyers list inventory behind the exam alignments. Not read further.

## 2. GSE-to-level map and the adult key (inputs 3, 4, 5)

- Input 3 has the columns `gse`, `pa_level`. It has 61 rows: `gse` 10 to 70, `pa_level` 1 to 14. GSE 10 to 13 gives level 1. GSE 14 to 17 gives level 2. GSE 18 to 21 gives level 3. GSE 22 to 23 gives level 4.
- Input 4 is the published Reading key. Top-level keys: `schemaVersion` (`reading-objectives-l1-6.v1`), `sources` (`gseGraph`, `gseAll`, `workbooksKeys`), `rows`.
- Row fields: `id`, `nodeId`, `gse`, `band`, `skill`, `audience`, `groupId`, `titleEn`, `titleTh`.
- 258 rows: `R` 145, `AR` 48, `AL` 65. `gse` 22 to 42. Band `A1` 94, `A2` 164. Skill `Reading` 193, `Listening` 65. Audience `young` 145, `adult` 113.
- The fields that give level are `gse` and `band`. The key has no article field.
- Change since Task 1.1: the sha256 was `93293897...a67e` (88196 bytes). It is now `3535bb2b...d987` (122712 bytes). `titleTh` is now set in 258 rows (Mastery commit `1964725`). The file now holds Thai text. This track did not print it.
- Input 5, the committed snapshot of this repository: the snapshot adopted the approved Thai titles on 2026-11-28 (Phase 5, Task 5.2). It is now a byte copy of the published file (sha256 `3535bb2b...d987`).
- The key is not needed to choose which article to keep. The legacy articles sit at levels 1 to 9. The key starts at GSE 22.

## 3. `docs/content-plans/data/*` (23 files)

All 16 JSON files have 0 Thai characters. The 7 text and Markdown files were not scanned.

| File | Purpose | Level or article fields |
|---|---|---|
| `a0-objective-key.json`, `a1-objective-key.json`, `a2-objective-key.json` | Old objective keys per band (52, 86, 162 objectives) | `id`, `node`, `gse`, `skill`, `text` |
| `a0-tagging-2026-09-30.json` | A0 workbook tagging audit | `objectives`, `lessons` (`genre`, `article_type`, `words`, `duplicate_of`), `vocabulary` |
| `availability-*.json` (6 files) | Which objectives and words each package can teach | `generatedAt`, `method`, `packages` |
| `bank-8-a2key-from.txt`, `bank-9-a2key-from.txt`, `a2-key-words.md`, `yle-*-words.md`, `grammar-levels-5-9.md` | Word lists and notes for levels 5 to 9 | not data tables |
| `legacy-levels-1-4-2026-10-02.json` | Inventory of the legacy library, levels 1 to 4 | see section 4 |
| `legacy-levels-5-9-2026-10-08.json` | Inventory of the legacy library, levels 5 to 9 | see section 4 |
| `duplicates-levels-1-4.json`, `duplicates-levels-5-9.json` | Similarity groups, one `keep` per group | `level`, `keep`, `articles` |
| `rebuild-map-levels-5-9.json` | Which kept old id maps to which new package | `levels`, `map`, `newIds` |
| `reading-objectives-l1-6.snapshot.json` | Published Reading key, with the approved Thai titles | see section 2 |

## 4. Exported article lists (inputs 6 to 9)

- Input 6: 300 articles, `raLevel` 1 to 4 (1: 64, 2: 56, 3: 173, 4: 7), 28 printed, `cefrLevel` `A0-`, `A0`, `A0+`, `A1-`. Source text in the file: read-only production inventory of 2026-10-02, made by `dashboard/scripts/inventory-legacy.ts`.
- Input 7: 271 articles, `raLevel` 5 to 9 (5: 92, 6: 88, 7: 4, 8: 38, 9: 49). All published, 14 approved, 0 draft. Source: the legacy production export of 2026-10-07, copy `primary_legacy_20261008`.
- Fields of input 6: `id`, `raLevel`, `cefrLevel`, `title`, `type`, `genre`, `createdAt`, `words`, `printed`, `use`.
- Fields of input 7: `id`, `raLevel`, `cefrLevel`, `title`, `type`, `genre`, `subGenre`, `published`, `approved`, `draft`, `createdAt`, `updatedAt`, `words`, `questions`, `use`.
- `use` is `{ progress, assignments, activityLogs }`, counts of rows that hang on the article. In input 6, 250 of 300 articles have all three at 0. In input 7, 245 of 271 have all three at 0.
- The two files have no passage and no student data. An `id` is a legacy `cuid`. Inputs 6 and 7 have 300 and 271 unique ids.
- Inputs 8 and 9 are produced by `dashboard/scripts/plan-dedup.ts`. Input 8: 179 groups, level targets `{1: 50, 2: 50, 3: 100, 4: 50}`. Input 9: 229 groups (level 5: 50, 6: 88, 7: 4, 8: 38, 9: 49), level targets `{5: 50, 6: 100, 7: 100, 8: 150, 9: 150}`.
- Group fields: `level`, `keep` (an article id), `articles` (`id`, `title`, `type`, `genre`, `approved`, `createdAt`, `words`, `use`, `summary`, `passage`). The groups hold English passage text.
- The existing dedup rule, quoted from `docs/content-plans/level-plans/duplicates-levels-5-9.md`: keep the article with the most student use, then approved, then newest.
- Other article files on the Desktop: `reading-advantage/data/articles-CEFR*.csv` and `articles.json` come from the older Reading Advantage app. They hold texts by source level (`B1` and others), not Primary articles. They do not fit this task and were not used.
- `reading-advantage-monorepo/docs/primary-book-editions.md` has no article list. It states the rule: keep old articles and their history, and share no article row between editions.

## Expected shape of an exported article list (for Task 4.3)

A person or the PM supplies a JSON file with the same shape as input 7. The script never opens a database.

1. Top level: `{ "source": string, "articles": [ ... ] }`.
2. Required per article: `id` (string, unique), `raLevel` (integer), `cefrLevel` (string), `title` (string), `type` (`fiction` or `nonfiction`), `genre` (string).
3. Optional: `subGenre`, `published`, `approved`, `draft` (booleans), `createdAt`, `updatedAt`, `words` (integer), `printed` (boolean).
4. Optional `use`: `{ progress, assignments, activityLogs }`, integers. A missing `use` means unknown, not zero.
5. These map to the legacy `Article` model: `id`, `type`, `genre`, `subGenre`, `title`, `cefrLevel`, `raLevel`, `createdAt`, `updatedAt`, `isApproved`, `isDraft`, `isPublished`. Counts come from `user_lesson_progress`, `assignments`, and `article_activity_logs`.
6. No `passage`, no student id, no credential in the file.

## Proposed rules (plain words, no new thresholds)

Keep an article when any of these is true:

- It is printed (`printed` true).
- It has any student use: `progress`, `assignments`, or `activityLogs` is more than 0.
- It is the `keep` id of a similarity group in input 8 or 9.
- A committed package refers to it by id (`db.legacy.articleId` or `meta.replaces`). The package list is an optional second input.

Propose to hide an article only when all of these are true:

- It is not printed and has no student use (all `use` counts are 0, and `use` is present).
- It is in a similarity group and is not the `keep` of that group.
- It is not referred to by a committed package.

Reasons written for each item: `printed`, `in use`, `group keep`, `referred by package`, `similar to <keep id>`, or `no use data: kept`.

- An article with no `use` data is kept, because nothing proves it is unused.
- An article that is in no similarity group is kept, because the proposal has no evidence against it.
- A draft or unpublished article is not hidden by this script. It gets the reason `already not shown`.
- The vocabulary graph and the GSE map are not used for the keep or hide choice. Level comes from the legacy `raLevel` and `cefrLevel`. The lexical profile job (FR-4.3) runs on the articles that stay.
- The script writes only `prune-proposal.json`. Nothing is hidden before Daniel approves it (deletion gate, Task 4.4).

## Questions for the PM

1. Is the default input two files (inputs 6 and 7, with the group files 8 and 9) enough? Default: yes. A fresh export of all levels replaces them when a person supplies it.
2. Does the proposal cover levels above 9? No file lists them. Default: the script handles only the levels that the input file holds and records the levels it did not see.
3. Should the group files (inputs 8 and 9) be a required second input? Default: yes, optional flag `--groups`. Without it, no article is a hide candidate, because the script has no similarity data.
4. Should the script use the vocabulary graph to profile each article? Default: no. This is the later lexical job on what stays (FR-4.3).
5. Should a committed package that names a legacy article id keep that article? Default: yes. The script reads package ids by path with a flag `--packages`, and prints no title.
6. Are the level targets in inputs 8 and 9 the final shelf size? Default: they are context only. The script does not cut a group below one kept article.
