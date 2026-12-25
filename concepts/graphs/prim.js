// Prim's minimum spanning tree: grow one tree from a start node. Keep the edges that leave the tree in a priority
// queue, always take the cheapest one, and if its far end is still outside the tree, add that node. Every step adds
// the cheapest edge that connects the tree to something new, so the finished tree has the least total weight.
const G = {
  nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 150, y: 0 }, { id: 'C', x: 150, y: 240 }, { id: 'D', x: 320, y: 0 },
    { id: 'E', x: 320, y: 240 }, { id: 'F', x: 470, y: 120 }],
  edges: [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'E', 10], ['C', 'D', 8], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [1, 12],
    presets: {
      'Six nodes (the default)': G,
      'Many equal weights (ties)': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 200, y: 180 }, { id: 'D', x: 0, y: 180 }, { id: 'E', x: 100, y: 90 }],
        edges: [['A', 'B', 2], ['B', 'C', 2], ['C', 'D', 2], ['D', 'A', 2], ['A', 'E', 2], ['C', 'E', 2]], directed: false, start: 'E' },
      'Negative weights are fine': { nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 240 }, { id: 'D', x: 320, y: 120 }],
        edges: [['A', 'B', -4], ['A', 'C', 3], ['B', 'C', 2], ['B', 'D', 5], ['C', 'D', -1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'done', label: 'in the tree' }, { cls: 'cur', label: 'cheapest candidate now' }, { cls: 'mst', label: 'chosen edge' }, { cls: 'bad', label: 'skipped: both ends already in the tree' }],
  code: {
    cpp: `
int prim(const Graph& g, int start) {
  vector<bool> inTree(g.n, false);                         // @init
  priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> pq;  // (w, from, to)
  int total = 0;
  inTree[start] = true;
  for (auto [v, w] : g.adj[start]) pq.push({w, start, v}); // @push
  while (!pq.empty()) {                                    // @loop
    auto [w, u, v] = pq.top(); pq.pop();                   // @pop
    if (inTree[v]) continue;                               // @skip
    inTree[v] = true; total += w;                          // @add
    for (auto [x, wx] : g.adj[v])
      if (!inTree[x]) pq.push({wx, v, x});                 // @push
  }
  return total;                                            // @end
}`,
    py: `
import heapq

def prim(adj, start):
    in_tree = {start}                                      # @init
    pq = [(w, start, v) for v, w in adj[start]]            # @push
    heapq.heapify(pq)
    total = 0
    while pq:                                              # @loop
        w, u, v = heapq.heappop(pq)                        # @pop
        if v in in_tree:                                   # @skip
            continue
        in_tree.add(v)                                     # @add
        total += w
        for x, wx in adj[v]:
            if x not in in_tree:
                heapq.heappush(pq, (wx, v, x))             # @push
    return total                                           # @end`,
    js: `
function prim(adj, start) {
  const inTree = new Set([start]);                         // @init
  const pq = new MinHeap(adj.get(start).map(([v, w]) => [w, start, v])); // @push
  let total = 0;
  while (pq.size) {                                        // @loop
    const [w, u, v] = pq.pop();                            // @pop
    if (inTree.has(v)) continue;                           // @skip
    inTree.add(v); total += w;                             // @add
    for (const [x, wx] of adj.get(v))
      if (!inTree.has(x)) pq.push([wx, v, x]);             // @push
  }
  return total;                                            // @end
}`,
  },
  *run(g) {
    const start = g.start;
    const key = e => `${e.u}-${e.v}`;
    const inTree = new Set([start]), chosen = [];
    let cand = [], total = 0;
    const addCands = u => {
      for (const [a, b, w] of g.edges) {
        if (a === u && !inTree.has(b)) cand.push({ u: a, v: b, w });
        else if (b === u && !inTree.has(a)) cand.push({ u: b, v: a, w });
      }
    };
    const order = () => cand.sort((x, y) => x.w - y.w || key(x).localeCompare(key(y)));
    const f = (at, say, { cur, edgeCur, rejected } = {}) => {
      const shown = edgeCur ? [edgeCur, ...cand] : cand;
      const node = {}, edge = {};
      for (const v of inTree) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      for (const e of chosen) edge[key(e)] = 'mst';
      if (edgeCur) edge[key(edgeCur)] = 'cur';
      if (rejected) edge[key(rejected)] = 'bad';
      return {
        at, say, node, edge,
        lists: [{ title: 'priority queue: candidate edges (cheapest first)', items: shown.map((e, k) => ({ id: key(e), label: `${e.u}-${e.v} ${e.w}`, cls: edgeCur && k === 0 ? (rejected ? 'bad' : 'cur') : '' })) }],
        vars: { inTree: inTree.size, weight: total },
        chosen: chosen.map(e => [e.u, e.v, e.w]),
      };
    };
    yield f('init', `Start the tree at ${start}. Its edges become candidates.`, { cur: start });
    addCands(start); order();
    while (cand.length) {
      const e = cand.shift();
      yield f('pop', `Take the cheapest candidate, ${e.u}-${e.v} (weight ${e.w}).`, { edgeCur: e });
      if (inTree.has(e.v)) {
        yield f('skip', `${e.v} is already in the tree, so this edge would make a loop. Skip it.`, { rejected: e });
        continue;
      }
      inTree.add(e.v); chosen.push(e); total += e.w;
      addCands(e.v); order();
      yield f('add', `Add ${e.v} to the tree through ${e.u}-${e.v}. Its edges to nodes outside the tree join the queue.`, { cur: e.v });
    }
    yield f('end', `Done: every node is in the tree. Total weight ${total} with ${chosen.length} edge${chosen.length === 1 ? '' : 's'}.`);
  },
  test(g, frames) {
    // the component of the start node: the tree can only reach that part of the graph
    const comp = new Set([g.start]);
    for (let grow = true; grow;) {
      grow = false;
      for (const [u, v] of g.edges) {
        if (comp.has(u) && !comp.has(v)) { comp.add(v); grow = true; }
        if (comp.has(v) && !comp.has(u)) { comp.add(u); grow = true; }
      }
    }
    const nodes = [...comp], E = g.edges.filter(([u, v]) => comp.has(u) && comp.has(v));
    const need = nodes.length - 1;
    const spans = edges => {
      const p = new Map(nodes.map(x => [x, x]));
      const find = x => (p.get(x) === x ? x : (p.set(x, find(p.get(x))), p.get(x)));
      let joins = 0;
      for (const [u, v] of edges) { const a = find(u), b = find(v); if (a !== b) { p.set(a, b); joins++; } }
      return joins === edges.length && edges.length === need && nodes.every(x => find(x) === find(nodes[0]));
    };
    // brute force over every set of need edges when there are few enough; otherwise Kruskal's method
    let best = Infinity;
    const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
    if (choose(E.length, need) <= 300000) {
      const rec = (i, picked, w) => {
        if (picked.length === need) { if (w < best && spans(picked)) best = w; return; }
        if (E.length - i < need - picked.length) return;
        rec(i + 1, [...picked, E[i]], w + E[i][2]);
        rec(i + 1, picked, w);
      };
      rec(0, [], 0);
    } else {
      const sorted = [...E].sort((a, b) => a[2] - b[2]), p = new Map(nodes.map(x => [x, x]));
      const find = x => (p.get(x) === x ? x : (p.set(x, find(p.get(x))), p.get(x)));
      let w = 0;
      for (const [u, v, c] of sorted) { const a = find(u), b = find(v); if (a !== b) { p.set(a, b); w += c; } }
      best = w;
    }
    const last = frames[frames.length - 1];
    if (last.chosen.length !== need) return `tree has ${last.chosen.length} edges, expected ${need}`;
    if (!spans(last.chosen.map(([u, v]) => [u, v]))) return 'the chosen edges do not form a spanning tree';
    const sum = last.chosen.reduce((s, e) => s + e[2], 0);
    if (sum !== last.vars.weight) return `weight shown ${last.vars.weight} does not match the edges (${sum})`;
    if (sum !== best) return `tree weight ${sum}, the minimum is ${best}`;
  },
};
