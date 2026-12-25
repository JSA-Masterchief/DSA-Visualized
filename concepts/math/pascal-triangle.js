// Pascal's triangle, built row by row. The ends of every row are 1, and each value in between is the sum of the two
// values above it (up-left and up-right). Each row is built only from the row before, so one pass fills the grid.
export default {
  viz: 'grid',
  input: { kind: 'number', value: 6, range: [1, 12],
    presets: { 'One row: just the top 1': 1, 'Five rows: row 4 is 1 4 6 4 1': 5, 'Twelve rows: the values grow fast': 12 } },
  legend: [{ cls: 'cur', label: 'cell being filled' }, { cls: 'cmp', label: 'the two cells above it' }, { cls: 'done', label: 'finished rows' }],
  code: {
    cpp: `
vector<vector<long long>> pascal(int rows) {
  vector<vector<long long>> tri;                           // @init
  for (int r = 0; r < rows; r++) {                         // @row
    vector<long long> line(r + 1, 1);                      // @edges
    for (int c = 1; c < r; c++)                            // @cell
      line[c] = tri[r - 1][c - 1] + tri[r - 1][c];         // @sum
    tri.push_back(line);                                   // @built
  }
  return tri;                                              // @end
}`,
    py: `
def pascal(rows):
    tri = []                                               # @init
    for r in range(rows):                                  # @row
        line = [1] * (r + 1)                               # @edges
        for c in range(1, r):                              # @cell
            line[c] = tri[r - 1][c - 1] + tri[r - 1][c]    # @sum
        tri.append(line)                                   # @built
    return tri                                             # @end`,
    js: `
function pascal(rows) {
  const tri = [];                                          // @init
  for (let r = 0; r < rows; r++) {                         // @row
    const line = new Array(r + 1).fill(1);                 // @edges
    for (let c = 1; c < r; c++)                            // @cell
      line[c] = tri[r - 1][c - 1] + tri[r - 1][c];         // @sum
    tri.push(line);                                        // @built
  }
  return tri;                                              // @end
}`,
  },
  *run(rows) {
    const N = rows;
    const cells = Array.from({ length: N }, () => Array(N).fill(null));
    const key = (r, c) => `${r},${c}`;
    const finished = [];
    const frame = (at, say, { cur = [], cmp = [], arrows = [], note = '', vars = {} } = {}) => ({
      at, say,
      cells: cells.map(row => row.slice()),
      rowHead: cells.map((_, r) => String(r)),
      mark: { cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), done: finished.slice() },
      arrows,
      note,
      vars: { rows: N, ...vars },
    });
    yield frame('init', 'Row 0 is a single 1. Every later row starts and ends with 1, and each middle value is the sum of the two above it.');
    for (let r = 0; r < N; r++) {
      for (let c = 0; c <= r; c++) {
        if (c === 0 || c === r) {
          cells[r][c] = 1;
          yield frame(r === 0 ? 'init' : 'edges', `The first and last value of row ${r} are always 1.`, { cur: [[r, c]], vars: { row: r, col: c, value: 1 } });
          continue;
        }
        const a = cells[r - 1][c - 1], b = cells[r - 1][c];
        cells[r][c] = a + b;
        yield frame('cell', `${a} + ${b} = ${a + b}: the two values above cell (${r}, ${c}) add up to it.`, {
          cur: [[r, c]], cmp: [[r - 1, c - 1], [r - 1, c]],
          arrows: [[r - 1, c - 1, r, c], [r - 1, c, r, c]],
          vars: { row: r, col: c, value: a + b },
        });
      }
      for (let c = 0; c <= r; c++) finished.push(key(r, c));
      const sum = cells[r].reduce((s, x) => s + (x || 0), 0);
      yield frame('built', `Row ${r} is complete. Its values add up to ${sum}, which is 2^${r} = ${2 ** r}.`, { note: `row ${r} sums to ${sum}`, vars: { row: r, 'row sum': sum } });
    }
    yield frame('end', `${N} row${N === 1 ? '' : 's'} built. Each value is a binomial coefficient: row r, position c is "r choose c".`, { vars: { rows: N } });
  },
  test(rows, frames) {
    const cells = frames[frames.length - 1].cells;
    for (let r = 0; r < rows; r++) for (let c = 0; c <= r; c++) {
      let want = 1;
      for (let i = 0; i < c; i++) want = (want * (r - i)) / (i + 1);
      if (cells[r][c] !== want) return `cell (${r}, ${c}) should be ${want}, got ${cells[r][c]}`;
    }
  },
};
