# Track: Advanced Layout & Component Customization

Author model: unknown (2026-04-08); revision 2026-12-02 by claude-agent/sonnet after spec review 4b40f097.

## Overview

The print templates render 13 numbered lesson sections in a fixed order for every lesson. The templates are `dashboard/templates/primary_template.html` and `dashboard/templates/secondary_template.html`. Each section has a hard-coded number from 1 to 13. A content author cannot reorder or remove a section. A content author cannot add a new activity type without a change to a template.

This track adds a **Section Builder**. The Section Builder is a drag-and-drop panel in the lesson editor. The author uses it to set the section sequence of one lesson. The track also adds three new printable activity types:

- **Crossword Puzzle**: generated from the lesson vocabulary.
- **Word Search Grid**: generated from the lesson vocabulary.
- **Match-the-Image**: the student draws lines between pictures and vocabulary words. The pictures come from `article_images` in the lesson JSON.

The Section Builder edits a new optional `section_order` array in the lesson schema. A lesson without `section_order` renders exactly as it does today.

### The lesson sections today

The 13 numbered sections are listed in today's order. The line numbers are the `<!-- STEP n -->` comment lines in each template (primary / secondary). The section ids are stable kebab-case strings.

| No. | Section id | Title (secondary) | Primary line | Secondary line |
|-----|------------|-------------------|--------------|----------------|
| 1 | `before-you-read` | Before You Read | 1551 | 1189 |
| 2 | `key-vocabulary` | Key Vocabulary | 1585 | 1223 |
| 3 | `read-the-article` | Read the Article | 1650 | 1278 |
| 4 | `collect-vocabulary` | Collect Vocabulary | 1822 | 1363 |
| 5 | `deep-reading-notes` | Deep Reading Notes | 1864 | 1405 |
| 6 | `collect-sentences` | Collect Sentences | 1889 | 1430 |
| 7 | `comprehension-check` | Comprehension Check | 1933 | 1474 |
| 8 | `short-answer` | Short Answer Question | 1999 | 1538 |
| 9 | `vocabulary-practice` | Vocabulary Practice | 2050 | 1586 |
| 10 | `sentence-practice` | Sentence Practice | 2095 | 1631 |
| 11 | `writing-practice` | Writing Practice | 2133 | 1669 |
| 12 | `language-questions` | Language Questions | 2262 | 1798 |
| 13 | `lesson-reflection` | Lesson Reflection | 2291 | 1827 |

Rules for these sections:

- `vocab_match` and `vocab_fill` are subsections inside `vocabulary-practice`. They are not section ids.
- `sentence_order_questions` is a subsection inside `sentence-practice`. It is not a section id.
- The primary template shows different titles for some sections in the `chibi-quest` look (for example "Introduction" for `before-you-read`). The id is the same in every look.
- The lesson header (the `lesson-header` element and the optional `header_strip`) is not a section. It always renders first.
- The end pages are not numbered sections and are not section ids. They always render last, after the listed sections. The primary template has the translation page (line 2381). The secondary template has the answer key page (line 1917) and then the translation page (line 1951).

The per-book wrapper sections are outside this track. They are the cover, title page, table of contents, flashcards, spelling practice, self-assessment, teacher guide, glossary, progress tracker, and certificate. They live in `dashboard/lib/document-wrapper/sections/` and keep their place in the book. `section_order` does not touch them.

## Functional Requirements

### 1. Schema Extension

- Add an optional `section_order` field to `WorkbookLessonSchema` in `dashboard/lib/workbook-schema.ts`:
  ```typescript
  export const LESSON_SECTION_IDS = [
    "before-you-read", "key-vocabulary", "read-the-article", "collect-vocabulary",
    "deep-reading-notes", "collect-sentences", "comprehension-check", "short-answer",
    "vocabulary-practice", "sentence-practice", "writing-practice",
    "language-questions", "lesson-reflection",
    "crossword", "word-search", "match-image",
  ] as const;

  section_order: z.array(z.enum(LESSON_SECTION_IDS)).min(1)
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate section id").optional()
  ```
- A lesson JSON file without the field stays valid.
- An unknown id fails schema validation. A duplicate id fails schema validation. An empty array fails schema validation.
- Export `export type VocabularyItem = z.infer<typeof VocabularyItemSchema>` from the same file. The generators use this type.
- `dashboard/lib/lesson-generator.ts` embeds `WorkbookLessonSchema` through `zodToJsonSchema`. The embedded schema updates by itself. `dashboard/lib/ai-augmentor.ts` embeds `PedagogicalContentSchema` and does not change.

### 2. Rendering rules

- A lesson without `section_order` renders byte-equal to the output of the current templates. A regression test on the existing fixtures proves this.
- A lesson with `section_order` renders the listed sections in the listed order.
- Lesson sections that are not listed are omitted.
- The three new types (`crossword`, `word-search`, `match-image`) render only when they are listed.
- The section numbers renumber sequentially from 1 in the rendered order. A listed section keeps its number slot even when its content is empty (for example a lesson with no comprehension questions).
- The lesson header always renders first. The end pages always render last.
- The `match-image` section renders nothing when the lesson has too few images or vocabulary items (see requirement 6). The next section takes its number.

### 3. Compiler Integration (mechanism)

Each print template splits its lesson block into one Handlebars partial per section id. The partials are `.html` files. The loader of `dashboard/lib/template-renderer.ts` registers them.

Files that change:

- `dashboard/templates/primary_template.html`: the 13 `<section>` blocks (lines 1551 to 2379) move into partials. The template keeps the `<head>`, the CSS, the lesson header, the end pages, and a loop over the section list.
- `dashboard/templates/secondary_template.html`: the 13 `<section>` blocks (lines 1189 to 1915) move into partials. The template keeps the same parts as the primary template.
- `dashboard/lib/template-renderer.ts`: registers the partials. Builds the ordered section list. Calls the generators for the three new types.

New files:

- `dashboard/templates/partials/primary/<section-id>.html`, 13 files.
- `dashboard/templates/partials/secondary/<section-id>.html`, 13 files.
- `dashboard/templates/partials/shared/crossword.html`, `word-search.html`, and `match-image.html`. Both print variants use these three files.

Rules for the mechanism:

- The partial names are `primary/<id>`, `secondary/<id>`, and `shared/<id>`. The prefix stops a name clash in the global Handlebars registry.
- `prepareLessonData` adds a `lesson_sections` array. Each entry is `{ id, number, partial }`. The default value is the 13 ids in today's order. A lesson with `section_order` gets that order.
- The template loops over `lesson_sections` and renders each partial with the lesson data and the `number` of the entry. The `<div class="section-icon">` content uses `number` instead of a literal digit.
- The partial text is a verbatim move of the current block. Only the literal number changes.
- The cache and the development reload behavior of `getTemplate` stay. The partials follow the same cache rule.
- The templates keep the `.html` extension. No `.hbs` file is added.

### 4. Crossword Generator (`dashboard/lib/activities/crossword-generator.ts`)

- Export `generateCrossword(vocabulary: VocabularyItem[], seed: string): CrosswordGrid`.
- The algorithm places the longest word horizontally first. It then tries to interlock each next word at a shared letter. It makes up to 50 placement attempts per word. It skips a word that it cannot place.
- Output type `CrosswordGrid`: `{ grid: string[][], clues_across: { number, word, clue }[], clues_down: { number, word, clue }[], width: number, height: number }`.
- `clue` comes from `vocabulary.definition`. A clue longer than 60 characters is cut to 60 characters.
- Empty vocabulary returns an empty grid (`width` 0, `height` 0, empty clue lists). The function does not throw.
- The partial `shared/crossword.html` renders the grid as an HTML table with fixed-width cells and numbered entry cells. An empty cell renders as `<td class="black">`.

### 5. Word Search Generator (`dashboard/lib/activities/word-search-generator.ts`)

- Export `generateWordSearch(vocabulary: VocabularyItem[], seed: string, gridSize?: number): WordSearchGrid`.
- The default `gridSize` is 15.
- The generator places words horizontally and vertically. It does not place words on a diagonal. It tries up to 20 positions per word and skips a word that does not fit.
- The generator fills the remaining cells with uppercase letters from the seeded random source.
- Output type `WordSearchGrid`: `{ grid: string[][], words: string[] }`. `words` lists only the words that the generator placed.
- The partial `shared/word-search.html` renders a monospace table. The word list prints below the grid.

### 6. Match-the-Image Generator (`dashboard/lib/activities/match-image-generator.ts`)

- Export `generateMatchImageActivity(lesson: WorkbookLesson, seed: string): MatchImageActivity | null`.
- The function returns `null` when the lesson has fewer than 3 `article_images` or fewer than 3 vocabulary items.
- It selects up to 6 pairs. Each pair is `{ image_url: string, word: string }`. The pairs follow list order (index i of the images with index i of the vocabulary).
- The word column order comes from a seeded shuffle.
- The partial `shared/match-image.html` has two columns. The left column shows numbered images about 60 px tall. The right column shows lettered words in the shuffled order. The instruction line reads "Draw a line to match each image with the correct word."

### 7. Seeded random source

- Add `dashboard/lib/activities/seeded-random.ts`. It exports a small seeded PRNG factory (for example mulberry32) and a string hash that turns a seed string into a number.
- No generator calls `Math.random`.
- The renderer passes the seed. The lesson JSON has no id field. The seed is therefore the `lesson_title` of the lesson.
- The same input gives the same grid. A reprint of the same lesson gives the same page.

### 8. Section Builder UI (`SectionBuilder` component)

- Create `dashboard/components/lesson-editor/SectionBuilder.tsx`. It is a Client Component. Lesson-editor subcomponents live in that folder in PascalCase.
- Render it in the lesson editor page `dashboard/app/projects/[projectId]/lessons/[lessonId]/page.tsx`.
- The builder has two columns:
  - **Active Sections (left):** the ordered list. The value is `section_order`, or the 13 default ids when the field is absent. Each section is a draggable card with an icon and a label.
  - **Available Sections (right):** the section ids that are not in the active list.
- Drag-and-drop uses the HTML5 `draggable` attribute and the `dragstart`, `dragover`, and `drop` events. No external library.
- A drop from the palette inserts the section at the drop position. A drop inside the active list reorders it.
- A trash icon on each active card removes the card from the active list. The list keeps at least 1 entry.
- A change updates the in-memory lesson state. The existing "Save" button writes the lesson JSON to disk through `writeLesson` in `dashboard/lib/filesystem.ts`.
- A "Reset to default" action removes `section_order` from the lesson. The next compile uses the default order.

### 9. Section Builder Preview

- A `section_order` change re-triggers the existing compile-and-render flow after a 500 ms debounce. The hook `dashboard/components/lesson-editor/useLessonEditor.ts` already debounces the preview with an `AbortController`. The change reuses that flow.

## Non-Goals

- **Digital export parity.** The interactive digital export (`dashboard/lib/exporters/`, including `html-exporter.ts`, `scorm-exporter.ts`, and `dashboard/templates/digital/lesson-interactive.html`) ignores `section_order`. It keeps its fixed activity sequence. It does not render `crossword`, `word-search`, or `match-image`. A test pins this behavior.
- Answer key or teacher guide pages for the three new activities. The teacher guide (`dashboard/lib/document-wrapper/sections/teacher-guide.ts`) does not change.
- Diagonal word placement in the word search.
- Duplicate section ids in one lesson.
- A drag between different lesson editors.
- Custom activity templates that a user uploads.
- A change to the per-book wrapper sections.
- A change to the Thai text of any template.

## Non-Functional Requirements

- **Backward compatibility:** a lesson without `section_order` renders byte-equal to the output before this track. The byte-equality guard runs before and after the partial split.
- **Determinism:** all generators give the same output for the same input.
- **No external DnD library.**
- **No new CSS framework.** Use the existing Tailwind classes in the dashboard. The new partials use plain CSS in the style of the existing templates.
- **Coverage:** `npm run test:coverage` shows more than 80% line coverage on `crossword-generator.ts`, `word-search-generator.ts`, `match-image-generator.ts`, `seeded-random.ts`, and `SectionBuilder.tsx`.
- **TypeScript strict:** `npx tsc --noEmit` shows no error.

## Acceptance Criteria

- [ ] `WorkbookLessonSchema` has the optional `section_order` field. A valid array keeps its value after `safeParse`. An unknown id fails.
- [ ] A lesson without `section_order` renders byte-equal to the pre-track output for the existing fixtures, in the primary, secondary, and `chibi-quest` renders.
- [ ] A lesson with `section_order` renders only the listed sections, in the listed order, with numbers from 1.
- [ ] The lesson editor shows the Section Builder with the 13 default sections in the active column.
- [ ] A drag inside the active column reorders it. After "Save", the lesson JSON holds the new order.
- [ ] A drag of "Crossword" from the palette, then a compile, gives a page with a crossword grid and across and down clues.
- [ ] A drag of "Word Search" from the palette, then a compile, gives a 15 by 15 grid with the vocabulary words inside.
- [ ] A drag of "Match-the-Image" from the palette, then a compile, gives a two-column matching activity when the lesson has enough images.
- [ ] A removal of a section from the active list, then a compile, omits the section.
- [ ] The same lesson compiled twice gives the same crossword grid, word search grid, and match order.
- [ ] The digital export of a lesson with `section_order` equals the digital export of the same lesson without it.
- [ ] A scripted Paged.js print preview of one fixture lesson with `section_order` and the three new pages shows no clipped grid and no broken page break (record in the phase verification).
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm run test:run`, and `npm run build` pass.
