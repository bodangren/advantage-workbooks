# Where the Science answer key lives, and where it goes

Track: `science_p3_look_20261205`. Written 2026-12-05, task 5.
This file records the state of the answer key. It changes no code. It holds no Thai text.

## 1. Where the key lives now

### 1.1 The partial

The file `dashboard/templates/partials/science/answer-key.html` prints the key.
Its first line opens `section.science-key` with the hook `data-answer-key`.
The section carries an inline `style` attribute with `break-before: page; page-break-before: always;`.
The second line prints the heading `Answer Key`.
Each graded step prints one `div.key-entry` with the label `Step {{number}}`.
Each key item prints one `span.key-item` with the hook `data-key-item`.

### 1.2 The builder

The file `dashboard/lib/science/answer-key.ts` holds the function `scienceAnswerKey`.
It reads the `answer-key` partial and compiles it in its own Handlebars environment.
It registers the partial `science/bilingual` for the model answers.
It returns the HTML of the key section.
The function builds one entry per graded step: the graded steps, the comprehension check, the vocabulary practice and the language questions.

### 1.3 The CSS rule that breaks the page

The file `dashboard/lib/science/styles.ts` holds the rule:

```css
section[data-answer-key] {
  page-break-before: always;
  break-before: page;
}
```

The rule starts the key on its own page. The inline style on the section does the same.
The key is the last section of the student book. The lesson 1 PDF starts the key on page 7 of 7.

### 1.4 The type size

The same file holds the rule `.science-key`, which sets `font-size: 8.5pt` and `line-height: 1.25`.
The rule `.science-key .bl-th` sets `8pt` for the Thai line of a key answer.
The rule `.science-key .bl-en` sets `8.5pt` for the English line of a key answer.
The rule `.science-key h2` sets `13pt` for the heading `Answer Key`.
The key holds the smallest type in the book.

### 1.5 The entry point into the student book

The file `dashboard/templates/partials/science/shell.html` holds the marker comment `<!--science:key-->` on line 20.
The marker sits after the last step partial and inside the wrapper `div.science-lesson`.
The file `dashboard/lib/science/render.ts` replaces the marker. It holds the constant `KEY_MARKER` on line 21.
The function `renderScienceLesson` calls `scienceAnswerKey(lesson)` and replaces the marker with the key HTML.
The function `renderScienceDocument` calls `renderScienceLesson`, so the student document holds the key.
The script `dashboard/scripts/print/make-science-lesson-pdf.ts` calls `renderScienceDocument`.
The script `dashboard/scripts/print/make-science-lessons-pdf.ts` calls the same script for every lesson.
The teacher book has no Science path today. The folder `dashboard/lib/teacher-manual/` holds no Science file, and the script `dashboard/scripts/print/make-teacher-manual-pdf.ts` holds no Science reference.

## 2. What the student book must do

The student book drops the marker `<!--science:key-->` from `dashboard/templates/partials/science/shell.html`.
The student book then holds no `data-answer-key` element and no `Answer Key` heading.
The student book holds no page for the key.
The partial, the builder and the CSS rule stay in the repository. The teacher book uses them.

## 3. What the teacher book needs instead

The teacher book renders the same partial through the same builder.
The teacher book keeps the marker, or its render calls `scienceAnswerKey(lesson)` and appends the key after the lesson.
The teacher book needs a Science path. It does not have one today.
The teacher book needs the rules `.science-key` and `section[data-answer-key]` to reach its CSS.
When the teacher book CSS sits in the head, the CSS page rule alone starts the key on its own page.
When the teacher book CSS enters the body, the key needs the attribute `data-break-before="page"` on the section.
That rule comes from finding (i) of `look-spreads.md` in this folder.

## 4. The measurable test for each

### 4.1 The student book holds no key

The check reads the text of every page of the student PDF and the rendered student HTML.
The rendered student HTML holds no `data-answer-key` attribute and no marker `<!--science:key-->`.
The text of every student page holds no string `Answer Key`.
The labels are `student_key_elements: 0` and `student_key_headings: 0`.
The count of the labels is 0 in both cases.

### 4.2 The teacher book holds the key last

The check reads the text of every page of the teacher PDF.
The teacher PDF holds one heading `Answer Key`.
The heading sits after the last step of the lesson.
The key starts on its own page, so `teacher_key_start_page` equals the page count of the teacher PDF.
The labels are `teacher_key_headings: 1`, `teacher_key_last: yes` and `teacher_key_start_page`.

### 4.3 The CSS and the builder stay the same in both books

The check reads the files of the repository.
The file `dashboard/templates/partials/science/answer-key.html` still holds the hook `data-answer-key`.
The rule `section[data-answer-key]` still holds `page-break-before: always` and `break-before: page`.
The rule `.science-key` still holds `font-size: 8.5pt`.
The function `scienceAnswerKey` still returns the key section.

## 5. What this task did not do

- It changed no partial, no builder, no CSS rule and no render code.
- It moved no file.
- It holds no Thai text.
