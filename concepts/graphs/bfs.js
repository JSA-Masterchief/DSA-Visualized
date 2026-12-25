// Breadth-first search: explore the graph in rings. Start at the source, then visit every node one edge away,
// then every node two edges away, and so on. A FIFO queue keeps the rings in order, and the first time a node is
// found is along a shortest path (in edges), so the level of each node is its distance from the source.
const G = {
  nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 40, y: 120 }, { id: 'C', x: 280, y: 120 }, { id: 'D', x: 100, y: 240 },
    { id: 'E', x: 300, y: 240 }, { id: 'F', x: 200, y: 340 }, { id: 'G', x: 420, y: 120 }],
  edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1], ['C', 'E', 1], ['D', 'F', 1], ['E', 'G', 1]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [3, 10], weights: [1, 1],
    presets: {
      'Undirected, two rings': G,
      'Directed: F cannot be reached': { nodes: G.nodes, directed: true, start: 'A',
        edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'C', 1], ['F', 'A', 1]] },
      'Two separate parts': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 120 }, { id: 'D', x: 340, y: 60 }, { id: 'E', x: 500, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['D', 'E', 1]], directed: false, start: 'A' },
      'Star: one hub with five leaves': { nodes: [{ id: 'H', x: 200, y: 140 }, { id: 'A', x: 200, y: 0 }, { id: 'B', x: 360, y: 60 }, { id: 'C', x: 360, y: 220 }, { id: 'D', x: 200, y: 280 }, { id: 'E', x: 40, y: 220 }, { id: 'F', x: 40, y: 60 }],
        edges: [['H', 'A', 1], ['H', 'B', 1], ['H', 'C', 1], ['H', 'D', 1], ['H', 'E', 1], ['H', 'F', 1]], directed: false, start: 'H' },
    } },
  legend: [{ cls: 'cur', label: 'taken from the queue' }, { cls: 'frontier', label: 'in the queue' }, { cls: 'done', label: 'visited (all neighbours checked)' }, { cls: 'tree', label: 'tree edge (how it was found)' }],
  code: {
    cpp: `
vector<int> bfs(const Graph& g, int src) {
  vector<int> dist(g.n, -1);                        // @init
  queue<int> q;
  dist[src] = 0;
  q.push(src);
  while (!q.empty()) {                              // @loop
    int u = q.front(); q.pop();                     // @pop
    for (int v : g.adj[u]) {                        // @edge
      if (dist[v] != -1) continue;                  // @seen
      dist[v] = dist[u] + 1;                        // @found
      q.push(v);                                    // @enqueue
    }
  }
  return dist;                                      // @end
}`,
    py: `
from collections import deque

def bfs(adj, src):
    dist = {v: -1 for v in adj}                     # @init
    dist[src] = 0
    q = deque([src])
    while q:                                        # @loop
        u = q.popleft()                             # @pop
        for v in adj[u]:                            # @edge
            if dist[v] != -1:                       # @seen
                continue
            dist[v] = dist[u] + 1                   # @found
            q.append(v)                             # @enqueue
    return dist                                     # @end`,
    js: `
function bfs(adj, src) {
  const dist = new Map([...adj.keys()].map(v => [v, -1])); // @init
  dist.set(src, 0);
  const q = [src];
  while (q.length) {                                // @loop
    const u = q.shift();                            // @pop
    for (const v of adj.get(u)) {                   // @edge
      if (dist.get(v) !== -1) continue;             // @seen
      dist.set(v, dist.get(u) + 1);                 // @found
      q.push(v);                                    // @enqueue
    }
  }
  return dist;                                      // @end
}`,
  },
  *run(g) {
    const adj = new Map(g.nodes.map(n => [n.id, []]));
    for (const [u, v] of g.edges) { adj.get(u).push(v); if (!g.directed) adj.get(v).push(u); }
    const ids = g.nodes.map(n => n.id);
    const dist = {}, queue = [], done = new Set(), tree = {};
    const src = g.start;
    const f = (at, say, { cur, look, final } = {}) => {
      const node = {}, edge = { ...tree };
      for (const v of queue) node[v] = 'frontier';
      for (const v of done) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = 'relax';
      const label = Object.fromEntries(ids.map(id => [id, dist[id] !== undefined ? dist[id] : final ? '∞' : undefined]));
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [{ title: 'queue (front on the left)', items: queue.map(v => ({ id: v, label: v, cls: 'frontier' })) }],
        vars: { level: cur !== undefined ? dist[cur] : '-', queued: queue.length, visited: done.size },
      };
    };
    dist[src] = 0; queue.push(src);
    yield f('init', `Start at ${src}: its level is 0. Put ${src} in the queue.`, { cur: src });
    while (queue.length) {
      const u = queue.shift();
      yield f('pop', `Take ${u} from the front of the queue. It is at level ${dist[u]}.`, { cur: u });
      for (const v of adj.get(u)) {
        const arrow = g.directed ? '→' : '-';
        if (dist[v] !== undefined) {
          yield f('seen', `${u}${arrow}${v}: ${v} was found already (level ${dist[v]}). Skip it.`, { cur: u, look: [u, v] });
          continue;
        }
        yield f('edge', `${u}${arrow}${v}: ${v} has not been found yet.`, { cur: u, look: [u, v] });
        dist[v] = dist[u] + 1; tree[`${u}-${v}`] = 'tree'; queue.push(v);
        yield f('found', `${v} is new: level ${dist[v]}. Add it to the back of the queue.`, { cur: u });
      }
      done.add(u);
      yield f('loop', `All neighbours of ${u} are checked, so ${u} is done.`);
    }
    const reached = done.size;
    yield f('loop', `Done: ${reached} of ${ids.length} nodes reached. Each level is the fewest edges from ${src}. ∞ means no path.`, { final: true });
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: relax every edge until nothing changes (unit weights)
    const d = Object.fromEntries(ids.map(id => [id, Infinity])); d[g.start] = 0;
    for (let k = 0; k < ids.length; k++) for (const [u, v] of g.edges) {
      if (d[u] + 1 < d[v]) d[v] = d[u] + 1;
      if (!g.directed && d[v] + 1 < d[u]) d[u] = d[v] + 1;
    }
    const lab = frames[frames.length - 1].label;
    for (const id of ids) {
      const want = d[id] === Infinity ? '∞' : String(d[id]);
      if (String(lab[id]) !== want) return `node ${id}: expected ${want}, got ${lab[id]}`;
    }
  },
};
