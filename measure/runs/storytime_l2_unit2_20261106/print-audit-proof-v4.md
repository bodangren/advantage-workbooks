# Print curriculum re-audit (J1): Storytime Level 2 unit 2, proof v4

**Gate verdict:** PASS WITH FIXES. 0 blockers. 1 major (M-5, the 14 card pictures; open, in work at Forge, request r2). 7 minors. M-5 does not stop the gate by the orchestrator rule. The A6 card kit waits for M-5. The other print files can go ahead.

- Date: 2026-11-29. Auditor: an independent Claude session (Opus 5.5), report-only. This session did not build proof v1 to v4, did not place the fix pictures, and changed no proof file.
- Track: `storytime_l2_unit2_20261106`, plan Task 5.5 (fix batch of the Forge pictures and Task 5.5b, the ten rows). Checklist: print-curriculum-audit skill v1.1, items A1 to J1.
- Proof: `~/Desktop/handoff/storytime-l2u2-proof-v4-2026-11-28/`. `sha256sum -c MANIFEST.txt`: 95 of 95 OK, 0 failed.
- Base: proof v3 `~/Desktop/handoff/storytime-l2u2-proof-v3-2026-11-27/` and the audits of v1, v2 and v3 (`Workbooks/measure/runs/storytime_l2_unit2_20261106/print-audit-proof-v1.md`, `-v2.md`, `-v3.md`).
- Crops (CR): `~/Desktop/handoff/storytime-l2u2-proof-v4-audit-2026-11-29/crops/`. Work files: `~/.cache/j1-v4/`.
- Renders, each in one heavy-run: `pdftoppm -gray -r 100` of all 136 student pages; `-r 50` of the fold test and the A6 card kit of v3 and v4; `-r 25` of The Den and The Hen and the Hat A3 readers of v3 and v4; `-r 300` of 24 student pages (the 12 changed pages, the 7 letter pages, 5 write pages); `-r 300 -gray` of the 21 QR pages; `-r 120` of the 47 A6 card pages; `-r 100` and `-r 30` of the 2 changed A3 reader books; `-r 150` of fold-test p35 and p46. Ink: `gs -sDEVICE=inkcov` of the student book and the fold test.
- Thai: this report prints no Thai. Thai items are "for Daniel's Thai check". The week-data read removed every character from U+0E00 to U+0E7F first.

## 1. Scope of the change from v3 to v4

| Check | Result | Proof |
|---|---|---|
| Own page compare, student book (100 dpi) | 12 pages differ: p24, 40, 42, 55, 72, 76, 78, 96, 130, 133, 134, 136. The other 124 pages are pixel-identical to v3. This agrees with the README and its addendum (p24 and p42 from Task 5.5b). | CR `page-diff-v3-v4-own.txt` |
| Own page compare, fold test (50 dpi) | 2 pages differ: p35 and p46. | CR `page-diff-v3-v4-own.txt` |
| Own page compare, A6 card kit (50 dpi) | 5 pages differ: p6, 7, 9, 11, 13. | CR `page-diff-v3-v4-own.txt` |
| Own page compare, A3 readers (25 dpi) | The Den p8 and The Hen and the Hat p9 only. | CR `page-diff-v3-v4-own.txt` |
| Text layer (`pdftotext -layout`) | Student book v3 = v4; fold test v3 = v4. | CR `page-diff-v3-v4-own.txt` |
| Copied files | The teacher book, `step-map-u2.json`, `text-gate-v2.txt`, `english-r2-diff.md`, the fold-test lead sheet, and both covers have the same SHA-256 as in v3. | `sha256sum` of each pair |
| Week data | Against v3, only `approval.thai` differs in w09 to w16. It records Daniel's "Ok" of 2026-11-28 for the 29 Thai fix lines. | JSON compare of the 8 files |

## 2. Status of the earlier findings

| Id | Item | Severity | Status in v4 | Proof | Note |
|---|---|---|---|---|---|
| B-1 | E1, F3 | blocker | closed in v2, still closed | CR `w16-p133-review2-egg.png` | Rows 4 and 5: apple, egg, elephant, ant. The new egg is a plain oval. |
| M-1 | C1, C2 | major | closed in v2, still closed | CR `u2-letter-rows-all-weeks-300dpi.png` | Letter rows pixel-identical to v3. |
| M-2 | D5 | major | **closed** | CR `w12-p72-reader-hen-p9-get-off.png`, `a3-hen-reader-v4-sheet.png`, `fold-test-p35-p46-150dpi.png` | The hen sits in the hat on the mat. Dad points at it. Same in the student book, the fold test and the A3 reader. Page 10 follows from page 9. |
| M-3 | D5 | major | **closed** | CR `w11-p55-reader-den-p8-pip-sat-on-top.png`, `a3-den-reader-v4-sheet.png`, `fold-test-p35-p46-150dpi.png` | Pip sits on top of the standing den (blanket on two chairs). The den matches page 3 "Tom set up a den." The tops on the floor do not confuse the sentence. |
| M-4 foot | D1 | major | **closed** | CR `w14-p96-check-row2-foot.png`, `w16-p130-benchmark-egg-foot.png`, `w16-p134-review3-foot.png` | A bare foot with 5 toes. No child. |
| M-4 dot | D1 | major | **closed** | CR `w13-p78-check-dot-mop.png` | A solid black disc on a square of paper. No ring. |
| M-4 mop | D1 | major | **closed** | CR `w13-p78-check-dot-mop.png`, `w13-p76-read-it-mop.png` | A long handle and one mop head. |
| M-4 ten | D1 | major | **closed** (Task 5.5b) | CR `w10-p24-check-row3-ten.png`, `w11-p42-check-egg-ten.png` | The numeral 10 over 10 dots, as Review 2 uses. |
| M-5 | D1 | major | **3 of 17 cards closed; 14 open, in work** | CR `card-kit-A6-v4-sheet-1.png` to `-3.png` | Foot, dot and egg cards show the new pictures. Hand, leg, elbow, man, pan, hen, top, tag, peg, plane, box, bike, truck and chair still show reader scenes or a whole child. Forge draws the line art now (request r2). |
| M-6 | E1 | major | closed in v2, still closed | Student text layer equal to v3 | - |
| m-1, m-2, m-6, m-8, m-9, m-10 | - | minor | closed in v2, still closed | Hash and text equality to v3 | - |
| m-3 | B3 | minor | open, Daniel decides | Page pixel-identical to v3 | The scissors icon and the "cut out of the book" line. The line is Thai and English: for Daniel's Thai check. |
| m-4 | D5 | minor | open | Pages p30 and p47 pixel-identical to v3 | Forge got no row for the skirt and "Under the table". |
| m-5 | D1 | minor | open | Pages p58 and p112 pixel-identical to v3 | Forge got no row for the hen and tag thumbnails. |
| m-7 | G1 | minor | open, Daniel decides | Pages p132 to p136: text layer equal to v3 | English-only review instructions. A Thai line is for Daniel's Thai check. |
| n-1, n-2 | C1, C2, C4 | minor | closed in v3, still closed | Letter rows pixel-identical to v3 | - |
| n-3 | D1 | minor | **closed** | CR `w11-p40-read-it-egg.png`, `w11-p42-check-egg-ten.png`, `w16-p133-review2-egg.png`, `w16-p136-review-egg.png`; card `card-kit-A6-v4-sheet-1.png` | One plain smooth oval. No lines inside. It does not read as a ball. |
| n-4 | H1 | minor | open, Daniel decides | `english-r2-diff.md` hash-equal to v3 | English home-card text has no approved draft. Default: print as is. |

## 3. Item table of the re-audit

| Item | Result | Severity | Proof | Note |
|---|---|---|---|---|
| A1 | pass | - | `pdfinfo` of every file; unit 1 `PRINT-ORDER.md` (as in the v1 and v2 audits) | Student 136 p and fold test 84 p, A4 portrait. A3 readers 12 p, A3 landscape. A6 kit 47 p and stickers 1 p, A4 portrait. A5 kit 10 p, A4 landscape. All equal to v3. |
| A2 | pass | - | `strings` (PDF/X-1a:2001, JC200103, Japan Color 2001 Coated) of the 5 rebuilt PDF/X files; `pdffonts`; `print-gate.txt` | Every font embedded; 0 Type 3. The teacher book and covers are hash-equal to v3. The A3 readers are not PDF/X; they are office prints, as in unit 1. |
| A3 | pass | - | CR `inkcov-student-v4.txt`, `inkcov-fold-v4.txt`; CR `a3-den-reader-v4-sheet.png` | C = M = Y = 0 on 136 student pages and 84 fold-test pages. The A3 readers are color. The teacher book is hash-equal to v3. |
| A4 | pass | - | `pdfinfo` | Student 136; fold test 84; teacher 233 (wire-o exception, m-1 closed in v2). |
| A5 | pass | - | `pdftotext` grep of the student book and the fold test | 0 placeholder text. |
| A6 | pass | - | CR `w11-p55-…`, `w12-p72-…`, `w13-p78-…`, `w14-p96-…`, `w16-p130-…` | No new picture loses content at an edge. |
| B1 | pass | - | Lead sheet hash-equal to v3 | Print line present (m-2 closed in v2). |
| B2 | pass | - | CR `fold-test-p35-p46-150dpi.png`; CR `page-diff-v3-v4-own.txt` | The 2 new pictures sit on the same leaf sides, in the same direction as v3. The other 82 pages are pixel-identical. |
| B3 | fail | minor | Student p9, pixel-identical to v3 | m-3, open for Daniel. |
| B4 | pass | - | CR `fold-test-p35-p46-150dpi.png` | Fold ticks and fold labels unchanged. |
| B5 | n.a. | - | - | No how-to diagram in this proof. |
| B6 | pass | - | README "Files" and "Builds"; CR `page-diff-v3-v4-own.txt`; `pdfimages -list` of the teacher book (0 raster images) | The picture change rebuilt the student book, fold test, A3 readers and card kit. The changed pages are exactly the pages of the 6 rows and the 2 ten rows. No picture feeds the teacher book. |
| C1 | pass | - | CR `u2-letter-rows-all-weeks-300dpi.png`, `w09-p4-letter-row-300dpi.png` to `w15-p112-letter-row-300dpi.png` | Each guide shows its own letter, complete. |
| C2 | pass | - | Same crops; v3 audit CR `letter-cells-600dpi-measure-v3.txt` (rows pixel-identical) | Every start dot on stroke 1, in every cell. Smallest top gap 2.12 mm (v3 measure). |
| C3 | pass | - | Same crops | The arrows agree with the formation words printed under each row. |
| C4 | pass | - | Same crops | 7 different paths; one scale. |
| C5 | pass | - | Same crops | Model black, trace grey, "Dot" cell with the dot only, "My own" empty. |
| C6 | pass | - | CR `u2-write-pages-p5-p113-60dpi-sheet.png`, `w09-p5-write-page-300dpi.png` | Trace words sit on their lines. Pixel-identical to v3. |
| C7 | pass | - | CR `u2-letter-rows-all-weeks-300dpi.png` | Model, trace x3, dot, own. |
| D1 | fail | major (M-5, in work) and minor (m-5, n-5) | CR `card-kit-A6-v4-sheet-1.png` to `-3.png`, `card-A6-p4-ten-120dpi.png` | M-4 and n-3 closed. M-5: 14 cards open. n-5 is new. |
| D2 | pass | - | Week data; CR sheets | No new word. |
| D3 | pass | - | Student p4, 22, 40, 58, 76, 94, 112 | Tricky-word boxes have no picture. |
| D4 | pass | - | CR `w13-p78-check-dot-mop.png`, `w14-p96-…`, `w16-p133-…`, `w16-p134-…`, `w16-p136-…` | Each check row has one answer. Review 3: /f/ fish, foot; /o/ octopus, ox. |
| D5 | fail | minor | CR `w11-p55-…`, `w12-p72-…`, `a3-den-reader-v4-sheet.png`, `a3-hen-reader-v4-sheet.png` | M-2 and M-3 closed. m-4 stays open. |
| D6 | pass | - | Teacher book hash-equal to v3; student text layer equal | The named words did not change; their pictures are on the pages. |
| D7 | fail | minor | CR `card-A6-p11-face-120dpi.png`; `a3-hen-reader-v4-sheet.png` | n-6 is new. The new pictures match the cast: Dad in the polo shirt, the same hen, the same den set. No real child's face. |
| E1 | pass | - | Student text layer equal to v3 | B-1 and M-6 stay closed. |
| E2 | pass | - | Week data equal to v3 (except `approval.thai`) | - |
| E3 | pass | - | Same | - |
| E4 | pass | - | Same; CR `a3-den-reader-v4-sheet.png` | Word lists on pages 2 and 12 unchanged. |
| E5 | pass | - | Student text layer equal to v3 | - |
| E6 | pass | - | Same | - |
| E7 | pass | - | Same | - |
| F1 | pass | - | Text layer equal; `step-map-u2.json` hash-equal | - |
| F2 | pass | - | Teacher book hash-equal; student page numbers unchanged | - |
| F3 | pass | - | Same | - |
| F4 | pass | - | CR student sheets in `~/.cache/j1-v4/cs/` | Page order unchanged. |
| F5 | pass | - | Same | - |
| F6 | pass | - | `step-map-u2.json` hash-equal | - |
| G1 | fail | minor | Student p132 to p136 | m-7, open for Daniel. |
| G2 | pass | - | Student p6, p130, p131 | - |
| G3 | pass | - | Text layer equal to v3 | - |
| G4 | pass | - | CR `w16-p136-review-egg.png` | Sort pictures mixed. |
| G5 | pass | - | Student p78, p96, p130 to p136 | Score boxes present. |
| G6 | pass | - | CR student sheets | - |
| H1 | fail | minor | `english-r2-diff.md` hash-equal to v3 | n-4, open for Daniel. |
| H2 | pass | - | `sha256sum -c MANIFEST.txt` 95 of 95; own hash compare of 7 copied files | The README status words ("unchanged", "pixel-identical", "same bytes") are true. |
| H3 | pass | - | `pdftotext` grep (colour, favourite, mum: 0) | - |
| H4 | pass | - | `approval.thai` of w09 to w16 (2026-11-28) | No new Thai line in v4. m-3 and m-7 are for Daniel's Thai check. |
| H5 | pass | - | `pdftotext` grep (GSE, Pearson, YLE, Cambridge, CEFR: 0) | Titles carry "Storytime Advantage". |
| I1 | pass | - | CR `qr-decode-own-v4.txt` | Own jsQR decode: 28 of 28 student codes, each equal to `qr-report.txt`. The A3 QR pages are pixel-identical to v3. The covers are hash-equal to v3. |
| I2 | n.a. | - | - | Waits for the deploy (Task 6.5). |
| J1 | pass | - | This report | Every open finding re-checked; one full pass of sections C and D on the v4 pages. |

## 4. Findings

1. **M-5 (D1), major, open, in work.** A6 card kit: p2 (hand), p3 (man, pan), p5 (hen), p6 (top), p7 (tag, peg), p8 (leg), p9 (elbow), p17 (box), p18 (chair), p24 (bike, truck), p25 (plane). CR `card-kit-A6-v4-sheet-1.png` to `-3.png`.
   - What is wrong: 14 cards still show a reader scene or a whole child. The word object is small or not visible: hand, leg, elbow, man, pan, hen, top, tag, peg, plane, box, bike, truck, chair.
   - Fix: Forge delivers the line art (request r2). Then the maker adds the 14 card rows to the unit 2 picture list and rebuilds the A6 card kit. Then re-audit the A6 kit only.
2. **m-3 (B3), minor, open.** Student p9 and each reader leaf.
   - What is wrong: the scissors icon and "cut out of the book" suggest a cut. The leaves tear at the perforation.
   - Fix: Daniel decides. Default: keep, as in unit 1. The line holds Thai: for Daniel's Thai check.
3. **m-4 (D5), minor, open.** Student p30 top ("Put on your skirt.") and p47 top ("Where is Sam? Under the table.").
   - What is wrong: p30 shows a dungaree dress, not a skirt. p47 shows two children under the table.
   - Fix: send both rows to Forge. Default: print as is; Daniel decides.
4. **m-5 (D1), minor, open.** Student p58 and p112, Read it line 2.
   - What is wrong: the thumbnails are reduced reader scenes. The hen (p58) is very small. The tag (p112) is not visible.
   - Fix: crop each thumbnail to the object, or send the rows to Forge. Default: print as is.
5. **m-7 (G1), minor, open.** Student p132 to p136.
   - What is wrong: the review instructions are English only. The child works alone at the paper center.
   - Fix: Daniel decides. A Thai line is for Daniel's Thai check. Default: print as is.
6. **n-4 (H1), minor, open.** Student p8, 26, 44, 62, 80, 98, 116 (English home-card side).
   - What is wrong: no approved draft holds the English parent text.
   - Fix: send the 7 paragraphs to Daniel on one page. Default: print as is.
7. **n-5 (D1), minor, new.** A6 card kit p4, card "ten" (CR `card-A6-p4-ten-120dpi.png`).
   - What is wrong: the card shows 10 apples in 2 rows and no numeral. A child can name it "apples". The student book now uses the numeral-10 picture on p24, p42 and p133, so the card and the book differ.
   - Fix: point the "ten" card to the numeral-10 picture (`l2/media/w02/family/ten.jpg`, as the check rows use). Rebuild the A6 kit with the M-5 batch.
8. **n-6 (D7), minor, new.** A6 card kit p11, card "face" (CR `card-A6-p11-face-120dpi.png`).
   - What is wrong: the card shows a black outline face. All other picture cards show color pictures.
   - Fix: give the face card a color picture in the M-5 batch. Default: print as is.

## 5. Summary counts

| Severity | Count | Ids |
|---|---|---|
| Blocker | 0 | - |
| Major | 1 (open, in work; not counted for the gate by the orchestrator rule) | M-5 |
| Minor | 7 | m-3, m-4, m-5, m-7, n-4, n-5 (new), n-6 (new) |

Items: 53. Pass 45, fail 6 (B3, D1, D5, D7, G1, H1), n.a. 2 (B5, I2). One finding can fail more than one item.

Earlier findings closed in this proof: M-2, M-3, M-4 (foot, dot, mop, ten), n-3, and the foot, dot and egg cards of M-5. New faults in the changed pages: 0. New findings from the full D pass: 2 minors (n-5, n-6), both on unchanged cards.

## 6. Notes

- README claims checked: the page lists of the main body and the addendum, the equal text layer, the PDF/X gate, the QR codes, and the "not PDF/X" note of the A3 readers are true.
- `fix-pictures/fix-pictures-placement.md` still says the ten rows go back to Forge. The addendum (Task 5.5b) closed this with the numeral-10 picture. The maker can update the record.
- Outside the print gate: the app pictures of The Den and The Hen and the Hat (`content/storytime/l2/media/w11` and `w12`) still show the v1 pictures of M-2 and M-3. These pictures contradict the story. The PM decides if the app gets the new pictures.
- Print order default: the student book, the teacher book, the fold test, the A3 readers, the A5 kit, the stickers and the covers go ahead. The A6 card kit waits for M-5 and its re-audit. Daniel decides each minor.

**Gate verdict:** PASS WITH FIXES. 0 blockers, 0 majors that stop the gate (M-5 open, in work), 7 minors. The print order goes ahead without the A6 card kit. The A6 card kit waits for the M-5 line art and a re-audit. The 7 minors go to Daniel.
