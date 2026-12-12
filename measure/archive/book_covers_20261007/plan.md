# Plan: Book covers from data

*Status: closed 2026-12-12 (final acceptance PASS at 66e9c454). Headroom r8 accepted by the look judge 2026-12-12. The print order moved to the PM on 2026-12-12 (PM line 21:35); owner: PM; Task QW5LZGtvVFZGalFhVW5VSQ; this track did not print or order anything. The 2026-12-08 shelved state is past (superseded)*

Spec: [spec.md](./spec.md). Source SVGs: `~/Downloads/Primary ADVANTAGE (210 x 285 mm) (210 x 285 mm).zip`
(1 = level 4 front "QUEST 4.1", 2–9 = Origins 1, 2, 3.1, 3.2 front and back, 10–11 = level 4
"Origins 4" front and back).

## Phase 1: Cover kit, cover data, and the front cover

- [x] Task: Kit. `scripts/covers/extract-kit.ts --front <svg> --back <svg>` writes the shared layers (commit 2d39a44c) 2d39a44
      to `assets/cover-kit/` (front frame, back overlay with the panel, logos, QR code, and sign, A1
      badge; each the Canva page with every other element removed, rendered by Chrome with a
      transparent background) and a README with the source files and SHA-256 2d39a44
- [x] Task: Fonts. League Spartan 700 (Fontsource 5.3.0, OFL) in `dashboard/assets/print-fonts/`; (commit 70e204e3) 70e204e
      measured against the Canva title: 82.7 CSS px, pixel overlap 0.89 70e204e
- [x] Task: Contract. `lib/covers/schema.ts` (Zod cover data) and `lib/covers/catalogue.ts` (16 (commit 70e204e3) 70e204e
      books, Origins 1 → Adventure 9.3, display name, level, next book, CEFR badge A1 for levels
      1–6) 70e204e
- [x] Task: Copy check. `lib/covers/check.ts` (R5); the Canva Origins 3.2 back text fails; three (commit 70e204e3) 70e204e
      mutations caught 70e204e
- [x] Task: Front template and render. `lib/covers/compose.ts`, `lib/covers/template.ts`, and (commit b61b1bae) b61b1ba
      `scripts/covers/make-cover.ts <book> --front`: a 1474 × 2000 PNG. R3 (mean difference per
      channel against the Canva render, 1474 × 2000): Origins 1 page 8.4, title band 13.7; Origins
      3.2 (art at the top) 11.7 and 14.8. Origins 2 and 3.1 differ only in the title band (27.0,
      26.9): Daniel moved those Canva titles by hand (baselines 731.1 and 733.6 pt). Canva centered
      the art on every page except the Origins 3.2 front, so the placement is cover data
      (`art.align`, default center), not kit data
- [x] Task: The Quest 4 front PNG (`assets/PA-Quest-4-Front Cover.png`); Daniel approved it (2026-10-07) b61b1ba
- [x] Task: Measure - User Manual Verification 'Phase 1' (Protocol in workflow.md): 24 tests pass; Daniel checked the Quest 4 front (commit c58fa540) c58fa54

## Phase 2: Back cover and the new back text

- [x] Task: Thai face (commit c58fa540). The Canva fallback is Noto Sans Thai 400 (OFL; pixel overlap 0.953 at c58fa54
      13.6 pt). Latin text on the back is League Spartan 700 at 16.35 pt (0.889): Canva has only the
      bold face, so every Latin letter is bold. One font size with `size-adjust: 83.18%` on Noto
      Sans Thai gives both sizes
- [x] Task: Back template (`backPage`, `lib/covers/back-text.ts`). Two text boxes at the Canva (commit c58fa540) c58fa54
      baselines (the page script measures the first baseline and moves the box: Chrome rounds font
      metrics to whole pixels); line pitch 18.94 / 18.16 pt. R4: the rebuilt Canva Origins 3.2 back
      (Canva text and line breaks) differs by 10.2 per channel on the page, 12.0 in the text box.
      Lines break only at spaces (Chrome alone splits Thai compounds: "งาน / อดิเรก";
      `word-break: keep-all` has no effect on Thai); `|` marks more break points. The render fails
      when the text is longer than the panel or a run is wider than the box (`--draft` to see it)
- [x] Task: Back text data for Origins 1, 2, 3.1, 3.2, and Quest 4 (back art: the current art, Daniel 2026-10-07) (commit c58fa540; improved; Thai drafted by c58fa54
      Claude); the copy check passes; Daniel approved the Thai (2026-10-07)
- [x] Task: The back PNGs of the five books; Daniel's check. `assets/PA-<Book>-Back Cover.png` (commit 7a796028) 7a79602
      (1474 × 2000 RGB); the Origins 2 and 3.1 pictures replace the Canva backs 7a79602
- [x] Task: Measure - User Manual Verification 'Phase 2' (Protocol in workflow.md) (commit f134a7aa) f134a7a
  Evidence: vision look judge PASS (claude-agent/sonnet#xhigh, ra-quota vision-review run 6105; PM order 2026-11-28 09:35: a look check is not a Daniel gate), measure/runs/book_covers_20261007/look-judge-p2-p3-d6032e47.json (sha256 of every judged image and PDF). Nonblocking: N1 badge pink shift in CMYK and N2 badge 1.7 mm from the top trim with no bleed: for the next printer proof; N3 to N7 noted in the artifact.

## Phase 3: Print files

- [x] Task: Compose. sharp combines all picture layers of a side into one opaque image (commit 9923163d) 9923163
      (2480 × 3366 px, 300 ppi); the template draws only text on it. The Quest 4 test print passes
      every `make-pdfx.ts` check with the fonts kept: one CMYK JPEG per page at 300 ppi, League
      Spartan and Noto Sans Thai embedded (CID TrueType), no Type 3 font, page 594.96 × 808.08 pt
      (Chrome's 210 × 285 mm, as the workbooks). CMYK makes the RA-logo cyan and the badge pink a
      little lighter (out of gamut; the same for any CMYK print of the Canva art)
- [x] Task: `make-cover.ts <book> --print`: a 2-page Chrome PDF (`print-ready/chrome/<book>-cover.pdf`, (commit 9923163d) 9923163
      checked: 2 pages, page size, no Type 3, fonts embedded), then `make-pdfx.ts --keep-fonts`, to
      `~/Desktop/print-ready/Primary-Advantage-<Book>-Cover_PDFX-1a.pdf` (`--out-dir` for a test)
- [x] Task: The Origins 3.2 and Quest 4 print PDFs after Daniel approves the Thai text (printer: week (commit 4cd3d23a) 4cd3d23
      of 2026-10-12). Contact lines fixed (Daniel, 2026-10-07): 099-005-8038, TikTok 4cd3d23.
      `~/Desktop/print-ready/Primary-Advantage-{Origins-3.2,Quest-4}-Cover_PDFX-1a.pdf` (7.3 / 6.2 MB):
      every `make-pdfx.ts` check passes; poppler: 2 pages 594.96 × 808.08 pt, one 2480 × 3366 CMYK
      JPEG per page at 300 ppi, League Spartan Bold and Noto Sans Thai Regular embedded (no bold
      Thai in the text, so the Thai 700 face is not used); pages looked at
- [x] Task: Docs. tech-stack.md (League Spartan, the cover pipeline), lessons-learned.md, (commit 1fcc23a1) 1fcc23a
      tech-debt.md 1fcc23a
- [x] Task: Measure - User Manual Verification 'Phase 3' (Protocol in workflow.md) (commit f134a7aa) f134a7a
  Evidence: vision look judge PASS (claude-agent/sonnet#xhigh, ra-quota vision-review run 6105; PM order 2026-11-28 09:35: a look check is not a Daniel gate), measure/runs/book_covers_20261007/look-judge-p2-p3-d6032e47.json (sha256 of every judged image and PDF). Nonblocking: N1 badge pink shift in CMYK and N2 badge 1.7 mm from the top trim with no bleed: for the next printer proof; N3 to N7 noted in the artifact.

## Phase 4 (later; separate approval): levels 5–9 [phase_base_sha: 174e3e2f] [checkpoint: c49b74eb]

- [x] Task: Hero references and a test of one wide picture (Quest 5, 2026-10-07). mmx image-01 (commit 2d39a44c) 2d39a44
      (`--subject-ref` with the heroes cut from the Quest 4 front, 2048 × 1392): generic cartoon
      style, other faces, heroes over the center line; failed. Muse (`meta/muse-image`, OpenRouter,
      `aspect_ratio 3:2` = 1920 × 1280, references: heroes from Quest 4, fox from Origins 3.2, the
      Origins 3.2 front art for the style): same style, same heroes and fox; chosen. Prompt rules: never
      say "left half = back cover" (Muse then draws a divider); say "one continuous painting, no
      divider"; give the hero size by place (heads at the middle of the height, feet one sixth above
      the bottom). Cut: 1886 × 1280 → two pages of 943 × 1280 (about 114 ppi) (evidence: the text above; Muse chosen 2026-10-07)
- [x] Task: One wide picture (R8) for each of Quest 5, Quest 6.1, 6.2, and Adventure 7.1–9.3, from (commit 44e48f12) 44e48f1
      `docs/content-plans/primary-cover-art-plan.md`; Daniel approves each picture. Money gate
      open: Daniel said "Go" (Google Tasks item TEpCMklwY2YxSXZvV3gtSA, 2026-11-27, relayed by
      the PM): up to 0.40 USD for 11 pictures through Muse via Forge. The plan has 11 rows: Quest
      5, 6.1, 6.2, Adventure 7.1, 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3 (no Adventure 7.3). Request
      folder `~/Desktop/handoff/levels-5-9-cover-art-request-2026-11-27/` (README.md,
      requests.json, references/, MANIFEST.txt; `sha256sum -c` OK; MANIFEST.txt sha256
      b456a12c8b1a48f5625607e9810556a508040400e87d5a4a36ee6ef0e92d99e2). Workbooks spends 0 USD;
      Forge logs every paid call and stops at the limit. Evidence class: owner-approved (money
      gate), peer-report (Forge results)
      Evidence: Forge results folder `~/Desktop/handoff/levels-5-9-cover-art-results-2026-11-27/results/`
      (11 pictures, 1920 x 1280, RGB PNG; `check-table.md`: 11 accepted, 0 rejected, the 7 request checks
      pass for each; the one note is the Quest 6.2 guardian creature in the left part, far from the
      middle line). `spend-log.md`: total 0.35 USD (35 paid calls of 0.01 USD, 1 failed call at 0 USD),
      within Daniel's 0.40 USD go. Copied to `assets/PA-<Book>-wide.png` at 44e48f12 (sha256 of each
      picture equals the Forge file). The vision look judge approval of the pictures follows
      (PM order 2026-11-28 14:40).
- [x] Task: Readiness without art (no spend) bc70cd9d: a dry build of the 11 level 5–9 covers (Quest 5, 6.1, 6.2, Adventure 7.1, 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3) with a neutral placeholder picture: front and back PNGs, the copy check, and the print PDF to a test folder; list every data or code gap that blocks a one-command build when the Muse art lands. bc70cd9
      Evidence: `readiness-2026-11-28.md` (table for each book, 5 gaps, the one-command build, Daniel's approvals).
      Placeholder art, scratch root with stand-in Quest 4 back text: the 11 fronts build; Quest 5, 6.1, 6.2
      build front, back, and a print PDF that passes every check; the 8 Adventure backs fail the fit test
      (body 38.2 pt, Adventure 9.3 19.2 pt) with the stand-in text, and build with shorter text. Cover tests: 4 files, 27 tests pass
- [x] Task: Draft the cover data of the 11 books (English and Thai back text, Claude draft; approval status draft) within the fit budget; the copy check and the back fit pass with the placeholder picture. Commit 9f052d32 (`content(covers)`, 11 new files `content/covers/{quest-5,quest-6.1,quest-6.2,adventure-7.1,…,adventure-9.3}.json`). 9f052d3
      Evidence: each file has `art.wide` = `assets/PA-<Book>-wide.png` (the file does not exist until Forge delivers the Muse picture) and `back.book` plus `back.canDo` in Thai. The English text is in the handoff only (the cover shows Thai). Quest 5 to 6.2: 3 points; Adventure 7.1 to 9.2: 2 points (plus the script's "next" point); Adventure 9.3: 3 points (no "next" point). First-book wording only on Adventure 7.1. Every point comes from the lesson map of the book (`docs/content-plans/primary-<book>-plan.md`). Scratch root `~/.cache/covers-data/root` (copy of `content/covers` and the kit, placeholder art): `make-cover.ts <book> --front --back` and `--print` exit 0 for all 11 books (copy check and fit pass; print PDFs 2 pages, PDF/X-1a, "All checks pass"). The Quest 5 text first overflowed by 19.2 pt; two shorter lines fixed it. Tests: `cover-check-first-book`, `covers-*`: 5 files, 46 tests pass; with `quest-cover-*` and `storytime-print-covers*`: 28 files, 529 tests pass. Thai: 37 lines in `~/Desktop/handoff/levels-5-9-cover-text-thai-check-2026-11-28/` (README.md, THAI-LINES.md, `back-pngs/` with 11 placeholder backs, MANIFEST.txt sha256 66d85251923b60d532b81d4cdbc94afbfa50b52c8cd1419702b43762ac9c18e7). Status: draft; no Daniel words in the files
- [x] Task: Daniel approves every Thai line of the 11 cover texts (gate: thai) (commit 9f052d32). Evidence: Daniel "Approved", Task Mm1qVHlOMXJXTGtONkFrXw, reply UE1ULXAwUkVLdkxySUJYaw, 2026-11-28 (PM relay 09:40 ICT); all 37 lines stand as written; MANIFEST sha256 66d85251923b60d532b81d4cdbc94afbfa50b52c8cd1419702b43762ac9c18e7; 37 of 37 lines equal content/covers at 5e809e17. The cover files and their schema have no approval field, so the record is here only; no cover file changed. 9f052d3
- [x] Task: Copy check: "first book of the series" wording on a book that is not first. `FIRST_BOOK_PHRASES` in `dashboard/lib/covers/check.ts` has only "first step" and its Thai form, so the Quest 4 text (first book of the series) passed the check for Quest 5 to Adventure 9.3. Red test first (series-aware phrase list: the wording is true only for Origins 1, Quest 4, and Adventure 7.1), then Green. Green commit 101cf6e9. 101cf6e
      Red commit 2eb086d6 (role_base_sha 254c24dd, phase_base_sha 174e3e2f). Green commit 101cf6e9 (`fix(covers)`, `dashboard/lib/covers/check.ts` only): targeted command 28 of 28 pass; all `__tests__/*cover*` run has 26 failures in `quest-cover-template.test.ts`, `quest-cover-f3f6.test.ts`, and `storytime-print-covers-16books.test.ts` (R15 contract diff, which lists `check.ts` and the Red-changed `covers-contract.test.ts`); eslint exit 0; `tsc --noEmit` exit 0.
      Evidence: `dashboard/__tests__/cover-check-first-book.test.ts` (19 tests) and one line of
      `covers-contract.test.ts` (the old error text names the phrase; the new contract names the rule
      and the book id, as `back.book: first-book-wording: origins-3.2 is not the first book of its series`).
      Red command: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/cover-check-first-book.test.ts __tests__/covers-contract.test.ts`
      exits 1: 12 failed, 16 passed (the 16 are the catalogue check, the no-false-alarm tests, and
      the allow tests for phrases not in the list yet). eslint exit 0; `tsc --noEmit` exit 0.
      Catalogue: the first books are Origins 1, Quest 4, and Adventure 7.1 (as in the task).
      The approved Origins 2 text holds the Thai "first book" inside "builds on the first book", so
      the Thai phrase must be "is the first book", not "first book". Reference Green in a scratch
      worktree (not in the repo): 28 of 28 pass; 13 mutants, each caught (rule, book id, field,
      case, each phrase, first-book set). Log: `measure/runs/book_covers_20261007/mid-red-p4-copycheck.log`
      R15 rescoped to Storytime commits (red_kind gap_closing), commit a3aa2832; quest-cover failures: storytime_l2_unit2_20261106, first failing commit c72e98ef (2026-11-25, Task 4.3 part 1, weeks 9 to 16 moved into l2)
      R15 now checks `git log e5266ce1..HEAD --grep <Storytime cover track ids or scope> -- <contract files>` is empty; the staged and working-tree diffs are dropped (no track can be named for them). R15 passes at HEAD; scratch-clone mutants: a Storytime commit on check.ts, back-text.ts, or covers-contract.test.ts fails it (4 of 4); a Primary commit on check.ts and a Storytime commit outside the contract files pass it.
- [x] Task: Adventure series text; the CEFR badge for levels 7–9 (Daniel's decision). The A2 (commit d71d0abf) d71d0ab
      badge for levels 7–9 is done (8ae5985, 2026-10-07). The Adventure series text is in
      `content/covers/series.json`, key Adventure (2026-11-25, Claude). Thai approved by Daniel,
      "Ok", 2026-11-27 (Google Tasks VlU5RDhUcnp2QnI2YXpNVA, PM relay); the text is unchanged.
      Evidence class: owner-approved. `series.json` has no approval field, so the approval is
      recorded here only. Cover tests pass (4 files, 27 tests)
      Thai approved by Daniel, Ok, 2026-11-27 (Task VlU5RDhUcnp2QnI2YXpNVA); commit d71d0abf; A2 badge commit 8ae5985
- [x] Task: Build the Adventure covers (7.1 to 9.3) when the Muse art lands. (commit 44e48f12) Input: the Forge 44e48f1
      request folder `~/Desktop/handoff/levels-5-9-cover-art-request-2026-11-27/` and its results
      Evidence: commit 44e48f12 (`feat(covers)`, 33 files: 11 wide pictures, 11 front PNGs, 11 back PNGs in
      `assets/`). One heavy-run built all 11 books (`make-cover.ts <book> --front --back`, then `--print`):
      every call exit 0, so the copy check and the back fit passed for each book (the script fails on a
      copy-check error or on text that is too long). No cover data text field changed. Each print PDF in
      `~/Desktop/print-ready/Primary-Advantage-<Book>-Cover_PDFX-1a.pdf`: `make-pdfx.ts` "All checks pass";
      poppler: 2 pages, 594.96 x 808.08 pt (Media and Trim box), 2 CMYK JPEG 2480 x 3366 at 300 ppi,
      League Spartan Bold and Noto Sans Thai Regular embedded (CID TrueType), 0 Type 3 fonts; the front
      and back PNGs are 1474 x 2000 RGB. The five existing books' files did not change (the Origins 3.2
      and Quest 4 PDFs keep their 2026-10-25 times). Tests: 28 files, 529 tests pass (`cover*`, `covers*`,
      `quest-cover*`, `storytime-print-covers*`); `tsc --noEmit` exit 0. Log:
      `measure/runs/book_covers_20261007/jr-green-p4-build.log`
- [x] Task: Red. Title fit: the front title never touches the banner ornaments (look judge N1). (commit 56d851b5) 56d851b
      Evidence: `dashboard/__tests__/covers-title-fit.test.ts` (18 tests: 16 gap tests, one for each catalogue book, plus
      the catalogue count and the Quest 4 pin). Red run 2026-11-28 (role_base_sha 073a72ab, phase_base_sha 174e3e2f):
      exit 1, 5 failed, 13 passed. The 5 are Adventure 7.2, 8.2, 8.3, 9.2, 9.3: "title touches the banner ornament
      (the gap must be 4 CSS px or more): right star gap -3.3 / -4.0 / -2.3 / -4.0 / -2.3 CSS px". The 11 other
      books pass (Adventure 7.1, 8.1, 9.1 at 4.8 to 5.4 CSS px on the right; the 8 books of levels 1 to 6 at 55 CSS px
      or more). The test renders the real front page in Chrome with the real fonts and shoots it with and without
      the title (the diff is the title ink), then measures the ink against the free banner fill of
      `assets/cover-kit/front-frame.png` row by row (the star tips are the narrowest part, about 101.6 to
      484.8 pt). Threshold 4 CSS px (1 mm): it sits between the 3 accepted books (4.8 to 5.4) and the 5
      books that touch (-4.0 to -2.3). Not a pure function: the width of the ink needs the real font, and no
      font parser is in the repo. The contract holds no layout choice: a smaller title or a smaller maxWidth passes.
      Quest 4 pin (passes at HEAD by design): title 62 pt, x 296.5, baseline 738.77, no shrink. eslint exit 0;
      `tsc --noEmit` exit 0. Command: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/covers-title-fit.test.ts`
      (one heavy-run; outputs in `/home/daniebo/.cache/covers-red-title/`). Log:
      `measure/runs/book_covers_20261007/mid-red-p4-titlefit.log`
- [x] Task: Green. Title fit rule in the front template. (commit 9ce1fc79) 9ce1fc7
      Green must keep the 3 accepted books and Quest 4 passing, and must make the 5 books pass with a gap of
      4 CSS px or more. After Green, rebuild the 5 covers (front PNG, print PDF) with the new rule.
      Evidence: `covers-title-fit.test.ts` 18 of 18 pass; the title ink keeps 15.7 CSS px or more from the
      banner stars on each side, for all 16 books. The rule: `FRONT_TEXT.title.bannerWidth` = 360 pt; the page
      script shrinks a title whose advance is wider. Adventure titles now render at 57.0 to 59.4 pt (advance
      374.3 pt at 62 pt). Origins, Quest 4, Quest 5, 6.1, 6.2 keep 62 pt. Cover tests: 29 files, 547 tests
      pass; eslint exit 0; `tsc --noEmit` exit 0. Rebuilt (front PNG and print PDF; make-pdfx "All checks
      pass"): Adventure 8.2, 9.1, 9.2. Not rebuilt: Adventure 7.1, 7.2, 8.1, 8.3, 9.3; their fronts now differ
      from the template until the re-render task. Handoff MANIFEST.txt sha256
      e66baead25d71c3e8a63ccd86d2c3bfcbcb5d76ca5e16135610d4b5f4ba445ed. Log:
      `measure/runs/book_covers_20261007/jr-green-p4-titlefit.log`
- [x] Task: Rebuild the 5 covers (Adventure 7.1, 7.2, 8.1, 8.3, 9.3) from the re-rendered pictures with the title-fit rule, look judge again, update the handoff folder (starts when Forge delivers; see Waits). (commit bcb576cf) bcb576c
      Evidence (build, look judge pending): assets commit bcb576cf (`feat(covers)`, 15 files: 5 wide, 5 front PNG, 5 back PNG).
      Forge pictures 1920 x 1280 RGB; sha256 old to new of `assets/PA-<Book>-wide.png` (new equals the Forge file): 7.1 1aff2862 to 01b04310, 7.2 a6b11577 to 10249d28, 8.1 92121417 to 6c0c4cef, 8.3 03fe4b06 to d8586c73, 9.3 44f20210 to d5148509 (full hashes in `jr-green-p4-rebuild5.log`).
      One heavy-run: `make-cover.ts <book> --front --back`, then `--print`, for the 5 books: every call exit 0; `make-pdfx.ts` "All checks pass" for each; print PDFs 2 pages, 594.96 x 808.08 pt, League Spartan Bold and Noto Sans Thai Regular embedded. The other 6 level 5 to 9 books and the 5 older books did not change (PDF times unchanged). Tests: 30 files, 568 tests pass (`cover*`, `covers*`, `quest-cover*`, `storytime-print-covers*`; title-fit gaps 15.7 CSS px or more); `tsc --noEmit` exit 0.
      Handoff `~/Desktop/handoff/levels-5-9-covers-2026-11-28/`: the 5 books copied; README marks them "rebuilt 2026-11-28, look check pending"; MANIFEST.txt sha256 3f57fbafeea0be57209a067e5fd197a7920f1c3569ac90304e8c0ec4a2f62b82 (34 lines, `sha256sum -c` OK). Next: the vision look judge on the 5 real covers.
      look judge r3 PASS (9113476e), measure/runs/book_covers_20261007/look-judge-p4-r3-9113476e.json
- [x] Task: Covers for each book (commit 44e48f12) (commit bcb576cf) bcb576c
      Built 11 (44e48f12); 6 pass the look judge, 5 wait for the re-render.
      6 final after look judge r2 PASS (3d97143e); 5 wait for the Forge re-render.
      (superseded: the 5 Adventure covers were rebuilt at bcb576cf; headroom r8 followed at 97b49484)
      All 11 final: 6 after look judge r2 (3d97143e), 5 after r3 (9113476e); handoff ~/Desktop/handoff/levels-5-9-covers-2026-11-28/ MANIFEST 901ba75f437cfeb4e3b66069948c601ee8e5539ad31bf2e0d740b288d8310698.
      Evidence: all 11 built, 0 failures. Handoff folder `~/Desktop/handoff/levels-5-9-covers-2026-11-28/`
      (`front/` 11 PNGs, `back/` 11 PNGs, `print/` 11 PDF/X-1a, README.md, MANIFEST.txt sha256
      a32a6c0345c5b67407b21c9074e6575ded308bfd93b7d2350f53fc2be69aab96, 33 files, `sha256sum -c` OK).
      The vision look check and Daniel's approval of the front and back PNGs follow; the print order is
      Daniel's money gate (superseded: the look judge replaced this step under the PM orders of 2026-11-28)

Phase acceptance PASS 2026-11-28 at c49b74eb (claude-agent/sonnet#xhigh, measure/runs/book_covers_20261007/phase-acceptance-p4-c49b74eb.json). Orchestrator decision F1: Review A and adversarial testing are waived for this file-only phase (no auth, network or input; the acceptance did the correctness work: Red at both Red commits reproduced, 12 of 12 mutants caught, a rebuild of all 11 covers byte-identical); the PM Thai rule limits every role here to the Claude family. F2: the spend total is 0.50 USD (0.35 under Daniel's 0.40 USD Go, 0.15 under the PM GO of 2026-11-28 for the fix); sent to the PM for Daniel's confirmation. F3: 8 Storytime pin tests hash HTML with an absolute path (cover-quest.ts) and fail in a clone at another path; pre-existing at 174e3e2f; tech-debt.md is at its cap, so recorded here. F4: R15 misses a Storytime commit with another track id (nit). F6: look notes for Daniel and the printer proof (crystal end down on Adventure 7.1 and 9.3; CMYK shift).

- [x] Task: Red. The back-cover QR is the LINE link of Q-WB-20 in the kit and every back cover (final acceptance F1). (commit 25c8b5a2) 25c8b5a
      Q-WB-20 record (confirmed): `~/Desktop/advantage-pr/99-archive/open-questions-resolved.md`, section Q-WB-20 (RESOLVED 2026-10-25),
      and `~/Desktop/advantage-pr/measure/pm-log.md` rows of 2026-10-25 (A-05: "Cover swap executes now on Daniel's standing order",
      "Cover swap confirmed (printer hashes match the LINE-QR covers)", the facts-changed row). Daniel replaced the dead
      `https://scanned.page/SuNe6d` (it came from the Canva design) with the LINE Official account `https://line.me/ti/p/Pf7_EF98Pv`.
      The swap went only into the two printer PDFs (`~/Desktop/print-ready/Primary-Advantage-Origins-3.2-Cover_PDFX-1a.pdf` and `...-Quest-4-...`;
      copies in `~/Desktop/print-ready/cover-line-qr-2026-10-25/`). The kit layer, the 16 back PNGs, and the 11 new covers keep the old link.
      Reference geometry (the live Origins 3.2 PDF, page 2 at 300 dpi; the records give no QR size, so it was measured): the white plate
      of the kit stays, 350 x 355 px at 300 dpi; the code inside is version 3 (29 modules), module 9.02 px = 0.76 mm, margin about 5 modules;
      the old code has module 10.08 px = 0.85 mm and a margin of about 2.7 modules, so the LINE code is a smaller code on the same plate.
      Test `dashboard/__tests__/covers-qr-link.test.ts` (jsqr and sharp from `dashboard/node_modules`): it decodes the QR window of
      `assets/cover-kit/back-overlay.png` and of each of the 16 `assets/PA-<Book>-Back Cover.png` (17 targets, none skipped) and expects
      exactly `https://line.me/ti/p/Pf7_EF98Pv`; the module is at least 0.60 mm at print size (the page is 210 mm wide; the floor sits under
      the printed 0.76 mm because the jsQR estimate varies about 5%); the quiet zone is 4 modules on every side with luminance 200 or more
      (the QR standard asks 4; the printed LINE code has a minimum of 241).
      RED_TEST_COMMAND: `set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/covers-qr-link.test.ts` (one heavy-run; outputs in
      `/home/daniebo/.cache/covers-qr-red/`). Evidence: exit 1; 34 failed, 18 passed (52). The 17 "decodes to the LINE Official account link"
      tests fail with `expected 'https://scanned.page/SuNe6d' to be 'https://line.me/ti/p/Pf7_EF98Pv'` (0 "no QR code decoded", so the
      reason is the old link); the 17 quiet-zone tests fail (luminance 88.9 to 109.2 of 200: the old code has a margin under 4 modules). The 17
      module tests and the file check pass at HEAD by design: they guard Green against a code that is too small. eslint exit 0; `tsc --noEmit` exit 0.
      Log: `measure/runs/book_covers_20261007/mid-red-p4-qr.log`
- [x] Task: Green. LINE QR in the cover kit; rebuild the 16 back covers and the 11 new print PDFs; the rebuilt Origins 3.2 and Quest 4 print PDFs equal the live printer files. Commit d40cb491 (`fix(covers)`: the kit, 16 back PNGs, `dashboard/lib/covers/line-qr.ts`, `extract-kit.ts`). d40cb49
      Printer comparison: page 1 identical on Origins 3.2 and Quest 4; page 2 differs only inside the plate and in a ring up to 7 px around it (the same ring separates the pre-swap and the live printer file: October swap method); orchestrator decision 2026-11-28: accepted.
      Evidence:
      - Printer code (live Origins 3.2, page 2, 300 dpi): version 3, error correction Q, mask 4, module 9.0 px (0.76 mm), origin x 1704, y 2861. The new code has the same matrix.
      - Red gate `dashboard/__tests__/covers-qr-link.test.ts`: 52 of 52 pass. The kit and the 16 back covers decode to `https://line.me/ti/p/Pf7_EF98Pv`.
      - Cover set (`cover covers quest-cover storytime-print-covers`): 31 files, 620 tests pass. eslint exit 0 on the changed code. `tsc --noEmit` exit 0.
      - Kit: `assets/cover-kit/back-overlay.png` sha256 before (Canva extract, old link) 77980e56…; after `ef3a3c9e82a4d1e3793c0f0f7715c79b94ea5d3285507857439bceb7f5a7b114`. The kit README has the source, Q-WB-20, and both sha256 values.
      - Back covers: 16 rebuilt. Each differs from HEAD only in the QR plate (web scale: x 983 to 1196, y 1668 to 1890).
      - Printer comparison at 300 dpi (live files unchanged: Origins 3.2 sha256 95b51669…, Quest 4 e8c9d3a9…):
        page 1 is pixel-identical for both books. Page 2 differs in two places. Inside the plate: 3,896 px (Origins 3.2) and 3,922 px (Quest 4), max 94 of 255, at the code edges. Outside the plate: 5,158 and 5,103 px, max 162, in a ring up to 7 px from the plate edge. The pre-swap file differs from the live file in the same ring (5,857 px). The plate edge sits at a sub-pixel offset in the printed page.
      - Print PDFs: Origins 3.2 and Quest 4 to `~/.cache/covers-qr-green/print/` (not over the live files). The 11 new print PDFs to `~/Desktop/print-ready/`: `make-pdfx` "All checks pass" for each.
      - Handoff `~/Desktop/handoff/levels-5-9-covers-2026-11-28/`: 11 back PNGs and 11 print PDFs copied; README line added; MANIFEST.txt sha256 41992360af767254697a19ab2489c37724376436cfb34de72c9644a2c51c35aa (34 lines, `sha256sum -c` OK).
      - Decision (orchestrator, 2026-11-28): option 1, accept page 2 as built. The gate wording was too strict; see the round-2 block in `measure/runs/book_covers_20261007/jr-green-p4-qr.log`.
- [x] Task: Head clearance: every hero head top at least 40 px (front px) below the title banner on all 11 fronts (Daniel, Task SG9PSURydml0T0o1cXpjcA); 9 fail (head-clearance-194a9eb4.json); sky extension via Forge, rebuild, re-measure with head-clearance-check.py, look judge with the numbers. Closed by r8 (line 260): 11 of 11 pass the head rule and the look judge, c964535c. 97b4948
  - r3 result 2026-12-08: Forge stopped after Quest 5 failed twice; 8 books not started; shelved until a new cover method from the PM (PM order 2026-12-08 16:20).
  - Shelved 2026-11-29 (board limit 2): waits for Daniel's money Go for Forge r3 (layer method, 9 covers); the head rule passes on all 11 (head-clearance-r6-cabe11a5.json); the look fails on 9 (look-r6-cabe11a5.json).
  - Re-measure a7c7ba2f: head-clearance-check.py exit 0 on 11; look FAIL on 9 (D1 outpaint bands, D2 fox scars); repair request r2 sent to Forge.
  - Evidence: assets commit 2258b475 (27 files: 9 wide, 9 front, 9 back). Re-measure with head-clearance-check.py pending (judge). Fronts and backs carry the rebuild (see git diff 2258b475^..2258b475).
  - Evidence: Forge files in results/ match manifest.json (9 of 9 sha256, 1920 x 1280 PNG, RGBA). Wide sha256, old -> new:
    - Quest 5: 40f88b98b5ac720f650846e50d8530a945edd2e06efabfe3005ff183fc34e4a4 -> ec1561772f771bd778c3304f5faa7fbb0da8ca01875eb0bafb72e9131a319117
    - Quest 6.1: 462a1708330a5ff80b2c7ab1c2a0ac5d15e12b7f8e7fedeeab6c487e89a26efc -> 50ea24a4e9371c76ea23f5f66007a52ca929b93d0098793289b77013b7bc0444
    - Quest 6.2: 565e32edd145d31d605cd1b2c2fd339aee3a44bb3a8e8a52cd5e199d1e9c2041 -> 41d8bb2838416e1c245fe1dd11e5b0a6d327f9183594f5d097ed4a7a44b40bad
    - Adventure 7.1: 01b043101fc889eca94465a19cc2d834007a642ed0a05ad52f771fcfde12d874 -> 03c04cadc25d3e762227ec542b5a9c13767481e1d471c87b52ff25cd61afc405
    - Adventure 8.1: 6c0c4cef16c6b05c67279a071dbde8acd947ffa64e3632415e5864033473739e -> d6c46e7c7ca62c222726610d8255b8d6ac306a373275d73d7e9a4ecee6022f90
    - Adventure 8.2: c623c5f9e9029dd92f47893f0cf3bfb7611f8e73dbea20be25cd083559a0412a -> 1533c47f94fbf8e44f35bf1058bd5193b2548757daacd4862f9cfe8b8cc94ab9
    - Adventure 8.3: d8586c73ccb2b31c9ab0bf7c901bffdf79feaf1137e3f0b6ef5de12d6a818f6b -> 4e345e31db781bf1def434985c159d6e7aadb84a1d78186592285c8a3be90ea0
    - Adventure 9.1: cad8351fee0a47fb9f44a4baf8eb001ff7fffd47ed2b7093b2bad66c3df901a9 -> 1b21c2574ce5a96082103aa8d3ba3ebc1fda8a25d7f2bc81858627dae72f4830
    - Adventure 9.2: 02aaf515b8b48b7a471ca13caf2923fe437497e1b83f4ec8c0a3440f454f1e3c -> 469984f8834a67b8f9cda393d7d44af706aaba45ed047703c6cf911e0b4b7031
  - Evidence: tests. `cover covers quest-cover storytime-print-covers __tests__/covers-qr-link.test.ts` exit 0: 31 files, 620 tests pass. `tsc --noEmit` exit 0. eslint: not run, no code changed. make-pdfx `--check` on 9 PDFs: 9 of 9 "All checks pass". Pictures of Adventure 7.2 and 9.3 unchanged.
  - Evidence: self-check (arithmetic, not the acceptance measure): head top = placed y + scale x old head top. New boy or girl head top: 567.7 to 569.0 wide px. Rule line 548.1. Quest 6.1 (567.9) and Adventure 9.2 (567.7) are 0.1 and 0.3 px under the 568 target, both above the rule.
  - Evidence: handoff ~/Desktop/handoff/levels-5-9-covers-2026-11-28/ (9 front, 9 back, 9 print replaced; README status line; MANIFEST.txt sha256 a83d78ccf907a0dd5b584974132e9a633966aa34c5fbdcda3350c4218a08ddaa, 34 lines, check OK).
  - r4 2026-11-29 (Quest 5, Adventure 7.1): PM 2026-11-29 01:40: "Forge r4 headroom repair: Quest 5 and Adventure 7.1 pass (~/Desktop/handoff/levels-5-9-cover-art-headroom-r2-2026-11-28/results/, check-table.md). Build those two covers from r4 now, measure and look-check them. The other 7 fail on the fox; Forge redoes them with a layer method (characters cut out of r3, composited on a clean background plate)." Wide sha256, old -> new: Quest 5 ec1561772f771bd778c3304f5faa7fbb0da8ca01875eb0bafb72e9131a319117 -> 1cfb938070552d6a2662797229c33ac943a3ff301bbfb529101fc3729b0e4a8f; Adventure 7.1 03c04cadc25d3e762227ec542b5a9c13767481e1d471c87b52ff25cd61afc405 -> 407b25508f13b15cd8717dd7f2e8302da5991bc4154dfe4998531404f20198d1. Assets commit cabe11a5 (6 files). head-clearance-check.py on head-clearance-r6-cabe11a5.json: exit 0, 11 of 11 pass. Margins front px: Quest 5 boy 75.9, girl 197.7; Adventure 7.1 boy 71.2, girl 199.3 (hero pixels unchanged). Fox chin wide y: Quest 5 1028 (limit 1065: pass); Adventure 7.1 1064 (limit 1065: pass by 1, reading error about 2 px). Spend: 0.2370 USD in 12 calls (spend-log.tsv sum; check-table says 0.227, difference 0.010 USD); stop 0.40 USD. Gates: tsc exit 0; make-pdfx --check 2 of 2 pass; vitest FAIL: full cover set 7 of 620 fail (Chrome launch error, cause not confirmed); with TMPDIR under ~/.cache/tmp the same 7 fail on rerun; with TMPDIR=/tmp 17 of 75 fail (EDQUOT disk quota on /tmp). Base A/B at cabe11a5^ is confounded (37 of 158 fail; worktree removed). Look check pending: PNGs in /home/daniebo/.cache/covers-r6/look/. 7 books wait for Forge (layer method).
  - Look r6 2026-11-29: FAIL (look-r6-cabe11a5.json, audit HEAD 64c404bc, assets cabe11a5). Heads pass (D3). Quest 5 and Adventure 7.1 fail: D2 fox scars, D5 mirror bands (right axis wide x 1742 and 1835), D1 hard blue line in the Adventure 7.1 sky. The other 7 books carry the r5 defects (outer band smear, fox scars). Decision (orchestrator, 2026-11-29): all 9 books go to Forge request r3, layer method (characters cut out of r3, composited on a clean background plate). Request folder ~/Desktop/handoff/levels-5-9-cover-art-headroom-r3-2026-11-29/, MANIFEST.txt sha256 be2e798b61098753a98d9f41fece6914f9d1009456fe088f69b274252956d5f0. Stop rule 0.40 USD unchanged (spend base disputed, see jr-green-p4-heads-r3req.log).

## Later: Reading Advantage (Secondary) covers (not in this track)

Daniel's Canva export, 2026-10-07: `~/Downloads/Reading Advantage (210 x 285 mm).zip` (38 SVGs,
186 MB): front and back of Level 1, 2, 3.1, 3.2, 4, 5, 6.1, 6.2, 7.1, 7.2, 8.1–8.3, 9.1–9.3; fronts of
Level 10.1, 10.2, 11.1, 11.2; the Teacher's Manual. Same page size and back layout as Primary; own
front design (RA logo, LV/XP bar, script title banner with a subtitle, painted older heroes). Its
backs have CEFR badges beyond A1 (B1 on Level 9.3), a source for the Primary level 7–9 badges.
Its backs also have the old "+66 099-005-8038" and "Tiktok": apply the Primary fix when they are
made. The 1.svg "QUEST 4.1 / Your quest awaits" of the Primary export is this design.

## Waits (board)

- [x] Task: Re-render the wide pictures of Adventure 7.1, 7.2, 8.1, 8.3, 9.3 (the title banner hides a hero face; look judge 2026-11-28) delivered 2026-11-28: ~/Desktop/handoff/levels-5-9-cover-art-rerender-2026-11-28/results/ (5 pictures; 0.15 USD of the 0.25 USD stop; Forge strict window fail noted, faces clear of the banner; PM decision 18:40: build and judge the real covers) (commit bcb576cf). Request under Daniel's "Go" of 2026-11-27 (Task TEpCMklwY2YxSXZvV3gtSA); request MANIFEST sha256 4d1d500f910d64a46abc58caa8a32ada21cf33540751ceb02d0d22e8e301d484. bcb576c
- [x] Task: Print order of the 11 level 5–9 covers (Task QW5LZGtvVFZGalFhVW5VSQ ("Levels 5-9 covers fixed (11 books): print?"); Drive folder 1nthQH3h8Zavjv3WmY81BN7LfuoyDJkwN; files ~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12/, MANIFEST sha256 ea16435c598eb10ade51520e1e3689159da17646274ea17301a89a55c74d343e, 32 lines; r8: one logo scale 0.736, the original pictures; look judge PASS at c964535c). The r8 fronts and print PDFs are on Drive, folder 12HuLiMcoMlA3Xq8aamAHB8KYs5Qpr-Xy (PM 2026-12-12 13:30). The old Task d1VjR2RpZXZnY1RLV0tRNw is closed. The LINE QR fix is done (commit d40cb491); the old handoff folder levels-5-9-covers-2026-11-28 is superseded by the r8 folder. Handed off to the PM on 2026-12-12 (PM line 21:35); owner: PM; Task QW5LZGtvVFZGalFhVW5VSQ. The PM sends the r8 files to the printer after Daniel's print answer and confirms the cut tolerance (0.25 mm level bar edge, no bleed) then; a cover change by Daniel opens a new card. This track did not print or order anything. Final acceptance PASS at 66e9c45
- [x] Task: the headroom request ~/Desktop/handoff/levels-5-9-cover-art-headroom-2026-11-28/ : Forge delivered 2026-11-28, results/manifest.json, 9 files (sha256 checked). Spend: 0.0614 USD in spend-log.tsv (2 calls, Quest 5 only; no spend log for the other 8; manifest has no spend field). Stop 0.40 USD (Daniel's cover Go, 2026-11-27) (commit fa9582b95). fa9582b
- [x] Task (Green r8, run 10488): the headroom repair, all 9 books. r8 (PM 2026-12-12 12:10, 12:12): ONE logo scale 0.737 for all 11 level 5-9 fronts (level bar on the trim, pre-r5 art), step 1 feasible (jr-green-p4-r8-b78d26bd.log). Forge r3 (layer method) result 2026-12-08: stopped after Quest 5 failed the look judge twice (black matte fringe, stair steps on the fox, mirrored band scenery). The other 8 books were not started. 0 of 9 passed. Cover-fix spend 0.44447296 USD (Daniel's Go of 2026-11-27: 0.40 USD). Request MANIFEST sha256 be2e798b61098753a98d9f41fece6914f9d1009456fe088f69b274252956d5f0. The r2 request and the r4 builds of Quest 5 and Adventure 7.1 (commit cabe11a5) failed look r6. Blocked on one design decision: the head rule cannot pass by layout alone, because the banner to clear is the shared logo banner of assets/cover-kit/front-frame.png (see the r7 line). Options A to D are in measure/runs/book_covers_20261007/jr-green-p4-r7-df3474fc.log. Orchestrator default (2026-12-12): A, the r6 art stays at HEAD and the print order stays held; the PM may order B (a smaller logo banner per book, a Zod-checked cover data value) or C (new picture method). Look judge PASS at c964535c (look-judge-p4-r8-c964535c.json): 11 of 11 pass the head rule (Quest 5 40.0, 1.5 px reading error, 41.9 on the visible banner edge) and the look; scale 0.736; commits 97b49484, c964535c; handoff folder ~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12/. Print risk N2: level bar 0.25 mm from the trim, no bleed in the PDFs; the print order (line 258) stays with Daniel's spend Task and needs the printer's tolerance. 97b4948
  (superseded: the built scale is 0.736; option A was not used; see the r8 lines below)
  (the print order task is the [x] line starting "Task: Print order"; the print order moved to the PM on 2026-12-12)
  - Evidence r8 (run 10499, implementation commit 97b49484): one logo scale 0.736 (not 0.737: at 0.737 the strict alpha >= 1 bottom row of the logo is 1002 and the Quest 5 margin 39.0; at 0.736 it is row 999 and 40.8) in `frontLogoScale` of the 11 level 5-9 cover data files (`z.number().gt(0).lte(1).optional()`; levels 1-4 carry none). `scaleFrameLogo` in `dashboard/lib/covers/compose.ts`: level bar up 63 kit px onto the trim, logo scaled about its center column with its top at kit row 236, card unchanged; scale 1 returns the frame as it is. Level text up 15.1 pt (template.ts). Art: the 9 wide pictures and 9 backs restored from `2258b475^` (wide sha256 = the old values of lines 229-238, 9 of 9); a back rebuilt from the restored Quest 5 wide picture equals the restored back pixel for pixel; Adventure 7.2 and 9.3 pictures and backs unchanged. Levels 1-4 fronts (Origins 1, 2, 3.1, 3.2, Quest 4) rebuilt before and after: sha256 identical (5 of 5).
  - Evidence r8 measurement: `measure/runs/book_covers_20261007/head-clearance-r8-97b49484.json` (build script `head-clearance-r8-build.py`: head tops carried from `head-clearance-194a9eb4.json` for identical wide pictures, sha256 checked; banner bottom measured on the scaled frame, kit row 999 = 593.6 front px; each front equals the banner-free cut of its wide picture, mean difference 1.6 to 2.3 of 255). `python3 -I head-clearance-check.py head-clearance-r8-97b49484.json`: exit 0, 11 of 11 pass. Old margin -> new margin (front px): Quest 5 -182.0 -> 40.8; 6.1 -139.8 -> 83.0; 6.2 -119.5 -> 103.3; Adventure 7.1 -38.2 -> 184.6; 7.2 99.3 -> 322.1; 8.1 -80.4 -> 142.4; 8.2 -138.2 -> 84.6; 8.3 39.9 -> 262.7; 9.1 -142.9 -> 79.9; 9.2 -53.8 -> 169.0; 9.3 52.4 -> 275.2.
  - Evidence r8 gates: `cover covers quest-cover storytime-print-covers __tests__/covers-qr-link.test.ts` through heavy-run.sh: 31 files, 620 tests pass; `tsc --noEmit` exit 0; eslint on the 4 changed code files exit 0. No test added: `covers-back.test.ts` and `covers-contract.test.ts` already parse the cover data with `CoverDataSchema`. 11 print PDFs: `make-pdfx --check` "All checks pass" (11 of 11). Look inputs for the separate look judge: `~/.cache/covers-r8/look/` (11 fronts, contact sheet, Quest 4 printed front next to Quest 5 and Adventure 9.1 at one scale, `logo-size.txt`; logo 101.6 x 64.6 mm against 138.1 x 87.8 mm; PRIMARY letters 11.6 mm against 15.7 mm; the 11.6 mm figure is superseded: the look judge measured 9.1 mm, ADVANTAGE 10.8 mm). Look judge r8 PASS at c964535c (`look-judge-p4-r8-c964535c.json`, 0 blockers). The r8 handoff README still says the look check is pending (historical; the manifest binds it).
  - Evidence r8 handoff: `~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12/` (11 front, 9 back, 11 print, README, MANIFEST.txt sha256 ea16435c598eb10ade51520e1e3689159da17646274ea17301a89a55c74d343e, 32 lines, `sha256sum -c` OK). The folder `levels-5-9-covers-2026-11-28/` is not changed. Print order stays with Daniel's spend Task.
      Superseded design note: option A (r6 art stays) was not used; r8 restored the pre-r5 originals and applied one logo scale 0.736 (PM 2026-12-12 12:10 and 12:12).
  - r7 2026-12-12 (run 10459): STOPPED, no art, kit, code, or data changed. The banner to clear is the top logo banner of `assets/cover-kit/front-frame.png` (kit row 1374 = front 816.4 px), a shared raster; padding, title size, and line spacing of the book-name card cannot move it. Lift needed: Quest 5 222.0, 6.1 179.8, 6.2 159.5, Adventure 7.1 78.2, 8.1 120.4, 8.2 178.2, 8.3 0.1, 9.1 182.9, 9.2 93.8 front px. Room without scaling the logo: 23.2 front px (60.6 with the level bar on the trim). Only Adventure 8.3 can pass. The 9 old wide pictures at 2258b475^ match the sha256 of lines 229-238 (9 of 9). Options A to D in `measure/runs/book_covers_20261007/jr-green-p4-r7-df3474fc.log`.
- Final acceptance at 9edf87ff FAILED (final-acceptance-9edf87ff.json, run 10511): F1 phases 1 to 3 have no phase acceptance and the Phase 4 result (c49b74eb) predates the QR and r8 changes; F2 and F3 corrected in this commit; F4 HEAD advanced (registry commit) outside the coverage exception; F5 the cover gate failed 15 tests under TMPDIR=/tmp (EDQUOT, Ghostscript write error) and Green's run passed 31 files and 620 tests. Closeout is not due: the track waits for spend Task QW5LZGtvVFZGalFhVW5VSQ. At closeout: run phase acceptance for Phase 4 at the final head, run the cover gate with TMPDIR set as in AGENTS.md (one run), then a new final acceptance; Phases 1 to 3 predate phase acceptance (decision 2026-12-12: record them as legacy, not re-run).

Phase 4 re-acceptance plan 2026-12-12: phase acceptance at 960217ad was blocked for missing reviews (phase-acceptance-p4-960217ad.json). Decisions: Review A runs on the diff c49b74eb..c964535c (family deepseek (deepseek/deepseek-flash#high)); Review B not applicable (waived); Review C carried forward from the r8 look judge c964535c (no product path changed after it); adversarial waived as for c49b74eb. Then phase acceptance at the head of this commit plus the review result commit, then a new final acceptance (full suite with the AGENTS.md TMPDIR), then closeout only after Daniel answers spend Task QW5LZGtvVFZGalFhVW5VSQ.
Re-review at the head of the commit that holds this line (orchestrator decision 2026-12-12): Review A (deepseek) and the r8 look judge (Claude, Review C and UX) both re-run at that head, because a plan commit breaks carry-forward; their result files are committed as runs-only commits; phase acceptance and a new final acceptance follow at that head. No plan commit follows until the acceptances end.
