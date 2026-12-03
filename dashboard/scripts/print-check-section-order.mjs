/**
 * Paged.js print check for the Phase 3 section order work
 * (track advanced_layout_component_customization_20260408, test-strategy 6.13).
 *
 * It writes three temporary projects (primary chibi-quest, primary classic, secondary) under a
 * scratch WORKBOOKS_ROOT, compiles each through the dev server compile route, pages the compiled
 * workbook in Chrome with Paged.js, and checks that the sections print in `section_order` sequence
 * with numbers 1 to k, that each activity grid fits on one page, and that no page is blank.
 * Three controls must fail as expected. Screenshots and a JSON summary go to --out.
 * The temporary projects are removed when the run ends.
 *
 * Usage: node scripts/print-check-section-order.mjs --base-url http://127.0.0.1:3127
 *   --workbooks-root <root> --paged node_modules/pagedjs/dist/paged.polyfill.js --out <dir>
 *
 * Additive project mode (Phase 4, test-strategy 7.9): add --project <id> --lesson <file>
 *   --look <classic|chibi-quest|secondary> --marker <text>. The mode checks one lesson that
 *   another tool saved. It reads the lesson title and the section order from the API, skips
 *   writeProjects and removeProjects, writes the prefix print-check-p4-, and runs the controls
 *   K1 and K2.
 *
 * All fixture text is English and synthetic. Exit code 1 when a check fails or a control passes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const TITLES = {
  classic: ['Before You Read', 'Key Vocabulary', 'Read the Article', 'Collect Vocabulary', 'Deep Reading Notes', 'Collect Sentences', 'Comprehension Check', 'Guided Response', 'Vocabulary Practice', 'Sentence Practice', 'Guided Writing', 'Language Questions', 'Lesson Reflection'],
  'chibi-quest': ['Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection', 'Deep Reading', 'Sentence Collection', 'Multiple Choice', 'Short Answer', 'Vocabulary Practice', 'Sentence Practice', 'Guided Writing', 'Language Questions', 'Lesson Summary'],
  secondary: ['Before You Read', 'Key Vocabulary', 'Read the Article', 'Collect Vocabulary', 'Deep Reading Notes', 'Collect Sentences', 'Comprehension Check', 'Short Answer Question', 'Vocabulary Practice', 'Sentence Practice', 'Writing Practice', 'Language Questions', 'Lesson Reflection'],
};
const NEW_TITLES = { crossword: 'Crossword Puzzle', 'word-search': 'Word Search' };
const IDS_13 = ['before-you-read', 'key-vocabulary', 'read-the-article', 'collect-vocabulary', 'deep-reading-notes', 'collect-sentences', 'comprehension-check', 'short-answer', 'vocabulary-practice', 'sentence-practice', 'writing-practice', 'language-questions', 'lesson-reflection'];
const PX_PER_MM = 96 / 25.4;

function titleOf(look, id) {
  const at = IDS_13.indexOf(id);
  return at >= 0 ? TITLES[look][at] : NEW_TITLES[id];
}

const MAIN_VOCAB = [
  ['harbor', 'a place where ships stay safe'], ['lantern', 'a light that you can carry'],
  ['voyage', 'a long trip by sea'], ['anchor', 'a heavy tool that holds a ship'],
  ['compass', 'a tool that shows the direction'], ['island', 'land with water on every side'],
  ['captain', 'the leader of a ship'], ['journey', 'a trip from one place to another'],
  ['harvest', 'the time when farmers pick the crops'], ['mountain', 'a very high hill'],
  ['river', 'water that flows to the sea'], ['forest', 'a large area with many trees'],
  ['bridge', 'a way across water'], ['garden', 'a place where plants grow'],
  ['trail', 'a path through the hills'],
].map(([word, definition]) => ({ word, definition }));

const STRESS_WORDS = ['elephant', 'mountain', 'butterfly', 'chocolate', 'adventure', 'telescope', 'universe', 'volcano', 'dinosaur', 'rainbow', 'lighthouse', 'planet', 'jungle', 'ocean', 'desert', 'glacier', 'harvest', 'lantern', 'compass', 'treasure'];
const STRESS_VOCAB = STRESS_WORDS.map((word, i) => ({ word, definition: `a stress grid word ${i}` }));

const SYNTHETIC_WORDS = ['internationalization', 'misunderstanding', 'characterization', 'intercommunication', 'environmentalism', 'responsibility', 'experimentation', 'photosynthesis', 'transportation', 'disappointment', 'classification', 'multiplication', 'congratulations', 'pronunciation', 'representation', 'understanding', 'administration', 'reconstruction', 'investigation', 'interpretation'];
const SYNTHETIC_VOCAB = SYNTHETIC_WORDS.map((word) => ({ word, definition: 'A word used in an English lesson.' }));
const TOKEN_VOCAB = [{ word: 'signal', definition: 'W'.repeat(60) }];

const MAIN_TITLES = { wide: 'Wide Grid Lesson', main: 'Print Check Main Lesson', tall: 'Tall Grid Lesson', big: 'Big Grid Lesson' };

function baseLesson(title, vocab, marker) {
  return {
    lesson_title: title,
    level_name: 'Print Check',
    cefr_level: 'A1',
    genre: 'Print Check',
    vocabulary: vocab,
    article_paragraphs: [
      { number: 1, text: 'The harbor was quiet in the morning.' },
      { number: 2, text: 'The captain lit the lantern and read the compass.' },
      { number: 3, text: 'The voyage to the island began at noon.' },
    ],
    comprehension_questions: [
      { number: 1, question: 'Where was the harbor quiet?', options: ['In the morning', 'At night', 'At noon'] },
      { number: 2, question: 'Who lit the lantern?', options: ['The captain', 'The farmer'] },
    ],
    short_answer_question: 'Why did the captain read the compass?',
    short_answer_hint: 'Because the sea was foggy.',
    sentence_starters: ['The captain read the compass because'],
    vocab_match: [
      { number: 1, word: 'harbor', letter: 'C', definition: 'a place where ships stay safe' },
      { number: 2, word: 'lantern', letter: 'A', definition: 'a light that you can carry' },
    ],
    vocab_fill: [{ number: 1, sentence: 'The ship stayed in the ______ all night.' }],
    vocab_word_bank: ['harbor', 'lantern'],
    sentence_order_questions: [{ words: ['the', 'ship', 'left', 'the', 'harbor'] }],
    sentence_completion_prompts: [{ number: 1, prompt: 'The island was ______.' }],
    writing_prompt: 'Write about a trip that you remember.',
    writing_plan_prompts: ['Where did you go?'],
    writing_sentence_frames: ['I went to ______.'],
    connection_question: 'Have you ever been on a ship?',
    phonics_focus: 'the sound ar',
    discussion_question: 'Would you like to sail to an island?',
    reflection_focus: 'what I learned about ships',
    mc_answers: [
      { number: 1, letter: 'A', text: 'In the morning' },
      { number: 2, letter: 'A', text: 'The captain' },
    ],
    vocab_match_answer_string: '1-C 2-A',
    vocab_fill_answer_string: 'harbor',
    sentence_order_answers: [{ number: 1, sentence: 'The ship left the harbor.' }],
    translation_paragraphs: [
      { label: 'Paragraph 1', text: `First translation paragraph ${marker}.` },
      { label: 'Paragraph 2', text: `Second translation paragraph ${marker}.` },
    ],
  };
}

const MAIN_ORDER = ['key-vocabulary', 'crossword', 'read-the-article', 'word-search', 'comprehension-check', 'short-answer'];
const STRESS_ORDER = ['crossword', 'word-search'];

function lessons() {
  // Document order: the compile route sorts lessons by name, so big comes first.
  return [
    { file: 'content_big_workbook', title: 'Big Grid Lesson', vocab: STRESS_VOCAB, marker: 'PRINTMARK-BIG', order: STRESS_ORDER, seed: 'Stress 178' },
    { file: 'content_main_workbook', title: MAIN_TITLES.main, vocab: MAIN_VOCAB, marker: 'PRINTMARK-MAIN', order: MAIN_ORDER, seed: 'Main 385' },
    { file: 'content_synthetic_workbook', title: 'Synthetic 254', vocab: SYNTHETIC_VOCAB, marker: 'PRINTMARK-SYNTH', order: STRESS_ORDER, seed: 'Synthetic 254' },
    { file: 'content_tall_workbook', title: 'Tall Grid Lesson', vocab: STRESS_VOCAB, marker: 'PRINTMARK-TALL', order: STRESS_ORDER, seed: 'Stress 254' },
    { file: 'content_token_workbook', title: 'Token Check Lesson', vocab: TOKEN_VOCAB, marker: 'PRINTMARK-TOKEN', order: STRESS_ORDER },
    { file: 'content_wide_workbook', title: 'Wide Grid Lesson', vocab: STRESS_VOCAB, marker: 'PRINTMARK-WIDE', order: STRESS_ORDER, seed: 'Stress 126' },
  ];
}

const PROJECTS = [
  { id: 'print-check-cq', dir: 'primary', look: 'chibi-quest', meta: { seriesName: 'Print Check', levelNumber: '1', cefrLevel: 'A1', type: 'primary', look: 'chibi-quest' } },
  { id: 'print-check-classic', dir: 'primary', look: 'classic', meta: { seriesName: 'Print Check', levelNumber: '1', cefrLevel: 'A1', type: 'primary', look: 'classic' } },
  { id: 'print-check-secondary', dir: 'secondary', look: 'secondary', meta: { seriesName: 'Print Check', levelNumber: '1', cefrLevel: 'A1', type: 'secondary' } },
];

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      out[key] = true;
    } else {
      out[key] = next;
      i++;
    }
  }
  return out;
}

function writeProjects(root) {
  for (const project of PROJECTS) {
    const dir = path.join(root, project.dir, project.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'project.json'), JSON.stringify(project.meta, null, 2));
    for (const lesson of lessons()) {
      const data = { ...baseLesson(lesson.seed ? `${lesson.seed} ${lesson.title}` : lesson.title, lesson.vocab, lesson.marker), section_order: lesson.order };
      if (lesson.seed) data.lesson_title = lesson.seed;
      fs.writeFileSync(path.join(dir, `${lesson.file}.json`), JSON.stringify(data, null, 2));
    }
  }
}

function removeProjects(root) {
  for (const project of PROJECTS) {
    fs.rmSync(path.join(root, project.dir, project.id), { recursive: true, force: true });
  }
}

async function compile(baseUrl, project) {
  const url = `${baseUrl}/api/projects/${project}/compile?includeProgressTracker=false&includeCertificate=false&includeSpellingPractice=false`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`compile ${project}: HTTP ${res.status}`);
  const body = await res.json();
  if (!body.html) throw new Error(`compile ${project}: no html`);
  return body.html;
}

const COLLECT = `() => {
  const pages = Array.from(document.querySelectorAll('.pagedjs_page'));
  const pageOf = (el) => { const p = el.closest('.pagedjs_page'); return p ? pages.indexOf(p) : -1; };
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
  const contentRectOf = (page) => {
    const box = page.querySelector('.pagedjs_page_content') || page;
    return rectOf(box);
  };
  const titles = Array.from(document.querySelectorAll('h1.lesson-title')).map((el) => ({ title: (el.textContent || '').trim(), page: pageOf(el) }));
  const pageData = pages.map((page) => {
    const headers = Array.from(page.querySelectorAll('.workbook-container .section-header')).map((header) => {
      const t = header.querySelector('h2.section-title');
      const icon = header.querySelector('.section-icon');
      if (!t || !icon) return null;
      return { title: (t.textContent || '').replace(/\\s+/g, ' ').trim(), number: parseInt((icon.textContent || '').replace(/\\s+/g, ' ').trim(), 10), rect: rectOf(header) };
    }).filter(Boolean);
    const tables = [];
    for (const cls of ['crossword-grid', 'word-search-grid']) {
      for (const table of Array.from(page.querySelectorAll('table.' + cls))) {
        // The table element itself must not be a Paged.js split fragment. Ancestors above
        // the table may carry split marks when later content (for example the clue lists)
        // flows to the next page; that does not split the grid.
        const split = table.hasAttribute('data-split-from') || table.hasAttribute('data-split-to');
        const rows = table.querySelectorAll('tr').length;
        const first = table.querySelector('tr');
        tables.push({ cls, rect: rectOf(table), rows, cols: first ? first.querySelectorAll('td').length : 0 });
        if (split) tables[tables.length - 1].split = true;
      }
    }
    const text = (page.innerText || '').replace(/\\s+/g, ' ').trim();
    const hasContent = text.length > 0 || page.querySelector('img,svg,table') !== null;
    const clues = page.querySelectorAll('.crossword-clues-across li, .crossword-clues-down li').length;
    return { text, headers, tables, hasContent, clues, contentRect: contentRectOf(page) };
  });
  return { pageCount: pages.length, titles, pages: pageData };
}`;

async function paginate(browser, html, pagedSrc, routePattern, mutate) {
  const page = await browser.newPage();
  try {
    page.setDefaultTimeout(300000);
    await page.route(routePattern, (route) => route.fulfill({ body: pagedSrc, contentType: 'application/javascript' }));
    // Hermetic fonts: the compiled books embed every used family as data URLs, so the
    // Google CSS is redundant. Its arrival over the network races Paged.js 0.4.3's break
    // processing (Breaks.onDeclaration removes an already-removed declaration and throws
    // "item doesn't belong to list" in List.remove). Aborting the request makes every run
    // deterministic. A Paged.js failure on product markup still throws, so no real error
    // is hidden.
    await page.route('**/fonts.googleapis.com/**', (route) => route.abort('blockedbyclient'));
    await page.route('**/fonts.gstatic.com/**', (route) => route.abort('blockedbyclient'));
    await page.addInitScript('window.PagedConfig = { auto: false };');
    await page.setContent(html, { waitUntil: 'load' });
    if (mutate) await page.evaluate(`(${mutate.fn})()`);
    await page.evaluate('(async () => { await document.fonts.ready; await window.PagedPolyfill.preview(); await document.fonts.ready; })()');
    return { page, data: await page.evaluate(`(${COLLECT})()`) };
  } catch (e) {
    await page.close();
    throw e;
  }
}

function lessonRange(data, title, marker, nextTitle) {
  const starts = data.titles.map((t) => t.page);
  const at = data.titles.findIndex((t) => t.title === title);
  if (at < 0) throw new Error(`title not found: ${title}`);
  const start = starts[at];
  let end;
  if (nextTitle) {
    const next = data.titles.findIndex((t) => t.title === nextTitle);
    if (next < 0) throw new Error(`next title not found: ${nextTitle}`);
    end = starts[next] - 1;
  } else {
    end = -1;
    data.pages.forEach((p, i) => { if (p.text.includes(marker)) end = i; });
    if (end < 0) throw new Error(`marker not found: ${marker}`);
  }
  return { start, end };
}

function within(rect, box, tol) {
  return rect.x + tol >= box.x && rect.y + tol >= box.y && rect.x + rect.w <= box.x + box.w + tol && rect.y + rect.h <= box.y + box.h + tol;
}

function checkLesson(data, spec, look) {
  const results = {};
  const titlesInOrder = spec.order.map((id) => titleOf(look, id));
  const nextTitle = spec.nextTitle;
  const { start, end } = lessonRange(data, spec.title, spec.marker, nextTitle);
  const range = data.pages.slice(start, end + 1);
  const headers = range.flatMap((p) => p.headers);
  results.C1 = JSON.stringify(headers.map((h) => h.title)) === JSON.stringify(titlesInOrder);
  const numbers = headers.map((h) => h.number);
  results.C5 = JSON.stringify(numbers) === JSON.stringify(numbers.map((_, i) => i + 1));
  const tables = (cls, section) => range.flatMap((p, i) => p.tables.filter((t) => t.cls === cls).map((t) => ({ ...t, page: start + i, section })));
  let crossword = null;
  let wordsearch = null;
  if (spec.order.includes('crossword')) {
    const found = tables('crossword-grid', 'crossword');
    const box = range.length ? range[0].contentRect : null;
    const one = found.length === 1 && !found[0].split;
    const fit = one && within(found[0].rect, data.pages[found[0].page].contentRect, 0.5);
    crossword = { count: found.length, one, fit, table: one ? found[0] : null, box };
    results.C2xw = one && fit;
  }
  if (spec.order.includes('word-search')) {
    const found = tables('word-search-grid', 'word-search');
    const one = found.length === 1 && !found[0].split;
    const fit = one && within(found[0].rect, data.pages[found[0].page].contentRect, 0.5);
    wordsearch = { count: found.length, one, fit, table: one ? found[0] : null };
    results.C2ws = one && fit;
  }
  results.C2 = (results.C2xw ?? true) && (results.C2ws ?? true);
  const gridTables = [crossword?.table, wordsearch?.table].filter(Boolean);
  results.C3 = gridTables.length > 0 && gridTables.every((t) => within(t.rect, data.pages[t.page].contentRect, 0.5));
  results.C4 = range.every((p) => p.hasContent);
  results.C6 = gridTables.length > 0 && gridTables.every((t) => {
    const expected = titleOf(look, t.section);
    const pageHeaders = data.pages[t.page].headers;
    return pageHeaders.some((h) => h.title === expected && within(h.rect, data.pages[t.page].contentRect, 0.5));
  });
  let crosswordClues = 0;
  let cluesOnGridPage = 0;
  if (crossword?.table) {
    range.forEach((p, i) => {
      crosswordClues += p.clues;
      if (start + i === crossword.table.page) cluesOnGridPage += p.clues;
    });
  }
  results.C7 = spec.order.includes('crossword') ? (!!crossword?.table && crosswordClues > 0 && cluesOnGridPage === crosswordClues) : true;
  const mm = (px) => Math.round((px / PX_PER_MM) * 10) / 10;
  const detail = {
    section_order: spec.order, titles: titlesInOrder, numbers,
    pages: [start, end],
    crossword_cols: null, crossword_rows: null, crossword_clues: crosswordClues,
    grid_w_mm: null, grid_h_mm: null, content_w_mm: null, content_h_mm: null,
  };
  if (crossword?.table) {
    const page = data.pages[crossword.table.page];
    detail.content_w_mm = mm(page.contentRect.w);
    detail.content_h_mm = mm(page.contentRect.h);
    detail.grid_w_mm = mm(crossword.table.rect.w);
    detail.grid_h_mm = mm(crossword.table.rect.h);
    detail.crossword_cols = crossword.table.cols;
    detail.crossword_rows = crossword.table.rows;
  }
  if (wordsearch?.table && detail.content_w_mm === null) {
    const page = data.pages[wordsearch.table.page];
    detail.content_w_mm = mm(page.contentRect.w);
    detail.content_h_mm = mm(page.contentRect.h);
  }
  return { results: { C1: results.C1, C2: results.C2, C3: results.C3, C4: results.C4, C5: results.C5, C6: results.C6, C7: results.C7 }, detail, start, end };
}

/**
 * The additive project mode of the print check (test-strategy 7.9). It checks one lesson that
 * another tool saved: it reads the lesson title and the section order from the API, compiles the
 * project, runs the same checks C1 to C7, and runs the controls K1 and K2. It never writes a
 * project and never removes one, so the caller keeps the saved lesson on disk.
 *
 * @param options The run options: the parsed arguments, the base url, the Paged.js source, and the output folder.
 * @returns Nothing. The function sets the exit code when a check fails.
 */
/** The allowed form of a project id and of a lesson id. */
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

/**
 * The reason an identifier is not allowed, or null when it is allowed.
 * @param id The identifier.
 * @returns The reason, or null.
 */
function identifierProblem(id) {
  return ID_PATTERN.test(id) ? null : 'the identifier holds a character that is not allowed';
}

/**
 * The reason an artifact name is not allowed, or null when it is allowed.
 * @param name The artifact name.
 * @returns The reason, or null.
 */
function artifactNameProblem(name) {
  if (path.isAbsolute(name)) return 'the artifact name is an absolute path';
  if (name.split(/[\\/]/).includes('..')) return 'the artifact name holds a parent step';
  return null;
}

/**
 * Whether a path lies strictly inside another path.
 * @param child The inner path.
 * @param parent The outer path.
 * @returns True when the child is inside the parent.
 */
function isInside(child, parent) {
  const relative = path.relative(parent, child);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

/**
 * Prints a refusal and stops the script with exit code 2.
 * @param rule The rule that refused.
 * @param detail The reason.
 * @returns Nothing. The process stops.
 */
function refuse(rule, detail) {
  console.log(`guard:print:refused:${rule}:${detail}`);
  process.exit(2);
}

/**
 * The path of an artifact inside the output folder. A name that leaves the folder is refused.
 * @param outDir The output folder.
 * @param name The artifact name.
 * @returns The resolved path of the artifact.
 */
function artifactPath(outDir, name) {
  const problem = artifactNameProblem(name);
  if (problem) refuse('artifact', problem);
  const base = path.resolve(outDir);
  const target = path.resolve(base, name);
  if (!isInside(target, base)) refuse('artifact', 'the artifact path leaves the output folder');
  return target;
}

/**
 * Runs the guard rules of the project mode once and prints one label per rule.
 * @returns Nothing. The process exits 1 when a rule does not refuse.
 */
function runSelfCheck() {
  const cases = [
    ['identifier', identifierProblem('../x')],
    ['artifact', artifactNameProblem('../x')],
    ['artifact_absolute', artifactNameProblem('/etc/passwd')],
  ];
  let failed = 0;
  for (const [name, reason] of cases) {
    const pass = reason !== null;
    console.log(`check:print:guard:${name}: ${pass ? 'pass' : 'fail'}`);
    if (!pass) failed++;
  }
  if (failed) process.exitCode = 1;
}

async function runProjectMode({ o, baseUrl, pagedSrc, out }) {
  const projectId = o.project;
  const lessonFile = o.lesson;
  const look = o.look || 'chibi-quest';
  const marker = o.marker;
  if (!lessonFile) throw new Error('missing --lesson');
  if (!marker) throw new Error('missing --marker');
  // The guards run before any write: the identifiers must hold only allowed characters, and
  // every artifact must stay inside the output folder.
  const identifierProblemText = identifierProblem(projectId) || identifierProblem(lessonFile);
  if (identifierProblemText) refuse('identifier', identifierProblemText);
  const outDir = path.resolve(out);
  const stamp = 'print-check-p4';
  artifactPath(outDir, `${stamp}-summary.json`);
  const summary = { projects: [], controls: {}, checks_failed: 0, controls_failed_as_expected: 0, screenshots: [] };
  let failures = 0;

  const check = (project, lesson, name, pass) => {
    console.log(`check:${project}:${lesson}:${name}: ${pass ? 'pass' : 'fail'}`);
    if (!pass) { failures++; summary.checks_failed++; }
  };

  const lessonRes = await fetch(`${baseUrl}/api/projects/${projectId}/lessons/${lessonFile}`);
  if (!lessonRes.ok) throw new Error(`lesson ${lessonFile}: HTTP ${lessonRes.status}`);
  const lesson = await lessonRes.json();
  const order = Array.isArray(lesson.section_order) ? lesson.section_order : null;
  if (!order || order.length === 0) throw new Error(`lesson ${lessonFile}: no section_order`);
  const title = typeof lesson.lesson_title === 'string' ? lesson.lesson_title : '';
  const spec = { file: lessonFile, title, marker, order, nextTitle: null };

  const html = await compile(baseUrl, projectId);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const { page, data } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**');
    try {
      const { results, detail, start, end } = checkLesson(data, spec, look);
      for (const [name, pass] of Object.entries(results)) check(projectId, lessonFile, name, pass);
      console.log(`value:${projectId}:${lessonFile}:pages_total:${end - start + 1}`);
      console.log(`value:${projectId}:${lessonFile}:crossword_cols:${detail.crossword_cols ?? 'none'} crossword_rows:${detail.crossword_rows ?? 'none'} crossword_clues:${detail.crossword_clues ?? 'none'} grid_w_mm:${detail.grid_w_mm ?? 'none'} grid_h_mm:${detail.grid_h_mm ?? 'none'} content_w_mm:${detail.content_w_mm ?? 'none'} content_h_mm:${detail.content_h_mm ?? 'none'}`);
      summary.projects.push({ project: projectId, look, lessons: [{ lesson: lessonFile, title, ...detail, checks: results }] });
      const pages = data.pages.map((p, i) => ({ p, i })).slice(start, end + 1);
      const gridPages = pages.filter(({ p }) => p.tables.some((t) => t.cls === 'crossword-grid' || t.cls === 'word-search-grid')).map(({ i }) => i);
      for (const i of gridPages) {
        const shot = artifactPath(outDir, `${stamp}-${projectId}-${lessonFile}-p${i}.png`);
        await page.locator('.pagedjs_page').nth(i).screenshot({ path: shot });
        summary.screenshots.push(path.relative(out, shot));
      }
    } finally {
      await page.close();
    }

    // K1: cells 40mm tall. The grid overflows and splits, so fit (C2, C3) and clue placement
    // (C7) fail.
    {
      const { page: kp, data: kd } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**', {
        fn: `() => { const s = document.createElement('style'); s.textContent = '.crossword-grid td, .word-search-grid td { height: 40mm !important; min-height: 40mm !important; }'; document.head.appendChild(s); }`,
      });
      try {
        const { results } = checkLesson(kd, spec, look);
        const failed = !results.C2 && !results.C3 && !results.C7;
        console.log(`control:K1: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
        if (failed) summary.controls_failed_as_expected++;
        else failures++;
        summary.controls.K1 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
      } finally { await kp.close(); }
    }
    // K2: reversed expectations.
    {
      const { page: kp, data: kd } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**');
      try {
        const { start, end } = lessonRange(kd, spec.title, spec.marker, spec.nextTitle);
        const headers = kd.pages.slice(start, end + 1).flatMap((p) => p.headers);
        const reversed = [...spec.order].reverse();
        const c1 = JSON.stringify(headers.map((h) => h.title)) === JSON.stringify(reversed.map((id) => titleOf(look, id)));
        const c5 = JSON.stringify(headers.map((h) => h.number)) === JSON.stringify(reversed.map((_, i) => reversed.length - i));
        const failed = !c1 && !c5;
        console.log(`control:K2: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
        if (failed) summary.controls_failed_as_expected++;
        else failures++;
        summary.controls.K2 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
      } finally { await kp.close(); }
    }
  } finally {
    await browser.close();
  }

  summary.pages_total = summary.projects.reduce((n, p) => n + p.lessons.reduce((m, l) => m + (l.pages ? l.pages[1] - l.pages[0] + 1 : 0), 0), 0);
  const summaryFile = artifactPath(outDir, `${stamp}-summary.json`);
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
  console.log(`summary:${summaryFile}`);
  console.log(`checks_failed:${summary.checks_failed}`);
  console.log(`controls_failed_as_expected:${summary.controls_failed_as_expected}`);
  if (failures) process.exitCode = 1;
}

async function main() {
  const o = args(process.argv.slice(2));
  if (o.selfCheck) {
    runSelfCheck();
    return;
  }
  const baseUrl = o.baseUrl;
  const root = o.workbooksRoot;
  const pagedSrc = fs.readFileSync(o.paged, 'utf8');
  const out = o.out;
  if (!baseUrl || !root || !o.paged || !out) throw new Error('missing --base-url, --workbooks-root, --paged, or --out');
  const dumpHtml = o.dumpHtml || null;
  if (dumpHtml) fs.mkdirSync(dumpHtml, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  if (o.project) {
    await runProjectMode({ o, baseUrl, pagedSrc, out });
    return;
  }
  const stamp = 'print-check-p3';
  const summary = { projects: [], controls: {}, checks_failed: 0, controls_failed_as_expected: 0, screenshots: [] };
  let failures = 0;

  const check = (project, lesson, name, pass) => {
    console.log(`check:${project}:${lesson}:${name}: ${pass ? 'pass' : 'fail'}`);
    if (!pass) { failures++; summary.checks_failed++; }
  };

  writeProjects(root);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const specs = lessons().map((l, i, all) => ({
      ...l,
      title: l.seed ? l.seed : l.title,
      marker: l.marker,
      nextTitle: i + 1 < all.length ? (all[i + 1].seed ? all[i + 1].seed : all[i + 1].title) : null,
    }));
    for (const project of PROJECTS) {
      console.log('stage:' + project.id + ':compile');
      const html = await compile(baseUrl, project.id);
      if (dumpHtml) fs.writeFileSync(path.join(dumpHtml, `${project.id}.html`), html);
      console.log('stage:' + project.id + ':paginate:main');
      const look = project.look === 'secondary' ? 'secondary' : project.look;
      const { page, data } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**');
      try {
        const record = { project: project.id, look, lessons: [] };
        for (const spec of specs) {
          const { results, detail, start, end } = checkLesson(data, spec, look);
          for (const [name, pass] of Object.entries(results)) check(project.id, spec.file, name, pass);
          console.log(`value:${project.id}:${spec.file}:pages_total:${end - start + 1}`);
          console.log(`value:${project.id}:${spec.file}:crossword_cols:${detail.crossword_cols ?? 'none'} crossword_rows:${detail.crossword_rows ?? 'none'} crossword_clues:${detail.crossword_clues ?? 'none'} grid_w_mm:${detail.grid_w_mm ?? 'none'} grid_h_mm:${detail.grid_h_mm ?? 'none'} content_w_mm:${detail.content_w_mm ?? 'none'} content_h_mm:${detail.content_h_mm ?? 'none'}`);
          record.lessons.push({ lesson: spec.file, title: spec.title, ...detail, checks: results });
          const shotFor = (project.id === 'print-check-cq' && spec.file === 'content_main_workbook') || spec.file === 'content_big_workbook';
          if (shotFor) {
            const pages = data.pages.map((p, i) => ({ p, i })).slice(start, end + 1);
            const gridPages = pages.filter(({ p }) => p.tables.some((t) => t.cls === 'crossword-grid' || t.cls === 'word-search-grid')).map(({ i }) => i);
            for (const i of gridPages) {
              const shot = path.join(out, `${stamp}-${project.id}-${spec.file}-p${i}.png`);
              await page.locator('.pagedjs_page').nth(i).screenshot({ path: shot });
              summary.screenshots.push(path.relative(out, shot));
            }
          }
        }
        summary.projects.push(record);
      } finally {
        await page.close();
      }

      if (project.id === 'print-check-cq') {
        const mainSpec = specs.find((s) => s.file === 'content_main_workbook');
        const reversed = [...mainSpec.order].reverse();
        const reversedTitles = reversed.map((id) => titleOf(look, id));
        const reversedNumbers = reversed.map((_, i) => reversed.length - i);
        // K1: cells 40mm tall. The grid overflows and splits, so fit (C2, C3) and
        // clue placement (C7) fail. C6 still passes because the matching header stays
        // on the grid start page, so K1 no longer requires it.
        {
          const { page: kp, data: kd } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**', {
            fn: `() => { const s = document.createElement('style'); s.textContent = '.crossword-grid td, .word-search-grid td { height: 40mm !important; min-height: 40mm !important; }'; document.head.appendChild(s); }`,
          });
          try {
            const { results } = checkLesson(kd, mainSpec, look);
            const failed = !results.C2 && !results.C3 && !results.C7;
            console.log(`control:K1: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
            if (failed) summary.controls_failed_as_expected++;
            else failures++;
            summary.controls.K1 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
          } finally { await kp.close(); }
        }
        // K2: reversed expectations.
        {
          const { page: kp, data: kd } = await paginate(browser, html, pagedSrc, '**/unpkg.com/**');
          try {
            const { start, end } = lessonRange(kd, mainSpec.title, mainSpec.marker, mainSpec.nextTitle);
            const headers = kd.pages.slice(start, end + 1).flatMap((p) => p.headers);
            const c1 = JSON.stringify(headers.map((h) => h.title)) === JSON.stringify(reversedTitles);
            const c5 = JSON.stringify(headers.map((h) => h.number)) === JSON.stringify(reversedNumbers);
            const failed = !c1 && !c5;
            console.log(`control:K2: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
            if (failed) summary.controls_failed_as_expected++;
            else failures++;
            summary.controls.K2 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
          } finally { await kp.close(); }
        }
        // K3: empty block with a forced page break before the translation page.
        {
          // String surgery in Node: an empty block with a forced page break before the
          // main lesson's translation page. The compile route sorts lessons by name, so the
// main lesson is the second lesson div. The empty block fills one content page, so that
// page has no visible content and C4 fails. Paged.js 0.4.3 honors a forced break only
// through a data-break-before attribute; an inline break-before style is dropped, so the
// control sets the attribute directly. The translation page keeps its own break.
          const lessonParts = html.split('<div id="lesson-');
          if (lessonParts.length !== 7) throw new Error('k3: expected 6 lessons, found ' + (lessonParts.length - 1));
          const mainPart = lessonParts[2];
          const translationAt = mainPart.indexOf('<!-- Translation');
          if (translationAt < 0) throw new Error('k3: no translation page in the main lesson');
          lessonParts[2] = mainPart.slice(0, translationAt) + '<div data-break-before="page" style="height: 244mm;">&nbsp;</div>' + mainPart.slice(translationAt);
          const k3html = lessonParts.join('<div id="lesson-');
          const { page: kp, data: kd } = await paginate(browser, k3html, pagedSrc, '**/unpkg.com/**');
          const { results } = checkLesson(kd, mainSpec, look);
          await kp.close();
          {
            const failed = !results.C4;
            console.log(`control:K3: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
            if (failed) summary.controls_failed_as_expected++;
            else failures++;
            summary.controls.K3 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
          }
        }
        // K4: clues forced onto the next page. String surgery adds a break before the
        // main lesson's clue block, which reproduces the reviewed defect (grid on one
        // page, clues on the next). C7 must fail; the header and grid checks stay green.
        {
          const lessonParts = html.split('<div id="lesson-');
          if (lessonParts.length !== 7) throw new Error('k4: expected 6 lessons, found ' + (lessonParts.length - 1));
          const mainPart = lessonParts[2];
          const cluesAt = mainPart.indexOf('<div class="crossword-clues"');
          if (cluesAt < 0) throw new Error('k4: no clue block in the main lesson');
          const cluesEnd = mainPart.indexOf('>', cluesAt);
          lessonParts[2] = mainPart.slice(0, cluesEnd) + ' data-break-before="page"' + mainPart.slice(cluesEnd);
          const k4html = lessonParts.join('<div id="lesson-');
          const { page: kp, data: kd } = await paginate(browser, k4html, pagedSrc, '**/unpkg.com/**');
          const { results } = checkLesson(kd, mainSpec, look);
          await kp.close();
          {
            const failed = !results.C7;
            console.log(`control:K4: ${failed ? 'fail (expected)' : 'pass (UNEXPECTED)'}`);
            if (failed) summary.controls_failed_as_expected++;
            else failures++;
            summary.controls.K4 = failed ? 'fail (expected)' : 'pass (UNEXPECTED)';
          }
        }
      }
    }
  } finally {
    await browser.close();
    removeProjects(root);
  }

  summary.pages_total = summary.projects.reduce((n, p) => n + p.lessons.reduce((m, l) => m + (l.pages ? l.pages[1] - l.pages[0] + 1 : 0), 0), 0);
  const summaryFile = path.join(out, `${stamp}-summary.json`);
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
  console.log(`summary:${summaryFile}`);
  console.log(`checks_failed:${summary.checks_failed}`);
  console.log(`controls_failed_as_expected:${summary.controls_failed_as_expected}`);
  if (failures) process.exitCode = 1;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; });
