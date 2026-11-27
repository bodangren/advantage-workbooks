# Print curriculum re-audit (J1): Storytime Level 2 unit 2, proof v2

**Gate verdict:** FAIL pending pictures. Without the picture items that wait for delivery: 0 blockers, 0 majors, 6 minors. With them: 0 blockers, 4 majors, 8 minors.

- Date: 2026-11-27. Auditor: an independent Claude session (Opus 5.5), report-only. This session did not build proof v1 or v2, did not do the fix batch, and changed no proof file.
- Track: `storytime_l2_unit2_20261106`, plan Task 5.5. Checklist: print-curriculum-audit skill v1.1, item J1 (every failed item of v1, plus one full pass of sections C and D).
- Proof: `~/Desktop/handoff/storytime-l2u2-proof-v2-2026-11-27/` (109 files). MANIFEST.txt SHA-256 `74b5ae2b17b1344d4d6e862945cbec693360775632f7df01ddf3ed8cf5a0ae75`. `sha256sum -c MANIFEST.txt`: 0 failed.
- First audit: `measure/runs/storytime_l2_unit2_20261106/print-audit-proof-v1.md` (1 blocker, 6 majors, 10 minors).
- Crops (CR): `~/Desktop/handoff/storytime-l2u2-proof-v2-audit-2026-11-27/crops/`. Contact sheets of the 136 student pages: `.../storytime-l2u2-proof-v2-audit-2026-11-27/contact-sheets/`. Work files: `~/.cache/j1-audit/`.
- Renders, each in one heavy-run: `pdftoppm -r 300` of all 136 student pages; `-r 600` of the 7 letter rows and of p95; `-r 150` of teacher pages 220 to 233; `-r 200` of the A3 reader QR pages; `-r 300` of the covers; `-r 50` of v1 and v2 for a page diff. Ink coverage: `gs -sDEVICE=inkcov`.
- Thai: this report prints no Thai. The week-data reads used a Thai filter first (0 Thai characters in the filtered copies). The changed Thai key lines are Daniel's Thai gate. This audit checks only that each line exists and that its layout is clean.

## Scope of the change from v1 to v2

A page diff at 50 dpi (CR `v1-v2-page-diff-50dpi.txt`) gives 15 changed student pages: p4, 5, 23, 41, 43, 44, 58, 59, 77, 94, 95, 113, 115, 116, 133. The fold test (84 pages), the 14 A3 readers (168 pages), and the card kit (58 pages) did not change. The check pages did not change, because row 7 is a dictated word with empty sound boxes.

## Status of the v1 findings

| v1 id | Severity | Status in v2 | Proof | Note |
|---|---|---|---|---|
| B-1 | blocker | closed | CR `w16-p133-review2-300dpi.jpg`, `w16-p133-row4-pictures-300dpi.png`, `teacher-p228-review-key-150dpi.png` | Rows 4 and 5 show apple, egg, elephant, ant. Each row has 2 first-sound answers. The teacher key on p228 has the line "/a/: apple, ant; /e/: egg, elephant". |
| M-1 | major | closed | CR `w09-w12-w14-ascender-top-zoom-600dpi.png`, `w09-p4-letter-cells-600dpi.png`, `w12-p58-letter-cells-600dpi.png`, `w14-p94-letter-cells-600dpi.png`, `letter-cells-600dpi-measure.txt` | No ascender, hook, start dot or stroke number touches or crosses the frame. The margin is smaller than the README states: see n-1. The fix made a scale difference: see n-2. |
| M-2 | major | open, waiting for pictures | contact sheet `sheet07.jpg` (p72) | Unchanged; the page diff gives 0 changes in the fold test and the A3 reader. |
| M-3 | major | open, waiting for pictures | contact sheet `sheet05.jpg` (p55) | Unchanged. |
| M-4 | major | open, waiting for pictures | Contact sheets `sheet02.jpg`, `sheet04.jpg`, `sheet07.jpg`, `sheet08.jpg`, `sheet11.jpg`, `sheet12.jpg` (p24, p42, p76, p78, p96, p130, p134) | Unchanged: foot, dot, mop, ten pictures. |
| M-5 | major | open, waiting for pictures | CR `v1-v2-page-diff-50dpi.txt` (card kit 0 changes) | Unchanged. |
| M-6 | major | closed | `pdftotext` p43, p44, p115, p116; CR `contact-sheets/sheet04.jpg`, `sheet10.jpg` | Week 11: egg, elephant, elbow. Week 15: goat, girl, garden. Each word starts with the week's sound. |
| m-1 | minor | closed | `pdfinfo` (teacher 233 pages); unit 1 `PRINT-ORDER.md` line 36 ("wire-o") | Wire-o binding needs no multiple of 4. The README records the exception. The last page back is blank. |
| m-2 | minor | closed | `fold-test/Storytime-Advantage-L2-U2-Fold-Test-Lead-v2.pdf` (text); README line 43 | The lead sheet prints "Print at 100 %, both sides, flip on long edge." |
| m-3 | minor | open, Daniel decides | contact sheet `sheet01.jpg` (p9) | Unchanged. The unit 1 default keeps the scissors icon. |
| m-4 | minor | open, waiting for pictures | contact sheets `sheet03.jpg`, `sheet04.jpg` | Unchanged. |
| m-5 | minor | open, waiting for pictures | contact sheets `sheet05.jpg`, `sheet10.jpg` | Unchanged. |
| m-6 | minor | closed | `pdftotext` p5, 23, 41, 59, 77, 95, 113; `step-map-u2.json` | All 7 write-it parts print "D4·D5". No part prints a bare "D4". The map has a D4 entry and a D5 entry on each of these pages. |
| m-7 | minor | open, Daniel decides | contact sheets `sheet11.jpg`, `sheet12.jpg` (p132 to p136) | Unchanged: English-only instructions on the review pages. |
| m-8 | minor | closed | `pdftotext` p5 to p7 and the matching pages of each week; teacher E5 lines p29, 59, 89, 119, 149, 178, 208 | The row-7 words (dot, sad, den, had, not, hot, peg) print on no check page. Each uses taught letters and has 3 sound boxes. The teacher script names the same word. |
| m-9 | minor | closed | `english-r2-diff.md` | 409 sentences; each difference has a reason. The open question of the file is answered under n-4. |
| m-10 | minor | closed | CR `qr-decode-own.txt` (jsQR, this session) | 44 of 44 codes decode and match: 28 in the student book, 14 in the A3 readers, 2 LINE codes on the covers. |

## New findings of the re-audit

| Id | Item | Severity | Where | Fault | Fix |
|---|---|---|---|---|---|
| n-1 | C1, C2 | minor | p58 (h), p94 (f), trace and dot cells | The clear gap from the inner edge of the top frame to the start dot is 1.27 mm (h) and 1.35 mm (f). The v1 fix asked for 1.5 mm or more. The README gives 1.78 mm and 1.86 mm, because it measures from the outer edge of the 0.5 mm frame line. Nothing is cut and no dot touches the frame. | Lower the h and f start dots and ascenders by 0.25 mm, or Daniel accepts the gap. Correct the numbers in the README. |
| n-2 | C4 | minor | p4 (d), p58 (h), p94 (f) against p22 (a), p40 (e), p76 (o), p112 (g) | The fix prints d and h at 0.9 and f at 0.89 of the box font size (commit `9d77be00`). The d bowl is 12.3 mm high; the x-height of a, e, o is 13.6 mm. The stems are 2.12 mm wide for d, h, f and 2.37 to 2.41 mm for a, o, g. The unit's letters do not share one size. | Print all 7 letters at one scale, for example 0.9 for each letter. Or Daniel accepts the difference. |
| n-3 | D1 | minor | Egg picture: p40, p42 row 1, p130 row 2, p133 rows 4 and 5, p136 | The egg line art has meridian lines and one cross line. In black and white it can read as a ball. On p133 the child sorts it alone at the paper center, and "ball" does not start with /e/. The v1 audit passed this picture. | Add a plain egg (or an egg in a cup) to the picture request. Daniel decides. |
| n-4 | H1 | minor | English home-card side: p8, 26, 44, 62, 80, 98, 116 | The English parent text of the home cards (about 25 sentences of `home.activity.en` and `home.line.en`) prints in the book, but no approved draft holds it. r2 has no home-card lines. The Thai side has `approval.thai`. | Answer to the open question of `english-r2-diff.md`: yes, the English parent text needs its own check. Send the 7 paragraphs on one page to Daniel. Default: print as is. |

Proof for n-1 and n-2: CR `letter-cells-600dpi-measure.txt`, `u2-letter-scale-trace-cells-300dpi.png`, `u2-model-guides-300dpi.png`, `w09-w12-w14-ascender-top-zoom-600dpi.png`. The h and f stems end 0.3 mm higher than the round letters. This is the overshoot of the round letters, not a baseline change. Proof for n-3: CR `w16-p133-row4-pictures-300dpi.png`. Proof for n-4: `pdftotext` of p8, 26, 44, 62, 80, 98, 116; `english-r2-diff.md` class B.

## Checks of the README claims

| README claim | Own check | Result |
|---|---|---|
| B-1 fixed on p133 and on the key p228 | 300 dpi render of p133; 150 dpi render of teacher p228; text of p228 | True. |
| M-1: 1.5 mm or more (d 2.03, h 1.78, f 1.86 mm) | 600 dpi row measure from the inner frame edge: d 1.52 to 1.61 mm, h 1.27 mm, f 1.35 mm | Not true for h and f. See n-1. |
| M-6 home words | Text of p43, p44, p115, p116; render | True. |
| m-6 "D4·D5" on all 7 pages | Text of the 7 pages; bare "D4" 0 times | True. |
| m-8 row-7 word not on its page | Text of each check page; week data `check.items` | True. Two facing home-card pages hold the word in parent text (p25 "sad", p97 "hot"). This is not the task page, so it is not a fault. |
| m-2 print line | Lead sheet text | True. |
| m-9 diff file | Read the file; text of the home-card pages | True. Open question answered: n-4. |
| m-10 QR 44 of 44 | Own jsQR decode of all 136 student pages, 28 A3 pages and 4 cover pages | True: 44 of 44. |
| m-1 wire-o | Unit 1 `PRINT-ORDER.md`: teacher book wire-o | True. |
| 8 PDF/X files pass the print gate; fonts embedded | `strings` (PDF/X-1a:2001, Japan Color 2001 Coated) and `pdffonts` of the 8 files | True: 8 of 8; 0 fonts not embedded; 0 Type 3. |

## Item table of the re-audit

| Item | Result | Severity | Proof | Note |
|---|---|---|---|---|
| A1 | pass | - | `pdfinfo` | Student and teacher A4 portrait; fold test A4; A3 readers A3. |
| A2 | pass | - | `strings`, `pdffonts` of 8 PDF/X files | - |
| A3 | pass | - | CR `inkcov-student.txt`, `inkcov-teacher.txt`, `inkcov-foldtest.txt` | C=M=Y=0 on 136, 233 and 84 pages. |
| A4 | pass | - | `pdfinfo`; unit 1 `PRINT-ORDER.md` | m-1 closed. Student 136 pages. |
| A5 | pass | - | `pdftotext` grep of student and teacher text | 0 placeholder text. |
| A6 | pass | - | Contact sheets 1 to 12; CR `w16-p133-row4-pictures-300dpi.png` | No picture cut. |
| B1 | pass | - | Lead sheet text; README | m-2 closed. |
| B2 | pass | - | CR `v1-v2-page-diff-50dpi.txt` | The fold test is the v1 fold test (0 changed pages). |
| B3 | fail | minor | Contact sheet `sheet01.jpg` | m-3, open for Daniel. |
| B4 | pass | - | CR `v1-v2-page-diff-50dpi.txt` | Unchanged from v1. |
| B5 | n.a. | - | - | No how-to diagram. |
| B6 | pass | - | `git show 9d77be00`; letter search in `content/storytime/**/w*.json` | Only l2 w09, w12, w14 print d, h, f. No other book depends on the change. |
| C1 | pass | - | CR `u2-model-guides-300dpi.png`, `w09-w12-w14-ascender-top-zoom-600dpi.png` | Each guide shows its own letter, complete. M-1 closed. |
| C2 | fail | minor | CR `letter-cells-600dpi-measure.txt`, `u2-dictation-trace-rows-300dpi.png`, `w14-p95-trace-fan-600dpi.png` | n-1. Each start dot is on stroke 1 in every cell and trace word. |
| C3 | pass | - | CR `u2-model-guides-300dpi.png`; formation words in `pdftotext` | The 7 arrows agree with their words. |
| C4 | fail | minor | CR `u2-letter-scale-trace-cells-300dpi.png` | n-2. 7 different paths; no reused shape. |
| C5 | pass | - | CR `u2-model-guides-300dpi.png`, `u2-letter-scale-trace-cells-300dpi.png` | Model black, trace grey, Dot and My own empty. |
| C6 | pass | - | CR `u2-dictation-trace-rows-300dpi.png`; contact sheets | The trace words sit on their lines. |
| C7 | pass | - | CR `u2-model-guides-300dpi.png` | Model, trace x3, dot, own. |
| D1 | fail | major (waiting) and minor | Contact sheets; CR `w16-p133-row4-pictures-300dpi.png` | M-4, M-5, m-5 wait for pictures. n-3 is new. |
| D2 | pass | - | Week data; contact sheets | apple, ant, elbow, garden are common words. |
| D3 | pass | - | Contact sheets | Tricky words have no picture. |
| D4 | pass | - | CR `w16-p133-row4-pictures-300dpi.png`; contact sheets | Each check row has one answer for its sound. Review rows have the answers the key names. |
| D5 | fail | major (waiting) | Contact sheets `sheet05.jpg`, `sheet07.jpg` | M-2, M-3, m-4 wait for pictures. The other reader pages show their sentences. |
| D6 | pass | - | Teacher p228; week data | The pictures the key names are on the pages. |
| D7 | pass | - | Contact sheets | Cast-sheet look; no real child's face. |
| E1 | pass | - | Text of p43, p44, p115, p116, p133; week data | B-1 and M-6 closed. |
| E2 | pass | - | Week data `check.items` | The new row-7 words use taught letters. |
| E3 | pass | - | Week data `print.dictation`, `check.items` | - |
| E4 | pass | - | Contact sheets | Unchanged. |
| E5 | pass | - | `pdftotext` | - |
| E6 | pass | - | Student p133; teacher p228 | Review 2 now asks first sound only. |
| E7 | pass | - | Week data `opening` | Unchanged. |
| F1 | pass | - | `pdftotext` of the 7 write-it pages | m-6 closed. |
| F2 | pass | - | Teacher E5 lines p29 to p208 | The script names the page parts. |
| F3 | pass | - | Teacher p228; student p133; teacher E5 lines | B-1 closed. The key and the page ask the same task. |
| F4 | pass | - | Contact sheets | - |
| F5 | pass | - | Student p10, p16 | - |
| F6 | pass | - | `step-map-u2.json` against the page text | D4 and D5 map to the part that prints "D4·D5". The home card and book map entries print no code, as in v1. |
| G1 | fail | minor | Student p132 to p136 | m-7, open for Daniel. |
| G2 | pass | - | Student p6, p130, p131 | - |
| G3 | pass | - | `pdftotext` of the check pages | m-8 closed. |
| G4 | pass | - | Student p132 to p136 | The sort pictures are mixed. |
| G5 | pass | - | Student p6, p130 to p136 | Each check has a score box. |
| G6 | pass | - | Contact sheets | - |
| H1 | fail | minor | `english-r2-diff.md`; text of the English home-card pages | m-9 closed. n-4 is new. |
| H2 | pass | - | `sha256sum -c MANIFEST.txt` (0 failed) | - |
| H3 | pass | - | `pdftotext` grep (colour, favourite, mum: 0) | - |
| H4 | pass | - | README "Open" list; `~/Desktop/handoff/storytime-l2u2-thai-fix-check-2026-11-27/` | 21 Thai lines and 8 key lines go to Daniel. The 8 key lines exist and their layout is clean (p228; E5 lines). |
| H5 | pass | - | `pdftotext` grep | 0 GSE, Pearson, YLE, Cambridge, CEFR. |
| I1 | pass | - | CR `qr-decode-own.txt` | m-10 closed. 44 of 44. |
| I2 | n.a. | - | - | Waits for the deploy (Task 6.5). |
| J1 | pass | - | This report | Every v1 fail re-checked; one full pass of C and D on the v2 pages. |

## Summary counts

| Severity | Without the picture items | With the picture items |
|---|---|---|
| Blocker | 0 | 0 |
| Major | 0 | 4 (M-2, M-3, M-4, M-5) |
| Minor | 6 (m-3, m-7, n-1, n-2, n-3, n-4) | 8 (add m-4, m-5) |

Items: 53. Pass 44, fail 7 (B3, C2, C4, D1, D5, G1, H1), n.a. 2 (B5, I2). One finding can fail more than one item.

v1 findings: 17. Closed 9 (B-1, M-1, M-6, m-1, m-2, m-6, m-8, m-9, m-10). Open and waiting for pictures 6 (M-2, M-3, M-4, M-5, m-4, m-5). Open for Daniel 2 (m-3, m-7). New findings: 4 minors (n-1, n-2, n-3, n-4).

## Notes

- After the Forge pictures arrive, re-check M-2, M-3, M-4, M-5, m-4, m-5 and n-3 on the rebuilt pages, and do one more pass of section D.
- The minors go to Daniel with a default: the print order goes ahead, and Daniel decides each minor.

**Gate verdict:** FAIL pending pictures. 0 blockers, 0 majors, 6 minors without the 6 picture items that wait for delivery; 0 blockers, 4 majors, 8 minors with them. All non-picture blockers and majors of v1 are closed.
