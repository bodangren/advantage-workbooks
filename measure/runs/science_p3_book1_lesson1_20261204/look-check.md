# Look check: Science P3 Book 1 Lesson 1 (Phase 3)

- Input (first compile): sha256 `7b4d51c16dc6106c6a947c9036d971c1f0e3591b85b137cf98cba48785e301d6`
- Input (after fix round 1): sha256 `1f5bef28a3060e259591799220ab4f2627a1baae8b7545d2a9b9c3ac4d6708bd`
- Input (after fix round 2, final): sha256 `1cc9226bda268b9bc901d449cd2b2b6546e3f929d23d9758c6c07a5669e25bf3`, file `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`
- Page images: `~/.cache/sci-p3-look/` (outside the repository, not committed), 110 dpi
- role_base_sha: `a439b079`. phase_base_sha: `4739df88`.
- pages_listed: 7
- Blocking findings: first look 2 (F1, F2). After fix round 1: 1 (F3). After fix round 2: 0.
- Fix commits: `40bf196f` (round 1: F1, F2), `dff9a690` (round 2: F3).
- changed_pages (fix round 2): 6, 7. The layout of page 5 did not change, and page 5 was looked at again as the neighbour.

## Table by page (final)

| Page | Step numbers seen | Finding ids or ok | Blocking |
|---|---|---|---|
| 1 | 1, 2 (start) | N1, N5 | no |
| 2 | 2 (end), 3, 4 | ok | no |
| 3 | 5 | ok | no |
| 4 | 6, 7 (start) | N7 | no |
| 5 | 7 (end), 8, 9 (match items 1 to 8) | N6 | no |
| 6 | 9 (match items A to H, fill-ins), 10, 11 (item 1) | ok | no |
| 7 | 11 (items 2 and 3), 12, answer key | N8 | no |

## Findings

### F1 (resolved in round 1): step 6 table split across pages 3 and 4

- First look: the table header broke at the foot of page 3. The first column heading had no visible slot marker on page 4.
- Fix: the step 6 section keeps to one page (`dashboard/lib/science/styles.ts`, commit `40bf196f`).
- Final look: the whole table is on page 4. Every heading shows its slot marker before its English.

### F2 (resolved in rounds 1 and 2): steps 11 and 12 had no write-in area

- First look: step 11 and step 12 had no line or box to write in.
- Fix round 1: one write-in row after each step 11 item and each step 12 prompt (`language-questions.html`, `lesson-reflection.html`, commit `40bf196f`).
- Final look: every step 11 item and step 12 prompt has its write-in line with room above it.

### F3 (resolved in round 2): step 11, item 2, write-in area split across pages 6 and 7

- Round 1 look: item 2 text was at the foot of page 6. Its write-in line was alone at the top of page 7.
- Fix round 2: a language item keeps its write-in row (`break-after: avoid` on the language item, `break-inside: avoid` on the write-in row, `dashboard/lib/science/styles.ts`, commit `dff9a690`).
- Final look: item 2 and its write-in line are together on page 7. Item 1 and its line are together on page 6.

### N1 (nonblocking, open): step 2, term at the foot of page 1

- The last vocabulary term is on page 1. Its definition is on page 2.

### N5 (nonblocking, open): running header on page 1 only

- Page 1 shows `Science Advantage`. Pages 2 to 7 show only the page number.

### N6 (nonblocking, open): step 9 word column uses a heavier font than the body text

- Taste only. The words stay readable.

### N7 (nonblocking, open): step 7, item 3 split across pages 4 and 5

- Page 4 ends with the number and slot marker of item 3. Its English question is at the top of page 5.

### N8 (nonblocking, open, new in the final look): two rules close together at the top of step 12 on page 7

- The write-in line of item 3 and the step 12 separator are about 4 mm apart. Taste only.

### Resolved by the layout change (no longer open)

- N2: step 7 options no longer split.
- N3: step 9 match item B no longer splits.
- N4: step 12 prompt 1 no longer splits.

## Checked and ok (final look)

- Step numbers 1 to 12 appear in order.
- Every placeholder picture box has its label (`pic-1`, `pic-2`, `pic-3`).
- Every slot marker stands before its English text.
- The answer key starts once, on page 7, and is the last section. It ends above the footer.
- No page is blank.
- No text is clipped or overlapping.
- Every write-in area has room to write.

## Gates

- `GREEN_TEST_COMMAND` (the two Science render test files, `--maxWorkers=1`): exit 0, run after each CSS change.
- `PHASE12_FROZEN` on HEAD: prints nothing (0 lines).
- `PRINT_COMPILE` (one heavy run; the dry run, then the print job): exit 0. Labels: `pages: 7`, `page_size_ok: yes`, `chrome_type3: 0`, `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `make_pdfx_check_exit: 0`, `title_ok: yes`, `titles_found: 12`, `titles_in_order: yes`, `key_heading_count: 1`, `key_start_page: 7`, `thai_chars: 0`, `pdf_node_ids: 0`, `th_marker_occurrences` equal to `th_marker_distinct` (88), `repeat_text_equal: yes`, `repeat_pages_equal: yes`. Port 3127 closed after the job.
- `PRIMARY_GUARD` real probe (one heavy run): before at `871fd7ca` (`git archive`, scratch folder, linked `node_modules`), after at HEAD. `cmp` exit 0. `real_lesson_files: 73`, `real_cases: 219` (3 times 73), `real_errors: 0`, `real_mismatch: 0`. Control (one ASCII character appended in memory): 3 output lines differ. Thai characters in the before and after outputs: 0.
- `TMPDIR`: `/tmp` for both heavy runs, the repository rule for Ghostscript.
