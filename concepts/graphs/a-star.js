// A* (A-star): Dijkstra's search with a guess. Each cell gets f = g + h, where g is the steps taken so far and h is
// an estimate of the steps still to go (here the Manhattan distance to the target, which never overestimates on a
// grid). Always expanding the lowest f first heads toward the target and explores far fewer cells than BFS.
const DEFAULT = {
  rows: ['S..#...', '.#.#.#.', '.#...#.', '.####..', '...#..T'],
};
export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: DEFAULT,
    // a maze: rows separated by /. S = start, T = target, # = wall, . = open cell
    parse(t) {
      const rows = t.split('/').map(s => s.trim()).filter(Boolean);
      if (rows.length < 2) throw new Error('Write the maze rows separated by /, like S.#T / ....T. Use S for the start, T for the target, # for walls.');
      if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same length.');
      if (rows.some(r => /[^ST#.]/.test(r))) throw new Error('Only S, T, # and . are allowed in the maze.');
      const all = rows.join('');
      if ((all.match(/S/g) || []).length !== 1 || (all.match(/T/g) || []).length !== 1) throw new Error('The maze needs exactly one S (start) and one T (target).');
      return { rows };
    },
    format: v => v.rows.join(' / '),
    random: (n, rnd) => {
      const H = 5 + rnd(0, 2), W = 7 + rnd(0, 2);
      const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) =>
        r === 0 && c === 0 ? 'S' : r === H - 1 && c === W - 1 ? 'T' : Math.random() < 0.28 ? '#' : '.').join(''));
      return { rows };
    },
    presets: {
      'A maze with a long detour': DEFAULT,
      'Open room: A* heads straight for T': { rows: ['S.......', '........', '........', '.......T'] },
      'Walled off: no path exists': { rows: ['S.#..', '.##..', '..#.T'] },
    } },
  legend: [{ cls: 'frontier', label: 'open set (found, not yet expanded)' }, { cls: 'visited', label: 'closed set (expanded)' }, { cls: 'cur', label: 'expanding now' }, { cls: 'cmp', label: 'neighbour being updated' }, { cls: 'done', label: 'the path' }, { cls: 'wall', label: 'wall' }],
  code: {
    cpp: `
int aStar(const vector<string>& grid, int sr, int sc, int tr, int tc) {
  int H = grid.size(), W = grid[0].size();
  auto h = [&](int r, int c) { return abs(r - tr) + abs(c - tc); };  // @heuristic
  using St = tuple<int, int, int, int>;                              // (f, g, row, col)
  priority_queue<St, vector<St>, greater<St>> open;                  // @init
  vector<vector<int>> best(H, vector<int>(W, INT_MAX));
  best[sr][sc] = 0;
  open.push({h(sr, sc), 0, sr, sc});
  int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
  while (!open.empty()) {                                            // @loop
    auto [f, g, r, c] = open.top(); open.pop();                      // @pop
    if (g > best[r][c]) continue;                                    // @stale
    if (r == tr && c == tc) return g;                                // @goal
    for (int k = 0; k < 4; k++) {                                    // @edge
      int nr = r + dr[k], nc = c + dc[k];
      if (nr < 0 || nc < 0 || nr >= H || nc >= W || grid[nr][nc] == '#') continue;  // @wall
      if (g + 1 < best[nr][nc]) {                                    // @relax
        best[nr][nc] = g + 1;
        open.push({g + 1 + h(nr, nc), g + 1, nr, nc});               // @push
      }
    }
  }
  return -1;                                                         // @end
}`,
    py: `
import heapq

def a_star(grid, s, t):
    H, W = len(grid), len(grid[0])
    h = lambda r, c: abs(r - t[0]) + abs(c - t[1])          # @heuristic
    best = {s: 0}
    open_ = [(h(*s), 0, s)]                                  # @init
    while open_:                                             # @loop
        f, g, (r, c) = heapq.heappop(open_)                  # @pop
        if g > best[(r, c)]:                                 # @stale
            continue
        if (r, c) == t:                                      # @goal
            return g
        for dr, dc in ((-1, 0), (0, 1), (1, 0), (0, -1)):   # @edge
            nr, nc = r + dr, c + dc
            if not (0 <= nr < H and 0 <= nc < W) or grid[nr][nc] == '#':   # @wall
                continue
            if g + 1 < best.get((nr, nc), float('inf')):     # @relax
                best[(nr, nc)] = g + 1
                heapq.heappush(open_, (g + 1 + h(nr, nc), g + 1, (nr, nc)))  # @push
    return None                                              # @end`,
    js: `
function aStar(grid, s, t) {
  const H = grid.length, W = grid[0].length;
  const h = (r, c) => Math.abs(r - t[0]) + Math.abs(c - t[1]);  // @heuristic
  const best = new Map([[s.join(), 0]]);
  const open = new MinHeap([[h(...s), 0, s]]);                  // @init
  while (open.size) {                                           // @loop
    const [f, g, [r, c]] = open.pop();                          // @pop
    if (g > best.get([r, c].join())) continue;                  // @stale
    if (r === t[0] && c === t[1]) return g;                     // @goal
    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) { // @edge
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= H || nc >= W || grid[nr][nc] === '#') continue; // @wall
      const key = [nr, nc].join();
      if (g + 1 < (best.get(key) ?? Infinity)) {                // @relax
        best.set(key, g + 1);
        open.push([g + 1 + h(nr, nc), g + 1, [nr, nc]]);        // @push
      }
    }
  }
  return null;                                                  // @end
}`,
  },
  *run({ rows }) {
    const H = rows.length, W = rows[0].length;
    let sr = 0, sc = 0, tr = 0, tc = 0;
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'S') { sr = r; sc = c; } if (ch === 'T') { tr = r; tc = c; } }));
    const key = (r, c) => `${r},${c}`, cellOf = k => k.split(',').map(Number);
    const hF = (r, c) => Math.abs(r - tr) + Math.abs(c - tc);
    const g = new Map([[key(sr, sc), 0]]), parent = new Map();
    const open = new Set([key(sr, sc)]), closed = new Set();
    const fOf = k => { const [r, c] = cellOf(k); return g.get(k) + hF(r, c); };
    const frame = (at, say, { cur, look, path = [], found = null } = {}) => {
      const cells = [], mark = { frontier: [], visited: [], wall: [], cur: [], cmp: [], done: [] };
      const onPath = new Set(path.map(([r, c]) => key(r, c)));
      for (let r = 0; r < H; r++) {
        cells.push([]);
        for (let c = 0; c < W; c++) {
          const k = key(r, c), ch = rows[r][c];
          if (ch === '#') { cells[r].push('#'); mark.wall.push(k); continue; }
          // one state per cell, most specific first (the CSS would otherwise let the later class win)
          const cls = onPath.has(k) ? 'done' : k === cur ? 'cur' : k === look ? 'cmp' : closed.has(k) ? 'visited' : open.has(k) ? 'frontier' : null;
          if (cls) mark[cls].push(k);
          cells[r].push(ch === 'S' || ch === 'T' ? ch : open.has(k) || closed.has(k) ? fOf(k) : '');
        }
      }
      return { at, say, cells, mark, vars: { g: cur ? g.get(cur) : '-', open: open.size, closed: closed.size }, path, found };
    };
    yield frame('init', `Start at S = (${sr},${sc}) with g = 0 and h = ${hF(sr, sc)} (the steps still to go, counted straight), so f = ${hF(sr, sc)}.`);
    while (open.size) {
      let pick = null;
      for (const k of open) {
        const [r, c] = cellOf(k), f = fOf(k), h = hF(r, c);
        if (!pick || f < pick.f || (f === pick.f && h < pick.h)) pick = { k, f, h };
      }
      const k = pick.k, [r, c] = cellOf(k), gc = g.get(k);
      yield frame('pop', `Take (${r},${c}): g = ${gc}, h = ${pick.h}, f = ${pick.f}. It has the lowest f in the open set.`, { cur: k });
      open.delete(k); closed.add(k);
      if (r === tr && c === tc) {
        const path = [];
        for (let p = k; p !== undefined; p = parent.get(p)) path.unshift(cellOf(p));
        yield frame('goal', `Reached T after ${gc} steps. Follow the parent links back to S for the path.`, { cur: k, path, found: gc });
        yield frame('end', `Path found: ${gc} steps. A* expanded ${closed.size} cells.`, { path, found: gc });
        return;
      }
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || rows[nr][nc] === '#') continue;
        const nk = key(nr, nc);
        if (closed.has(nk)) continue;
        if (!g.has(nk) || gc + 1 < g.get(nk)) {
          g.set(nk, gc + 1); parent.set(nk, k); open.add(nk);
          yield frame('relax', `Neighbour (${nr},${nc}): g = ${gc + 1}, h = ${hF(nr, nc)}, f = ${gc + 1 + hF(nr, nc)}. Add it to the open set.`, { cur: k, look: nk });
        }
      }
    }
    yield frame('end', 'No path: the open set ran out before reaching T, so T cannot be reached from S.', { found: null });
  },
  test({ rows }, frames) {
    const H = rows.length, W = rows[0].length;
    let s = null, t = null;
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'S') s = [r, c]; if (ch === 'T') t = [r, c]; }));
    // brute force: breadth-first search gives the fewest steps on an unweighted grid
    const dist = new Map([[s.join(), 0]]), queue = [s];
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W || rows[nr][nc] === '#' || dist.has([nr, nc].join())) continue;
        dist.set([nr, nc].join(), dist.get([r, c].join()) + 1); queue.push([nr, nc]);
      }
    }
    const want = dist.has(t.join()) ? dist.get(t.join()) : null;
    const last = frames[frames.length - 1];
    if (last.found !== want) return `path length: expected ${want}, got ${last.found}`;
    if (want === null) return;
    const p = last.path;
    if (p.length !== want + 1) return `path has ${p.length} cells, expected ${want + 1}`;
    if (p[0].join() !== s.join() || p[p.length - 1].join() !== t.join()) return 'path does not run from S to T';
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return `path jumps between ${a} and ${b}`;
      if (rows[b[0]][b[1]] === '#') return `path goes through a wall at ${b}`;
    }
  },
};
