// Rotate a square matrix 90 degrees clockwise in place. Rotating is two simple steps: transpose the matrix (swap each
// cell with its mirror across the main diagonal), then reverse every row. Each step touches each cell once, so the
// whole rotation needs no second matrix.
const parse = text => {
  const g = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
  if (g.some(r => r.length !== g.length)) throw new Error('A rotation needs a square grid: the same number of rows and columns, like 1 2 / 3 4.');
  if (g.some(r => r.some(x => !Number.isFinite(x)))) throw new Error('Use numbers only, like 1 2 3 / 4 5 6 / 7 8 9.');
  if (g.length > 6) throw new Error('Keep the grid to 6 by 6 or smaller.');
  return g;
};

export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
    parse,
    random: (n, rnd) => {
      const size = rnd(2, 4);
      return Array.from({ length: size }, () => Array.from({ length: size }, () => rnd(1, 99)));
    },
    presets: {
      'Size 1 (nothing moves)': [[5]],
      'Size 2': [[1, 2], [3, 4]],
      'Size 4': [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]],
    },
  },
  legend: [
    { cls: 'pivot', label: 'the diagonal (stays put)' },
    { cls: 'cmp', label: 'mirror pair being compared' },
    { cls: 'swap', label: 'swapping' },
    { cls: 'cur', label: 'row being reversed' },
    { cls: 'done', label: 'finished' },
  ],
  code: {
    cpp: `
void rotate(vector<vector<int>>& m) {
  int n = m.size();                                    // @init
  for (int i = 0; i < n; i++)                          // @diag
    for (int j = i + 1; j < n; j++)                    // @pair
      swap(m[i][j], m[j][i]);                          // @swap
  for (auto& row : m)                                  // @flip
    reverse(row.begin(), row.end());
}                                                      // @end`,
    py: `
def rotate(m):
    n = len(m)                                         # @init
    for i in range(n):                                 # @diag
        for j in range(i + 1, n):                      # @pair
            m[i][j], m[j][i] = m[j][i], m[i][j]        # @swap
    for row in m:                                      # @flip
        row.reverse()
    return m                                           # @end`,
    js: `
function rotate(m) {
  const n = m.length;                                  // @init
  for (let i = 0; i < n; i++)                          // @diag
    for (let j = i + 1; j < n; j++)                    // @pair
      [m[i][j], m[j][i]] = [m[j][i], m[i][j]];         // @swap
  for (const row of m) row.reverse();                  // @flip
  return m;                                            // @end
}`,
  },
  *run(input) {
    const m = input.map(r => r.slice());
    const n = m.length;
    const key = (r, c) => `${r},${c}`;
    const diag = [], done = [];
    for (let i = 0; i < n; i++) diag.push(key(i, i));
    const f = (at, say, { cmp = [], swap = [], cur = [], doneRows = [] } = {}, vars = {}) => ({
      at, say,
      cells: m.map(r => r.slice()),
      mark: { pivot: diag, cmp, swap, cur, done: [...done, ...doneRows] },
      vars: { size: `${n}×${n}`, ...vars },
    });
    yield f('init', `A ${n}×${n} grid. Step 1: swap each cell with its mirror across the diagonal. Step 2: reverse each row.`);
    for (let i = 0; i < n; i++) {
      yield f('diag', `Row ${i}: the cells right of the diagonal swap with the cells below it.`, { cur: [key(i, i)] }, { row: i });
      for (let j = i + 1; j < n; j++) {
        const a = m[i][j], b = m[j][i];
        yield f('pair', `(${i},${j}) holds ${a} and its mirror (${j},${i}) holds ${b}. They trade places.`, { cmp: [key(i, j), key(j, i)] }, { row: i, col: j });
        [m[i][j], m[j][i]] = [m[j][i], m[i][j]];
        yield f('swap', `${b} moves up to (${i},${j}) and ${a} moves down to (${j},${i}).`, { swap: [key(i, j), key(j, i)] }, { row: i, col: j });
      }
    }
    yield f('flip', 'The matrix is transposed. Step 2: reverse each row, working from the outside in.', {}, { step: 2 });
    for (let r = 0; r < n; r++) {
      let l = 0, rr = n - 1;
      const rowCells = Array.from({ length: n }, (_, c) => key(r, c));
      yield f('flip', `Reverse row ${r}: its first and last values trade places, then the next pair in.`, { cur: rowCells, doneRows: [] }, { row: r });
      while (l < rr) {
        [m[r][l], m[r][rr]] = [m[r][rr], m[r][l]];
        yield f('flip', `Swap (${r},${l}) and (${r},${rr}).`, { swap: [key(r, l), key(r, rr)], cur: rowCells }, { row: r });
        l++; rr--;
      }
      for (let c = 0; c < n; c++) done.push(key(r, c));
    }
    yield f('end', `Rotated 90° clockwise. The first row of the answer is the old first column read from the bottom up.`);
  },
  test(input, frames) {
    const n = input.length;
    const want = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => input[n - 1 - c][r]));
    const got = frames[frames.length - 1].cells;
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`;
  },
};
