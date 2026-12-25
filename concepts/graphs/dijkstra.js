// Dijkstra's shortest paths: repeatedly settle the unsettled node with the smallest known distance (taken from
// a priority queue) and relax its edges. With non-negative weights a settled distance can never improve.
const G = {
  nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 150, y: 0 }, { id: 'C', x: 150, y: 240 }, { id: 'D', x: 320, y: 0 },
    { id: 'E', x: 320, y: 240 }, { id: 'F', x: 470, y: 120 }],
  edges: [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'E', 10], ['C', 'D', 8], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 11], weights: [1, 12],
    presets: {
      'Classic six nodes': G,
      'A shortcut that looks long': { nodes: [{ id: 'S', x: 0, y: 100 }, { id: 'A', x: 170, y: 0 }, { id: 'B', x: 170, y: 200 }, { id: 'T', x: 340, y: 100 }],
        edges: [['S', 'A', 1], ['A', 'T', 9], ['S', 'B', 4], ['B', 'T', 2]], directed: false, start: 'S' },
      'Directed': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 0, y: 180 }, { id: 'D', x: 200, y: 180 }],
        edges: [['A', 'B', 7], ['A', 'C', 2], ['C', 'B', 3], ['B', 'D', 1], ['C', 'D', 8]], directed: true, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'being settled' }, { cls: 'frontier', label: 'in the queue' }, { cls: 'done', label: 'settled (final)' }, { cls: 'path', label: 'shortest-path tree' }],
  code: {
    cpp: `
vector<int> dijkstra(const Graph& g, int src) {
  vector<int> dist(g.n, INF);
  dist[src] = 0;                                    // @init
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  pq.push({0, src});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();               // @pop
    if (d > dist[u]) continue;                      // @stale
    for (auto [v, w] : g.adj[u]) {                  // @edge
      if (dist[u] + w < dist[v]) {                  // @relax
        dist[v] = dist[u] + w;                      // @update
        pq.push({dist[v], v});
      }
    }
  }
  return dist;                                      // @end
}`,
    py: `
import heapq
def dijkstra(adj, src):
    dist = {v: float('inf') for v in adj}
    dist[src] = 0                                   # @init
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)                    # @pop
        if d > dist[u]:                             # @stale
            continue
        for v, w in adj[u]:                         # @edge
            if dist[u] + w < dist[v]:               # @relax
                dist[v] = dist[u] + w               # @update
                heapq.heappush(pq, (dist[v], v))
    return dist                                     # @end`,
    js: `
function dijkstra(adj, src) {
  const dist = new Map([...adj.keys()].map(v => [v, Infinity]));
  dist.set(src, 0);                                 // @init
  const pq = new MinHeap([[0, src]]);
  while (pq.size) {
    const [d, u] = pq.pop();                        // @pop
    if (d > dist.get(u)) continue;                  // @stale
    for (const [v, w] of adj.get(u)) {              // @edge
      if (dist.get(u) + w < dist.get(v)) {          // @relax
        dist.set(v, dist.get(u) + w);               // @update
        pq.push([dist.get(v), v]);
      }
    }
  }
  return dist;                                      // @end
}`,
  },
  *run(g) {
    const adj = new Map(g.nodes.map(n => [n.id, []]));
    for (const [u, v, w] of g.edges) { adj.get(u).push([v, w]); if (!g.directed) adj.get(v).push([u, w]); }
    if ([...g.edges].some(e => e[2] < 0)) throw new Error('Dijkstra needs non-negative weights (try Bellman-Ford).');
    const dist = Object.fromEntries(g.nodes.map(n => [n.id, Infinity])), parent = {}, settled = new Set();
    let pq = [[0, g.start]];
    dist[g.start] = 0;
    const fmt = d => (d === Infinity ? '∞' : d);
    const f = (at, say, { cur, relax, stale } = {}) => {
      const node = {}, edge = {};
      for (const [v, p] of Object.entries(parent)) edge[`${p}-${v}`] = settled.has(v) ? 'path' : 'tree';
      for (const [, v] of pq) if (!settled.has(v)) node[v] = 'frontier';
      for (const v of settled) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      if (relax) edge[`${relax[0]}-${relax[1]}`] = relax[2] ? 'relax' : 'bad';
      const sorted = [...pq].sort((a, b) => a[0] - b[0] || String(a[1]).localeCompare(String(b[1])));
      const old = (d, v) => settled.has(v) || d > dist[v], head = sorted.find(([d, v]) => !old(d, v));
      return {
        at, say, node, edge, label: Object.fromEntries(g.nodes.map(n => [n.id, fmt(dist[n.id])])),
        lists: [{ title: 'priority queue (smallest first)', items: sorted.map(([d, v]) => ({ id: `${v}@${d}`, label: `${v}:${d}`, cls: old(d, v) ? 'dim' : head && head[0] === d && head[1] === v ? 'cur' : '' })) }],
        vars: { u: cur ?? '-', settled: settled.size, queue: pq.length },
      };
    };
    yield f('init', `Start at ${g.start}: its distance is 0, every other node is ∞ (unknown).`);
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0] || String(a[1]).localeCompare(String(b[1])));
      const [d, u] = pq.shift();
      if (d > dist[u] || settled.has(u)) {
        yield f('stale', `${u}:${d} is an old entry: ${u} was already reached in ${dist[u]}. Skip it.`, { cur: u, stale: `${u}@${d}` });
        continue;
      }
      settled.add(u);
      yield f('pop', `Take ${u}, the closest unsettled node (distance ${d}). Its distance is now final.`, { cur: u });
      for (const [v, w] of adj.get(u)) {
        if (settled.has(v)) continue;
        const nd = dist[u] + w, better = nd < dist[v];
        yield f('relax', better ? `Edge ${u}→${v} (weight ${w}): ${dist[u]} + ${w} = ${nd} beats ${fmt(dist[v])}.` : `Edge ${u}→${v} (weight ${w}): ${dist[u]} + ${w} = ${nd}, not better than ${dist[v]}.`, { cur: u, relax: [u, v, better] });
        if (better) {
          dist[v] = nd; parent[v] = u; pq.push([nd, v]);
          yield f('update', `${v} can now be reached in ${nd}, through ${u}. Add ${v}:${nd} to the queue.`, { cur: u });
        }
      }
    }
    yield f('end', `Done. Green edges form the shortest-path tree from ${g.start}; the numbers are the shortest distances.`);
  },
  test(g, frames) {
    // check against Bellman-Ford style relaxation
    const d = Object.fromEntries(g.nodes.map(n => [n.id, Infinity])); d[g.start] = 0;
    for (let k = 0; k < g.nodes.length; k++) for (const [u, v, w] of g.edges) {
      if (d[u] + w < d[v]) d[v] = d[u] + w;
      if (!g.directed && d[v] + w < d[u]) d[u] = d[v] + w;
    }
    const lab = frames[frames.length - 1].label;
    for (const n of g.nodes) if (String(lab[n.id]) !== String(d[n.id] === Infinity ? '∞' : d[n.id])) return `node ${n.id}: expected ${d[n.id]}, got ${lab[n.id]}`;
  },
};
