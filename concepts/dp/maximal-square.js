// Maximal square: in a grid of 0s and 1s, find the largest square made only of 1s. dp[r][c] is the side of the largest
// such square whose bottom-right corner is at (r, c). If that cell is 1, the square can grow only as far as the
// smallest of its three neighbours above, left and up-left, so dp[r][c] = min(three neighbours) + 1. The answer is
// the biggest dp value, and its square is marked on the grid.
const parseMatrix = text => {
  const rows = text.split('/').map(r => r.trim()).filter(Boolean).map(r => r.split(/[\s,]+/).filter(Boolean).map(Number));
  if (!rows.length) throw new Error('Type the rows separated by /, like 1 0 1 / 1 1 1.');
  const w = rows[0].length;
  if (rows.some(r => r.length !== w)) throw new Error('Every row needs the same number of values.');
  if (rows.some(r => r.some(x => x !== 0 && x !== 1))) throw new Error('Use only 0 and 1.');
  if (rows.length > 8 || w > 8) throw new Error('Keep the grid to 8 by 8 or smaller.');
  return rows;
};

export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]],
    parse: parseMatrix,
    format: v => v.map(r => r.join(' ')).join(' / '),
    random(n, rnd) {
      const cols = rnd(3, 6);
      return Array.from({ length: rnd(3, 5) }, () => Array.from({ length: cols }, () => (Math.random() < 0.7 ? 1 : 0)));
    },
    presets: {
      'All ones: 1 1 1 / 1 1 1 / 1 1 1': [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      'No square: 0 0 / 0 0': [[0, 0], [0, 0]],
      'Only a strip: 1 1 1 1 / 0 0 0 0': [[1, 1, 1, 1], [0, 0, 0, 0]],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'three neighbours it reads' }, { cls: 'wall', label: 'a 0 (no square can end here)' }, { cls: 'path', label: 'the largest square' }, { cls: 'done', label: 'its bottom-right corner' }],
  code: {
    cpp: `
int maximalSquare(const vector<vector<int>>& m) {
  int R = m.size(), C = m[0].size(), best = 0;
  vector<vector<int>> dp(R, vector<int>(C, 0));
  for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {                           // @cell
      if (m[r][c] == 0) continue;                           // @wall
      if (r == 0 || c == 0) dp[r][c] = 1;                   // @edge
      else dp[r][c] = min({dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]}) + 1;   // @min
      best = max(best, dp[r][c]);
    }
  return best * best;                                       // @end
}`,
    py: `
def maximal_square(m):
    rows, cols = len(m), len(m[0])
    best = 0
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):                               # @cell
            if m[r][c] == 0:                                # @wall
                continue
            if r == 0 or c == 0:                            # @edge
                dp[r][c] = 1
            else:
                dp[r][c] = min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]) + 1   # @min
            best = max(best, dp[r][c])
    return best * best                                      # @end`,
    js: `
function maximalSquare(m) {
  const R = m.length, C = m[0].length;
  let best = 0;
  const dp = Array.from({ length: R }, () => new Array(C).fill(0));
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {                           // @cell
      if (m[r][c] === 0) continue;                          // @wall
      if (r === 0 || c === 0) dp[r][c] = 1;                 // @edge
      else dp[r][c] = Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]) + 1;   // @min
      best = Math.max(best, dp[r][c]);
    }
  return best * best;                                       // @end
}`,
  },
  *run(M) {
    const R = M.length, C = M[0].length;
    const dp = Array.from({ length: R }, () => Array(C).fill(null));
    const key = (r, c) => `${r},${c}`;
    const walls = [];
    M.forEach((row, r) => row.forEach((v, c) => { if (v === 0) walls.push(key(r, c)); }));
    const heads = (n) => Array.from({ length: n }, (_, i) => i);
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead: heads(R), colHead: heads(C),
      mark: { wall: walls, cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), path: path.map(p => key(...p)), done: done.map(p => key(...p)) },
      arrows,
      note: 'cell = side of the largest all-1 square with its bottom-right corner here',
      vars: { ...vars },
    });
    yield frame('cell', 'Walk the grid row by row. A 0 is a wall: no square of 1s can end there. A 1 on the top row or left column can only be a square of side 1.');
    let best = 0, bestAt = null;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        if (M[r][c] === 0) {
          dp[r][c] = 0;
          yield frame(['cell', 'wall'], `(${r}, ${c}) is 0, a wall. No square can end here, so dp = 0.`, { cur: [[r, c]], vars: { row: r, col: c } });
          continue;
        }
        if (r === 0 || c === 0) {
          dp[r][c] = 1;
          if (best < 1) { best = 1; bestAt = [r, c]; }
          yield frame(['cell', 'edge'], `(${r}, ${c}) is 1 on the top row or left column, so the square is only 1 wide. dp = 1.`,
            { cur: [[r, c]], done: bestAt ? [bestAt] : [], vars: { row: r, col: c, 'best side': best } });
          continue;
        }
        const up = dp[r - 1][c], left = dp[r][c - 1], diag = dp[r - 1][c - 1], m3 = Math.min(up, left, diag);
        dp[r][c] = m3 + 1;
        if (dp[r][c] > best) { best = dp[r][c]; bestAt = [r, c]; }
        yield frame(['cell', 'min'],
          `(${r}, ${c}) is 1: dp = min(up ${up}, left ${left}, up-left ${diag}) + 1 = ${m3} + 1 = ${dp[r][c]}.`,
          { cur: [[r, c]], cmp: [[r - 1, c], [r, c - 1], [r - 1, c - 1]], arrows: [[r - 1, c, r, c], [r, c - 1, r, c], [r - 1, c - 1, r, c]],
            done: bestAt ? [bestAt] : [], vars: { row: r, col: c, 'best side': best } });
      }
    }
    if (!best) {
      yield frame('end', 'There is no 1 in the grid, so the largest square has area 0.', { vars: { result: 0, side: 0 } });
      return;
    }
    const [br, bc] = bestAt;
    const path = [];
    for (let r = br - best + 1; r <= br; r++) for (let c = bc - best + 1; c <= bc; c++) path.push([r, c]);
    yield frame('end', `The largest square is ${best} × ${best}, so its area is ${best * best}. It is outlined in green, with its bottom-right corner at (${br}, ${bc}).`,
      { path, done: [[br, bc]], vars: { result: best * best, side: best } });
  },
  test(M, frames) {
    const R = M.length, C = M[0].length;
    let want = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      for (let s = 1; r + s <= R && c + s <= C; s++) {
        let ok = true;
        for (let i = r; i < r + s && ok; i++) for (let j = c; j < c + s; j++) if (M[i][j] !== 1) { ok = false; break; }
        if (ok) want = Math.max(want, s * s);
      }
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected area ${want}, got ${got}`;
  },
};
