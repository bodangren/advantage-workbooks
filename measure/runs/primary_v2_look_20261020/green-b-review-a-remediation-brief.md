# The brief of the Green B remediation of the Review A findings (S9 fix round 2)

Track: primary_v2_look_20261020. Phase: Phase S9, fix round 2. Task: S9.F2.3 (the proof tools).
Role: Green B. Mode: implement. Route: the Green family (not the Red family and not the Review A route).

## Why this task exists

Review A (correctness) of the fix rounds 1 and 2 returned FAIL. The report is
`measure/runs/primary_v2_look_20261020/review-a-s9fix2-f80e8c3e.json` and `.log`. The blocking findings
F1, F2 and F3 name three proof tools that can report success without a valid result. The nonblocking
finding F6 names a fourth. Fix F1, F2, F3 and F6, then run the negative fixtures of every finding.

You change no product file, no test file, no helper and no print kit. You change only the six proof
files named below, all under `measure/runs/primary_v2_look_20261020/proof-s5/`.

| File | Finding |
|---|---|
| `s9-fix2-toc-text.py` | F1 |
| `s6-checks-run.sh` | F2 |
| `s9-fix2-rebuild.sh` | F2 |
| `s6-v06-v13-recheck.py` | F3 |
| `s6-pipeline.sh` (the V07 stage) | F3 |
| `s9-compare-look.py` | F6 |

## F1: the gate F2-G7 tool must fail when it has no result

`s9-fix2-toc-text.py` compares the page text of the rebuilt Quest 6.2 book with the round 1 copy. It
returns 0 today for two missing PDFs, for a missing tracker, and for a lost or extra final page. The
gate F2-G7 needs every page from the tracker onward.

The script must:

1. Fail when a PDF path is missing or is not a readable file. Print the path and exit 1.
2. Fail when the text extraction fails. `pdftotext` must exit 0 for both files. Print which file and exit 1.
3. Fail when either book has no tracker page. The tracker is the page whose first non-empty line is
   `My Reading Journey`. Print which book has no tracker and exit 1.
4. Fail when the tracker of the new book is not exactly one page later than the tracker of the round 1
   copy. The fix moves the table of contents to two pages, so every later page moves one page on.
   Print the two tracker pages and exit 1.
5. Fail when the part of the book from the tracker to the end does not have the same length in both
   books: `pages(new) - tracker(new)` must equal `pages(old) - tracker(old)`. Print the two lengths and
   exit 1. This is the lost or extra final page.
6. Compare every page of that part. The page `tracker(new) + i` of the new book is compared with the page
   `tracker(new) - 1 + i` of the round 1 copy, for `i` from 0 to the length of the part minus 1. No page
   may be skipped, and the loop must not stop early. Any page whose text differs makes the script exit 1.
7. Compare the whole normalized text of a page: every Thai character dropped, the `Page N` footer line
   dropped, and every run of white space collapsed to one space. Compare the full text, not a prefix
   and not a part of it.
8. Print counts, page numbers and digests only. Never print page text.

The valid result of the gate on the real build stays the same: the new book has 240 pages, the tracker
is on page 4, the round 1 copy has 239 pages with the tracker on page 3, 237 pages are compared and 0
differ.

## F2: the two shell drivers must keep the failure status

`s6-checks-run.sh` and `s9-fix2-rebuild.sh` discard failed stages today. A simulated check exit of 1
and a simulated assembly exit of 1 leave the script exit at 0, and the rebuild returns 0 after every
stage failed. This hides a failed P21 from the caller.

`s6-checks-run.sh` must:

1. Count the exit code of every stage it runs. The script exits 1 when any stage failed, and 0 only when
   every stage passed. The last line of the script names the count of the failed stages.
2. Reject the records of an earlier run. Before the `checks` stage, delete the old `run-P*.txt` files
   and the old `checks-s6.txt` of the gate folder, so that a check that did not run is a failure. The
   assembly already counts a missing record as a failure.
3. Keep the order: the checks P1 to P21 (P16 in its own wrapper with `TMPDIR=/tmp`), then the assembly.
   A failed assembly is a failed stage.
4. Keep the stage names, the gate folder, the heavy wrapper and the `TMPDIR` rules as they are.

`s9-fix2-rebuild.sh` must:

1. Check the exit code of every step: the html stage, the kit guard, the pipeline, the look inputs, the
   manifest and the checks, v15, the census, the V06 and V13 re-check, and v12. The script exits 1 when
   any step failed, and 0 only when every step passed. A step that failed must not be reported as a pass.
2. Reject the records of an earlier run. Before the build, delete the records of the gate folder of the
   book: the `run-P*.txt` files, the `checks-s6.txt` file and the `v*.txt` and `v*.exit` files of the
   stages. A stage that did not run must not be read as a pass.
3. Keep the kit guard, the kit blob check, the table of the three books, the held files of Quest 6.1 and
   Quest 5, and the heavy wrapper rules as they are.

## F3: the lesson set must be complete and the pages A4

`s6-v06-v13-recheck.py` reported zero failures with zero lesson PDFs and a matching book digest. The
gate S9-V06 requires the 14 lesson files of the book, and the gate S9-V07 requires the 28 commands of
the PDF/X conversion.

`s6-v06-v13-recheck.py` must:

1. Require exactly the 14 lesson files of the book. The expected set comes from the manifest of the
   book: the lines `lessonpdf <name> <digest>`. The files on disk must be exactly those names, and the
   digest of each file must equal the digest in the manifest. A missing file, an extra file or a changed
   file is a failure.
2. Require the A4 page size of every lesson file: 595.28 x 841.89 pts, with a tolerance of 1 pt for
   each side. A file of any other size is a failure. Today any size passes.
3. Require the `-pdfx1a.pdf` counterpart of every lesson file, so that the 14 converted files exist.
4. Keep the checks of today: no Type 3 face, every face embedded, and `Answer Key` on the last page.
5. Keep the V13 part: the digest of the delivered file must equal the digest in the manifest.
6. Print counts, sizes and digests only.

The V07 stage of `s6-pipeline.sh` must:

1. Require exactly 14 source lesson files. Zero files is a failure.
2. Require exactly 28 commands (14 conversions and 14 checks) and 28 passes. A count below 28 is a
   failure. The stage already writes its exit code to `<GATES>/v07.exit`.

## F6: the gate F2-G6 tool must fail on an empty or an unequal set

`s9-compare-look.py` returns 0 today for empty image sets and for changed images. The gate F2-G6 needs
the exact counts.

The script must exit 1 when:

1. A look folder holds no page image.
2. The two folders hold a different number of pages.
3. A page of one folder is missing in the other folder.
4. A page of one folder has a different digest in the other folder.

The script exits 0 only when the two folders hold the same pages with the same digests. It prints the
same counts as it prints today.

## The negative fixtures

Every finding needs a fixture that shows the old behaviour was a pass and the new behaviour is a fail.
Run the fixtures on scratch copies outside the repository, under `/home/daniebo/.cache/tmp/`. The
fixtures change no file of the repository and they change no delivery file.

| Fixture | The old result | The new result |
|---|---|---|
| F1a: the new PDF path does not exist | exit 0 | exit 1 |
| F1b: the round 1 copy path does not exist | exit 0 | exit 1 |
| F1c: a PDF that holds no tracker page | exit 0 | exit 1 |
| F1d: the round 1 copy has one page more than the new book | exit 0 | exit 1 |
| F1e: one page of the compared part has a changed text | exit 1 | exit 1 |
| F1f: the real pair, the new book and `~/.cache/s9-fix2-baseline/quest-6.2-a1-fix1.pdf` | exit 0 | exit 0, 237 compared, 0 differing |
| F2a: `s6-checks-run.sh` with a mocked check that exits 1 | exit 0 | exit 1 |
| F2b: `s6-checks-run.sh` with a mocked assembly that exits 1 | exit 0 | exit 1 |
| F2c: `s9-fix2-rebuild.sh` with a mocked stage that exits 1 | exit 0 | exit 1 |
| F2d: `s6-checks-run.sh` with a stale `run-P7.txt` of an earlier run and no P7 run | exit 0 | exit 1 |
| F3a: `s6-v06-v13-recheck.py` with no lesson file | exit 0 | exit 1 |
| F3b: `s6-v06-v13-recheck.py` with 13 lesson files | exit 0 | exit 1 |
| F3c: `s6-v06-v13-recheck.py` with a lesson file that is not A4 | exit 0 | exit 1 |
| F3d: the V07 stage with 0 lesson files | exit 0 | exit 1 |
| F6a: `s9-compare-look.py` with an empty look folder | exit 0 | exit 1 |
| F6b: `s9-compare-look.py` with one changed page image | exit 0 | exit 1 |

The mock of a stage means a scratch copy of the script with the failing command replaced by a command
that exits 1. The mock of a check means a scratch copy of `checks-s6.py` whose `--check` returns 1.

## The rules

- Report every fixture with its exit code and the line that proves it.
- Every heavy command runs in ONE heavy-run wrapper, never nested:
  `HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c '<command>'`,
  with `TMPDIR=/home/daniebo/.cache/tmp`. The Ghostscript steps keep `TMPDIR=/tmp`.
- The Thai rule: your model family is not Claude. The packages hold Thai text. Run the Thai filter
  `measure/runs/primary_v2_look_20261020/proof-s5/thai-filter.py` first, before any read of a package,
  and read the packages only through the filtered copies. Your files hold 0 Thai characters.
- No print order, no spend, no deploy, no database write, no dated line. The delivery files stay held,
  with no date.
- Do not build a book. The rebuild of the three books is the next step, after the remediation.

## The output

- One log: `measure/runs/primary_v2_look_20261020/jr-green-s9fix2-remediation-<head_sha>.log`. It holds
  the file list, the change of every file, the fixture table with the exit codes, and the Thai count.
- One commit with the subject
  `measure(green): phase S9 fix round 2 the Review A findings F1 F2 F3 F6 (track_id: primary_v2_look_20261020)`.
  Stage only the six proof files and the log. Never use `git add -A`. Never stage the files of the
  never-stage list: the `review-b-s5-d2c2304c.json` and `.log`, the `strategy-s5-8b27c9ea.log`, the
  `video/` folder, the `dashboard/AGENTS.md`, the `dashboard/raw.json`, the `dashboard/l7-counts-pre.out*`,
  the `dashboard/l8-counts-pre.out*`, the root `node_modules/`, the `--help` file and the `-.png` file.
  The manifest file `s9-quest-6.2-manifest.txt` is not yours in this task.
