# Print curriculum audit: Storytime Level 2 unit 2, proof v1

**Gate verdict:** FAIL. 1 blocker, 6 majors, 10 minors. The print proof waits for the fix batch and the re-audit (J1).

- Date: 2026-11-27. Auditor: an independent Claude session (Opus 5.5), report-only. This session did not build the proof and changed no proof file.
- Track: `storytime_l2_unit2_20261106`, plan Task 5.5. PM decision 2026-11-27: this audit replaces the manual PM audit.
- Proof: `~/Desktop/handoff/storytime-l2u2-proof-v1-2026-11-26/` (88 files). `sha256sum -c MANIFEST.txt`: 88 of 88 OK, 0 failed.
- Repo HEAD at start: `634379f3`. Checklist: print-curriculum-audit skill v1.1, items A1 to J1.
- Crops (CR): `~/Desktop/handoff/storytime-l2u2-proof-v1-audit-2026-11-27/crops/`. The crops stay outside the repository, because this commit holds only the report and its JSON.
- Renders: `pdftoppm -r 300` (C and D pages) and `-r 110` (all 136 student pages), each in one heavy-run. Ink coverage: `gs -sDEVICE=inkcov`, in one heavy-run.
- Thai: this report prints no Thai. The week-data reads used a Thai filter first (0 Thai characters in the filtered copies). The fixes that touch a Thai line go to Daniel.

## Findings

### Blocker

**B-1 (E1, F3). Review 2 asks the child to circle pictures that "start with" /a/ and /e/, but no picture starts with that sound.**
- Where: student p133 (Review 2, step B1), rows 4 and 5. Teacher book p229 (answer key).
- The page says "Circle the pictures that start with the sound." Rows 4 and 5 show cat, ten (10 and dots), pen, hat. No word starts with /a/ or /e/.
- The week-16 data (`block.days[1].paper`, picture-sort) has `"position": "middle"`. The maker prints the first-sound instruction for it. The teacher key sorts by the middle sound.
- The middle position is not a stage-2 position (`paStage.positions`: first, last). The child does the page alone at the paper center.
- Proof: CR `w16-p133-review2-pictures.png`.
- Fix: in `w16.json`, change the day-2 picture-sort to first-sound pictures that the build already has (/a/: apple, ant; /e/: egg, elephant). Rebuild the student book and the teacher book. The teacher key line (Thai) changes, so Daniel checks that line.

### Majors

**M-1 (C1, C2). The letters d, h and f are cut at the top of the letter cells. The start dots of h and f sit on the cell frame.**
- Where: student p4 (d), p58 (h), p94 (f): the model cell, the 3 trace cells and the dot cell.
- The ascender runs into the top frame line. The top of the f hook is cut off, so the f shape is not complete. The "1" and "2" labels of the d and h models sit on the frame.
- The a, e, o and g guides fit in their cells and agree with their formation words.
- Proof: CR `w09-p4-model-guide.png`, `w12-p58-model-guide.png`, `w14-p94-model-guide.png`, `w09-w12-w14-ascender-clip-zoom.png`.
- Fix (maker, letter-box layout): scale the glyph or lower the baseline so that the ascender and the start dot are inside the cell with a margin of 1.5 mm or more. Then cut new 300 dpi crops of all 7 letters.

**M-2 (D5). "Dad said, "Get off!"" shows Dad, who wears the hat and waves. The hen stands next to him.**
- Where: reader "The Hen and the Hat" page 9 (student p72 bottom; fold test; A3 reader page 9).
- The story needs the hen in the hat. Page 10 then shows the hen in the hat, so page 9 contradicts the story.
- Proof: CR `reader-hen-p9-get-off-p72b.png`; contact sheet `Storytime-Advantage-L2-W12-the-hen-and-the-hat-A3-v1-sheet-01.jpg`.
- Fix: a new picture: the hen sits in the hat on the mat, and Dad points at it. A paid render needs Daniel's go.

**M-3 (D5). "Pip sat on top." shows Pip on the floor mat. The den is not in the picture.**
- Where: reader "The Den" page 8 (student p55 bottom; fold test). In the A3 reader page 8, Pip sits on a flat blanket.
- Page 9 "Pip, get off!" shows Pip on top of the den, so page 8 shows the wrong place.
- Proof: CR `reader-den-p8-pip-sat-on-top-p55b.png`; contact sheet `Storytime-Advantage-L2-W11-the-den-A3-v1-sheet-01.jpg`.
- Fix: a new picture: Pip sits on top of the standing den. A paid render needs Daniel's go.

**M-4 (D1). Check, benchmark and review pictures that do not show their word.**
- "foot" is a sitting child: p96 row 2 (answer), p130 row 4 (benchmark answer), p134 rows 4 and 5.
- "dot" is a black disc in a ring (a target): p78 row 2 (answer).
- "mop" (line art) is a stick with a cluster of balls: p78 row 3 (answer), p76 Read it line 1.
- "ten" is 10 open circles with no numeral: p24 row 3, p42 row 3 (answer of the /t/ item). Review 2 (p133) uses a different "ten" picture (numeral 10 and dots).
- The teacher names the check pictures, but the child sees a child, not a foot. The benchmark score then depends on the picture, not on the sound.
- Proof: CR `w09-w15-check-pictures-montage.png`, `w14-p96-check-row2-foot.png`, `w13-p78-check-dot-mop.png`, `w16-p134-review3-pictures.png`, `w13-p76-read-it-pictures.png`.
- Fix: line art of a foot, of a dot on paper (or another /o/-rime word with a clear picture), and of a real mop (as on the color mop card). Use the numeral-10 "ten" picture on p24 and p42.

**M-5 (D1). Card kit: 14 picture cards use a reduced reader scene, where the word is small or not visible.**
- Source `page` in `card-kit/card-picture-match.txt`: man (w04 "Pam is on a man"), pan, hand, hen, top, tag, peg, leg, plane, chair, box, bike, truck, and others.
- Examples: "man" shows a room with a person on a sofa. "leg" and "hand" show a whole boy in a park. "plane" shows a street with a very small plane.
- Other cards with the same fault: "foot" (a sitting child), "elbow" (a boy), "dot" (a red oval).
- Proof: contact sheets `Storytime-Advantage-L2-U2-Card-Kit-A6-v1_PDFX-1a-sheet-01.jpg` and `-sheet-02.jpg`; `card-kit/card-picture-match.txt`.
- Fix: one object picture for each of these cards (the card shows the word, large and alone). New renders need Daniel's go.

**M-6 (E1). Two home cards list a word that does not start with the week's sound.**
- Week 11 (student p43, p44): "egg, elephant, ten" for /e/. "Ten" starts with /t/; the week-11 check uses "ten" as the /t/ answer.
- Week 15 (student p115, p116): "goat, girl, dog" for /g/. "Dog" starts with /d/ and is the week-9 /d/ word.
- The week teaches the first sound (`paSkill`). A parent can practise "dog" as a /g/ word. The A-48 audit rated the same fault (E44, "cup" for /p/) a blocker; this report rates it major, because stage 2 also teaches last sounds.
- Proof: `week-data/w11.json` and `w15.json` (`home.words`); contact sheets of the student book, sheets 4 and 10.
- Fix: week 11: egg, elephant, elbow. Week 15: goat, girl, garden (each has a card picture). The Thai home line can name the words, so Daniel checks that line.

### Minors

| Id | Item | Where | Fault | Fix |
|---|---|---|---|---|
| m-1 | A4 | Teacher book, 234 pages | The page count is not a multiple of 4 (the unit 1 teacher book has 224). | Add 2 blank end pages, or record the wire-o exception in the note. |
| m-2 | B1 | Fold test, README | No print line ("100 %, both sides, flip on long edge") in the README or on the fold-test file. | Add the print line to the README and to the fold-test cover note. |
| m-3 | B3 | Reader leaves, e.g. p9 | The scissors icon and "cut out of the book" suggest a cut. The leaves tear at the perforation. Same as the unit 1 open minor. | Daniel decides (unit 1 default: keep). |
| m-4 | D5 | p47 top, p30 top | "Where is Sam? Under the table." shows two children under the table. "Put on your skirt." shows a dungaree dress, not a skirt. | Daniel decides; redraw only with the M-2 and M-3 renders. |
| m-5 | D1 | p58, p112 Read it line 2 | The picture thumbnails are reduced reader scenes. The hen (p58) is very small. The tag (p112) is not visible. | Crop the thumbnail to the object. |
| m-6 | F1, F6 | p5, 23, 41, 59, 77, 95, 113 | `step-map-u2.json` maps step D5 (Share) to the write-it part, but the page prints only "D4". | Print "D4·D5" on the part, or drop D5 from the map. |
| m-7 | G1 | p132 to p136 | The review pages are done alone at the paper center. The instructions are English-only, and no script line tells the group how to do them. | Add a one-line Thai instruction under each heading, or a script line for the center. Daniel checks the Thai. |
| m-8 | G3 | p6, 24, 42, 60, 78, 96, 114 | Row 7 dictates a word that row 4 prints on the same page (dad, man, ten, hat, pot, fan, dog). The child can copy it. A-48 E39 rated this minor. | Dictate a word that is not printed on the page. |
| m-9 | H1 | Student book | The hand-off has no diff of the student book against Daniel's approved English r2. My string check found 163 of 190 week strings verbatim in the r2 PDF; 27 are not verbatim (layout or later approved changes). | The maker attaches a diff with a reason for each difference. |
| m-10 | I1 | 14 A3 readers, teacher cover | `qr-report.txt` covers only the student book (28 codes). The A3 reader codes and the teacher-cover LINE code are not decoded. This session had no QR decoder. | Decode these codes and add them to the report. |

## Item table

| Item | Result | Severity | Proof | Note |
|---|---|---|---|---|
| A1 | pass | - | `pdfinfo`; unit 1 PRINT-ORDER.md settings | Student and teacher books A4 portrait; fold test A4; A3 readers A3 landscape, 12 pages; card kit A4 sheets. |
| A2 | pass | - | `strings`: PDF/X-1a:2001 and JC200103 in 7 PDF/X files; `pdffonts` all embedded | The A3 readers are not PDF/X. They are office prints, as for unit 1. |
| A3 | pass | - | CR `inkcov-student.txt`, `inkcov-teacher.txt`, `inkcov-foldtest.txt`, `inkcov-a3-yum.txt` | C=M=Y=0 on 136 student, 234 teacher and 84 fold-test pages. The A3 reader is color. |
| A4 | fail | minor | `pdfinfo` | m-1. Student 136 pages; spacer pages 3, 21, 39, 57, 75, 93, 111, 129 as in unit 1 v20. |
| A5 | pass | - | `pdftotext` grep over all PDFs | 0 placeholder text. "What is missing?" is a teacher game line. |
| A6 | pass | - | CR `w*-read-it-pictures.png`, `reader-*.png` | No picture cut seen in the viewed crops. The letter cells are under C1. |
| B1 | fail | minor | Fold-test page 1 text; README | m-2. The fold test exists, 84 pages. |
| B2 | pass | - | Contact sheets, student sheets 1 to 11; text check: the 84 fold-test pages equal the 84 leaf sides of the book | Simulation from the page images: fronts turn pages 1, 3, 5, 8, 10; page 12 upright; backs upright. No paper fold. |
| B3 | fail | minor | Contact sheet, student sheet 1 (p9) | m-3. |
| B4 | pass | - | Contact sheets (leaf ticks at the fold) | The fold ticks show on every leaf side. |
| B5 | n.a. | - | - | No how-to diagram in this proof. |
| B6 | pass | - | Plan Task 5.1 (teacher book v2 rebuilt at bd4c687a; v1 to superseded/) | Only `manual.ts` changed; its one dependent file was rebuilt. |
| C1 | fail | major | CR `w09-w12-w14-ascender-clip-zoom.png`, `w*-model-guide.png` | M-1. |
| C2 | fail | major | CR `w12-p58-model-guide.png`, `w14-p94-model-guide.png`, `trace-startdots-zoom.png` | M-1. The trace-row dots of the words and sentences sit at the start of stroke 1. |
| C3 | pass | - | CR `w*-model-guide.png` | The arrows of all 7 models agree with their formation words. |
| C4 | pass | - | CR `w*-model-guide.png` | 7 different letter paths; no reused shape. |
| C5 | pass | - | CR `w*-model-guide.png`, `w*-trace-row.png` | Model with black path; trace grey; "Dot" and "My own" cells empty. |
| C6 | pass | - | CR `w*-trace-row.png`, `trace-startdots-zoom.png` | The trace words sit on their lines. |
| C7 | pass | - | CR `w*-model-guide.png` | Model, trace x3, dot, own. |
| D1 | fail | major | See M-4, M-5, m-5 | M-4, M-5, m-5. |
| D2 | pass | - | Week data, contact sheets | "ox" stays as Daniel decided for unit 1. |
| D3 | pass | - | CR `w09-p4-model-guide.png`; contact sheets | The tricky-word boxes have no picture. |
| D4 | pass | - | Teacher script E5 lines; CR `w09-w15-check-pictures-montage.png` | Each row has one answer for the named position. |
| D5 | fail | major | CR `reader-hen-p9-get-off-p72b.png`, `reader-den-p8-pip-sat-on-top-p55b.png`, `reader-where-p3-sam-p47t.png`, `reader-dressup-p4-skirt-p30t.png` | M-2, M-3, m-4. |
| D6 | pass | - | Teacher book p229; week data | The pictures that the scripts name are on the pages. |
| D7 | pass | - | Contact sheets (cards, A3 readers, cover) | Cast-sheet look; no real child's face. |
| E1 | fail | blocker | CR `w16-p133-review2-pictures.png`; `w11.json`, `w15.json` | B-1 (blocker) and M-6 (major). |
| E2 | pass | - | Check `decodable` PASS for st2/9 to st2/15 (`green-5.0-r2-checks.txt`) | Names: Pip. get and off are unit 1 tricky words. |
| E3 | pass | - | Week data `print.dictation` | All dictated words use taught letters. |
| E4 | pass | - | Contact sheets (pages 2, 11, 12 of each reader) | "More words" labels page 11, as the A-48 fix asked. |
| E5 | pass | - | Check `print-practice-capital` PASS; CR `w*-trace-row.png` | - |
| E6 | pass | - | Check `sound-stage-mix` PASS; teacher E5 lines | No activity asks first and last together. The Review 2 middle-position fault is under B-1. |
| E7 | pass | - | `opening.pa[0]` of w09 to w16; check `sound-stage-day1` PASS | Day-1 games ask only taught sounds. |
| F1 | fail | minor | `step-map-u2.json`; student p5 | m-6. All other parts show their code and icon. |
| F2 | pass | - | Teacher book page references (letter box, practice, dictation, writing, check, review pages, Benchmark 2 p130 to p131) | All references match the student pages. |
| F3 | fail | blocker | Teacher book p229; student p133 | B-1: the key and the page ask different tasks. The E5 lines of weeks 10, 11, 13, 14 match their rows. |
| F4 | pass | - | Contact sheets | Same page plan as the passed unit 1 book. |
| F5 | pass | - | Student p10, p16 (QR labels) | Read-along "Listen to the book"; decodable "Listen and read the book". |
| F6 | fail | minor | `step-map-u2.json` | m-6. 63 of 70 map codes print on their pages. |
| G1 | fail | minor | Student p132 to p136 | m-7. |
| G2 | pass | - | Student p6, p130, p131 | Rows 1 to 9 and boxes 9 to 20 are numbered. |
| G3 | fail | minor | Student p6 rows 4 and 7 | m-8. |
| G4 | pass | - | Student p132 to p136 | The sort pictures are mixed. |
| G5 | pass | - | Student p6 (/9), p130 (/8), p131 (/12), p132 to p136; teacher p230 to p234 | Each check has a score box. |
| G6 | pass | - | Contact sheets | Model, practice, own work, check. |
| H1 | fail | minor | `pdftotext -raw` of the r2 approved PDF (SHA-256 0c97aec1...) against the week strings | m-9. Teacher book text gate: 0 differences (plan Task 5.1). |
| H2 | pass | - | MANIFEST.txt (88 of 88 OK); `approval` records in w09 to w16 | - |
| H3 | pass | - | `pdftotext` grep: Color, Favorite, Mom | "trousers" is a word choice in the approved text, not a spelling. |
| H4 | pass | - | `approval.thai` 2026-11-25 in w09 to w16 | The Thai lines that the fixes change go to Daniel. |
| H5 | pass | - | Student p1; teacher cover; `pdftotext` grep | Product name on each title; 0 GSE, Pearson, YLE, Cambridge, CEFR. |
| I1 | fail | minor | `qr-report.txt` (28 of 28) | m-10. |
| I2 | n.a. | - | - | Waits for the deploy (Task 6.5). |
| J1 | n.a. | - | - | First pass. The re-audit follows the fix batch. |

## Summary counts

| Severity | Count |
|---|---|
| Blocker | 1 |
| Major | 6 |
| Minor | 10 |

Items: 53. Pass 35, fail 15, n.a. 3. The counts above are findings; one finding can fail more than one item.

## Notes for the fix batch

- Paid renders: M-2, M-3, M-4 and M-5 need new pictures. A paid render needs Daniel's go (money gate).
- Thai: B-1, M-6 and m-7 can change Thai lines. Daniel checks each changed Thai line.
- J1: after the fix batch, re-check every failed item and do one full pass of sections C and D.

**Gate verdict:** FAIL. 1 blocker, 6 majors, 10 minors. The print proof waits for the fix batch and the re-audit.
