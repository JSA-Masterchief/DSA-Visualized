// Unique paths: count the routes from the top-left to the bottom-right corner that only step right or down, with
// optional walls (1s) that cannot be entered. dp[r][c] is the number of routes that reach (r, c): the routes that
// arrive from above plus the routes that arrive from the left. A wall has 0 routes.
export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    random(n, rnd) {
      const R = rnd(2, 4), C = rnd(3, 5);
      return Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => (r === R - 1 && c === C - 1) || (r === 0 && c === 0) ? 0 : (Math.random() < 0.2 ? 1 : 0)));
    },
    presets: {
      'Open 3 x 3 room': [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
      'A wall in the middle': [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
      'Wall at the finish': [[0, 0], [0, 1]],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'routes arriving from' }, { cls: 'wall', label: 'wall (no route)' }, { cls: 'done', label: 'routes to the finish' }],
  code: {
    cpp: `
long long uniquePaths(const vector<vector<int>>& grid) {
  int R = grid.size(), C = grid[0].size();
  vector<vector<long long>> dp(R, vector<long long>(C, 0));
  for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {                          // @cell
      if (grid[r][c] == 1) { dp[r][c] = 0; continue; }     // @wall
      if (r == 0 && c == 0) { dp[r][c] = 1; continue; }    // @start
      long long up = r > 0 ? dp[r - 1][c] : 0;             // @up
      long long left = c > 0 ? dp[r][c - 1] : 0;           // @left
      dp[r][c] = up + left;                                // @sum
    }
  return dp[R - 1][C - 1];                                 // @end
}`,
    py: `
def unique_paths(grid):
    R, C = len(grid), len(grid[0])
    dp = [[0] * C for _ in range(R)]
    for r in range(R):
        for c in range(C):                                 # @cell
            if grid[r][c] == 1:                            # @wall
                dp[r][c] = 0
            elif r == 0 and c == 0:                        # @start
                dp[r][c] = 1
            else:
                up = dp[r - 1][c] if r > 0 else 0          # @up
                left = dp[r][c - 1] if c > 0 else 0        # @left
                dp[r][c] = up + left                       # @sum
    return dp[R - 1][C - 1]                                # @end`,
    js: `
function uniquePaths(grid) {
  const R = grid.length, C = grid[0].length;
  const dp = Array.from({ length: R }, () => new Array(C).fill(0));
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {                          // @cell
      if (grid[r][c] === 1) { dp[r][c] = 0; continue; }    // @wall
      if (r === 0 && c === 0) { dp[r][c] = 1; continue; }  // @start
      const up = r > 0 ? dp[r - 1][c] : 0;                 // @up
      const left = c > 0 ? dp[r][c - 1] : 0;               // @left
      dp[r][c] = up + left;                                // @sum
    }
  return dp[R - 1][C - 1];                                 // @end
}`,
  },
  *run(grid) {
    const R = grid.length, C = grid[0].length;
    const dp = Array.from({ length: R }, () => Array(C).fill(null));
    const k = (r, c) => `${r},${c}`;
    const walls = [];
    grid.forEach((row, r) => row.forEach((v, c) => { if (v === 1) walls.push(k(r, c)); }));
    const frame = (at, say, { cur = [], cmp = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map((row, r) => row.map((v, c) => (grid[r][c] === 1 ? null : v))),
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: done.map(p => k(...p)), wall: walls },
      arrows,
      note: 'routes to each cell: from above + from the left',
      vars: { ...vars },
    });
    yield frame('start', `Count the routes from the top-left corner to the bottom-right corner, moving only right or down.`);
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        if (grid[r][c] === 1) {
          yield frame('wall', `(${r},${c}) is a wall, so no route can stand there: dp[${r}][${c}] = 0.`, { cur: [[r, c]], vars: { r, c } });
          dp[r][c] = 0;
          continue;
        }
        if (r === 0 && c === 0) {
          yield frame('start', `The start has one route: stay put. dp[0][0] = 1.`, { cur: [[0, 0]], vars: { r, c, 'dp[r][c]': 1 } });
          dp[0][0] = 1;
          continue;
        }
        const up = r > 0 ? dp[r - 1][c] : 0, left = c > 0 ? dp[r][c - 1] : 0;
        const srcs = [];
        if (r > 0) srcs.push([r - 1, c]);
        if (c > 0) srcs.push([r, c - 1]);
        const names = srcs.map(([a, b]) => `dp[${a}][${b}]`), vals = srcs.map(([a, b]) => dp[a][b]);
        yield frame('sum', `dp[${r}][${c}] = ${names.join(' + ')} = ${vals.join(' + ')} = ${up + left}`,
          { cur: [[r, c]], cmp: srcs, arrows: srcs.map(([a, b]) => [a, b, r, c]), vars: { r, c, 'from above': up, 'from left': left } });
        dp[r][c] = up + left;
        yield frame('sum', `${dp[r][c]} route${dp[r][c] === 1 ? '' : 's'} reach (${r},${c}).`, { cur: [[r, c]], vars: { r, c, 'dp[r][c]': dp[r][c] } });
      }
    }
    const result = dp[R - 1][C - 1];
    yield frame('end', `${result} unique path${result === 1 ? '' : 's'} from the top-left to the bottom-right${result === 0 ? ' (the walls block every route)' : ''}.`,
      { done: [[R - 1, C - 1]], vars: { result } });
  },
  test(grid, frames) {
    const R = grid.length, C = grid[0].length;
    const count = (r, c) => {
      if (r >= R || c >= C || grid[r][c] === 1) return 0;
      if (r === R - 1 && c === C - 1) return 1;
      return count(r + 1, c) + count(r, c + 1);
    };
    const want = count(0, 0), got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
