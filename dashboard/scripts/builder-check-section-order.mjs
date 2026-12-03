/**
 * Browser check of the Phase 4 Section Builder
 * (track advanced_layout_component_customization_20260408, test-strategy 7.9).
 *
 * It writes one temporary project under a scratch WORKBOOKS_ROOT, opens the lesson editor page in
 * Chrome, and drives the builder with real pointer drags. It checks the default list and a real
 * drag (B1), the preview of the unsaved order (B2), the save and the reload (B3), the palette, the
 * trash, and the compiled book (B4), the print check of the saved lesson (B5), the reset (B6), and
 * the digital export (B7). Three controls must fail as expected. The project is removed when the
 * run ends.
 *
 * Usage: node scripts/builder-check-section-order.mjs --base-url http://127.0.0.1:3210
 *   --workbooks-root <root> --paged node_modules/pagedjs/dist/paged.polyfill.js --out <dir>
 *
 * The script prints labeled values, ids, titles, paths, counts, and hashes only. It never prints
 * page text, html, or an innerText value. It never opens a png or a screenshot.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DASHBOARD_DIR = path.resolve(SCRIPT_DIR, '..');

const PROJECT_ID = 'p4-builder';
const LESSON_FILE = 'content_builder_workbook';
const LESSON_TITLE = 'Builder Check Lesson';
const MARKER = 'BUILDERMARK';
const LOOK = 'chibi-quest';

/** The marker file that names a scratch root this script owns. */
const ROOT_MARKER = '.alc-p4-builder-root';

/** The content of the marker file. */
const ROOT_MARKER_TEXT = 'alc-p4-builder-root v1\n';

/** The entries a scratch root may hold: the marker file and the two book folders. */
const ROOT_ENTRIES = new Set([ROOT_MARKER, 'primary', 'secondary']);

/** The allowed form of a project id and of a lesson id. */
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

/**
 * The bases under which a scratch root may live.
 * @returns The real paths of the safe bases.
 */
function safeBases() {
  const bases = [os.tmpdir()];
  const home = os.homedir();
  if (home) bases.push(path.join(home, '.cache'));
  return bases.map((base) => {
    try {
      return fs.realpathSync(base);
    } catch {
      return base;
    }
  });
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
 * The reason a root is not allowed, or null when it is allowed.
 * @param root The root path.
 * @returns The reason, or null.
 */
function rootProblem(root) {
  const resolved = path.resolve(root);
  let real;
  try {
    real = fs.realpathSync(resolved);
  } catch {
    return 'the root does not exist';
  }
  if (!fs.statSync(real).isDirectory()) return 'the root is not a directory';
  if (!safeBases().some((base) => isInside(real, base))) return 'the root is not under a safe base';
  let entries;
  try {
    entries = fs.readdirSync(real);
  } catch {
    return 'the root cannot be read';
  }
  if (entries.some((entry) => !ROOT_ENTRIES.has(entry))) {
    return 'the root holds a folder that this script does not own';
  }
  for (const entry of entries) {
    if (entry === ROOT_MARKER) continue;
    if (!fs.statSync(path.join(real, entry)).isDirectory()) {
      return 'the root holds a file that this script does not own';
    }
  }
  if (entries.includes(ROOT_MARKER)) {
    let marker;
    try {
      marker = fs.readFileSync(path.join(real, ROOT_MARKER), 'utf8');
    } catch {
      return 'the marker file cannot be read';
    }
    if (marker !== ROOT_MARKER_TEXT) return 'the marker file is not the one this script wrote';
  }
  return null;
}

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
 * The reason a fixture project directory is not allowed, or null when it is allowed.
 * @param dir The fixture project directory.
 * @returns The reason, or null.
 */
function fixtureProblem(dir) {
  return fs.existsSync(dir) ? 'the fixture project directory already exists' : null;
}

/**
 * Prints a refusal and stops the script with exit code 2.
 * @param rule The rule that refused.
 * @param detail The reason.
 * @returns Nothing. The process stops.
 */
function refuse(rule, detail) {
  console.log(`guard:builder:refused:${rule}:${detail}`);
  process.exit(2);
}

/**
 * Creates a scratch root that this script owns, with the marker file inside it.
 * @returns The path of the new root.
 */
function createOwnRoot() {
  for (const base of safeBases()) {
    try {
      fs.mkdirSync(base, { recursive: true });
      const created = fs.mkdtempSync(path.join(base, 'alc-p4-builder-'));
      fs.writeFileSync(path.join(created, ROOT_MARKER), ROOT_MARKER_TEXT);
      return created;
    } catch {
      // The next safe base is tried.
    }
  }
  refuse('root', 'no safe base could hold a scratch root');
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
 * Runs the guard rules once and prints one label per rule. A rule passes when it refuses.
 * @returns Nothing. The process exits 1 when a rule does not refuse.
 */
function runSelfCheck() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'alc-p4-self-'));
  const fixture = path.join(scratch, 'primary', PROJECT_ID);
  fs.mkdirSync(fixture, { recursive: true });
  const cases = [
    ['root', rootProblem(path.join(os.homedir(), 'Documents', 'p4-self-check'))],
    ['root_marker', rootProblem(path.join(os.homedir(), '.cache'))],
    ['fixture', fixtureProblem(fixture)],
    ['identifier', identifierProblem('../x')],
    ['artifact', artifactNameProblem('../x')],
    ['artifact_absolute', artifactNameProblem('/etc/passwd')],
  ];
  let failed = 0;
  for (const [name, reason] of cases) {
    const pass = reason !== null;
    console.log(`check:builder:guard:${name}: ${pass ? 'pass' : 'fail'}`);
    if (!pass) failed++;
  }
  fs.rmSync(scratch, { recursive: true, force: true });
  if (failed) process.exitCode = 1;
}

const DEFAULT_IDS = [
  'before-you-read', 'key-vocabulary', 'read-the-article', 'collect-vocabulary',
  'deep-reading-notes', 'collect-sentences', 'comprehension-check', 'short-answer',
  'vocabulary-practice', 'sentence-practice', 'writing-practice',
  'language-questions', 'lesson-reflection',
];
const CHIBI_TITLES = [
  'Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection',
  'Deep Reading', 'Sentence Collection', 'Multiple Choice', 'Short Answer',
  'Vocabulary Practice', 'Sentence Practice', 'Guided Writing',
  'Language Questions', 'Lesson Summary',
];
const NEW_TITLES = { crossword: 'Crossword Puzzle', 'word-search': 'Word Search' };
const BUILDER_LABELS = {
  'before-you-read': 'Before You Read',
  'key-vocabulary': 'Key Vocabulary',
  'read-the-article': 'Read the Article',
  'collect-vocabulary': 'Collect Vocabulary',
  'deep-reading-notes': 'Deep Reading Notes',
  'collect-sentences': 'Collect Sentences',
  'comprehension-check': 'Comprehension Check',
  'short-answer': 'Short Answer Question',
  'vocabulary-practice': 'Vocabulary Practice',
  'sentence-practice': 'Sentence Practice',
  'writing-practice': 'Writing Practice',
  'language-questions': 'Language Questions',
  'lesson-reflection': 'Lesson Reflection',
  crossword: 'Crossword Puzzle',
  'word-search': 'Word Search',
};

/** The print title of a section id in the look of the check. */
function titleOf(id) {
  const at = DEFAULT_IDS.indexOf(id);
  return at >= 0 ? CHIBI_TITLES[at] : NEW_TITLES[id];
}

/** The card label of a section id: the title the builder shows. */
function builderLabel(id) {
  return BUILDER_LABELS[id];
}

/** The English lesson of the check. Every text is ASCII and synthetic. */
function builderLesson() {
  return {
    lesson_title: LESSON_TITLE,
    level_name: 'Builder Check',
    cefr_level: 'A1',
    genre: 'Builder Check',
    vocabulary: [
      { word: 'harbor', definition: 'a place where ships stay safe' },
      { word: 'lantern', definition: 'a light that you can carry' },
      { word: 'voyage', definition: 'a long trip by sea' },
      { word: 'anchor', definition: 'a heavy tool that holds a ship' },
      { word: 'compass', definition: 'a tool that shows the direction' },
      { word: 'island', definition: 'land with water on every side' },
      { word: 'captain', definition: 'the leader of a ship' },
      { word: 'journey', definition: 'a trip from one place to another' },
      { word: 'harvest', definition: 'the time when farmers pick the crops' },
      { word: 'mountain', definition: 'a high hill with a peak' },
      { word: 'river', definition: 'water that flows to the sea' },
      { word: 'forest', definition: 'a large area with trees' },
    ],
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
      { label: 'Paragraph 1', text: `First translation paragraph ${MARKER}.` },
      { label: 'Paragraph 2', text: `Second translation paragraph ${MARKER}.` },
    ],
  };
}

/** The parsed command line arguments. */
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

/** The sha256 of a text. */
function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

/** The ids of the active cards of the builder, in document order. */
async function activeIds(page) {
  return page.$$eval('[data-testid="active-sections"] [data-testid="section-card"]', (cards) =>
    cards.map((card) => card.getAttribute('data-section-id')));
}

/** The ids of the palette items of the builder, in document order. */
async function paletteIds(page) {
  return page.$$eval('[data-testid="available-sections"] [data-testid="palette-item"]', (items) =>
    items.map((item) => item.getAttribute('data-section-id')));
}

/** Waits until the active list of the builder holds the expected ids. */
async function waitForOrder(page, expected, timeout = 20000) {
  const deadline = Date.now() + timeout;
  let last = [];
  while (Date.now() < deadline) {
    last = await activeIds(page);
    if (last.length === expected.length && last.every((id, i) => id === expected[i])) return true;
    await page.waitForTimeout(150);
  }
  console.log(`value:builder:order_wait_mismatch:${last.join(',')}`);
  return false;
}

/** The builder card of the editor page. */
function builderCard(page) {
  return page.locator('[data-slot="card"]:has([data-testid="active-sections"])');
}

/**
 * Scrolls the page so that the source and the target of a drag both sit in the viewport. Chromium
 * starts a native drag only when the pointer moves inside the viewport, and the pointer action of
 * the test tool scrolls the source alone.
 * @param page The editor page.
 * @param source The selector of the dragged element.
 * @param target The selector of the drop target.
 * @returns Nothing.
 */
async function scrollBothIntoView(page, source, target, name = 'drag') {
  await page.evaluate(({ source, target }) => {
    const sourceElement = document.querySelector(source);
    const targetElement = document.querySelector(target);
    if (!sourceElement || !targetElement) return;
    // The dashboard scrolls the main element, not the window, so the scroll container of the
    // element is the one to move.
    const scrollerOf = (element) => {
      let node = element.parentElement;
      while (node && node !== document.documentElement) {
        const overflowY = getComputedStyle(node).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) return node;
        node = node.parentElement;
      }
      return document.scrollingElement || document.documentElement;
    };
    const scroller = scrollerOf(sourceElement);
    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const top = Math.min(sourceRect.top, targetRect.top);
    const bottom = Math.max(sourceRect.bottom, targetRect.bottom);
    const viewportHeight = window.innerHeight;
    if (bottom - top + 20 < viewportHeight) {
      scroller.scrollTop += (top + bottom) / 2 - viewportHeight / 2;
    } else {
      scroller.scrollTop += top - 20;
    }
  }, { source, target });
  await page.waitForTimeout(250);
  const state = await page.evaluate(({ source, target }) => {
    const show = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return 'none';
      const rect = element.getBoundingClientRect();
      return `${Math.round(rect.x)},${Math.round(rect.y)},${Math.round(rect.width)},${Math.round(rect.height)}`;
    };
    return {
      source: show(source),
      target: show(target),
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    };
  }, { source, target });
  console.log(`value:builder:${name}:scroll_state:source=${state.source} target=${state.target} viewport=${state.viewport}`);
}

/** Drags one element onto another with a real pointer drag. */
async function dragOnto(page, source, target, name = 'drag') {
  await scrollBothIntoView(page, source, target, name);
  await page.locator(source).dragTo(page.locator(target), { steps: 8 });
}

/**
 * Records every drag event of the page, so the record shows which element started a drag and
 * which element received the drop. Only ids, test ids, and tag names are recorded.
 * @param page The editor page.
 * @returns Nothing.
 */
async function installDragLog(page) {
  await page.evaluate(() => {
    window.__dragLog = [];
    const describe = (element) => {
      if (!element || typeof element.getAttribute !== 'function') return 'none';
      return element.getAttribute('data-section-id') || element.getAttribute('data-testid') || element.tagName;
    };
    for (const type of ['mousedown', 'mouseup', 'dragstart', 'dragover', 'drop', 'dragend']) {
      document.addEventListener(type, (event) => {
        let payload = '';
        if (type === 'drop' && event.dataTransfer) {
          try {
            payload = ':' + event.dataTransfer.getData('application/x-lesson-section-kind');
          } catch {
            payload = ':none';
          }
        }
        window.__dragLog.push(`${type}:${describe(event.target)}${payload}`);
      }, true);
    }
  });
}

/**
 * Prints the drag events of the page and clears the log.
 * @param page The editor page.
 * @param name The name of the step.
 * @returns Nothing.
 */
async function printDragLog(page, name) {
  const log = await page.evaluate(() => {
    const entries = window.__dragLog || [];
    window.__dragLog = [];
    return entries;
  });
  console.log(`value:builder:${name}:drag_events:${log.join(' ')}`);
}

/** Saves the lesson from the editor page and waits for the answer of the save route. */
async function saveLesson(page) {
  const wait = page.waitForResponse(
    (response) => response.url().includes(`/lessons/${LESSON_FILE}`) && response.request().method() === 'PUT',
    { timeout: 60000 },
  );
  await page.getByRole('button', { name: 'Save Changes' }).click();
  const response = await wait;
  console.log(`value:builder:save_status:${response.status()}`);
  return response.status();
}

/** The saved lesson on disk. */
function readLessonFile(root) {
  const file = path.join(root, 'primary', PROJECT_ID, `${LESSON_FILE}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** The standalone html export of the project. */
async function exportHtml(baseUrl) {
  const response = await fetch(`${baseUrl}/api/projects/${PROJECT_ID}/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ format: 'html' }),
  });
  if (!response.ok) throw new Error(`export: HTTP ${response.status}`);
  const text = await response.text();
  return { length: text.length, sha: sha256(text) };
}

/** The lesson of the project, sent back to the save route. */
async function putLesson(baseUrl, lesson) {
  const response = await fetch(`${baseUrl}/api/projects/${PROJECT_ID}/lessons/${LESSON_FILE}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lesson),
  });
  if (!response.ok) throw new Error(`put: HTTP ${response.status}`);
}

/** The section titles and the grid counts of a compiled book. */
async function inspectCompiled(browser, html) {
  const page = await browser.newPage();
  try {
    const clean = html.replace(/<script[\s\S]*?<\/script>/g, '');
    await page.setContent(clean, { waitUntil: 'load' });
    return await page.evaluate(`(() => {
      const headers = Array.from(document.querySelectorAll('.workbook-container .section-header')).map((header) => {
        const title = header.querySelector('h2.section-title');
        return title ? (title.textContent || '').replace(/\\s+/g, ' ').trim() : null;
      }).filter(Boolean);
      const crosswords = Array.from(document.querySelectorAll('table.crossword-grid'));
      const searches = Array.from(document.querySelectorAll('table.word-search-grid'));
      const clues = document.querySelectorAll('.crossword-clues-across li, .crossword-clues-down li').length;
      const firstRow = searches.length ? searches[0].querySelector('tr') : null;
      return {
        headers,
        crossword_tables: crosswords.length,
        crossword_clues: clues,
        word_search_tables: searches.length,
        word_search_rows: searches.length ? searches[0].querySelectorAll('tr').length : 0,
        word_search_cells: firstRow ? firstRow.querySelectorAll('td').length : 0,
      };
    })()`);
  } finally {
    await page.close();
  }
}

/** The compiled html of the project. */
async function compileProject(baseUrl) {
  const url = `${baseUrl}/api/projects/${PROJECT_ID}/compile?includeProgressTracker=false&includeCertificate=false&includeSpellingPractice=false`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`compile: HTTP ${response.status}`);
  const body = await response.json();
  if (!body.html) throw new Error('compile: no html');
  return body.html;
}

/** Runs the print check in its project mode and returns its exit code. */
function runPrintCheck(baseUrl, root, paged, out) {
  const result = spawnSync(process.execPath, [
    path.join(SCRIPT_DIR, 'print-check-section-order.mjs'),
    '--base-url', baseUrl,
    '--workbooks-root', root,
    '--paged', path.resolve(DASHBOARD_DIR, paged),
    '--out', out,
    '--project', PROJECT_ID,
    '--lesson', LESSON_FILE,
    '--look', LOOK,
    '--marker', MARKER,
  ], { cwd: DASHBOARD_DIR, encoding: 'utf8' });
  const lines = `${result.stdout || ''}${result.stderr || ''}`.split('\n');
  for (const line of lines) {
    if (/^(check|control|value|summary|checks_failed|controls_failed_as_expected):/.test(line)) {
      console.log(line);
    }
  }
  if (result.error) console.log(`value:builder:print_check_error:${result.error.message}`);
  return result.status === null ? 1 : result.status;
}

async function main() {
  const o = args(process.argv.slice(2));
  if (o.createRoot) {
    console.log(createOwnRoot());
    return;
  }
  if (o.selfCheck) {
    runSelfCheck();
    return;
  }
  const baseUrl = o.baseUrl;
  const root = o.workbooksRoot;
  const paged = o.paged;
  const out = o.out;
  if (!baseUrl || !root || !paged || !out) throw new Error('missing --base-url, --workbooks-root, --paged, or --out');

  // The guards run before any write: the root must be a scratch directory this script owns,
  // the identifiers must hold only allowed characters, and every artifact must stay inside
  // the output folder.
  const rootProblemText = rootProblem(root);
  if (rootProblemText) refuse('root', rootProblemText);
  const identifierProblemText = identifierProblem(PROJECT_ID) || identifierProblem(LESSON_FILE);
  if (identifierProblemText) refuse('identifier', identifierProblemText);
  const outDir = path.resolve(out);
  artifactPath(outDir, 'builder-check-p4-summary.json');
  fs.mkdirSync(outDir, { recursive: true });

  const checks = {};
  const controls = {};
  const values = {};
  const screenshots = [];
  let failures = 0;
  let controlsOk = 0;
  const pageErrors = [];
  const consoleErrors = [];
  const reactWarnings = [];

  const check = (name, pass) => {
    checks[name] = pass ? 'pass' : 'fail';
    console.log(`check:builder:${name}: ${pass ? 'pass' : 'fail'}`);
    if (!pass) failures++;
  };
  const control = (name, pass) => {
    controls[name] = pass ? 'pass (UNEXPECTED)' : 'fail (expected)';
    console.log(`control:${name}: ${pass ? 'pass (UNEXPECTED)' : 'fail (expected)'}`);
    if (pass) failures++;
    else controlsOk++;
  };

  const projectDir = path.join(root, 'primary', PROJECT_ID);
  const fixtureProblemText = fixtureProblem(projectDir);
  if (fixtureProblemText) refuse('fixture', fixtureProblemText);
  fs.mkdirSync(projectDir, { recursive: true });
  fs.writeFileSync(path.join(projectDir, 'project.json'), JSON.stringify({
    seriesName: 'Builder Check', levelNumber: '1', cefrLevel: 'A1', type: 'primary', look: LOOK,
  }, null, 2));
  fs.writeFileSync(path.join(projectDir, `${LESSON_FILE}.json`), JSON.stringify(builderLesson(), null, 2));

  const browser = await chromium.launch({ channel: 'chrome' });
  const watch = (page) => {
    page.on('pageerror', () => { pageErrors.push(1); });
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      consoleErrors.push(1);
      const text = message.text();
      if (/unique "key"/i.test(text) || /hydrat/i.test(text)) reactWarnings.push(1);
    });
  };

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    watch(page);
    const editorUrl = `${baseUrl}/projects/${PROJECT_ID}/lessons/${LESSON_FILE}`;
    await page.goto(editorUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="active-sections"]', { timeout: 180000 });
    await installDragLog(page);

    // B1: the default list and a real drag.
    const firstIds = await activeIds(page);
    const firstPalette = await paletteIds(page);
    console.log(`value:builder:B1:cards:${firstIds.length}`);
    console.log(`value:builder:B1:palette:${firstPalette.join(',')}`);
    const beforeShot = artifactPath(outDir, 'builder-check-p4-before.png');
    await builderCard(page).screenshot({ path: beforeShot });
    screenshots.push(path.basename(beforeShot));

    // KB2: a pointer drag that releases outside the active column changes nothing.
    await dragOnto(page, '[data-testid="section-card"][data-section-id="read-the-article"]', '[data-testid="available-sections"]', 'KB2');
    await page.waitForTimeout(300);
    const afterOutside = await activeIds(page);
    await printDragLog(page, 'KB2');
    control('KB2', afterOutside.join(',') !== firstIds.join(','));

    await dragOnto(page, '[data-testid="section-card"][data-section-id="read-the-article"]', '[data-testid="section-card"][data-section-id="before-you-read"]', 'B1');
    await printDragLog(page, 'B1');
    const draggedIds = ['read-the-article', ...firstIds.filter((id) => id !== 'read-the-article')];
    const draggedOk = await waitForOrder(page, draggedIds);
    const afterShot = artifactPath(outDir, 'builder-check-p4-after.png');
    await builderCard(page).screenshot({ path: afterShot });
    screenshots.push(path.basename(afterShot));
    check('B1', firstIds.length === 13 && firstIds.join(',') === DEFAULT_IDS.join(',')
      && firstPalette.join(',') === 'crossword,word-search' && draggedOk);

    // B2: the preview shows the unsaved order.
    await page.getByRole('button', { name: 'Show Preview' }).click();
    const previewFrame = page.frameLocator('iframe[title="Lesson Preview"]');
    let previewTitles = [];
    try {
      await previewFrame.locator('h2.section-title').first().waitFor({ timeout: 120000 });
      previewTitles = (await previewFrame.locator('h2.section-title').allTextContents())
        .map((text) => text.replace(/\s+/g, ' ').trim());
    } catch {
      previewTitles = [];
    }
    console.log(`value:builder:B2:preview_titles:${previewTitles.length}`);
    console.log(`value:builder:B2:preview_first_title:${previewTitles[0] || 'none'}`);
    await page.locator('div.fixed.inset-0').getByRole('button').first().click();
    await page.waitForSelector('iframe[title="Lesson Preview"]', { state: 'detached', timeout: 30000 });
    check('B2', previewTitles.length > 0 && previewTitles[0] === builderLabel('read-the-article'));

    // B3: the second tab shows the saved file, so the first tab keeps its own change.
    const second = await browser.newPage();
    watch(second);
    await second.goto(editorUrl, { waitUntil: 'domcontentloaded' });
    await second.waitForSelector('[data-testid="active-sections"]', { timeout: 180000 });
    const secondIds = await activeIds(second);
    console.log(`value:builder:B3:second_tab_cards:${secondIds.length}`);
    control('KB1', secondIds.join(',') === draggedIds.join(','));
    await second.close();

    const saveStatus = await saveLesson(page);
    const savedOrder = readLessonFile(root).section_order;
    console.log(`value:builder:B3:saved_order:${(savedOrder || []).join(',')}`);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="active-sections"]', { timeout: 180000 });
    await installDragLog(page);
    const reloadedOk = await waitForOrder(page, draggedIds);
    check('B3', saveStatus === 200 && Array.isArray(savedOrder) && savedOrder.join(',') === draggedIds.join(',') && reloadedOk);

    // B4: the palette, the trash, and the compiled book.
    await dragOnto(page, '[data-testid="palette-item"][data-section-id="crossword"]', '[data-testid="section-card"][data-section-id="comprehension-check"]', 'B4a');
    await printDragLog(page, 'B4a');
    await dragOnto(page, '[data-testid="palette-item"][data-section-id="word-search"]', '[data-testid="active-drop-end"]', 'B4b');
    await printDragLog(page, 'B4b');
    await page.locator('[data-testid="section-card"][data-section-id="lesson-reflection"] button[aria-label^="Remove"]').click();
    const built = draggedIds.filter((id) => id !== 'lesson-reflection');
    const builtAt = built.indexOf('comprehension-check');
    built.splice(builtAt, 0, 'crossword');
    built.push('word-search');
    const builtOk = await waitForOrder(page, built);
    const status4 = await saveLesson(page);
    const savedBuilt = readLessonFile(root).section_order;
    console.log(`value:builder:B4:saved_order:${(savedBuilt || []).join(',')}`);
    const compiled = await inspectCompiled(browser, await compileProject(baseUrl));
    const expectedTitles = built.map((id) => titleOf(id));
    console.log(`value:builder:B4:compiled_titles:${compiled.headers.length}`);
    console.log(`value:builder:B4:crossword_tables:${compiled.crossword_tables} crossword_clues:${compiled.crossword_clues}`);
    console.log(`value:builder:B4:word_search_tables:${compiled.word_search_tables} word_search_rows:${compiled.word_search_rows} word_search_cells:${compiled.word_search_cells}`);
    check('B4', builtOk && status4 === 200 && Array.isArray(savedBuilt) && savedBuilt.join(',') === built.join(',')
      && compiled.headers.join('|') === expectedTitles.join('|')
      && !compiled.headers.includes(titleOf('lesson-reflection'))
      && compiled.crossword_tables === 1 && compiled.crossword_clues > 0
      && compiled.word_search_tables === 1 && compiled.word_search_rows === 15 && compiled.word_search_cells === 15);

    // B5: the print check of the saved lesson.
    const printExit = runPrintCheck(baseUrl, root, paged, out);
    values.print_check_exit = printExit;
    console.log(`value:builder:B5:print_check_exit:${printExit}`);
    check('B5', printExit === 0);

    // B6: the reset.
    const exportA = await exportHtml(baseUrl);
    values.export_a_length = exportA.length;
    values.export_a_sha = exportA.sha;
    console.log(`value:builder:B7:export_a_length:${exportA.length}`);
    console.log(`value:builder:B7:export_a_sha:${exportA.sha}`);
    await page.getByRole('button', { name: 'Reset to default' }).click();
    const resetOk = await waitForOrder(page, DEFAULT_IDS);
    const status6 = await saveLesson(page);
    const afterReset = readLessonFile(root);
    const resetCompiled = await inspectCompiled(browser, await compileProject(baseUrl));
    const defaultTitles = DEFAULT_IDS.map((id) => titleOf(id));
    console.log(`value:builder:B6:has_section_order:${'section_order' in afterReset}`);
    console.log(`value:builder:B6:compiled_titles:${resetCompiled.headers.length}`);
    check('B6', resetOk && status6 === 200 && !('section_order' in afterReset)
      && resetCompiled.headers.join('|') === defaultTitles.join('|'));

    // B7: the export ignores the section order.
    const exportB = await exportHtml(baseUrl);
    values.export_b_length = exportB.length;
    values.export_b_sha = exportB.sha;
    console.log(`value:builder:B7:export_b_length:${exportB.length}`);
    console.log(`value:builder:B7:export_b_sha:${exportB.sha}`);
    check('B7', exportA.length === exportB.length && exportA.sha === exportB.sha);

    // KB3: a title change gives a different export, and a second save restores it.
    const current = readLessonFile(root);
    await putLesson(baseUrl, { ...current, lesson_title: `${current.lesson_title} Changed` });
    const exportC = await exportHtml(baseUrl);
    await putLesson(baseUrl, current);
    const exportD = await exportHtml(baseUrl);
    console.log(`value:builder:KB3:export_c_differs:${exportC.sha !== exportB.sha}`);
    console.log(`value:builder:KB3:export_d_restored:${exportD.sha === exportB.sha}`);
    control('KB3', exportC.sha === exportB.sha);
    values.export_c_sha = exportC.sha;
    values.export_d_sha = exportD.sha;
  } catch (error) {
    console.log(`value:builder:error:${error instanceof Error ? error.message : String(error)}`);
    failures++;
  } finally {
    try {
      await browser.close();
    } catch (error) {
      console.log(`value:builder:browser_close_error:${error instanceof Error ? error.message : String(error)}`);
    }
    fs.rmSync(projectDir, { recursive: true, force: true });
  }

  const summary = {
    checks,
    controls,
    values,
    screenshots,
    builder_checks_failed: failures,
    builder_controls_failed_as_expected: controlsOk,
    print_check_exit: values.print_check_exit ?? null,
    page_errors: pageErrors.length,
    react_warnings: reactWarnings.length,
    console_errors: consoleErrors.length,
  };
  const summaryFile = artifactPath(outDir, 'builder-check-p4-summary.json');
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
  console.log(`summary:${summaryFile}`);
  console.log(`builder_checks_failed:${failures}`);
  console.log(`builder_controls_failed_as_expected:${controlsOk}`);
  console.log(`page_errors:${pageErrors.length}`);
  console.log(`react_warnings:${reactWarnings.length}`);
  console.log(`console_errors:${consoleErrors.length}`);
  if (failures || pageErrors.length > 0 || reactWarnings.length > 0) process.exitCode = 1;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; });
