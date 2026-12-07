# Closeout note: Science Advantage P3 Book 1, lessons 2 to 14

Track: science_p3_book1_lessons_2_14_20261205
Scope: 13 lessons (2 to 14), in English, with the Thai slots marked.
Source: the logs of this card.
Content: labels, counts, hashes and paths only.

## 1. Counts

| Label | Value |
|---|---|
| lessons_written | 13 (lessons 2 to 14) |
| lessons_planned | 13 |
| shortfall | 0 |
| lesson_1_reprint | 1 (lesson 1 belongs to the earlier card; reprinted in the new look) |
| look_check_files_lessons | 14 (`look-check-lesson-1.md` to `look-check-lesson-14.md`) |
| look_check_files_reprint | 3 (`look-check-reprint-lessons-1-5.md`, `-6-10.md`, `-11-14.md`) |
| look_check_files_total | 17 |
| look_check_pages_listed | 149 (lessons 1 to 14), equal to the page count of each lesson |
| blocking_findings_open | 0 |
| open_notes_reprint | 88 (28, 38 and 22 in the three reprint look files) |
| debt_rows_of_this_card | 1 (row 48 of `measure/tech-debt.md`, merged) |
| tech_debt_total_lines | 50 |

## 2. Blocking findings of the review pass

The review pass ran once. Five reviewers reported.
Each blocking finding is fixed. None stays open.

| Reviewer | Blocking found | Blocking fixed |
|---|---|---|
| Review A | 2 | 2 |
| Review B | 1 | 1 |
| Review C | 1 | 1 |
| Content A and content B | 0 reported; 12 items of the blocking set of spec F15 applied | 12 (content A 7, content B 5) |

- Content items fixed: lessons 2, 3, 6, 7, 11, 12 and 14.
- Four more items, fixed in the same packages.
- Residual copies of lesson wording in the logs: the strict scan of commit `SCRUB3SHA` finished the scrub. Commit `c070f935` was the first scrub pass and left one log line.

## 3. Lesson PDF and package hashes

The PDF hash is the sha256 of the final PDF file on disk.
The package hash is the sha256 of the English package file on disk.
Slots: lines of the slot list file.

| Lesson | Pages | Slots | PDF sha256 | Package sha256 |
|---|---|---|---|---|
| 1 | 11 | 88 | 131d79343131cafbdd998db80fdb0b5641fa595ea13a435002f1e9500be46d03 | 5015fc1add4bd56797436ee7b4b683de01f42645b54069b88d9fc22cdb9675b1 |
| 2 | 11 | 87 | c33b45d971bc375ba92138c9a87619f80b87ab96a6897422dec87694a618051d | aaf2628431778db0b2a2ac9fcf77f9c2fab5469500c155f707200eb2496f9fdd |
| 3 | 11 | 88 | 2c6a51a9be5463a3b353c4eee19a20c7f78209470fa3b2db804f59cace8754ec | 05e43bcdbae921f1488c7416404b1030f7104d16bf67f6572902ac8f03725744 |
| 4 | 11 | 87 | 9cc5bbd19bdeddcfcdf2184bdf42cab9db1dabf7cc5a8c3a21ce08732fc2a471 | 2f9f9e2a9c3fdf8e5bf87aa67b35b28baf4ce1dff85c5c4cfc8596f30cecd260 |
| 5 | 11 | 87 | 375726242f50a605f9be999adb7d8f70502df7f572d24b444d4b469730d784df | 275b295cfa1b314911173bf4d6dfb41704616398bf09348f9688c0a10ba50a7a |
| 6 | 11 | 89 | 5412af06ca56d419d9a5edc2910366802900750628e00aed2358c2024343feb3 | 90a14134bee02d2a4a2c403b647bc6f46b531fe3998c81a5441fafc05ef6c951 |
| 7 | 11 | 87 | d75880eeda684607cea94233871a10f5182ad8809e5c4dfb9e2df9d1ef8eeb39 | 50c7f6d54805a16da768957179c1e91aa87f3b979483c598cf12be3b0bd3e1fd |
| 8 | 11 | 87 | 86575edec1a07e98cc740f94aebc63f444fd808a217d753870800188e4b45488 | 9f420ab792898cab9814f7beb3b34571c94a356256ae47d7f5162ca78840ef90 |
| 9 | 10 | 87 | f2c00d6074c86338450ce1636ca032a21726e68ed4b436fdbef1939bda7e3bfc | 1b9628c95a97f4750608fc6d9e234ecd580b0d90edd50264588f16a01f69042f |
| 10 | 10 | 86 | ca497dec0d8a4e98347a087306cb113366d74ece384d6c3fc830de7a647a2aa3 | 26e7f4edff21041b024e03aef0124e62d565c74d6fe1f90b3eebe78897f4586a |
| 11 | 10 | 88 | 21a4c21226fc92e356bb8ac01c2543f6c6d33be1cf1fa17e76d16a04a6230051 | ce43cf8418085135f5fa411c8162ce55294b3ebe55a009de78db8a7e183cbe60 |
| 12 | 11 | 91 | dc3115abd44018f6f713dc96ffc69ff2a8ba0a2888565e00578b523ee9a98146 | c9b89d206c2bfe1a595c7da76594e14fcfd512b79f5e68360084d0f011a68fb6 |
| 13 | 10 | 87 | d2e32930dd7807e587a8f195fd9674117b1b0432d9464ee37cadb84a0fc7ca0b | 9862b96204bddd10d553eb2fe4fa3157f1050d1feca87359b3cc71de320b7d94 |
| 14 | 10 | 88 | 8d4162919962b59ace90458575b375c542008efaf3f9c9aad1934963be5ef63c | d86332680e710ef470f3369b1082a902da394b920ac38ac1f600d1bac7125e5e |

- Each PDF hash equals its reprint log value.
- Lessons 3, 6 and 12 changed slot count after the package edits: 88, 89 and 91.
- Lesson 10 holds 86 slots.

## 4. Commit ranges and code commits

Phase ranges use the phase base shas.
Each range ends at the next base.

| Phase | Base sha | Range |
|---|---|---|
| 1 | e077ab8a | e077ab8a..74bb6f51 |
| 2 | 74bb6f51 | 74bb6f51..940d9a80 |
| 3 | 940d9a80 | 940d9a80..d438643b |
| 4 | d438643b | d438643b..c2eedb43 |
| 5 | c2eedb43 | c2eedb43..closeout note commit |

Code commits of the card:

- Phase 1: Red `e4de66d2`, Green `3af9695b`.
- Phase 2: Red `0b7163fa` and `236ab8ef`, Green `18e972ee`, fix `9e8ecdf6`.
- Phase 5 fix: `5edcb967`. Review fix commits: `b713a44c`, `b96df68f`. Reprint commits: `88b2a51f`, `334bdd24`, `1a742057`. Scrub: `c070f935`, finished by the strict scan `SCRUB3SHA`.
- Lesson commits, lessons 2 to 14: `1825dd05`, `cff3be9b`, `e68e9729`, `c1cdfe0b`, `cb841f3b`, `5e486edc`, `ccfea928`, `fbc21696`, `5d6ecf48`, `a0d38248`, `cbc1d03c`, `7248fc30`, `8a116a39`.

## 5. Open items

- Publication Task R2hqbW5pYmI1YUxKRU52Sw: open. Daniel's gate. Not verified for publication. Not published.
- Thai fill of the 14 lessons: Daniel's separate work. The slot lists sit in the internal handoff folder `slots/`.
- Pictures from Forge: 3 placeholder pictures per lesson, 42 in all.
- Debt: F-V1 (order path file number), F-08 and F-09 (look notes), and the other items of row 48 of `measure/tech-debt.md`.
- Lesson 12 LED check: a teacher checks the result.
- Archive: not done. The track folder moves to `measure/archive/` after Task R2hqbW5pYmI1YUxKRU52Sw closes.

Facts changed (company-facing): none.
