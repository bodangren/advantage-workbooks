/**
 * The CSS of a Science lesson. It is a complete base for the Science classes and hooks: the
 * print wrapper adds its own page rules, and this block adds no page rule of its own.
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
  font-size: 10.5pt;
  line-height: 1.4;
  color: #1f2937;
}
.science-lesson-header {
  margin: 0 0 4mm;
  padding: 0 0 2mm;
  border-bottom: 2pt solid #5c391a;
}
.science-lesson-header .brand {
  margin: 0;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 11pt;
  color: #5c391a;
}
.science-lesson-header .lesson-number {
  margin: 0.5mm 0;
  font-size: 9.5pt;
  color: #4b5563;
}
.science-lesson-header h1 {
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
  font-size: 10pt;
  color: #1e3a8a;
}
.bl-en {
  display: block;
  font-size: 10.5pt;
}
.science-step {
  margin: 0 0 4mm;
  padding: 2mm 0 0;
  border-top: 0.6pt solid #d1d5db;
}
.science-step h2 {
  break-after: avoid;
  display: flex;
  gap: 2mm;
  align-items: flex-start;
  margin: 0 0 2mm;
  font-family: Merriweather, serif;
  font-size: 12pt;
}
.science-step h2 .bl {
  flex: 1 1 auto;
}
[data-step-badge] {
  flex: none;
  display: inline-block;
  min-width: 7mm;
  height: 7mm;
  line-height: 7mm;
  text-align: center;
  border-radius: 3.5mm;
  background: #5c391a;
  color: #ffffff;
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  font-size: 10pt;
}
.label {
  font-family: Fredoka, sans-serif;
  font-weight: 700;
  color: #5c391a;
}
.prompt,
.frame,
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
  margin: 0 0 0.8mm;
}
[data-option-letter] {
  flex: none;
  min-width: 4mm;
  font-weight: 700;
}
.safety {
  margin: 2mm 0;
  padding: 1.5mm 2mm;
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
  margin: 0 0 1mm;
}
[data-definition-letter] {
  flex: none;
  min-width: 4mm;
  font-weight: 700;
}
.word-bank {
  margin: 2mm 0;
}
.word-bank-word {
  display: inline-block;
  margin-right: 3mm;
  font-weight: 700;
}
[data-write-row] .write-space {
  display: block;
  min-height: 10mm;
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
section[data-step-id="record-data"] {
  break-inside: avoid;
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
  background: #f3f4f6;
  font-family: Fredoka, sans-serif;
}
.drawing-space {
  min-height: 45mm;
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
  height: 40mm;
  border: 0.8pt solid #374151;
  background: #f3f4f6;
  font-family: Fredoka, sans-serif;
  font-weight: 600;
}
.picture-box figcaption {
  margin: 1mm 0 0;
  font-size: 9.5pt;
}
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
