import fs from 'node:fs';
import path from 'node:path';

/**
 * The text of a print template plus its partial files (track advanced_layout_component_customization_20260408).
 * Before the split the template holds every section. After the split the sections sit in
 * `templates/partials/<type>/` and the two activity pages in `templates/partials/shared/`.
 * A test that reads marker text out of a template reads it through this helper.
 * @param type The template type.
 * @returns The template text, then the sorted partial files of the type and of `shared`, joined with a newline.
 *   When no partials folder exists, the template text alone.
 */
export function readTemplateSource(type: 'primary' | 'secondary'): string {
  const templates = path.join(process.cwd(), 'templates');
  const parts = [fs.readFileSync(path.join(templates, `${type}_template.html`), 'utf8')];
  const partials = path.join(templates, 'partials');
  if (fs.existsSync(partials)) {
    for (const group of [type, 'shared']) {
      const folder = path.join(partials, group);
      if (!fs.existsSync(folder)) continue;
      for (const name of fs.readdirSync(folder).sort()) {
        parts.push(fs.readFileSync(path.join(folder, name), 'utf8'));
      }
    }
  }
  return parts.join('\n');
}
