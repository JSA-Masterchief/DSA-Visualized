// Bellman-Ford: shortest paths when edge weights can be negative. A shortest path visits at most V-1 edges, so
// relaxing EVERY edge once per round, for V-1 rounds, gives the right answer. If one more pass can still improve
// a distance, a negative cycle is reachable, and "shortest" no longer means anything: report it.
const G = {
  nodes: [{ id: 'S', x: 0, y: 120 }, { id: 'A', x: 160, y: 20 }, { id: 'B', x: 160, y: 220 }, { id: 'C', x: 330, y: 120 }, { id: 'T', x: 480, y: 120 }],
  edges: [['S', 'A', 4], ['S', 'B', 6], ['B', 'A', -3], ['A', 'C', 3], ['B', 'C', 6], ['C', 'T', 2], ['A', 'T', 9]],
  directed: true, start: 'S',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 7], weights: [-3, 9], directed: true,
    presets: {
      'A negative edge (still no cycle)': G,
      'Negative cycle reachable from the start': { nodes: [{ id: 'S', x: 0, y: 120 }, { id: 'A', x: 160, y: 120 }, { id: 'B', x: 320, y: 40 }, { id: 'C', x: 320, y: 200 }, { id: 'D', x: 480, y: 120 }],
        edges: [['S', 'A', 2], ['A', 'B', 1], ['B', 'C', -3], ['C', 'B', 1], ['C', 'D', 4]], directed: true, start: 'S' },
      'Negative cycle, but not reachable from the start': { nodes: [{ id: 'S', x: 0, y: 60 }, { id: 'A', x: 170, y: 60 }, { id: 'X', x: 170, y: 220 }, { id: 'Y', x: 340, y: 220 }],
        edges: [['S', 'A', 3], ['A', 'X', 2], ['X', 'Y', -1], ['Y', 'X', -1]], directed: true, start: 'S' },
    } },
  legend: [{ cls: 'cur', label: 'tail of the edge checked' }, { cls: 'cmp', label: 'head of the edge checked' }, { cls: 'relax', label: 'edge being relaxed' }, { cls: 'tree', label: 'best route so far' }, { cls: 'bad', label: 'negative cycle' }],
  code: {
    cpp: `
vector<long long> bellmanFord(int n, const vector<Edge>& edges, int src) {
  const long long INF = LLONG_MAX / 4;
  vector<long long> dist(n, INF);
  dist[src] = 0;                                         // @init
  for (int round = 1; round < n; round++) {              // @round
    for (auto [u, v, w] : edges) {                       // @edge
      if (dist[u] != INF && dist[u] + w < dist[v]) {     // @relax
        dist[v] = dist[u] + w;                           // @update
      }
    }
  }
  for (auto [u, v, w] : edges)                           // @check
    if (dist[u] != INF && dist[u] + w < dist[v])
      return {};                                         // @cycle
  return dist;                                           // @end
}`,
    py: `
def bellman_ford(n, edges, src):
    INF = float('inf')
    dist = [INF] * n                                     # @init
    dist[src] = 0
    for _ in range(n - 1):                               # @round
        for u, v, w in edges:                            # @edge
            if dist[u] + w < dist[v]:                    # @relax
                dist[v] = dist[u] + w                    # @update
    for u, v, w in edges:                                # @check
        if dist[u] + w < dist[v]:
            return None                                  # @cycle
    return dist                                          # @end`,
    js: `
function bellmanFord(n, edges, src) {
  const dist = Array(n).fill(Infinity);                  // @init
  dist[src] = 0;
  for (let round = 1; round < n; round++) {              // @round
    for (const [u, v, w] of edges) {                     // @edge
      if (dist[u] + w < dist[v]) {                       // @relax
        dist[v] = dist[u] + w;                           // @update
      }
    }
  }
  for (const [u, v, w] of edges)                         // @check
    if (dist[u] + w < dist[v]) return null;              // @cycle
  return dist;                                           // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id), V = ids.length, E = g.edges;
    const dist = Object.fromEntries(ids.map(id => [id, Infinity])), parent = {};
    dist[g.start] = 0;
    const fmt = d => (d === Infinity ? '∞' : String(d));
    let cycleEdge = null, round = 0;
    const f = (at, say, { cur, cmp, look } = {}) => {
      const node = {}, edge = {}, label = {};
      for (const [v, p] of Object.entries(parent)) edge[`${p}-${v}`] = 'tree';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      if (cycleEdge) edge[`${cycleEdge[0]}-${cycleEdge[1]}`] = 'bad';
      if (cur) node[cur] = 'cur';
      if (cmp) node[cmp] = 'cmp';
      for (const id of ids) label[id] = fmt(dist[id]);
      return { at, say, node, edge, label, vars: { round, relaxing: look ? `${look[0]}→${look[1]}` : '-', negCycle: cycleEdge ? 'yes' : 'no' }, negCycle: !!cycleEdge };
    };
    yield f('init', `Start at ${g.start}: its distance is 0. Every other node is ∞ (not reached yet).`, { cur: g.start });
    for (round = 1; round <= V - 1; round++) {
      yield f('round', `Round ${round} of ${V - 1}: relax every edge once, in the order they are listed.`);
      for (const [u, v, w] of E) {
        if (dist[u] === Infinity) {
          yield f('edge', `${u}→${v}: ${u} is still ∞, so this edge cannot help yet.`, { cur: u, cmp: v, look: [u, v, 'dim'] });
          continue;
        }
        const nd = dist[u] + w, old = dist[v];
        if (nd < old) {
          dist[v] = nd; parent[v] = u;
          yield f('update', `${u}→${v} (weight ${w}): ${dist[u]} + ${w} = ${nd}, which beats ${fmt(old)}. ${v} is now ${nd}.`, { cur: u, cmp: v, look: [u, v, 'relax'] });
        } else {
          yield f('edge', `${u}→${v} (weight ${w}): ${dist[u]} + ${w} = ${nd}, not better than ${fmt(old)}.`, { cur: u, cmp: v, look: [u, v, 'relax'] });
        }
      }
    }
    yield f('check', `Check round: if any edge can still improve after ${V - 1} rounds, the shortest paths are not defined.`);
    for (const [u, v, w] of E) {
      if (dist[u] + w < dist[v]) {
        cycleEdge = [u, v];
        yield f('cycle', `${u}→${v} can still improve (${dist[u]} + ${w} < ${fmt(dist[v])}). A negative cycle is reachable from ${g.start}, so there is no shortest path.`, { cur: u, cmp: v, look: [u, v, 'bad'] });
        yield f('end', `Negative cycle reported. Distances from ${g.start} are not reliable.`);
        return;
      }
      yield f('edge', `${u}→${v}: no change.`, { cur: u, cmp: v, look: [u, v, 'dim'] });
    }
    yield f('end', `Done: no edge improved in the check round, so every distance above is the shortest one from ${g.start}.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id), INF = Infinity;
    // brute force: Floyd-Warshall gives all-pairs distances, and detects negative cycles on the diagonal
    const D = {};
    for (const i of ids) { D[i] = {}; for (const j of ids) D[i][j] = i === j ? 0 : INF; }
    for (const [u, v, w] of g.edges) D[u][v] = Math.min(D[u][v], w);
    for (const k of ids) for (const i of ids) for (const j of ids) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    const s = g.start;
    const negReach = ids.some(v => D[s][v] < INF && D[v][v] < 0);
    const last = frames[frames.length - 1];
    if (last.negCycle !== negReach) return `negative cycle: expected ${negReach}, got ${last.negCycle}`;
    if (negReach) return;
    for (const x of ids) {
      const want = D[s][x] === INF ? '∞' : String(D[s][x]);
      if (String(last.label[x]) !== want) return `distance to ${x}: expected ${want}, got ${last.label[x]}`;
    }
  },
};
