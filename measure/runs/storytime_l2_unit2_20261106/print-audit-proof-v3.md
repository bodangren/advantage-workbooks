# Print curriculum re-audit (J1): Storytime Level 2 unit 2, proof v3 (letter scale)

**Gate verdict:** FAIL pending pictures. Without the picture items that wait for delivery: 0 blockers, 0 majors, 3 minors (PASS on that scope). With them: 0 blockers, 4 majors, 6 minors. The letter fix closes n-1 and n-2. The re-audit found 0 new faults.

- Date: 2026-11-27. Auditor: an independent Claude session (Opus 5.5), report-only. This session did not build proof v1, v2 or v3, did not write commit `ddb12000`, and changed no proof file.
- Track: `storytime_l2_unit2_20261106`, plan Tasks 5.5 and 5.10. Checklist: print-curriculum-audit skill, items C1, C2, C4, and J1 for the change from v2 to v3.
- Proof: `~/Desktop/handoff/storytime-l2u2-proof-v3-2026-11-27/`. MANIFEST.txt SHA-256 `ba1a2f183fb49916fbb235d0f513e34673ee8f3900cdbceca9d91db327de3b72`. `sha256sum -c MANIFEST.txt`: 113 lines, 0 failed.
- Base: proof v2 `~/Desktop/handoff/storytime-l2u2-proof-v2-2026-11-27/` (MANIFEST SHA-256 `74b5ae2b17b1344d4d6e862945cbec693360775632f7df01ddf3ed8cf5a0ae75`) and its audit `print-audit-proof-v2.md`.
- Crops (CR): `~/Desktop/handoff/storytime-l2u2-proof-v3-audit-2026-11-27/crops/`. Work files and scripts: `~/.cache/j1-v3/`.
- Renders, each in one heavy-run: `pdftoppm -r 100 -gray` of all 136 pages of v2 and v3; `-r 600` of the 7 letter pages of v2 and v3; `-r 200` of all v3 pages and `-r 300` of the 7 song-code pages for the QR decode. `gs -sDEVICE=inkcov` of the 7 letter pages (TMPDIR in the cache, not /tmp).
- Thai: this report prints no Thai. The text compare and the teacher-key check used copies with every character from U+0E00 to U+0E7F removed (0 Thai characters left).

## 1. Scope of the change from v2 to v3

| Check | Result | Proof |
|---|---|---|
| Page diff of the student book, 100 dpi, gray, pixel compare | Exactly 7 pages differ: p4, 22, 40, 58, 76, 94, 112. The other 129 pages are pixel-identical to v2. On each changed page the difference is only in the band of the letter row (100 dpi bbox y 190 to 288, x 94 to 602). | CR `v2-v3-page-diff-100dpi.txt` |
| Page count | 136 (v2 136). A4 portrait. | `pdfinfo` |
| Student text | The word list of every page is equal to v2 (136 of 136 pages). | `pdftotext -layout` of both books, Thai removed, word multiset per page |
| Other files | 87 files have the same SHA-256 in v2 and v3: the teacher book, the fold test and the lead sheet, the 14 A3 readers, the card kit, both covers, the step map, the 8 week files, the text gate, the English diff, and the non-student contact sheets. 4 text files differ only by the new student-book lines: `README.md`, `pdffonts.txt`, `print-gate.txt`, `qr-report.txt`. The student PDF, its 12 contact sheets, 1 changed-pages sheet, and 8 maker crops are new (v2 had its own student PDF, sheets, and 5 crops). | CR `file-hash-compare-v2-v3.txt` |
| Code scope | `ddb12000` changes `letter-strokes.ts` and `student-book.ts` only. `letterPrintData` applies 0.85 when the unit is above 1. Only Level 2 units 1 and 2 have print data. Unit 1 keeps its v2 table. | `git show ddb12000`; `meta` of `content/storytime/**/w*.json` |

## 2. n-1 and n-2 on the 7 letter pages (600 dpi)

The gap is from the INNER edge of the top frame line (0.51 to 0.55 mm line) to the first ink pixel (value under 250) in the cell. The model cell, the 3 trace cells, and the dot cell were measured.

| Letter | Page | Smallest top gap v3 (mm) | v2 (mm) | Bottom gap (mm) | Smallest side gap (mm) | Trace letter height (mm) | x part (mm) | Stem (mm) | Guide line (mm) |
|---|---|---|---|---|---|---|---|---|---|
| d | 4 | 2.46 (model "2" and stem) | 1.52 | 8.42 | 6.52 | 17.82 | 11.68 (bowl) | 2.07 | 0.51 |
| a | 22 | 6.48 (model "1") | 4.40 | 8.42 | 6.10 | 11.68 | 11.68 | 2.03 | 0.51 |
| e | 40 | 8.72 | 6.73 | 8.42 | 5.88 | 11.68 | 11.68 | 2.03 | 0.51 |
| h | 58 | 2.24 (start dot, trace and dot cells) | 1.27 | 8.59 | 5.42 | 17.86 | 11.39 (shoulder) | 2.07 | 0.51 |
| o | 76 | 6.31 (model "1") | 4.28 | 8.42 | 6.73 | 11.64 | 11.64 | 2.07 | 0.51 |
| f | 94 | 2.12 (start dot, trace and dot cells) | 1.31 | 8.21 | 5.00 | 17.99 | 10.92 (cross bar) | 2.03 | 0.51 |
| g | 112 | 7.03 (model "1") | 5.08 | 3.56 (descender) | 6.31 | 16.55 | - | 2.03 | 0.51 |

Stem: the mode of the horizontal grey run widths in the first trace cell. Guide line: the mode of the black run widths in the model cell. Proof: CR `letter-cells-600dpi-measure-v3.txt`, `letter-metrics-600dpi-v3.txt`, `v3-letter-cells-sheet-600dpi.png`, `v3-p<N>-letter-row-600dpi.png`, `v3-model-cells-d-h-f-g-600dpi.png`.

- n-1: the smallest gap of all 7 letters is 2.12 mm (f). Every gap is 1.5 mm or more. My numbers agree with the README table within 0.04 mm (e: 8.72 against 8.76). No ink touches a frame or the cell edge: the smallest side gap is 5.00 mm (f model, cross-bar arrow) and the smallest bottom gap is 3.56 mm (g descender).
- n-2: all 7 letters share one scale. The trace heights of v3 divided by v2 are 0.849 (a, e), 0.846 (o), 0.848 (g), 0.944 (d), 0.948 (h), and 0.957 (f). These ratios are 0.85, 0.85/0.9, and 0.85/0.89. The stems are 2.03 to 2.07 mm on all 7 (v2: 2.12 and 2.37 to 2.41). The model guide line is 0.51 mm on all 7. The start dots are 2.16 mm on all 7.
- Size for a child's trace: the x part is 10.9 to 11.7 mm, the ascender letters are 17.8 to 18.0 mm high, and the stroke is about 2 mm. The model letter has the same size as the trace letters. The letters stay large in the 24 x 29 mm cell, and much larger than the trace words of the facing pages.
- Proportions: d, h and f stand 1.53 to 1.65 times the x part; the bowls of d, a, e, o, g share one height (11.64 to 11.68 mm). The font keeps its natural proportions, because one scale moves all 7 letters about the same baseline.
- Guides, dots and numbers: each guide path lies on its grey letter. Each start dot sits on the start of stroke 1 in the model, the 3 trace cells and the dot cell (d, a, g at the top right of the bowl; e at the left end of the bar; h at the top of the stem; o at the top; f at the end of the hook). Each stroke number sits next to the start of its stroke. The d model "1" overlaps the grey stem, as in v2; it stays readable (black on grey). This is not new and is not a fault.

## 3. Regression checks (new faults that the change could cause)

| Check | Status | Proof | Note |
|---|---|---|---|
| Trace-cell dots on the strokes | closed (no new fault) | CR `v3-letter-cells-sheet-600dpi.png` | 7 of 7 letters, all trace cells. |
| Stroke numbers and fan on the strokes | closed (no new fault) | CR `v3-model-cells-d-h-f-g-600dpi.png`; CR `v2-v3-page-diff-100dpi.txt` | Model numbers move with the scale. The trace fan of p95 is pixel-identical to v2. |
| Dictation rows and write-it parts (p5, 23, 41, 59, 77, 95, 113) | closed (no new fault) | CR `v2-v3-page-diff-100dpi.txt` | Pixel-identical to v2. On the 7 letter pages, the Read it and Tricky words parts are outside the changed band. |
| Teacher key references to the letter pages | closed (no new fault) | Teacher book SHA-256 equal to v2; `pdftotext` (Thai removed) | The 7 lines "A3 (Form it)" point to 4 (d), 22 (a), 40 (e), 58 (h), 76 (o), 94 (f), 112 (g). The student pages did not move. |
| Page count | closed (no new fault) | `pdfinfo` | 136. |
| QR codes of the student book | closed (no new fault) | CR `qr-decode-own-v3.txt` | Own jsQR decode: 28 of 28, every address equal to `qr-report.txt`. The 7 song codes decode on a 300 dpi crop; at 200 dpi full page jsQR reads only the book code beside them. The QR pages are pixel-identical to v2. |
| PDF/X-1a, fonts, ink of the new student file | closed (no new fault) | `strings`, `pdffonts`, `gs inkcov` | PDF/X-1a:2001 and Japan Color 2001 Coated; 5 fonts, all embedded; 0 Type 3. C = M = Y = 0 on the 7 changed pages. |

## 4. Status of the findings

| Id | Item | Severity | Status in v3 | Proof | Fix |
|---|---|---|---|---|---|
| n-1 | C1, C2 | minor | closed | Section 2 | - |
| n-2 | C4 | minor | closed | Section 2 | - |
| M-2 | D5 | major | open, waiting for pictures | Fold test and A3 reader files equal to v2 | The Forge pictures, then a re-check. |
| M-3 | D5 | major | open, waiting for pictures | Same | Same. |
| M-4 | D1 | major | open, waiting for pictures | Pages pixel-identical to v2 | Same. |
| M-5 | D1 | major | open, waiting for pictures | Card kit equal to v2 | Same. |
| m-4 | D5 | minor | open, waiting for pictures | Pages pixel-identical to v2 | Same. |
| m-5 | D1 | minor | open, waiting for pictures | Pages pixel-identical to v2 | Same. |
| n-3 | D1 | minor | open, waiting for pictures | Pages pixel-identical to v2 | A plain egg in the picture request. |
| m-3 | B3 | minor | open, Daniel's Thai gate | Page pixel-identical to v2 | Daniel decides. |
| m-7 | G1 | minor | open, Daniel's Thai gate | Pages pixel-identical to v2 | Daniel decides. |
| n-4 | H1 | minor | open, Daniel decides (unchanged from v2) | Pages pixel-identical to v2 | Send the 7 English home-card paragraphs to Daniel. Default: print as is. |

New findings of this re-audit: 0.

## 5. Item results of this re-audit

| Item | Result | Severity | Proof | Note |
|---|---|---|---|---|
| C1 | pass | - | CR `v3-letter-cells-sheet-600dpi.png`, `v3-model-cells-d-h-f-g-600dpi.png` | Each guide shows its own letter, complete, on the grey letter. |
| C2 | pass | - | CR `letter-cells-600dpi-measure-v3.txt`, `v3-letter-cells-sheet-600dpi.png` | n-1 closed. Every start dot on stroke 1 in every cell; smallest top gap 2.12 mm. |
| C4 | pass | - | CR `letter-metrics-600dpi-v3.txt` | n-2 closed. One scale (0.85), equal stems and guide line; 7 different paths. |
| J1 | pass | - | This report | n-1 and n-2 re-checked; one regression pass of the v3 change. The other v2 items are not repeated. |

## 6. Summary counts

| Severity | Without the picture items | With the picture items |
|---|---|---|
| Blocker | 0 | 0 |
| Major | 0 | 4 (M-2, M-3, M-4, M-5) |
| Minor | 3 (m-3, m-7, n-4) | 6 (add m-4, m-5, n-3) |

## Notes

- Future units: `letterPrintData` applies 0.85 to every unit above 1. A later unit with a new letter must pass the same 1.5 mm check at that scale.
- After the Forge pictures arrive, re-check M-2, M-3, M-4, M-5, m-4, m-5 and n-3 on the rebuilt pages, and do one more pass of section D.
- The minors go to Daniel with a default: the print order goes ahead, and Daniel decides each minor.

**Gate verdict:** FAIL pending pictures. 0 blockers, 0 majors, 3 minors without the 7 picture items that wait for delivery; 0 blockers, 4 majors, 6 minors with them. n-1 and n-2 are closed; 0 new faults.
