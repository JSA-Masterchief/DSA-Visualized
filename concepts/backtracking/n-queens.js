// N queens: place one queen in each row, so that no two share a column or a diagonal. Work row by row. If a column
// is attacked by a queen already placed, skip it. If a row has no safe column left, take the queen above back out
// and move that queen to its next column. The search stops at the first full placement.
const key = (r, c) => `${r},${c}`;

export default {
  viz: 'grid',
  input: {
    kind: 'number', value: 6, range: [4, 8],
    presets: { 'Four queens (the smallest board with a solution)': 4, 'Five queens': 5, 'Eight queens (the classic)': 8 },
  },
  legend: [
    { cls: 'queen', label: 'queen placed' },
    { cls: 'cur', label: 'square just tried' },
    { cls: 'bad', label: 'attacked by a queen' },
  ],
  code: {
    cpp: `
bool attacked(int row, int c, const vector<int>& cols) {     // @check
  for (int k = 0; k < row; k++)
    if (cols[k] == c || abs(cols[k] - c) == row - k) return true;
  return false;
}

bool solve(int row, int n, vector<int>& cols) {              // @start
  if (row == n) return true;                                 // @done
  for (int c = 0; c < n; c++) {                              // @try
    if (attacked(row, c, cols)) continue;                    // @bad
    cols[row] = c;                                           // @place
    if (solve(row + 1, n, cols)) return true;
    cols[row] = -1;                                          // @backtrack
  }
  return false;                                              // @stuck
}`,
    py: `
def attacked(row, c, cols):                                  # @check
    return any(cols[k] == c or abs(cols[k] - c) == row - k for k in range(row))

def solve(row, n, cols):                                     # @start
    if row == n:                                             # @done
        return True
    for c in range(n):                                       # @try
        if attacked(row, c, cols):                           # @bad
            continue
        cols[row] = c                                        # @place
        if solve(row + 1, n, cols):
            return True
        cols[row] = None                                     # @backtrack
    return False                                             # @stuck`,
    js: `
function attacked(row, c, cols) {                            // @check
  for (let k = 0; k < row; k++) {
    if (cols[k] === c || Math.abs(cols[k] - c) === row - k) return true;
  }
  return false;
}

function solve(row, n, cols) {                               // @start
  if (row === n) return true;                                // @done
  for (let c = 0; c < n; c++) {                              // @try
    if (attacked(row, c, cols)) continue;                    // @bad
    cols[row] = c;                                           // @place
    if (solve(row + 1, n, cols)) return true;
    cols[row] = -1;                                          // @backtrack
  }
  return false;                                              // @stuck
}`,
  },
  *run(n) {
    const q = [];   // q[r] = column of the queen in row r, for the rows placed so far
    const attacked = (r, c) => {
      for (let k = 0; k < r; k++) if (q[k] === c || Math.abs(q[k] - c) === r - k) return true;
      return false;
    };
    const frame = (at, say, { cur = null, bad = [], done = false } = {}) => {
      const cells = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q[r] === c ? '♛' : ' ')));
      const light = [], queen = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if ((r + c) % 2 === 0) light.push(key(r, c));
        if (q[r] === c) queen.push(key(r, c));
      }
      return {
        at, say, cells,
        mark: { light, queen, cur: cur ? [key(...cur)] : [], bad: bad.map(([r, c]) => key(r, c)), done: done ? queen : [] },
        vars: { row: Math.min(q.length + 1, n), queens: q.filter(x => x !== undefined).length, solved: done },
      };
    };
    function* place(r) {
      if (r === n) return true;
      const bad = [], safe = [];
      for (let c = 0; c < n; c++) (attacked(r, c) ? bad : safe).push(c);
      if (!safe.length) {
        yield frame('stuck', `Row ${r + 1}: every column is attacked, so no queen fits here. Go back up.`, { bad: bad.map(c => [r, c]) });
        return false;
      }
      yield frame('try', `Row ${r + 1}: columns ${bad.map(c => c + 1).join(', ') || 'none'} are attacked (bad). Columns ${safe.map(c => c + 1).join(', ')} are safe.`, { bad: bad.map(c => [r, c]) });
      for (const c of safe) {
        q[r] = c;
        yield frame('place', `Queen at row ${r + 1}, column ${c + 1}. No queen above attacks it, so keep going.`, { cur: [r, c] });
        if (yield* place(r + 1)) return true;
        q.length = r;
        yield frame('backtrack', `Nothing works below with the queen at column ${c + 1} in row ${r + 1}. Remove it and try the next column.`, { bad: [[r, c]] });
      }
      return false;
    }
    yield frame('start', `An ${n} by ${n} board. Place one queen in each row so that no two share a column or a diagonal.`);
    const ok = yield* place(0);
    yield frame('done', ok ? `All ${n} queens are placed and none attack another. The search stops at the first answer.` : `No placement exists for ${n} queens.`, { done: ok });
  },
  test(n, frames) {
    const last = frames[frames.length - 1];
    if (!last.vars.solved) return `no answer for ${n} queens`;
    const cols = [];
    for (let r = 0; r < n; r++) {
      const hits = last.cells[r].map((v, c) => (v === '♛' ? c : -1)).filter(c => c >= 0);
      if (hits.length !== 1) return `row ${r + 1} has ${hits.length} queens`;
      cols.push(hits[0]);
    }
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      if (cols[a] === cols[b]) return `rows ${a + 1} and ${b + 1} share a column`;
      if (Math.abs(cols[a] - cols[b]) === b - a) return `rows ${a + 1} and ${b + 1} share a diagonal`;
    }
  },
};
