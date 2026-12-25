// Count the shortest paths: Dijkstra that also counts routes. Each city keeps two numbers: its shortest distance and
// how many shortest routes reach it. A strictly shorter route replaces both (its count is copied from the city
// before it). A route of exactly the same length adds its count to the total. With positive weights a settled city's
// count is final, because every route into it comes from a city that was settled earlier.
const G = {
  nodes: [{ id: 'A', x: 0, y: 160 }, { id: 'B', x: 150, y: 60 }, { id: 'C', x: 300, y: 20 }, { id: 'D', x: 260, y: 200 },
    { id: 'E', x: 120, y: 330 }, { id: 'F', x: 400, y: 140 }, { id: 'G', x: 520, y: 260 }],
  edges: [['A', 'G', 7], ['A', 'B', 2], ['B', 'C', 3], ['B', 'D', 3], ['G', 'D', 3], ['D', 'F', 1], ['G', 'F', 1], ['C', 'F', 1], ['A', 'E', 5], ['E', 'G', 2]],
  directed: false, start: 'A',
};
const fmtWays = n => `${n} way${n === 1 ? '' : 's'}`;
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 8], weights: [1, 9], directed: false,
    presets: {
      'Four routes reach G at the shortest length (the default)': G,
      'Two equal routes: the count doubles': { nodes: [{ id: 'S', x: 0, y: 100 }, { id: 'A', x: 170, y: 0 }, { id: 'B', x: 170, y: 200 }, { id: 'T', x: 340, y: 100 }],
        edges: [['S', 'A', 1], ['S', 'B', 1], ['A', 'T', 1], ['B', 'T', 1]], directed: false, start: 'S' },
      'Longer routes do not count': { nodes: [{ id: 'S', x: 0, y: 100 }, { id: 'A', x: 170, y: 0 }, { id: 'B', x: 170, y: 200 }, { id: 'C', x: 340, y: 200 }, { id: 'T', x: 340, y: 0 }],
        edges: [['S', 'A', 1], ['A', 'T', 1], ['S', 'B', 1], ['B', 'C', 1], ['C', 'T', 5]], directed: false, start: 'S' },
      'No route at all: 0 ways': { nodes: [{ id: 'S', x: 0, y: 60 }, { id: 'A', x: 170, y: 60 }, { id: 'B', x: 340, y: 0 }, { id: 'T', x: 340, y: 150 }],
        edges: [['S', 'A', 3], ['B', 'T', 2]], directed: false, start: 'S' },
    } },
  legend: [{ cls: 'cur', label: 'city being settled' }, { cls: 'cmp', label: 'route being checked' },
    { cls: 'frontier', label: 'in the queue' }, { cls: 'done', label: 'settled (distance and count final)' }, { cls: 'path', label: 'arrow on a shortest route' }],
  code: {
    cpp: `
pair<vector<long long>, vector<long long>> countPaths(int n, const vector<vector<pair<int,int>>>& adj, int src) {
  const long long INF = LLONG_MAX / 4;
  vector<long long> dist(n, INF), ways(n, 0);                // @init
  dist[src] = 0; ways[src] = 1;
  priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
  pq.push({0, src});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();                        // @pop
    if (d > dist[u]) continue;                               // @stale
    for (auto [v, w] : adj[u]) {                             // @edge
      long long nd = d + w;                                  // @relax
      if (nd < dist[v]) {                                    // @update
        dist[v] = nd; ways[v] = ways[u];
        pq.push({nd, v});
      } else if (nd == dist[v]) {                            // @tie
        ways[v] += ways[u];
      }
    }
  }
  return {dist, ways};                                       // @end
}`,
    py: `
import heapq

def count_paths(n, adj, src):
    INF = float('inf')
    dist, ways = [INF] * n, [0] * n                          # @init
    dist[src], ways[src] = 0, 1
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)                             # @pop
        if d > dist[u]:                                      # @stale
            continue
        for v, w in adj[u]:                                  # @edge
            nd = d + w                                       # @relax
            if nd < dist[v]:                                 # @update
                dist[v], ways[v] = nd, ways[u]
                heapq.heappush(pq, (nd, v))
            elif nd == dist[v]:                              # @tie
                ways[v] += ways[u]
    return dist, ways                                        # @end`,
    js: `
function countPaths(n, adj, src) {
  const dist = Array(n).fill(Infinity), ways = Array(n).fill(0); // @init
  dist[src] = 0; ways[src] = 1;
  const pq = new MinHeap([[0, src]]);
  while (pq.size) {
    const [d, u] = pq.pop();                             // @pop
    if (d > dist[u]) continue;                           // @stale
    for (const [v, w] of adj[u]) {                       // @edge
      const nd = d + w;                                  // @relax
      if (nd < dist[v]) {                                // @update
        dist[v] = nd; ways[v] = ways[u];
        pq.push([nd, v]);
      } else if (nd === dist[v]) ways[v] += ways[u];     // @tie
    }
  }
  return { dist, ways };                                 // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v, w] of g.edges) {
      if (!(w > 0)) throw new Error('Counting routes needs positive weights (1 or more).');
      adj.get(u).push([v, w]);
      if (!g.directed) adj.get(v).push([u, w]);
    }
    const fmt = d => (d === Infinity ? '∞' : d);
    const dist = Object.fromEntries(ids.map(id => [id, Infinity])), ways = Object.fromEntries(ids.map(id => [id, 0]));
    dist[g.start] = 0; ways[g.start] = 1;
    const settled = new Set();
    let pq = [[0, g.start]];
    let cur = null, look = null;
    const cmp = (a, b) => a[0] - b[0] || String(a[1]).localeCompare(String(b[1]));
    const f = (at, say, extra = {}) => {
      const node = {}, edge = {}, label = {};
      for (const [, v] of pq) if (!settled.has(v)) node[v] = 'frontier';
      for (const v of settled) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      if (extra.final) for (const [u, v, w] of g.edges) {
        const on = (x, y, c) => dist[x] !== Infinity && dist[x] + c === dist[y];
        if (on(u, v, w) || (!g.directed && on(v, u, w))) edge[`${u}-${v}`] = 'path';
      }
      for (const v of ids) label[v] = `${fmt(dist[v])} / ${ways[v]}`;
      return {
        at, say, node, edge, label, hideWeights: false,
        lists: [{ title: 'priority queue (smallest distance first)', items: [...pq].sort(cmp).map(([d, v], i) => ({ id: `${v}@${d}`, label: `${v}:${d}`, cls: i === 0 ? 'cur' : '' })) }],
        vars: { settled: settled.size, queue: pq.length, city: cur ?? '-' },
      };
    };
    yield f('init', `Start at ${g.start}: distance 0 and 1 way to be there. Every other city is ∞ with 0 ways.`);
    while (pq.length) {
      pq.sort(cmp);
      const [d, u] = pq.shift();
      cur = u; look = null;
      if (settled.has(u) || d > dist[u]) {
        yield f('stale', `${u} at ${d} is an old entry: its best distance is ${dist[u]}. Skip it.`);
        continue;
      }
      settled.add(u);
      yield f('pop', `Take ${u}: distance ${d} is final, and its ${fmtWays(ways[u])} to get there are final too.`);
      for (const [v, w] of adj.get(u)) {
        if (settled.has(v)) continue;
        const nd = d + w, before = dist[v];
        look = [u, v, 'relax'];
        if (nd < dist[v]) {
          dist[v] = nd; ways[v] = ways[u]; pq.push([nd, v]);
          yield f('update', `${u}→${v} (${w}): ${d} + ${w} = ${nd}, shorter than ${fmt(before)}. ${v} starts again with ${fmtWays(ways[u])} from ${u}.`);
        } else if (nd === dist[v]) {
          ways[v] += ways[u];
          yield f('tie', `${u}→${v} (${w}): ${nd} ties the best distance to ${v}. Add ${ways[u]} to its count: it is now ${fmtWays(ways[v])}.`);
        } else {
          yield f('relax', `${u}→${v} (${w}): ${nd} is longer than ${dist[v]}. Ignore it.`);
        }
        look = null;
      }
      cur = null;
    }
    yield f('end', `Done. Each label is distance / number of shortest routes from ${g.start}. Green arrows are the ones used by those routes.`, { final: true });
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: all-pairs distances (Floyd-Warshall); then count the routes by walking the shortest-distance
    // arrows in order of distance, which is a separate method from Dijkstra
    const arcs = [];
    for (const [u, v, w] of g.edges) { arcs.push([u, v, w]); if (!g.directed) arcs.push([v, u, w]); }
    const D = {};
    for (const u of ids) { D[u] = {}; for (const v of ids) D[u][v] = u === v ? 0 : Infinity; }
    for (const [u, v, w] of arcs) D[u][v] = Math.min(D[u][v], w);
    for (const k of ids) for (const i of ids) for (const j of ids) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    const s = g.start, W = Object.fromEntries(ids.map(v => [v, 0]));
    W[s] = 1;
    const order = ids.filter(v => D[s][v] < Infinity).sort((a, b) => D[s][a] - D[s][b]);
    for (const v of order) {
      if (v === s) continue;
      for (const [u, x, w] of arcs) if (x === v && D[s][u] < Infinity && D[s][u] + w === D[s][v]) W[v] += W[u];
    }
    const last = frames[frames.length - 1];
    for (const v of ids) {
      const want = `${D[s][v] === Infinity ? '∞' : D[s][v]} / ${W[v]}`;
      if (last.label[v] !== want) return `city ${v}: expected ${want}, got ${last.label[v]}`;
    }
  },
};
