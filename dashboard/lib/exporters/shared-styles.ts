/**
 * Interactive digital export — shared screen stylesheet.
 *
 * Template pattern (mirrors `lib/template-renderer.ts`):
 * - The exporter resolves the template file from `process.cwd()` (for example
 *   `path.join(process.cwd(), 'templates', 'digital', 'lesson-interactive.html')`),
 *   so every gate runs with `cd dashboard`.
 * - Custom Handlebars helpers register on the global Handlebars object, so the
 *   exporter uses unique helper names (or `Handlebars.create()`) and never
 *   changes print output.
 * - The compiled template stays cached outside development and is recompiled on
 *   every load while `NODE_ENV` is `development`.
 *
 * One CSS source feeds both digital outputs: the standalone HTML exporter and
 * the SCORM exporter both call `getDigitalExportCss()`.
 */

const DIGITAL_EXPORT_CSS = [
  '.digital-export { max-width: 64rem; margin: 0 auto; padding: 1.5rem; font-size: 1rem; line-height: 1.6; color: #1a1a1a; background: #ffffff; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; box-sizing: border-box; }',
  '.digital-sidebar { font-size: 0.875rem; padding: 0.75rem 1rem; margin-bottom: 1.5rem; background: #f1f5f9; border-radius: 0.5rem; }',
  '.nav-lessons { position: static; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 0.75rem 1rem; margin-bottom: 1.5rem; font-size: 0.875rem; }',
  '.nav-lessons ul { list-style: none; margin: 0; padding: 0; }',
  '.nav-lessons a { display: block; min-height: 2.75rem; line-height: 2.75rem; padding: 0 0.75rem; font-size: 1rem; }',
  'section[id^="lesson-"] { scroll-margin-top: 1rem; }',
  '.back-to-lessons { margin-top: 1rem; font-size: 0.875rem; }',
  '.back-to-lessons a { display: inline-block; min-height: 2.75rem; line-height: 2.75rem; padding: 0 0.75rem; font-size: 1rem; }',
  '@media (min-width: 48rem) { body { display: flex; align-items: flex-start; gap: 1.5rem; } .nav-lessons { position: sticky; top: 1rem; z-index: 10; flex: 0 0 16rem; max-height: calc(100vh - 2rem); overflow-y: auto; margin-bottom: 0; } main { flex: 1 1 auto; min-width: 0; } .nav-lessons ul { display: grid; grid-template-columns: 1fr; } }',
  '.digital-lesson { font-size: 1rem; }',
  '.activity-card { border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1.5rem; background: #ffffff; }',
  '.article-text { font-size: 1.125rem; line-height: 1.8; margin-bottom: 1rem; }',
  '.vocab-list { font-size: 1rem; line-height: 1.7; padding-left: 1.25rem; }',
  '.mc-question { font-size: 1rem; border: none; padding: 0; margin: 0 0 1.25rem 0; }',
  '.mc-option { display: block; font-size: 1rem; padding: 0.5rem 0.75rem; margin: 0.25rem; border: 1px solid #cbd5e1; border-radius: 0.5rem; cursor: pointer; min-height: 2.75rem; box-sizing: border-box; }',
  '.match-word { display: inline-block; font-size: 1rem; font-family: inherit; padding: 0.5rem 0.75rem; margin: 0.25rem; border: 1px solid #93c5fd; border-radius: 0.5rem; background: #eff6ff; cursor: pointer; min-height: 2.75rem; box-sizing: border-box; touch-action: manipulation; }',
  '.match-definition { display: inline-block; font-size: 1rem; font-family: inherit; padding: 0.5rem 0.75rem; margin: 0.25rem; border: 1px solid #cbd5e1; border-radius: 0.5rem; background: #f8fafc; cursor: pointer; min-height: 2.75rem; box-sizing: border-box; touch-action: manipulation; }',
  '.match-instructions { font-size: 0.875rem; margin: 0 0 0.75rem 0; color: #334155; }',
  '.blank { display: inline-block; min-width: 4rem; border-bottom: 2px solid #94a3b8; }',
  '.selected { outline: 2px solid #2563eb; background: #dbeafe; }',
  '.matched { background: #dcfce7; border-color: #16a34a; }',
  '.matched::after { content: " ✓"; }',
  '.wrong { background: #fee2e2; border-color: #dc2626; }',
  '.wrong::after { content: " ✗"; }',
  '.paired { background: #e0f2fe; border-color: #0284c7; }',
  '.paired::after { content: " ◆"; }',
  '.match-word:focus-visible, .match-definition:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }',
  '.match-word.selected:focus-visible, .match-definition.selected:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; box-shadow: 0 0 0 5px #bfdbfe; }',
  '.match-word[aria-pressed="true"]:focus-visible, .match-definition[aria-pressed="true"]:focus-visible { box-shadow: 0 0 0 5px #bfdbfe; }',
  '.fill-input { font-size: 1rem; font-family: inherit; padding: 0.375rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; min-height: 2.75rem; box-sizing: border-box; }',
  '.fill-input[aria-invalid="true"] { border-color: #b91c1c; border-width: 2px; }',
  '.writing-prompt { font-size: 1rem; padding: 1rem; background: #fffbeb; border-left: 4px solid #f59e0b; border-radius: 0.25rem; }',
  '.feedback-correct { font-size: 0.875rem; color: #15803d; }',
  '.feedback-incorrect { font-size: 0.875rem; color: #b91c1c; }',
  '.fill-input.feedback-correct, .fill-input.feedback-incorrect { font-size: 1rem; }',
  '.mc-result { font-size: 0.875rem; margin: 0.5rem 0 0 0; }',
  '.score-box { font-size: 1.125rem; padding: 1rem; margin-top: 1rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; }',
  '.submit-button { font-size: 1rem; font-family: inherit; padding: 0.75rem 1.5rem; background: #2563eb; color: #ffffff; border: none; border-radius: 0.5rem; cursor: pointer; min-height: 2.75rem; box-sizing: border-box; }',
].join('\n');

/**
 * Returns the shared screen stylesheet for the interactive digital export.
 * The string is a fixed constant, so repeated calls return the same value.
 */
export function getDigitalExportCss(): string {
  return DIGITAL_EXPORT_CSS;
}
