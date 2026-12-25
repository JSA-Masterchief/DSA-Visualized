// Bridges and articulation points (Tarjan's low-link on an undirected graph). A bridge is an edge whose removal
// splits its part of the graph; an articulation point is a node whose removal does the same. One DFS finds both:
// low[v] is the smallest discovery time reachable from v's subtree using one back edge. If low[v] is still below
// disc[u] when we return to u, nothing under v can reach above u, so the tree edge u-v is a bridge.
const G = {
  nodes: [{ id: 'A', x: 20, y: 60 }, { id: 'B', x: 120, y: 0 }, { id: 'C', x: 120, y: 120 }, { id: 'D', x: 260, y: 60 },
    { id: 'E', x: 360, y: 0 }, { id: 'F', x: 360, y: 120 }, { id: 'G', x: 470, y: -40 }],
  edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'F', 1], ['F', 'D', 1], ['E', 'G', 1]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [3, 9], weights: [1, 1], directed: false,
    presets: {
      'Two triangles joined by a bridge, plus a leaf': G,
      'A simple path: every edge is a bridge': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 120, y: 60 }, { id: 'C', x: 240, y: 60 }, { id: 'D', x: 360, y: 60 }, { id: 'E', x: 480, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]], directed: false, start: 'A' },
      'A ring: no bridges, no articulation points': { nodes: [{ id: 'A', x: 200, y: 0 }, { id: 'B', x: 340, y: 90 }, { id: 'C', x: 290, y: 240 }, { id: 'D', x: 110, y: 240 }, { id: 'E', x: 60, y: 90 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'A', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cmp', label: 'being visited now' }, { cls: 'frontier', label: 'on the call stack' }, { cls: 'done', label: 'finished' }, { cls: 'cur', label: 'articulation point' }, { cls: 'bad', label: 'bridge' }],
  code: {
    cpp: `
vector<pair<int, int>> findBridges(int n, const vector<vector<int>>& adj, vector<bool>& isArt) {
  vector<int> disc(n, 0), low(n, 0);
  vector<pair<int, int>> bridges;
  int timer = 0;
  function<void(int, int)> dfs = [&](int u, int parent) {
    disc[u] = low[u] = ++timer;                            // @enter
    int children = 0;
    for (int v : adj[u]) {                                 // @edge
      if (v == parent) continue;                           // @parent
      if (disc[v] == 0) {                                  // @tree
        children++;
        dfs(v, u);
        low[u] = min(low[u], low[v]);                      // @up
        if (low[v] > disc[u]) bridges.push_back({u, v});   // @bridge
        if (parent != -1 && low[v] >= disc[u]) isArt[u] = true;  // @artic
      } else {
        low[u] = min(low[u], disc[v]);                     // @back
      }
    }
    if (parent == -1 && children > 1) isArt[u] = true;     // @root
  };
  for (int s = 0; s < n; s++)
    if (disc[s] == 0) dfs(s, -1);
  return bridges;                                          // @end
}`,
    py: `
def find_bridges(n, adj):
    disc, low = [0] * n, [0] * n
    art, bridges = [False] * n, []
    timer = [0]

    def dfs(u, parent):
        timer[0] += 1
        disc[u] = low[u] = timer[0]                        # @enter
        children = 0
        for v in adj[u]:                                   # @edge
            if v == parent:                                # @parent
                continue
            if disc[v] == 0:                               # @tree
                children += 1
                dfs(v, u)
                low[u] = min(low[u], low[v])               # @up
                if low[v] > disc[u]:                       # @bridge
                    bridges.append((u, v))
                if parent != -1 and low[v] >= disc[u]:     # @artic
                    art[u] = True
            else:
                low[u] = min(low[u], disc[v])              # @back
        if parent == -1 and children > 1:                  # @root
            art[u] = True

    for s in range(n):
        if disc[s] == 0:
            dfs(s, -1)
    return bridges, art                                    # @end`,
    js: `
function findBridges(n, adj) {
  const disc = Array(n).fill(0), low = Array(n).fill(0), art = Array(n).fill(false), bridges = [];
  let timer = 0;
  const dfs = (u, parent) => {
    disc[u] = low[u] = ++timer;                            // @enter
    let children = 0;
    for (const v of adj[u]) {                              // @edge
      if (v === parent) continue;                          // @parent
      if (disc[v] === 0) {                                 // @tree
        children++;
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);                 // @up
        if (low[v] > disc[u]) bridges.push([u, v]);        // @bridge
        if (parent !== -1 && low[v] >= disc[u]) art[u] = true; // @artic
      } else {
        low[u] = Math.min(low[u], disc[v]);                // @back
      }
    }
    if (parent === -1 && children > 1) art[u] = true;      // @root
  };
  for (let s = 0; s < n; s++) if (disc[s] === 0) dfs(s, -1);
  return { bridges, art };                                 // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) { adj.get(u).push(v); adj.get(v).push(u); }
    const disc = {}, low = {}, art = new Set(), mark = {}, stack = [];
    let timer = 0;
    const k = (u, v) => `${u}-${v}`;
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = { ...mark }, label = {};
      for (const v of ids) {
        if (disc[v] === undefined) continue;
        node[v] = stack.includes(v) ? 'frontier' : 'done';
        label[v] = `${disc[v]}/${low[v]}`;
      }
      for (const v of art) node[v] = 'cur';
      if (cur) node[cur] = 'cmp';
      if (look) edge[k(look[0], look[1])] = look[2];
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [{ title: 'call stack (top on the right)', items: stack.map((v, i) => ({ id: v, label: v, cls: i === stack.length - 1 ? 'cmp' : 'frontier' })) }],
        vars: { time: timer, bridges: Object.values(mark).filter(s => s === 'bad').length, articulation: art.size },
        bridges: Object.entries(mark).filter(([, s]) => s === 'bad').map(([e]) => e.split('-')),
        artic: [...art],
      };
    };
    function* dfs(u, p) {
      disc[u] = low[u] = ++timer; stack.push(u);
      yield f('enter', `Visit ${u}: discovery time ${disc[u]}, low ${low[u]}.`, { cur: u });
      let children = 0;
      for (const v of adj.get(u)) {
        if (v === p) {
          yield f('parent', `${u}-${v} is the edge we came in on, so skip it.`, { cur: u, look: [u, v, 'dim'] });
          continue;
        }
        if (disc[v] === undefined) {
          children++;
          mark[k(u, v)] = 'tree';
          yield f('tree', `${u}-${v}: ${v} is new, so explore it.`, { cur: u, look: [u, v, 'relax'] });
          yield* dfs(v, u);
          const before = low[u];
          low[u] = Math.min(low[u], low[v]);
          yield f('up', `Back at ${u} from ${v}: low[${u}] = min(${before}, ${low[v]}) = ${low[u]}.`, { cur: u });
          if (low[v] > disc[u]) {
            mark[k(u, v)] = 'bad';
            yield f('bridge', `Nothing under ${v} reaches above ${u} (low ${low[v]} > disc ${disc[u]}). ${u}-${v} is a bridge.`, { cur: u, look: [u, v, 'bad'] });
          }
          if (p !== null && low[v] >= disc[u]) {
            art.add(u);
            yield f('artic', `Nothing under ${v} reaches above ${u} (low ${low[v]} ≥ disc ${disc[u]}). So ${u} is an articulation point.`, { cur: u });
          }
        } else {
          const before = low[u];
          low[u] = Math.min(low[u], disc[v]);
          yield f('back', `${u}-${v}: ${v} is already visited, so it gives another route. low[${u}] ${low[u] < before ? `drops to ${low[u]}` : `stays ${low[u]}`}.`, { cur: u, look: [u, v, 'relax'] });
        }
      }
      if (p === null && children > 1) {
        art.add(u);
        yield f('root', `${u} starts ${children} separate branches, so removing it splits them: it is an articulation point.`, { cur: u });
      }
      stack.pop();
    }
    for (const s of ids) if (disc[s] === undefined) yield* dfs(s, null);
    yield f('end', `Done. Dashed coral edges are bridges; gold nodes are articulation points.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: remove each edge or node in turn and count the pieces left
    const pieces = (skipEdge, skipNode) => {
      const p = new Map(ids.filter(x => x !== skipNode).map(x => [x, x]));
      const find = x => (p.get(x) === x ? x : (p.set(x, find(p.get(x))), p.get(x)));
      g.edges.forEach(([u, v], i) => {
        if (i === skipEdge || u === skipNode || v === skipNode) return;
        const a = find(u), b = find(v); if (a !== b) p.set(a, b);
      });
      return new Set([...p.keys()].map(find)).size;
    };
    const base = pieces(-1, null);
    const wantBridges = g.edges.map(([u, v], i) => (pieces(i, null) > base ? [u, v].sort().join('-') : null)).filter(Boolean).sort();
    const wantArt = ids.filter(v => pieces(-1, v) > base).sort();
    const last = frames[frames.length - 1];
    const gotBridges = last.bridges.map(e => e.slice().sort().join('-')).sort();
    const gotArt = ids.filter(v => last.node[v] === 'cur').sort();
    if (gotBridges.join(',') !== wantBridges.join(',')) return `bridges: expected ${wantBridges}, got ${gotBridges}`;
    if (gotArt.join(',') !== wantArt.join(',')) return `articulation points: expected ${wantArt}, got ${gotArt}`;
  },
};
