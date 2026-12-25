// Surrounded regions: in a board of X and O, flip every O that is completely surrounded by X. An O is safe when it
// connects, through O cells up, down, left or right, to an O on the border (that region can always leak out). So
// search from every border O and mark what you reach as safe. Then every O that is not safe is enclosed: flip it.
const DEFAULT = { rows: ['XXXX', 'XOOX', 'XXOX', 'XOXX'] };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: DEFAULT,
    // rows of X and O separated by /, like XXX / XOX / XXX
    parse(t) {
      const rows = t.split('/').map(s => s.replace(/\s+/g, '')).filter(Boolean);
      if (!rows.length) throw new Error('Write the rows separated by /, like XXX / XOX / XXX. X is a wall, O is an open cell.');
      if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same length.');
      if (rows.some(r => /[^XO]/.test(r))) throw new Error('Only X and O are allowed.');
      return { rows };
    },
    format: v => v.rows.join(' / '),
    random: (n, rnd) => {
      const H = 4 + rnd(0, 2), W = 4 + rnd(0, 2);
      return { rows: Array.from({ length: H }, () => Array.from({ length: W }, () => (Math.random() < 0.6 ? 'O' : 'X')).join('')) };
    },
    presets: {
      'Classic 4 x 4 (the default)': DEFAULT,
      'Every O touches the border: nothing flips': { rows: ['OOO', 'OXO', 'OOO'] },
      'A big enclosed region flips as one': { rows: ['XXXXX', 'XOOOX', 'XOXOX', 'XOOOX', 'XXXXX'] },
    },
  },
  legend: [{ cls: 'cur', label: 'cell being searched' }, { cls: 'cmp', label: 'neighbour being checked' },
    { cls: 'done', label: 'O connected to the border: stays O' }, { cls: 'bad', label: 'enclosed O: flipping to X' }, { cls: 'wall', label: 'X' }],
  code: {
    cpp: `
void markSafe(vector<string>& board, int r, int c) {
  int H = board.size(), W = board[0].size();
  if (r < 0 || c < 0 || r >= H || c >= W || board[r][c] != 'O') return;  // @bounds
  board[r][c] = 'S';                                                     // @mark
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  for (int k = 0; k < 4; k++)                                            // @explore
    markSafe(board, r + dr[k], c + dc[k]);
}
void solve(vector<string>& board) {
  int H = board.size(), W = board[0].size();                             // @init
  for (int r = 0; r < H; r++) {                                          // @border
    markSafe(board, r, 0);
    markSafe(board, r, W - 1);
  }
  for (int c = 0; c < W; c++) {
    markSafe(board, 0, c);
    markSafe(board, H - 1, c);
  }
  for (int r = 0; r < H; r++)                                            // @scan
    for (int c = 0; c < W; c++) {
      if (board[r][c] == 'O') board[r][c] = 'X';                         // @flip
      else if (board[r][c] == 'S') board[r][c] = 'O';                    // @restore
    }                                                                    // @end
}`,
    py: `
def mark_safe(board, r, c):
    if not (0 <= r < len(board) and 0 <= c < len(board[0])) or board[r][c] != 'O':   # @bounds
        return
    board[r][c] = 'S'                                    # @mark
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):    # @explore
        mark_safe(board, r + dr, c + dc)

def solve(board):
    H, W = len(board), len(board[0])                     # @init
    for r in range(H):                                   # @border
        mark_safe(board, r, 0)
        mark_safe(board, r, W - 1)
    for c in range(W):
        mark_safe(board, 0, c)
        mark_safe(board, H - 1, c)
    for r in range(H):                                   # @scan
        for c in range(W):
            if board[r][c] == 'O':
                board[r][c] = 'X'                        # @flip
            elif board[r][c] == 'S':
                board[r][c] = 'O'                        # @restore
    return board                                         # @end`,
    js: `
function markSafe(board, r, c) {
  if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] !== 'O') return; // @bounds
  board[r][c] = 'S';                                     // @mark
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) // @explore
    markSafe(board, r + dr, c + dc);
}
function solve(board) {
  const H = board.length, W = board[0].length;           // @init
  for (let r = 0; r < H; r++) {                          // @border
    markSafe(board, r, 0);
    markSafe(board, r, W - 1);
  }
  for (let c = 0; c < W; c++) {
    markSafe(board, 0, c);
    markSafe(board, H - 1, c);
  }
  for (let r = 0; r < H; r++)                            // @scan
    for (let c = 0; c < W; c++) {
      if (board[r][c] === 'O') board[r][c] = 'X';        // @flip
      else if (board[r][c] === 'S') board[r][c] = 'O';   // @restore
    }                                                    // @end
}`,
  },
  *run({ rows }) {
    const H = rows.length, W = rows[0].length;
    const key = (r, c) => `${r},${c}`;
    const board = rows.map(r => [...r]);
    const safe = new Set();     // O cells connected to the border
    let cur = null, look = null, flip = null, flips = 0;
    const frame = (at, say) => {
      const cells = [], mark = { cur: [], cmp: [], bad: [], done: [], wall: [] };
      for (let r = 0; r < H; r++) {
        cells.push([]);
        for (let c = 0; c < W; c++) {
          const k = key(r, c), v = board[r][c];
          // one state per cell, most specific first
          const cls = k === cur ? 'cur' : k === look ? 'cmp' : k === flip ? 'bad' : safe.has(k) ? 'done' : v === 'X' ? 'wall' : '';
          if (cls) mark[cls].push(k);
          cells[r].push(v);
        }
      }
      return { at, say, cells, mark, vars: { safe: safe.size, flipped: flips, looking: cur ? `(${cur})` : '-' } };
    };
    function* markFrom(r, c) {
      safe.add(key(r, c)); cur = key(r, c);
      yield frame('mark', `(${r},${c}) is an O connected to the border, so it can never be surrounded. Mark it safe.`);
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc;
        cur = key(r, c);
        if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
        look = key(nr, nc);
        if (board[nr][nc] !== 'O' || safe.has(look)) {
          yield frame('bounds', board[nr][nc] !== 'O' ? `(${nr},${nc}) is X: nothing to mark there.` : `(${nr},${nc}) is already safe.`);
          continue;
        }
        yield frame('explore', `(${nr},${nc}) is an O that is not safe yet: search from it too.`);
        yield* markFrom(nr, nc);
        cur = key(r, c); look = null;
      }
      look = null;
    }
    yield frame('init', 'Look at the border. Each O on the border starts a search that marks every O it can reach.');
    const starts = [];
    for (let r = 0; r < H; r++) starts.push([r, 0], [r, W - 1]);
    for (let c = 0; c < W; c++) starts.push([0, c], [H - 1, c]);
    for (const [r, c] of starts) {
      if (board[r][c] !== 'O' || safe.has(key(r, c))) continue;
      cur = key(r, c);
      yield frame('border', `(${r},${c}) is an O on the border: start a search from it.`);
      yield* markFrom(r, c);
      cur = null; look = null;
    }
    yield frame('scan', 'Every O that is not safe is enclosed by X cells. Scan the board and flip those O cells to X.');
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = key(r, c);
      if (board[r][c] !== 'O' || safe.has(k)) continue;
      cur = k; flip = k;
      yield frame('flip', `(${r},${c}) is an O that no border search reached: it is surrounded, so flip it to X.`);
      board[r][c] = 'X'; flips++;
      flip = null; cur = null;
    }
    const safeCount = safe.size;
    yield frame('end', flips
      ? `Done: ${flips} enclosed O cell${flips === 1 ? '' : 's'} flipped to X. The ${safeCount} O cell${safeCount === 1 ? '' : 's'} connected to the border stay O.`
      : 'Done: no O is enclosed, so nothing flips.');
  },
  test({ rows }, frames) {
    const H = rows.length, W = rows[0].length;
    // brute force: an O stays O only if it is connected to a border O through O cells (breadth-first search)
    const keep = new Set(), queue = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (rows[r][c] !== 'O' || !(r === 0 || c === 0 || r === H - 1 || c === W - 1)) continue;
      keep.add(`${r},${c}`); queue.push([r, c]);
    }
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc, k = `${nr},${nc}`;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || rows[nr][nc] !== 'O' || keep.has(k)) continue;
        keep.add(k); queue.push([nr, nc]);
      }
    }
    const last = frames[frames.length - 1];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const want = rows[r][c] === 'O' && keep.has(`${r},${c}`) ? 'O' : 'X';
      if (last.cells[r][c] !== want) return `cell (${r},${c}): expected ${want}, got ${last.cells[r][c]}`;
    }
  },
};
