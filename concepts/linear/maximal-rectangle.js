// Maximal rectangle: in a grid of 0s and 1s, find the largest rectangle made only of 1s. Treat each row as the floor of
// a histogram: heights[c] counts the 1s stacked in column c, ending at this row. The best rectangle with its bottom
// edge on this row is the largest rectangle in that histogram, which a monotonic stack finds in one pass. Do that for
// every row and keep the best.

function parse(text) {
  const rows = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
  if (rows.length > 8 || rows[0].length > 10) throw new Error('Keep the grid to 8 rows and 10 columns or fewer.');
  if (rows.some(r => r.length !== rows[0].length || r.some(x => x !== 0 && x !== 1))) {
    throw new Error('Every row needs the same number of 0s and 1s, like 1 0 1 / 1 1 1.');
  }
  return rows;
}

function random(n, rnd) {
  const R = Math.min(5, Math.max(3, n)), C = rnd(3, 6);
  return Array.from({ length: R }, () => Array.from({ length: C }, () => (Math.random() < 0.6 ? 1 : 0)));
}

export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]], parse, random,
    presets: {
      'All ones (the whole grid)': [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      'No ones (nothing to find)': [[0, 0], [0, 0]],
      'A staircase (the best is a 2 by 2 square)': [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
    },
  },
  legend: [{ cls: 'cur', label: 'column being read, or the current row' }, { cls: 'cmp', label: 'rectangle being tested' },
    { cls: 'done', label: 'best rectangle so far' }, { cls: 'frontier', label: 'histogram stack' }],
  code: {
    cpp: `
int maximalRectangle(const vector<vector<int>>& grid) {
  int cols = grid[0].size(), best = 0;
  vector<int> h(cols, 0);                               // column heights, ending at this row
  for (const auto& row : grid) {                        // @row
    for (int c = 0; c < cols; c++) {                    // @heights
      h[c] = row[c] == 1 ? h[c] + 1 : 0;
    }
    stack<int> st;                                      // indices, heights rising upwards
    for (int i = 0; i <= cols; i++) {                   // @scan
      int cur = i == cols ? 0 : h[i];                   // a 0 at the end empties the stack
      while (!st.empty() && h[st.top()] >= cur) {       // @pop
        int top = st.top();
        st.pop();
        int left = st.empty() ? 0 : st.top() + 1;
        best = max(best, h[top] * (i - left));          // @area
      }
      st.push(i);
    }
  }
  return best;                                          // @end
}`,
    py: `
def maximal_rectangle(grid):
    cols = len(grid[0])
    h = [0] * cols                                      # column heights, ending at this row
    best = 0
    for row in grid:                                    # @row
        for c in range(cols):                           # @heights
            h[c] = h[c] + 1 if row[c] == 1 else 0
        st = []                                         # indices, heights rising upwards
        for i in range(cols + 1):                       # @scan
            cur = 0 if i == cols else h[i]              # a 0 at the end empties the stack
            while st and h[st[-1]] >= cur:              # @pop
                top = st.pop()
                left = st[-1] + 1 if st else 0
                best = max(best, h[top] * (i - left))   # @area
            st.append(i)
    return best                                         # @end`,
    js: `
function maximalRectangle(grid) {
  const cols = grid[0].length, h = new Array(cols).fill(0);   // column heights, ending at this row
  let best = 0;
  for (const row of grid) {                             // @row
    for (let c = 0; c < cols; c++) {                    // @heights
      h[c] = row[c] === 1 ? h[c] + 1 : 0;
    }
    const st = [];                                      // indices, heights rising upwards
    for (let i = 0; i <= cols; i++) {                   // @scan
      const cur = i === cols ? 0 : h[i];                // a 0 at the end empties the stack
      while (st.length && h[st[st.length - 1]] >= cur) {  // @pop
        const top = st.pop();
        const left = st.length ? st[st.length - 1] + 1 : 0;
        best = Math.max(best, h[top] * (i - left));     // @area
      }
      st.push(i);
    }
  }
  return best;                                          // @end
}`,
  },
  *run(grid) {
    const R = grid.length, C = grid[0].length;
    const h = Array(C).fill(0);
    let shown = Array(C).fill(null);                    // heights row as drawn so far
    let st = [];
    let best = 0, bestRect = null;
    const key = (r, c) => `${r},${c}`;
    const rowKeys = r => Array.from({ length: C }, (_, c) => key(r, c));
    const rectKeys = ([r1, c1, r2, c2]) => {
      const o = [];
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) o.push(key(r, c));
      return o;
    };
    const frame = (at, say, { r = null, col = null, cmp = [], cur = null, vars = {} } = {}) => ({
      at, say,
      cells: [...grid.map(row => row.slice()), shown.slice()],
      mark: {
        cur: cur ?? (col !== null ? [key(R, col)] : r !== null ? rowKeys(r) : []),
        cmp,
        done: bestRect ? rectKeys(bestRect) : [],
        frontier: st.map(c => key(R, c)),
      },
      rowHead: [...grid.map((_, k) => 'row ' + k), 'heights'],
      colHead: Array.from({ length: C }, (_, c) => String(c)),
      lists: [{ title: 'histogram stack (column:height)', items: st.map(c => ({ id: 's' + c, label: `${c}:${h[c]}` })) }],
      vars: { row: r ?? '-', best, ...vars },
    });
    for (let r = 0; r < R; r++) {
      yield frame('row', `Row ${r}: a 1 adds one layer to its column, a 0 resets the column to 0.`, { r });
      for (let c = 0; c < C; c++) h[c] = grid[r][c] === 1 ? h[c] + 1 : 0;
      shown = h.slice();
      yield frame('heights', `Heights for row ${r}: ${h.join(', ')}. Each column is a bar of a histogram.`, { r });
      st = [];
      for (let i = 0; i <= C; i++) {
        const cur = i === C ? 0 : h[i];
        yield frame('scan', i === C ? 'End of the row: a bar of height 0 empties the stack.' : `Column ${i} has height ${cur}.`,
          { r, col: i < C ? i : null, vars: { column: i < C ? i : '-', height: cur } });
        while (st.length && h[st[st.length - 1]] >= cur) {
          const top = st[st.length - 1], ht = h[top];
          const left = st.length > 1 ? st[st.length - 2] + 1 : 0, w = i - left, area = ht * w;
          const rect = [r - ht + 1, left, r, i - 1];
          yield frame('pop', `Column ${top} is ${ht} tall and stretches over columns ${left} to ${i - 1}: ${ht} × ${w} = ${area}.`,
            { r, col: i < C ? i : null, cmp: rectKeys(rect), vars: { column: top, height: ht, width: w, area } });
          st.pop();
          if (area > best) {
            best = area;
            bestRect = rect;
            yield frame('area', `New best: ${area}. The rectangle is outlined in green.`, { r, cmp: rectKeys(rect), vars: { area } });
          }
        }
        if (i < C) st.push(i);
      }
    }
    yield frame('end', `The largest rectangle of 1s has area ${best}.`, { r: null, cur: [], vars: { row: '-' } });
  },
  test(grid, frames) {
    const R = grid.length, C = grid[0].length;
    let want = 0;
    for (let r1 = 0; r1 < R; r1++) for (let r2 = r1; r2 < R; r2++) for (let c1 = 0; c1 < C; c1++) for (let c2 = c1; c2 < C; c2++) {
      let ok = true;
      for (let r = r1; r <= r2 && ok; r++) for (let c = c1; c <= c2 && ok; c++) if (grid[r][c] !== 1) ok = false;
      if (ok) want = Math.max(want, (r2 - r1 + 1) * (c2 - c1 + 1));
    }
    const got = frames[frames.length - 1].vars.best;
    if (got !== want) return `area ${got}, expected ${want}`;
  },
};
