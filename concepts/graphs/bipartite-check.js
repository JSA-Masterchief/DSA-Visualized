// Bipartite check: can the nodes be split into two sides so that every edge joins the two sides? Walk the graph
// with a BFS and give each new neighbour the opposite colour of the node that found it. If a node ever meets a
// neighbour with the same colour, the graph has an odd cycle (a loop with an odd number of edges): not bipartite.
const G = {
  nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 300, y: 60 }, { id: 'C', x: 300, y: 180 }, { id: 'D', x: 160, y: 240 },
    { id: 'E', x: 20, y: 180 }, { id: 'F', x: 20, y: 60 }],
  edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'F', 1], ['F', 'A', 1], ['B', 'E', 1]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [3, 10], weights: [1, 1],
    presets: {
      'Even loop: a hexagon with a chord (bipartite)': G,
      'Odd loop: a triangle (not bipartite)': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 100, y: 170 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1]], directed: false, start: 'A' },
      'Two parts: an even loop, then a triangle': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 120, y: 0 }, { id: 'C', x: 240, y: 60 }, { id: 'D', x: 120, y: 120 },
        { id: 'E', x: 380, y: 0 }, { id: 'F', x: 460, y: 120 }, { id: 'G', x: 300, y: 120 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1], ['E', 'F', 1], ['F', 'G', 1], ['G', 'E', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cmp', label: 'side 1' }, { cls: 'frontier', label: 'side 2' }, { cls: 'cur', label: 'being checked' }, { cls: 'bad', label: 'conflict: same side' }],
  code: {
    cpp: `
bool isBipartite(const Graph& g) {
  vector<int> color(g.n, -1);                       // @init
  for (int s = 0; s < g.n; s++) {
    if (color[s] != -1) continue;                   // @next
    color[s] = 0;
    queue<int> q; q.push(s);
    while (!q.empty()) {                            // @loop
      int u = q.front(); q.pop();                   // @pop
      for (int v : g.adj[u]) {                      // @edge
        if (color[v] == -1) {                       // @new
          color[v] = 1 - color[u];                  // @colour
          q.push(v);
        } else if (color[v] == color[u]) {          // @conflict
          return false;                             // @bad
        }
      }
    }
  }
  return true;                                      // @end
}`,
    py: `
from collections import deque

def is_bipartite(adj, n):
    color = [-1] * n                                # @init
    for s in range(n):
        if color[s] != -1:                          # @next
            continue
        color[s] = 0
        q = deque([s])
        while q:                                    # @loop
            u = q.popleft()                         # @pop
            for v in adj[u]:                        # @edge
                if color[v] == -1:                  # @new
                    color[v] = 1 - color[u]         # @colour
                    q.append(v)
                elif color[v] == color[u]:          # @conflict
                    return False                    # @bad
    return True                                     # @end`,
    js: `
function isBipartite(adj, n) {
  const color = Array(n).fill(-1);                  // @init
  for (let s = 0; s < n; s++) {
    if (color[s] !== -1) continue;                  // @next
    color[s] = 0;
    const q = [s];
    while (q.length) {                              // @loop
      const u = q.shift();                          // @pop
      for (const v of adj[u]) {                     // @edge
        if (color[v] === -1) {                      // @new
          color[v] = 1 - color[u];                  // @colour
          q.push(v);
        } else if (color[v] === color[u]) {         // @conflict
          return false;                             // @bad
        }
      }
    }
  }
  return true;                                      // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) { adj.get(u).push(v); adj.get(v).push(u); }
    const colour = {}, queue = [], mark = {};
    let conflict = null;
    const side = c => `side ${c + 1}`;
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = { ...mark }, label = {};
      for (const v of ids) if (colour[v] !== undefined) { node[v] = colour[v] === 0 ? 'cmp' : 'frontier'; label[v] = side(colour[v]); }
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [{ title: 'queue', items: queue.map(v => ({ id: v, label: v, cls: 'frontier' })) }],
        vars: { checked: Object.keys(colour).length, bipartite: conflict ? 'no' : 'so far yes' },
        colour: { ...colour }, conflict, bipartite: !conflict,
      };
    };
    yield f('init', `Give each node a side. Start with no sides assigned.`);
    outer:
    for (const s of ids) {
      if (colour[s] !== undefined) continue;
      colour[s] = 0; queue.push(s);
      yield f('next', `Start a new part at ${s}: put it on side 1.`, { cur: s });
      while (queue.length) {
        const u = queue.shift();
        yield f('pop', `Take ${u} (${side(colour[u])}). Each of its neighbours must be on the other side.`, { cur: u });
        for (const v of adj.get(u)) {
          if (colour[v] === undefined) {
            colour[v] = 1 - colour[u]; queue.push(v); mark[`${u}-${v}`] = 'tree';
            yield f('colour', `${v} is new: put it on ${side(colour[v])}, the other side from ${u}.`, { cur: u, look: [u, v, 'tree'] });
          } else if (colour[v] === colour[u]) {
            conflict = [u, v]; mark[`${u}-${v}`] = 'bad';
            yield f('conflict', `${u} and ${v} are both on ${side(colour[u])} but are neighbours. An odd loop exists, so the graph is not bipartite.`, { cur: u, look: [u, v, 'bad'] });
            break outer;
          } else {
            yield f('edge', `${u}-${v}: ${v} is already on ${side(colour[v])}, the other side. Good.`, { cur: u, look: [u, v, 'dim'] });
          }
        }
      }
    }
    yield conflict
      ? f('end', `Not bipartite: ${conflict[0]} and ${conflict[1]} would need different sides, but they are neighbours.`)
      : f('end', `Bipartite: every edge joins side 1 and side 2, so the nodes split cleanly into two groups.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force over every way to colour the nodes with two colours
    let want = false;
    for (let mask = 0; mask < (1 << ids.length) && !want; mask++) {
      const c = {}; ids.forEach((id, i) => { c[id] = (mask >> i) & 1; });
      if (g.edges.every(([u, v]) => c[u] !== c[v])) want = true;
    }
    const last = frames[frames.length - 1];
    if (last.bipartite !== want) return `expected bipartite ${want}, got ${last.bipartite}`;
    if (want) {
      for (const [u, v] of g.edges) if (last.colour[u] === last.colour[v]) return `edge ${u}-${v} joins the same side`;
    } else {
      const [u, v] = last.conflict;
      if (!g.edges.some(([a, b]) => (a === u && b === v) || (a === v && b === u))) return `conflict ${u}-${v} is not an edge`;
      if (last.colour[u] !== last.colour[v]) return `conflict ${u}-${v} is not on the same side`;
    }
  },
};
