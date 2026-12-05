# The two mock spreads of lesson 1: file paths, page counts, hashes

Track: `science_p3_look_20261205`. Written 2026-12-05, after the two build tasks.
This file records the output of the two build tasks. It changes no code. It holds no Thai text.

## 1. The output files

| File | What it is | Pages | sha256 |
|---|---|---|---|
| `~/Desktop/handoff/science-p3-b1/look/spread-1-opening.pdf` | The PDF of the opening spread, steps 1 to 4 | 5 | `7c24b657fa63196b641eace15be99e45f7d9ae7c3e392f033a7ea64b57d00b26` |
| `~/Desktop/handoff/science-p3-b1/look/spread-1-opening/page-1.png` to `page-5.png` | The page images of the opening spread, at 110 dpi | 5 | none |
| `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate.pdf` | The PDF of the investigate spread, steps 5 to 7 | 5 | `b5eefe0f81652e14aa8fca57eef9468d6f289d9cda062717db8e1a7271bbb683` |
| `~/Desktop/handoff/science-p3-b1/look/spread-2-investigate/page-1.png` to `page-5.png` | The page images of the investigate spread, at 110 dpi | 5 | none |

Both PDF files use the book page size, 594.96 x 808.08 pt (210 x 285 mm).
No PDF and no PNG went into the repository. The working tree holds no change but `plan.md`.

## 2. How the spreads were built

The render used the real lesson 1 package, `~/Desktop/handoff/science-p3-b1/package/s01.json`,
and the real print path of the repository: Chrome and Paged.js through
`dashboard/lib/print/render.ts`, then `dashboard/scripts/print/science-look-inputs.ts`
for the page images.

The look edits live in the scratch folder `~/.cache/sci-look/`. The folder holds a copy of
the Science partials, a copy of the Science CSS, and the render script. The repository keeps
no half-finished look.

The spread 1 render uses steps 1 to 4 of the lesson. The spread 2 render uses steps 5 to 7.
Each spread renders only its own steps, so each PDF holds only its own pages.

## 3. The body type

The rule `.science-lesson` and the rule `.bl-en` both set `font-size: 14pt`.
Every text in the two spreads is 14 pt or larger, except the page number in the print footer.

## 4. The picture of each slot

| Slot | The picture file in the repository | What it shows |
|---|---|---|
| The opening picture | `content/primary/origins-1/media/l06/inline-para-2.jpg` | A girl eats a banana, a boy drinks milk, a woman drinks juice |
| The guide badge of Pip | `content/primary/origins-1/media/l01/hero.jpg` | A girl waves at a small brown puppy with a red collar. The badge is a cut of the puppy. |
| The picture of step 1 | `content/primary/origins-3.2/media/p05/hero.jpg` | A market with fruit, a boy, an old woman, and a brown puppy |
| The picture of step 3 | `content/primary/adventure-7.2/media/l01/inline-para-2.jpg` | A boy sprays water from a hose and a brown puppy jumps in the water |
| The picture of step 5 | `content/primary/origins-3.2/media/p13/hero.jpg` | A teacher stands with a group of children |
| The vocabulary word `food` | `content/primary/origins-1/media/l13/hero.jpg` | A family at a table with plates of rice, fish, chicken, and bread |
| The vocabulary word `water` | `content/primary/bank-9/media/b102/inline-para-2.jpg` | A boy drinks water from a bottle under a tree |
| The vocabulary word `air` | `content/primary/origins-3.2/media/p13/inline-para-2.jpg` | Two children jump and wave in a classroom |
| The vocabulary word `grow` | `content/primary/origins-2/media/l09/inline-para-2.jpg` | An old farmer shows a girl and a brown puppy the carrots |
| The procedure step 1 | `content/primary/origins-3.2/media/p01/hero.jpg` | A teacher stands in a classroom and a girl stands with a book |
| The procedure step 2 | `content/primary/origins-2/media/l11/hero.jpg` | A boy throws a red ball and a brown puppy runs after it |
| The procedure step 3 | `content/primary/origins-3.2/media/p08/inline-para-2.jpg` | Two girls sit at a table with a bowl, a bottle, and a jar |
| The procedure step 4 | `content/primary/quest-4/media/l06/hero.jpg` | A girl gives a carrot to two white rabbits in a cage |
| The procedure step 5 | `content/primary/bank-9/media/b084/inline-para-3.jpg` | Two girls use a balance scale with an egg and a stone |
| The procedure step 6 | `content/primary/origins-1/media/l05/hero.jpg` | A teacher waves to two boys at their desks |
| The label picture | `content/primary/origins-1/media/l13/inline-para-3.jpg` | A girl and an old woman hold a cake, and a brown puppy waits beside a table |

The picture files are copied into the scratch folder as smaller JPEG files.
The copies carry the same file names as the source plus the slot name.

## 5. The swaps for the missing pictures

The missing table of `look-pictures.md` names ten pictures that no folder holds.
Each spread slot took the nearest real picture:

| The missing picture | The swap |
|---|---|
| One big scene with a child, an animal, food, water, and air | The opening picture shows a family eating and drinking. No picture shows all three needs. |
| A picture that shows air | The vocabulary word `air` takes two children waving. No picture shows air. |
| A cut-out of Pip alone | The guide badge is a cut of the puppy from the scene with the girl and the boy. |
| A picture of an animal that drinks water | The vocabulary word `water` takes a boy who drinks from a bottle. |
| Three small pictures, one for food, one for water, one for air | The vocabulary box takes four scene pictures, one for each word. |
| Three small pictures of the class survey | The procedure steps take six classroom and animal scenes. |
| One small picture of a hand ticking a box | The procedure step 5 takes a balance scale picture. |
| One small picture that tells the learner what to draw | The drawing box holds the prompt in words. No picture names the drawing subject. |
| Three smiley faces | The self check is out of the two spreads. It belongs to step 12. |
| One clear picture with four or five parts to name | The label picture shows a cake, a table, a girl, a woman, and a puppy. |

## 6. The conventions

| Convention | Result |
|---|---|
| 1. A big opening picture with one question | Met. Page 1 holds one picture at the full page width and one question line. |
| 2. A guide character | Met. Every page holds a Pip badge with the hook `data-guide-character`. |
| 3. Few words and a body type of at least 14 pt | Met for the type. Met for the words on 8 of the 10 pages. |
| 4. Real pictures, never a placeholder | Met. No page holds the text `Picture `. Every picture file exists. |
| 5. Colour-coded step bands with icons | Met. The four bands use four different background colours. |
| 6. Big write-in boxes | Met. Every write space is 20 mm or taller. |
| 7. Drawing boxes | Met. The drawing box of spread 2 is 170 mm wide and 75 mm tall. |
| 8. Label-the-picture and tick tables | Met. The label figure holds four label lines and the record table holds three tick columns. |
| 9. Numbered picture steps | Met. The six procedure items carry the numbers 1 to 6 and each number sits next to one picture. |
| 10. A small vocabulary box with pictures | Met. The box holds four pictures and each picture sits above one word. |
| 11. A smiley self-check at the end | Not met. The self check belongs to step 12, which is out of the two spreads. |
| 12. The answer key goes to the teacher book | Met for the student book. The two student PDF files hold no `data-answer-key` element and no `Answer Key` heading. |

The word count of the pages, with the page header and the page number left out:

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

The two article pages of spread 1 hold 87 words and 92 words against the guide of 80 words.
The reading passage of the lesson holds 153 words, so one page can hold at most two of its
four paragraphs at 14 pt. Page 4 holds the step title, two paragraphs, and the picture caption.
Page 5 holds two paragraphs, the step title of step 4, and its prompt.

## 7. Where the answer key would go

The answer key would leave the student book and enter the teacher book.
The key markup lives in `dashboard/templates/partials/science/answer-key.html`.
The rule `section[data-answer-key]` starts the key on its own page today.
The marker `<!--science:key-->` in `dashboard/templates/partials/science/shell.html` is the
place where the key enters the student book. The teacher book render would add the key instead.

## 8. Two findings for the repository

1. Paged.js 0.4.3 ignores a `break-before: page` rule when the CSS sits in a `style` element
   inside the body. The Science CSS enters the body today, at the marker `<!--science:style-->`.
   The `data-break-before="page"` attribute on the element works in both cases.
2. Paged.js 0.4.3 copies a running element into the margin box of the first page only.
   A page header for every page must sit in the flow of the page, not in a running element.
