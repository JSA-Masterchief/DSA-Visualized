// Depth-first search: from a node, follow one edge after another as deep as possible, and only come back up
// when a node has no unvisited neighbours left. The recursion (call stack) is what makes it go deep and then
// backtrack. Each node gets a discovery time (when we enter it) and a finish time (when we leave it).
// Edges that lead to a node still on the stack close a loop: in a directed graph that is a back edge (a cycle).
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
      'Undirected, a few loops': G,
      'Directed: back edges show the cycles': { nodes: G.nodes, directed: true, start: 'A',
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'D', 1], ['F', 'A', 1]] },
      'Two separate parts': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 120 }, { id: 'D', x: 340, y: 60 }, { id: 'E', x: 500, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['D', 'E', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'on top of the stack' }, { cls: 'frontier', label: 'on the stack (in progress)' }, { cls: 'done', label: 'finished' }, { cls: 'bad', label: 'back edge (a cycle)' }],
  code: {
    cpp: `
int timer = 0;
void dfs(const Graph& g, int u, vector<int>& disc, vector<int>& fin) {
  disc[u] = ++timer;                                   // @enter
  for (int v : g.adj[u]) {                             // @edge
    if (disc[v] == 0) {                                // @tree
      dfs(g, v, disc, fin);
    } else if (fin[v] == 0) {                          // @back
      // v is still on the call stack: this edge closes a loop
    } else {                                           // @cross
      // v is finished already: nothing to do
    }
  }
  fin[u] = ++timer;                                    // @leave
}`,
    py: `
clock = 0

def dfs(adj, u, disc, fin):
    global clock
    clock += 1                                         # @enter
    disc[u] = clock
    for v in adj[u]:                                   # @edge
        if disc[v] == 0:                               # @tree
            dfs(adj, v, disc, fin)
        elif fin[v] == 0:                              # @back
            pass                                       # v is still on the call stack
        else:                                          # @cross
            pass                                       # v is finished already
    clock += 1                                         # @leave
    fin[u] = clock`,
    js: `
let timer = 0;
function dfs(adj, u, disc, fin) {
  disc[u] = ++timer;                                   // @enter
  for (const v of adj.get(u)) {                        // @edge
    if (!disc[v]) dfs(adj, v, disc, fin);              // @tree
    else if (!fin[v]) { /* still on the call stack */ } // @back
    else { /* finished already */ }                    // @cross
  }
  fin[u] = ++timer;                                    // @leave
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) { adj.get(u).push(v); if (!g.directed) adj.get(v).push(u); }
    const disc = {}, fin = {}, stack = [], mark = {};
    let time = 0;
    const arrow = g.directed ? '→' : '-';
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = { ...mark }, label = {};
      for (const v of stack) node[v] = 'frontier';
      for (const v of ids) if (fin[v] !== undefined) node[v] = 'done';
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      for (const v of ids) if (disc[v] !== undefined) label[v] = `${disc[v]}/${fin[v] !== undefined ? fin[v] : '…'}`;
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [{ title: 'call stack (top on the right)', items: stack.map((v, k) => ({ id: v, label: v, cls: k === stack.length - 1 ? 'cur' : 'frontier' })) }],
        vars: { time, depth: stack.length },
      };
    };
    function* visit(u, p) {
      disc[u] = ++time; stack.push(u);
      if (p !== null) mark[`${p}-${u}`] = 'tree';
      yield f('enter', p === null ? `Start a new search at ${u}: discovery time ${disc[u]}.`
        : `Go ${p}${arrow}${u} (a tree edge). Enter ${u}: discovery time ${disc[u]}.`, { cur: u });
      for (const v of adj.get(u)) {
        if (disc[v] === undefined) {
          yield f('edge', `${u}${arrow}${v}: ${v} is unvisited, so go there.`, { cur: u, look: [u, v, 'relax'] });
          yield* visit(v, u);
          continue;
        }
        if (fin[v] === undefined) {
          if (!g.directed && v === p) { yield f('edge', `${u}-${v} is the edge we came in by. Skip it.`, { cur: u, look: [u, v, 'dim'] }); continue; }
          if (g.directed) mark[`${u}-${v}`] = 'bad';
          yield f('back', g.directed
            ? `${u}→${v} is a back edge: ${v} is still on the stack, so ${v} → … → ${u} → ${v} is a cycle.`
            : `${u}-${v} leads to ${v}, which is still on the stack: the graph has a loop here.`,
            { cur: u, look: [u, v, g.directed ? 'bad' : 'relax'] });
          continue;
        }
        yield f('cross', `${u}${arrow}${v}: ${v} is finished already. Skip it.`, { cur: u, look: [u, v, 'dim'] });
      }
      stack.pop(); fin[u] = ++time;
      yield f('leave', `Every neighbour of ${u} is handled, so ${u} is finished at time ${fin[u]}. Pop it off the stack.`, { cur: u });
    }
    const order = [g.start, ...ids.filter(v => v !== g.start)];
    for (const s of order) if (disc[s] === undefined) yield* visit(s, null);
    yield f('leave', `Done. Each label is discovery/finish. A node's interval nests inside its parent's, so the intervals never cross.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) { adj.get(u).push(v); if (!g.directed) adj.get(v).push(u); }
    const order = [g.start, ...ids.filter(v => v !== g.start)];
    const d = {}, f = {}; let t = 0;
    const dfs = u => { d[u] = ++t; for (const v of adj.get(u)) if (d[v] === undefined) dfs(v); f[u] = ++t; };
    for (const s of order) if (d[s] === undefined) dfs(s);
    const last = frames[frames.length - 1];
    for (const id of ids) {
      const want = `${d[id]}/${f[id]}`;
      if (last.label[id] !== want) return `node ${id}: expected ${want}, got ${last.label[id]}`;
    }
    if (g.directed) for (const [u, v] of g.edges) {
      const isBack = d[v] <= d[u] && f[v] >= f[u];
      const got = last.edge[`${u}-${v}`] === 'bad';
      if (isBack !== got) return `edge ${u}→${v}: back edge should be ${isBack}, drawn as ${got}`;
    }
  },
};
