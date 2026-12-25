// Minimum path sum: a grid of step costs. Find the cheapest way from the top-left corner to the bottom-right corner when
// you may only step right or down. dp[r][c] is the cheapest total to reach (r, c): its own cost plus the cheaper of the
// cell above and the cell to the left. The first row and the first column have only one way in. A traceback from the
// bottom-right corner steps back to whichever neighbour was cheaper.
export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[1, 3, 1], [1, 5, 1], [4, 2, 1]],
    parse(text) {
      const rows = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
      const C = rows[0] ? rows[0].length : 0;
      if (!C || rows.some(r => r.length !== C)) throw new Error('Write each row of costs with spaces, rows separated by /, all the same length. Example: 1 3 1 / 1 5 1 / 4 2 1');
      if (rows.some(r => r.some(x => !Number.isInteger(x) || x < 0))) throw new Error('Costs are whole numbers, 0 or more.');
      if (rows.length > 4 || C > 5) throw new Error('Use at most 4 rows and 5 columns so the table stays readable.');
      return rows;
    },
    format: v => v.map(r => r.join(' ')).join(' / '),
    random(n, rnd) {
      const R = rnd(2, 4), C = rnd(2, 5);
      return Array.from({ length: R }, () => Array.from({ length: C }, () => rnd(0, 9)));
    },
    presets: {
      'Classic: 1 3 1 / 1 5 1 / 4 2 1': [[1, 3, 1], [1, 5, 1], [4, 2, 1]],
      'One row, only one way: 1 2 3 4': [[1, 2, 3, 4]],
      'Costly centre, free edges: 0 0 0 / 0 9 0 / 0 0 0':[[0, 0, 0], [0, 9, 0], [0, 0, 0]],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'cheaper way in, read to compute it' }, { cls: 'path', label: 'cheapest route (traceback)' }, { cls: 'done', label: 'answer' }],
  code: {
    cpp: `
int minPathSum(const vector<vector<int>>& grid) {
  int R = grid.size(), C = grid[0].size();
  vector<vector<int>> dp(R, vector<int>(C, 0));
  for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {                                 // @cell
      if (r == 0 && c == 0) { dp[r][c] = grid[r][c]; continue; }  // @start
      int best = INT_MAX;                                         // @best
      if (r > 0) best = min(best, dp[r - 1][c]);                  // @up
      if (c > 0) best = min(best, dp[r][c - 1]);                  // @left
      dp[r][c] = grid[r][c] + best;                               // @take
    }
  int r = R - 1, c = C - 1;                                       // @trace
  while (r > 0 || c > 0) {                                        // @walk
    if (r == 0) c--;
    else if (c == 0) r--;
    else if (dp[r - 1][c] <= dp[r][c - 1]) r--;
    else c--;
  }
  return dp[R - 1][C - 1];                                        // @end
}`,
    py: `
def min_path_sum(grid):
    R, C = len(grid), len(grid[0])
    dp = [[0] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):                                         # @cell
            if r == 0 and c == 0:                                  # @start
                dp[r][c] = grid[r][c]
                continue
            best = float('inf')                                    # @best
            if r > 0:
                best = min(best, dp[r - 1][c])                     # @up
            if c > 0:
                best = min(best, dp[r][c - 1])                     # @left
            dp[r][c] = grid[r][c] + best                           # @take
    r, c = R - 1, C - 1                                            # @trace
    while r > 0 or c > 0:                                          # @walk
        if r == 0:
            c -= 1
        elif c == 0:
            r -= 1
        elif dp[r - 1][c] <= dp[r][c - 1]:
            r -= 1
        else:
            c -= 1
    return dp[R - 1][C - 1]                                        # @end`,
    js: `
function minPathSum(grid) {
  const R = grid.length, C = grid[0].length;
  const dp = Array.from({ length: R }, () => new Array(C).fill(0));
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {                                  // @cell
      if (r === 0 && c === 0) { dp[r][c] = grid[r][c]; continue; } // @start
      let best = Infinity;                                         // @best
      if (r > 0) best = Math.min(best, dp[r - 1][c]);              // @up
      if (c > 0) best = Math.min(best, dp[r][c - 1]);              // @left
      dp[r][c] = grid[r][c] + best;                                // @take
    }
  let r = R - 1, c = C - 1;                                        // @trace
  while (r > 0 || c > 0) {                                         // @walk
    if (r === 0) c--;
    else if (c === 0) r--;
    else if (dp[r - 1][c] <= dp[r][c - 1]) r--;
    else c--;
  }
  return dp[R - 1][C - 1];                                         // @end
}`,
  },
  *run(grid) {
    const R = grid.length, C = grid[0].length;
    const dp = Array.from({ length: R }, () => Array(C).fill(null));
    const k = (r, c) => `${r},${c}`;
    const cols = Array.from({ length: C }, (_, c) => c);
    // the cost grid itself, shown beneath the table; the current cell and the route are highlighted there too
    const costs = (here, path) => ({
      cols: cols.map(c => ({ id: c, label: 'c' + c })),
      rows: grid.map((row, r) => ({
        id: r, label: 'r' + r,
        cells: Object.fromEntries(row.map((v, c) => [c, v])),
        cls: Object.fromEntries(row.map((_, c) => [c, here[0] === r && here[1] === c ? 'cur' : path.some(p => p[0] === r && p[1] === c) ? 'path' : ''])),
      })),
    });
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead: grid.map((_, r) => 'r' + r),
      colHead: cols,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'cheapest cost to reach each cell',
      table: costs(cur[0] || [-1, -1], path),
      vars: { ...vars },
    });
    yield frame('start', 'Table: the cost of each cell, below. Fill the cheapest-cost table row by row.');
    dp[0][0] = grid[0][0];
    yield frame('start', `The start costs ${grid[0][0]}, so dp[0][0] = ${grid[0][0]}.`, { cur: [[0, 0]], vars: { r: 0, c: 0 } });
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++) {
        if (r === 0 && c === 0) continue;
        const from = [];
        if (r > 0) from.push([r - 1, c]);
        if (c > 0) from.push([r, c - 1]);
        const names = from.map(([y, x]) => (y === r - 1 ? 'up' : 'left') + ' ' + dp[y][x]);
        const best = Math.min(...from.map(([y, x]) => dp[y][x]));
        const cost = grid[r][c], total = cost + best;
        yield frame('best', `Cell (${r}, ${c}) costs ${cost}. It is reached from ${names.join(' or ')}; the cheaper is ${best}.`,
          { cur: [[r, c]], cmp: from, arrows: from.map(([y, x]) => [y, x, r, c]), vars: { r, c, 'cost here': cost } });
        dp[r][c] = total;
        const word = from.length === 2 ? `min(${names.join(', ')})` : names[0];
        yield frame('take', `dp[${r}][${c}] = ${cost} + ${word} = ${cost} + ${best} = ${total}`,
          { cur: [[r, c]], vars: { r, c, 'cost here': cost, 'cheapest in': best } });
      }
    // traceback: from the bottom-right corner, step to the cheaper neighbour (up or left) until the start
    let r = R - 1, c = C - 1;
    const path = [[r, c]];
    yield frame('trace', `Trace back from the bottom-right corner, where the cheapest total is ${dp[r][c]}.`, { cur: [[r, c]], path: [...path], vars: { r, c } });
    while (r > 0 || c > 0) {
      let move, why;
      if (r === 0) { move = 'left'; why = 'The top row can only be reached from the left, so move left.'; }
      else if (c === 0) { move = 'up'; why = 'The left column can only be reached from above, so move up.'; }
      else if (dp[r - 1][c] <= dp[r][c - 1]) { move = 'up'; why = `Above ${dp[r - 1][c]} is not more than left ${dp[r][c - 1]}: move up.`; }
      else { move = 'left'; why = `Left ${dp[r][c - 1]} is less than above ${dp[r - 1][c]}: move left.`; }
      if (move === 'up') r--; else c--;
      path.push([r, c]);
      yield frame('walk', why, { cur: [[r, c]], path: [...path], vars: { r, c } });
    }
    const result = dp[R - 1][C - 1];
    yield frame('end', `The cheapest route costs ${result}.`, { done: [[R - 1, C - 1]], path: [...path], vars: { result } });
  },
  test(grid, frames) {
    const R = grid.length, C = grid[0].length;
    let best = Infinity;
    const go = (r, c, sum) => {
      sum += grid[r][c];
      if (r === R - 1 && c === C - 1) { best = Math.min(best, sum); return; }
      if (r + 1 < R) go(r + 1, c, sum);
      if (c + 1 < C) go(r, c + 1, sum);
    };
    go(0, 0, 0);
    const got = frames[frames.length - 1].vars.result;
    if (got !== best) return `expected ${best}, got ${got}`;
  },
};
