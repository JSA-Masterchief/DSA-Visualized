// Path with minimum effort: a grid of heights. The effort of a path is the biggest jump in height between two
// neighbouring cells on it. Dijkstra still works, with one change: the cost of reaching a neighbour is not a sum but
// the maximum, max(effort so far, this step). That never gets smaller along a path, so settling the smallest effort
// first is safe. Each cell shows its effort / its height.
const DEFAULT = [[1, 2, 2], [3, 8, 2], [5, 3, 5]];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: DEFAULT,
    // rows of heights separated by /, like 1 2 2 / 3 8 2 / 5 3 5
    parse(t) {
      const rows = t.split('/').map(s => s.trim()).filter(Boolean).map(s => s.split(/[\s,]+/).filter(Boolean).map(Number));
      if (rows.length < 2 || rows[0].length < 2) throw new Error('Write at least a 2 x 2 grid of heights, rows separated by /, like 1 2 / 3 4.');
      if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same number of heights.');
      if (rows.some(r => r.some(x => !Number.isInteger(x) || x < 0))) throw new Error('Heights must be whole numbers, 0 or more.');
      return rows;
    },
    format: v => v.map(r => r.join(' ')).join(' / '),
    random: (n, rnd) => {
      const H = rnd(3, 5), W = rnd(3, 5);
      return Array.from({ length: H }, () => Array.from({ length: W }, () => rnd(0, 9)));
    },
    presets: {
      'Classic 3 x 3 (the default)': DEFAULT,
      'A flat floor: the effort is 0': [[4, 4, 4], [4, 4, 4], [4, 4, 4]],
      'A tall wall: walk around it at effort 0': [[1, 9, 1], [1, 9, 1], [1, 1, 1]],
    },
  },
  legend: [{ cls: 'cur', label: 'cell being expanded' }, { cls: 'cmp', label: 'neighbour being checked' },
    { cls: 'frontier', label: 'in the queue (best effort so far)' }, { cls: 'visited', label: 'settled (final effort)' }, { cls: 'done', label: 'the path with the least effort' }],
  code: {
    cpp: `
int minEffort(const vector<vector<int>>& h) {
  int H = h.size(), W = h[0].size();
  vector<vector<int>> effort(H, vector<int>(W, INT_MAX));  // @init
  effort[0][0] = 0;
  using St = tuple<int, int, int>;                         // (effort, row, col)
  priority_queue<St, vector<St>, greater<St>> pq;
  pq.push({0, 0, 0});
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  while (!pq.empty()) {                                    // @loop
    auto [e, r, c] = pq.top(); pq.pop();                   // @pop
    if (e > effort[r][c]) continue;                        // @stale
    if (r == H - 1 && c == W - 1) return e;                // @goal
    for (int k = 0; k < 4; k++) {                          // @edge
      int nr = r + dr[k], nc = c + dc[k];
      if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
      int ne = max(e, abs(h[r][c] - h[nr][nc]));           // @relax
      if (ne < effort[nr][nc]) {                           // @test
        effort[nr][nc] = ne;                               // @update
        pq.push({ne, nr, nc});
      }
    }
  }
  return -1;                                               // @end
}`,
    py: `
import heapq

def min_effort(h):
    H, W = len(h), len(h[0])
    effort = [[float('inf')] * W for _ in range(H)]          # @init
    effort[0][0] = 0
    pq = [(0, 0, 0)]                                         # (effort, row, col)
    while pq:                                                # @loop
        e, r, c = heapq.heappop(pq)                          # @pop
        if e > effort[r][c]:                                 # @stale
            continue
        if (r, c) == (H - 1, W - 1):                         # @goal
            return e
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):    # @edge
            nr, nc = r + dr, c + dc
            if not (0 <= nr < H and 0 <= nc < W):
                continue
            ne = max(e, abs(h[r][c] - h[nr][nc]))            # @relax
            if ne < effort[nr][nc]:                          # @test
                effort[nr][nc] = ne                          # @update
                heapq.heappush(pq, (ne, nr, nc))
    return None                                              # @end`,
    js: `
function minEffort(h) {
  const H = h.length, W = h[0].length;
  const effort = Array.from({ length: H }, () => Array(W).fill(Infinity)); // @init
  effort[0][0] = 0;
  const pq = new MinHeap([[0, 0, 0]]);                       // [effort, row, col]
  while (pq.size) {                                          // @loop
    const [e, r, c] = pq.pop();                              // @pop
    if (e > effort[r][c]) continue;                          // @stale
    if (r === H - 1 && c === W - 1) return e;                // @goal
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // @edge
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
      const ne = Math.max(e, Math.abs(h[r][c] - h[nr][nc])); // @relax
      if (ne < effort[nr][nc]) {                             // @test
        effort[nr][nc] = ne;                                 // @update
        pq.push([ne, nr, nc]);
      }
    }
  }
  return null;                                               // @end
}`,
  },
  *run(h) {
    const H = h.length, W = h[0].length;
    const key = (r, c) => `${r},${c}`, cellOf = k => k.split(',').map(Number);
    const eff = new Map([[key(0, 0), 0]]), settled = new Set(), parent = new Map();
    let pq = [[0, 0, 0]];      // [effort, row, col]
    let cur = null, look = null, path = [], answer = null;
    const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    const frame = (at, say) => {
      const cells = [], mark = { cur: [], cmp: [], visited: [], frontier: [], done: [] };
      const onPath = new Set(path.map(([r, c]) => key(r, c)));
      const live = new Set(pq.filter(([e, r, c]) => !settled.has(key(r, c)) && e === eff.get(key(r, c))).map(([, r, c]) => key(r, c)));
      for (let r = 0; r < H; r++) {
        cells.push([]);
        for (let c = 0; c < W; c++) {
          const k = key(r, c), e = eff.get(k);
          // one state per cell, most specific first
          const cls = onPath.has(k) ? 'done' : k === cur ? 'cur' : k === look ? 'cmp' : settled.has(k) ? 'visited' : live.has(k) ? 'frontier' : '';
          if (cls) mark[cls].push(k);
          cells[r].push(`${e === undefined ? '∞' : e} / ${h[r][c]}`);
        }
      }
      const sorted = [...pq].sort(cmp);
      return {
        at, say, size: 56, note: 'cell: effort / height', cells, mark, path,
        lists: [{ title: 'priority queue (smallest effort first)', items: sorted.map(([e, r, c], i) => {
          const dead = settled.has(key(r, c)) || e > eff.get(key(r, c));
          return { id: `${r},${c}@${e}`, label: `(${r},${c}):${e}`, cls: dead ? 'dim' : i === 0 ? 'cur' : 'frontier' };
        }) }],
        vars: { settled: settled.size, queue: pq.length, answer: answer ?? '-' },
      };
    };
    yield frame('init', 'Start at the top-left cell with effort 0. Effort is the biggest height jump on the path so far.');
    while (pq.length) {
      pq.sort(cmp);
      const [e, r, c] = pq.shift();
      const k = key(r, c);
      cur = k; look = null;
      if (settled.has(k) || e > eff.get(k)) {
        yield frame('stale', `(${r},${c}) with effort ${e} is out of date: it was reached with effort ${eff.get(k)}. Skip it.`);
        continue;
      }
      settled.add(k);
      yield frame('pop', `Take (${r},${c}): effort ${e} is the smallest in the queue, so it is final.`);
      if (r === H - 1 && c === W - 1) {
        path = [];
        for (let p = k; p !== undefined; p = parent.get(p)) path.unshift(cellOf(p));
        answer = e;
        yield frame('goal', `Reached the bottom-right cell with effort ${e}. The green path has no jump bigger than ${e}.`);
        break;
      }
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
        const nk = key(nr, nc);
        if (settled.has(nk)) continue;
        const step = Math.abs(h[r][c] - h[nr][nc]), ne = Math.max(e, step);
        look = nk;
        if (!eff.has(nk) || ne < eff.get(nk)) {
          eff.set(nk, ne); parent.set(nk, k); pq.push([ne, nr, nc]);
          yield frame('update', `(${nr},${nc}) has height ${h[nr][nc]}: the step is |${h[r][c]} − ${h[nr][nc]}| = ${step}, so the effort is max(${e}, ${step}) = ${ne}. Better than before: queue it.`);
        } else {
          yield frame('relax', `(${nr},${nc}) has height ${h[nr][nc]}: the step is ${step}, so the effort is max(${e}, ${step}) = ${ne}. Not better than ${eff.get(nk)}.`);
        }
        look = null;
      }
    }
    yield frame('end', answer === null
      ? 'No path was found.'
      : `Minimum effort is ${answer}: the best path never jumps by more than ${answer}. Follow the green cells.`);
  },
  test(h, frames) {
    const H = h.length, W = h[0].length;
    // brute force: try each possible limit in increasing order; the first limit that lets you walk from the start
    // to the finish using only steps no bigger than it is the answer
    const limits = new Set([0]);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (r + 1 < H) limits.add(Math.abs(h[r][c] - h[r + 1][c]));
      if (c + 1 < W) limits.add(Math.abs(h[r][c] - h[r][c + 1]));
    }
    let want = null;
    for (const t of [...limits].sort((a, b) => a - b)) {
      const seen = new Set(['0,0']), q = [[0, 0]];
      while (q.length) {
        const [r, c] = q.shift();
        for (const [dr, dc] of DIRS) {
          const nr = r + dr, nc = c + dc, k = `${nr},${nc}`;
          if (nr < 0 || nc < 0 || nr >= H || nc >= W || seen.has(k) || Math.abs(h[r][c] - h[nr][nc]) > t) continue;
          seen.add(k); q.push([nr, nc]);
        }
      }
      if (seen.has(`${H - 1},${W - 1}`)) { want = t; break; }
    }
    const last = frames[frames.length - 1];
    if (last.vars.answer !== want) return `effort: expected ${want}, got ${last.vars.answer}`;
    const p = last.path;
    if (p[0].join() !== '0,0' || p[p.length - 1].join() !== `${H - 1},${W - 1}`) return 'the path does not run from start to finish';
    let biggest = 0;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return `path jumps between ${a} and ${b}`;
      biggest = Math.max(biggest, Math.abs(h[a[0]][a[1]] - h[b[0]][b[1]]));
    }
    if (biggest !== want) return `the path's biggest jump is ${biggest}, expected ${want}`;
  },
};
