// Cherry Pickup II: two robots start on the top row, one in the left corner and one in the right corner. On every step
// both move down one row, each moving one column left, right or straight down. Each cell they visit gives its cherries
// once (two robots on the same cell share it). dp[r][c1][c2] is the most cherries collected up to row r when robot 1
// stands in column c1 and robot 2 in column c2. The table is drawn as one block of c1 x c2 per row, stacked down the page.
export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[3, 1, 1, 2], [1, 8, 9, 1], [2, 1, 1, 4]],
    parse(text) {
      const rows = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
      const C = rows[0] ? rows[0].length : 0;
      if (C < 2 || rows.some(r => r.length !== C)) throw new Error('Write each row of cherries with spaces, rows separated by /, all rows the same length of at least 2. Example: 3 1 1 2 / 1 8 9 1 / 2 1 1 4');
      if (rows.some(r => r.some(x => !Number.isInteger(x) || x < 0))) throw new Error('Cherries are whole numbers, 0 or more.');
      if (rows.length > 4 || C > 4) throw new Error('Use at most 4 rows and 4 columns so the table stays readable.');
      return rows;
    },
    format: v => v.map(r => r.join(' ')).join(' / '),
    random(n, rnd) {
      const R = rnd(2, 3), C = rnd(3, 4);
      return Array.from({ length: R }, () => Array.from({ length: C }, () => rnd(0, 9)));
    },
    presets: {
      'Shared cell counted once: 1 0 1 / 0 9 0 / 1 0 1': [[1, 0, 1], [0, 9, 0], [1, 0, 1]],
      'Robots stay apart: 1 1 1 / 1 1 1 / 1 1 1': [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      'One row, just the two starts: 4 7 9': [[4, 7, 9]],
    },
  },
  legend: [{ cls: 'cur', label: 'state being filled' }, { cls: 'cmp', label: 'states the robots could come from' }, { cls: 'path', label: 'best route (traceback)' }, { cls: 'done', label: 'most cherries' }],
  code: {
    cpp: `
int cherryPickup2(const vector<vector<int>>& g) {
  int R = g.size(), C = g[0].size();
  vector<vector<vector<int>>> dp(R, vector<vector<int>>(C, vector<int>(C, -1)));  // @table
  dp[0][0][C - 1] = g[0][0] + g[0][C - 1];                          // @start
  for (int r = 1; r < R; r++)                                       // @row
    for (int c1 = 0; c1 < C; c1++)
      for (int c2 = 0; c2 < C; c2++) {                              // @cell
        int best = -1;                                              // -1 means unreachable
        for (int p1 = c1 - 1; p1 <= c1 + 1; p1++)
          for (int p2 = c2 - 1; p2 <= c2 + 1; p2++)                 // @moves
            if (p1 >= 0 && p1 < C && p2 >= 0 && p2 < C)
              best = max(best, dp[r - 1][p1][p2]);                  // @prev
        if (best >= 0)
          dp[r][c1][c2] = best + g[r][c1] + (c1 != c2 ? g[r][c2] : 0);   // @take
      }
  int c1 = 0, c2 = 0;                                               // @trace
  for (int a = 0; a < C; a++)
    for (int b = 0; b < C; b++)
      if (dp[R - 1][a][b] > dp[R - 1][c1][c2]) { c1 = a; c2 = b; }
  int total = dp[R - 1][c1][c2];
  for (int r = R - 1; r > 0; r--) {                                 // @walk
    int bv = -1, n1 = c1, n2 = c2;
    for (int p1 = c1 - 1; p1 <= c1 + 1; p1++)
      for (int p2 = c2 - 1; p2 <= c2 + 1; p2++)
        if (p1 >= 0 && p1 < C && p2 >= 0 && p2 < C && dp[r - 1][p1][p2] > bv) {
          bv = dp[r - 1][p1][p2]; n1 = p1; n2 = p2;
        }
    c1 = n1; c2 = n2;
  }
  return total;                                                     // @end
}`,
    py: `
def cherry_pickup_2(g):
    R, C = len(g), len(g[0])
    dp = [[[-1] * C for _ in range(C)] for _ in range(R)]           # @table
    dp[0][0][C - 1] = g[0][0] + g[0][C - 1]                         # @start
    for r in range(1, R):                                           # @row
        for c1 in range(C):
            for c2 in range(C):                                     # @cell
                best = -1                                           # -1 means unreachable
                for p1 in range(max(0, c1 - 1), min(C, c1 + 2)):
                    for p2 in range(max(0, c2 - 1), min(C, c2 + 2)):  # @moves
                        best = max(best, dp[r - 1][p1][p2])         # @prev
                if best >= 0:
                    dp[r][c1][c2] = best + g[r][c1] + (g[r][c2] if c1 != c2 else 0)  # @take
    c1, c2 = 0, 0                                                   # @trace
    for a in range(C):
        for b in range(C):
            if dp[R - 1][a][b] > dp[R - 1][c1][c2]:
                c1, c2 = a, b
    total = dp[R - 1][c1][c2]
    for r in range(R - 1, 0, -1):                                   # @walk
        bv, n1, n2 = -1, c1, c2
        for p1 in range(max(0, c1 - 1), min(C, c1 + 2)):
            for p2 in range(max(0, c2 - 1), min(C, c2 + 2)):
                if dp[r - 1][p1][p2] > bv:
                    bv, n1, n2 = dp[r - 1][p1][p2], p1, p2
        c1, c2 = n1, n2
    return total                                                    # @end`,
    js: `
function cherryPickup2(g) {
  const R = g.length, C = g[0].length;
  const dp = Array.from({ length: R }, () => Array.from({ length: C }, () => new Array(C).fill(-1)));  // @table
  dp[0][0][C - 1] = g[0][0] + g[0][C - 1];                          // @start
  for (let r = 1; r < R; r++)                                       // @row
    for (let c1 = 0; c1 < C; c1++)
      for (let c2 = 0; c2 < C; c2++) {                              // @cell
        let best = -1;                                              // -1 means unreachable
        for (let p1 = c1 - 1; p1 <= c1 + 1; p1++)
          for (let p2 = c2 - 1; p2 <= c2 + 1; p2++)                 // @moves
            if (p1 >= 0 && p1 < C && p2 >= 0 && p2 < C)
              best = Math.max(best, dp[r - 1][p1][p2]);             // @prev
        if (best >= 0)
          dp[r][c1][c2] = best + g[r][c1] + (c1 !== c2 ? g[r][c2] : 0);  // @take
      }
  let c1 = 0, c2 = 0;                                               // @trace
  for (let a = 0; a < C; a++)
    for (let b = 0; b < C; b++)
      if (dp[R - 1][a][b] > dp[R - 1][c1][c2]) { c1 = a; c2 = b; }
  const total = dp[R - 1][c1][c2];
  for (let r = R - 1; r > 0; r--) {                                 // @walk
    let bv = -1, n1 = c1, n2 = c2;
    for (let p1 = c1 - 1; p1 <= c1 + 1; p1++)
      for (let p2 = c2 - 1; p2 <= c2 + 1; p2++)
        if (p1 >= 0 && p1 < C && p2 >= 0 && p2 < C && dp[r - 1][p1][p2] > bv) {
          bv = dp[r - 1][p1][p2]; n1 = p1; n2 = p2;
        }
    c1 = n1; c2 = n2;
  }
  return total;                                                     // @end
}`,
  },
  *run(g) {
    const R = g.length, C = g[0].length;
    // dp[r][c1][c2]; -1 means unreachable (drawn blank)
    const dp = Array.from({ length: R }, () => Array.from({ length: C }, () => new Array(C).fill(-1)));
    const rowHead = [], colHead = Array.from({ length: C }, (_, c) => `c2=${c}`);
    for (let r = 0; r < R; r++) for (let c1 = 0; c1 < C; c1++) rowHead.push(`r${r} c1=${c1}`);
    const K = (r, c1, c2) => `${r * C + c1},${c2}`;
    const P = (r, c1, c2) => [r * C + c1, c2];
    const cells = () => dp.flatMap(block => block.map(row => row.map(v => (v < 0 ? null : v))));
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => { const rowNow = cur.length ? cur[0][0] : -1; return {
      at, say,
      cells: cells(),
      rowHead, colHead,
      mark: { cur: cur.map(p => K(...p)), cmp: cmp.map(p => K(...p)), done: [...done, ...path].map(p => K(...p)), path: path.map(p => K(...p)) },
      arrows: arrows.map(([s, t]) => [...P(...s), ...P(...t)]),
      note: 'each block is one grid row: rows = robot 1 column, columns = robot 2 column',
      lists: [{ title: 'the cherry grid, row by row', items: g.map((row, r) => ({ id: 'g' + r, label: `r${r}: ${row.join(' ')}`, cls: r === rowNow ? 'cur' : '' })) }],
      vars: { ...vars },
    }; };
    const gain = (r, a, b) => g[r][a] + (a !== b ? g[r][b] : 0);
    yield frame('table', 'Robot 1 starts in the left corner and robot 2 in the right corner of the top row. Each block below is one row of the grid.');
    dp[0][0][C - 1] = gain(0, 0, C - 1);
    yield frame('start', `Start: ${g[0][0]} + ${g[0][C - 1]} = ${dp[0][0][C - 1]} cherries. Every other state in row 0 is unreachable (blank).`,
      { cur: [[0, 0, C - 1]], vars: { row: 0, total: dp[0][0][C - 1] } });
    for (let r = 1; r < R; r++)
      for (let c1 = 0; c1 < C; c1++)
        for (let c2 = 0; c2 < C; c2++) {
          const preds = [];
          for (let p1 = Math.max(0, c1 - 1); p1 <= Math.min(C - 1, c1 + 1); p1++)
            for (let p2 = Math.max(0, c2 - 1); p2 <= Math.min(C - 1, c2 + 1); p2++)
              if (dp[r - 1][p1][p2] >= 0) preds.push([p1, p2]);
          if (!preds.length) continue;
          let pick = preds[0];
          for (const p of preds) if (dp[r - 1][p[0]][p[1]] > dp[r - 1][pick[0]][pick[1]]) pick = p;
          const best = dp[r - 1][pick[0]][pick[1]], here = gain(r, c1, c2), total = best + here;
          yield frame('moves', `Row ${r}, robots at columns ${c1} and ${c2}: the best of the ${preds.length} states they could come from has ${best} cherries.`,
            { cur: [[r, c1, c2]], cmp: preds.map(p => [r - 1, ...p]), arrows: [[[r - 1, ...pick], [r, c1, c2]]], vars: { row: r, 'robot 1': c1, 'robot 2': c2, 'best before': best } });
          dp[r][c1][c2] = total;
          yield frame('take', `${best} + cherries here ${here} = ${total}${c1 === c2 ? ' (same cell, so counted once)' : ''}.`,
            { cur: [[r, c1, c2]], vars: { row: r, 'robot 1': c1, 'robot 2': c2, total } });
        }
    // traceback: best finish in the last row, then the best predecessor in each row above it
    let a = 0, b = 0;
    for (let x = 0; x < C; x++) for (let y = 0; y < C; y++) if (dp[R - 1][x][y] > dp[R - 1][a][b]) { a = x; b = y; }
    const total = dp[R - 1][a][b];
    const path = [[R - 1, a, b]];
    yield frame('trace', `The best finish has ${total} cherries, with robots at columns ${a} and ${b}. Trace back one row at a time.`,
      { cur: [[R - 1, a, b]], path: [...path], vars: { row: R - 1, total } });
    for (let r = R - 1; r > 0; r--) {
      let bv = -1, n1 = a, n2 = b;
      for (let p1 = Math.max(0, a - 1); p1 <= Math.min(C - 1, a + 1); p1++)
        for (let p2 = Math.max(0, b - 1); p2 <= Math.min(C - 1, b + 1); p2++)
          if (dp[r - 1][p1][p2] > bv) { bv = dp[r - 1][p1][p2]; n1 = p1; n2 = p2; }
      a = n1; b = n2;
      path.push([r - 1, a, b]);
      yield frame('walk', `Row ${r - 1}: the robots came from columns ${a} and ${b}, which had ${bv} cherries.`,
        { cur: [[r - 1, a, b]], path: [...path], vars: { row: r - 1, 'robot 1': a, 'robot 2': b } });
    }
    yield frame('end', `Most cherries the two robots can pick: ${total}.`, { done: [[R - 1, path[0][1], path[0][2]]], path: [...path], vars: { result: total } });
  },
  test(g, frames) {
    const R = g.length, C = g[0].length;
    // brute force: try every pair of moves on every row
    const go = (r, a, b) => {
      const here = g[r][a] + (a !== b ? g[r][b] : 0);
      if (r === R - 1) return here;
      let best = -Infinity;
      for (const da of [-1, 0, 1]) for (const db of [-1, 0, 1]) {
        const na = a + da, nb = b + db;
        if (na >= 0 && na < C && nb >= 0 && nb < C) best = Math.max(best, go(r + 1, na, nb));
      }
      return here + best;
    };
    const want = go(0, 0, C - 1);
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
