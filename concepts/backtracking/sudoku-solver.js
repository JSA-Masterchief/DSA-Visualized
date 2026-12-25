// Sudoku solver: go through the empty squares in reading order. Try the digits 1 to N in each one. A digit is
// kept only if its row, column and box do not already hold it. When no digit fits a square, the square is cleared
// and the solver goes back to the square before it to try that square's next digit.
const parse = text => {
  const grid = text.split('/').map(s => s.trim()).map(r => {
    const toks = /[\s,]/.test(r) ? r.split(/[\s,]+/) : r.split('');
    return toks.filter(Boolean).map(t => {
      if (t === '.' || t === '0') return 0;
      const v = Number(t);
      if (!Number.isInteger(v)) throw new Error(`Could not read "${t}". Use digits, and . for an empty square.`);
      return v;
    });
  });
  const N = grid.length;
  if (N !== 4 && N !== 9) throw new Error('Use 4 rows of 4 squares, or 9 rows of 9. Rows are separated by /.');
  if (grid.some(r => r.length !== N)) throw new Error(`Each row needs exactly ${N} squares.`);
  if (grid.flat().some(v => v < 0 || v > N)) throw new Error(`Digits must be from 1 to ${N}. Use . for an empty square.`);
  return grid;
};

export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[1, 0, 3, 0], [0, 4, 0, 2], [2, 0, 4, 0], [0, 3, 0, 1]],
    parse,
    format: v => v.map(r => r.map(x => (x ? x : '.')).join(' ')).join(' / '),
    random: () => {
      // a valid 4 by 4 solution with the digits shuffled, then a few squares cleared
      const base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
      const perm = [1, 2, 3, 4].sort(() => Math.random() - 0.5);
      const g = base.map(r => r.map(x => perm[x - 1]));
      for (let k = 0; k < 8; k++) g[Math.floor(Math.random() * 4)][Math.floor(Math.random() * 4)] = 0;
      return g;
    },
    presets: {
      'Nearly done (one square left)': [[1, 2, 3, 0], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      'Almost blank (many answers)': [[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 2]],
      'No answer (the last row cannot work)': [[0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [3, 0, 4, 2]],
    },
  },
  legend: [
    { cls: 'done', label: 'given digit (or solved)' },
    { cls: 'cur', label: 'digit being tried' },
    { cls: 'bad', label: 'clashes, or no digit fits' },
  ],
  code: {
    cpp: `
bool fits(vector<vector<int>>& g, int r, int c, int d) {      // @check
  int n = g.size(), b = (int)sqrt(n);
  for (int i = 0; i < n; i++)
    if (g[r][i] == d || g[i][c] == d) return false;
  int br = r / b * b, bc = c / b * b;
  for (int i = br; i < br + b; i++)
    for (int j = bc; j < bc + b; j++)
      if (g[i][j] == d) return false;
  return true;
}

bool solve(vector<vector<int>>& g, int pos) {                 // @start
  int n = g.size();
  if (pos == n * n) return true;                              // @done
  int r = pos / n, c = pos % n;
  if (g[r][c] != 0) return solve(g, pos + 1);                 // @given
  for (int d = 1; d <= n; d++) {                              // @try
    if (!fits(g, r, c, d)) continue;                          // @bad
    g[r][c] = d;                                              // @place
    if (solve(g, pos + 1)) return true;
    g[r][c] = 0;                                              // @undo
  }
  return false;                                               // @stuck
}`,
    py: `
import math

def fits(g, r, c, d):                                         # @check
    n = len(g)
    b = int(math.isqrt(n))
    if any(g[r][i] == d or g[i][c] == d for i in range(n)):
        return False
    br, bc = r // b * b, c // b * b
    return all(g[i][j] != d for i in range(br, br + b) for j in range(bc, bc + b))

def solve(g, pos):                                            # @start
    n = len(g)
    if pos == n * n:                                          # @done
        return True
    r, c = divmod(pos, n)
    if g[r][c] != 0:                                          # @given
        return solve(g, pos + 1)
    for d in range(1, n + 1):                                 # @try
        if not fits(g, r, c, d):                              # @bad
            continue
        g[r][c] = d                                           # @place
        if solve(g, pos + 1):
            return True
        g[r][c] = 0                                           # @undo
    return False                                              # @stuck`,
    js: `
function fits(g, r, c, d) {                                   // @check
  const n = g.length, b = Math.round(Math.sqrt(n));
  for (let i = 0; i < n; i++) {
    if (g[r][i] === d || g[i][c] === d) return false;
  }
  const br = Math.floor(r / b) * b, bc = Math.floor(c / b) * b;
  for (let i = br; i < br + b; i++) {
    for (let j = bc; j < bc + b; j++) {
      if (g[i][j] === d) return false;
    }
  }
  return true;
}

function solve(g, pos) {                                      // @start
  const n = g.length;
  if (pos === n * n) return true;                             // @done
  const r = Math.floor(pos / n), c = pos % n;
  if (g[r][c] !== 0) return solve(g, pos + 1);                // @given
  for (let d = 1; d <= n; d++) {                              // @try
    if (!fits(g, r, c, d)) continue;                          // @bad
    g[r][c] = d;                                              // @place
    if (solve(g, pos + 1)) return true;
    g[r][c] = 0;                                              // @undo
  }
  return false;                                               // @stuck
}`,
  },
  *run(puzzle) {
    const N = puzzle.length, B = Math.round(Math.sqrt(N));
    const g = puzzle.map(r => r.slice());
    const given = new Set();
    g.forEach((row, r) => row.forEach((v, c) => { if (v) given.add(`${r},${c}`); }));
    const k = (r, c) => `${r},${c}`;
    const all = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) all.push(k(r, c));
    const clash = (r, c, d) => {
      for (let i = 0; i < N; i++) if (g[r][i] === d) return `row ${r + 1}`;
      for (let i = 0; i < N; i++) if (g[i][c] === d) return `column ${c + 1}`;
      const br = Math.floor(r / B) * B, bc = Math.floor(c / B) * B;
      for (let i = br; i < br + B; i++) for (let j = bc; j < bc + B; j++) if (g[i][j] === d) return 'its box';
      return null;
    };
    const frame = (at, say, { cur, bad = [], digit = '-', done = false } = {}) => ({
      at, say,
      cells: g.map(row => row.map(v => (v ? v : ' '))),
      mark: {
        done: done ? all : [...given],
        cur: cur ? [k(...cur)] : [],
        bad: bad.map(([r, c]) => k(r, c)),
      },
      vars: { digit, empty: g.flat().filter(v => !v).length, solved: done },
    });
    function* solve(pos) {
      if (pos === N * N) return true;
      const r = Math.floor(pos / N), c = pos % N;
      if (given.has(k(r, c))) return yield* solve(pos + 1);
      for (let d = 1; d <= N; d++) {
        yield frame('try', `Try ${d} at row ${r + 1}, column ${c + 1}.`, { cur: [r, c], digit: d });
        const why = clash(r, c, d);
        if (why) {
          yield frame('bad', `${d} is already in ${why}, so it cannot go here.`, { bad: [[r, c]], digit: d });
          continue;
        }
        g[r][c] = d;
        yield frame('place', `${d} fits. Write it in and move on to the next empty square.`, { cur: [r, c], digit: d });
        if (yield* solve(pos + 1)) return true;
        g[r][c] = 0;
        yield frame('undo', `Nothing works after ${d} here. Clear the square and try the next digit.`, { bad: [[r, c]], digit: d });
      }
      yield frame('stuck', `No digit fits at row ${r + 1}, column ${c + 1}. Go back and change an earlier square.`, { bad: [[r, c]] });
      return false;
    }
    yield frame('start', `A ${N} by ${N} grid. Each row, column and ${B}×${B} box must hold each digit once. Fill the empty squares in order.`);
    const ok = yield* solve(0);
    yield frame('done', ok ? 'Every square is filled, and no row, column or box repeats a digit.' : 'No digits can complete this grid. Every choice led to a dead end.', { done: ok });
  },
  test(puzzle, frames) {
    const last = frames[frames.length - 1];
    const N = puzzle.length, B = Math.round(Math.sqrt(N));
    const valid = g => {
      const full = xs => xs.length === N && new Set(xs).size === N && xs.every(x => x >= 1 && x <= N);
      for (let i = 0; i < N; i++) {
        if (!full(g[i])) return false;
        if (!full(g.map(r => r[i]))) return false;
      }
      for (let br = 0; br < N; br += B) for (let bc = 0; bc < N; bc += B) {
        const box = []; for (let i = br; i < br + B; i++) for (let j = bc; j < bc + B; j++) box.push(g[i][j]);
        if (!full(box)) return false;
      }
      return true;
    };
    const brute = g => {
      const h = g.map(r => r.slice());
      const fit = (r, c, d) => {
        for (let i = 0; i < N; i++) if (h[r][i] === d || h[i][c] === d) return false;
        const br = Math.floor(r / B) * B, bc = Math.floor(c / B) * B;
        for (let i = br; i < br + B; i++) for (let j = bc; j < bc + B; j++) if (h[i][j] === d) return false;
        return true;
      };
      const rec = p => {
        if (p === N * N) return true;
        const r = Math.floor(p / N), c = p % N;
        if (h[r][c]) return rec(p + 1);
        for (let d = 1; d <= N; d++) if (fit(r, c, d)) { h[r][c] = d; if (rec(p + 1)) return true; h[r][c] = 0; }
        return false;
      };
      return rec(0);
    };
    const exists = brute(puzzle);
    if (last.vars.solved !== exists) return `solver says ${last.vars.solved}, brute force says ${exists}`;
    if (!exists) return;
    const sol = last.cells.map(row => row.map(v => (v === ' ' ? 0 : v)));
    if (!valid(sol)) return 'final grid breaks a rule';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (puzzle[r][c] && puzzle[r][c] !== sol[r][c]) return `changed the given digit at row ${r + 1}, column ${c + 1}`;
  },
};
