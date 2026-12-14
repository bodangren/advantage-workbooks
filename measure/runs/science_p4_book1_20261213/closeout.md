# Closeout note: Science Advantage P4 Book 1, lessons 1 to 14

track: science_p4_book1_20261213
closeout_date: 2026-12-14
run_id: 11093
route: claude-agent/sonnet#high
note_holds: labels, counts, hashes and paths only (no node id, no lesson text, no Thai)
final_acceptance: pass (run 11088, `measure/runs/science_p4_book1_20261213/final-acceptance-f6973001.json`, 16 criteria, 0 blocking findings, 9 non-blocking findings NB1 to NB9, 1 observation O1)

## 1. Lessons

lessons_planned: 14
lessons_written: 14
shortfall_against_14: 0
lessons_package_checked: 14 (PACKAGE_CHECK exit 0, 0 fails, 0 warns, in each lesson log and fresh at the final acceptance)
lessons_with_pdf_x1a: 14
slot_list_files_outside_repository: 14

## 2. Look checks and findings

look_checks: 14 (files `look-check-lesson-1.md` to `look-check-lesson-14.md`, pages listed equal pages in 14 of 14)
look_blocking_found_in_final_files: 0
blocking_findings_open: 0
blocking_findings_found_over_the_card: 19 (1 content finding in lesson 7, fixed in the Phase 2 fix round and closed in round 2; 18 record findings of the review pass, repaired or recorded by the review pass fix round; 0 product findings)
pdf_pages_in_the_14_final_files: 149
pdf_page_reads_by_the_content_reviews: 159 (75 in the first Phase 2 round, 10 in the lesson 7 round 2, 74 in Phase 3)
content_review_runs: 11038 (lessons 1 to 6 and lesson 7 round 1), 11046 (lesson 7 round 2), 11066 (lessons 8 to 14)
fix_rounds: 3 (11043 with 1 package change in lesson 7, 11072 with 0 findings, 11078 with record repairs and 0 package changes)

## 3. Debt and memory rows

finding_ids_recorded_as_debt: 30 (N1 to N28 of the two content reviews, plus the non-blocking Review A F9 and Review C F11 of the review pass)
final_acceptance_nonblocking_findings: 9 (NB1 to NB9; NB1, NB2, NB4 and NB8 are repaired by the closeout, NB3 is reported in section 4, NB5, NB6 and NB7 stay as debt, NB9 is a plan note)
memory_rows_tech_debt_md: 1 (merged into the Science row of line 25, with the batch print script debt and the strategy defect notes)
memory_rows_lessons_learned_md: 1 (merged into the Science row of line 33)
memory_lines: tech-debt.md 50, lessons-learned.md 50 (room left 0 in each, 0 Thai code points, 0 node ids)

## 4. Stop rule and dated checks

stop_rule_date: 2027-01-15
stop_rule_target: 7 of 14 lessons written, checked and content reviewed
stop_rule_phase_2_record: 7, 7, 7 (`stop-rule.md`, kept as the dated Phase 2 record, `stop_rule_met: yes`)
stop_rule_recount: 14, 14, 14 (`phase3-verification.log`, section L)
stop_rule_met: yes (31 days early)
dated_check_2027-01-15: `measure/runs/science_p4_book1_20261213/dated-check-2027-01-15.md` (early yes, shortfall 0, stop_rule_met yes, pm_notified no)
dated_check_2027-01-22: `measure/runs/science_p4_book1_20261213/dated-check-2027-01-22.md` (early yes, freeze_risk open with 5 risk items)

## 5. Phase E

phase_e_ran: no
openings_used: 0
exception_record_file: absent (an empty record)
product_files_changed_on_the_card: 0
commits_touching_product_not_in_record: 0
exception_files_subset_of_record: yes

## 6. sha256 of the final package and the final PDF of every lesson

Source: the lessons table of `final-acceptance-f6973001.json`, re-verified with `sha256sum` at the closeout: 14 of 14 package values and 14 of 14 PDF values are equal. The files stay outside the repository.

sha256_rows_equal_final_acceptance: 14 of 14 (package), 14 of 14 (PDF)

| Lesson | Pages | Slots | Package sha256 | PDF sha256 |
|---|---|---|---|---|
| 1 | 10 | 86 | `f9d738966d97c1c76a2417b699e794611c77026c8f220ac5e940873043441f2f` | `96b9e1f786ad8caa9bb5fd175ddb35d981be25b322f1a530ef5b610b3c6d4a9d` |
| 2 | 11 | 86 | `eb4c7811b097c1f2f8318ceff5a974c056a1097eb095bb27afcb23c71677effa` | `880c3fc8ef5bcc19c70813d53563cf49547e10d1b3fbc5b14d139d395c1d9974` |
| 3 | 11 | 86 | `606313dee3ed05015eaaa04183c552284f16519caaf06768e5907eba8dba6a7c` | `223e221f0e66a333466b6c0b03ec5e17391adbe67ef1a68251b9f675cb6e2919` |
| 4 | 11 | 86 | `543fbeda1041ff18b02c13abd413b011e99080a2c501df0f6bede4a190db6734` | `ab5678d26bcf1d48a4942267d407065cd0790a7a8624d5fb9a2261951f46e357` |
| 5 | 11 | 86 | `5dcd9e8e54a4e4c5728b95e22a5fac2a86064822833941b8b305d8b8298b58a5` | `a3c196ddae0554e8a03998846bbfc7eb91a10d30a72bc18201dfc8a38f77301c` |
| 6 | 11 | 86 | `bfeaddc4b229f7e901d6c2bb70469d125d9c8efc44511952607e39933839f80f` | `707a582025dc039d7705d6b6326ddd9ebfc875bebad6fece7b9b8f2aab7d9bb3` |
| 7 | 10 | 87 | `a85752c2ecd9def758b57cab0810b4574e0014182b309d307017e9dc4d6e027f` | `e8590885f0db06e0a649741f5ddb544eba431b8569b2cfdeb2bc6ad717825d0a` |
| 8 | 10 | 87 | `92af775055982112dda64e964ff8726e20e8cfcda9d47798c0ad31b7394ebcdb` | `9b165515f1b96cb9e1205eefade161fdcd9b5fd8268b88f47c868e72f7d77f77` |
| 9 | 11 | 89 | `30119e6743db983df79aea12fc1d639ef6be0c4cb99c91045140ac4f45044f06` | `0e632b2d99a69d70e29835aca3a1f9eda373c1f454166638164d90ffef8263d6` |
| 10 | 11 | 87 | `dbfc2ccc6a4a4a025331f959f88f3e42dad5b87de88053136a27c74850a009d2` | `a352ffb3232f00f5404614b555d4062c5644145a817748cf738e51b5f4a5ea0f` |
| 11 | 10 | 87 | `a2ad4584d35995f75e0748fd0b0381b24a5db4f48f0d5bb2a4c57f37aecad796` | `a752fae9738b4f1d7e2bba3f0107bc86cf83029aae1e5c29887b46071ca86bfd` |
| 12 | 10 | 87 | `6e96dbe9f954c51b85dce0c2b026d9e5155911464f77d481b7d9d4d4c9bff31d` | `412e12f48cc0d033df42f74f927040ffebff5b3cc5723323f8660da61d2afc3b` |
| 13 | 11 | 87 | `e354a92e74900d502dbbd7c4d58a41df6b4fe8ca2de4fb580b0f62c3b224f879` | `257f1b1cb27b0e75ad09d4e16cb212065af432403d0e296f8e7f3067b28332f5` |
| 14 | 11 | 88 | `3d19aa28c50f79df4264bd0a63ad2e6125aa36ab13b3a3f887fee77d9bb7d963` | `7d6285716a2cf9b629142e02140a486f80f39536894706fa089dd0dd99153a20` |

## 7. Card totals

lesson_writer_runs: 14 (11025 11027 11028 11030 11033 11034 11036 11054 11055 11056 11058 11061 11063 11065)
run_ids_in_tracked_run_logs: 35 with this run (claude-agent 27, deepseek 6, openai 2)
review_pass_runs: 2 (Review A 11074 and Review C 11075, openai family, verdict fail with record cause, repaired by run 11078)
final_acceptance_run: 11088 (claude-agent, verdict pass)
guard_controls: 68 of 68 ok (rerun at the closeout)
script_pins_equal: yes (7 of 7)
tests_cited: full run 2474dcfbb136ad606aa450713fc8bd115764d33d (0 changed dashboard files at the audited head)
no_push_of_real_data: yes (the packages, slot lists, topic list, snapshot and PDFs stay in `~/Desktop/handoff/science-p4-b1/`, outside every repository)

## 8. Open decisions for the PM and Daniel (labels only)

- derived-link convention N16 (the process term tag split between lessons 1 to 6 and lessons 8, 10, 12, 13, 14; owner PM)
- whole-field limit reading (18 instruction fields and 13 apply stems exceed the whole-field class limits; 0 sentences exceed the per-sentence limits; owner PM)
- same-family reviewer exception (all lesson writers, content reviews and fix rounds ran on the Claude family, because only a Claude route may read real data; owner PM)
- the Thai slot review (owner Daniel; the Thai text for the slots is not written)
- the publication Task R2hqbW5pYmI1YUxKRU52Sw (open; the archive line of the plan stays `[b]` deferred:public until it closes)

facts_changed: none
