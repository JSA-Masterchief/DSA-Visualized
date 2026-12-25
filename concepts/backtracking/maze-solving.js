// Maze solving: a depth-first walk from S. At each cell try the four neighbours in a fixed order, going into any open
// cell not visited yet. When every neighbour of a cell has been tried without reaching T, that cell is a dead end:
// step back to the cell before it and carry on from there. The cells on the current path are the choices made so far.
const parse = text => {
  const rows = text.split('/').map(s => s.trim());
  if (rows.length < 2) throw new Error('Write at least 2 rows, separated by /.');
  const W = rows[0].length;
  if (rows.some(r => r.length !== W)) throw new Error('Every row needs the same number of cells.');
  if (rows.length > 12 || W > 12) throw new Error('Keep the maze to 12 by 12 or smaller.');
  if (rows.some(r => /[^ST#.]/.test(r))) throw new Error('Use S for the start, T for the target, # for walls and . for open cells.');
  const all = rows.join('');
  if ((all.match(/S/g) || []).length !== 1 || (all.match(/T/g) || []).length !== 1) throw new Error('The maze needs exactly one S and one T.');
  return rows;
};

export default {
  viz: 'grid',
  input: {
    kind: 'text',
    value: ['S..#...', '##.#.#.', '...#.#.', '.###.#.', '.#.....', '.#.###.', '.....#T'],
    parse,
    format: v => v.join(' / '),
    random: (n, rnd) => {
      const H = 7, W = 7;
      const rows = [];
      for (let r = 0; r < H; r++) {
        let row = '';
        for (let c = 0; c < W; c++) {
          const edge = (r === 0 && c === 0) || (r === H - 1 && c === W - 1);
          if (edge) row += (r === 0 ? 'S' : 'T');
          else row += rnd(1, 10) <= 3 ? '#' : '.';
        }
        rows.push(row);
      }
      return rows;
    },
    presets: {
      'Walled in (no route)': ['S.#', '##.', '..T'],
      'Target next door': ['ST.', '###', '...'],
      'Winding corridor': ['S..#.', '##.#.', '..#..', '.##.#', '...#T'],
    },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'dim', label: 'dead end (ruled out)' },
    { cls: 'done', label: 'route to T' },
    { cls: 'wall', label: 'wall' },
  ],
  code: {
    cpp: `
const int DR[] = {-1, 0, 1, 0}, DC[] = {0, 1, 0, -1};

bool dfs(const vector<string>& g, int r, int c, vector<vector<bool>>& seen, vector<pair<int,int>>& path) {  // @start
  if (g[r][c] == 'T') return true;                                  // @done
  for (int d = 0; d < 4; d++) {                                     // @try
    int nr = r + DR[d], nc = c + DC[d];
    if (nr < 0 || nc < 0 || nr >= (int)g.size() || nc >= (int)g[0].size()) continue;
    if (g[nr][nc] == '#' || seen[nr][nc]) continue;                 // @blocked
    seen[nr][nc] = true;
    path.push_back({nr, nc});                                       // @step
    if (dfs(g, nr, nc, seen, path)) return true;
    path.pop_back();                                                // @back
  }
  return false;                                                     // @dead
}`,
    py: `
DR = [-1, 0, 1, 0]
DC = [0, 1, 0, -1]

def dfs(g, r, c, seen, path):                                       # @start
    if g[r][c] == 'T':                                              # @done
        return True
    for d in range(4):                                              # @try
        nr, nc = r + DR[d], c + DC[d]
        if not (0 <= nr < len(g) and 0 <= nc < len(g[0])):
            continue
        if g[nr][nc] == '#' or seen[nr][nc]:                        # @blocked
            continue
        seen[nr][nc] = True
        path.append((nr, nc))                                       # @step
        if dfs(g, nr, nc, seen, path):
            return True
        path.pop()                                                  # @back
    return False                                                    # @dead`,
    js: `
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

function dfs(g, r, c, seen, path) {                                 // @start
  if (g[r][c] === 'T') return true;                                 // @done
  for (let d = 0; d < 4; d++) {                                     // @try
    const nr = r + DR[d], nc = c + DC[d];
    if (nr < 0 || nc < 0 || nr >= g.length || nc >= g[0].length) continue;
    if (g[nr][nc] === '#' || seen[nr][nc]) continue;                // @blocked
    seen[nr][nc] = true;
    path.push([nr, nc]);                                            // @step
    if (dfs(g, nr, nc, seen, path)) return true;
    path.pop();                                                     // @back
  }
  return false;                                                     // @dead
}`,
  },
  *run(rows) {
    const H = rows.length, W = rows[0].length;
    const k = (r, c) => `${r},${c}`;
    let S = null, T = null;
    const walls = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === 'S') S = [r, c];
      if (ch === 'T') T = [r, c];
      if (ch === '#') walls.push(k(r, c));
    }));
    const seen = new Set([k(...S)]);
    const path = [S];
    const dead = [];
    const names = ['up', 'right', 'down', 'left'];
    const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
    const isOpen = (r, c) => r >= 0 && c >= 0 && r < H && c < W && rows[r][c] !== '#';
    const frame = (at, say, done = false) => ({
      at, say,
      cells: rows.map(row => [...row].map(ch => (ch === 'S' || ch === 'T' ? ch : ' '))),
      mark: {
        wall: walls,
        cur: done ? [] : path.map(([r, c]) => k(r, c)),
        dim: dead.slice(),
        done: done ? path.map(([r, c]) => k(r, c)) : [k(...T)],
      },
      vars: { steps: path.length - 1, dead_ends: dead.length },
      path: done ? path.map(p => p.slice()) : null,
    });
    function* dfs(r, c) {
      if (r === T[0] && c === T[1]) {
        yield frame('done', `Reached T after ${path.length - 1} steps. The highlighted path is one route.`, true);
        return true;
      }
      for (let d = 0; d < 4; d++) {
        const nr = r + DR[d], nc = c + DC[d];
        if (!isOpen(nr, nc) || seen.has(k(nr, nc))) continue;
        seen.add(k(nr, nc));
        path.push([nr, nc]);
        yield frame('step', `Move ${names[d]} to row ${nr + 1}, column ${nc + 1}.`);
        if (yield* dfs(nr, nc)) return true;
        path.pop();
        dead.push(k(nr, nc));
        yield frame('back', `Nothing past row ${nr + 1}, column ${nc + 1} reaches T. It is a dead end, so step back.`);
      }
      return false;
    }
    yield frame('start', 'Start at S. Walk into open cells, trying up, right, down, then left.');
    if (!(yield* dfs(S[0], S[1]))) {
      yield frame('dead', `Every route from S ends in a dead end. T cannot be reached.`);
    }
  },
  test(rows, frames) {
    const last = frames[frames.length - 1];
    const H = rows.length, W = rows[0].length;
    let S = null, T = null;
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'S') S = [r, c]; if (ch === 'T') T = [r, c]; }));
    // breadth-first search as the independent answer
    const dist = new Map([[`${S}`, 0]]), queue = [S];
    for (let h = 0; h < queue.length; h++) {
      const [r, c] = queue[h];
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || rows[nr][nc] === '#' || dist.has(`${[nr, nc]}`)) continue;
        dist.set(`${[nr, nc]}`, 0); queue.push([nr, nc]);
      }
    }
    const reachable = dist.has(`${T}`);
    if (!!last.path !== reachable) return `solver found a route: ${!!last.path}, breadth-first search says ${reachable}`;
    if (!reachable) return;
    const p = last.path;
    if (`${p[0]}` !== `${S}` || `${p[p.length - 1]}` !== `${T}`) return 'route does not run from S to T';
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return `route jumps between non-neighbours at step ${i}`;
      if (rows[b[0]][b[1]] === '#') return `route goes through a wall at step ${i}`;
    }
  },
};
