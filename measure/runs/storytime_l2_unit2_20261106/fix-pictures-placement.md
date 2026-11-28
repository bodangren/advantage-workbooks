# Fix pictures placement, Task 5.5 fix batch 2026-11-28

Track `storytime_l2_unit2_20261106`. Source: `~/Desktop/handoff/storytime-l2u2-audit-fix-pictures-2026-11-27/results/` (28 files, 27 accepted by Forge; spend 0.27 USD of the 0.75 USD stop). Script: `measure/runs/storytime_l2_unit2_20261106/t55-fix-pictures-place.py`; its output: `t55-fix-pictures-place.txt`.

## How the pictures are placed

- The picture folder `content/storytime/l2/print/pictures/` and its `manifest.json` are git-ignored, so this record holds the SHA-256 list.
- Convention of unit 1 rows such as `l2-w06-check-row-ten`: the job of the row gets a version 2 candidate and `selectedVersion` 2. The files are named `<row id>-v2.png` and `<row id>-line-v2.png`. `resolveStorytimePictureFiles` reads that name form.
- The picture list (`u2/pictures.json`, 229 rows) and the week data do not change. The stage 1 check never reads the version of the list file name.
- Each copied file equals its SHA-256 in the Forge `manifest.json` (28 of 28 files of the Forge folder check OK).
- Manifest before: `5af520ea…6317fb6` (backup `~/Desktop/print-ready/storytime/l2-print-pictures-manifest-before-u2-fix-2026-11-28.json`). Manifest after: `0abd8872…9be1f8` (full values at the end). Only the 6 jobs below changed; the 230 unit 1 jobs and the `batches` are equal to the backup.
- Unit 1 stays byte-identical: `song.mp4` `4c88951f…`, `song-phone.mp4` `74ccefed…`, the unit 1 printer package MANIFEST `042c52e3…` (checked after the placement).

## Orchestrator decisions of 2026-11-28 (defaults)

- (a) The 2 story pages (M-2, M-3) are accepted although the Forge look judge failed rule 2: the barn, the toy box, the blocks, the duck, and the tops are the set that the row prompts ask for. Rule 2 (exactly one object) is a rule for check rows and cards. The print audit judges the pages again.
- (b) The new egg replaces the old egg for the w11 check row. The egg card reads the same row (`card-picture-match.txt`: `egg l2-w11-check-row-egg text`).
- (c) Ten: the audit (M-4) asked for the numeral 10. Neither delivered file shows a numeral (10 apples in 2 rows of 5). The current unit 2 files stay. The row goes back to Forge.
- (d) Chair: `u2fix-card-chair-v1.png`, never the rejected Forge view.
- (e) An accepted file that does not fix its finding goes into the list "back to Forge".

## The 28 files of the Forge folder

| File | SHA-256 | Disposition |
|---|---|---|
| l2-w12-story-page-dad-said-get-off-v2.png | `0d5440854f3cff83807fbab179b53302596404c76023337a8fc663a103505342` | placed: l2-w12-story-page-dad-said-get-off (color v2) |
| l2-w12-story-page-dad-said-get-off-line-v2.png | `4ae67255a281c3e9d37d3ca7028524e26844f2592b994b72d0e1e159645f72d1` | placed: l2-w12-story-page-dad-said-get-off (line v2) |
| l2-w11-story-page-pip-sat-on-top-v2.png | `54f672002985ed73a895aada6940a34beceb1e2a2c806a07eac61d24edc2dee7` | placed: l2-w11-story-page-pip-sat-on-top (color v2) |
| l2-w11-story-page-pip-sat-on-top-line-v2.png | `f8671bc584ce93e9860cd7fb0d56cb5dcac60733a326ee37f6524cb75965d58c` | placed: l2-w11-story-page-pip-sat-on-top (line v2) |
| l2-w14-check-row-foot-v2.png | `47fc6d3ba82ae23949bb69d054cc23bdfb4009809809b6be045aa59de63cef61` | placed: l2-w14-check-row-foot (color v2) |
| l2-w14-check-row-foot-line-v2.png | `084ee6487f2f5c2d409dfd30724e6886cb6febd875adf0681a5dcb68ccc9db90` | placed: l2-w14-check-row-foot (line v2) |
| l2-w13-check-row-dot-v2.png | `d0d732b5fe39c100803073665aeb4f24e409c3adaa31625185fad428749554d6` | placed: l2-w13-check-row-dot (color v2) |
| l2-w13-check-row-dot-line-v2.png | `1d0810085edb2fe648984f53a3b649c1eadc5c232217e6d513424034faa2e60e` | placed: l2-w13-check-row-dot (line v2) |
| l2-w13-check-row-mop-line-v2.png | `f0682820cdeba6df0a53f1617a2b9a299db7dac73a93c57222645a86f7803f78` | placed: l2-w13-check-row-mop (line v2; color v2 is a byte copy of color v1) |
| u2fix-card-hand-v1.png | `c681a2105d7df01423728002f57776a251d9dafd13b36aba65e8e44252793797` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-leg-v1.png | `d5ec6af0ce626bb08474af604178a315289e864558d95191ebb0a99999b0564d` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-elbow-v1.png | `788e0528933f2dd357dde7d67b8cab1fe89df5ccd8e50d374eaee69e5d7304c2` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-man-v1.png | `6087914e54e12abd4f9534a19ea4231fddb7bdc313ca8b8f6285c2bafdb31466` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-pan-v1.png | `7c1c8785d2739c93e984fa934ae2c8163baa8c790ca796a121a986115bb8eafd` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-hen-v1.png | `d559aabf74a556479b599266b36739e9c1a313349a9659c39b0dc4011433870a` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-top-v1.png | `bdecfc08aecb90a04843a2daf0f15322d46ee7a4776fbe307b1f8629cfeef88d` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-tag-v1.png | `d51b43cc006dc756d77dcf084cc32a97cda42811e56ceb34e6b35516eaf122b4` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-peg-v1.png | `43bed7af06052c0cd27f3bbc24688d8aa8acb2bdcc6a9334de26d8ad4e2d9a67` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-plane-v1.png | `adefc05f1b594c7cfcab731661e650ffd319160bbff3be80a9fe4e3cb866784d` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-box-v1.png | `7a18b63627946ac4f4f55c47eefc3188788537722b3205acbc673465d2cf96e6` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-bike-v1.png | `3db11d5277ab279aae8ceb469e2ac220a19a2234a44a35c3608d9a05d09ce77e` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-truck-v1.png | `73446604bd8c222d0cc79e3acca52e3fe79c50e45d2e01b71774f1cd824a1d76` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| l2-w11-check-row-egg-v2.png | `82d8f5562b6fb9c8f6adacafe2a145a7cb19720108463847ef23bd873aa0d3fa` | placed: l2-w11-check-row-egg (color v2) |
| l2-w11-check-row-egg-line-v2.png | `08b654f26025dffc01d23d6ec08cac65f8ff1b08c7e006ed27637d66e5eb3aee` | placed: l2-w11-check-row-egg (line v2) |
| u2fix-card-chair-v1.png | `8af99fdc425c3e977eb1c4fd69ddf5835f9fefead5cef4ee73f1fb209ab075a3` | not placed: card picture with no line art and no picture-list card row (maker or data decision; Red first) |
| u2fix-card-chair-v1-forge-view.png | `5b064cc9b979cd5ff5b7c7c160e5ec107d78430123a19f9f00ad0cdcda6d71de` | not placed: rejected by Forge (decision (d): use u2fix-card-chair-v1.png) |
| l2-w10-check-row-ten-v2.png | `20bf14cdbe6a4b9ccf20fabf1c6b3aa57674328d42159fb4596cc0799aee83d1` | not placed: decision (c), neither file shows a numeral; goes back to Forge |
| l2-w10-check-row-ten-line-v2.png | `b1ac7b830227204d3353cc3505870f5b79f10209627e9daaee1ef1b135b89f72` | not placed: decision (c), neither file shows a numeral; goes back to Forge |

## Not placed, and why

- 14 card pictures (`u2fix-card-hand`, `-leg`, `-elbow`, `-man`, `-pan`, `-hen`, `-top`, `-tag`, `-peg`, `-plane`, `-box`, `-bike`, `-truck`, `-chair`), color only. The card kit reads a picture through a `card` row of the picture list or a check row with the card word (`storytimeCardPictureRow`). A row counts only when its color file and its line-art file both resolve (`storytimeDeliveredPictures`). These 14 words have no `card` row in the list of unit 2, and Forge delivered no line art for them (`lineArt: false` in `requests.json`). Placing them needs a data change (new card rows in `u2/card-pictures.json`, a new list, and a new `pictures.md`) and either line art from Forge or a change of the delivered rule in `card-kit.ts`. A maker change needs Red first. The files stay in the Forge folder.
- The ten pair (2 files): decision (c).
- `u2fix-card-chair-v1-forge-view.png`: rejected by Forge.

## Back to Forge (one redraw request through the PM later)

- Ten (rows `l2-w10-check-row-ten`, `l2-w11-check-row-ten`; audit M-4, p24 row 3 and p42 row 3): a picture that shows the numeral 10. The delivered file is the apples of unit 1 week 6. Note: the repository already holds a numeral-10 picture (`content/storytime/l2/media/w02/family/ten.jpg`), which the line-art fix table (D1 entry of `l2-w06-check-row-ten`) uses for review 2. A table entry for the 2 unit 2 rows is the other way. Test X1a of `storytime-print-r6v2-fixes.test.ts` pins the table to exactly 5 entries, so that way needs a Red change of the test.
- Card pictures: line art for the 14 card pictures, if the delivered rule stays (see above).
- Audit m-4 (the skirt, "Where is Sam", p47 top and p30 top) and m-5 (the Read it thumbnails of p58 hen and p112 tag): Forge did not get a row for them.

## Manifest SHA-256 values

- before: `5af520eada3ecd46ec509c7ec2790c87ee0acd27f46a30e928d9bdabc6317fb6`
- after: `0abd887281b4f2b44c486ab5fa15115509115f62e462e4ed871b2105980be1f8`
