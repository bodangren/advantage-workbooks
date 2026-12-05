# Hand-off: the two mock spreads of Science Advantage P3 Book 1, lesson 1

Track: `science_p3_look_20261205`. Written 2026-12-05, task 7.
To: the PM. The PM sends the two spreads to Daniel. Daniel picks the look.
This file holds paths, counts, hashes and names. It holds no lesson text and no Thai text.

## 1. The two PDFs

| File | What it is | Pages | Page size | sha256 |
|---|---|---|---|---|
| `~/Desktop/handoff/science-p3-b1/look/spread-1-opening.pdf` | The opening spread, steps 1 to 4 | 5 | 594.96 x 808.08 pt (210 x 285 mm) | `7c24b657fa63196b641eace15be99e45f7d9ae7c3e392f033a7ea64b57d00b26` |
| `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate.pdf` | The investigate and record spread, steps 5 to 7 | 5 | 594.96 x 808.08 pt (210 x 285 mm) | `b5eefe0f81652e14aa8fca57eef9468d6f289d9cda062717db8e1a7271bbb683` |

Both files sit outside the repository, in the internal folder. No PDF and no PNG went into this repository.

## 2. The two page-image folders

| Folder | Images |
|---|---|
| `~/Desktop/handoff/science-p3-b1/look/spread-1-opening/` | `page-1.png` to `page-5.png`, at 110 dpi |
| `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate/` | `page-1.png` to `page-5.png`, at 110 dpi |

The script `dashboard/scripts/print/science-look-inputs.ts` wrote the images from the two PDFs.

## 3. The conventions

| # | Convention | Result |
|---|---|---|
| 1 | A big opening picture with one question | Met. Page 1 holds one picture at the full page width and one question line. |
| 2 | A guide character | Met. Every page holds a Pip badge with the hook `data-guide-character`. |
| 3 | Few words and a body type of at least 14 pt | Met for the type. Met for the words on 8 of the 10 pages. |
| 4 | Real pictures, never a placeholder | Met. No page holds the text `Picture `. Every picture file exists. |
| 5 | Colour-coded step bands with icons | Met. The four bands use four different background colours. |
| 6 | Big write-in boxes | Met. Every write space is 20 mm or taller. |
| 7 | Drawing boxes | Met. The drawing box of spread 2 is 170 mm wide and 75 mm tall. |
| 8 | Label-the-picture and tick tables | Met. The label figure holds four label lines and the record table holds three tick columns. |
| 9 | Numbered picture steps | Met. The six procedure items carry the numbers 1 to 6 and each number sits next to one picture. |
| 10 | A small vocabulary box with pictures | Met. The box holds four pictures and each picture sits above one word. |
| 11 | A smiley self-check at the end | Not met. The self check belongs to step 12, which sits outside the two spreads. |
| 12 | The answer key goes to the teacher book | Met for the student book. The two student PDF files hold no `data-answer-key` element and no `Answer Key` heading. |

Eleven conventions are met. Convention 11 is not met, because step 12 lies outside the two spreads.

Two reading pages of spread 1 hold 87 body words and 92 body words against the guide of 80.
The reading passage of the lesson holds 153 words, so one page holds at most two of its four paragraphs at 14 pt.
The word counts of all ten pages, with the page header and the page number left out:

| Page | The words |
|---|---|
| Spread 1, page 1 | 16 |
| Spread 1, page 2 | 25 |
| Spread 1, page 3 | 67 |
| Spread 1, page 4 | 87 |
| Spread 1, page 5 | 92 |
| Spread 2, page 1 | 55 |
| Spread 2, page 2 | 37 |
| Spread 2, page 3 | 7 |
| Spread 2, page 4 | 68 |
| Spread 2, page 5 | 26 |

## 4. The picture inventory

Each slot took a real picture from this repository. The paths are relative to the repository root.

| The slot | The picture file | What it shows |
|---|---|---|
| The opening picture | `content/primary/origins-1/media/l06/inline-para-2.jpg` | A girl eats a banana, a boy drinks milk, a woman drinks juice |
| The guide badge of Pip | `content/primary/origins-1/media/l01/hero.jpg` | A girl waves at a small brown puppy with a red collar. The badge is a cut of the puppy. |
| The picture of step 1 | `content/primary/origins-3.2/media/p05/hero.jpg` | A market with fruit, a boy, an old woman and a brown puppy |
| The picture of step 3 | `content/primary/adventure-7.2/media/l01/inline-para-2.jpg` | A boy sprays water from a hose and a brown puppy jumps in the water |
| The picture of step 5 | `content/primary/origins-3.2/media/p13/hero.jpg` | A teacher stands with a group of children |
| The vocabulary word `food` | `content/primary/origins-1/media/l13/hero.jpg` | A family at a table with plates of rice, fish, chicken and bread |
| The vocabulary word `water` | `content/primary/bank-9/media/b102/inline-para-2.jpg` | A boy drinks water from a bottle under a tree |
| The vocabulary word `air` | `content/primary/origins-3.2/media/p13/inline-para-2.jpg` | Two children jump and wave in a classroom |
| The vocabulary word `grow` | `content/primary/origins-2/media/l09/inline-para-2.jpg` | An old farmer shows a girl and a brown puppy the carrots |
| The procedure step 1 | `content/primary/origins-3.2/media/p01/hero.jpg` | A teacher stands in a classroom and a girl stands with a book |
| The procedure step 2 | `content/primary/origins-2/media/l11/hero.jpg` | A boy throws a red ball and a brown puppy runs after it |
| The procedure step 3 | `content/primary/origins-2/media/p08/inline-para-2.jpg` | Two girls sit at a table with a bowl, a bottle and a jar |
| The procedure step 4 | `content/primary/quest-4/media/l06/hero.jpg` | A girl gives a carrot to two white rabbits in a cage |
| The procedure step 5 | `content/primary/bank-9/media/b084/inline-para-3.jpg` | Two girls use a balance scale with an egg and a stone |
| The procedure step 6 | `content/primary/origins-1/media/l05/hero.jpg` | A teacher waves to two boys at their desks |
| The label picture | `content/primary/origins-1/media/l13/inline-para-3.jpg` | A girl and an old woman hold a cake, and a brown puppy waits beside a table |

## 5. The ten missing pictures

No folder holds these ten pictures. The PM can ask Forge for them.

| # | What the picture must show | Where it goes | Why no picture works now |
|---|---|---|---|
| 1 | One big scene with a child and an animal together, with food, water and air all visible at once | The opening picture of the first spread | Every picture holds one topic. No picture shows a child and an animal with all three needs. |
| 2 | A picture that shows air: a child breathing, or a breath that shows in the air | The opening spread, beside the question | No picture in any folder shows air. The nearest one shows children pointing at their noses. |
| 3 | An animal that drinks water | The opening spread or the vocabulary box | The pictures show a bowl of water put down, a hose and a pond. None shows an animal drinking. |
| 4 | A cut-out picture of Pip alone, with a plain background | The guide badge on every page of both spreads | Pip appears only inside scenes. The repository holds no cut-out of a cast character. |
| 5 | Three small pictures, one for food, one for water and one for air, each on a plain background | The vocabulary box | The food and water pictures hold people and places. They cannot sit in a small box. |
| 6 | Three small pictures of the class survey: a child answering, a teacher writing the answer, a tick table being filled | The numbered steps of the investigation | No picture shows a survey in a classroom. |
| 7 | One small picture of a hand ticking a box on a table | The record data step | No picture shows a tick table. |
| 8 | One small picture that tells the learner what to draw, for example a plant with roots or a pet animal | The drawing box | No picture names the drawing subject. |
| 9 | Three smiley faces: happy, not sure, need help | The self-check at the end | No folder holds a set of smiley faces. |
| 10 | One clear picture with four or five parts to name, for a learner of Primary 3 | The label-the-picture task | The Grade 4 plant picture names roots, stems, leaves and flowers. It is too hard for Primary 3, and no Primary 3 picture exists. |

## 6. Two lines for the PM

The answer key moves to the teacher book. The two student PDF files hold no key.
The Thai text is not in the mock. The Thai fill card comes after the look pick.

## 7. The decisions the build session made, which the PM may reverse

1. A spread is 5 book pages, not 2 facing pages. At 14 pt with few words per page, steps 1 to 4 need 5 pages.
2. The lesson title is the one question on page 1. The title and the question sit on the same line.
3. The page header sits in the flow of every page. A running element reaches the first page only.
4. The guide character is Pip by default. The cast of the series bible names Pip the brown puppy with the red collar.

## 8. The state of the card

The look pick is pending. Daniel picks the look.
The lessons 2 to 14 card and the Thai fill card wait for the pick.
The repository holds no PDF, no PNG and no code from this track. The track folder holds the notes.
No push happened. The push waits for the publication gate of the PM.

## 9. The other files of this track

| File | What it holds |
|---|---|
| `look-conventions.md` | The base state and the 12 conventions |
| `look-pictures.md` | The picture inventory of the repositories and the 10 missing pictures |
| `look-spreads.md` | The two output files, the picture of each slot, the word counts and the two findings |
| `answer-key-placement.md` | Where the answer key lives now and what the teacher book needs |
| `look-check-rules.md` | The blocking set of the look check, the 11 rules and the 5 notes |

## Where Daniel can see the spreads

The Drive folder: https://drive.google.com/drive/folders/1MgXvhTAiLx4QuQS2ap-ZG0VJTVRP0ubF
The folder name: `2026-12-05 Science P3 Book 1 lesson 1 look mock spreads`. It sits under the Drive folder `Asset requests`.
The folder holds 12 files: 2 PDFs and 10 page images.

| File | sha256 |
|---|---|
| `spread-1-opening.pdf` | `7c24b657fa63196b641eace15be99e45f7d9ae7c3e392f033a7ea64b57d00b26` |
| `spread-2-investigate.pdf` | `b5eefe0f81652e14aa8fca57eef9468d6f289d9cda062717db8e1a7271bbb683` |

The two page-image folders on this machine, and the names their images carry in Drive:

| Folder | The images in Drive |
|---|---|
| `~/Desktop/handoff/science-p3-b1/look/spread-1-opening/` | `spread-1-opening-page-1.png` to `spread-1-opening-page-5.png` |
| `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate/` | `spread-2-investigate-page-1.png` to `spread-2-investigate-page-5.png` |

The upload came from the copy in `~/Desktop/handoff/science-p3-b1/look-handoff/`. The originals stayed in place.
