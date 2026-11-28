# Report: storytime_l2_unit2_20261106 (Storytime Advantage Level 2 Unit 2, weeks 9 to 16)

Date: 2026-11-29. Author: the Workbooks orchestrator session (Task 6.7 refresh by the Jr Green role). Plan: `measure/tracks/storytime_l2_unit2_20261106/plan.md`. This report replaces the report of 2026-11-26.

## What is done

- Phases 1 to 4 are accepted (Phase 4 at 0fc6fccf, after the PM decision that sends F4, F8, F9, and F16 to tech debt). Phases 5 and 6 are open.
- The 8 week files of unit 2 are in `content/storytime/l2/w09.json` to `w16.json` (moved on 2026-11-25, commit c72e98ef). Daniel approved the English (2026-11-07), the pictures (2026-11-11), the song picks, and the Thai (2026-11-25).
- Daniel approved the Thai fix check on 2026-11-28 (Google Task `UndWcmJBM0FlRnV2QUtnTA`): all 29 new Thai lines stand as written. The record is in `approval.thai` of w09 to w16 (commit 30d9d1e1). No Thai text changed.
- The makers take the unit from the week data. Unit 1 outputs stay byte-equal to the phase base. Unit 1 `song.mp4`, `song-phone.mp4`, and the printer package MANIFEST are unchanged.
- The unit 2 picture list (`content/storytime/l2/print/u2/pictures.json`, 229 rows) equals the Phase 2 list that Forge delivered.
- The unit 2 student book cover is built (Tasks 5.3 and 5.4). The PM gave the cover go on 2026-11-27 for Daniel. Commit 2d614b5e adds the cover row and keeps hyphenated panel words whole.
- The print proof went through four builds, v1 to v4, and three print-curriculum audit rounds:
  - Proof v1 (2026-11-26, 88 files): the audit of 2026-11-27 failed with 1 blocker, 6 majors, and 10 minors.
  - Proof v2 (2026-11-27, 109 files): 0 blockers and 0 majors, except 4 majors that wait for pictures (M-2, M-3, M-4, M-5).
  - Proof v3 (2026-11-27, 113 files): the gate without picture items passes. The 4 picture majors stay open.
  - Proof v4 (2026-11-28, 95 files): the audit is in flight (see What waits).
- Fixes of the audit findings:
  - Content, commit 3720fa79: B-1 (the week 16 picture sort), M-6 (home words of weeks 11 and 15), m-8 (the write-word of check row 7).
  - Maker code, commits 9d77be00 and ddb12000: M-1 and m-6, then n-1 and n-2. The 7 letters print at one scale of 0.85 with a 1.5 mm inner margin.
  - Forge pictures, placement commit 48b96573: M-2, M-3, M-4 foot, dot, and mop, and n-3 (egg). Forge delivered 28 files, 27 accepted, for 0.27 USD of the 0.75 USD stop.
  - Ten rows, commits 137b4612 (Red) and 28185440 (Green): the two ten check rows print the numeral-10 picture through the D1 table. Plan commits 506820d5, 47548ded, and b6ba1b1f hold the evidence.
- Proof v4 gates (`~/Desktop/handoff/storytime-l2u2-proof-v4-2026-11-28/`, MANIFEST SHA-256 `dcbcb4c6298ea2708e2d6692df82571244b833f0df75a807ac2394c61795f22d`, 95 of 95 OK):
  - `PRINT_GATE` exits 0 on 8 of 8 PDF/X-1a files. The 14 A3 readers are not PDF/X-1a files; the audit judges this.
  - QR check: student book 28 of 28, 14 A3 readers, 2 cover LINE codes, 0 failures.
  - `PROJECT_CHECKS` exits 0 (16 packages, 0 failed checks, 12 warnings).
  - `PROJECT_TESTS`: 2038 of 2040 pass. The 2 failures are the F9 `git worktree` tests. They need a temp folder on the cache disk, and they pass 34 of 34 there.
- App media of weeks 9 to 15 (Phase 6):
  - Task 6.1: the song audio, 7 takes that Daniel picked.
  - Task 6.2: the book audio (252 clips), 86 new word bank words, and 126 sentence clips. A recognizer checked every clip.
  - Task 6.3: the app book pictures (126).
- Project memory is updated (Task 6.6).

## What waits

- The PM print-curriculum audit of proof v4. The report will land at `~/Desktop/handoff/storytime-l2u2-proof-v4-2026-11-28/print-audit-proof-v4.md`.
- Forge line art, request r2 (`~/Desktop/handoff/storytime-l2u2-audit-fix-pictures-r2-2026-11-28/`, MANIFEST `63b1100f…`). It covers the 14 card pictures hand, leg, elbow, man, pan, hen, top, tag, peg, plane, box, bike, truck, and chair. The request stays inside the PM GO stop of 0.75 USD.
- After both land: place the line art and the card rows, build proof v5, and send it for ONE print re-audit (Task 5.5).
- Task 5.6: the audit gate with 0 blockers and 0 majors, by 2026-12-08. The PM decision words and the audit result file go into `approval.print` of w09 to w16.
- Task 5.7: the final print files with `--final` and the SHA-256 list `print-files.md`, by 2026-12-09.
- App JPEG update of `content/storytime/l2/media/w11/books/2-the-den/p06.jpg` and `content/storytime/l2/media/w12/books/2-the-hen-and-the-hat/p07.jpg`. They still show the v1 pictures. Daniel's look record of 2026-11-11 covers the v1 pictures.
- Task 6.4 (app packages for Monorepo with a SHA-256 list), Task 6.5 (QR scan on the live host), and Task 6.8 (Phase 6 verification).
- Task 5.8 (Phase 5 verification), then the Phase 5 and Phase 6 acceptance, the final acceptance, and the closeout (archive, registry, and final metadata).
- Open minor findings that do not block the gate:
  - m-3 and m-7 wait for Daniel's Thai word.
  - n-4 is a PM decision (default: print as is).
  - m-4 (redraw of 2 reader pictures) needs a decision. It is not in the Forge request.
  - m-5 (a thumbnail crop of the hen and the tag) is a repository change.

## Close-out steps

1. Task 6.7 closes when the PM confirms receipt of this report.
2. Read the proof v4 audit and the Forge line art r2 when both land. Check the Forge folder with `sha256sum -c` against its MANIFEST.
3. Fix each blocker and major of the v4 audit. Send a maker change through Red, then Green. Send a data-only change straight to Green.
4. Place the 14 line art files and the card rows. Confirm each file equals its Forge SHA-256.
5. Build proof v5 (student book, fold test, A3 readers, card kit), each maker in its own heavy-run. Run `PRINT_GATE`, `pdffonts`, the QR check, `PROJECT_CHECKS`, and `PROJECT_TESTS` (with `TMPDIR` on the cache disk for F9).
6. Hand proof v5 to the PM for ONE print re-audit. Finish Task 5.5 when the audit has 0 blockers and 0 majors.
7. Task 5.6: record the PM decision words and the audit result file in `approval.print` of w09 to w16. Run `PROJECT_CHECKS`.
8. Task 5.7: build the final files with `--final`. Run `PRINT_GATE` on each file. Write `print-files.md` with the SHA-256 list.
9. Update the two app JPEG files of weeks 11 and 12. Run `PROJECT_CHECKS` and the `book-pictures` row.
10. Task 6.4: send the app packages of weeks 9 to 16 to the PM with a SHA-256 list. Wait for the Monorepo check.
11. Task 6.5: a person scans one QR code of each week on the live host. Record the address and the result.
12. Close Tasks 5.8 and 6.8, run the Phase 5 and Phase 6 acceptance, then the final acceptance.
13. Closeout by the closeout steward: archive the track, update `measure/tracks.md`, and set the final `metadata.json` status.

## Facts changed

- Status: unit 2 proof v4 exists (was proof v1). The audit rounds are v1, v2, and v3. The v4 audit is in flight (was: proof v1 waits for the audit).
- Status: the audit role passes the print proof (PM decision 2026-11-27). Daniel keeps Thai text and money above the paid media stop. The proof approval by Daniel in the report of 2026-11-26 no longer applies.
- Status: Daniel approved the Thai fix check on 2026-11-28. All 29 new Thai lines stand.
- Status: the unit 2 student book cover is built (was: waits for Daniel's go).
- Status: the app word clips, sentence clips, and book audio are made and checked by a recognizer (PM decision 2026-11-27). The listen check by Daniel and the go for the clips are closed.
- Status: Forge line art for 14 card pictures is requested and waits for Forge (r2).
- Numbers: proof files 95 (was 88). Thai teacher book 233 pages (was 234). Student book 136 pages and fold test 84 pages stay.
- Numbers: the audit found 1 blocker, 6 majors, and 10 minors at v1. The open count at v3 is 0 blockers, 4 majors that wait for pictures, and 6 minors.
- Numbers: Forge spend 0.27 USD of the 0.75 USD stop for the fix pictures. Request r2 estimates about 0.21 USD.
- Numbers: `actual_tasks` is 61 (was 55).
- Dates: none changed. The print-ready target of 2026-12-08 stays. Task 5.7 is due 2026-12-09.
- Names and prices: none changed. The word clips and sentence clips cost 0 USD on the MiniMax plan.
