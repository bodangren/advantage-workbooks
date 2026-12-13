## Phase S9 fix round 3 (the lone step boxes and the tall step 3 group)

*Added by the strategy role of task S9.F3, after the fix rounds 1 and 2 and after decisions D-S9-19, D-S9-20 and D-S9-21. The role is read-only on the product. Every number below comes from one of three sources: a layout run of the built book HTML in system Chrome with Paged.js (the files `~/Desktop/print-ready/primary-v2-look/s9-<book>/<book>.local.html`), a gate record, or a judge file. The scratch tools and their outputs sit in `~/.cache/s9f3-strategy/`. They are not product files. The run file `measure/runs/primary_v2_look_20261020/strategy-s9-f3.md` holds the same text and the evidence paths.*

### The answer for the PM (the change can stop here)

There are two defects, two causes, and two rules. The rules are independent. The PM can stop rule A-1 and keep rule B-4.

| | Defect B: the tall step 3 group | Defect A: the lone step boxes |
|---|---|---|
| Books that hold it | 1 of 11: Adventure 9.3, lessons 10 and 13 | 7 of 11: Adventure 7.2, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3 |
| Proved cause | Paragraph 1 is too tall. The group is 278.0 mm (lesson 10) and 252.6 mm (lesson 13). The page area is 245 mm. | Paged.js fills each page with the screen rules. The PDF prints with the print rules. The text prints shorter than the layout saw it. |
| Recommended rule | B-4: release the break inside the hero row and its paragraph. The keep container stays whole. | A-1: pin the two print values (body line height, article text type) in the chibi-quest scope. |
| Edit | 2 existing rules in `chibi-quest-styles.ts` | 1 declaration added and 1 rule added in `chibi-quest-styles.ts` |
| Books whose pages change | 1 (Adventure 9.3, 256 to 254 pages). 0 pages change in the 4 other books that were run (Quest 5, 8.3, 9.1, 9.2). | 11 of 11. The 11 books go from 2700 to 2570 pages. |
| Measured gain | P17, P20, V15 pass in 14 of 14 lessons of Adventure 9.3 | Lone step 4 pages 36 to 5. In Adventure 9.2: 9 to 3. |
| Risk with no measured gain | none for the other 10 books | Quest 5, 6.1, 6.2 and Adventure 7.1 hold 0 lone boxes today. Their pages still move (-7, -12, -16, -8 pages). Quest 5 (+3) and Adventure 7.1 (+9) get more pages that end above 185 mm. |
| Cost | 1 rebuild and 1 look judge (Adventure 9.3). The 10 other books need a page-equal rebuild and a manifest refresh, because the kit file sits in their render scope. | 11 rebuilds, 11 look judges, 154 lesson PDFs, 11 manifests, and the held files of all 11 books change. |

Recommendation: do B-4 now. It is the smallest change that fits, it closes task S9.10, and it changes no page of a book that has no problem. Do A-1 as a separate step, and let the PM decide it with these numbers. A-1 closes the cause of the "free space was larger than the box" class (13 pages in 5 books). It does not close the lone step 5 box (13 pages, unchanged). No gate fails today because of defect A. All lone boxes are nonblocking notes in the judge files. If the PM wants no change to a judged book, the PM chooses B-4 only.

### Risk classification

| Step | Work | Risk | Why |
|---|---|---|---|
| F3.0 | Red: two test files, the shared helper (fourth commit), one changed row of the page-flow test | medium | The helper feeds 11 per-book test files. A wrong row hides a kit change. |
| F3.1 | Green: edit `dashboard/lib/document-wrapper/chibi-quest-styles.ts` only | high | One shared kit file. A-1 moves every page of 11 books. |
| F3.2 | Rebuild and look judge of Adventure 9.2 (the first book) | high | It is the proof that A-1 works on the book with the most cases. |
| F3.3 | Rebuild and judge the other books, one at a time | medium | The pipeline is known. A new page flow can still show a new defect. |
| F3.4 | Rebuild and judge Adventure 9.3, close task S9.10 | high | The book fails P17, P20 and V15 today. |
| F3.5 | Kit commit ids to the monorepo card through the PM, plan and memory notes | low | No product change. |

Applicability for each step:

- Security review: does not apply to any step. The round adds no input path, route, secret or user data.
- UX and API review: the UX side applies to F3.2, F3.3 and F3.4 as the look judge (gate S9-V10). The API side does not apply.
- Adversarial testing: no separate round. The mutants M67 to M81 are the adversarial coverage. Each mutant has a named row.
- Browser review: does not apply. The proof is the printed raster and the text layer. The on-screen compile preview of the chibi books also takes the new line height (1.65, was 1.85). No row reviews it.

**phase_base_sha capture point (fix round 3).** The strategy commit has the subject `measure(strategy): phase S9 task S9.F3 the strategy of the kit fix round 3 (track_id: primary_v2_look_20261020)`. Immediately after that commit lands, the orchestrator runs `git rev-parse HEAD` once. The value is `fix3_base_sha`. It is immutable. The orchestrator exports it as `MEASURE_FIX3_BASE_SHA`. The Red role takes it as its `role_base_sha`. The Green role and the rebuild role take the HEAD at their start as `role_base_sha` and name `fix3_base_sha` in their logs. It does not replace `MEASURE_PHASE_BASE_SHA` (`eec618ea`) and it does not replace `d23171ba` (decision D-S9-3). No Red file, no Green change, no build and no gate run starts before the capture. This part embeds no SHA of a later commit.

### The cause of defect A (the lone step boxes): proved in two parts

**Part 1: the section is atomic.** The template gives each step section the class `keep-section`. The rule `.keep-section { break-inside: avoid; page-break-inside: avoid; }` sits in the list at `dashboard/templates/primary_template.html:1466-1488`. That list is after the end of the `@media print` block (line 1396), so Paged.js applies it. The layout probe shows the computed value `avoid` on `section.keep-section`. A step 4 section is the header and the collection box. It needs 116.1 mm at layout and 112.1 mm in print (the section 112.1 and 108.1 mm, plus the 4 mm top margin of the header that collapses out of the section). The lead is true for this part. It explains why the whole section moves.

**Part 2: the layout sees a fuller page than the print has.** The lead alone is not enough, and it is wrong for 11 boxes.

1. `dashboard/lib/print/render.ts:61` runs `PagedPolyfill.preview()` with the screen rules. Line 64 then switches to print media, and line 65 prints the PDF. The lesson sheet is a `<style>` inside each lesson, and its `@media print` rules apply only at print time.
2. Two print rules change the height of the text. `body` goes from `line-height: 1.85` (template line 35) to `font-size: 12pt; line-height: 1.65` (lines 1382-1385). `.article-text` goes from `font-size: 17px; line-height: 2.2` (lines 134-135) to `font-size: 12pt; line-height: 2` (lines 1387-1390).
3. Measured on Adventure 9.2 (252 pages): 267 of 309 sections differ by more than 1 mm between the layout and the print. The worst is 46.9 mm (the step 3 section on page 42). With the two pins of rule A-1, 0 of 294 sections differ (worst 0.0 mm). The same 0.0 mm holds for Quest 5 (279 sections) and Adventure 9.3 (294 sections). A layout run under print media gives the same page counts as the two pins (239 pages in Adventure 9.2, 240 in 9.1).
4. Example: Adventure 9.1 lesson 8. The last text page holds 97.3 mm of free space at layout, and 124.3 mm in print. The step 4 section needs 116.1 mm at layout and 112.1 mm in print. The layout sees no room, and the print has room. The probe files are `~/.cache/s9f3-strategy/probe91-p128.txt` and `probe91-p128-print.txt`. The judge sees 138.1 mm of ink free space on that page.

**The 13 pages of the class "free space is larger than the box".** A lone step 4 page is of this class when the ink free space on the page before is 126.0 mm or more. The threshold is the section height in print (108.1 mm) plus the 4 mm margin plus the 13.9 mm that the page foot spacer and padding take without ink (measured on Adventure 9.1 pages 129, 163 and 179: 13.8, 13.8 and 13.9 mm). The counts, from the blank tables of the look folders:

| Book | Lone step 4 pages (judge files) | Of the class: the box fits in print, not at layout | The box fits in neither |
|---|---|---|---|
| Adventure 7.2 | 1 | 1 | 0 |
| Adventure 8.1 | 2 | 0 | 2 |
| Adventure 8.2 | 3 | 1 | 2 |
| Adventure 8.3 | 3 | 0 | 3 |
| Adventure 9.1 | 13 | 3 | 10 |
| Adventure 9.2 | 9 | 5 | 4 |
| Adventure 9.3 | 7 | 3 | 4 |
| Total | 38 | 13 | 25 |

For Adventure 9.2 the 5 pages are 124, 157, 174, 190 and 206. They are the lessons 8, 10, 11, 12 and 13 of the judge file `look-judge-s9-adventure-9.2-d370dd88.json`. That is the question of decision D-S9-19: the cause of the 127 to 145 mm.

**The 25 pages where the box fits in neither metric** are page arithmetic and not a defect of a rule. The step 4 section is atomic and the page before holds less than its height (31.2 to 107.4 mm in print in Adventure 9.1, 9.2 and 9.3). The step 5 section needs 141.4 mm at layout and 137.9 mm in print (5 notes, Adventure 9.1). Step 4 plus step 5 need 257.5 mm at layout and 250.0 mm in print. The page area is 245 mm (`@page` margin 20 mm at `dashboard/lib/document-wrapper/styles.ts:21`, page 285 mm). So step 5 never joins a step 4 box that starts a page. The box stands alone with 53 to 56 percent blank space under it.

**The lone step 5 box** (13 pages: 9.1 has 2, 9.2 has 7, 9.3 has 4) has a third cause in Adventure 9.1 (pages 130 and 164, lessons 8 and 10). Its step 5 section is 156.7 mm in print, which is 22.8 mm taller than the usual one. Step 6 needs 99.3 mm with its margin. The two and the margin of step 5 sum to 260 mm, so step 6 cannot follow. The other 11 pages were not examined, so their cause is unproven. No safe CSS rule removes this page. See candidate A-3.

**Unproven.** The raster counter finds 3 lone step 4 pages in Adventure 8.2 (106, 138, 200) and 7 in Adventure 9.3 (27, 44, 61, 78, 175, 191, 225). The layout counter finds 2 and 6. The page 175 of Adventure 9.3 holds a 7.9 mm tail of the step 3 section above the box. The tail is the 20 px spacer and the 10 px padding of `.article-text`. The page 138 of Adventure 8.2 was not examined. Whether the tail changes any other page is unknown.

### The cause of defect B (the tall step 3 group): proved

The step 3 group is the header, the QR box, the marking key and the hero row. The kit rule `.look-chibi-quest .chibi-step3-keep { break-inside: avoid }` (`chibi-quest-styles.ts:149`) keeps the group whole. A group taller than the page cannot be kept whole.

| Lesson of Adventure 9.3 (the group includes 1.1 mm between the key and the row) | Header, QR box, key | Hero row | Group plus 4 mm margin | Page area | Over by |
|---|---|---|---|---|---|
| 10 | 44.4 mm (header 10.1, QR 27.0, key 5.1) | 228.6 mm | 278.0 mm | 245.0 mm | 33.0 mm |
| 13 | 44.4 mm | 203.2 mm | 252.6 mm | 245.0 mm | 7.6 mm |
| 9 (passes) | 44.4 mm | 194.7 mm | 244.2 mm | 245.0 mm | fits by 0.8 mm |

- The tall part is paragraph 1 in the right column. The picture column is 94.4 mm (the 84.8 mm picture and its caption). The paragraph column is 79.33 mm wide. Paragraph 1 is 27 lines in lesson 10 and 24 lines in lesson 13. A line is 8.47 mm (12 pt, line height 2). The most that fits is about 23 lines.
- The break falls between the key and the hero row, not inside the key line. In the layout probe, page 155 holds the keep container from 23.99 to 68.36 mm (header, QR box and key). Page 156 holds the hero row from 20 to 248.6 mm. The row is `avoid` and fits one page, so Paged.js breaks at the boundary before it. The key text ends page 155 with "save this sentence". The number badge "1" of paragraph 1 starts page 156. This split of the anchor is the P20 failure.
- The hero row has the print type already (`chibi-quest-styles.ts:133`). Its height is the same at layout and in print (228.6 mm and 203.2 mm in both). Defect B does not depend on defect A. With the layout under print media, lessons 10 and 13 still fail (pages 148 and 149, 195 and 196).
- Defect B is rare. The flow measure of all 154 lessons of the 11 books gives 2 groups over 245 mm. The next largest group is Adventure 9.1 lesson 14 at 218.8 mm (26.2 mm of margin). Adventure 9.3 lesson 9 fits by 0.8 mm.
- The kit comment at `chibi-quest-styles.ts:99-103` names this as residual risk F29: a taller row moves whole and can leave the step 3 header and QR box alone.
- Gates: P17 and V15 fail when step3_page 155 is not hero_page 156 (and 205 and 206). P20 fails because the anchor "save this sentence 1" is split. The records are `measure/runs/primary_v2_look_20261020/s9-adventure-9.3-gates/run-P17.txt`, `run-P20.txt` and `v15.txt`. The other 12 lessons pass.

### The candidate rules for defect A

All paths are in `dashboard/lib/document-wrapper/chibi-quest-styles.ts`, inside the `.look-chibi-quest` scope. Counts are for Adventure 9.2 (base: 252 pages, lone step 4 pages 9, lone step 5 pages 7, 70 pages with content ending above 185.25 mm). The layout column is the Paged.js layout with the candidate CSS injected at the end of the head.

| Id | Rule | Result in Adventure 9.2 | Risk | How a test catches the risk |
|---|---|---|---|---|
| A-1 (recommended) | `body.look-chibi-quest { line-height: 1.65; }` and `.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }`. The values equal the print block of the template (lines 1382-1390). | 239 pages. Lone step 4: 3. Lone step 5: 7. Blank pages 65. Layout equals print on 294 of 294 sections. Step 3 group: 14 of 14 pass. | Every page of 11 books moves. Back matter pages move too. The screen preview takes line height 1.65. | R29 compares layout and print for real lessons. Gates F3-G5 to F3-G8 rebuild and judge each book. |
| A-2 | Only `.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }` (no body line height) | 247 pages. Lone step 4: 5. Lone step 5: 7. | Half the mismatch stays. Step 4 and 5 sections still print 4 mm shorter than laid out. | R29 fails on the section height difference. |
| A-3 | Release step 5: `.look-chibi-quest .keep-section:has(> .deep-reading-grid) { break-inside: auto; page-break-inside: auto; }` | 243 pages. Lone step 4: 0. Lone step 5: 0. Blank pages 51. **2 orphan fragments** (pages 26 and 73: the step 5 header and its description alone at a page foot, in 2 of the 13 breaks). Step 5 breaks across two pages in 13 of 14 lessons. | The header orphan is a blocking class. Three glue variants have no effect: `break-after: avoid` on the header and the description, `break-before: avoid` on the grid, and both together. Each leaves the same 2 orphans. Paged.js does not keep them. | A live row that counts fragments with the header and no note. The fix needs a `.keep-together` wrapper in the partial, which is a template change. |
| A-4 | Release the step 4 box: `.keep-section:has(> .collection-box)` and `.collection-box { break-inside: auto }` with header glue | 249 pages. Lone step 4: 0. Lone step 5: 0. Blank pages 63. | The 2 by 2 write-in box splits across two pages. | A live row that finds a split `.collection-box`. |
| A-5 | A-1 plus a compact step 5: `.deep-reading-grid { gap: 6px }`, `.para-note { padding: 8px 10px }` | 237 pages. Lone step 4: 1. Lone step 5: 7. Blank pages 61. | The compaction adds almost nothing. It also changes a look that the PM set. | Compare with A-1: lone step 5 stays 7. |
| A-6 | Lay the pages out under print media: `emulateMedia print` before `PagedPolyfill.preview()` in `dashboard/lib/print/render.ts` | Same as A-1: 239 pages, 3, 7. Same in 9.1 (240 pages). | It is not a kit rule. It changes every book built by `renderPagedPdf`, the classic books too. It does not help the browser compile page. | The classic golden output test and the classic print digest. Not recommended. |
| A-0 | No change | 252 pages, 9 and 7 lone boxes. | Zero risk and zero gain. The class "free space larger than the box" stays unexplained in print. | none |

**Recommended rule A-1.** It removes the cause and not the symptom. It leaves 5 lone step 4 pages in 3 books (all of the kind "the box fits in neither metric"). Reason: the 2 declarations are the smallest edit that makes layout equal print. R29 proves the equality on real lessons. A-3 and A-4 reach 0 lone boxes but add a worse defect (a split write-in box or an orphan header). The tested glue rules do not work in Paged.js.

### The candidate rules for defect B

| Id | Rule | Result in Adventure 9.3 | Risk | How a test catches the risk |
|---|---|---|---|---|
| B-4 (recommended, smallest that fits) | In the existing rule `.look-chibi-quest .chibi-hero-row`: change `break-inside: avoid; page-break-inside: avoid;` to `auto; auto;`. In the existing rule `.look-chibi-quest .chibi-hero-row .paragraph`: add `break-inside: auto; page-break-inside: auto;`. The keep container `.chibi-step3-keep` stays `avoid`. | 254 pages (256 before). Header, hero and paragraph 1 on one page in 14 of 14 lessons. The anchor "save this sentence 1" is on one page. 0 page changes in Quest 5, 8.3, 9.1, 9.2 (run). Only lessons 10 and 13 change. | A split paragraph 1 prints its tail in the left column of the next page. The picture of paragraph 2 sits on the right. A group that fits the page but not the rest of the page still moves whole, because the container stays `avoid`. | R32 for lessons 10 and 13. R33 for the fitting lessons 3, 5, 9 and 11. |
| B-1 | Release the container too: `.chibi-step3-keep { break-inside: auto }`, with the row and the paragraph | 250 pages. Lessons 10 and 13 pass. **Lessons 3, 5, 9 and 11 fail** (header alone before the hero page). | It breaks 4 lessons that pass today. | R33 (M76). |
| B-2 | Release the paragraph only | 256 pages. Lessons 10 and 13 still fail. | No effect. The break stays before the row. | R32 (M75). |
| B-3 | Release the row only | 256 pages. Lessons 10 and 13 still fail. | No effect. The paragraph is atomic and it is the tall item. | R32 (M74b). |
| B-5 | Paragraph 1 at 11 pt: `.look-chibi-quest .chibi-hero-row .paragraph { font-size: 11pt; }` | 254 pages. 14 of 14 pass. Group 235.8 mm (lesson 10) and 220.2 mm (lesson 13). | It changes every hero row of 11 books. It undoes the decision F26 (paragraph 1 has the print type of paragraphs 2 and later). It needs a new PM decision and it breaks `chibi-quest-hero-row-type.test.ts`. | The existing type test and R33. |
| B-6 | Compact QR box: padding 2 px 6 px, QR 16 mm, header margin 2 mm | Group 242.3 mm in lesson 13 (fits) and 267.7 mm in lesson 10 (over by 22.7 mm). | Fixes lesson 13 only. The QR code gets smaller. | R32 on lesson 10 fails. |
| B-7 | Stack the hero row (`display: block`) | Group 237.0 mm in lesson 13 (fits) and 253.9 mm in lesson 10 (over by 8.9 mm). | Fixes lesson 13 only. Needs a class from the partial to apply it to tall rows only. | R32 on lesson 10 fails. |
| B-8 | Shorten paragraph 1 of lessons 10 and 13 (content) | not run | The package text is the text of the app. It is a content change and not a kit rule. | none in this round |

**Recommended rule B-4.** It is the only tested CSS rule that fixes both lessons without a change to any lesson that fits. B-5 also fixes both, but it changes all hero rows. Each of B-6 and B-7 fixes lesson 13 and leaves lesson 10 over the page.

I viewed the B-4 pages 155 and 156 of the scratch PDF (`~/.cache/s9f3-strategy/img/b4-155.png`, `b4-156.png`). Page 155 shows the header, the QR box, the key, the picture and the first lines of paragraph 1. Page 156 shows the tail of paragraph 1 and paragraph 2. The look is a note for the look judge. It is not a blocking class.

### One rule or two

Two rules. A-1 and B-4 edit different rules, they fix different causes, and each has its own rows. B-4 alone changes only Adventure 9.3. A-1 changes all 11 books. They can ship in one Green commit or in two. The recommended order is B-4 first, then A-1 after the PM reads the table above. The combined run (A-1 and B-4 together) was measured on all 11 books and it gives the numbers in the next table.

### Predicted effect on the 11 books (layout run, A-1 and B-4 together)

The base pages equal the delivered page counts (Quest 5: 227, Adventure 9.2: 252, and so on). The layout is deterministic. Round 2 proved it by page digest. "Blank pages" are lesson pages with content ending above 185.25 mm in print metric. It is a proxy of box bottoms. The judge blank table (ink) is the record.

| Book | Pages base to final | Lone step 4 | Lone step 5 | Blank pages | Step 3 group fails |
|---|---|---|---|---|---|
| Quest 5 | 227 to 220 | 0 to 0 | 0 to 0 | 40 to 43 | 0 to 0 |
| Quest 6.1 | 238 to 226 | 0 to 0 | 0 to 0 | 56 to 53 | 0 to 0 |
| Quest 6.2 | 240 to 224 | 0 to 0 | 0 to 0 | 61 to 50 | 0 to 0 |
| Adventure 7.1 | 241 to 233 | 0 to 0 | 0 to 0 | 55 to 64 | 0 to 0 |
| Adventure 7.2 | 242 to 234 | 1 to 0 | 0 to 0 | 59 to 57 | 0 to 0 |
| Adventure 8.1 | 247 to 237 | 2 to 0 | 0 to 0 | 60 to 61 | 0 to 0 |
| Adventure 8.2 | 247 to 235 | 2 to 0 | 0 to 0 | 62 to 56 | 0 to 0 |
| Adventure 8.3 | 249 to 239 | 3 to 0 | 0 to 0 | 63 to 59 | 0 to 0 |
| Adventure 9.1 | 261 to 240 | 13 to 1 | 2 to 2 | 85 to 61 | 0 to 0 |
| Adventure 9.2 | 252 to 239 | 9 to 3 | 7 to 7 | 70 to 65 | 0 to 0 |
| Adventure 9.3 | 256 to 243 | 6 to 1 | 4 to 4 | 74 to 64 | 2 to 0 |
| Total | 2700 to 2570 | 36 to 5 | 13 to 13 | 685 to 633 | 2 to 0 |

The counts of lone step 4 pages here are from the layout counter (rule: the page holds one section). The raster counter of the judge files gives 38 (it also counts page 138 of Adventure 8.2 and page 175 of Adventure 9.3). Three books get more blank pages: Quest 5 (+3), Adventure 7.1 (+9), Adventure 8.1 (+1). B-4 alone gives 254 pages for Adventure 9.3 and no other change. These numbers are predictions from a CSS injection. The rebuild gate F3-G5 checks the page count of Adventure 9.2 against 239.

### The Red rows

The Red role writes two test files. Both read CSS text as `chibi-quest-toc-fit.test.ts` does. A rule counts only when its selector list holds the exact selector. Rows R27, R28, R30, R31 and R34 read text. Rows R27 and R28 also prove the scope, because each looks for its exact scoped selector. Rows R29, R32 and R33 lay out real pages in system Chrome with Paged.js and are live behavior tests. The row text of an artifact test is not live proof.

File 1: `dashboard/__tests__/chibi-quest-layout-parity.test.ts` (defect A).

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R27 | The chibi-quest CSS holds the rule `body.look-chibi-quest` with a unitless `line-height`. The value equals the `line-height` of the `body` rule in the print block of `dashboard/templates/primary_template.html` (today 1.65). The test reads the value from the template. | RED | The declaration is missing, sits on another selector, or the value differs from the template value. | M67: delete the `line-height`. M68: set `1.85`. M69: in the template print block set the body `line-height` to `1.5`. |
| R28 | The rule `.look-chibi-quest .article-text` declares `font-size` and `line-height` equal to the `.article-text` rule of the print block (today `12pt` and `2`). The test reads both values from the template. | RED | A declaration is missing, the selector is longer (`.paragraph`), or a value differs. | M70: delete the `font-size`. M71: set `line-height: 2.2`. M72: set `font-size: 17px`. M81: put the pin on `.look-chibi-quest .paragraph`. |
| R29 | Layout equals print. For `it.each` of 3 lessons, the test lays out one lesson with Paged.js in system Chrome (screen media). It reads the border-box height of each `section` in the page content. It switches to print media and reads them again. It compares by index. | RED | Fewer than 10 sections compared in a case, or one section differs by more than 0.5 mm, or the page count differs between the two reads. | M67, M68, M70, M71 (each fails the three cases). M78: write the article text pin without the scope (R28 and R29 fail). |
| R30 | The classic print is unchanged. The sha256 of `getPrintStyles` for the Quest 4 book equals a constant that the Red role computes at the Red base. The classic output holds no `look-chibi-quest` text. | PIN | The digest differs, or the classic output names the look. | M73: add `body { line-height: 1.65 }` to the classic `lib/document-wrapper/styles.ts`. |

File 2: `dashboard/__tests__/chibi-quest-step3-group.test.ts` (defect B).

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R31 | The rule `.look-chibi-quest .chibi-step3-keep` declares `break-inside: avoid` and `page-break-inside: avoid`. The rules `.look-chibi-quest .chibi-hero-row` and `.look-chibi-quest .chibi-hero-row .paragraph` declare `break-inside: auto` and `page-break-inside: auto`. The test reads the winning value, as `chibi-quest-page-flow.test.ts` does. | RED | The container is not `avoid`, the row or the paragraph is not `auto`, or a rule sits outside the scope. | M74: put `avoid` back on the row. M74b: delete the row release and keep the paragraph release. M75: delete the paragraph release. M76: set the container to `auto`. M77: add `break-inside: avoid` to `.look-chibi-quest .article-image-area`. |
| R32 | The tall group stands on one page. For `it.each` of Adventure 9.3 lessons 10 and 13, the test lays out one lesson with Paged.js. The page of the step 3 header, the page of the hero picture and the page of the first fragment of paragraph 1 are equal. The page of the key text "save this sentence" holds the paragraph number "1" after it. | RED | The three pages differ, or the anchor and the number sit on two pages, or fewer than 14 steps are found. | M74, M74b, M75, M76. |
| R33 | The groups that fit do not change. For `it.each` of Adventure 9.3 lessons 3, 5, 9 and 11, the test lays out the lesson twice: with the product CSS, and with the base keep values (the container `avoid`, the row `avoid`, and no `break-inside` on the paragraph rule). It asserts that the two CSS texts differ in at least 2 declarations. It then asserts equal page counts, equal pages of the header, hero and paragraph 1, and equal tops and bottoms of every section. | RED | Fewer than 2 declarations differ (RED at the base), or any geometry differs. | M76: set the container to `auto` (lessons 3, 5, 9 and 11 fail, as in the book run). |
| R34 | The two test files and the Red run log hold 0 Thai characters (U+0E00 to U+0E7F). The test reads 3 files and asserts that 3 were found. | PIN | A Thai character sits in a file, or fewer than 3 files were read. | none. The row reads the files. |

The shared helper and one existing row.

| ID | Row | State | Falsification condition | Mutant |
|---|---|---|---|---|
| R35 (S9-R11 and S9-R15 changed, helper file `dashboard/__tests__/helpers/book-project-rows.ts`) | S9-R11 compares the kit file with the S6 close (`ca3c598b`) by rule and not by line. It parses both CSS texts, lists the selectors whose declarations changed, and asserts that each one is in the allowed list: the badge rules, the table of contents rules, `body.look-chibi-quest`, `.look-chibi-quest .article-text`, `.look-chibi-quest .chibi-hero-row` and `.look-chibi-quest .chibi-hero-row .paragraph`. Every other kit file keeps its bytes. S9-R15 allows at most 4 commits of the helper and no uncommitted edit. A line regex cannot name a removed line such as `break-inside: avoid;`, so the row must compare rules. | PIN | A changed selector is not in the list, another kit file differs, or the helper has 5 commits. | M79: change the `break-inside` of `.look-chibi-quest .inline-img-box`. M80: a fifth helper commit. |
| R36 (changed row, `dashboard/__tests__/chibi-quest-page-flow.test.ts`, lines 192-193) | The test "puts the hero and paragraph 1 in one two-column row (option B)" asserts `break-inside` and `page-break-inside` equal `avoid` on `.look-chibi-quest .chibi-hero-row`. The row now asserts `auto` on the row and `avoid` on `.look-chibi-quest .chibi-step3-keep`. | RED | The row keeps `avoid`, or the container is not `avoid`. | M74. |

The Red role makes the helper commit (R35) and the page-flow change (R36) before it writes the two test files. The per-book project files keep passing after the helper commit. The Red role shows M79 and M80 failing S9-R11 and S9-R15 in two per-book files, and restores them. The rows R35 and R36 change expectations that encode the old decisions D-S9-7 and the F29 comment. The change is deliberate and it is visible in its own commit.

Expected Red at the base (the Red role reports the exact counts and does not adjust a row to fit): the two new files give 12 failed and 2 passed (R27, R28, 3 cases of R29, R31, 2 cases of R32, 4 cases of R33 fail; R30 and R34 pass). The page-flow file gives 1 failed (R36) and the rest pass. Any row that fails for another reason goes to the orchestrator.

**Notes for the Red role of R29, R32 and R33.**

- Fixtures. R29 uses the lessons `content/primary/adventure-9.2/l09.json`, `content/primary/adventure-9.3/l10.json` and `content/primary/quest-5/l01.json`. R32 uses `content/primary/adventure-9.3/l10.json` and `l13.json`. R33 uses `l03.json`, `l05.json`, `l09.json` and `l11.json` of Adventure 9.3. Each case lays out one lesson. A lesson starts on a new page, so one lesson reproduces the page flow of that lesson in the book. The Red role confirms this at the base: in lessons 10 and 13 the step 3 header must stand one page before the hero picture.
- The Thai rule. The packages hold Thai text. The test strips every key `th` and `*_th` and every string with a character from U+0E00 to U+0E7F inside the test code, with no Thai literal. It asserts that the stripped lesson holds 0 Thai characters and fails when a Thai character stays. The Red role runs `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` before it reads any package. If the strip breaks the lesson schema, the role reports it to the orchestrator and does not read the text.
- Pictures. Replace each picture source with a data URI of a 1 by 1 white PNG. The CSS gives it the real width. The book pictures are square, so the hero height stays 84.8 mm. No network call runs.
- Layout. Build the HTML with the real wrapper (`wrapWorkbookDocument`) and the options of the compile route for a Primary book (`look: 'chibi-quest'`, progress tracker on, no preface), as `chibi-quest-toc-fit.test.ts` does. Remove the unpkg script tag. Launch `chromium.launch({ channel: 'chrome' })` once for the file. Set `window.PagedConfig = { auto: false }`, add `dashboard/node_modules/pagedjs/dist/paged.polyfill.js`, and `await PagedPolyfill.preview()`. Read the pages from `.pagedjs_page`. For R29 call `page.emulateMedia({ media: 'print' })` after the first read. Give each case a 900 s timeout. Run under the heavy-run wrapper.
- The R29 base reading (measured on the whole book, so the Red role checks each lesson): 267 of 309 sections differ by more than 1 mm in Adventure 9.2. The step 4 section is 112.1 mm at layout and 108.1 mm in print.
- The R32 base reading: page 155 holds 44.4 mm (header, QR box, key) and page 156 holds the 228.6 mm hero row in lesson 10 of the book.

### The change for Green (one product file)

Green edits exactly one product file: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. It edits no test file and no other kit file. The target text of the change:

```css
/* In the existing rule body.look-chibi-quest add one declaration: */
  line-height: 1.65;
/* After the rule .look-chibi-quest .chibi-hero-row .paragraph, add one rule and one comment: */
/* The pages are laid out with the screen rules and printed with the print rules. Pin the two print values that change the height of a page, so the layout equals the print. */
.look-chibi-quest .article-text { font-size: 12pt; line-height: 2; }
/* In the existing rule .look-chibi-quest .chibi-hero-row replace the two keep lines by: */
  break-inside: auto;
  page-break-inside: auto;
/* In the existing rule .look-chibi-quest .chibi-hero-row .paragraph add: */
  break-inside: auto; page-break-inside: auto;
```

Green rewrites two comments. The first is above the rule `.inline-img-box` (lines 99-103). It names the keep rule of the row and the residual risk F29. The second is above the rule `.chibi-hero-row` (lines 112-116). It says that the row keeps picture, caption and paragraph 1 together. The new comments say that the container keeps the group whole, and that a group taller than a page splits inside paragraph 1 so the header stays with the picture. `chibi-quest-kit.test.ts` scans the whole CSS text, comments included, for the words gradient, opacity, dotted, dashed, transparent, shadow and for new colors. The comments avoid them. Green checks that `git status --short dashboard/lib/document-wrapper/chibi-quest-styles.ts` prints nothing before it edits.

### The gates

Commands run under the heavy-run wrapper, one wrapper for each command, as in the S9 part. Every command names its book. `TMPDIR` is `/home/daniebo/.cache/tmp`, except Ghostscript steps (`/tmp`).

| ID | Gate | Pass condition | Falsification condition |
|---|---|---|---|
| F3-G1 | Red at the base. | `RED_TEST_COMMAND` exits 1. The counts are as the Red role measured. The 11 per-book project files still pass after the helper commit. | A row that fails for another reason, or a project file that fails. |
| F3-G2 | Green. | `GREEN_TEST_COMMAND` exits 0. `PROJECT_LINT` and `PROJECT_CHECKS` exit 0. `PROJECT_TESTS` fails only the recorded earlier failures. | Any other failure. |
| F3-G3 | Mutants. | M67 to M81 each fail the named row with a recorded exit code. The tree is clean after each restore. | A mutant that passes, or a tree that is not clean. |
| F3-G4 | The lone box counter control. The new script `measure/runs/primary_v2_look_20261020/proof-s5/s9-lone-box-count.py` (Green B writes it, in the style of `s9-blank-table.py`) reads `page-index.json` and `page-blank.tsv` of the look folder. It prints labeled counts: `lone_step4_pages N`, `lone_step5_pages N`, `puzzle_cases N`. A lone step 4 page has `primary_step` 4, no `also_starts`, and `continued_step` 0. A lone step 5 page is the same with step 5. A puzzle case is a lone step 4 page whose previous page holds 126.0 mm or more of ink free space. | On the held look folders it prints: 9.2: 9, 7, 5. 9.1: 13, 2, 3. 9.3: 7, 4, 3. 8.1: 2, 0, 0. 8.2: 3, 0, 1. 8.3: 3, 0, 0. 7.2: 1, 0, 1. | A counter that prints 0 on a held folder passes nothing and fails the gate. |
| F3-G5 | The rebuild of Adventure 9.2 (the first book), with the method of fix round 2: stages html to v07, kit guard, look inputs (with the counter), manifest, the 21 checks, V09, V11, V12, V13, V15. | Every stage exits 0. `checks run 21, failures 0`. The page count equals 239 (the prediction). P21 reads 14 of 14. V09 passes in its new form (decision D-S9-23). | One check fails, or the page count is not 239. A different count means that the injection run differs from the product. The orchestrator stops and finds the difference before any other book. With B-4 only, the counts are 252 for Adventure 9.2 and 254 for Adventure 9.3. |
| F3-G6 | The result of Adventure 9.2: the fix works. | See "What the fix works means" below. | One condition fails. |
| F3-G7 | The look judge of Adventure 9.2, on a Claude route, every page, with numbers (the S9-V10 rules). | 0 blocking findings. The judge reports the lone boxes, the pages 2 and 3, the pages over 35 percent blank, and the back matter with numbers. | A blocking finding, or a page not looked at. |
| F3-G8 | The other books (rule A-1 in force): rebuild, the 21 checks, the counter, and the look judge, one book at a time. | `checks run 21, failures 0`. `puzzle_cases` 0. Lone step 4 pages not above the prediction of the table plus 1. 0 blocking findings. | A check that fails, a puzzle case, or a count above the prediction. |
| F3-G9 | Adventure 9.3 (closes task S9.10). | P17, P20 and V15 pass: 14 of 14 lessons. The anchor "save this sentence 1" is on the hero page in 14 of 14. The look judge returns PASS. | One lesson with `same_page False`, or a blocking finding. |
| F3-G10 | Delivery stays held. Each rebuilt book writes a new manifest. The cross-book digest list of S9-V13 is updated for the rebuilt books (decision D-S9-23). | Every delivery file is held with no date. No print order, spend, deploy or database write. | A dated line, a print order record, or a held file that changed and has no manifest. |
| F3-G11 | The kit commit ids go to the PM, for the monorepo card `primary_print_kit_look_sync_20261127`. | The ids of the Green commit are in the plan line. | A missing id. |

**Gates S9-V01 to S9-V15 for each rebuilt book.** They all apply. These catch a wrong fix:

- S9-V08 (P1 to P21): P17 (step 3 header and hero on one page), P20 (paragraph 1 after the anchor), P21 (the table of contents), P8 (the kit in the render scope) and P16 (type floor).
- S9-V15: 14 of 14 `header_shares_page`.
- S9-V09: the page map. For Adventure 9.2 the proof file `adventure92-l09.pdf` no longer matches after A-1. Decision D-S9-23 moves Adventure 9.2 to the rule set of the other books (13 steps in the S4.1 order in 14 of 14 lessons, P17 to P20 hold, the hero width).
- S9-V06 and S9-V07: the 14 lesson PDFs of each book follow the same kit. The gates run again (28 commands). No row measures them.
- S9-V10: the look judge. It catches an orphan header, a split box, and a new lone box class.
- S9-V13: the digests change for each rebuilt book. The Quest 5 constant `b2f2f26d...` applies only until Quest 5 is rebuilt.

S9-V01 to S9-V05, S9-V11, S9-V12 and S9-V14 run as before. They catch a wrong build and not a wrong rule.

**A new check is needed.** It is the counter of gate F3-G4. It is not one of the 21 checks and it does not change `CHECKS`. It prints counts. Gate F3-G6 holds the pass condition for Adventure 9.2.

#### What "the fix works" means for the first book (Adventure 9.2)

All five hold, or the fix does not work:

1. Red rows pass and the mutants fail (F3-G1 to F3-G3).
2. The rebuild has 239 pages, `checks run 21, failures 0`, and V15 reads 14 of 14.
3. The counter reads `puzzle_cases 0` (base: 5). This is the exact answer to decision D-S9-19: no lone step 4 box stands under a page that has room for it.
4. The counter reads `lone_step4_pages` 4 or fewer (base: 9; the layout run predicts 3, and the allowance of 1 is for a spacer tail as on page 175 of Adventure 9.3) and `lone_step5_pages` 7 or fewer (base: 7). The lone step 5 count is not fixed by this round. It must not grow.
5. The look judge returns PASS with 0 blocking findings. No page shows a split write-in box or an orphan header. If A-1 leaves any condition open, the other books wait.

If the PM chooses B-4 only, the first book is Adventure 9.3. Conditions 1, 2 and 5 apply, with F3-G9. The 9.2 counter then reads as the base, and the 10 other books are rebuilt with the page-equal check of round 1 (`proof-s5/s9-compare-look.py`, `equal N, changed 0`).

### The rebuild order and the judge plan

With A-1 and B-4:

1. Adventure 9.2 first, then its judge (F3-G5 to F3-G7). The other books wait for the PASS.
2. The books with lone boxes, one book at a time: Adventure 9.3 (also closes S9.10), 9.1, 8.3, 8.2, 8.1, 7.2.
3. The books with 0 lone boxes, because their pages move: Adventure 7.1, Quest 6.2, Quest 6.1, Quest 5. The held file of Quest 5 predates the fix rounds 1 to 3 (decision D-S9-21). It needs this rebuild and judge before any print order.
4. Each book is judged. 11 judges in all.

With B-4 only: rebuild Adventure 9.3 and judge it once. Rebuild the 10 other books for the manifests and show `equal N, changed 0` for every page. Those judges keep their result, as in fix round 1.

The tower session and this session split the books as the plan says (D-S9-21). Both sessions use the same kit commit. No book builds before the Green commit lands.

### Commands

```bash
RED_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/chibi-quest-page-flow.test.ts'
GREEN_TEST_COMMAND='set -o pipefail; cd dashboard && CI=true npx vitest run __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/chibi-quest-page-flow.test.ts __tests__/chibi-quest-toc-fit.test.ts __tests__/chibi-quest-badge-fit.test.ts __tests__/chibi-quest-kit.test.ts __tests__/chibi-quest-print-sizes.test.ts __tests__/chibi-quest-print-floor.adversarial.test.ts __tests__/chibi-quest-picture-keep.test.ts __tests__/chibi-quest-picture-keep.adversarial.test.ts __tests__/chibi-quest-hero-row-type.test.ts __tests__/chibi-quest-hero-row.adversarial.test.ts __tests__/quest-5-fix-r1.test.ts project.test.ts'
PROJECT_LINT='set -o pipefail; cd dashboard && npx eslint lib/document-wrapper/chibi-quest-styles.ts __tests__/chibi-quest-layout-parity.test.ts __tests__/chibi-quest-step3-group.test.ts __tests__/helpers/book-project-rows.ts --no-error-on-unmatched-pattern'
PROJECT_CHECKS='set -o pipefail; cd dashboard && npx tsc --noEmit'
PROJECT_TESTS='set -o pipefail; cd dashboard && CI=true npx vitest run --exclude __tests__/storytime-unit2-sound-stage.test.ts'
```

The filter `project.test.ts` selects the 11 per-book files. `quest-5-fix-r1.test.ts` runs with `MEASURE_PHASE_BASE_SHA=d23171ba` (decision D-S9-3). The inner loops may use `npx vitest run --changed <role_base_sha>` (AGENTS.md). The gates keep the full commands. Run the full suite in ONE run.

### Intentionally-red aggregate suite

The recorded earlier failures stay as recorded (`__tests__/constants.test.ts` 'includes Adventures 1.0 as a primary workbook option', and `__tests__/origins-thai-support.test.ts` cases origins-2-a0 and origins-3.1-a0). The exclude of `__tests__/storytime-unit2-sound-stage.test.ts` stays. Between the Red commits and the Green commit the aggregate holds exactly these red tests: 12 tests of the two new files and 1 test of the page-flow file. The helper commit keeps the 11 per-book files green. After the Green commit the aggregate holds no red test of this round.

### Fixtures, mocks, and live-behavior proof

- Fixtures: the CSS text of `getChibiQuestStyles()` and `getPrintStyles()`; the primary template text; 7 package lessons stripped of Thai text; the real wrapper; the Chrome layout of 11 lessons-cases (3 for R29, 2 for R32, 4 for R33 with two layouts each).
- Mocks: none. Chrome, Paged.js and the real wrapper run. The pictures are one data URI.
- Live behavior proof: R29, R32 and R33 lay out real pages. The rebuild of Adventure 9.2, the checks, the counter and the look judge read produced bytes. R27, R28, R30, R31, R34, R35 and R36 are artifact tests. Do not record an artifact row as live proof.
- R29 stands in for the books that are not built. It proves the equality of layout and print for three lessons. The prediction table covers all 154 lessons by injection. It is not a product build.

### Architecture guardrails and changed-contract risks

- The kit file is shared. The monorepo copies it. The commit ids go to the PM (gate F3-G11).
- The block sits under `.look-chibi-quest` and `body.look-chibi-quest`. The classic wrapper never calls `getChibiQuestStyles()`. Rows R30 and R35 guard that. The classic golden output test (`quest-5-fix-r1.test.ts` R22) stays green.
- The keep container stays `avoid`. A change of the container breaks 4 lessons that pass today (B-1). Row R31 and mutant M76 pin it.
- Paged.js does not keep the break pairs between sibling elements. Three glue variants gave the same 2 orphan fragments. Any later rule that relies on `break-after: avoid` or `break-before: avoid` between siblings needs a live row.
- Changed contracts: the helper rows S9-R11 and S9-R15 (R35); the page-flow row of the hero row (R36); the page map baseline of Adventure 9.2 for gate S9-V09 (D-S9-23); the cross-book digests of S9-V13; the table of contents numbers of every rebuilt book (they follow the new page numbers, and P21 checks them).
- `chibi-quest-kit.test.ts` scans the whole CSS text, comments included, for banned words. The comments avoid them.
- The lesson style sheet is still a late sheet (fix round 2). Any print rule of the template that changes a height must have a pin. R29 is the guard. It catches a new print-only height rule in the template.

### Risk list and falsification

| Risk | Falsification test |
|---|---|
| A-1 moves pages in books that have no lone box (Quest 5, 6.1, 6.2, Adventure 7.1) and adds blank pages in Quest 5 and Adventure 7.1. | Gate F3-G8: the page count and the look judge. A blocking finding stops the book. The blank count is a note with numbers. |
| A-1 changes a page that the S5 proofs fixed (Adventure 9.2 lesson 9). | Gate S9-V09 in its new form. The 13 steps must stay in order in 14 of 14 lessons. |
| The injection run is not the product. | Gate F3-G5: the page count of the Adventure 9.2 rebuild equals 239. |
| The release rules in B-4 split a group that fits. | R33 for lessons 3, 5, 9 and 11, and the page counts of the 4 other books (0 pages change). |
| A split paragraph 1 prints badly. | The look judge reads the pages of lessons 10 and 13 (the pages 155 and 156 of the scratch run). The look is a note, not a block. |
| A new orphan header or split write-in box appears under A-1. | The counter does not see it. The judge and P17 to P19 do. R29 does not see it. |
| The kit change hides a classic change. | R30: the classic digest, and `quest-5-fix-r1.test.ts` R22. |
| Hand-checked counters (my layout counter) differ from the raster counter by 2 pages. | Gate F3-G4 holds the raster counter as the record. The control numbers are the held values. |
| The new test reads Thai text. | R34 and the strip in the test. |

### What is NOT tested

- The lone step 5 box (13 pages) stays. No safe CSS rule removes it. Rule A-3 adds an orphan header. A template wrapper (`.keep-together` around the header, the description and the first note of step 5) is a possible later task. It changes the shared partial.
- The look of the split paragraph 1 in 2 lessons. The judge reads it. No row measures it.
- The pages of the back matter (glossary, answer key, spelling practice, certificate) and the lesson PDFs under A-1. They move. Only the gates and the judge read them.
- The 7 books that the Red files do not name. Their numbers are predictions by injection until each build runs.
- The blank counts in print metric. They are a proxy of box bottoms. The judge table (ink) is the record.
- The two pages that the two counters count differently (Adventure 8.2 page 138 and Adventure 9.3 page 175). The cause is unproven for page 138.
- The on-screen compile preview and the classic books. The monorepo copy of the kit.
- Spend, the print order, and the release of every file stay out of this round. Every file stays held with no date.

### Anti-pattern coverage and falsification

A1 and A8 are retired. A2 to A10 are active. A11 is reserved. Every defense names a row or a gate and has a falsification condition.

| Anti-pattern | Defense in fix round 3 | Falsification condition |
|---|---|---|
| A2, consent-blind publish gate | Not applicable. The round publishes nothing. Gate F3-G10 checks the held state. | A dated delivery line or a spend record fails F3-G10. |
| A3, digit-only as a labeled count | R29 prints `sections compared N`. The counter prints `lone_step4_pages N`, `lone_step5_pages N`, `puzzle_cases N`. No bare digit regex stands alone. | A date or a year passes a bare digit regex. The labeled parse fails on a wrong list. |
| A4, vacuous-pass on nothing-done | R29 asserts at least 10 sections for each case. R33 asserts at least 2 replaced pairs, so it is RED at the base. The counter control (F3-G4) needs the held values 9, 7, 5. R34 asserts 3 files read. | An empty layout passes R29. A counter that prints 0 passes the gate. |
| A5, false-claim text versus test reality | The logs hold the real exit code of every command and gate. The Red log states the real failed and passed counts. The words "all checks pass" stand only when all exit 0. | Red exits 0 before Green, or a recorded non-zero exit carries a pass claim. |
| A6, registry-note overstatement | The plan note says "lone step 4 pages 36 to 5 (prediction)" until each book is built. It says that the lone step 5 class stays. It never says "resolved" while the counter reads above the prediction. | A "fixed" claim while the counter reads above 4 for Adventure 9.2. |
| A7, over-broad filter swallowing real hits | The Thai strip uses the class U+0E00 to U+0E7F and the keys `th` and `*_th`. The helper row compares rules by selector, not by an English word. | A strip that drops a line with an English word fails the lesson text count. A regex that matches `badge` in a comment lets a wrong rule pass, so R35 compares selectors. |
| A9, pre-existing test references archived track paths | The tests and this part name live paths. The Red log path names the live run folder. | A reference to `measure/archive/<id>` fails the static resolve check. |
| A10, generated-facts drift after structural change | The manifests of every rebuilt book are rewritten at the new head. R27 and R28 read the pinned values from the template. The page counts are recorded and not pinned. | A template change without a new pin fails R27 or R28. A stale manifest fails P8. |

### Review gate applicability

- **Review A, correctness: applies, one pass.** It covers the diff of `chibi-quest-styles.ts` since the Green base, the helper commit, the page-flow change, the two test files and the counter script. It runs after the Green commit and before the first rebuild, report-only, on a route outside the Red and Green families. It looks for a lesson that the 11 books do not hold.
- **Review B, security: does not apply.** The round adds no input path, route, secret or user data. The tests read local files and the one network call stays out (no pictures are fetched).
- **Review C, route or CLI contract: does not apply.** No route, flag or option changes.
- **Adversarial testing: no separate round.** The mutants M67 to M81 are the coverage.
- **UX review: the look judge of gates F3-G7 to F3-G9.** It reads every page of each rebuilt book, and it reads the pages 155 and 156 type of case (the split paragraph 1) with numbers.
- **Browser review: does not apply.** The proof is the printed raster and the text layer.

### Decisions (proposed; the PM may reverse each one)

D-S9-22 (the two rules): rule A-1 and rule B-4 are separate. The PM can stop A-1 and keep B-4. The default is both, with B-4 first. A-1 starts after the PM reads the table of this part.

D-S9-23 (the proof baseline): after A-1, gate S9-V09 for Adventure 9.2 stops comparing the page map of lesson 9 with `adventure92-l09.pdf`. It uses the rule set of the other books. The cross-book digest list of S9-V13 follows the rebuilt books. Without this decision the gates fail by design.

D-S9-24 (the helper rows): the Red role changes S9-R11 to a comparison by rule, and S9-R15 to 4 commits, in one commit before the new tests. A line regex cannot allow a removed `break-inside` line without allowing any keep change.

D-S9-25 (the open lone step 5 class): the lone step 5 box is not fixed. It stays a note with numbers. A template wrapper is a later task.

D-S9-26 (the class of B-4): the split of paragraph 1 in 2 lessons is a look note. It is not a blocking class. If the judge finds a defect, the PM chooses B-5 (11 pt), or a content change (B-8).

### Handoff to the orchestrator

1. Capture `fix3_base_sha` right after this commit and export `MEASURE_FIX3_BASE_SHA`.
2. Add the plan tasks S9.F3.0 to S9.F3.5: Red; Green; rebuild and judge of Adventure 9.2; the other books; Adventure 9.3 and the close of S9.10; the kit commit ids to the PM.
3. Show the PM the table "The answer for the PM". Ask the PM for D-S9-22. The default stands if the PM stays silent: both rules, B-4 first.
4. Assign the Red role (the helper commit R35, the page-flow change R36, the two test files, the log). Then the Green role for `chibi-quest-styles.ts`. Then Review A. Then the rebuild role for the counter, the control, and Adventure 9.2. Then the look judge on a Claude route.
5. Send the commit ids of `chibi-quest-styles.ts` of rounds 1 and 2 and of this round to the monorepo session through the PM. Facts changed: none for the company. The page counts of 11 books move if A-1 ships.

Skip Review B, C, the separate adversarial round, and the browser review, for the reasons above. Do not fix the recorded `PROJECT_TESTS` failures. Do not stage the files of other roles. No push of a role, no amend, no reset.


### The evidence paths of this section

- The built book HTML of each book: `~/Desktop/print-ready/primary-v2-look/s9-<book>/<book>.local.html`.
- The layout and flow outputs of the strategy role: `~/.cache/s9f3-strategy/` (`lay-*.json`, `flow-*.json`, `probe*.txt`, `a92-a2h.pdf`, `a93-b4.pdf`, `img/`).
- The gate records of Adventure 9.3: `measure/runs/primary_v2_look_20261020/s9-adventure-9.3-gates/run-P17.txt`, `run-P20.txt`, `v15.txt`, `checks-s6.txt`.
- The look judge files: `measure/runs/primary_v2_look_20261020/look-judge-s9-adventure-9.2-d370dd88.json`, `look-judge-s9-adventure-8.3-a7cb0487.json`.
- The kit file: `dashboard/lib/document-wrapper/chibi-quest-styles.ts`. The template: `dashboard/templates/primary_template.html`. The print renderer: `dashboard/lib/print/render.ts`.
- The scratch tools of the strategy role: `/tmp/claude-1001/-home-daniebo-Desktop-Workbooks/7639fa4d-0ebf-4c9b-b703-e6de70abb6bd/scratchpad/` (`measure-pages.mjs`, `flow.mjs`, `probe.mjs`, `lonecount.py`, `step3.py`, `classify.py`, `parity.py`, `same.py`, `orphan2.py`, `blank.py`, `survey.sh`). They are not product files and they are not committed.
