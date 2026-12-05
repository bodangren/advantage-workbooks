# Plan: Science Advantage P3 Book 1 lesson 1 look v2, the Thai cast and the larger type

## Light gates

This is a PM light card (PM card of 2026-12-05 14:40).

- No spec, no review, no gates.
- One phase holds one task per result. The 5 tasks of Phase 1 are the 5 results.
- The result of the card is a v2 of the two mock spreads of lesson 1: the Thai cast and the larger type.
- The v2 files sit in the internal folder `~/Desktop/handoff/science-p3-b1/look/`, never in the repository.
- The v2 spreads go into the same Drive folder as the v1 spreads, so the two versions sit side by side.
- The look pick of Daniel waits for the v2 spreads. The real Science partials and CSS change in a later card.
- No Thai text. No release. No publish. No lessons.
- No role of this card pushes.

## Boundary

This card changes the mock only. The repository keeps no look change. The real Science partials and the Science CSS are untouched. No Thai text is written into any file. No release is read. Nothing is published. No lesson is built.

## Sources

- The v1 spreads: `~/Desktop/handoff/science-p3-b1/look/spread-1-opening.pdf` and `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate.pdf`, each with 5 page images in a folder of the same name.
- The v1 Drive folder: https://drive.google.com/drive/folders/1MgXvhTAiLx4QuQS2ap-ZG0VJTVRP0ubF, named `2026-12-05 Science P3 Book 1 lesson 1 look mock spreads`. It holds `spread-1-opening.pdf`, `spread-2-investigate.pdf` and the 10 page images `spread-1-opening-page-1.png` to `spread-1-opening-page-5.png` and `spread-2-investigate-page-1.png` to `spread-2-investigate-page-5.png`.
- The look conventions: `measure/archive/science_p3_look_20261205/look-conventions.md`, 12 conventions.
- The picture inventory: `measure/archive/science_p3_look_20261205/look-pictures.md`. It names 10 pictures that no folder holds.
- The look check rules: `measure/archive/science_p3_look_20261205/look-check-rules.md`, 11 blocking rules.
- The Science CSS: `dashboard/lib/science/styles.ts`, the function `getScienceStyles`. The body type of `.science-lesson` and `.bl-en` is `10.5pt` today, the step heading `.science-step h2` is `12pt`, the Thai line `.bl-th` is `10pt`, and the lesson title `.science-lesson-header h1` is `18pt`.
- The upload tool: `~/Desktop/advantage-pr/scripts/jobs/drive-review`. It reuses a sub-folder of the exact name `YYYY-MM-DD <name>` under `--parent`, and it creates that sub-folder when the name is new.

## Phase 1: The v2 mock spreads

- [x] Task: Find the Thai cast art. Route: any. Find the fixed cast art of Tom, Lily, Mia, Ben, Leo, May and Teacher Kim, drawn as Thai children and a Thai teacher. Search read-only in this repository and in the sibling repositories: the Primary Advantage picture packs, the Forge cast art under `~/Desktop/advantage-forge/` if it exists, and the Advantage play kit and the app public folders under `~/Desktop/reading-advantage-monorepo/`. For each of the 7 characters, record its picture path or state that no picture of that character exists. Write the result into `measure/tracks/science_p3_look_v2_20261205/look-cast.md`, with one line per character: the name, the path, and what it shows. Never copy a picture into the repository. Never print Thai. Commit 56bf52ae.
  Evidence: `measure/tracks/science_p3_look_v2_20261205/look-cast.md`. The seven fixed sheets exist. Only May and Teacher Kim read Thai. Tom, Lily, Mia, Ben and Leo read Western. Eight Thai scene pictures are named for the two spreads. Commit `56bf52ae`.
- [x] Task: Record the type sizes for v2. Route: any. Write `measure/tracks/science_p3_look_v2_20261205/look-type.md`. The file holds the current body size in the Science CSS, which is `10.5pt` today, the target body size, which is at least `14pt`, the target size for the step headings and the step titles, and the measurable test for each. The step title is `18pt` and the step subtitle is `15pt`, and the file says that these are the defaults. Every target is larger than the body size. The test of each size reads the `font-size` of the matching CSS rule of the compiled page. Commit 56bf52ae.
  Evidence: `measure/tracks/science_p3_look_v2_20261205/look-type.md`. Current body `10.5pt`, target `14pt`. Current step heading `12pt`, target step title `18pt` and step subtitle `15pt`. The file gives one measurable test per size. Commit `56bf52ae`.
- [x] Task: Build the v2 opening spread (steps 1 to 4). Route: any. Rebuild the opening spread with the Thai cast and the new type sizes. Use the same conventions as the archived look card in `measure/archive/science_p3_look_20261205/look-conventions.md` and the same picture inventory in `look-pictures.md`. Output in the internal folder `~/Desktop/handoff/science-p3-b1/look/`: the file `spread-1-opening-v2.pdf` and the folder `spread-1-opening-v2/` with the page images. Add a note line in the track folder with the paths, the page count and the sha256. A picture that does not exist may not be invented: use the closest Thai cast picture and record the swap. Commit 56bf52ae.
  Evidence: `~/Desktop/handoff/science-p3-b1/look/spread-1-opening-v2.pdf`, 5 pages, sha256 `07afa4750b0187fef4f0448a3640d0b68acf4aba0d6563255830ef249566c8cc`. Page images `~/Desktop/handoff/science-p3-b1/look/spread-1-opening-v2/page-1.png` to `page-5.png`. Body type `14pt`, step title `18pt`, step subtitle `15pt`. No Thai text and no placeholder. Commit `56bf52ae`.
- [x] Task: Build the v2 investigate and record spread (steps 5 to 7). Route: any. Do the same for the second spread, with the Thai cast and the new type sizes. The file is `spread-2-investigate-v2.pdf` and the folder is `spread-2-investigate-v2/`. Give the spread its own note line with the paths, the page count and the sha256. Commit 56bf52ae.
  Evidence: `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate-v2.pdf`, 5 pages, sha256 `18f959c097a4194d5f43ed5f984e60ee4c94bdcbc01682c326fc19f3a5e8f0c6`. Page images `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate-v2/page-1.png` to `page-5.png`. Six numbered picture steps, a tick table with Food, Water and Air, four label lines, and the Pip guide. No Thai text and no placeholder. Commit `56bf52ae`.
- [x] Task: Put the v2 spreads beside the v1 in the same Drive folder. Route: any. Upload the two v2 PDFs and their page images into the same Drive folder as the v1 spreads: https://drive.google.com/drive/folders/1MgXvhTAiLx4QuQS2ap-ZG0VJTVRP0ubF. Read the help of `~/Desktop/advantage-pr/scripts/jobs/drive-review` first. Name the v2 files so that they sit beside the v1 files without a name clash: `spread-1-opening-v2.pdf`, `spread-2-investigate-v2.pdf`, and the page images `spread-1-opening-v2-page-<n>.png` and `spread-2-investigate-v2-page-<n>.png`. The tool reuses a sub-folder of the exact name `YYYY-MM-DD <name>` under `--parent`, so the default run sets `DRIVE_REVIEW_DATE=2026-12-05` and passes `--parent 142waxKvZCy-4yECKjFYaYNi9e0lg88sx`, which is the parent of the v1 folder. Check that the folder link of the run equals `1MgXvhTAiLx4QuQS2ap-ZG0VJTVRP0ubF` before you count the result as done. If the tool cannot write into the existing folder, say so in your reply, leave the v2 files in the internal folder with their hashes, and do not create a second Drive folder without saying so. Record the Drive file list in the track folder. Commit 56bf52ae.
  Evidence: Folder https://drive.google.com/drive/folders/1MgXvhTAiLx4QuQS2ap-ZG0VJTVRP0ubF, which is the v1 folder reused, with 24 files after the upload. List: `measure/tracks/science_p3_look_v2_20261205/drive-files.md`. Uploaded 12 names: `spread-1-opening-v2.pdf`, `spread-1-opening-v2-page-1.png` to `spread-1-opening-v2-page-5.png`, `spread-2-investigate-v2.pdf`, `spread-2-investigate-v2-page-1.png` to `spread-2-investigate-v2-page-5.png`. sha256 `07afa4750b0187fef4f0448a3640d0b68acf4aba0d6563255830ef249566c8cc` for spread 1 and `18f959c097a4194d5f43ed5f984e60ee4c94bdcbc01682c326fc19f3a5e8f0c6` for spread 2, 5 pages each. The tool run used `DRIVE_REVIEW_DATE=2026-12-05` and `--parent 142waxKvZCy-4yECKjFYaYNi9e0lg88sx`, and it created no second folder. Commit `56bf52ae`.
