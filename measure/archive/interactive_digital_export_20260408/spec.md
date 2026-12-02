Author model: unknown (2026-04-08); revision 2026-11-29 by claude-agent/sonnet after spec review ca953624.

# Track: Interactive Digital Export (Blended Learning Expansion)

## Overview

The workbook pipeline currently produces print-ready PDF workbooks via Paged.js. Students use physical workbooks in class and a companion learning app outside of class. However, the workbook content itself (article text, comprehension questions, vocabulary activities, writing prompts) is not accessible in a digital interactive format that students can self-pace through on a device.

This track adds a digital export capability to the dashboard. From any compiled project, a content team member can click "Export Digital" to generate either:

1. **SCORM 1.2 Package** — a `.zip` file containing an `imsmanifest.xml`, lesson HTML pages, and SCORM API JavaScript for tracking completion and score. Compatible with any standard LMS (Moodle, Canvas, Blackboard).
2. **Standalone Interactive HTML** — a single self-contained `.html` file (all CSS and JS inlined) that students can open in any browser without a server. Renders the article, vocabulary activities (multiple choice, vocab match, fill-in-blank), and writing prompt as interactive forms with client-side answer checking and a final score summary.

The export does not replace the print PDF; it is an additional output from the same JSON content source. No new content-authoring steps are required.

The PM ordered this track on 2026-11-29. The export is built in this dashboard. The monorepo's workbook publishing platform (`workbook_content_versioning_20260711`) does not provide SCORM or standalone HTML export (spec review check 3), so this track does not duplicate it.

**Target devices:** desktop browsers and tablets.

**Answer visibility tradeoff:** client-side checking embeds the answers in the exported file, and a student can read them through view-source. The lessons are practice content that is already public in this repository. Secure test items (level tests) are never exported (AGENTS.md Test Items rule).

## Functional Requirements

### 1. Export UI — Dashboard Compile Page
- Add an "Export Digital" button to the compile page `dashboard/app/projects/[projectId]/compile/page.tsx`, rendered alongside the existing "Print" button.
- Clicking opens a dropdown built with the Radix Select (`@radix-ui/react-select`, as `components/project-settings-dialog.tsx` uses it) with two options: "SCORM 1.2 Package" and "Standalone HTML."
- Selecting either option fires a request to the export API route and triggers a browser file download via a Blob URL (`URL.createObjectURL`).

### 2. Export API Route
- Create `dashboard/app/api/projects/[projectId]/export/route.ts` (POST). Follow the pattern of `app/api/projects/[projectId]/compile/route.ts` (Next.js 16 async params).
- Request body: `{ format: "scorm" | "html", lesson_ids?: string[] }`. If `lesson_ids` is omitted, all lessons in the project are exported.
- Loads lesson JSON for each requested lesson through `lib/filesystem.ts` only (`readLesson`, `listLessons`, `readProjectMetadata`).
- Calls `lib/exporters/scorm-exporter.ts` or `lib/exporters/html-exporter.ts` depending on `format`.
- Returns the resulting zip (for SCORM) or HTML string (for standalone) to the client with appropriate `Content-Type` and `Content-Disposition` headers.

### 3. SCORM Exporter (`lib/exporters/scorm-exporter.ts`)
- Export `generateScormPackage(lessons: WorkbookLesson[], projectMeta: ProjectMetadata): Promise<Buffer>`.
- Uses the `archiver` npm package (add as a dependency) to build a `.zip` in memory.
- Package structure:
  ```
  imsmanifest.xml
  shared/
    scorm-api.js       (SCORM 1.2 API wrapper)
    styles.css         (print-stripped subset of the workbook CSS)
  lessons/
    {lesson_id}/
      index.html       (interactive lesson page for this lesson)
  ```
- `imsmanifest.xml` conforms to the SCORM 1.2 content packaging structure: one `<item>` per lesson, each pointing to `lessons/{lesson_id}/index.html`. The manifest `identifier` is derived from the project `seriesName` + `levelNumber`.
- Each lesson `index.html` renders: article text (paragraphs), vocabulary list, multiple-choice questions (radio buttons), vocab-match activity, fill-in-blank sentences (text inputs), and a "Submit and Check" button that reveals per-question feedback and a total score. On completion, calls `SCORM.setvalue('cmi.core.lesson_status', 'completed')` and `SCORM.setvalue('cmi.core.score.raw', score)`.
- The vanilla JS interaction layer is generated from a Handlebars template (already a dependency: `handlebars`) so that logic is consistent and testable.

### 4. Standalone HTML Exporter (`lib/exporters/html-exporter.ts`)
- Export `generateStandaloneHtml(lessons: WorkbookLesson[], projectMeta: ProjectMetadata): string`.
- Produces a single HTML file with all CSS and JS inlined (no external dependencies, works offline).
- Renders all lessons in sequence with a sidebar navigation list.
- Same interactive activity rendering as the SCORM lesson pages, minus the SCORM API calls.
- Uses the same Handlebars template as the SCORM exporter's lesson page, with a `scorm: boolean` flag controlling whether SCORM API calls are emitted.

### 5. Handlebars Template for Interactive Lesson Page
- Create `dashboard/templates/digital/lesson-interactive.html` (the `.html` extension follows the loader pattern of `lib/template-renderer.ts`).
- Template receives: `{ lesson: WorkbookLesson, scorm: boolean, lessonIndex: number, totalLessons: number }`.
- Renders all activity sections using `{{#each}}` blocks over the schema field names exactly as `dashboard/lib/workbook-schema.ts` defines them (for example `comprehension_questions`, `vocab_match`, `vocab_fill`), consistent with the existing workbook Handlebars templates in `dashboard/` (examine current template patterns before writing).
- The client-side answer-checking JavaScript is embedded in a `<script>` block within the template.
- **Absent answer key:** when the answer key of an activity is absent (`mc_answers`, `vocab_match_answer_string`, `vocab_fill_answer_string` are optional in the schema), the exporter renders that activity without answer checking and shows no score for it.

### 6. Vocab Match
- Target devices are desktop browsers and tablets. The match works by Pointer Events or by a tap-to-select fallback (tap a word, then tap its definition), in addition to HTML5 drag-and-drop (`dragstart`/`dragover`/`drop`). No external DnD library is used.
- A student pairs a definition card with the matching word card, by drag or by tap/click. Matched pairs are highlighted green; wrong pairs are highlighted red for 1.5 seconds then reset.
- On "Submit and Check," un-matched pairs are highlighted red.

## Non-Functional Requirements

- **No Binary Dependencies Beyond `archiver`:** Only `archiver` is added as a new npm dependency. All other logic uses existing packages. `archiver` and its purpose are recorded in `measure/tech-stack.md` before the dependency is installed.
- **Offline Capable:** The standalone HTML export must function with no internet connection (no CDN links).
- **SCORM Compliance:** A unit test validates the `imsmanifest.xml` structure against the required elements and attributes of the SCORM 1.2 content package: manifest `identifier`; metadata `schema` and `schemaversion` "1.2"; `organizations`/`organization`/`item` with `identifierref`; `resources`/`resource` with `adlcp:scormtype="sco"` and `href`. The test also runs `xmllint --noout` for well-formedness. Full ADL XSD validation is a manual check in Phase 3 verification: load the zip into SCORM Cloud or the ADL test suite if available, and record the result. No XSD files are vendored.
  - Amendment 2026-11-30 (orchestrator, Phase 3 acceptance question): the DOMParser structure and well-formedness check is the required floor and always runs; xmllint --noout runs when the tool is present and must exit 0 then; when absent the record reads "xmllint: not run (absent)"; the external ADL XSD / SCORM Cloud check stays a manual check recorded as "not run" unless a user runs it. Original text kept.
- **Test Coverage:** >80% on `lib/exporters/scorm-exporter.ts` and `lib/exporters/html-exporter.ts`, measured with `npm run test:coverage`. Tests use mock `WorkbookLesson` fixtures and assert: output is a valid zip (SCORM) or valid HTML string (standalone); manifest contains the correct number of `<item>` elements; HTML contains the expected number of question elements.
- **TypeScript Strict:** Zero `tsc` errors on all new files.

## Acceptance Criteria

- [ ] "Export Digital" button appears on the compile page for a compiled project.
- [ ] Clicking "SCORM 1.2 Package" downloads a `.zip` file within 5 seconds for a 5-lesson project.
- [ ] The downloaded SCORM zip contains `imsmanifest.xml` and one `lessons/{id}/index.html` per lesson.
- [ ] Opening a lesson `index.html` from the zip in a browser (without a server) displays the article text, MC questions, vocab-match, and fill-in-blank.
- [ ] Answering all MC questions and clicking "Submit and Check" reveals correct/incorrect feedback and a score.
- [ ] The vocab match works by tap/click only (no drag): tap a word, then tap its definition.
- [ ] An activity whose answer key is absent renders without answer checking and shows no score for it.
- [ ] The SCORM manifest's `<item>` count matches the number of lessons exported.
- [ ] A unit test validates the `imsmanifest.xml` structure (SCORM 1.2 required elements and attributes) and `xmllint --noout` accepts the manifest. The Phase 3 manual ADL/SCORM Cloud check result is recorded.
  - Amendment 2026-11-30 (orchestrator, Phase 3 acceptance question): the DOMParser structure and well-formedness check is the required floor and always runs; xmllint --noout runs when the tool is present and must exit 0 then; when absent the record reads "xmllint: not run (absent)"; the external ADL XSD / SCORM Cloud check stays a manual check recorded as "not run" unless a user runs it. Original text kept.
- [ ] Clicking "Standalone HTML" downloads a single `.html` file that opens offline in Chrome/Firefox and functions identically to the SCORM lesson pages.
- [ ] The exporter reads only `dashboard`-compiled lesson content (through `lib/filesystem.ts`) and no path under `~/Desktop/level-tests/`.
- [ ] Unit tests for both exporters pass with `npm run test:run`.
- [ ] `npm run lint` and `npx tsc --noEmit` pass with zero errors.
- [ ] `npm run build` succeeds.

## Out of Scope

- LTI integration (requires an LMS consumer key exchange; deferred beyond SCORM scope).
- SCORM 2004 or xAPI/Tin Can — SCORM 1.2 only in this track.
- Audio narration or video content in the digital export.
- Mobile-native app export (React Native, PWA packaging).
- Real-time answer submission to a server or gradebook sync.
