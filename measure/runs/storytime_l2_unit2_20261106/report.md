# Report: storytime_l2_unit2_20261106 (Storytime Advantage Level 2 Unit 2, weeks 9 to 16)

Date: 2026-11-29 (state after the PM decisions of 14:40). Author: the Workbooks orchestrator session (Task 6.7 refresh by the Jr Green role). Plan: `measure/tracks/storytime_l2_unit2_20261106/plan.md`. This report replaces the report of 2026-11-29 (early).

## What is done

- Phases 1 to 5 are accepted. Phase 4 passed at 0fc6fccf (the PM decision sends F4, F8, F9, and F16 to tech debt). Phase 5 passed at bcd5382c: phase acceptance round 3 (`phase-acceptance-p5-r3-bcd5382c.json`) and Review A round 3 both PASS. The Phase 5 checkpoint is commit dba8d683. Phase 6 is open.
- Phase 5 took three rounds. Review A round 1 failed on F1 (the unit 2 step map); commit 330544ec fixed it. Acceptance round 2 failed on PA-P5-1 (the QR scope text); commit 7dcb7565 amended the criteria to the audited print design.
- The 8 week files of unit 2 are in `content/storytime/l2/w09.json` to `w16.json` (moved on 2026-11-25, commit c72e98ef). Daniel approved the English (2026-11-07), the pictures (2026-11-11), the song picks, the Thai (2026-11-25), and the Thai fix check (2026-11-28, all 29 new lines stand).
- The makers take the unit from the week data. Unit 1 outputs stay byte-equal to the phase base. Unit 1 `song.mp4`, `song-phone.mp4`, and the printer package MANIFEST are unchanged.
- The print audit chain passed. The PM audit of proof v4 gave PASS WITH FIXES with 0 blockers. The kit re-audit v5 failed on n-7, and Forge request r4 fixed it. The v6 re-check of A6 pages 7 and 9 passed on 2026-11-29 at 11:35.
- Audit fixes are placed:
  - Content, commit 3720fa79: B-1, M-6, and m-8.
  - Maker code, commits 9d77be00 and ddb12000: M-1, m-6, n-1, and n-2.
  - Forge pictures (placement 48b96573, 3d487602, b41405cd, and 8bd16eef): M-2, M-3, M-4, M-5, m-4, n-3, and n-5 to n-8.
  - Ten rows, commits 137b4612 and 28185440.
  - Reader thumbnails (m-5), commit 61bfe060.
- `approval.print` of w09 to w16 holds the PM decision words and the audit result files (commit b869652e, Task 5.6).
- The final print set is built (Task 5.7). The list of files with SHA-256 is `measure/runs/storytime_l2_unit2_20261106/print-files.md`. `PRINT_GATE` exits 0 on the 8 PDF/X-1a files. The student book has 136 pages, the Thai teacher book 233 pages, and the fold test 84 pages. The QR check of the student book passes 28 of 28.
- Print set hand-off: `~/Desktop/handoff/storytime-l2u2-print-set-2026-11-29/`, MANIFEST SHA-256 `af00ad1c…`. Drive folder: https://drive.google.com/drive/folders/1_pyBtl_ZNJSDSPOo4G4TEJvXFv7FGMZl.
- Step map: the unit 2 step map is regenerated from the maker (commit 330544ec) and replaced in the print set and in Drive.
- App media of weeks 9 to 15 (Phase 6): the song audio (Task 6.1), the book audio and word bank clips (Task 6.2), and the app book pictures (Task 6.3). A recognizer checked every clip.
- Task 6.3b: the app pictures of The Den, The Hen and the Hat, and the m-4 pages match the new print pictures (commit 46ccf50c). Exactly 4 app JPEG files changed.
- Task 6.4: the app packages of weeks 9 to 16 are built and sent. Folder `~/Desktop/handoff/storytime-l2u2-app-packages-2026-11-29/` (642 of 642 files OK), top MANIFEST SHA-256 `b822afc71de75230c3c4bcd6672c3122724b1feae8cfff9c6db6a84d1c03a014`. The PM wrote at 03:40 that the packages went to Monorepo. The PM receipt of 14:40 confirms it: Monorepo loaded the packages of weeks 9 to 16 and closed its card at 04:52 (Monorepo commit `4a1fa894c`). Task 6.4 is closed.
- Card pictures for Monorepo: `~/Desktop/handoff/storytime-l2u2-app-card-pictures-2026-11-29/`, MANIFEST SHA-256 `b6ae3225…`. The PM confirmed on 2026-11-29 at 14:40 that the app shows no card pictures today (family word cards are prompt and caption), so these 16 pictures are print only and need no Monorepo work. The week of a card is the first prep or materials line that names the word.
- Task 6.5 machine check (PM decision 2026-11-29 14:40 replaces the phone scan). `t65-qr-live.sh` renders the 21 QR pages of the final student book v7 (300 dpi) and decodes them with the repo decoder (jsQR; `zbarimg` and `pyzbar` are not installed): 28 of 28 printed codes decoded, 4 for each week 9 to 15. Week 16 has no printed code (PA-P5-1), so its address `/th/st/2/16` is built from the same pattern. `t65-qr-live.py` requests the 22 distinct addresses with curl: every address gives `307` to `/th/sign-in?next=<address>` and then a final `200`, and the final address and the sign-in page both name the right unit, week, and part. 0 fails. The table is `t65-qr-live.md`; the capture is `t65-qr-live.txt`. Limit: a week that does not exist (`/th/st/2/99`) gives the same chain, because the sign-in gate answers first. The check proves that the host is live and that the printed addresses carry the right week. It does not prove the signed-in page. Task 6.5 is closed.
- QR scope amendment (PA-P5-1): a person scans one printed page of each week from 9 to 15. Week 16 has no printed code, so a person opens /th/st/2/16 in a browser on the live host.
- Forge spend for unit 2: 0.53 USD of the 0.75 USD stop (the first request 0.27, r2 and r3 0.21, r4 0.05).
- Project memory is updated (Task 6.6).

## What waits

- The phone scan: a person scans one printed page of each week 9 to 15 and opens /th/st/2/16 with a phone. This is now a task of the first print run (print track `storytime_print_r1_20261025`, section "First print run"). The Storytime books have no print date in 2026.
- Task 6.7: closed with the PM order of 2026-11-29 at 14:40 ("Then 6.7 report").
- Task 6.8: the Phase 6 verification, then the Phase 6 acceptance.
- The final acceptance and the closeout (archive, registry, and final metadata) by the closeout steward.
- The printer order is Daniel's money gate. The PM opens it.
- Open minor findings that do not block the gate:
  - m-3 and m-7 wait for Daniel's Thai word.
  - n-4 is a PM decision (default: print as is).
  - m-4 (2 reader pictures) was redrawn by Forge r3 and placed in the print files and the app (Task 6.3b). The PM ordered the m-4 and m-5 fixes on 2026-11-29 at 01:10.

## Close-out steps

1. Tasks 6.4, 6.5, and 6.7 are closed (2026-11-29).
2. Close Task 6.8 and run the Phase 6 acceptance.
3. Run the final acceptance.
4. Closeout by the closeout steward: archive the track, update `measure/tracks.md`, and set the final `metadata.json` status.
5. The PM opens the printer order as Daniel's money gate.
6. At the first print run, a person does the phone scan of the QR codes.

## Facts changed

Since the early report of 2026-11-29:

- Status: Phase 5 is accepted at bcd5382c (checkpoint dba8d683). It was open.
- Status: the final print set exists (`print-files.md`; hand-off MANIFEST `af00ad1c…`). The proof v4, v5, and v6 builds are closed.
- Status: the audit gate passes. `approval.print` of w09 to w16 holds the record (commit b869652e).
- Status: the A6 card kit fixes M-5 and n-5 to n-8 are placed. The v6 re-check passed.
- Status: the app pictures (Task 6.3b) and the app packages (Task 6.4) are built. Monorepo loaded the weeks 9 to 16 packages and closed its card at 04:52 (`4a1fa894c`). Task 6.4 is closed.
- Status: the QR check of Task 6.5 is a machine check. 28 of 28 printed codes decode, and 22 distinct addresses (weeks 9 to 16) answer `200` after the sign-in redirect with the right week and unit. Task 6.5 is closed. The phone scan moved to the first print run.
- Status: the card pictures for Monorepo are handed off (MANIFEST `b6ae3225…`).
- Status: the phone scan scope is weeks 9 to 15 on a printed page and /th/st/2/16, at the first print run. It was a task of this track.
- Numbers: Forge spend for unit 2 is 0.53 USD of the 0.75 USD stop (was 0.27 USD).
- Numbers: `actual_tasks` is 71 (unchanged by this refresh).
- Dates: none changed. The print-ready target of 2026-12-08 stays.
- Names and prices: none changed. The word clips and sentence clips cost 0 USD on the MiniMax plan.
