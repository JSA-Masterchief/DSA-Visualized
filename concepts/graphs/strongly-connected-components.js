// Strongly connected components (Tarjan): a strongly connected component (SCC) is a group of nodes where every
// node can reach every other one. One DFS finds them all. Each node gets an index (its visit order) and a low-link:
// the smallest index it can reach through the stack. When a node's low-link equals its own index, it is the root of
// an SCC, and everything above it on the stack is that component.
const G = {
  nodes: [{ id: 'A', x: 40, y: 60 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 200, y: 140 }, { id: 'D', x: 360, y: 60 },
    { id: 'E', x: 500, y: 0 }, { id: 'F', x: 500, y: 140 }],
  edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'F', 1], ['F', 'D', 1]],
  directed: true, start: 'A',
};
const PALETTE = ['done', 'frontier', 'cmp', 'cur'];
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 8], weights: [1, 1], directed: true,
    presets: {
      'Two cycles joined by a one-way arrow': G,
      'One big cycle: every node in one component': { nodes: [{ id: 'A', x: 200, y: 0 }, { id: 'B', x: 340, y: 90 }, { id: 'C', x: 290, y: 240 }, { id: 'D', x: 110, y: 240 }, { id: 'E', x: 60, y: 90 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'A', 1]], directed: true, start: 'A' },
      'No cycles: every node is its own component': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 120 }, { id: 'D', x: 320, y: 60 }],
        edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1]], directed: true, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'visiting now (also the 4th component colour)' }, { cls: 'visited', label: 'on the Tarjan stack' }, { cls: 'done', label: 'component 1' }, { cls: 'frontier', label: 'component 2' }, { cls: 'cmp', label: 'component 3' }],
  code: {
    cpp: `
vector<int> tarjanSCC(int n, const vector<vector<int>>& adj) {
  vector<int> idx(n, -1), low(n, 0), comp(n, -1), stk;
  vector<bool> onStk(n, false);
  int timer = 0, count = 0;
  function<void(int)> dfs = [&](int v) {
    idx[v] = low[v] = timer++;                           // @enter
    stk.push_back(v); onStk[v] = true;
    for (int w : adj[v]) {                               // @edge
      if (idx[w] == -1) {                                // @tree
        dfs(w);
        low[v] = min(low[v], low[w]);                    // @up
      } else if (onStk[w]) {
        low[v] = min(low[v], idx[w]);                    // @back
      }                                                  // finished nodes are ignored
    }
    if (low[v] == idx[v]) {                              // @root
      int w;
      do {
        w = stk.back(); stk.pop_back(); onStk[w] = false;
        comp[w] = count;
      } while (w != v);
      count++;
    }
  };
  for (int v = 0; v < n; v++)
    if (idx[v] == -1) dfs(v);
  return comp;                                           // @end
}`,
    py: `
def tarjan_scc(n, adj):
    idx, low = [-1] * n, [0] * n
    on_stk, stk, comp = [False] * n, [], [-1] * n
    timer, count = 0, 0

    def dfs(v):
        nonlocal timer, count
        idx[v] = low[v] = timer                          # @enter
        timer += 1
        stk.append(v); on_stk[v] = True
        for w in adj[v]:                                 # @edge
            if idx[w] == -1:                             # @tree
                dfs(w)
                low[v] = min(low[v], low[w])             # @up
            elif on_stk[w]:
                low[v] = min(low[v], idx[w])             # @back
        if low[v] == idx[v]:                             # @root
            while True:
                w = stk.pop(); on_stk[w] = False
                comp[w] = count
                if w == v:
                    break
            count += 1

    for v in range(n):
        if idx[v] == -1:
            dfs(v)
    return comp                                          # @end`,
    js: `
function tarjanSCC(n, adj) {
  const idx = Array(n).fill(-1), low = Array(n).fill(0), onStk = Array(n).fill(false), comp = Array(n).fill(-1);
  const stk = [];
  let timer = 0, count = 0;
  const dfs = v => {
    idx[v] = low[v] = timer++;                           // @enter
    stk.push(v); onStk[v] = true;
    for (const w of adj[v]) {                            // @edge
      if (idx[w] === -1) {                               // @tree
        dfs(w);
        low[v] = Math.min(low[v], low[w]);               // @up
      } else if (onStk[w]) {
        low[v] = Math.min(low[v], idx[w]);               // @back
      }                                                  // finished nodes are ignored
    }
    if (low[v] === idx[v]) {                             // @root
      let w;
      do {
        w = stk.pop(); onStk[w] = false; comp[w] = count;
      } while (w !== v);
      count++;
    }
  };
  for (let v = 0; v < n; v++) if (idx[v] === -1) dfs(v);
  return comp;                                           // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) adj.get(u).push(v);
    const idx = {}, low = {}, onStk = new Set(), stk = [], tree = {}, compOf = {}, sccs = [];
    let timer = 0;
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = { ...tree }, label = {};
      for (const v of ids) {
        if (compOf[v] !== undefined) node[v] = PALETTE[compOf[v] % PALETTE.length];
        else if (onStk.has(v)) node[v] = 'visited';
        if (idx[v] !== undefined) label[v] = `${idx[v]}/${low[v]}`;
      }
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [{ title: 'Tarjan stack (top on the right)', items: stk.map(v => ({ id: v, label: v, cls: 'visited' })) }],
        vars: { index: timer, components: sccs.length },
        scc: sccs.map(c => [...c]),
      };
    };
    function* strong(v) {
      idx[v] = low[v] = timer++; stk.push(v); onStk.add(v);
      yield f('enter', `Visit ${v}: index ${idx[v]}, low-link ${low[v]}. Push ${v} on the stack.`, { cur: v });
      for (const w of adj.get(v)) {
        if (idx[w] === undefined) {
          tree[`${v}-${w}`] = 'tree';
          yield f('tree', `${v}→${w}: ${w} is new, so explore it first.`, { cur: v, look: [v, w, 'relax'] });
          yield* strong(w);
          const before = low[v];
          low[v] = Math.min(low[v], low[w]);
          yield f('up', `Back at ${v}: low[${v}] = min(${before}, ${low[w]}) = ${low[v]}.`, { cur: v });
        } else if (onStk.has(w)) {
          const before = low[v];
          low[v] = Math.min(low[v], idx[w]);
          yield f('back', `${v}→${w}: ${w} is still on the stack, so ${v} can reach index ${idx[w]}. low[${v}] ${low[v] < before ? `drops to ${low[v]}` : `stays ${low[v]}`}.`,
            { cur: v, look: [v, w, 'relax'] });
        } else {
          yield f('edge', `${v}→${w}: ${w} is in a finished component already. Ignore it.`, { cur: v, look: [v, w, 'dim'] });
        }
      }
      if (low[v] === idx[v]) {
        const members = [];
        let w;
        do { w = stk.pop(); onStk.delete(w); members.push(w); compOf[w] = sccs.length; } while (w !== v);
        const comp = members.reverse();
        sccs.push(comp);
        yield f('root', `low[${v}] = ${idx[v]} = its own index, so ${v} is the root. ${comp.join(', ')} form a strongly connected component.`, { cur: v });
      }
    }
    for (const v of ids) if (idx[v] === undefined) yield* strong(v);
    yield f('end', `Done: ${sccs.length} component${sccs.length === 1 ? '' : 's'}. Inside one component every node can reach every other.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: u and v are in one component iff each can reach the other (transitive closure)
    const R = {};
    for (const u of ids) { R[u] = {}; for (const v of ids) R[u][v] = u === v; }
    for (const [u, v] of g.edges) R[u][v] = true;
    for (const k of ids) for (const i of ids) for (const j of ids) if (R[i][k] && R[k][j]) R[i][j] = true;
    const want = [], seen = new Set();
    for (const u of ids) {
      if (seen.has(u)) continue;
      const c = ids.filter(v => R[u][v] && R[v][u]);
      c.forEach(v => seen.add(v));
      want.push(c.sort().join(','));
    }
    const last = frames[frames.length - 1];
    const got = last.scc.map(c => [...c].sort().join(',')).sort();
    if (got.join('|') !== want.sort().join('|')) return `components: expected ${want.join(' | ')}, got ${got.join(' | ')}`;
  },
};
