// Multi-source BFS: rotting oranges. Every rotten orange goes into the queue at the start, at minute 0, so the rot
// spreads outward from all of them at once. Each orange that is taken from the queue infects its fresh neighbours,
// which rot one minute later. The first time a cell is reached is its earliest rot time, so the last one is the answer.
const DEFAULT = [[2, 1, 1], [1, 1, 0], [0, 1, 1]];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: DEFAULT,
    // numbers separated by spaces, rows separated by /: 0 empty, 1 fresh orange, 2 rotten orange
    parse(t) {
      const rows = t.split('/').map(s => s.trim()).filter(Boolean).map(s => s.split(/[\s,]+/).map(Number));
      if (!rows.length) throw new Error('Write the rows separated by /, like 2 1 1 / 1 1 0 / 0 1 1. 0 is empty, 1 fresh, 2 rotten.');
      if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same length.');
      if (rows.some(r => r.some(v => v !== 0 && v !== 1 && v !== 2))) throw new Error('Only 0 (empty), 1 (fresh) and 2 (rotten) are allowed.');
      return rows;
    },
    format: v => v.map(r => r.join(' ')).join(' / '),
    random: (n, rnd) => {
      const H = 3 + rnd(0, 2), W = 3 + rnd(0, 3);
      const g = Array.from({ length: H }, () => Array.from({ length: W }, () => {
        const p = Math.random();
        return p < 0.1 ? 0 : p < 0.8 ? 1 : 2;
      }));
      if (!g.flat().includes(2)) g[0][0] = 2;
      return g;
    },
    presets: {
      'Classic: the last orange rots at minute 4': DEFAULT,
      'Two sources meet in the middle': [[2, 1, 1, 1, 1, 1, 2]],
      'An orange walled off by empty cells: -1': [[2, 1, 1], [0, 1, 1], [1, 0, 1]],
      'Nothing is fresh: 0 minutes': [[2, 0], [0, 2]],
    },
  },
  legend: [{ cls: 'cur', label: 'rotten orange spreading now' }, { cls: 'cmp', label: 'fresh neighbour it infects' },
    { cls: 'frontier', label: 'in the queue (rotten, not yet spreading)' }, { cls: 'done', label: 'has spread (processed)' }],
  code: {
    cpp: `
int orangesRotting(vector<vector<int>> grid) {
  int H = grid.size(), W = grid[0].size(), fresh = 0, minutes = 0;   // @init
  vector<vector<int>> t(H, vector<int>(W, 0));                       // minute each cell rots
  queue<pair<int, int>> q;
  for (int r = 0; r < H; r++)
    for (int c = 0; c < W; c++) {
      if (grid[r][c] == 2) q.push({r, c});                           // @sources
      else if (grid[r][c] == 1) fresh++;
    }
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  while (!q.empty()) {                                               // @loop
    auto [r, c] = q.front(); q.pop();                                // @pop
    for (int k = 0; k < 4; k++) {                                    // @edge
      int nr = r + dr[k], nc = c + dc[k];
      if (nr < 0 || nc < 0 || nr >= H || nc >= W || grid[nr][nc] != 1) continue;  // @skip
      grid[nr][nc] = 2;                                              // @infect
      t[nr][nc] = t[r][c] + 1;                                       // @time
      minutes = max(minutes, t[nr][nc]);
      fresh--;
      q.push({nr, nc});
    }
  }
  return fresh == 0 ? minutes : -1;                                  // @end
}`,
    py: `
from collections import deque

def oranges_rotting(grid):
    H, W = len(grid), len(grid[0])
    fresh, minutes = 0, 0                                            # @init
    t = [[0] * W for _ in range(H)]                                  # minute each cell rots
    q = deque()
    for r in range(H):
        for c in range(W):
            if grid[r][c] == 2:
                q.append((r, c))                                     # @sources
            elif grid[r][c] == 1:
                fresh += 1
    while q:                                                         # @loop
        r, c = q.popleft()                                           # @pop
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):            # @edge
            nr, nc = r + dr, c + dc
            if not (0 <= nr < H and 0 <= nc < W) or grid[nr][nc] != 1:   # @skip
                continue
            grid[nr][nc] = 2                                         # @infect
            t[nr][nc] = t[r][c] + 1                                  # @time
            minutes = max(minutes, t[nr][nc])
            fresh -= 1
            q.append((nr, nc))
    return minutes if fresh == 0 else -1                             # @end`,
    js: `
function orangesRotting(grid) {
  const H = grid.length, W = grid[0].length;
  let fresh = 0, minutes = 0;                                        // @init
  const t = grid.map(row => row.map(() => 0));                       // minute each cell rots
  const q = [];
  for (let r = 0; r < H; r++)
    for (let c = 0; c < W; c++) {
      if (grid[r][c] === 2) q.push([r, c]);                          // @sources
      else if (grid[r][c] === 1) fresh++;
    }
  for (let i = 0; i < q.length; i++) {                               // @loop
    const [r, c] = q[i];                                             // @pop
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {     // @edge
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= H || nc >= W || grid[nr][nc] !== 1) continue; // @skip
      grid[nr][nc] = 2;                                              // @infect
      t[nr][nc] = t[r][c] + 1;                                       // @time
      minutes = Math.max(minutes, t[nr][nc]);
      fresh--;
      q.push([nr, nc]);
    }
  }
  return fresh === 0 ? minutes : -1;                                 // @end
}`,
  },
  *run(input) {
    const g = input.map(r => [...r]);
    const H = g.length, W = g[0].length;
    const key = (r, c) => `${r},${c}`;
    const time = g.map(r => r.map(() => 0));
    const status = new Map();                 // 'r,c' -> 'queued' | 'done'
    const queue = [];
    let fresh = 0, minute = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (g[r][c] === 2) { queue.push([r, c]); status.set(key(r, c), 'queued'); }
      else if (g[r][c] === 1) fresh++;
    }
    const frame = (at, say, cur = null, look = null, extra = {}) => {
      const cells = [], mark = { cur: [], cmp: [], frontier: [], done: [] };
      for (let r = 0; r < H; r++) {
        cells.push([]);
        for (let c = 0; c < W; c++) {
          const k = key(r, c), v = g[r][c];
          const cls = k === cur ? 'cur' : k === look ? 'cmp' : status.get(k) === 'queued' ? 'frontier' : status.get(k) === 'done' ? 'done' : '';
          if (cls) mark[cls].push(k);
          cells[r].push(v === 0 ? '' : v === 1 ? 'o' : time[r][c]);
        }
      }
      return {
        at, say, cells, mark, ...extra,
        lists: [{ title: 'queue (front on the left)', items: queue.map(([r, c]) => ({ id: key(r, c), label: key(r, c), cls: 'frontier' })) }],
        vars: { minute, fresh, queued: queue.length },
      };
    };
    yield frame('init', `${queue.length} rotten orange${queue.length === 1 ? '' : 's'} go into the queue at minute 0. ${fresh} fresh.`);
    if (fresh === 0) {
      yield frame('end', 'Nothing is fresh, so the answer is 0 minutes.', null, null, { answer: 0 });
      return;
    }
    for (let i = 0; i < queue.length; i++) {
      const [r, c] = queue[i];
      status.set(key(r, c), 'done');
      yield frame('pop', `Take (${r},${c}) from the queue. It rotted at minute ${time[r][c]}, so its fresh neighbours rot at minute ${time[r][c] + 1}.`, key(r, c));
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || g[nr][nc] !== 1) continue;
        g[nr][nc] = 2; time[nr][nc] = time[r][c] + 1; minute = Math.max(minute, time[nr][nc]); fresh--;
        status.set(key(nr, nc), 'queued'); queue.push([nr, nc]);
        yield frame(['infect', 'time'], `(${nr},${nc}) is fresh and touches (${r},${c}): it rots at minute ${time[nr][nc]}.`, key(r, c), key(nr, nc));
      }
    }
    const answer = fresh === 0 ? minute : -1;
    yield frame('end', answer >= 0
      ? `Every orange has rotted. The last one rotted at minute ${answer}.`
      : `${fresh} fresh orange${fresh === 1 ? ' is' : 's are'} cut off from every rotten one, so the answer is -1.`, null, null, { answer });
  },
  test(input, frames) {
    // brute force: simulate minute by minute until nothing changes
    const H = input.length, W = input[0].length;
    const tm = input.map(r => r.map(v => (v === 2 ? 0 : -1)));
    for (let m = 0; ; m++) {
      const newly = [];
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        if (input[r][c] !== 1 || tm[r][c] >= 0) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => {
          const x = r + dr, y = c + dc;
          return x >= 0 && y >= 0 && x < H && y < W && tm[x][y] === m;
        })) newly.push([r, c]);
      }
      if (!newly.length) break;
      for (const [r, c] of newly) tm[r][c] = m + 1;
    }
    const cut = input.some((row, r) => row.some((v, c) => v === 1 && tm[r][c] < 0));
    const want = cut ? -1 : Math.max(0, ...tm.flat());
    const last = frames[frames.length - 1];
    if (last.answer !== want) return `answer: expected ${want}, got ${last.answer}`;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const v = last.cells[r][c];
      if (input[r][c] === 0) { if (v !== '') return `cell (${r},${c}) should be empty`; }
      else if (tm[r][c] >= 0) { if (v !== tm[r][c]) return `cell (${r},${c}): expected minute ${tm[r][c]}, got ${v}`; }
      else if (v !== 'o') return `cell (${r},${c}) should still be fresh`;
    }
  },
};
