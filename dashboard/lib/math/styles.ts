/**
 * The CSS of a Math lesson. It is a complete base for the Math classes and hooks: the print
 * wrapper adds its own page rules, and this block adds no page rule of its own.
 * The body type is 14 pt or more, the step title is 18 pt and the step subtitle is 15 pt, as the
 * look check of the archived look card requires. The block is safe for PDF/X-1a: it holds no
 * transparency, no shadow, no colour wash, no image filter and no remote file.
 * @returns The CSS text, with no style element around it.
 */
export function getMathStyles(): string {
    return `
/* Paged.js keeps 20px of padding on its pages container. In print that padding pushed an empty
   page after page 1 (print check, 2026-12-04). The Math print removes it. */
.pagedjs_pages {
  padding: 0 !important;
}
.math-lesson {
  font-family: "Open Sans", Sarabun, sans-serif;
  font-variant-ligatures: none;
  font-size: 14pt;
  line-height: 1.45;
  color: #1f2937;
}
.math-lesson-header {
  margin: 0 0 4mm;
  padding: 0 0 2mm;
  border-bottom: 2pt solid #1e3a8a;
}
.math-lesson-header .brand {
  margin: 0;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 14pt;
  color: #1e3a8a;
}
.math-lesson-header .lesson-number {
  margin: 0.5mm 0;
  font-size: 14pt;
  color: #4b5563;
}
.math-lesson-header h1 {
  margin: 1mm 0 0;
  font-family: Merriweather, serif;
  font-size: 18pt;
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
.math-step {
  margin: 0 0 4mm;
  padding: 2mm 0 0;
  border-top: 1.2pt solid #1e3a8a;
}
.math-step h2 {
  break-after: avoid;
  display: flex;
  gap: 2mm;
  align-items: flex-start;
  margin: 0 0 1mm;
  font-family: Merriweather, serif;
  font-size: 18pt;
}
.math-step h2 .bl {
  flex: 1 1 auto;
}
/* The visible title text sits in two spans, and the rules .bl-th and .bl-en set 14 pt on both of
   them. The step title needs 18 pt, so these two rules win over the general bilingual rules.
   The body text outside a heading keeps its 14 pt. */
.math-step h2 .bl-th,
.math-step h2 .bl-en {
  font-size: 18pt;
}
.step-subtitle {
  margin: 0 0 2mm;
  font-size: 15pt;
  font-weight: 600;
  color: #4b5563;
}
[data-step-badge] {
  flex: none;
  display: inline-block;
  min-width: 8mm;
  height: 8mm;
  line-height: 8mm;
  text-align: center;
  border-radius: 4mm;
  background: #1e3a8a;
  color: #ffffff;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 14pt;
}
.math-step[data-step-kind="opening"] {
  border-top-color: #b45309;
}
.math-step[data-step-kind="vocabulary"] {
  border-top-color: #1e3a8a;
}
.math-step[data-step-kind="teaching"] {
  border-top-color: #15803d;
}
.math-step[data-step-kind="guided"] {
  border-top-color: #0f766e;
}
.math-step[data-step-kind="practice"] {
  border-top-color: #b45309;
}
.math-step[data-step-kind="problem"] {
  border-top-color: #7c3aed;
}
.math-step[data-step-kind="explain"] {
  border-top-color: #0f766e;
}
.math-step[data-step-kind="check"] {
  border-top-color: #15803d;
}
.math-step[data-step-kind="game"] {
  border-top-color: #b45309;
}
.math-step[data-step-kind="challenge"] {
  border-top-color: #7c3aed;
}
.math-step[data-step-kind="language"] {
  border-top-color: #1e3a8a;
}
.math-step[data-step-kind="reflection"] {
  border-top-color: #15803d;
}
.prompt,
.story,
.question,
.reflect-line {
  margin: 0 0 2mm;
}
.plain-list {
  margin: 0 0 2mm 4mm;
  padding: 0;
  list-style: none;
}
.plain-list li {
  margin: 0 0 1.5mm;
}
.word {
  margin-right: 2mm;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
}
.item {
  display: flex;
  gap: 2mm;
  margin: 0 0 1.5mm;
}
.item .bl {
  flex: 1 1 auto;
}
.question-item {
  margin: 0 0 2mm;
}
[data-item-number] {
  display: inline-block;
  flex: none;
  min-width: 6mm;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
}
.options {
  margin: 1mm 0 0 8mm;
  padding: 0;
  list-style: none;
}
[data-option] {
  display: flex;
  gap: 2mm;
  margin: 0 0 0.8mm;
}
[data-option-letter] {
  flex: none;
  min-width: 5mm;
  font-weight: 700;
}
.example-box {
  margin: 0 0 2mm;
  padding: 1.5mm 2mm;
  background: #eef2ff;
  border-left: 1.5pt solid #1e3a8a;
}
.frame {
  margin: 0 0 1.5mm;
  padding: 1mm 2mm;
  background: #f3f4f6;
  border-left: 1.5pt solid #4b5563;
}
[data-write-row] {
  break-inside: avoid;
  margin: 0 0 2mm;
}
[data-write-row] .write-space {
  display: block;
  min-height: 12mm;
  border-bottom: 0.6pt solid #6b7280;
}
.math-picture {
  margin: 2mm 0;
  break-inside: avoid;
}
.math-picture-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 45mm;
  border: 0.8pt solid #374151;
  background: #f3f4f6;
  font-family: Fredoka, sans-serif;
  font-weight: 600;
  font-size: 14pt;
}
.math-picture figcaption {
  margin: 1mm 0 0;
  font-size: 14pt;
}
[data-break-before="page"] {
  break-before: page;
  page-break-before: always;
}
/* The fraction print of the grade 4 renderer. The numerator stands above the denominator, and a
   rule between them draws the fraction bar. The mixed number keeps its whole number on one line. */
[data-frac] {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: middle;
  line-height: 1.1;
}
[data-frac-num],
[data-frac-den] {
  font-size: 14pt;
  align-self: stretch;
  text-align: center;
}
[data-frac-num] {
  border-bottom: 0.8pt solid #1f2937;
}
[data-mixed] {
  white-space: nowrap;
  vertical-align: middle;
}
`;
}
