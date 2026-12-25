// Shortest paths in a directed acyclic graph: first put the nodes in topological order (every arrow points from an
// earlier node to a later one), then relax the arrows one node at a time in that order. When a node is reached, all
// the arrows into it come from earlier nodes, which are already final, so its distance is final too. That is why
// negative weights are fine here, unlike Dijkstra.
const G = {
  nodes: [{ id: 'S', x: 0, y: 120 }, { id: 'A', x: 170, y: 30 }, { id: 'B', x: 170, y: 210 }, { id: 'C', x: 340, y: 30 },
    { id: 'D', x: 340, y: 210 }, { id: 'T', x: 510, y: 120 }],
  edges: [['S', 'A', 4], ['S', 'B', 2], ['A', 'B', 1], ['A', 'C', 5], ['B', 'C', 8], ['B', 'D', 10], ['C', 'D', 3], ['C', 'T', 2], ['D', 'T', 1]],
  directed: true, start: 'S',
};
const LETTERS = 'ABCDEFGHIJKLMNOPQRST';
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [-2, 6], directed: true,
    presets: {
      'A plain DAG: T is reached by two routes': G,
      'Negative weights are fine (no cycle)': { nodes: [{ id: 'S', x: 0, y: 120 }, { id: 'A', x: 170, y: 20 }, { id: 'B', x: 170, y: 220 }, { id: 'C', x: 340, y: 120 }, { id: 'D', x: 510, y: 120 }],
        edges: [['S', 'A', 2], ['S', 'B', 5], ['A', 'B', -4], ['B', 'C', 3], ['A', 'C', 6], ['C', 'D', -2]], directed: true, start: 'S' },
      'X cannot be reached from S: it stays ∞': { nodes: [{ id: 'S', x: 0, y: 60 }, { id: 'A', x: 170, y: 60 }, { id: 'B', x: 340, y: 60 }, { id: 'X', x: 170, y: 200 }],
        edges: [['S', 'A', 3], ['A', 'B', 2], ['X', 'A', 1], ['X', 'B', 4]], directed: true, start: 'S' },
    },
    // random DAG: every arrow goes from a lower letter to a higher one, so no cycle can form
    random: (n, rnd) => {
      n = Math.max(4, Math.min(n, 9));
      const cols = Math.ceil(Math.sqrt(n * 1.6));
      const nodes = Array.from({ length: n }, (_, k) => ({ id: LETTERS[k], x: (k % cols) * 130 + rnd(-10, 10), y: Math.floor(k / cols) * 120 + rnd(-10, 10) }));
      const has = new Set(), edges = [];
      const add = (a, b) => { if (!has.has(a + ',' + b)) { has.add(a + ',' + b); edges.push([LETTERS[a], LETTERS[b], rnd(-2, 6)]); } };
      for (let b = 1; b < n; b++) add(rnd(0, b - 1), b);
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.25) add(a, b);
      return { nodes, edges, directed: true, start: LETTERS[0] };
    } },
  legend: [{ cls: 'cur', label: 'being processed' }, { cls: 'frontier', label: 'reached, not yet processed' }, { cls: 'done', label: 'final (processed)' },
    { cls: 'relax', label: 'arrow that improves a distance' }, { cls: 'dim', label: 'arrow removed, or no improvement' }],
  code: {
    cpp: `
vector<int> dagShortest(int n, const vector<vector<pair<int,int>>>& adj, int src) {
  vector<int> indeg(n, 0);                                  // @init
  for (int u = 0; u < n; u++)
    for (auto [v, w] : adj[u]) indeg[v]++;
  queue<int> q;
  for (int u = 0; u < n; u++)
    if (indeg[u] == 0) q.push(u);                           // @ready
  vector<int> order;
  while (!q.empty()) {                                      // @topo
    int u = q.front(); q.pop();
    order.push_back(u);                                     // @order
    for (auto [v, w] : adj[u])                              // @remove
      if (--indeg[v] == 0) q.push(v);
  }
  const int INF = 1e9;
  vector<int> dist(n, INF);                                 // @dinit
  dist[src] = 0;
  for (int u : order) {                                     // @relaxloop
    if (dist[u] == INF) continue;                           // @unreached
    for (auto [v, w] : adj[u])                              // @edge
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;     // @relax
  }
  return dist;                                              // @end
}`,
    py: `
from collections import deque

def dag_shortest(n, adj, src):
    indeg = [0] * n                                         # @init
    for u in range(n):
        for v, w in adj[u]:
            indeg[v] += 1
    q = deque(u for u in range(n) if indeg[u] == 0)         # @ready
    order = []
    while q:                                                # @topo
        u = q.popleft()
        order.append(u)                                     # @order
        for v, w in adj[u]:                                 # @remove
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    dist = [float('inf')] * n                               # @dinit
    dist[src] = 0
    for u in order:                                         # @relaxloop
        if dist[u] == float('inf'):                         # @unreached
            continue
        for v, w in adj[u]:                                 # @edge
            if dist[u] + w < dist[v]:                       # @relax
                dist[v] = dist[u] + w
    return dist                                             # @end`,
    js: `
function dagShortest(n, adj, src) {
  const indeg = Array(n).fill(0);                           // @init
  for (let u = 0; u < n; u++)
    for (const [v] of adj[u]) indeg[v]++;
  const q = [];
  for (let u = 0; u < n; u++)
    if (indeg[u] === 0) q.push(u);                          // @ready
  const order = [];
  while (q.length) {                                        // @topo
    const u = q.shift();
    order.push(u);                                          // @order
    for (const [v] of adj[u])                               // @remove
      if (--indeg[v] === 0) q.push(v);
  }
  const dist = Array(n).fill(Infinity);                     // @dinit
  dist[src] = 0;
  for (const u of order) {                                  // @relaxloop
    if (dist[u] === Infinity) continue;                     // @unreached
    for (const [v, w] of adj[u])                            // @edge
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;     // @relax
  }
  return dist;                                              // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v, w] of g.edges) adj.get(u).push([v, w]);
    // check first: a cycle means the graph is not a DAG, so there is no topological order to relax in
    const probe = Object.fromEntries(ids.map(id => [id, 0]));
    for (const [, v] of g.edges) probe[v]++;
    const pq = ids.filter(id => probe[id] === 0), seen = [];
    while (pq.length) { const u = pq.shift(); seen.push(u); for (const [v] of adj.get(u)) if (--probe[v] === 0) pq.push(v); }
    if (seen.length < ids.length) throw new Error('This graph has a cycle, so it is not a DAG. Use Bellman-Ford for graphs with cycles.');

    const indeg = Object.fromEntries(ids.map(id => [id, 0]));
    for (const [, v] of g.edges) indeg[v]++;
    const q = [], order = [], dist = Object.fromEntries(ids.map(id => [id, Infinity])), parent = {}, done = new Set(), used = new Set();
    const fmt = d => (d === Infinity ? '∞' : d);
    let phase = 'topo', cur = null, look = null;
    const f = (at, say, { edge } = {}) => {
      const node = {}, ed = {};
      if (phase === 'topo') {
        for (const v of q) node[v] = 'frontier';
        for (const v of order) node[v] = 'done';
        for (const k of used) ed[k] = 'dim';
      } else {
        for (const v of ids) if (dist[v] !== Infinity && !done.has(v)) node[v] = 'frontier';
        for (const v of done) node[v] = 'done';
        for (const [v, p] of Object.entries(parent)) ed[`${p}-${v}`] = done.has(v) ? 'path' : 'tree';
      }
      if (cur) node[cur] = 'cur';
      if (look) ed[`${look[0]}-${look[1]}`] = look[2];
      if (edge) ed[`${edge[0]}-${edge[1]}`] = edge[2];
      const label = phase === 'topo'
        ? Object.fromEntries(ids.map(id => [id, `in: ${indeg[id]}`]))
        : Object.fromEntries(ids.map(id => [id, fmt(dist[id])]));
      const lists = phase === 'topo'
        ? [{ title: 'queue (no arrows point into these)', items: q.map(v => ({ id: v, label: v, cls: 'frontier' })) },
           { title: 'topological order so far', items: order.map(v => ({ id: v, label: v, cls: 'done' })) }]
        : [{ title: 'order to relax in (left to right)', items: order.map(v => ({ id: v, label: v, cls: v === cur ? 'cur' : done.has(v) ? 'done' : '' })) }];
      return {
        at, say, node, edge: ed, label, lists, hideWeights: false,
        vars: phase === 'topo'
          ? { placed: order.length, waiting: ids.length - order.length }
          : { u: cur ?? '-', final: done.size, reached: ids.filter(v => dist[v] !== Infinity).length },
      };
    };
    // phase 1: Kahn's algorithm gives the order
    yield f('init', 'Step 1: label each node with its in-degree, the number of arrows pointing into it. Nodes with 0 can go first.');
    for (const id of ids) if (indeg[id] === 0) q.push(id);
    yield f('ready', `Put every node with in-degree 0 in the queue: ${q.join(', ') || 'none'}.`);
    while (q.length) {
      const u = q.shift();
      cur = u;
      yield f('topo', `Take ${u} from the front of the queue.`);
      order.push(u);
      yield f('order', `${u} is at position ${order.length} of the topological order.`);
      for (const [a, b] of g.edges) {
        if (a !== u) continue;
        indeg[b]--; used.add(`${a}-${b}`);
        look = [a, b, 'relax'];
        yield f('remove', `Remove the arrow ${a}→${b}: ${b} has ${indeg[b]} arrow${indeg[b] === 1 ? '' : 's'} left pointing into it.`);
        if (indeg[b] === 0) { q.push(b); look = null; yield f('remove', `${b} has no arrows left: add it to the queue.`); }
      }
      cur = null; look = null;
    }
    // phase 2: relax the arrows in that order
    phase = 'relax';
    dist[g.start] = 0;
    yield f('dinit', `Step 2: ${g.start} is 0 and every other node is ∞. Relax the arrows, taking the nodes in the order above.`);
    for (const u of order) {
      cur = u; look = null;
      if (dist[u] === Infinity) {
        done.add(u);
        yield f('unreached', `${u} is ∞: nothing reaches it from ${g.start}, so it has nothing to pass on.`);
        continue;
      }
      for (const [v, w] of adj.get(u)) {
        const nd = dist[u] + w, better = nd < dist[v];
        yield f('edge', `${u}→${v} (${w}): ${dist[u]} + ${w} = ${nd} ${better ? 'beats' : 'does not beat'} ${fmt(dist[v])}.`, { edge: [u, v, better ? 'relax' : 'dim'] });
        if (better) {
          dist[v] = nd; parent[v] = u;
          yield f('relax', `${v} now has distance ${nd}, reached through ${u}.`, { edge: [u, v, 'relax'] });
        }
      }
      done.add(u); cur = null;
      yield f('relaxloop', `${u} is final at ${fmt(dist[u])}: every arrow into it came from a node that was already done.`);
    }
    yield f('end', `Done. The distances are final. The solid arrows form the shortest-path tree from ${g.start}.`);
  },
  test(g, frames) {
    // brute force: Bellman-Ford style relaxation, enough passes to settle any DAG
    const ids = g.nodes.map(n => n.id);
    const d = Object.fromEntries(ids.map(id => [id, Infinity])); d[g.start] = 0;
    for (let k = 0; k < ids.length; k++) for (const [u, v, w] of g.edges) if (d[u] + w < d[v]) d[v] = d[u] + w;
    const lab = frames[frames.length - 1].label;
    for (const n of ids) {
      const want = d[n] === Infinity ? '∞' : String(d[n]);
      if (String(lab[n]) !== want) return `node ${n}: expected ${want}, got ${lab[n]}`;
    }
  },
};
