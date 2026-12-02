/**
 * DOM helpers of the Phase 3 tests (track advanced_layout_component_customization_20260408).
 * The tests read sections through the DOM. A title comes from a heading element, a number from
 * the section icon text, never from a word or a digit somewhere in the page.
 */

/** Parse an HTML string into a document. */
export function parseDoc(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

/** Collapse the white space of a text and trim it. */
export function clean(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** One section header of a lesson: the title text and the number in the icon. */
export type SectionHeader = { title: string; number: number };

/**
 * Read the numbered section headers inside the lesson container, in document order.
 * @param html The rendered lesson.
 * @returns One entry per `.section-header` that holds a `h2.section-title` and a `.section-icon`.
 */
export function sectionHeaders(html: string): SectionHeader[] {
  const doc = parseDoc(html);
  const headers: SectionHeader[] = [];
  for (const header of Array.from(doc.querySelectorAll('.workbook-container .section-header'))) {
    const title = header.querySelector('h2.section-title');
    const icon = header.querySelector('.section-icon');
    if (!title || !icon) continue;
    headers.push({ title: clean(title.textContent), number: Number.parseInt(clean(icon.textContent), 10) });
  }
  return headers;
}

/** The titles of the section headers, in document order. */
export function sectionTitles(html: string): string[] {
  return sectionHeaders(html).map((header) => header.title);
}

/** The numbers of the section icons, in document order. */
export function sectionNumbers(html: string): number[] {
  return sectionHeaders(html).map((header) => header.number);
}

/** The segments of one rendered lesson, cut at the anchors. */
export type Anchors = {
  /** The count of `</header>` tags. */
  headerEnds: number;
  /** The count of end-page starts: the `<!-- Answer Key -->` comment when it exists, else the `<!-- Translation` comment. */
  endStarts: number;
  /** The count of `<!-- Translation` comments. */
  translations: number;
  /** From the start to the end of the lesson header. */
  head: string;
  /** From the lesson header to the first end page: the numbered sections. */
  middle: string;
  /** The answer key page, or an empty string. */
  key: string;
  /** From the `<!-- Translation` comment to the end. */
  translation: string;
};

function countOf(html: string, needle: string): number {
  return html.split(needle).length - 1;
}

/**
 * Cut a rendered lesson into head, middle, key, and translation.
 * @param html The output of `renderLessonTemplate`.
 * @returns The segments and the anchor counts.
 */
export function splitAnchors(html: string): Anchors {
  const headerEnd = html.indexOf('</header>');
  const keyAt = html.indexOf('<!-- Answer Key -->');
  const translationAt = html.indexOf('<!-- Translation');
  const endAt = keyAt >= 0 ? keyAt : translationAt;
  return {
    headerEnds: countOf(html, '</header>'),
    endStarts: keyAt >= 0 ? countOf(html, '<!-- Answer Key -->') : countOf(html, '<!-- Translation'),
    translations: countOf(html, '<!-- Translation'),
    head: html.slice(0, headerEnd + '</header>'.length),
    middle: html.slice(headerEnd + '</header>'.length, endAt),
    key: keyAt >= 0 ? html.slice(keyAt, translationAt) : '',
    translation: html.slice(translationAt),
  };
}

/** The line breaks that start a text. The indent of the first block stays with the block. */
export function leadingSpace(text: string): string {
  return /^[\r\n]*/.exec(text)?.[0] ?? '';
}

const ICON_DIGIT = /(<[a-z]+[^>]*class="[^"]*\bsection-icon\b[^"]*"[^>]*>)\s*\d+\s*(<)/g;

/**
 * Set the number of every section icon in a block of HTML.
 * @param block The HTML of one or more sections.
 * @param slot The number to write.
 * @returns The block with the new number.
 */
export function renumber(block: string, slot: number): string {
  return block.replace(ICON_DIGIT, `$1${slot}$2`);
}

/** One cell of a grid table. */
export type Cell = { row: number; col: number; black: boolean; text: string };

/**
 * Read the cells of a grid table.
 * @param table The table element.
 * @returns The cells in row order, with the `black` flag and the trimmed text.
 */
export function readCells(table: Element): Cell[] {
  const cells: Cell[] = [];
  Array.from(table.querySelectorAll('tr')).forEach((tr, row) => {
    Array.from(tr.querySelectorAll('td')).forEach((td, col) => {
      cells.push({ row, col, black: td.classList.contains('black'), text: clean(td.textContent) });
    });
  });
  return cells;
}

/**
 * The white cells that hold anything other than digits.
 * @param cells The cells of a crossword table.
 * @returns The cells with a letter or other text in a white cell.
 */
export function whiteCellsWithLetters(cells: Cell[]): Cell[] {
  return cells.filter((cell) => !cell.black && !/^\d*$/.test(cell.text));
}

/**
 * An independent copy of the numbering rule of the crossword (P2-D4). A cell that starts an
 * across entry or a down entry takes the next number, scanned row by row. A cell that starts both
 * entries shares one number.
 * @param grid The rows of the grid. An empty string is an empty cell.
 * @returns The number of each start cell, keyed `row,col`.
 */
export function numberedCells(grid: string[][]): Map<string, number> {
  const numbers = new Map<string, number>();
  let next = 1;
  const letter = (r: number, c: number): boolean => r >= 0 && c >= 0 && r < grid.length && c < grid[r].length && grid[r][c] !== '';
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (!letter(r, c)) continue;
      const startsAcross = !letter(r, c - 1) && letter(r, c + 1);
      const startsDown = !letter(r - 1, c) && letter(r + 1, c);
      if (startsAcross || startsDown) {
        numbers.set(`${r},${c}`, next);
        next += 1;
      }
    }
  }
  return numbers;
}

/** A clue as the page prints it: the number and the text. */
export type PrintedClue = { number: number; clue: string };

/**
 * Read the clue items of one list. Each clue is one `li`. The number leads the text, and a dot or a bracket may follow it.
 * @param doc The document.
 * @param selector The class selector of the list.
 * @returns The clues in order, or an empty array when the list is absent.
 */
export function readClues(doc: Document, selector: string): PrintedClue[] {
  return Array.from(doc.querySelectorAll(`${selector} li`)).map((li) => {
    const match = /^\s*(\d+)[.)]?\s*([\s\S]*?)\s*$/.exec(li.textContent ?? '');
    return { number: match ? Number.parseInt(match[1], 10) : Number.NaN, clue: match ? match[2] : (li.textContent ?? '') };
  });
}
