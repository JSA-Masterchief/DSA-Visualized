// 0-1 BFS: shortest paths when every edge costs 0 or 1. Use a deque instead of a priority queue. An edge of cost 0
// that improves a distance goes to the FRONT, because it reaches a node no further than the node being taken out.
// An edge of cost 1 goes to the BACK. So the deque stays sorted by distance, and each node is settled the first time
// it leaves the front.
const G = {
  nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 150, y: 0 }, { id: 'C', x: 150, y: 240 }, { id: 'D', x: 320, y: 0 },
    { id: 'E', x: 320, y: 240 }, { id: 'F', x: 470, y: 120 }],
  edges: [['A', 'B', 1], ['A', 'C', 0], ['B', 'C', 0], ['B', 'D', 1], ['C', 'E', 1], ['D', 'E', 0], ['D', 'F', 1], ['E', 'F', 0]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [0, 1],
    presets: {
      'Free edges first (0 beats 1)': G,
      'A free detour beats a paid road': { nodes: [{ id: 'S', x: 0, y: 120 }, { id: 'A', x: 170, y: 0 }, { id: 'B', x: 340, y: 0 }, { id: 'T', x: 340, y: 240 }],
        edges: [['S', 'T', 1], ['S', 'A', 0], ['A', 'B', 0], ['B', 'T', 0]], directed: false, start: 'S' },
      'Directed: D cannot be reached': { nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 170, y: 0 }, { id: 'C', x: 170, y: 240 }, { id: 'D', x: 340, y: 120 }],
        edges: [['A', 'B', 0], ['B', 'C', 1], ['C', 'A', 0], ['D', 'C', 0]], directed: true, start: 'A' },
      'A corridor of free moves': { nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 130, y: 120 }, { id: 'C', x: 260, y: 120 }, { id: 'D', x: 390, y: 120 }, { id: 'E', x: 520, y: 120 }, { id: 'F', x: 650, y: 120 }],
        edges: [['A', 'B', 0], ['B', 'C', 0], ['C', 'D', 0], ['D', 'E', 1], ['E', 'F', 0], ['A', 'F', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'taken from the front' }, { cls: 'frontier', label: 'in the deque' }, { cls: 'done', label: 'settled (final)' },
    { cls: 'relax', label: 'edge that improves a distance' }, { cls: 'dim', label: 'old entry, or no improvement' }],
  code: {
    cpp: `
vector<int> zeroOneBfs(const Graph& g, int src) {
  vector<int> dist(g.n, INF), done(g.n, 0);                 // @init
  deque<int> dq;
  dist[src] = 0;
  dq.push_back(src);
  while (!dq.empty()) {                                     // @loop
    int u = dq.front(); dq.pop_front();                     // @pop
    if (done[u]) continue;                                  // @stale
    done[u] = 1;
    for (auto [v, w] : g.adj[u]) {                          // @edge
      if (dist[u] + w < dist[v]) {                          // @relax
        dist[v] = dist[u] + w;                              // @update
        if (w == 0) dq.push_front(v);                       // @front
        else dq.push_back(v);                               // @back
      }
    }
  }
  return dist;                                              // @end
}`,
    py: `
from collections import deque

def zero_one_bfs(adj, src):
    dist = {v: float('inf') for v in adj}                   # @init
    dist[src] = 0
    done = set()
    dq = deque([src])
    while dq:                                               # @loop
        u = dq.popleft()                                    # @pop
        if u in done:                                       # @stale
            continue
        done.add(u)
        for v, w in adj[u]:                                 # @edge
            if dist[u] + w < dist[v]:                       # @relax
                dist[v] = dist[u] + w                       # @update
                if w == 0:
                    dq.appendleft(v)                        # @front
                else:
                    dq.append(v)                            # @back
    return dist                                             # @end`,
    js: `
function zeroOneBfs(adj, src) {
  const dist = new Map([...adj.keys()].map(v => [v, Infinity])); // @init
  dist.set(src, 0);
  const done = new Set();
  const dq = [src];
  while (dq.length) {                                       // @loop
    const u = dq.shift();                                   // @pop
    if (done.has(u)) continue;                              // @stale
    done.add(u);
    for (const [v, w] of adj.get(u)) {                      // @edge
      if (dist.get(u) + w < dist.get(v)) {                  // @relax
        dist.set(v, dist.get(u) + w);                       // @update
        if (w === 0) dq.unshift(v);                         // @front
        else dq.push(v);                                    // @back
      }
    }
  }
  return dist;                                              // @end
}`,
  },
  *run(g) {
    if (g.edges.some(e => e[2] !== 0 && e[2] !== 1)) throw new Error('0-1 BFS needs every edge to cost 0 or 1 (try Dijkstra for other weights).');
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v, w] of g.edges) { adj.get(u).push([v, w]); if (!g.directed) adj.get(v).push([u, w]); }
    const dist = Object.fromEntries(ids.map(id => [id, Infinity])), parent = {}, done = new Set();
    const dq = [];                             // [distance, node] entries, front first
    const fmt = d => (d === Infinity ? '∞' : d);
    const arrow = g.directed ? '→' : '-';
    const f = (at, say, { cur, edge } = {}) => {
      const node = {}, ed = {};
      for (const [, v] of dq) if (!done.has(v)) node[v] = 'frontier';
      for (const v of done) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      for (const [v, p] of Object.entries(parent)) ed[`${p}-${v}`] = done.has(v) ? 'path' : 'tree';
      if (edge) ed[`${edge[0]}-${edge[1]}`] = edge[2];
      return {
        at, say, node, edge: ed,
        label: Object.fromEntries(ids.map(id => [id, fmt(dist[id])])),
        lists: [{ title: 'deque (front on the left)', items: dq.map(([d, v]) => ({ id: `${v}@${d}`, label: `${v}:${d}`, cls: done.has(v) ? 'dim' : 'frontier' })) }],
        vars: { front: dq.length ? dq[0][1] : '-', deque: dq.length, settled: done.size },
      };
    };
    dist[g.start] = 0; dq.push([0, g.start]);
    yield f('init', `Start at ${g.start}: distance 0. Put it in the deque. Every other node is ∞.`);
    while (dq.length) {
      const [d, u] = dq.shift();
      if (done.has(u)) {
        yield f('stale', `${u}:${d} is an old entry: ${u} is already settled with distance ${dist[u]}. Skip it.`, { cur: u });
        continue;
      }
      done.add(u);
      yield f('pop', `Take ${u} from the front. Its distance ${dist[u]} is final.`, { cur: u });
      for (const [v, w] of adj.get(u)) {
        if (done.has(v)) continue;
        const nd = dist[u] + w, better = nd < dist[v];
        yield f('relax', better
          ? `Edge ${u}${arrow}${v} costs ${w}: ${dist[u]} + ${w} = ${nd} beats ${fmt(dist[v])}.`
          : `Edge ${u}${arrow}${v} costs ${w}: ${dist[u]} + ${w} = ${nd} does not beat ${fmt(dist[v])}.`,
          { cur: u, edge: [u, v, better ? 'relax' : 'dim'] });
        if (!better) continue;
        dist[v] = nd; parent[v] = u;
        if (w === 0) {
          dq.unshift([nd, v]);
          yield f('front', `Cost 0: ${v} goes to the FRONT of the deque. It is no further away than ${u}.`, { cur: u, edge: [u, v, 'relax'] });
        } else {
          dq.push([nd, v]);
          yield f('back', `Cost 1: ${v} goes to the BACK of the deque, one step further than ${u}.`, { cur: u, edge: [u, v, 'relax'] });
        }
      }
    }
    yield f('end', `Done. Every distance is final. The solid edges form the shortest-path tree from ${g.start}.`);
  },
  test(g, frames) {
    // brute force: relax every edge until nothing changes
    const ids = g.nodes.map(n => n.id);
    const d = Object.fromEntries(ids.map(id => [id, Infinity])); d[g.start] = 0;
    for (let k = 0; k < ids.length; k++) for (const [u, v, w] of g.edges) {
      if (d[u] + w < d[v]) d[v] = d[u] + w;
      if (!g.directed && d[v] + w < d[u]) d[u] = d[v] + w;
    }
    const lab = frames[frames.length - 1].label;
    for (const n of ids) {
      const want = d[n] === Infinity ? '∞' : String(d[n]);
      if (String(lab[n]) !== want) return `node ${n}: expected ${want}, got ${lab[n]}`;
    }
  },
};
