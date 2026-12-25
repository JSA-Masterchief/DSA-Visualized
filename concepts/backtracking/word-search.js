// Word search: does the word appear in the grid, spelled by letters that touch side by side (up, down, left or right),
// with no cell used twice? Try each cell as the first letter, then walk the grid depth first. A cell is marked while
// it is on the current path. If no neighbour continues the word, the cell is unmarked (backtracking) and the search
// steps back to the cell before it.
const parse = text => {
  const [body, w = ''] = text.split('|');
  const rows = body.split('/').map(s => s.replace(/[\s,]/g, '').toUpperCase()).filter(Boolean);
  if (!rows.length) throw new Error('Write the grid rows separated by /, like ABCE / SFCS / ADEE.');
  if (rows.some(r => !/^[A-Z]+$/.test(r))) throw new Error('Use letters A to Z in the grid.');
  if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same number of letters.');
  if (rows.length > 6 || rows[0].length > 6) throw new Error('Keep the grid to 6 by 6 or smaller.');
  const word = w.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{1,10}$/.test(word)) throw new Error('After the |, write the word in letters, like | ABCCED');
  return { grid: rows.map(r => [...r]), word };
};

export default {
  viz: 'grid',
  input: {
    kind: 'text', value: { grid: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCCED' },
    parse,
    format: v => v.grid.map(r => r.join('')).join(' / ') + ' | ' + v.word,
    random: (n, rnd) => {
      const H = rnd(2, 4), W = rnd(2, 4), letters = 'ABCDE';
      const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => letters[rnd(0, 4)]));
      let word = '';
      if (Math.random() < 0.7) {
        // a random walk on touching cells, so the word is usually there
        let r = rnd(0, H - 1), c = rnd(0, W - 1);
        const seen = new Set([r * W + c]);
        word = grid[r][c];
        for (let step = rnd(2, 5); step > 0; step--) {
          const opts = [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < H && b < W && !seen.has(a * W + b));
          if (!opts.length) break;
          [r, c] = opts[rnd(0, opts.length - 1)];
          seen.add(r * W + c);
          word += grid[r][c];
        }
      } else {
        word = Array.from({ length: rnd(2, 5) }, () => letters[rnd(0, 4)]).join('');
      }
      return { grid, word };
    },
    presets: {
      'Walking a snake through a 2 by 4 grid': { grid: [['A', 'B', 'C', 'D'], ['E', 'F', 'G', 'H']], word: 'ABCDHGFE' },
      'A cell may not be used twice': { grid: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'ABCB' },
      'Not in the grid at all': { grid: [['A', 'B'], ['C', 'D']], word: 'XY' },
    },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'dim', label: 'tried, then backed out' },
    { cls: 'done', label: 'the word, found' },
  ],
  code: {
    cpp: `
const int DR[] = {-1, 0, 1, 0}, DC[] = {0, 1, 0, -1};

bool dfs(vector<string>& g, const string& w, int r, int c, int k) {   // @start
  if (g[r][c] != w[k]) return false;                       // @mismatch
  if (k == (int)w.size() - 1) return true;                 // @found
  char keep = g[r][c];
  g[r][c] = '#';                                           // @mark
  for (int d = 0; d < 4; d++) {                            // @try
    int nr = r + DR[d], nc = c + DC[d];
    if (nr < 0 || nc < 0 || nr >= (int)g.size() || nc >= (int)g[0].size()) continue;
    if (g[nr][nc] != '#' && dfs(g, w, nr, nc, k + 1)) return true;
  }
  g[r][c] = keep;                                          // @undo
  return false;                                            // @dead
}

bool exist(vector<string> g, const string& w) {
  for (int r = 0; r < (int)g.size(); r++)
    for (int c = 0; c < (int)g[0].size(); c++)
      if (dfs(g, w, r, c, 0)) return true;
  return false;                                            // @done
}`,
    py: `
DR = [-1, 0, 1, 0]
DC = [0, 1, 0, -1]

def dfs(g, w, r, c, k):                                    # @start
    if g[r][c] != w[k]: return False                       # @mismatch
    if k == len(w) - 1: return True                        # @found
    keep = g[r][c]
    g[r][c] = "#"                                          # @mark
    for d in range(4):                                     # @try
        nr, nc = r + DR[d], c + DC[d]
        if 0 <= nr < len(g) and 0 <= nc < len(g[0]) and g[nr][nc] != "#":
            if dfs(g, w, nr, nc, k + 1): return True
    g[r][c] = keep                                         # @undo
    return False                                           # @dead

def exist(grid, w):
    g = [list(row) for row in grid]
    for r in range(len(g)):
        for c in range(len(g[0])):
            if dfs(g, w, r, c, 0): return True
    return False                                           # @done`,
    js: `
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

function dfs(g, w, r, c, k) {                              // @start
  if (g[r][c] !== w[k]) return false;                      // @mismatch
  if (k === w.length - 1) return true;                     // @found
  const keep = g[r][c];
  g[r][c] = '#';                                           // @mark
  for (let d = 0; d < 4; d++) {                            // @try
    const nr = r + DR[d], nc = c + DC[d];
    if (nr < 0 || nc < 0 || nr >= g.length || nc >= g[0].length) continue;
    if (g[nr][nc] !== '#' && dfs(g, w, nr, nc, k + 1)) return true;
  }
  g[r][c] = keep;                                          // @undo
  return false;                                            // @dead
}

function exist(grid, w) {
  const g = grid.map(row => [...row]);
  for (let r = 0; r < g.length; r++)
    for (let c = 0; c < g[0].length; c++)
      if (dfs(g, w, r, c, 0)) return true;
  return false;                                            // @done
}`,
  },
  *run({ grid, word }) {
    const H = grid.length, W = grid[0].length;
    const key = (r, c) => `${r},${c}`;
    const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1], names = ['up', 'right', 'down', 'left'];
    const path = [], dead = new Set();
    let answer = null;
    const onPath = (r, c) => path.some(([a, b]) => a === r && b === c);
    const frame = (at, say) => {
      const letters = path.map(([r, c]) => grid[r][c]).join('');
      return {
        at, say,
        cells: grid.map(row => row.slice()),
        note: `looking for ${word}`,
        mark: {
          cur: answer ? [] : path.map(([r, c]) => key(r, c)),
          dim: [...dead],
          done: answer ? answer.map(([r, c]) => key(r, c)) : [],
        },
        vars: { word, matched: letters || '-', length: path.length },
      };
    };
    function* dfs(r, c, i) {
      path.push([r, c]);
      dead.delete(key(r, c));
      if (grid[r][c] !== word[i]) {
        yield frame('mismatch', `${grid[r][c]} is not ${word[i]}, the letter needed at position ${i + 1}. This cell cannot start this part of the word.`);
        path.pop();
        dead.add(key(r, c));
        return false;
      }
      if (i === word.length - 1) {
        answer = path.map(p => p.slice());
        yield frame('found', `Every letter matched, and no cell was used twice: the path spells ${word}.`);
        return true;
      }
      yield frame('start', `${grid[r][c]} matches letter ${i + 1} of ${word}. Next, look for ${word[i + 1]} beside it.`);
      for (let d = 0; d < 4; d++) {
        const nr = r + DR[d], nc = c + DC[d];
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || onPath(nr, nc)) continue;
        yield frame('try', `Look ${names[d]}: the cell there holds ${grid[nr][nc]}.`);
        if (yield* dfs(nr, nc, i + 1)) return true;
      }
      path.pop();
      dead.add(key(r, c));
      yield frame('undo', `Nothing beside ${grid[r][c]} continues the word. Unmark it and step back.`);
      return false;
    }
    yield frame('start', `Try each cell that could be the first letter. The search walks out from there, one touching cell at a time.`);
    for (let r = 0; r < H && !answer; r++) for (let c = 0; c < W && !answer; c++) {
      yield* dfs(r, c, 0);
    }
    yield { ...frame('done', answer ? `"${word}" is in the grid. The highlighted cells spell it.` : `"${word}" is not in the grid. Every start and every route was tried.`), result: answer };
  },
  test({ grid, word }, frames) {
    const last = frames[frames.length - 1];
    const H = grid.length, W = grid[0].length;
    let exists = false;
    const go = (i, r, c, seen) => {
      if (exists || grid[r][c] !== word[i]) return;
      if (i === word.length - 1) { exists = true; return; }
      seen.add(r * W + c);
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < H && nc < W && !seen.has(nr * W + nc)) go(i + 1, nr, nc, seen);
      }
      seen.delete(r * W + c);
    };
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) go(0, r, c, new Set());
    const p = last.result;
    if (!!p !== exists) return exists ? `missed "${word}" in the grid` : `reported "${word}" but it is not there`;
    if (!p) return;
    if (p.length !== word.length) return 'path has the wrong length';
    for (let i = 0; i < p.length; i++) {
      const [r, c] = p[i];
      if (grid[r][c] !== word[i]) return `path letter ${i + 1} is not ${word[i]}`;
      if (i && Math.abs(r - p[i - 1][0]) + Math.abs(c - p[i - 1][1]) !== 1) return 'path jumps between cells that do not touch';
    }
    if (new Set(p.map(([r, c]) => r * W + c)).size !== p.length) return 'a cell is used twice';
  },
};
