# Closeout note: Math Advantage P4 Book 1, lessons 1 to 14

track: math_p4_book1_20261213
closeout_date: 2026-12-14
run_id: 11237
route: claude-agent/sonnet#high
role_base_sha: bb1697908c467b77bfaf5e786efe828885442144
phase_base_sha: 5fa7ee5f1880ac8b498d7e8cd1b2814ef09b6823
track_base_sha: 9590363655038773b2216aa87a08941abab65f82
note_holds: labels, counts, hashes and paths only (no node id, no lesson text, no Thai)
final_acceptance: pass (run 11235, `measure/runs/math_p4_book1_20261213/final-acceptance-bb169790.json`, audited head bb1697908c467b77bfaf5e786efe828885442144, 20 criteria, 0 blocking findings found, 0 open, 9 findings FA-F1 to FA-F9: 8 non-blocking findings and 1 observation, FA-F8)

## 1. Lessons

lessons_planned: 14
lessons_written: 14
shortfall_against_14: 0
lessons_package_checked: 14 (PACKAGE_CHECK exit 0, 0 fails, the 4 fixed warns, in each lesson log and fresh at the final acceptance)
lessons_with_pdf_x1a: 14 (make-pdfx check exit 0 in 14 of 14, fresh at the final acceptance)
pdf_pages_in_the_14_final_files: 154 (11 pages in each lesson)
slots_total: 1594 (slot list files outside the repository: 14)
graded_answers: 378 read and right (155 recomputed by script at the final acceptance)

## 2. Look checks and findings

look_checks: 14 (files `look-check-lesson-1.md` to `look-check-lesson-14.md`, pages listed equal pages in 14 of 14)
look_blocking_found_in_final_files: 0
blocking_findings_open: 0
blocking_findings_found_over_the_card: 0 (the three content reviews, the review pass and the final acceptance each found 0)
content_review_runs: 11180 (lessons 1 to 5), 11206 (lessons 6 to 10), 11224 (lessons 11 to 14)
fix_rounds: 4 (runs 11182, 11210, 11227 and 11233, each with 0 findings fixed and 0 package changes)
pdf_pages_read_by_the_content_reviews: 154 (55, 55 and 44)

## 3. Debt and memory rows

debt_ids_recorded: 45 (M4-N1 to M4-N36 of the three content reviews, M4-R1 to M4-R7 of the review pass, M4-C1 and M4-C2 of Review C)
memory_rows_tech_debt_md: 1 (the Math P4 segment of the shared Science and Math row, line 25; it grew by item (5) at the closeout)
memory_rows_lessons_learned_md: 1 (line 33)
accepted_renderer_boundary_items: F51 to F56, F61 to F63 and F64 to F71 (item (5) of the Math P4 segment, closeout action CA7)
memory_lines: tech-debt.md 50 before and 50 after, lessons-learned.md 50 (0 Thai code points, 0 node ids)
other_subject_rows_changed: 0 (the edit script asserted that exactly 1 line of tech-debt.md differs, and the other 49 lines are byte-equal)

## 4. The sign probe and the two dated checks

sign_probe_runs: 3 (run 11076 `needs_fix: yes` with 3 defect labels for the fraction and mixed number print; run 11136 `yes` for the bar of a wide numerator; run 11153 `no`)
sign_probe_final: run 11153, sign_probe_needs_fix no, pdf_visible_fields_ok 21 of 21, answer_exclusion ok (17 fields, 0 sentinels), grade3_unchanged ok, grade5_unchanged ok, pdf_sign_roundtrip ok
sign_round: ran (grade Red 5, grade Green 1, sign Red 10, sign Green 5 recorded product commits)
dated_check_2027-01-22: `measure/runs/math_p4_book1_20261213/dated-check-2027-01-22.md` (early yes, date 2026-12-14, freeze_met yes, days_to_freeze_2027_01_22 39, freeze_risk open with 4 risk items)
dated_check_2027-02-19: `measure/runs/math_p4_book1_20261213/dated-check-2027-02-19.md` (early yes, date 2026-12-14, authorship_complete yes, p3_fallback not needed, days_to_stop_rule_2027_02_19 67)
pm_notified: no (the freeze and the stop rule are met)

## 5. Phase E

phase_e_ran: no
openings_used: 0
exception_record_file: `measure/runs/math_p4_book1_20261213/exception-record.md` (the section P1 only, 21 lines, 21 full SHAs, no E1 or E2 section)
dashboard_files_changed_after_commit_6c41b7d1: 0 (git diff --name-only 6c41b7d1 HEAD -- dashboard prints nothing; 6c41b7d1 is the last recorded product commit)
dashboard_files_changed_since_full_run_8a72f9b7: 0
product_files_changed_on_the_card: 5 files, all in the record (the grade test, the sign test, render.ts, styles.ts and workbook-schema.ts); the net product diff is 4 files, because bilingual.html was changed and later returned to its track-base bytes
evidence_that_phase_e_did_not_run: openings_used 0; the three content reviews (runs 11180, 11206, 11224) and the review pass (runs 11230 and 11231) record 0 product findings and 0 blocking findings; the final acceptance (run 11235) records 0 blocking findings; no product commit after the recorded Phase 1 commits
plan_note: both Phase E headings keep the placeholder base value and the 16 conditional lines stay open and not run (final acceptance finding FA-F4, closeout action CA4)

## 6. sha256 of the final package and the final PDF of every lesson

Source: the lessons table of `final-acceptance-bb169790.json`, re-verified by a fresh sha256 read of the real files at the closeout: 14 of 14 package values and 14 of 14 PDF values are equal. Each value also stands in its lesson log or fix round log. The files stay outside the repository in `~/Desktop/handoff/math-p4-b1/`.

sha256_rows_equal_final_acceptance: 14 of 14 (package), 14 of 14 (PDF)
sha256_rows_equal_lesson_logs: 14 of 14 (package), 14 of 14 (PDF)

| Lesson | Pages | Slots | Package sha256 | PDF sha256 |
|---|---|---|---|---|
| L1 | 11 | 113 | `86b212199f0150cf5f8a45d6ae67a7ddba1f8031ed6dd44e4b813b47413fea6e` | `e87e0aea32be8fc411f3dd540cac19fc1a0eee3c1b5eabeeb016f8309fede756` |
| L2 | 11 | 113 | `2105e2fe3bd51d12d05d511e3d1a1b4b91483944dfc5b7691ecf8d75ff60fac7` | `0b0ff6f978d6c1af5e6dac9fbd50ca47b8d1d90cc940c57fc5657a26be9adfd7` |
| L3 | 11 | 114 | `46f3c5839a08e4d232b3f9464148bb6f38918f78e3233ffa8eab9f838af777e2` | `87719dbefbecb1ecf7b545595c8da5d417c97ea694ba11f00ae8c73496327402` |
| L4 | 11 | 114 | `6c912c22e44e96447422b0b5a9d85f2e9904c11f6ac325be0b42ff2b82c4552f` | `990a2eb5d2ab3ac3adebcf97e55ad6b2258a0b9f48e4c65ac0ae855c7996be5d` |
| L5 | 11 | 114 | `bd909c4f02383c4a4e57dbc94c6391643cbc05829b808a64eaae6b69c69312f1` | `ab95113d66a188f36f809ca9e98d6dc90371b5e282a3a0e9c06a2728e83a54ed` |
| L6 | 11 | 114 | `f444464279977b901d0ee7f6500043c7de034622001b1fa386ff8184a70f9d52` | `71d68514c76856643cc0d2412ff14f4937de0c392756dac682c586db8142f70b` |
| L7 | 11 | 114 | `77fe6bb6dfebcb371e4c0b22b4fd22280a01c03be0e7a611e28c373c0828c551` | `d250020b840de8f342a46347c260b36c215951d5d9e435ae10ebbe11faeb07fa` |
| L8 | 11 | 114 | `1a7478c9e97148b4c1cdfedd11a222aef422a20210a84a2e874e14354688fa2b` | `8b0aaf6ae9d0356f429925a0d25245c918687e15d7fda232bb0ac8b3d228545b` |
| L9 | 11 | 114 | `8f16d68008321e9e77e7e4b9a4b2b384f7ed6162507b1cd11120ead7016b888a` | `dae5353da8f9c910861f09960841a8a115c1114b9c28d11eb81a024028268375` |
| L10 | 11 | 114 | `6fcc80d5bd8d63d8068b66f6b2753e90c48373952f70afcb865a92dbd0aea2a2` | `23bf4580d223334d7540e6f285118233a168448644f2e175a43ff2da6054822a` |
| L11 | 11 | 114 | `9a6007468d4340d368ced9266ae041b846f0451bc48aa9588d98fefe2f28e479` | `e2a96bf345d038ef0f4dfe41cbc08529c6eef8280cc7d6ebbd810ec1afc14339` |
| L12 | 11 | 114 | `9719b51f8c12acf255065425e3404f2986182031c75e1b7ca82a62f553c4e9c7` | `c76f06b9e611316769f7c88f077977486d7f046b9f12569ad33e0f3c65b19f3d` |
| L13 | 11 | 114 | `f0c28d525f276b7ed7e25eeeaae149eae9915180ceaaa9c6ed1849dd9b5b3db7` | `cb85e4b6bc71fb2fac13d3cac57f647ede88b8169b9bae24ca79e4d55d73bada` |
| L14 | 11 | 114 | `336355e1d5377c96162aa7ee71787fb5f62f3392b9b347028e3410a913e3f459` | `e7e4f33e95d2e5abdbf00bdb0e5c732089addcf26f8554be4819f72c65516d28` |

## 7. Run ids and routes

run_ids_in_tracked_run_logs_before_this_run: 56 (54 with a route line in a log or result block, and 2 spec review runs that name their model in the result JSON)
families_before_this_run: claude-agent 39, openai 9, deepseek 8 (the Phase 4 verification log of run 11234 tallied claude-agent 37, deepseek 8 and openai 7; the update adds run 11234 and run 11235 to claude-agent, and the 2 spec review runs 10979 and 10987 to openai)
families_with_this_run: claude-agent 40, openai 9, deepseek 8 (57 run ids in all)
lesson_writer_runs: 14 (11163 11166 11170 11174 11178 11196 11197 11199 11200 11202 11214 11217 11219 11221; all claude-agent/sonnet#high)
content_review_runs: 3 (11180, 11206, 11224; claude-agent/sonnet#xhigh)
fix_round_runs: 4 (11182, 11210, 11227, 11233; claude-agent/sonnet#high)
phase_1_red_green: grade Red run 11062 (openai), grade Green run 11069 (deepseek), sign Red run 11077 (openai), sign Green run 11080 (deepseek), audit scripts run 11057 (deepseek)
phase_1_claude_runs: base 11052, snapshot 11059, preflight 11060, sign probe 11076, 11136 and 11153, verification 11155
early_review_a_duel_runs: 11127 (openai), 11128 (openai); the early Review A rounds ran before lesson 1 on the openai family
review_pass_runs: Review A 11230 (claude-agent/opus#medium) and Review C 11231 (claude-agent/opus#high), verdict pass with 0 blocking
final_acceptance_run: 11235 (claude-agent/sonnet#xhigh, verdict pass)
phase_bases_run_on_non_claude_routes: 11194 (Phase 3 base) and 11213 (Phase 4 base), record keeping only, no real data read
route_rule: every role that reads a real package, a PDF, a slot list or the snapshot runs on a Claude route, so the real-data roles (lessons, content reviews, fix rounds, verification, review pass, final acceptance, closeout) are claude-agent

## 8. Commits of the card

card_commits_with_the_track_tag_at_role_base: 146 (git log from the track base to bb1697908c467b77bfaf5e786efe828885442144, subject carries `track_id: math_p4_book1_20261213`)
track_base_sha: 9590363655038773b2216aa87a08941abab65f82 (the parent of 0fea860b79fcbbb8caccbf017c07dfb291391449, the first commit of the track)
phase_bases: Phase 1 945fdf93d4c065ce144ebee21ba62298a43b5679; Phase 4 5fa7ee5f1880ac8b498d7e8cd1b2814ef09b6823 (Phases 2 and 3 are in the phase headings of the plan)
recorded_product_commits: 21 (grade Red e86f2cec, af80eb77, 2cea1a9f, 148cb99a and e0f7bd55; grade Green 60c91eed; the sign Red and sign Green commits through 6c41b7d12c67077a66444dd6092cfc8a014c1e03; the full list stands in the record file)
last_verification_head: edc64b61ffb9483dc8ebdd48c7cf45f7e78999ed (Phase 4 verification)
final_acceptance_audited_head: bb1697908c467b77bfaf5e786efe828885442144
commits_of_this_closeout_role: f4140ef4e0d45cf28430ab3193ee5831ed79e533 (final acceptance files), d624581c425883b6c7f07d86a3a2aadaa7fc4880 (4 spec review files), 71314789d50c7275bcf032ec6bbe5a4a978f0dbd (debt row); the closeout commit, the board Status commit and the plan commit follow, and `closeout.log` names them

## 9. Final acceptance findings and their closeout actions

- FA-F1 (record): the Status line of the card in `measure/tracks.md` was stale. Action CA1: rewritten at the closeout (one line).
- FA-F2 (record): the 4 spec review files were untracked. Action CA2: committed by explicit path, commit d624581c425883b6c7f07d86a3a2aadaa7fc4880, after a scan of 0 Thai code points and 0 real ids.
- FA-F3 (record): the two dated check files were absent. Action CA3: written with their own date 2026-12-14 and `early: yes` (section 4).
- FA-F4 (record): Phase E is marked not run only by status lines, and its 16 conditional lines stay open. Action CA4: section 5 of this note states that Phase E did not run.
- FA-F5 (record): 3 tracked Phase 1 logs do not end with a closed last result block: `phase1-base.log` and `red-grade.log` hold no result block, and `red-sign.log` holds its block at lines 65 to 79 with 5 lines after it. 48 of 51 logs close their block. Action CA5: named here, and the 3 logs are not rewritten.
- FA-F6 (route): Review A (run 11230, claude-agent/opus#medium), Review C (run 11231, claude-agent/opus#high) and the final acceptance (run 11235, claude-agent/sonnet#xhigh) all ran on the claude-agent family, though the plan asks for two families in Review A and Review C, and an acceptance family that differs from Review A. Action CA6: the overlap is named here. The cause is the route rule: every role that reads real data runs on a Claude route, and the picks of the orchestrator gave these routes. The run ids, the models and the sessions differ. The grade and sign rounds, and the early Review A, kept different families. The independence basis of the final acceptance result: a distinct run id (11235) that no card log holds, a distinct session, a family that differs from the Red and Green roles of Phase 1 (openai and deepseek), and fresh read-only re-runs of the checks of the card (14 of 14 package checks, 14 of 14 PDF checks, the guards, the node id scan and the answer recompute) with a different effort level and model from Review A and Review C. It shares the family of Review A and Review C.
- FA-F7 (record): the renderer boundary items had no debt row. Action CA7: one merged item (5) in the Math P4 segment of the shared row of `measure/tech-debt.md`, the file stays at 50 lines.
- FA-F8 (observation, outside the card scope, for the PM): 5 tracked files of the archived Math P3 lesson 1 card hold real Math node ids. The list is identical at the track base, and this card changed none of them. The card paths, the memory files, the board and the dashboard hold 0 hits. No id is written here. The PM can weigh the count for the publication question.
- FA-F9 (tooling note): with git 2.53.0 an empty pattern file for `git grep -F -f` matches every line. The control text of the RELEASE_LEAK_CHECK row assumes the old behaviour (exit 1, no output). An empty id list therefore shows hits and cannot pass silently. The real scan loads 84 ids and is not affected. Kept as debt, no action.

## 10. Open items (labels only)

- the publication Task R2hqbW5pYmI1YUxKRU52Sw (open; the books are not published, and the archive line of the plan stays `[b]` with its owner until the task closes; this role does not archive and does not move the track folder)
- the Thai slot review (owner Daniel, human gate; the Thai text for the slots is not written)
- the archive of the track folder to `measure/archive/` (waits for the publication task)
- the accepted renderer boundary debt, the same-family review exception and the 45 debt ids (kept as debt)
- FA-F8 for the PM (the count of 5 tracked files of the archived Math P3 lesson 1 card)

facts_changed: none
