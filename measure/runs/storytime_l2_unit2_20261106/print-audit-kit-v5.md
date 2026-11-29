# Print curriculum re-audit (J1, kit only): Storytime Level 2 unit 2, A6 card kit, proof v5

**Gate verdict:** FAIL. 0 blockers, 1 major (n-7, the elbow card on page 9), 2 minors (n-8, n-9). M-5, n-5 and n-6 are closed on 15 of 16 cards. The A6 card kit waits for one new elbow picture and a re-check of page 9 only.

- Date: 2026-11-29. Auditor: an independent Claude session (Opus 5.5), report-only. This session did not build the kit and did not place the pictures. It changed no proof file.
- Track: `storytime_l2_unit2_20261106`, Task 5.5e (kit-only re-audit) and Task 5.5g (card fix table, commit b41405cd). Checklist: print-curriculum-audit skill, items A1 to J1, kit scope.
- Target: `card-kit/Storytime-Advantage-L2-U2-Card-Kit-A6-v5_PDFX-1a.pdf`, 47 pages. Base: the v4 kit and the v4 audit `~/Desktop/handoff/storytime-l2u2-proof-v4-2026-11-28/print-audit-proof-v4.md`.
- Work files and crops (CR): `~/Desktop/handoff/storytime-l2u2-proof-v5-audit-2026-11-29/` and its `crops/` folder.
- Renders, each one page per `pdftoppm` call, inside `heavy-run.sh`: `-r 100` color of all 47 pages of the v5 and the v4 kit; `-r 300` of the 13 changed pages; `-r 100` of student pages 30 and 47 of v4 and v5.
- Thai: the A6 kit has 0 Thai characters in its text layer. This report prints no Thai.

## 1. Check table

| Check | Item | Result | Severity | Proof | Note |
|---|---|---|---|---|---|
| 1. M-5: the 14 cards show their object | D1 | fail | major (elbow only) | CR `changed-cards-16-sheet.png`, `thumb-size-16-cards.png`, `card-<word>-p<n>-300dpi.png` | 13 of 14 pass: hand, leg, man, pan, hen, top, tag, peg, plane, box, bike, truck, chair. Each shows one object, large, alone, on white. Elbow (p9) fails: see n-7. |
| 1a. Color and line versions | D1 | n.a. | - | README "Card pictures"; `pdfimages -list` (all images CMYK color) | The A6 kit uses color only. The kit uses no line art. |
| 1b. The 15 fix-table files | D1 | pass | - | Own SHA-256 of each file in `content/storytime/l2/print/u2/card-picture-fix.json` | 15 of 15 match the table. Page 9 prints `l2-w11-card-elbow-v2.png` (CR `elbow-source-v1-v2-line-v2.png`). |
| 2. n-5: ten card shows 10 | D1 | pass | - | CR `card-ten-p4-300dpi.png` | The numeral 10 over 2 rows of 5 dots. Same picture as the student book check rows. 800 px, 209 ppi (PM decision); the flat art prints sharp at 300 dpi. |
| 2. n-6: face card in color | D7 | pass | - | CR `card-face-p11-300dpi.png` | A color face of a smiling child, head and neck only. It matches the style of the other color cards. |
| 3. The other card pages | D1, D2 | pass | - | Own compare `page-diff-v4-v5-own.txt`; CR `a6-v5-sheet-p01-p08.png` to `a6-v5-sheet-p41-p47.png` | 34 pages are pixel-equal to v4 at 100 dpi. Only the 13 pages of the README differ. |
| 3. Word matches the picture | D1, D2 | pass (except elbow) | - | `pdftotext -layout` of v4 and v5: equal; per-page text of the 13 changed pages; CR sheets | Each word band on the 13 changed pages is pixel-equal to v4. Each word matches its picture. Elbow: see n-7. |
| 4. PDF/X-1a | A2 | pass | - | `strings`: GTS_PDFXVersion(PDF/X-1a:2001), JC200103, Japan Color 2001 Coated; `print-gate.txt` exit 0 | Same as v4. PDF 1.3. |
| 4. Fonts embedded | A2 | pass | - | `pdffonts` | 1 font, Andika-Bold, CID TrueType, embedded and subset. 0 Type 3. Same as v4. |
| 4. Page size | A1 | pass | - | `pdfinfo -box -f 1 -l 47` | 47 pages, A4 portrait, 594.96 x 841.92 pt. Four A6 cards on each sheet. Same as v4. |
| 4. Bleed and cut marks | A1, A6 | pass | - | `pdfinfo -box`; own compare of the cut lines and the page edges on the 13 changed pages | MediaBox = TrimBox = BleedBox on all 47 pages, as in v4. The grey cut lines and the page edges are pixel-equal to v4. Each new object sits 5.9 mm or more inside its card edge. |
| 4. Picture resolution | A2 | pass | - | `pdfimages -list` of the 13 changed pages | 1500 px pictures at 392 ppi; ten at 209 ppi. All CMYK. This agrees with the README. |
| 4. MANIFEST | H2 | pass | - | `sha256sum -c MANIFEST.txt` | 26 of 26 OK, 0 failed. The file list equals the folder contents. |
| Thai | H4 | pass | - | `pdftotext` of the kit | 0 Thai characters in the kit. Nothing for Daniel's Thai check in the kit. |
| m-4, for information | D5 | closed (not gated) | - | CR `student-p30-top-v4-left-v5-right.png`, `student-p47-top-v4-left-v5-right.png`; `page-diff.txt` | See section 3. |
| Re-audit | J1 | pass | - | This report | Every kit finding re-checked; one full pass of the 47 kit pages. |

## 2. Findings

1. **n-7 (D1), major, new.** A6 kit page 9, bottom right, card "elbow" (CR `card-elbow-p9-300dpi.png`, `thumb-size-16-cards.png`).
   - What is wrong: the picture shows an orange sleeve, a large round ball of skin, and a hand that points down. The hand has short round fingers and looks like a foot. At thumb size, a teacher names it "arm" or "hand", not "elbow". The "hand" card (p2) shows the same skin color and the same hand shape. This is a sound card for /e/. A child who says "hand" sorts it under /h/, which is also a unit 2 sound (hat, horse, house, hippo).
   - Fix: ask Forge for a new elbow picture. Show one bent arm from the side, with the elbow point at the center of the picture, and a complete hand with 5 fingers. Keep the hand small, so the elbow is the main shape. Then rebuild the A6 kit and re-check page 9 only.
2. **n-8 (D1), minor, new.** A6 kit page 7, top right, card "tag" (CR `card-tag-p7-300dpi.png`).
   - What is wrong: a round gold disc on a red ribbon loop. A teacher can name it "medal".
   - Fix: Daniel decides. Default: print as is. Option: a pet tag on a collar, or a paper tag with a string.
3. **n-9 (D1), minor, new.** A6 kit page 3, top left, card "man", and page 7, top right, card "tag" (CR `card-man-p3-300dpi.png`, `card-tag-p7-300dpi.png`).
   - What is wrong: the picture sits on a light grey square with a visible edge (tone 251 to 252 of 255). The background is not plain white. Some unchanged cards have the same square (mop, milk, dinosaur, guitar), and the v4 audit accepted them.
   - Fix: Daniel decides. Default: print as is. Option: set the background of the two files to pure white in the next rebuild.

## 3. m-4, for information (not gated)

- Student book p30 top, "Put on your skirt.": v5 shows the girl in a T-shirt. She holds out a full skirt at her waist. The mirror shows the same. The picture now matches the word. Closed.
- Student book p47 top, "Where is Sam? Under the table.": v5 shows one child under the table. The v4 picture showed two children. Closed.
- `page-diff.txt` lists the same pictures in fold test p16 and p27, and in the A3 readers Dress Up! p4 and Where Is Pip? p3. This report did not render those pages.

## 4. Summary counts

| Severity | Count | Ids |
|---|---|---|
| Blocker | 0 | - |
| Major | 1 | n-7 (elbow, p9) |
| Minor | 2 | n-8 (tag reads as a medal), n-9 (grey squares behind man and tag) |

Closed in this proof: M-5 (13 of 14 cards), n-5 (ten), n-6 (face). M-5 for the elbow card continues as n-7.

## 5. Notes

- README claims checked and true: the 13 changed pages, the equal text layer, the PDF/X gate, the fix-table SHA-256 values, the print size and ppi of each picture, and the MANIFEST.
- The text layer shows "fish" as "sh", because the "fi" ligature has no text map. The printed word is correct. The v4 kit has the same text layer.
- Page 44 has two "d" letter cards. The page is pixel-equal to v4, and the v4 audit accepted it. Two "d" tiles let a child build "dad".
- Print order default: the A6 kit waits for n-7 only. When the new elbow card passes a page 9 re-check, the kit can go ahead. Daniel decides n-8 and n-9.

**Gate verdict:** FAIL. 0 blockers, 1 major, 2 minors. The A6 card kit waits for one new elbow picture (n-7) and a re-check of page 9. The 2 minors go to Daniel.
