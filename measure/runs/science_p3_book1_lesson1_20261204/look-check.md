# Look check: Science P3 Book 1 Lesson 1 (Phase 3)

- Input (first compile): `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`, sha256 `7b4d51c16dc6106c6a947c9036d971c1f0e3591b85b137cf98cba48785e301d6`
- Input (after fix round 1): same path, sha256 `1f5bef28a3060e259591799220ab4f2627a1baae8b7545d2a9b9c3ac4d6708bd`
- Page images: `~/.cache/sci-p3-look/` (outside the repository, not committed), 110 dpi
- role_base_sha: `a439b079`. phase_base_sha: `4739df88`.
- pages_listed: 7
- Blocking findings, first look: 2 (F1, F2).
- Blocking findings after fix round 1: 1 (F3, open).
- Fix commit: `40bf196f`.
- changed_pages: 3 to 7. The first PDF was overwritten, so no per-page text hash of the first compile exists. The changed pages come from the layout. Page 2, the neighbour of page 3, was looked at again and did not change.

## Table by page (after fix round 1)

| Page | Step numbers seen | Finding ids or ok | Blocking |
|---|---|---|---|
| 1 | 1, 2 (start) | N1, N5 | no |
| 2 | 2 (end), 3, 4 | ok | no |
| 3 | 5 | ok | no |
| 4 | 6, 7 (start) | N7 | no |
| 5 | 7 (end), 8, 9 (match items 1 to 8) | N6 | no |
| 6 | 9 (match items A to H, fill-ins), 10, 11 (items 1 and 2) | F3 | yes |
| 7 | 11 (write-in remnant of item 2, item 3), 12, answer key | F3 | yes |

## Table by page (first look, for the record)

| Page | Step numbers seen | Finding ids or ok | Blocking |
|---|---|---|---|
| 1 | 1, 2 (start) | N1, N5 | no |
| 2 | 2 (end), 3, 4 | ok | no |
| 3 | 5, 6 (start) | F1 | yes |
| 4 | 6 (end), 7 (start) | F1 | yes |
| 5 | 7 (end), 8, 9 (start) | N2, N3, N6 | no |
| 6 | 9 (end), 10, 11, 12 (start) | F2, N4 | yes |
| 7 | 12 (end), answer key | F2, N4 | yes |

## Findings

### F1 (resolved in fix round 1): step 6 table split across pages 3 and 4

- First look: the table header broke at the foot of page 3. The first column heading had no visible slot marker on page 4.
- Fix: the step 6 section keeps to one page (`dashboard/lib/science/styles.ts`, commit `40bf196f`).
- Second look: the whole table is on page 4. Every heading shows its slot marker before its English.

### F2 (partly resolved in fix round 1): steps 11 and 12 had no write-in area

- First look: step 11 and step 12 had no line or box to write in.
- Fix: one write-in row after each step 11 item and each step 12 prompt (`language-questions.html`, `lesson-reflection.html`, commit `40bf196f`).
- Second look: step 12 has room under each prompt. Step 11 item 1 has room. Step 11 item 2 is split (F3).

### F3 (blocking, open): step 11, item 2, write-in area split across pages 6 and 7

- Page 6: item 2 text is at the foot of the page. No room follows it.
- Page 7: a line at the top of the page closes the write-in area of item 2. The area has almost no height.
- Step 11 item 2 cannot be done from the page alone.
- Recommended fix (not applied, because the one fix round is used): in `dashboard/lib/science/styles.ts`, add `break-after: avoid` to `.item[data-item-type="language"]` and `break-inside: avoid` to `[data-write-row]`. Then run `PRINT_COMPILE` again and look at pages 6 and 7. Page 7 has little room. The key must still start page 7 or the page count changes. Check `pages`, `key_start_page`, and `page_size_ok`.
- Debt row for the orchestrator, if the card goes on: `Phase 3 look, F3: step 11 item 2 write-in area split across pages 6 and 7; fix by keep-together CSS; open until a second fix round.`

### N1 (nonblocking, open): step 2, term at the foot of page 1

- The last vocabulary term is on page 1. Its definition is on page 2.

### N5 (nonblocking, open): running header on page 1 only

- Page 1 shows `Science Advantage`. Pages 2 to 7 show only the page number.

### N6 (nonblocking, open): step 9 word column uses a heavier font than the body text

- Taste only. The words stay readable.

### N7 (nonblocking, open, new in the second look): step 7, item 3 split across pages 4 and 5

- Page 4 ends with the number and slot marker of item 3. Its English question is at the top of page 5.

### Resolved by the layout change (no longer open)

- N2: step 7 options no longer split. Options A to C are on page 5.
- N3: step 9 match item B no longer splits. The match list starts on page 6.
- N4: step 12 prompt 1 no longer splits. All prompts are on page 7.

## Checked and ok (second look)

- Step numbers 1 to 12 appear in order.
- Every placeholder picture box has its label (`pic-1`, `pic-2`, `pic-3`).
- Every slot marker stands before its English text.
- The answer key starts once, on page 7, and is the last section.
- No page is blank.
- No text is clipped, except F3.

## Gates run in fix round 1

- `GREEN_TEST_COMMAND` (the two Science render test files): exit 0.
- `PHASE12_FROZEN`: prints nothing, exit 0.
- `PRIMARY_GUARD`: not run in this round. The changed files are Science-only (`dashboard/lib/science/styles.ts` and the Science partials). No Primary file imports them. The Science scripts import them, and the tests cover them.
- `PRINT_COMPILE` (heavy run, one job): exit 0. Labels: `pages: 7`, `page_size_ok: yes`, `chrome_type3: 0`, `pdfx_type3: 0`, `pdfx_fonts_embedded: yes`, `make_pdfx_check_exit: 0`, `title_ok: yes`, `titles_found: 12`, `titles_in_order: yes`, `key_heading_count: 1`, `key_start_page: 7`, `thai_chars: 0`, `pdf_node_ids: 0`, `th_marker_occurrences` equal to `th_marker_distinct` (88), `repeat_text_equal: yes`, `repeat_pages_equal: yes`, `job_done`. Port 3127 closed after the job.
- `TMPDIR`: `/tmp`, because the repository rule says Ghostscript needs `/tmp`.

## Decision for the orchestrator

F3 is a blocking finding that remains after the one fix round. The protocol allows one round. A second round needs a new decision. Either the orchestrator allows the recommended fix in one more round, or the card goes on with the `[b]` line and the debt row above.
