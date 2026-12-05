# Plan: Science Advantage P3 Book 1 lesson 1 look, two full-colour mock spreads

## Light gates

This is a PM light card (PM card of 2026-12-05 06:20).

- No spec, no review, no gates.
- One phase holds one task per result. The 7 tasks of Phase 1 are the 7 results.
- The result of the card is two mock spreads of lesson 1: the PNG page images and the PDF of each spread. They sit in the internal folder `~/Desktop/handoff/science-p3-b1/look/`, never in the repository.
- The PM sends the two spreads to Daniel. Daniel picks the look. The card ends with the look pick pending.
- The lessons 2 to 14 card and the Thai fill card wait for the look pick.
- No paid generation. A role of this card never writes Thai into a file.
- No role of this card pushes. The push waits for the publication gate of the PM.

## Boundary

This card changes the Science look of lesson 1 only. It does not write the Thai. It does not touch the release. It does not publish. It does not build lessons 2 to 14.

## Sources

- The Science partials: `dashboard/templates/partials/science/`. The file `shell.html` holds the 12 steps and the marker `<!--science:key-->`.
- The Science CSS: `dashboard/lib/science/styles.ts`, the function `getScienceStyles`. The body type is 10.5 pt today.
- The answer key: `dashboard/lib/science/answer-key.ts` and the partial `answer-key.html`.
- The picture placeholder: `dashboard/templates/partials/science/picture.html` prints `Picture {{slot_id}}`.
- The lesson 1 PDF: `~/Desktop/handoff/science-p3-b1/pdf/Science-Advantage-P3-Book-1-Lesson-1_PDFX-1a.pdf`.
- The archived look check: `measure/archive/science_p3_book1_lesson1_20261204/test-strategy.md`, section 7.8.2.

## Phase 1: Two full-colour mock spreads of lesson 1

- [ ] Task: Record the base and the look conventions. Route: any. Capture the base state. Record `git rev-parse HEAD`, the current Science partial group, and the current CSS. Record the lesson 1 PDF hash and page count from `measure/archive/science_p3_book1_lesson1_20261204/` or the run logs. Write the convention list as one short file, `measure/tracks/science_p3_look_20261205/look-conventions.md`. For each convention of the PM card, write one line. The line states the rule in English and the place where it lives in the Science partials or the CSS. The conventions are: a big opening picture with one question; a guide character from the Advantage cast; few words per page and body type of at least 14 pt; real pictures, never a placeholder; colour-coded step bands with icons (observe, predict, test, record); big write-in boxes; drawing boxes; label-the-picture and tick tables; numbered picture steps for the investigation; a small vocabulary box with pictures; a smiley self-check at the end; the answer key moves to the teacher book.
- [ ] Task: Find the pictures we already hold. Route: any. Inventory the pictures that exist in this repository and in the sibling repositories, without paying for anything: the Primary Advantage picture packs, the Forge cast art, and any Science picture already in the repo. For each candidate, record its path and what it shows in one short table in the same folder, `look-pictures.md`. Record only what exists. Where a needed picture does not exist, write one line that names it as missing, so the PM can ask Forge for it. Never copy a picture into the repository in this task. Never print Thai text.
- [ ] Task: Build the opening spread (steps 1 to 4). Route: any (a design role; it may use `look-conventions.md` and `look-pictures.md` from the tasks above). Produce the first mock spread as page images and a PDF. Use the existing Science renderer and the partials in `dashboard/templates/partials/science/`. Apply the new look conventions: a big opening picture with one question, the guide character, few words, body type of at least 14 pt, real pictures, colour-coded step bands with icons, write-in boxes and drawing boxes. Output: the page images (PNG) and the PDF of the opening spread only, in the internal folder `~/Desktop/handoff/science-p3-b1/look/` (never in the repository), plus a short note in the track folder with the file paths, the page count and the sha256 of the PDF.
- [ ] Task: Build the investigate and record spread (steps 5 to 7). Route: any. The same for the second spread: the class survey with numbered picture steps, the record-data table with tick columns and write-in rows, the comprehension check, and the guide character. The output goes to the same folder with its own file names, and it gets its own note line.
- [ ] Task: Move the answer key out of the student book. Route: any. The student book spread must not carry the answer key. The key belongs to the teacher book. Record in the track folder which partial and which CSS rule hold it now, and what the teacher book needs instead, as one short file, `answer-key-placement.md`. Do not change the teacher book code in this card.
- [ ] Task: Fix the look check. Route: any. The look check must treat a placeholder picture, a missing picture and body text under 14 pt as BLOCKING findings. The rest stays as it was, the blocking set of the archived lesson 1 `test-strategy.md` section 7.8.2. Write the new blocking set into one short file, `look-check-rules.md`, with the measurable form of each new rule (for example: a rendered page that contains the string `Picture pic-` is a blocking finding; a page whose body text is under 14 pt is a blocking finding; a page that references a picture file that does not exist is a blocking finding). Name the script that runs it.
- [ ] Task: Hand the two spreads to the PM. Route: any. Put the two PNG sets and the two PDFs in the internal folder, and write the hand-off note `hand-off-pm-look.md`. The note holds the file paths, the page counts, the sha256 of each PDF, the convention list, the picture inventory with the missing ones named, and one line that states the answer key moves to the teacher book. The PM sends it to Daniel, who picks the look. The card ends with the look pick pending; the lessons 2 to 14 card and the Thai fill card wait for it.
