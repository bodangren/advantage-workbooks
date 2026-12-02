// @vitest-environment node

type GridRun = { number: number; word: string };

function isLetterCell(cell: string): boolean {
  return cell !== '';
}

function gridSizeOf(grid: string[][]): { rows: number; cols: number } {
  const rows = grid.length;
  let cols = 0;
  for (const row of grid) {
    if (row.length > cols) {
      cols = row.length;
    }
  }
  return { rows, cols };
}

function letterAt(grid: string[][], r: number, c: number): boolean {
  if (r < 0 || c < 0 || r >= grid.length) {
    return false;
  }
  if (c >= grid[r].length) {
    return false;
  }
  return isLetterCell(grid[r][c]);
}

function readRuns(grid: string[][]): { across: GridRun[]; down: GridRun[] } {
  const numbers = new Map<string, number>();
  let next = 1;
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (!letterAt(grid, r, c)) {
        continue;
      }
      const startsAcross = !letterAt(grid, r, c - 1) && letterAt(grid, r, c + 1);
      const startsDown = !letterAt(grid, r - 1, c) && letterAt(grid, r + 1, c);
      if (startsAcross || startsDown) {
        numbers.set(r + ',' + c, next);
        next += 1;
      }
    }
  }
  const across: GridRun[] = [];
  const down: GridRun[] = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (!letterAt(grid, r, c)) {
        continue;
      }
      if (!letterAt(grid, r, c - 1) && letterAt(grid, r, c + 1)) {
        let word = '';
        let cc = c;
        while (letterAt(grid, r, cc)) {
          word += grid[r][cc];
          cc += 1;
        }
        const n = numbers.get(r + ',' + c);
        if (n !== undefined) {
          across.push({ number: n, word });
        }
      }
      if (!letterAt(grid, r - 1, c) && letterAt(grid, r + 1, c)) {
        let word = '';
        let rr = r;
        while (letterAt(grid, rr, c)) {
          word += grid[rr][c];
          rr += 1;
        }
        const n = numbers.get(r + ',' + c);
        if (n !== undefined) {
          down.push({ number: n, word });
        }
      }
    }
  }
  across.sort((a, b) => a.number - b.number);
  down.sort((a, b) => a.number - b.number);
  return { across, down };
}

function letterGroups(grid: string[][]): number {
  const seen = new Set<string>();
  let groups = 0;
  const visit = (sr: number, sc: number): void => {
    const stack: Array<[number, number]> = [[sr, sc]];
    seen.add(sr + ',' + sc);
    while (stack.length > 0) {
      const cur = stack.pop();
      if (cur === undefined) {
        continue;
      }
      const [r, c] = cur;
      const neighbours: Array<[number, number]> = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];
      for (const [nr, nc] of neighbours) {
        const key = nr + ',' + nc;
        if (!seen.has(key) && letterAt(grid, nr, nc)) {
          seen.add(key);
          stack.push([nr, nc]);
        }
      }
    }
  };
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (letterAt(grid, r, c) && !seen.has(r + ',' + c)) {
        groups += 1;
        visit(r, c);
      }
    }
  }
  return groups;
}

function isTight(grid: string[][]): boolean {
  if (grid.length === 0) {
    return true;
  }
  const { cols } = gridSizeOf(grid);
  if (cols === 0) {
    return false;
  }
  let firstRow = false;
  for (const cell of grid[0]) {
    if (isLetterCell(cell)) {
      firstRow = true;
    }
  }
  let lastRow = false;
  for (const cell of grid[grid.length - 1]) {
    if (isLetterCell(cell)) {
      lastRow = true;
    }
  }
  let firstCol = false;
  let lastCol = false;
  for (let r = 0; r < grid.length; r += 1) {
    if (letterAt(grid, r, 0)) {
      firstCol = true;
    }
    if (letterAt(grid, r, grid[r].length - 1)) {
      lastCol = true;
    }
  }
  return firstRow && lastRow && firstCol && lastCol;
}

function findForward(grid: string[][], word: string): boolean {
  if (word.length === 0) {
    return false;
  }
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r].join('');
    if (row.indexOf(word) >= 0) {
      return true;
    }
  }
  const { cols } = gridSizeOf(grid);
  for (let c = 0; c < cols; c += 1) {
    let col = '';
    for (let r = 0; r < grid.length; r += 1) {
      col += c < grid[r].length ? grid[r][c] : '';
    }
    if (col.indexOf(word) >= 0) {
      return true;
    }
  }
  return false;
}

export { readRuns, letterGroups, isTight, findForward };
export type { GridRun };
