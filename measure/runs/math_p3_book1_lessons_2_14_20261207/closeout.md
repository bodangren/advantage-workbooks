# Closeout note: Math Advantage P3 Book 1, lessons 2 to 14

Track: math_p3_book1_lessons_2_14_20261207
Scope: 13 lessons (2 to 14), in English, with the Thai slots marked.
Source: the logs and result files of this card, and the files on disk.
Content: labels, counts, hashes and paths only.

## 1. Counts

| Label | Value |
|---|---|
| lessons_written | 13 (lessons 2 to 14) |
| lessons_planned | 13 |
| shortfall | 0 |
| indicators_in_release | 28 (P3), all planned lessons mapped |
| lesson_1_reprint | 1 (lesson 1 belongs to the archived card; printed again in the final renderer) |
| look_check_files | 14 (`look-check-lesson-1.md` to `look-check-lesson-14.md`) |
| look_check_pages_listed | 154 (11 pages for each lesson) |
| blocking_findings_open | 0 |
| notes_open_total | 155 |
| debt_rows_of_this_card | 1 merged row (row 48 of `measure/tech-debt.md`, Math addendum), 0 separate rows |
| tech_debt_total_lines | 50 |
| lessons_learned_total_lines | 50 |
| slots_each_lesson | 113 (92 printable, 21 answer reference) |
| tasks_in_plan | 36 `Task:` lines, plus 1 deferred archive line (37 checkbox lines) |

Open notes by lesson (read from the look check files):

| Lesson | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| notes_open | 11 | 12 | 11 | 11 | 10 | 11 | 12 | 11 | 13 | 11 | 11 | 11 | 11 | 9 |

Each look check file holds `pages: 11`, `pages_listed: 11` and `blocking_open: 0`.

## 2. Blocking findings, found and fixed

No blocking finding stays open.

| Review | Blocking found | Fixed by |
|---|---|---|
| Phase 2 content review (`review-content-p2.json`) | 1 Blocker (lesson 4, step 10 item 3) | `jr-green-p2-fix-a4696744.log` |
| Phase 3 content review (`review-content-p3.json`) | 0 | not needed |
| Phase 4 content review (`review-content-p4.json`, `-r2`) | 0 | Major F1 to F4 fixed in lessons 11 and 13 |
| Review pass, Review A (`review-a-cbf359db.json`) | 0 | not needed |
| Review pass, Review B (`review-b-cbf359db.json`) | 2 Blockers (F1, F2: output and package containment) | `c879044b` |
| Review pass, Review C (`review-c-cbf359db.json`) | 1 wrong output (F1: the step title size) | `204bfa5b`, then reprint of 14 lessons |

The re-reads after the reprint found 0 Blockers:
`review-content-p4-r3a.json`, `review-content-p4-r3b.json` and `review-content-p4-r3c.json`.
They read 154 pages.

## 3. Lesson PDF and package hashes

The PDF hash is the sha256 of the final PDF/X-1a file on disk.
The package hash is the sha256 of the English package file on disk.
Source of equality: `jr-green-p4-reprint-1-5-1faeab2b.log`, `jr-green-p4-reprint-6-10-1faeab2b.log`, `jr-green-p4-reprint-11-14-1faeab2b.log` and `jr-green-p4-verify-fac39a77.log`.
Each PDF holds 11 pages.

| Lesson | Pages | Slots | PDF sha256 | Package sha256 |
|---|---|---|---|---|
| 1 | 11 | 113 | 938a04d63cd404ac4565ecd92b62b22e9fe4c8c25d47fb09b9bc0a6017c95feb | fd35b7c67fd2e25c034d65d66d74c8ceb4b9589cd5ebc19f81d69b85e3f80454 |
| 2 | 11 | 113 | 877aac962a9d8a164571a82c019ec71d4fc294c1e03b447b1d05756d726edd5e | ef712dce8a31af3438d36a701b2cfb21a68deb4673741279b867adbaa9cff89e |
| 3 | 11 | 113 | 831d7cacb9e8c61ef935e133b4c46ce6cae96546eb5afaa4d36ca53e48fbac3f | 10c020676a2d0cadc9aeb42fe6cb45d6a82f4080307dbaa62dc599933eb1c5f3 |
| 4 | 11 | 113 | 704912906b661836b9edce91a07d5eca027ea0a93ac92d3ca97dd50ee5d24069 | e8b87ccc89d0a00bad333bb10a2faacab6c6a10e4664177d554d971de063fd9d |
| 5 | 11 | 113 | 5a899e47a23ba88972ba779661a38a5fb9ea06049092352a7f488ee3ecdeb962 | 51dff2697476c39b17c970e6df1ea216f1d3881a88ffe44d97ae1a1570404887 |
| 6 | 11 | 113 | a61fda348f907f747e4b4470866e0fc5a9db0c4eeba43c3c8484ddc3c52b499a | 60da9a7d315144a07784654ddc2e9e060f8f86a5463daa22ecc96383fbd3b79a |
| 7 | 11 | 113 | 13a9a994409e5f7417e7cce29e6c671acd57b3b55f655c09464595e91ba4d882 | 5e4f69d5b356006087acd44307a317e883108715fb3b900d38249e31f97f90c2 |
| 8 | 11 | 113 | 156bf226f901d87492fb441807778b8b2be068bcf9dee8906411028aff430fce | bf8404982f79ac1077ee9c17260c1df28e8736648b1982cfaad614d19301692c |
| 9 | 11 | 113 | 0a0cbe7398b847ed8fcb8480118c14c4f9d97d904644b782a9d407ac6968d934 | b0bd68ff840dd9e4898098f0bc6f9a15e363d951aeb9cf45fadb750f51534098 |
| 10 | 11 | 113 | c0267fde518add5901f096c043a3344f28c70779853482b0090dad966e0d947d | 3b46f24390df0fd6ed83546474d42babfd89f22e63eb9fc73ec7f5c82e8a299d |
| 11 | 11 | 113 | bd411f48be997c5aeb546f43095975e3b5249b75889a3f5f9935c38f2a804a8f | c2939bb62bea438b7c2f797b923425129d2727579d66a0327770ec6c4982ea30 |
| 12 | 11 | 113 | f4c24aa4e855767b930c12f74ced9c8e0c7f1eafe1330461b2ccf99b4f9179a4 | f28c615f32be7f72db9fe2cba2459bb61cb134ca8afe42f002ef48bb7e668d63 |
| 13 | 11 | 113 | 1e1cf869f10b6fb825d01fd624a29f35a3351292375a401bfe85ddaf8a7dc256 | f41cca9ee7749da450935e3062e05b204447809a6e0cefd5c0e68b3b96b74a10 |
| 14 | 11 | 113 | d1ef7a3a27e841103864dcea04e3262a207d9d0c61c51c84f0cf1b37860505bf | 2dcbf4102b79bda590376f8caebb06cc7a4d9ca59afa9d3f4577be2a1b211aa4 |

- Package files: `~/Desktop/handoff/math-p3-b1/package/m01.json` to `m14.json`.
- PDF files: `~/Desktop/handoff/math-p3-b1/pdf/`.
- Slot lists: `~/Desktop/handoff/math-p3-b1/slots/m01.txt` to `m14.txt` (113 lines each).
- Print: after the title fix `204bfa5b`. Old value on disk: 0.
- Old PDFs: `pdf/before-review/` and `pdf/before-title-fix/`.

## 4. Commit ranges and code commits

| Phase | Base sha | Range |
|---|---|---|
| 1 | d4ede943 | d4ede943..4e095dd4 |
| 2 | 4e095dd4 | 4e095dd4..a32fb19d |
| 3 | a32fb19d | a32fb19d..9d163f59 |
| 4 | 9d163f59 | 9d163f59..closeout note commit |

Code commits of the card:

- Phase 1: Red `fe2431bf`, Green `80ac5763`. The audit scripts sit outside the repository.
- Phase 4: `204bfa5b` (`dashboard/lib/math/styles.ts`, one title rule), `c879044b` (`dashboard/scripts/print/make-math-lessons-pdf.ts`, containment).
- New tests: `math-look-title.test.ts`, `math-lesson-batch-containment.test.ts`.
- Lesson commits, lessons 2 to 14: `309ebe67`, `d9b1dfd2`, `7f858e05`, `25a883ff`, `51c3dedb`, `095391dc`, `db31403e`, `b92dcac1`, `84510466`, `1410055d`, `985daa72`, `403857dc`, `2658b67b`.
- Reprint commits: `2f797c44` (lessons 1 to 5), `6043f6c5` (lessons 6 to 10), `fac39a77` (lessons 11 to 14).
- Verification commits: `af62f219`, `d2642f78`.

## 5. Open items

- Publication Task R2hqbW5pYmI1YUxKRU52Sw: open. Daniel's gate. Not published.
- Thai fill of the 14 lessons: Daniel's separate work. The slot lists sit in `slots/`.
- F7 hint class scan of lessons 2 to 10: before the Thai fill. PM-approved debt.
- Pictures from Forge: 3 placeholder pictures per lesson, 42 in all.
- Look check again after the Thai fill: every page break moves. Step 8 option split and layout notes.
- Archive: not done. The track folder moves to `measure/archive/` after Task R2hqbW5pYmI1YUxKRU52Sw closes.

Major findings open (nonblocking), by review and id:

- Phase 2 content review: F3 (fraction print).
- Phase 3 content review: F1 (division sign), F2 (lone signs, lesson 8 step 10).
- Phase 4 content review: F7 (hint class). Seen again in r3a F1 and r3c F6.
- Review A: F3 to F6. F3 (board status) is closed by this closeout commit.
- Review B: F6 (legacy `findings` key in `review-content-p2.json`).
- Review C: F2, F3.
- Re-read r3a: F1, F2. Re-read r3b: F4. Re-read r3c: F2, F3, F6.

Nit findings open, by review and id:

- Phase 2 content review: F8 to F21. Phase 3: F3 to F14. Phase 4 content review: F5, F6.
- Review A: F7 to F11, F13. Review C: F4, F6, F7.
- Re-read r3a: F3 to F8. Re-read r3b: F1 to F3, F5 to F8. Re-read r3c: F1, F4, F5, F7, F8.
- New Nits from verification: V1 (audit blind spot, lesson 10 step 1 item 1), V2 (objective lines repeat), V3 (scan count differs by 1).
- Older: F-P1-LANG-1 (3 lesson 1 picture brief fields), D-1 (no Chrome-backed print test), D-2.

Renderer notes:

- One badge colour for all steps.
- The division sign prints as an ASCII slash. Fractions print with a slash.
- The print shows "Step N of 12" at 15 pt. The earlier debt wording said no subtitle: it is corrected in the debt file.
- Step 8 option split at a page break: lessons 4 to 14.
- Root fix: renderer keeps an option with its value. Failing test first.

Batch script debt:

- Print mode has no Chrome-backed test (D-1).
- The child scripts read the package by path. Closing the read race needs a change to `make-math-lesson-pdf.ts`.

## 6. Hygiene

- Thai code points: 0 in this note and in the card files.
- 0 lesson text, 0 node id, 0 release title.
- No push. No paid generation.

Facts changed (company-facing): none.
