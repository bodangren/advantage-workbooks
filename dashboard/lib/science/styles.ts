/**
 * The CSS of a Science lesson. It is a complete base for the Science classes and hooks: the
 * print wrapper adds its own page rules, and this block adds no page rule of its own.
 * The v2 look of the Science book: the body type is 14 pt or more, the step title is 18 pt, the
 * step subtitle is 15 pt, and every step prints its own colour band.
 * Print-safe for PDF/X-1a: no transparency, no shadow, no gradient, no filter, no remote file.
 * @returns The CSS text, with no style element around it.
 */
export function getScienceStyles(): string {
    return `
/* Paged.js keeps 20px of padding on its pages container. In print that padding pushed an empty
   page after page 1 (print check, 2026-12-04). The science print removes it. */
.pagedjs_pages {
  padding: 0 !important;
}
.science-lesson {
  font-family: "Open Sans", Sarabun, sans-serif;
  font-variant-ligatures: none;
  font-size: 14pt;
  line-height: 1.5;
  color: #1f2937;
}
.science-lesson-header {
  margin: 0 0 5mm;
  padding: 0 0 3mm;
  border-bottom: 2.5pt solid #5c391a;
}
.science-lesson-header .brand {
  margin: 0;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 14pt;
  color: #5c391a;
}
.science-lesson-header .lesson-number {
  margin: 0.5mm 0;
  font-size: 14pt;
  color: #4b5563;
}
.science-lesson-header h1 {
  margin: 1mm 0 0;
  font-family: Merriweather, serif;
  font-size: 22pt;
  line-height: 1.2;
}
.bl {
  display: block;
}
.bl-th {
  display: block;
  font-family: Sarabun, "Open Sans", sans-serif;
  font-size: 14pt;
  color: #1e3a8a;
}
.bl-en {
  display: block;
  font-size: 14pt;
}
.science-step {
  margin: 0 0 5mm;
  padding: 2mm 0 0 3mm;
  border-top: 0.6pt solid #d1d5db;
}
.science-step h2 {
  break-after: avoid;
  display: flex;
  gap: 2mm;
  align-items: flex-start;
  margin: 0 0 2mm;
  font-family: Merriweather, serif;
  font-size: 18pt;
  line-height: 1.25;
}
.science-step h2 .bl {
  flex: 1 1 auto;
}
/* The visible title text sits in two spans, and the rules .bl-th and .bl-en set 14 pt on both of
   them. The step title needs 18 pt, so these two rules win over the general bilingual rules.
   The body text outside a heading keeps its 14 pt. */
.science-step h2 .bl-th,
.science-step h2 .bl-en {
  font-size: 18pt;
}
.step-subtitle {
  margin: 0 0 3mm;
  font-family: "Open Sans", Sarabun, sans-serif;
  font-size: 15pt;
  line-height: 1.4;
}
.prompt {
  margin: 0 0 3mm;
  font-size: 15pt;
  line-height: 1.4;
}
.reflect-line {
  break-after: avoid;
}
.frame,
.reflect-line {
  margin: 0 0 3mm;
}
[data-step-badge] {
  flex: none;
  display: inline-block;
  min-width: 8mm;
  height: 8mm;
  line-height: 8mm;
  text-align: center;
  border-radius: 4mm;
  background: #5c391a;
  color: #ffffff;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 14pt;
}
.label {
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  color: #5c391a;
}
.plain-list {
  margin: 0 0 3mm 4mm;
  padding: 0;
  list-style: none;
}
.plain-list li {
  margin: 0 0 2mm;
}
.word {
  margin-right: 2mm;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
}
.item {
  display: flex;
  gap: 2mm;
  margin: 0 0 2mm;
}
.item .bl {
  flex: 1 1 auto;
}
.question-item {
  display: block;
}
[data-item-number] {
  display: inline-block;
  flex: none;
  min-width: 5mm;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
}
.options {
  margin: 1mm 0 0 7mm;
  padding: 0;
  list-style: none;
}
[data-option] {
  display: flex;
  gap: 2mm;
  margin: 0 0 1.5mm;
}
[data-option-letter] {
  flex: none;
  min-width: 4mm;
  font-weight: 700;
}
.safety {
  margin: 2mm 0;
  padding: 2mm 3mm;
  background: #fef3c7;
  border-left: 1.5pt solid #b45309;
}
.match-item {
  align-items: baseline;
}
.match-word {
  min-width: 30mm;
  font-weight: 700;
}
.match-blank {
  flex: none;
  display: inline-block;
  width: 12mm;
  border-bottom: 0.6pt solid #374151;
}
.definitions {
  margin: 2mm 0;
  padding: 0;
  list-style: none;
}
[data-definition] {
  display: flex;
  gap: 2mm;
  margin: 0 0 1.5mm;
}
[data-definition-letter] {
  flex: none;
  min-width: 4mm;
  font-weight: 700;
}
.word-bank {
  margin: 0 0 3mm;
}
.word-bank-word {
  display: inline-block;
  margin-right: 3mm;
  font-weight: 700;
}
[data-write-row] .write-space {
  display: block;
  min-height: 18mm;
  border-bottom: 0.6pt solid #6b7280;
}
.item[data-item-type="language"] {
  break-after: avoid;
}
[data-write-row] {
  break-inside: avoid;
}
.write-row {
  margin: 0 0 1mm;
}
table[data-record-table] {
  width: 100%;
  margin: 1mm 0 2mm;
  border-collapse: collapse;
}
table[data-record-table] th,
table[data-record-table] td {
  padding: 1.5mm;
  border: 0.6pt solid #374151;
  text-align: left;
  vertical-align: top;
}
table[data-record-table] th {
  background: #eff6ff;
  font-family: Fredoka, sans-serif;
}
.drawing-space {
  min-height: 70mm;
  margin: 1mm 0 2mm;
  border: 0.6pt solid #374151;
}
.picture-box {
  margin: 2mm 0;
  break-inside: avoid;
}
.picture-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60mm;
  padding: 4mm;
  border: 1pt solid #6b7280;
  background: #fffdf7;
}
.picture-label {
  margin: 0;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 14pt;
  color: #5c391a;
}
.picture-box figcaption {
  margin: 1mm 0 0;
  font-size: 14pt;
}
/* The colour band of every step. The band colour comes from the step id, and the 12 steps hold
   12 different colours. No band colour is a grey. */
section[data-step-id="before-you-explore"] {
  border-left: 2.5pt solid #c2410c;
  background: #fff7ed;
}
section[data-step-id="key-vocabulary"] {
  border-left: 2.5pt solid #b45309;
  background: #fffbeb;
}
section[data-step-id="read-the-article"] {
  border-left: 2.5pt solid #0f766e;
  background: #f0fdfa;
}
section[data-step-id="collect-vocabulary"] {
  border-left: 2.5pt solid #15803d;
  background: #f0fdf4;
}
section[data-step-id="investigate"] {
  border-left: 2.5pt solid #6d28d9;
  background: #f5f3ff;
}
section[data-step-id="record-data"] {
  border-left: 2.5pt solid #1d4ed8;
  background: #eff6ff;
  break-inside: avoid;
}
section[data-step-id="comprehension-check"] {
  border-left: 2.5pt solid #be123c;
  background: #fff1f2;
}
section[data-step-id="explain"] {
  border-left: 2.5pt solid #a16207;
  background: #fefce8;
}
section[data-step-id="vocabulary-practice"] {
  border-left: 2.5pt solid #047857;
  background: #ecfdf5;
}
section[data-step-id="apply"] {
  border-left: 2.5pt solid #7c3aed;
  background: #faf5ff;
}
section[data-step-id="language-questions"] {
  border-left: 2.5pt solid #0369a1;
  background: #f0f9ff;
}
section[data-step-id="lesson-reflection"] {
  border-left: 2.5pt solid #4d7c0f;
  background: #f7fee7;
}
/* The answer key moves to the teacher book. The student render prints no key, so these rules
   serve the teacher book only. The key type stays under 14 pt. */
section[data-answer-key] {
  page-break-before: always;
  break-before: page;
}
.science-key {
  font-size: 8.5pt;
  line-height: 1.25;
}
.science-key .bl-th {
  font-size: 8pt;
}
.science-key .bl-en {
  font-size: 8.5pt;
}
.science-key h2 {
  margin: 0 0 2mm;
  font-family: Merriweather, serif;
  font-size: 13pt;
}
.key-entry {
  margin: 0 0 1.5mm;
  break-inside: avoid;
}
.key-step-label {
  margin: 0 0 0.5mm;
  font-family: Fredoka, sans-serif;
  font-size: 9pt;
  color: #5c391a;
}
[data-key-item] {
  display: inline-block;
  margin: 0 3mm 1mm 0;
  font-weight: 700;
}
.key-model {
  display: block;
  margin: 0 0 1mm;
  font-weight: 400;
}
.key-open {
  font-style: italic;
}
`;
}
