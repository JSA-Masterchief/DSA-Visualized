// Kruskal's minimum spanning tree: sort all edges by weight, then take them in that order. An edge is kept when
// its ends are in different sets (no path joins them yet), and skipped when they are already connected, since
// keeping it would make a loop. Union-find tracks the sets, so the test is a quick root comparison.
const G = {
  nodes: [{ id: 'A', x: 0, y: 140 }, { id: 'B', x: 160, y: 30 }, { id: 'C', x: 340, y: 30 }, { id: 'D', x: 60, y: 300 },
    { id: 'E', x: 230, y: 160 }, { id: 'F', x: 170, y: 300 }, { id: 'G', x: 400, y: 260 }],
  edges: [['A', 'B', 7], ['A', 'D', 5], ['B', 'C', 8], ['B', 'D', 9], ['B', 'E', 7], ['C', 'E', 5], ['D', 'E', 15],
    ['D', 'F', 6], ['E', 'F', 8], ['E', 'G', 9], ['F', 'G', 11]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [1, 12], directed: false,
    presets: {
      'Seven nodes (the default)': G,
      'Many equal weights (ties)': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 200, y: 180 }, { id: 'D', x: 0, y: 180 }, { id: 'E', x: 100, y: 90 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1], ['A', 'E', 1], ['C', 'E', 1], ['B', 'D', 1]], directed: false, start: 'A' },
      'Two parts: a forest, no single tree': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 120 }, { id: 'D', x: 340, y: 60 }, { id: 'E', x: 500, y: 60 }],
        edges: [['A', 'B', 2], ['B', 'C', 3], ['A', 'C', 9], ['D', 'E', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'edge being checked' }, { cls: 'mst', label: 'taken (joins two sets)' }, { cls: 'bad', label: 'skipped (would make a loop)' }],
  code: {
    cpp: `
int kruskal(int n, vector<tuple<int, int, int>> edges) {   // (w, u, v)
  sort(edges.begin(), edges.end());                        // @sort
  vector<int> parent(n);
  iota(parent.begin(), parent.end(), 0);
  function<int(int)> find = [&](int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
  };
  int total = 0, taken = 0;
  for (auto [w, u, v] : edges) {                           // @loop
    int ru = find(u), rv = find(v);                        // @find
    if (ru == rv) continue;                                // @skip
    parent[ru] = rv;                                       // @take
    total += w;
    if (++taken == n - 1) break;                           // @done
  }
  return total;                                            // @end
}`,
    py: `
def kruskal(n, edges):                                     # edges: (u, v, w)
    edges = sorted(edges, key=lambda e: e[2])              # @sort
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x

    total = taken = 0
    for u, v, w in edges:                                  # @loop
        ru, rv = find(u), find(v)                          # @find
        if ru == rv:
            continue                                       # @skip
        parent[ru] = rv                                    # @take
        total += w
        taken += 1
        if taken == n - 1:                                 # @done
            break
    return total                                           # @end`,
    js: `
function kruskal(n, edges) {                               // edges: [u, v, w]
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);   // @sort
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = x => { while (parent[x] !== x) x = parent[x]; return x; };
  let total = 0, taken = 0;
  for (const [u, v, w] of sorted) {                        // @loop
    const ru = find(u), rv = find(v);                      // @find
    if (ru === rv) continue;                               // @skip
    parent[ru] = rv;                                       // @take
    total += w;
    if (++taken === n - 1) break;                          // @done
  }
  return total;                                            // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id), idx = Object.fromEntries(ids.map((id, i) => [id, i]));
    const parent = ids.map((_, i) => i);
    const find = i => { while (parent[i] !== i) i = parent[i]; return i; };
    const key = e => `${e.u}-${e.v}`;
    const sorted = g.edges.map(([u, v, w]) => ({ u, v, w })).sort((a, b) => a.w - b.w || key(a).localeCompare(key(b)));
    const status = new Map(), chosen = [];
    let total = 0, taken = 0, curKey = null;
    const f = (at, say, edgeCur = null) => {
      const node = {}, label = {}, edge = {};
      for (const id of ids) label[id] = `set ${ids[find(idx[id])]}`;
      for (const [k, s] of status) edge[k] = s;
      curKey = edgeCur ? key(edgeCur) : null;
      if (curKey) edge[curKey] = 'cur';
      return {
        at, say, node, edge, label,
        lists: [{ title: 'edges, sorted by weight', items: sorted.map(e => {
          const k = key(e), st = status.get(k);
          return { id: k, label: `${e.u}-${e.v} ${e.w}`, cls: k === curKey ? 'cur' : st === 'mst' ? 'done' : st === 'bad' ? 'bad' : '' };
        }) }],
        vars: { taken, weight: total },
        chosen: chosen.map(e => [e.u, e.v, e.w]),
      };
    };
    yield f('sort', `Sort the edges by weight. Every node starts in its own set (its label).`);
    for (const e of sorted) {
      if (taken === ids.length - 1) break;
      const ru = find(idx[e.u]), rv = find(idx[e.v]);
      yield f('loop', `Next edge ${key(e)} (weight ${e.w}). Are ${e.u} and ${e.v} in different sets?`, e);
      if (ru === rv) {
        status.set(key(e), 'bad');
        yield f('skip', `${e.u} and ${e.v} are both in set ${ids[ru]}, so taking this edge would make a loop. Skip it.`, e);
        continue;
      }
      parent[ru] = rv; status.set(key(e), 'mst'); chosen.push(e); taken++; total += e.w;
      yield f('take', `${e.u} (set ${ids[ru]}) and ${e.v} (set ${ids[rv]}) are in different sets: take ${key(e)} and merge the sets.`, e);
    }
    yield f('end', `Done: ${taken} edge${taken === 1 ? '' : 's'} taken, total weight ${total}.${taken === ids.length - 1 ? '' : ' The graph is not connected, so this is a forest.'}`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id), n = ids.length;
    // how many pieces the graph has, so the answer is a spanning forest with n - pieces edges
    const comp = ids.map((_, i) => i);
    const cf = i => { while (comp[i] !== i) i = comp[i]; return i; };
    for (const [u, v] of g.edges) { const a = cf(ids.indexOf(u)), b = cf(ids.indexOf(v)); if (a !== b) comp[a] = b; }
    const pieces = new Set(ids.map((_, i) => cf(i))).size;
    const need = n - pieces;
    const acyclic = edges => {
      const p = ids.map((_, i) => i), f = i => { while (p[i] !== i) i = p[i]; return i; };
      for (const [u, v] of edges) { const a = f(ids.indexOf(u)), b = f(ids.indexOf(v)); if (a === b) return false; p[a] = b; }
      return true;
    };
    // brute force: every set of need edges that makes no loop; the cheapest one is the answer
    let best = Infinity;
    const E = g.edges;
    const choose = (m, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (m - k + i)) / i; return r; };
    if (choose(E.length, need) <= 300000) {
      const rec = (i, picked, w) => {
        if (picked.length === need) { if (w < best && acyclic(picked)) best = w; return; }
        if (E.length - i < need - picked.length) return;
        rec(i + 1, [...picked, E[i]], w + E[i][2]);
        rec(i + 1, picked, w);
      };
      rec(0, [], 0);
    } else {
      const p = ids.map((_, i) => i), f = i => { while (p[i] !== i) i = p[i]; return i; };
      let w = 0;
      for (const [u, v, c] of [...E].sort((a, b) => a[2] - b[2])) { const a = f(ids.indexOf(u)), b = f(ids.indexOf(v)); if (a !== b) { p[a] = b; w += c; } }
      best = w;
    }
    const last = frames[frames.length - 1];
    if (last.chosen.length !== need) return `kept ${last.chosen.length} edges, expected ${need}`;
    if (!acyclic(last.chosen)) return 'the kept edges contain a loop';
    const sum = last.chosen.reduce((s, e) => s + e[2], 0);
    if (sum !== last.vars.weight) return `weight shown ${last.vars.weight} does not match the edges (${sum})`;
    if (sum !== best) return `total weight ${sum}, the minimum is ${best}`;
  },
};
