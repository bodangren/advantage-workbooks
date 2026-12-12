# Readiness of the level 5 to 9 covers without art

Date: 2026-11-28. Track: `book_covers_20261007`. Phase 4, task "Readiness without art (no spend)".
Role: Measure Jr Green. `role_base_sha`: 174e3e2fb83ac374b157a37db5cd82e83879851a.

No production code changed. No image call, no Forge, no mmx, and no Muse ran. Spend: 0 USD.

## What ran

1. A placeholder picture: 1920 × 1280 px, grey gradient, the text PLACEHOLDER, a thin line in the
   middle. Made with sharp. File: `~/.cache/covers-ready/placeholder-wide-1920x1280.png`. The
   pipeline cuts it (`cutWide`) into two pages of 943 × 1280 px, as it will cut a Muse picture.
2. Run A, the repo as it is (real data, no placeholder). `make-cover.ts <book> --front` and
   `--back`, output to `~/.cache/covers-ready/out-asis/`.
3. Run B, a scratch root. `WORKBOOKS_ROOT=~/.cache/covers-ready/root` holds a copy of the cover
   kit, `series.json`, the placeholder, and one data file per book with `"art": {"wide": ...}`.
   The scratch back text is the approved Quest 4 text (stand-in). Nothing was written to
   `content/`, `assets/`, or `~/Desktop/print-ready/`. Run B made `--front`, `--back`, and
   `--print` for each book, output to `~/.cache/covers-ready/out/`.
4. Run C, only to test the Adventure print path: the stand-in text cut to 2 can-do points and half
   the paragraph (`~/.cache/covers-ready/var-trim`), `--print` for the 8 Adventure books.
5. The existing cover tests: `__tests__/covers-{back,contract,kit,render}.test.ts`, 4 files,
   27 tests, all pass.

Every Chrome and PDF command ran inside `heavy-run.sh`.

## Result for each book

"Run A" is the repo today. "Run B" is the placeholder art with the stand-in back text.

| Book | Run A (repo today) | Run B front | Run B back | Copy check | Run B print PDF |
|---|---|---|---|---|---|
| Quest 5 | front FAIL, back FAIL | ok | ok | ok | ok (all checks) |
| Quest 6.1 | front FAIL, back FAIL | ok | ok | ok | ok (all checks) |
| Quest 6.2 | front FAIL, back FAIL | ok | ok | ok | ok (all checks) |
| Adventure 7.1 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt too long | ok | FAIL (same cause); run C ok |
| Adventure 7.2 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 8.1 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 8.2 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 8.3 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 9.1 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 9.2 | front FAIL, back FAIL | ok | FAIL: body 38.2 pt | ok | FAIL; run C ok |
| Adventure 9.3 | front FAIL, back FAIL | ok | FAIL: body 19.2 pt (no "next" point) | ok | FAIL; run C ok |

"Copy check ok" means the check in `backText` raised no error. It ran before the fit test in every
book. The stand-in text is not the real text, so this proves the path and not the final words.

Run A cause, every book: `ENOENT` for `assets/PA-<Book>-background.png`. No cover data file exists
for the 11 books, so the script falls back to the default asset names, and no such file exists.

Print PDF checks (run B for Quest 5, 6.1, 6.2; run C for the 8 Adventure books). Same result for all 11:

- 2 pages, 594.96 × 808.08 pt (MediaBox and TrimBox): ok.
- One CMYK JPEG per page, 2480 × 3366 px, 300 ppi: ok.
- Fonts embedded: League Spartan Bold and Noto Sans Thai Regular, CID TrueType: ok.
- No Type 3 font: ok.
- `make-pdfx.ts`: PDF/X-1a:2001, "All checks pass" (Quest 5 log); exit code 0 for the other 10.
- Web PNGs: 1474 × 2000 RGB for every front and for every back that built.
- Quest 5 front and the Adventure 9.3 back were looked at: the level number, the title, the A2
  badge, the panel, and the contact lines are in place.

## Gaps

Five gaps. Two need data, one needs code, and two are notes with no task.

**G1. No cover data for the 11 books (data; Thai text = Daniel gate).**
`content/covers/<book>.json` exists only for Origins 1, 2, 3.1, 3.2, and Quest 4. Each new file
needs `art` (one wide picture) and `back.book` and `back.canDo` (2 to 4 points) in Thai. Claude
drafts the Thai. Daniel must approve every Thai line before print.

**G2. The Adventure back text has less room than the Quest back text (data).**
With the same stand-in text (3 can-do points, 234 characters in the book paragraph), the Quest
books fit and the Adventure books overflow the paper panel by 38.2 pt (about 2 lines). Adventure
9.3 overflows by 19.2 pt because it has no "next book" point. The cause is the approved Adventure
series text, which wraps to more lines than the Quest series text. The probes:

| Book text | Adventure 7.1 body |
|---|---|
| 3 points, 234 characters | 38.2 pt too long |
| 2 points, 234 characters | 19.2 pt too long |
| 2 points, 117 characters | fits |

The 8 Adventure texts must stay near the last row, or Daniel must approve a shorter Adventure
series text. The script will not build an overflowing back; `--draft` writes the PNG anyway.

**G3. The copy check misses "first book" wording on a book that is not first (code).**
The Quest 4 text says the book is the first book of the series. The check accepted it for Quest 5
to 6.2 and for all 8 Adventure books. `FIRST_BOOK_PHRASES` in `dashboard/lib/covers/check.ts`
holds only the "first step" phrase in Thai and in English. The wording is true only for the first
book of each series (Origins 1, Quest 4, Adventure 7.1). A copy of the Quest 4 text on another
book would print a false statement. This needs a Red test, then a fix: a series-aware phrase list.

**G4. The art path is relative to the repo root (note; no task).**
`bookArt` reads `path.join(REPO_ROOT, art.wide)`, so an absolute path or a path outside the repo
does not work without `WORKBOOKS_ROOT`. Real art goes to `assets/PA-<Book>-wide.png` (or a
similar name), and the data file names it. This is not a defect: the repo holds all cover art.

**G5. The wide picture is 114 ppi on the print page (note; no task).**
The cut gives pages of 943 × 1280 px, which `placeArt` scales up to 2480 × 3366 px. The result
passes every PDF check. The levels 1 to 4 art is about 128 ppi. This is the plan's accepted size.

Checked and not a gap: the catalogue has all 11 books (`quest-5` to `adventure-9.3`) with the
right names, levels, next book, and the A2 badge for levels 7 to 9. The kit has the A2 badge. The
Adventure series text exists in `series.json`. `cutWide` accepts a 1920 × 1280 picture.
The title fits for every name. `{next}` works for every book except Adventure 9.3, which has none
by design.

## The one-command build when the art lands

1. Put each approved wide picture in the repo, for example `assets/PA-Quest-5-wide.png`.
2. Add `content/covers/<book>.json` for each book (G1, Thai approved):
   `{"book": "quest-5", "art": {"wide": "assets/PA-Quest-5-wide.png"}, "back": {"book": "...", "canDo": ["...", "..."]}}`
3. Run, from `dashboard/`:

```
cd /home/daniebo/Desktop/Workbooks/dashboard
HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash ~/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '
for b in quest-5 quest-6.1 quest-6.2 adventure-7.1 adventure-7.2 adventure-8.1 adventure-8.2 adventure-8.3 adventure-9.1 adventure-9.2 adventure-9.3; do
  npx tsx scripts/covers/make-cover.ts $b --front --back &&
  npx tsx scripts/covers/make-cover.ts $b --print
done'
```

   The first call writes `assets/PA-<Book>-{Front,Back} Cover.png`. The second writes
   `~/Desktop/print-ready/Primary-Advantage-<Book>-Cover_PDFX-1a.pdf`. Add `--out-dir <dir>` to
   either call for a test folder. The run stops at the first book that fails.

## What Daniel must approve then

1. Each of the 11 wide pictures: Quest 5, 6.1, 6.2, Adventure 7.1, 7.2, 8.1, 8.2, 8.3, 9.1, 9.2,
   9.3. Check the heroes (the boy in green, the girl in red, the fox), the style, and that no
   divider line shows in the middle.
2. The Thai back text of each of the 11 books (G1), before the print PDF goes to the printer.
3. The front PNG and the back PNG of each book, as for Quest 4.
4. If G2 forces it: a shorter Adventure series paragraph.

## Files

Scratch files, not committed: `~/.cache/covers-ready/` (`scripts/`, `root/`, `logs/`, `out/`,
`out-asis/`, `out-trim/`, `var-*`). Logs there have the Thai characters replaced with `?`.
