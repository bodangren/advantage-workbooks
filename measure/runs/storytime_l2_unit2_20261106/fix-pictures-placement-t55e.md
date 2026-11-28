# Fix pictures placement, Task 5.5e 2026-11-29 (Forge r2 and r3)

Track `storytime_l2_unit2_20261106`. Script: `measure/runs/storytime_l2_unit2_20261106/t55e-place.py`; its output: `t55e-place.txt`. Same method as `fix-pictures-placement.md` (the picture folder `content/storytime/l2/print/pictures/` and its `manifest.json` are git-ignored; each placed row gets a version 2 candidate and `selectedVersion` 2).

## Forge delivery check

- r2 (`~/Desktop/handoff/storytime-l2u2-audit-fix-pictures-r2-2026-11-28/results/`, 14 line art files, spend 0.14 USD) and r3 (`.../storytime-l2u2-audit-fix-pictures-r3-2026-11-29/results/`, 6 files, spend 0.07 USD): every file equals the SHA-256 of its `manifest.json` (20 of 20). The first request folder also checks (28 of 28 entries listed there). Total of r2 and r3: 0.21 USD. Unit 2 fix total 0.48 USD of the 0.75 USD stop (first request 0.27 USD).
- `sha256sum -c MANIFEST.txt` in the r2 and r3 request folders: all OK.

## Rows placed (3)

| Row | Audit finding | Source of the new files |
|---|---|---|
| `l2-w10-story-page-put-on-your-skirt` | m-4 a | r3, `-v2.png` and `-line-v2.png` |
| `l2-w11-story-page-where-is-sam-under-the-table` | m-4 b | r3, `-v2.png` and `-line-v2.png` |
| `l2-w11-card-elbow` | M-5 (elbow) | color: first request `u2fix-card-elbow-v1.png`; line art: r2 `u2fix-card-elbow-line-v1.png` |

Old and new SHA-256 (color and line art):

- skirt color `1ed22db063508784e1ba393c261e75372697d6f25df756d8520851ad85c3d406` (old `e5e4198752b343128fda673547141a15f7ad594926d399447bdb6c71bc908174`); line `4f235aa711de2a278fe5c30fc057e4884eaeeaebdf2209aafff7d9b03366c002` (old `a75fcecd600fa6fb32882f55e582d2c50220a31cc219b56d68147765c84c2f10`).
- under the table color `6e0aef36fb306295fc2fdce50e88fd821821666858ed93010a7e39878dbb9b9f` (old `fcfd63649dfb578aa7853e3faac3e7a9ffea884332d650949221da38c0a7acdc`); line `d4eaa38f9c254b734df9980d5a323e376d5ded5063761232638b98bae95ddf56` (old `26fa338aa739d3dbed3a9ebc7622f41c51e52e782ff1e7258dcb3fd99eeba95f`).
- elbow color `788e0528933f2dd357dde7d67b8cab1fe89df5ccd8e50d374eaee69e5d7304c2` (old `a31b84f6b76693674f9feec15e9b1425dfb2c2dffd19f3fed88dc07d11090631`); line `31b7592a40f64b62131a22c1a16169aca1dba6689953963334a376f37a9561b1` (old `346617b8beddf1b67c118a1065eb5323acab10b48bb99bbc880b0db72697d688`).
- Manifest before `0abd887281b4f2b44c486ab5fa15115509115f62e462e4ed871b2105980be1f8` (backup `~/Desktop/print-ready/storytime/l2-print-pictures-manifest-before-u2-t55e-2026-11-29.json`); after `accb058790f4bd6386042164f2551b467c5062840852974cf952278fe169d5f2`. Only these 3 jobs changed. The 456 other jobs and the `batches` equal the backup.

## Not placed: the 13 card words with no card row, and the face card (blocked)

Words: hand, leg, man, pan, hen, top, tag, peg, plane, box, bike, truck, chair, and face. Forge delivered color and line art for each (14 + 1 files of line art; color in the first request and r3). The card kit cannot print them with the current contracts:

- A card prints the color file of a matched row of the picture list. These words match a story page or a check row (case a or b of the PM rule), and a unit 1 row for hand, leg, man, pan, top, and face. A row of another unit or a book page must keep its picture.
- A new card row in `u2/pictures.json` breaks committed tests: `storytime-unit2-phase4.test.ts` (F1: 229 rows, 36 card rows, list equals `drafts/l2/print/pictures-u2.json`; F2: 36 card ids), `storytime-unit2-r5.test.ts` (193 book rows and 36 card rows), and `storytime-unit2-scope.test.ts` (36 entries).
- The card fix table of Task 5.5d (`u2/card-picture-fix.json`) already maps a card word to a replacement file. A test pins it to one word: `storytime-unit2-ten-card.test.ts` line 96, `expect(Object.keys(table)).toEqual(['ten'])`.
- Both ways need a Red change first. The files stay in the Forge folders.
