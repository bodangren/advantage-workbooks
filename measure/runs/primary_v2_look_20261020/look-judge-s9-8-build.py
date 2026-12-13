"""Look judge S9-8 (Adventure 9.1; track primary_v2_look_20261020, gate S9-V10): builds the result JSON of the judge from the numbers measured in the pass.

Usage: python3 -I -B look-judge-s9-8-build.py
Writes look-judge-s9-adventure-9.1-b058059b.json in the same folder. It holds the findings text and the numbers that the helper scripts
look-judge-s9-8-* and look-judge-s9-* printed in the pass. It prints the size of the JSON only.
"""

import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'look-judge-s9-adventure-9.1-b058059b')

n1 = ("N1 [Nit] 103 pages hold more than 35 percent blank below the last element (Green counted 103 at 80 dpi; my 120 dpi raster counts 103; the two page lists are equal). "
      "Classes, with percent and mm: "
      "A, step 2 tail page before a step 3 group that the keep container moved to a page top, 12 pages: 7 (48.4, 138), 24 (60.6, 173), 41 (50.2, 143), 58 (50.2, 143), 75 (62.4, 178), 92 (50.2, 143), 125 (50.2, 143), 142 (74.7, 213), 159 (62.4, 178), 192 (48.4, 138), 209 (48.4, 138), 226 (60.6, 173). "
      "B, group page after the container, 3 pages: 8 (43.9, 125), 42 (41.0, 117), 210 (44.2, 126). "
      "C, Thai translation page at the lesson end, 14 pages: 21 (44.0), 38 (47.7), 55 (47.7), 72 (44.0), 89 (44.0), 106 (40.2), 122 (45.9), 139 (42.9), 156 (44.0), 173 (44.7), 189 (45.9), 206 (44.0), 223 (45.9), 240 (44.0). "
      "D, front and back sections, 16 pages: 3 (76.2, 217, second ToC page), 243 (38.9), 246 (36.5), 248 to 260 (38.5, 13 spelling pages). "
      "E, step 8 pages, 14 pages at 36.2 percent (103 mm): 15, 32, 49, 66, 83, 100, 116, 133, 150, 167, 183, 200, 217, 234. "
      "F, see N2, 12 pages at 61.3 (175 mm). "
      "G, step 3 article continuation pages, 17 pages: 9 (57.1, 163), 10 (44.8, 128), 26 (51.1, 146), 27 (40.7, 116), 43 (57.1, 163), 60 (57.1, 163), 77 (51.2, 146), 78 (37.6, 107), 94 (54.1, 154), 110 (54.1, 154), 128 (55.4, 158), 144 (51.4, 147), 162 (58.4, 166), 178 (59.7, 170), 194 (54.4, 155), 211 (48.4, 138), 228 (54.2, 154). "
      "X, step box alone, 15 pages, see N9. Total 12+3+14+16+14+12+17+15 = 103. Not blocking under the S6 decision.")
n2 = ("N2 [Minor, as in Quest 6.2 and Adventures 7.2, 8.1, 8.2] In 12 of 14 lessons the last multiple choice question (question 4) and the score box stand alone on a page, 61.3 percent blank (175 mm): pages 14, 31, 48, 65, 82, 99, 115, 149, 182, 199, 216, 233. "
      "In lessons 8 and 10 (pages 132 and 166) the page holds questions 2 to 4 and the score box. Adventure 8.2 had 14 of 14, 7.2 had 9 of 14. The PM may decide whether it needs a layout fix.")
n3 = ("N3 [Nit, shared template] Title page (page 1): the brown block starts 5.4 mm from the top and ends before the foot, so a white band shows at the top and bottom edges. The book name prints on two lines inside the white card: 'ADVENTURE' on line 1 and '9.1' on line 2, then 'Level A2+' and 'Learning Made Fun'. Quest 6.2 and Adventures 7.2 and 8.2 show the same.")
n4 = "N4 [Nit, shared template] Certificate (page 261): the thick outer border has no bottom edge; the inner gold line closes the frame. The text reads 'Adventure 9.1 Level A2+'. Earlier books show the same."
n5 = "N5 [Nit] The table of contents lists the 14 lessons only. It has no line for the glossary (241), answer key (244), spelling practice (247) or certificate (261)."
n6 = ("N6 [Info] Text layer only: 4 zero-height 'fl' boxes (0.4 mm wide) at x 2.4 to 2.5 mm on pages 125, 134, 191, 201. The 120 dpi rasters hold no ink in the left 10 mm of the body rows of those pages, so the printed glyphs are right. Same artefact as N6 of Quest 6.2 and Adventures 7.2 and 8.2 (6 boxes there).")
n7 = ("N7 [Info] ToC layout: page 2 holds 11 entries and page 3 holds 3. All 11 entries on page 2 wrap to two lines (pitch 16.9 to 17.2 mm). The last text line on page 2 ends at 228.5 mm and the footer sits at 266.8 mm. The kit container padding (kit guard: 1 rule with padding-bottom 17 mm) sends lesson 12 to page 3. "
      "Page 3 is 76.2 percent blank (3 entries, last ink about 68 mm). Decision D-S9-11 covers this. Adventure 8.2 held 12 + 2.")
n8 = ("N8 [Nit] 2 of 14 lesson start titles wrap to two lines: lesson 6 (page 90, 'A Message from the Nurse's / Room') and lesson 10 (page 157, 'Four Stars for the Old Town / Walk'). The last word stands alone on line 2. The header band is 43.0 mm tall on both, against 29.0 mm on the other 12 start pages. "
      "The chips 'Level 9' and 'CEFR A2+' stay on one line on 14 of 14 start pages (brown pill 5.9 mm, gold pill 5.1 mm; page 5: 5.3 and 5.3 mm). Nothing clips or overlaps. Adventure 8.2 had 0 of 14. Green B found the same 2 of 14. Ruling: nonblocking.")
n9 = ("N9 [Nit, task S9.F3] The step 4 Vocabulary Collection box stands alone on a page in 13 of 14 lessons (lessons 2 to 14): pages 28, 45, 62, 79, 96, 112, 129, 146, 163, 179, 196, 213, 230 (53.7 percent blank, 153 mm; the box is 107.9 mm tall, first ink 23.8 mm, last ink 131.7 mm). "
      "The step 5 Deep Reading box stands alone on 2 pages: 130 and 164 (lessons 8 and 10, 36.6 percent blank, 104 mm; the box holds 6 main idea rows, and step 6 moves to the next page). Total 15 pages (Green B: 13 and 2, equal). "
      "Adventure 8.2 had 3 pages of this class. Room left on the page before the step 4 page: 45 to 96 mm on 10 pages (28, 45, 62, 79, 96, 112, 146, 196, 213, 230), too small for the 108 mm box. "
      "On pages 129, 163 and 179 the room is 138.1, 146.6 and 150.4 mm and the box would fit, but it moves; I did not find the cause (same open point as N9 of Adventure 8.2 page 105). "
      "Header, instruction and box are whole on each page, and step 5 and step 6 follow on the next page, so nothing is an orphan. In 1 of 14 lessons (lesson 1) step 4 shares the last article page (Adventure 8.2: 11 of 14; 8.1: 12; 7.2: 8). Ruling: nonblocking. The PM may order a keep-rule review.")
n10 = ("N10 [Nit, new against Adventure 8.2] Step 2 spills a short tail onto its third page in 14 of 14 lessons (same as 8.2). In this book the tail is shorter on some pages: page 142 (lesson 9) holds one vocabulary row and the Vocabulary Tip box only, 74.7 percent blank (213 mm), the worst lesson page of the S9 books so far (Adventure 8.2: 62.4). "
       "Pages 75 and 159 hold two rows and the tip (62.4 percent); pages 24 and 226 (60.6). On pages 109 and 176 the tail (two rows, and one row) shares the page with the whole step 3 group, so nothing is alone there. Nothing is an orphan at a page foot. Ruling: nonblocking (white space).")
n11 = ("N11 [Nit] Glossary (pages 241 to 243): some Thai glosses wrap to a second line, for example the gloss of 'comfortable' on page 241 (read at 150 dpi) and several on pages 242 and 243 (seen at 40 dpi). The wrap is at a comma boundary and nothing clips. Adventures 7.2 and 8.2 had the same (N10 there).")
n12 = ("N12 [Info, shared template, not new] The multiple choice score box reads 'MY SCORE __ / 5' and its key lists 'Excellent (5/5)', but each lesson shows 4 questions (3 on the first page and the fourth after, or 1 and 3). The same text stands in Quest 6.2 and Adventures 7.2, 8.1 and 8.2. It is not a look defect. The PM may decide whether the score scale needs a template fix.")
n13 = ("N13 [Nit] Page 227 (lesson 14): paragraph 1 breaks a hyphenated word at the line end ('twenty-' on line 1, 'seventh' on line 2). The whole paragraph stands on the page with the header, QR box, key and picture. Green B logged V15 paragraph1_page 0 for lesson 14; that is a match artefact of this break, and P20 reads 14 of 14. Ruling: nonblocking.")
n14 = ("N14 [Info, record] Green B log: every figure I checked is right: 103 pages over the bar; worst page 3 (76.3 at 80 dpi, 76.2 at 120 dpi); worst lesson page 142 (74.7); pages 75 and 159 (62.5, 62.4); N2 12 of 14 with equal page numbers; S9.F3 13 + 2 with equal page numbers; N8 2 of 14; ToC entries 11 + 3; lesson ranges; standalone page counts 16 17 16 16 16 17 17 17 18 16 16 16 17 17. "
       "The script look-judge-s6-orphans.py flags 0 pages.")
n15 = ("N15 [Limit] 14 pages were opened one by one at 150 dpi (1 to 7, 90, 142, 176, 227, 241, 244, 261). The other 247 pages were seen in group or montage views of the same page type (40 to 60 dpi, 24 views), and all 261 pages on the 9 contact sheets (about 30 dpi).")

nonblocking = [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, n12, n13, n14, n15]

special_toc = {
 "question": "Are the ToC (14 entries, 11 + 3), the start-page chips and the start-page titles correct on Adventure 9.1?",
 "ruling": "Yes. The ToC prints 14 of 14 entries with the right start pages. The chips are on one line on 14 of 14 start pages. 12 of 14 start titles stay on one line; 2 wrap (N8, nonblocking). Page 3 (three entries, 76.2 percent blank) is a note with numbers (D-S9-11), not a defect.",
 "toc_detail": "Page 2 (read in full at 150 dpi): 11 entries, numbered 1 to 11 in order, printed numbers 5, 22, 39, 56, 73, 90, 107, 123, 140, 157, 174. Page 3 (read in full at 150 dpi): 3 entries, lessons 12, 13 and 14, printed numbers 190, 207, 224. Each printed number equals the page of the header strip with LESSON n (14 of 14: look-judge-s9-8-textchecks.py read 11 of 11 on page 2 and found 14 start pages 5, 22, 39, 56, 73, 90, 107, 123, 140, 157, 174, 190, 207, 224; I read page 3 by sight). Nothing is clipped. Tracker on page 4 with 14 titles and 14 circles (5 + 5 + 4).",
 "chips_detail": "look-judge-s9-chips.py: brown 'Level 9' pill 5.9 mm tall and gold 'CEFR A2+' pill 5.1 mm tall on 13 pages (page 5: 5.3 and 5.3 mm); text layer 'Level 9' and 'CEFR A2+' on 14 of 14; header band 29.0 mm tall on 12 of 14 and 43.0 mm on pages 90 and 157 (the two long titles). 0 two-line chips. 2 two-line start titles."
}

special_lessons = {
 "question": "The standalone lesson files hold 16 to 18 pages and the book ranges hold 17 (16 for lessons 7 and 11): is a page lost in the book?",
 "ruling": "No page is lost. The book holds 236 lesson pages against 218 lesson pages in the 14 standalone files (the key page at the end of each standalone file removed). The book is 0 to 2 pages longer per lesson because its page flow differs.",
 "detail": ("Each standalone plain file is the lesson pages plus one answer key page at the end (V06: Answer Key on the last page). The book has no per-lesson key page; the answer key stands at the back (pages 244 to 246). "
            "Standalone pages (without the key page) against book pages: lesson 1: 15 against 17 (+2); 2: 16 against 17 (+1); 3: 15 against 17 (+2); 4: 15 against 17 (+2); 5: 15 against 17 (+2); 6: 16 against 17 (+1); 7: 16 against 16 (0); 8: 16 against 17 (+1); 9: 17 against 17 (0); 10: 15 against 17 (+2); 11: 15 against 16 (+1); 12: 15 against 17 (+2); 13: 16 against 17 (+1); 14: 16 against 17 (+1). Sum 218 against 236 (+18). "
            "Lessons 7 and 9 have 0 extra pages. Lesson 11 has 16 book pages against 15 standalone lesson pages. "
            "Content test 1 (look-judge-s9-8-lessoncmp.py): ASCII letters and digits of each book range against the standalone file without its key page. Letters only in the book: the footer word 'Page' (P, a, g, e) once per extra page (2 in lessons 1, 3, 4, 5, 10, 12; 1 in lessons 2, 6, 8, 11, 13, 14; 0 in lessons 7 and 9) and page-number digits. "
            "Letters only in the standalone file: f, i, l (the ligature artefact of the book text layer, N6), t in lessons 11 and 12 (tt and ft ligatures) and page-number digits. 0 other letters differ in 14 of 14 lessons. "
            "Content test 2 (look-judge-s9-8-wordcmp.py): the words reduced by the ligature letters. The only differences are words that the text layer splits at a missing ligature glyph (for example 'collection', 'excellent', 'usually', 'gallery', 'especially', 'different', 'butter', 'office'), the same 4 to 12 in each lesson; 0 whole words are lost. "
            "Step map (look-judge-s9-8-stepmap.py, lessons 1 and 7): the book and the standalone file print the same 13 steps in the same order. The book needs more pages for step 2 (3 pages against 2 in lesson 1), step 3 (3 to 4 pages) and the step 4 box (own page). Lesson 7: both print 16 lesson pages. "
            "look-judge-s9-steps.py finds 13 step headers in order in 14 of 14 book lessons.")
}

why_261 = {
 "question": "Why does Adventure 9.1 hold 261 pages and 103 white-space pages, the highest of the S9 books so far?",
 "answer": ("The extra pages are lesson pages. Adventure 9.1 holds 236 lesson pages against 222 in Adventure 8.2 (+14); the front matter (4 pages) and the back matter (21 pages) are equal. "
            "The cause is the step 4 Vocabulary Collection box (107.9 mm tall). In 13 of 14 lessons it starts a page of its own (8.2: 3 of 14; 8.1: 2; 7.2: 1). In 8.2 step 4 shared the last article page in 11 of 14 lessons; here it shares it in 1 of 14. "
            "On 10 of the 13 pages the room left under the end of the article (45 to 96 mm) is too small for the box. On 3 pages (129, 163, 179) the room (138 to 150 mm) is enough, but the box still moves (N9). "
            "Step 5 stands alone on 2 more pages (130, 164). The white-space count grows from 79 to 103 (+24): step box alone +12 (15 against 3), article continuation pages +12 (17 against 5), step 2 tail pages +4 (12 against 8), second group page -3, N2 pages -2, back sections +1. "
            "The book is not longer in text: the step 3 article takes 3 pages in 13 of 14 lessons (4 in lesson 1) in both books. The longer book comes from page flow, not from more content.")
}

checks = {
 "toc": "page 2: 11 entries; page 3: 3 entries; 14 of 14; numbers 5, 22, 39, 56, 73, 90, 107, 123, 140, 157, 174, 190, 207, 224 equal the 14 header-strip start pages; tracker page 4: PASS",
 "chips": "14 of 14 start pages one line (pills 5.9 and 5.1 mm; page 5 5.3 and 5.3 mm); band 29.0 mm on 12 of 14 and 43.0 mm on pages 90 and 157; 2 of 14 titles wrap (N8): PASS with nonblocking note",
 "step3_group": "header, QR box, marking key, picture and whole paragraph 1 on one page in 14 of 14 lessons (pages 8, 25, 42, 59, 76, 93, 109, 126, 143, 160, 176, 193, 210, 227; checked one by one in two 500 px montages and pages 109, 176 and 227 at 150 dpi); P20 14 of 14 agrees",
 "front_matter_strings": "page 1: PRIMARY ADVANTAGE, ADVENTURE and 9.1 (two lines), Level A2+; header strip 'Primary Advantage . Adventure 9.1 . A2+' on the 14 lesson starts and on no other page (0 strip-like texts elsewhere); chips 'Level 9' and 'CEFR A2+' on 14 of 14; PDF title 'Primary Advantage Workbook - Adventure 9.1'; certificate 'Adventure 9.1 Level A2+'",
 "forbidden_strings": "Origins, Legend, Hero, Preface, Quest, Adventure 7, Adventure 8, Adventure 9.2, 9.3, 9.0, 'Adventure 9.1 9.1', Level 4/5/6/7/8, A0, A1, A1+, A2 without the plus sign, B1, B2, C1, Pre-A1, Movers, Flyers, Reading Advantage, Mastery, Tutor: 0 hits; 'Starters' only in 'Sentence Starters' (28 hits on 28 pages: step 8 and step 11 of the 14 lessons)",
 "step_order": "13 step headers in the S4.1 order in 14 of 14 lessons; back sections in order (Glossary 241 to 243, Answer Key 244 to 246, Spelling Practice 247 to 260, Certificate 261); footer 'Page n' right on 260 of 260 pages (2 to 261)",
 "lesson_ranges": "1:5-21, 2:22-38, 3:39-55, 4:56-72, 5:73-89, 6:90-106, 7:107-122, 8:123-139, 9:140-156, 10:157-173, 11:174-189, 12:190-206, 13:207-223, 14:224-240 (equal to Green B)",
 "qr": "14 step 3 QR boxes (pages 8, 25, 42, 59, 76, 93, 109, 126, 143, 160, 176, 193, 210, 227) and 14 step 12 QR boxes (pages 19, 36, 53, 70, 87, 104, 120, 137, 154, 171, 187, 204, 221, 238); 28 of 28 decode (jsqr, 300 dpi) to https://primary.reading-advantage.com/b/a9-1/<n> and /writing; each equals article_url or writing_practice_url of the project file; code 18.4 mm (step 3) and 20.1 mm (step 12)",
 "pictures": "42 images on 39 pages (3 per lesson, 14 of 14), each 85 x 85 mm at 300 to 301 ppi, 0 under 150 ppi; 42 of 42 picture windows hold drawn content (grey-level spread 40.5 to 84.8, look-judge-s9-8-picframes.py); all 14 hero pictures seen at 60 dpi and all 28 others in the group views",
 "text_layer": "0 words outside the page box; 4 words within 3 mm of the edge (the 4 'fl' boxes of N6); 0 overlapping word boxes; 0 replacement or box characters; census: 1 non-ASCII non-Thai character (U+2022 bullet, 71 uses on 29 pages); Thai characters in the text layer of 73 pages (expected); Thai glyphs seen on pages 5, 90, 21, 189, 241 with no tofu; 7 fonts embedded (Sarabun and Mitr for Thai)",
 "margins": "left margin 19.9 to 20.1 mm and right margin 19.9 to 22.4 mm on 260 pages; page 1 full bleed (0.0 mm, the brown block); 0 pages without body ink",
 "orphans": "look-judge-s6-orphans.py: 0 pages whose last line is a step header, QR text, key or instruction; no step header, QR box or heading alone at a page foot seen in any view",
 "pdf": "PDF 1.3, PDF/X-1a:2001, 594.96 x 808.08 pt (210 x 285 mm), 261 pages, 7 fonts embedded, 28281996 bytes"
}

commands = [
 "git rev-parse HEAD (b058059b at the start; 4172d98e at the end); git diff --name-only b058059b HEAD lists no Adventure 9.1, kit or content file (only the Adventure 9.3 files and the line 'adventure-9.3' in dashboard/lib/print/book-lessons.ts); sha256sum of the delivered file against the manifest line 'delivered book' (equal at the start and at the end); pdfinfo; pdffonts",
 "heavy-run.sh bash look-judge-s9-render.sh (120 dpi, 261 pages) into ~/.cache/s9-adventure-9.1-judge/r120; heavy-run.sh pdftoppm at 150 dpi for pages 1 to 8, 90, 109, 142, 157, 176, 227, 241, 244, 261",
 "python3 -I -B look-judge-s9-8-textchecks.py (new copy with the Adventure 9.1 forbidden list), look-judge-s9-analyze.py, -classify.py, -steps.py, -margins.py, -census.py, -toc.py, -edgewords.py, -chips.py, -groups.py; look-judge-s6-orphans.py, -images.py, -montage.py",
 "heavy-run.sh python3 -I -B look-judge-s9-qr.py (jsqr, 300 dpi, 28 of 28)",
 "python3 -I -B look-judge-s9-8-lessoncmp.py, look-judge-s9-8-wordcmp.py, look-judge-s9-8-stepmap.py (standalone lesson files against the book ranges); look-judge-s9-8-picframes.py (picture frames); look-judge-s9-8-build.py (this JSON)"
]

evidence = [
 "scratch cache /home/daniebo/.cache/s9-adventure-9.1-judge/ (r120 rasters, z150 views, groups, blank-new.tsv, qr); helper scripts measure/runs/primary_v2_look_20261020/look-judge-s9-8-* (new: textchecks, lessoncmp, wordcmp, stepmap, picframes, build)",
 "inputs read: ~/.cache/s9-adventure-9.1-look/ sheets 1 to 9, page-index.tsv, page-blank.tsv; the Green B log jr-green-s9-8b-a479dc1e.log; the manifest s9-adventure-9.1-manifest.txt; the Adventure 8.2 result look-judge-s9-adventure-8.2-54db61b5.json and .log as method and baseline; page indexes of Adventures 7.2, 8.1 and 8.2 for the page count comparison",
 "ToC pages: /home/daniebo/.cache/s9-adventure-9.1-judge/z150/p-002.png and p-003.png (150 dpi)",
 "page-seen table: see the log, section 'Page-seen table'"
]

page_seen = ("261 of 261 pages marked. Z (single page, 150 dpi, 14 pages): 1, 2, 3, 4, 5, 6, 7, 90, 142, 176, 227, 241, 244, 261. "
             "G (group or montage view, 40 to 60 dpi, 247 pages): every other page, 8-89, 91-140, 141, 143-175, 177-226, 228-240, 242, 243, 245-260 (every page of a page type of the 14 lessons: step 3 hero pages, start pages, step 2 and step 3 continuation pages, step 4 pages, step 5 and 6 pages, step 7 and N2 pages, step 8, 9, 11, 12, 13 pages, the 14 Thai pages, and the back sections 242, 243, 245 to 260 in one 18-page montage). "
             "C (contact sheet tile, about 30 dpi, 9 sheets): 1-261. A (machine checks: blank table, text layer, margins, orphans, images, QR, steps, ToC): 1-261.")

ratings = [
 {"axis": "correctness", "score": 5, "evidence": "261 of 261 pages looked at; look-judge-s9-8-textchecks.py reads 11 of 11 ToC entries on page 2 equal to the header-strip pages and page 3 reads 190, 207, 224 by sight; look-judge-s9-chips.py reads 14 of 14 one-line chips; 28 of 28 QR codes decode."},
 {"axis": "test_meaning", "score": 4, "evidence": "Green P21 (14 of 14, entries [11, 3]), P10 (14 of 14) and P20 (14 of 14) agree with my independent read; no check measures N9 (step 4 box alone, 13 pages), N2 or the score box '/ 5' against 4 questions."},
 {"axis": "scope_discipline", "score": 5, "evidence": "git diff --name-only b058059b 4172d98e lists no Adventure 9.1 or kit file; the delivered file sha256 equals the manifest line 'delivered book' at the start and at the end; I wrote only under measure/runs and the scratch cache."},
 {"axis": "evidence_quality", "score": 5, "evidence": "every number comes from a script in measure/runs/primary_v2_look_20261020/look-judge-s9-* (blank table 103 pages, QR 28 of 28, 42 pictures at 300 ppi, margins 261 pages, letter and word count per lesson against the 14 standalone files) and the sha256 equals the manifest."}
]

summary = ("Adventure 9.1 interior: 261 pages, 14 lessons, 13 steps in order in each lesson. ToC pages 2 and 3, tracker page 4, first lesson start page 5, last page 261. Header strips 'Primary Advantage . Adventure 9.1 . A2+' on the 14 lesson starts (pages 5, 22, 39, 56, 73, 90, 107, 123, 140, 157, 174, 190, 207, 224). "
           "Glossary 241 to 243, answer key 244 to 246, spelling practice 247 to 260, certificate 261. N2 (the last multiple choice question and the score box alone on a page) occurs in 12 of 14 lessons. N8 (start-page title on two lines) occurs on 2 of 14 start pages (90, 157). S9.F3 (step box alone) occurs on 15 pages (step 4: 13, step 5: 2).")

d = {
 "schema_version": 1,
 "role": "look judge (gate S9-V10, task S9.8 Adventure 9.1), Measure Review C route",
 "track": "primary_v2_look_20261020",
 "phase": "Phase S9: Interiors of the other 10 Primary books (task S9.8, Adventure 9.1)",
 "audited_head_sha": "b058059b0b5cbbd6ac9b7871546fec7a8912fa7b",
 "role_base_sha": "b058059b0b5cbbd6ac9b7871546fec7a8912fa7b",
 "phase_base_sha": "eec618ea9815510b2e292f2e5f3117a0301cc20a",
 "head_note": "HEAD was b058059b at the start and 4172d98e at the end (commits of other roles). git diff --name-only b058059b 4172d98e lists no Adventure 9.1 project file, no kit file and no content file; it lists the Adventure 9.3 project files, the Adventure 9.3 test, the line 'adventure-9.3' in dashboard/lib/print/book-lessons.ts and measure/runs files of other roles. I judged the delivered file against the manifest. I made no commit and edited no product file.",
 "route": "claude-agent/sonnet#xhigh",
 "run_id": "10828",
 "mode": "report-only look judge; no commit; no product file edited; no spend; no database; no network write; no Thai quoted; no Adventure 8.3, 9.2 or 9.3 file or cache touched",
 "contract_applicability": "not_applicable for endpoints, error responses and route parity: the look gate reads the printed book. Path evidence: the delivered file is a PDF built from primary/adventure-9.1-a2 and the kit; git diff --name-only b058059b 4172d98e lists no Adventure 9.1, kit or content file. The QR addresses are covered by the QR decode (28 of 28).",
 "criteria_source": "brief of run 10828; test-strategy.md part 'Phase S9: Interiors of the other 10 Primary books' (gate S9-V10 and the S6 white space decision of 2026-12-13) and parts 'fix round 1' and 'fix round 2'; look-judge-s9-adventure-8.2-54db61b5.json and .log as method and baseline; Green B log jr-green-s9-8b-a479dc1e.log",
 "inputs": {
  "delivered_file": "/home/daniebo/Desktop/print-ready/Primary-Advantage-Adventure-9.1_PDFX-1a.pdf",
  "sha256": "b964dd01ff85c3124d4f27f147fc053ccb9a0326a372ecb97cfc4d3fb4367289",
  "manifest_equal": True,
  "manifest": "measure/runs/primary_v2_look_20261020/s9-adventure-9.1-manifest.txt (line 'delivered book'); equal at the start and at the end of the pass; file mtime 2026-12-13 11:32:49",
  "pages": 261,
  "page_size_mm": "210 x 285 (594.96 x 808.08 pt)",
  "pdf": "PDF 1.3, PDF/X-1a:2001, 7 fonts embedded (CID TrueType), title 'Primary Advantage Workbook - Adventure 9.1'",
  "look_inputs": "~/.cache/s9-adventure-9.1-look holds 261 page images at 80 dpi, 9 contact sheets, page-index.tsv, page-map.tsv, page-blank.tsv; my own 120 dpi rasters are in ~/.cache/s9-adventure-9.1-judge/r120 (261 files)",
  "other_files": "the 28 standalone lesson files (14 plain, 14 pdfx1a) in primary-v2-look/s9-adventure-9.1/lessons/Adventure-9.1 were read only for the page count question"
 },
 "gate_result": {
  "gate": "S9-V10",
  "pages_in_book": 261,
  "pages_looked_at": 261,
  "looked_at_detail": "261 of 261 tiles on the 9 contact sheets (about 30 dpi); 14 pages one by one at 150 dpi (1 to 7, 90, 142, 176, 227, 241, 244, 261); 247 more pages in group or montage views of the same page type (40 to 60 dpi, 24 views); 14 step 3 group pages checked one by one for header, QR box, key, picture and whole paragraph 1; 28 QR pages decoded at 300 dpi; machine checks on all 261 pages",
  "pages_with_findings": 116,
  "pages_with_findings_note": "116 nonblocking: 103 white-space pages (N1; includes page 3, the 12 N2 pages, 15 N9 pages), and 13 more: pages 1 (N3, N8), 2 (N5, N7), 261 (N4), 90 and 157 (N8), 134, 191, 201 (N6 text-layer artefact only; page 125 is in N1), 227 (N13), 241 and 242 (N11), 109 and 176 (N10)",
  "blocking_findings_count": 0,
  "blocking_pages": [],
  "worst_pages": [3, 142, 75, 159, 14, 31, 48, 65, 82, 99, 115, 149, 182, 199, 216, 233, 24, 226, 178, 162, 60, 43, 9, 128, 194, 228, 110, 94, 28, 130],
  "worst_pages_note": "all nonblocking. Page 3 (76.2 percent blank, second ToC page, 3 entries). Page 142 (74.7, 213 mm, one vocabulary row and the tip). Pages 75 and 159 (62.4, 178 mm). 12 N2 pages at 61.3 (175 mm). Pages 24 and 226 (60.6). Page 178 (59.7), page 162 (58.4), pages 9, 43 and 60 (57.1). 13 N9 step 4 pages at 53.7 (153 mm); 2 step 5 pages at 36.6 (104 mm).",
  "gate_passes": True,
  "reason": "every page was looked at and 0 blocking findings stand; the ToC prints 14 of 14 entries with the right start pages (11 on page 2, 3 on page 3); the chips print on one line on 14 of 14 start pages; the step 3 group stands on one page in 14 of 14 lessons; 28 of 28 QR codes decode to the right address; 42 of 42 pictures are present and filled; no page is lost in lessons 7, 9 or 11"
 },
 "overall_verdict": ("PASS. 261 of 261 pages looked at. 0 blocking findings. The ToC (pages 2 and 3) prints 14 of 14 entries and every printed number equals the start page of its lesson (5, 22, 39, 56, 73, 90, 107, 123, 140, 157, 174 on page 2; 190, 207, 224 on page 3). "
                     "The chips 'Level 9' and 'CEFR A2+' print on one line on 14 of 14 start pages (band 29.0 mm on 12 of 14; 43.0 mm on pages 90 and 157 where the title wraps). The step 3 group (header, QR box, key, picture, paragraph 1) stands on one page in 14 of 14 lessons. "
                     "28 of 28 QR codes decode to https://primary.reading-advantage.com/b/a9-1/<n> and /writing. 42 of 42 pictures are present at 300 ppi. 103 pages hold more than 35 percent blank (nonblocking notes). No page is lost against the standalone lesson files."),
 "summary": summary,
 "blocking_findings": [],
 "nonblocking_findings": nonblocking,
 "special_question_toc": special_toc,
 "special_question_standalone_page_counts": special_lessons,
 "special_question_why_261_pages_and_103_white_space_pages": why_261,
 "checks": checks,
 "commands": commands,
 "evidence": evidence,
 "page_seen_table": page_seen,
 "toc_cross_book_note": "Measured on the delivered Adventure 9.1 file: page 2 holds 11 entries (all 11 at pitch 16.9 to 17.2 mm), page 3 holds 3 entries. Page 2 has 38.3 mm between the last text line (228.5 mm) and the footer (266.8 mm); the entry box with its dotted rule and the kit padding of 17 mm send entry 12 to page 3 (D-S9-11). Adventure 8.2 held 12 + 2.",
 "comparison_with_adventure_8_2": "Same as 8.2: N3, N4, N5, N6 (4 boxes here, 6 there), N7, N11 (glossary wraps), N12 (score box), the keep-container white space, N2 (12 of 14 here, 14 of 14 there). New or changed in this book: N8 on 2 of 14 start pages (8.2: 0); N9 / S9.F3 on 15 pages (8.2: 3); N10 page 142 at 74.7 percent (8.2 worst lesson page: 62.4); 261 pages against 247; 103 white-space pages against 79. New blocking findings: 0.",
 "changed_files": [],
 "files_written": [
  "measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-9.1-b058059b.json",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-9.1-b058059b.log",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-textchecks.py",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-lessoncmp.py",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-wordcmp.py",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-stepmap.py",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-picframes.py",
  "measure/runs/primary_v2_look_20261020/look-judge-s9-8-build.py"
 ],
 "test_strategy_violations": [],
 "live_contract_violations": [],
 "prod_wiring_violations": [],
 "route_parity_violations": [],
 "questions_for_orchestrator": [],
 "optional_decision_for_pm": "1) N9 / S9.F3: the step 4 box stands alone on 13 pages and the step 5 box on 2; on pages 129, 163 and 179 the box would fit on the page before, but it moves. Accept it or order a keep-rule review (it would remove up to 15 white-space pages per book; the book would drop by about 10 pages). 2) N2: the last multiple choice question and the score box stand alone on 12 pages; still an open optional layout decision. 3) N12: the score box reads '/ 5' with 4 questions in Quest 6.2 and Adventures 7.2, 8.1, 8.2 and 9.1; decide if the score scale needs a template fix. 4) N8: 2 start titles wrap with one word on line 2 (pages 90 and 157), and the title page book name prints on two lines; accept it or order a title fit. 5) D-S9-11: the second ToC page with 3 entries (76.2 percent blank) is accepted by default. 6) N10: page 142 holds one vocabulary row and the tip only (74.7 percent blank); accept it.",
 "confidence": "high for the ToC pages, the chips, the start titles, the QR codes, the pictures, the step order, the header strips, the text checks, the step 3 group, the standalone page count question and the white-space numbers (numbers from scripts and page views); medium-high for the 247 pages judged in group views (40 to 60 dpi, not opened one by one at 150 dpi)",
 "retry_recommendation": "none",
 "status": "pass",
 "handoff": None,
 "facts_changed": [],
 "route_to_green": "none",
 "ratings": ratings,
}

with open(OUT + '.json', 'w', encoding='utf-8') as fh:
    json.dump(d, fh, indent=1, ensure_ascii=False)
print('json written', len(json.dumps(d)))
