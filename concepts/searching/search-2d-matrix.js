// Search a matrix whose rows and columns are both sorted, with a staircase walk that starts at the top-right corner.
// The corner is the biggest value in its row and the smallest in its column. If it is too big, the whole column is
// too big, so move left. If it is too small, the whole row is too small, so move down. Each step throws away a row
// or a column, so the walk takes at most rows + columns steps.
const fmtRows = g => g.map(r => r.join(' ')).join(' / ');

function parseMatrix(text) {
  const [body, t] = text.split('|');
  if (t === undefined || !t.trim()) throw new Error('Write the rows separated by /, then | and the target: 1 4 7 / 2 5 8 | 5');
  const grid = body.split('/').map(r => r.split(/[\s,]+/).filter(Boolean).map(Number));
  if (!grid.length || grid.some(r => !r.length || r.some(x => !Number.isFinite(x)))) throw new Error('Use numbers in rows separated by /, like 1 4 7 / 2 5 8.');
  if (grid.length > 8 || grid[0].length > 8) throw new Error('Use a grid of 8 rows and 8 columns at most.');
  const C = grid[0].length;
  if (grid.some(r => r.length !== C)) throw new Error('Every row needs the same number of values.');
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C && grid[r][c] > grid[r][c + 1]) throw new Error('Each row must go up from left to right.');
    if (r + 1 < grid.length && grid[r][c] > grid[r + 1][c]) throw new Error('Each column must go up from top to bottom.');
  }
  const target = Number(t.trim());
  if (!Number.isFinite(target)) throw new Error('The target after | must be a number.');
  return { grid, target };
}

export default {
  viz: 'grid',
  input: {
    kind: 'grid', size: [1, 8],
    value: { grid: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 5 },
    parse: parseMatrix,
    format: v => fmtRows(v.grid) + ' | ' + v.target,
    random: (n, rnd) => {
      const R = rnd(2, Math.max(2, Math.min(7, n))), C = rnd(2, Math.max(2, Math.min(7, n)));
      const g = [];
      for (let r = 0; r < R; r++) {
        g.push([]);
        for (let c = 0; c < C; c++) {
          const up = r ? g[r - 1][c] : 0, left = c ? g[r][c - 1] : 0;
          g[r].push(Math.max(up, left) + rnd(1, 5));
        }
      }
      const flat = g.flat();
      return { grid: g, target: Math.random() < 0.8 ? flat[rnd(0, flat.length - 1)] : rnd(1, 99) };
    },
    presets: {
      'Found at the top-right corner (one look)': { grid: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 15 },
      'Missing: the walk leaves the grid': { grid: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 20 },
      'Found in the bottom-left corner (long walk)': { grid: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 18 },
    },
  },
  legend: [
    { cls: 'cur', label: 'where the walk is' },
    { cls: 'visited', label: 'cells the walk has looked at' },
    { cls: 'dim', label: 'ruled out' },
    { cls: 'done', label: 'found' },
  ],
  code: {
    cpp: `
// Invariant: the target can only be in rows r and below, and in columns c and left. Everything else is ruled out.
// Start at the top-right corner, where one comparison rules out a whole row or a whole column.
// Each step removes a row or a column, so the walk takes at most rows + columns looks.
bool searchMatrix(const vector<vector<int>>& m, int target) {
  if (m.empty() || m[0].empty()) return false;        // nothing to search
  int r = 0, c = m[0].size() - 1;                     // @start
  while (r < (int)m.size() && c >= 0) {               // @loop
    int v = m[r][c];                                  // @look
    if (v == target) return true;                     // @found
    // too big: the column is out, move left. Too small: the row is out, move down.
    if (v > target) c--;                              // @left
    else r++;                                         // @down
  }
  return false;                                       // @missing
}`,
    py: `
# Invariant: the target can only be in rows r and below, and in columns c and left. Everything else is ruled out.
# Start at the top-right corner, where one comparison rules out a whole row or a whole column.
# Each step removes a row or a column, so the walk takes at most rows + columns looks.
def search_matrix(m, target):
    if not m or not m[0]:
        return False                                  # nothing to search
    r, c = 0, len(m[0]) - 1                           # @start
    while r < len(m) and c >= 0:                      # @loop
        v = m[r][c]                                   # @look
        if v == target:                               # @found
            return True
        # too big: the column is out, move left. Too small: the row is out, move down.
        if v > target:
            c -= 1                                    # @left
        else:
            r += 1                                    # @down
    return False                                      # @missing`,
    js: `
// Invariant: the target can only be in rows r and below, and in columns c and left. Everything else is ruled out.
// Start at the top-right corner, where one comparison rules out a whole row or a whole column.
// Each step removes a row or a column, so the walk takes at most rows + columns looks.
function searchMatrix(m, target) {
  if (!m.length || !m[0].length) return false;        // nothing to search
  let r = 0, c = m[0].length - 1;                     // @start
  while (r < m.length && c >= 0) {                    // @loop
    const v = m[r][c];                                // @look
    if (v === target) return true;                    // @found
    // too big: the column is out, move left. Too small: the row is out, move down.
    if (v > target) c--;                              // @left
    else r++;                                         // @down
  }
  return false;                                       // @missing
}`,
  },
  *run({ grid, target }) {
    const R = grid.length, C = grid[0].length;
    let r = 0, c = C - 1, steps = 0;
    const trail = [], arrows = [];
    const key = (i, j) => `${i},${j}`;
    const frame = (at, say, { cur = null, done = [], vars = {}, found = null } = {}) => {
      const inside = (i, j) => r < R && c >= 0 && i >= r && j <= c;
      const visited = trail.filter(k => k !== (cur && key(...cur)));
      const dim = [];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const k = key(i, j);
        if (!inside(i, j) && !visited.includes(k) && !done.includes(k)) dim.push(k);
      }
      return {
        at, say, cells: grid, note: `target = ${target}`,
        mark: { dim, visited, cur: cur ? [key(...cur)] : [], done },
        arrows: arrows.map(a => [...a]),
        vars: { row: r, col: c, steps, found: found === null ? '-' : found, ...vars },
      };
    };
    trail.push(key(r, c));
    yield frame('start', `Start at the top-right corner, ${grid[r][c]}. Its row holds smaller values to the left, and its column holds bigger values below.`, { cur: [r, c] });
    while (r < R && c >= 0) {
      const v = grid[r][c];
      steps++;
      yield frame('look', `Look at ${v} at row ${r}, column ${c}. Compare it with ${target}.`, { cur: [r, c] });
      if (v === target) {
        yield frame('found', `${v} is the target, at row ${r}, column ${c}. Found after ${steps} look${steps > 1 ? 's' : ''}.`,
          { cur: [r, c], done: [key(r, c)], found: true });
        return;
      }
      if (v > target) {
        const from = [r, c];
        c--;
        if (c >= 0) { arrows.push([from[0], from[1], r, c]); trail.push(key(r, c)); }
        yield frame('left', `${v} > ${target}: every value below it in its column is bigger too, so that column is out. Move left.`, { cur: c >= 0 ? [r, c] : null });
      } else {
        const from = [r, c];
        r++;
        if (r < R) { arrows.push([from[0], from[1], r, c]); trail.push(key(r, c)); }
        yield frame('down', `${v} < ${target}: every value to its left in its row is smaller too, so that row is out. Move down.`, { cur: r < R ? [r, c] : null });
      }
    }
    yield frame('missing', `The walk left the grid, so ${target} is not in the matrix. Return false after ${steps} look${steps > 1 ? 's' : ''}.`, { found: false });
  },
  test({ grid, target }, frames) {
    const last = frames[frames.length - 1];
    const want = grid.flat().includes(target);
    if (last.vars.found !== want) return `expected found = ${want}, got ${last.vars.found}`;
    if (want && grid[last.vars.row][last.vars.col] !== target) return `the cell at (${last.vars.row}, ${last.vars.col}) is not the target`;
  },
};
