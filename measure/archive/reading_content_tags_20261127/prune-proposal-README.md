# Prune proposal of the legacy library

Track `reading_content_tags_20261127`, Task 4.3 output. Made on 2026-11-28.

## What the file is

`prune-proposal.json` lists the old Primary library articles of levels 1 to 9. Each article is either a keep or a hide candidate, with a reason. The file holds only the id, the level, the English title, and the reason. It holds no passage and no student id.

**Nothing is hidden before Daniel approves.** The file only names candidates. Hiding is a separate step that needs Daniel's deletion decision (Task 4.4).

## Counts

| Levels | Keep | Hide | Total |
|---|---|---|---|
| 1 to 4 | 209 | 91 | 300 |
| 5 to 9 | 230 | 41 | 271 |
| 1 to 9 | 439 | 132 | 571 |

These counts equal the dry runs of the Green role (1 to 4: keep 209, hide 91, total 300; 5 to 9: keep 230, hide 41, total 271). The combined total is 571.

| Level | Keep | Hide |
|---|---|---|
| 1 | 50 | 14 |
| 2 | 50 | 6 |
| 3 | 102 | 71 |
| 4 | 7 | 0 |
| 5 | 51 | 41 |
| 6 | 88 | 0 |
| 7 | 4 | 0 |
| 8 | 38 | 0 |
| 9 | 49 | 0 |

`levelsSeen` is 1 to 9. `levelsNotSeen` is empty. No file lists levels above 9, so the proposal does not cover them.

Reasons of the 571 articles: group keep 350, similar to a kept article 132, in use 61, printed 28.

## The rule

Keep an article when it is printed, in use, a group keep, referred by a package, or has no use data. Hide an unused article similar to a kept one. This proposal hides nothing before approval.

The run for this file used the package list `package-article-ids.json`: 250 unique legacy article ids that committed lesson packages refer to. The extractor (commit a9d336ff) read 874 JSON files under `content/primary`, of which 800 are packages. It collected only `meta.replaces`, `meta.printed.articleId`, `db.legacy.articleId`, and `locales.articleId`. It skips `db.new.articleId`, which is an id of the new build, not a legacy article.

Package check result: 206 of the 250 ids are in the 571-article inventory. All 206 were already kept by another rule (145 group keep, 33 in use, 28 printed). 0 of the earlier 132 hide candidates are referred by a package. The hide list is the same as the list of the first run, so the counts did not change. The other 44 ids are not in the inventory (it covers 571 articles).

## Inputs and output (sha256)

| File | sha256 |
|---|---|
| `docs/content-plans/data/legacy-levels-1-4-2026-10-02.json` | `ae5387df32dec08be49a8e1d42990320e2d8b2895b629f9b72f8fb13b00b31df` |
| `docs/content-plans/data/legacy-levels-5-9-2026-10-08.json` | `7e07f843b5ccc439701f2da39d0a44502853785f59e1ea0decac513e85b0799a` |
| `docs/content-plans/data/duplicates-levels-1-4.json` | `a5ab0dc0c018ccc7899a1af3cba42ea41e6182de8c211da431a83f3c079f0c56` |
| `docs/content-plans/data/duplicates-levels-5-9.json` | `1df3f1ec6fdfbe6869f6ed0cce70530e365324c1e5315b42300deb621c949466` |
| `measure/tracks/reading_content_tags_20261127/extract-package-article-ids.mjs` (commit a9d336ff) | `6baba3326e46ab6aef88a588616827e56c602cd332c3ab24746183019c00871b` |
| package ids `/home/daniebo/.cache/p4-coder/package-article-ids.json` (250 ids) | `05f084ac54633446cf38df9e6b9df236f6d49d1788ab595910b7b8f3873412c9` |
| `measure/tracks/reading_content_tags_20261127/merge-prune-inputs.mjs` | `2bcfe3fd72c778e05779f724cd0e028e91b97d7b19d7ebafceff6057791d6542` |
| `dashboard/scripts/propose-library-prune.ts` (commit 03bce81b) | `b184b0896c4a7af6916aa5d4239224c6164c3067fc2a27be0f2c0435c56e3ced` |
| merged input `/home/daniebo/.cache/p4-coder/merged-export.json` | `e57a40048baa90c1853ffcbf2ce74403a8c07e9e0d93ec13c870781863b74a52` |
| merged groups `/home/daniebo/.cache/p4-coder/merged-groups.json` | `70c491b6f91a67612930c62cd5ea22db3c299b6a013731b65431b4a116dd5ef0` |
| output `measure/tracks/reading_content_tags_20261127/prune-proposal.json` | `05db29c34715eb18c3c45088610ab735b640742dae6567ee2d8a779442a4531b` |

## How to reproduce

The script takes one `--input` file and repeated `--groups` flags. The merge script joins the two inventory files and the two group files first. Run from the repository root:

```
node measure/tracks/reading_content_tags_20261127/merge-prune-inputs.mjs /home/daniebo/.cache/p4-coder
node measure/tracks/reading_content_tags_20261127/extract-package-article-ids.mjs /home/daniebo/.cache/p4-coder/package-article-ids.json
cd dashboard
npx tsx scripts/propose-library-prune.ts \
  --input /home/daniebo/.cache/p4-coder/merged-export.json \
  --groups /home/daniebo/.cache/p4-coder/merged-groups.json \
  --packages /home/daniebo/.cache/p4-coder/package-article-ids.json \
  --out ../measure/tracks/reading_content_tags_20261127/prune-proposal.json
```

Two runs give identical bytes. The `generatedFrom` field of the output names the two merged files and the package ids file in the cache folder. The extractor prints only counts, and its output has 0 Thai characters.

## Checks made

- Two runs gave identical bytes (`cmp` exit 0).
- The output has 571 unique ids. Each item has only `id`, `raLevel`, `title`, and `reason`.
- The output has 0 Thai characters.
- The counts equal the Green dry runs.
- The package check (250 ids) moved 0 of the 132 hide candidates to keep.

## Debts of this proposal

- The packages extractor reads 4 fields and skips `db.new.articleId`.
- The prune script takes one `--input`, so levels 1 to 9 need the merge script.
- The `meta.program` default is written on the next save (a nit of Phase 2, F3).
