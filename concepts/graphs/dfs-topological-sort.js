// DFS topological sort: run a depth-first search from every node not visited yet. A node is pushed onto a stack
// only when it finishes, which is after every node it points to has finished. So each arrow goes from a node that
// was pushed later to one pushed earlier. Reading the stack from the top gives the order: the finish times reversed.
const G = {
  nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 0, y: 170 }, { id: 'C', x: 170, y: 0 }, { id: 'D', x: 170, y: 170 },
    { id: 'E', x: 340, y: 90 }, { id: 'F', x: 340, y: 250 }, { id: 'G', x: 510, y: 170 }],
  edges: [['A', 'C', 1], ['B', 'C', 1], ['B', 'D', 1], ['C', 'E', 1], ['D', 'E', 1], ['D', 'F', 1], ['E', 'G', 1], ['F', 'G', 1]],
  directed: true, start: 'A',
};
const LETTERS = 'ABCDEFGHI';
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [1, 1], directed: true,
    presets: {
      'Several valid orders (the default)': G,
      'A chain: only one order works': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 60 }, { id: 'C', x: 300, y: 60 }, { id: 'D', x: 450, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1]], directed: true, start: 'A' },
      'Two separate parts: the search starts again': { nodes: [{ id: 'A', x: 0, y: 40 }, { id: 'B', x: 170, y: 40 }, { id: 'C', x: 0, y: 220 }, { id: 'D', x: 170, y: 220 }, { id: 'E', x: 340, y: 220 }],
        edges: [['A', 'B', 1], ['C', 'D', 1], ['C', 'E', 1]], directed: true, start: 'A' },
      'A cycle: no order exists': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 170, y: 0 }, { id: 'C', x: 170, y: 150 }, { id: 'D', x: 340, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1]], directed: true, start: 'A' },
    },
    // random DAG: every arrow goes from an earlier letter to a later one, so no cycle can form
    random: (n, rnd) => {
      n = Math.max(4, Math.min(n, 9));
      const cols = Math.ceil(Math.sqrt(n * 1.6));
      const nodes = Array.from({ length: n }, (_, k) => ({ id: LETTERS[k], x: (k % cols) * 150 + rnd(-10, 10), y: Math.floor(k / cols) * 130 + rnd(-10, 10) }));
      const has = new Set(), edges = [];
      const add = (a, b) => { if (!has.has(a + ',' + b)) { has.add(a + ',' + b); edges.push([LETTERS[a], LETTERS[b], 1]); } };
      for (let b = 1; b < n; b++) add(rnd(0, b - 1), b);
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.25) add(a, b);
      if (!edges.some(([a]) => a === LETTERS[0])) add(0, 1);
      return { nodes, edges, directed: true, start: LETTERS[0] };
    } },
  legend: [{ cls: 'cur', label: 'being entered or finished' }, { cls: 'frontier', label: 'grey: on the search path' },
    { cls: 'done', label: 'black: finished, on the stack' }, { cls: 'tree', label: 'search tree arrow' }, { cls: 'bad', label: 'arrow that closes a cycle' }],
  code: {
    cpp: `
enum { WHITE, GREY, BLACK };
bool dfs(int u, const vector<vector<int>>& adj, vector<int>& color, vector<int>& stack) {
  color[u] = GREY;                                                       // @enter
  for (int v : adj[u]) {                                                 // @edge
    if (color[v] == GREY) return false;                                  // @cycle
    if (color[v] == WHITE && !dfs(v, adj, color, stack)) return false;   // @visit
  }
  color[u] = BLACK;                                                      // @leave
  stack.push_back(u);                                                    // @push
  return true;
}
vector<int> topoSort(int n, const vector<vector<int>>& adj) {
  vector<int> color(n, WHITE), stack;                                    // @init
  for (int u = 0; u < n; u++)                                            // @start
    if (color[u] == WHITE && !dfs(u, adj, color, stack)) return {};
  reverse(stack.begin(), stack.end());                                   // @order
  return stack;                                                          // @end
}`,
    py: `
WHITE, GREY, BLACK = 0, 1, 2

def dfs(adj, u, color, stack):
    color[u] = GREY                                    # @enter
    for v in adj[u]:                                   # @edge
        if color[v] == GREY:                           # @cycle
            return False
        if color[v] == WHITE and not dfs(adj, v, color, stack):   # @visit
            return False
    color[u] = BLACK                                   # @leave
    stack.append(u)                                    # @push
    return True

def topo_sort(adj, n):
    color, stack = [WHITE] * n, []                     # @init
    for u in range(n):                                 # @start
        if color[u] == WHITE and not dfs(adj, u, color, stack):
            return None
    return stack[::-1]                                 # @order, end`,
    js: `
const WHITE = 0, GREY = 1, BLACK = 2;
function dfs(adj, u, color, stack) {
  color[u] = GREY;                                     // @enter
  for (const v of adj[u]) {                            // @edge
    if (color[v] === GREY) return false;               // @cycle
    if (color[v] === WHITE && !dfs(adj, v, color, stack)) return false; // @visit
  }
  color[u] = BLACK;                                    // @leave
  stack.push(u);                                       // @push
  return true;
}
function topoSort(adj, n) {
  const color = Array(n).fill(WHITE), stack = [];      // @init
  for (let u = 0; u < n; u++)                          // @start
    if (color[u] === WHITE && !dfs(adj, u, color, stack)) return null;
  return stack.reverse();                              // @order, end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) adj.get(u).push(v);
    const color = {}, disc = {}, fin = {}, stack = [], tree = new Set();
    let clock = 0, cycle = null;
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = {}, label = {};
      for (const v of ids) {
        if (color[v] === 'grey') { node[v] = 'frontier'; label[v] = `${disc[v]} / …`; }
        else if (color[v] === 'black') { node[v] = 'done'; label[v] = `${disc[v]} / ${fin[v]}`; }
        else label[v] = '';
      }
      if (cur) node[cur] = 'cur';
      for (const k of tree) edge[k] = 'tree';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      if (cycle) edge[`${cycle[0]}-${cycle[1]}`] = 'bad';
      const finished = !cycle && stack.length === ids.length;
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [
          { title: 'stack (pushed when a node finishes; top on the right)', items: stack.map(v => ({ id: v, label: v, cls: 'done' })) },
          { title: 'order (the stack read from the top)', items: finished ? stack.slice().reverse().map(v => ({ id: v, label: v, cls: 'done' })) : [] },
        ],
        vars: { clock, pushed: stack.length, cycle: cycle ? `${cycle[0]}→${cycle[1]}` : 'none' },
      };
    };
    function* visit(u) {
      color[u] = 'grey'; disc[u] = ++clock;
      yield f('enter', `Enter ${u} at time ${disc[u]}. It is on the search path now (grey).`, { cur: u });
      for (const v of adj.get(u)) {
        if (color[v] === 'grey') {
          cycle = [u, v];
          yield f('cycle', `${u}→${v}: ${v} is still on the search path, so the arrows loop back. No order exists.`, { cur: u, look: [u, v, 'bad'] });
          return false;
        }
        if (color[v] === 'black') {
          yield f('edge', `${u}→${v}: ${v} is already finished and on the stack. Skip it.`, { cur: u, look: [u, v, 'dim'] });
          continue;
        }
        yield f('edge', `${u}→${v}: ${v} is new, so search it before ${u} finishes.`, { cur: u, look: [u, v, 'relax'] });
        tree.add(`${u}-${v}`);
        if (!(yield* visit(v))) return false;
      }
      color[u] = 'black'; fin[u] = ++clock; stack.push(u);
      yield f('leave', `${u} has no arrows left. It finishes at time ${fin[u]} and goes on the stack (${stack.length} so far).`, { cur: u });
      return true;
    }
    yield f('init', 'Nothing is visited yet. Start a search from each node in turn; a node goes on the stack when it finishes.');
    for (const s of ids) {
      if (color[s]) continue;
      yield f('start', `${s} is still unvisited, so start a new search from ${s}.`);
      if (!(yield* visit(s))) break;
    }
    if (cycle) yield f('end', `Cycle found (${cycle[0]}→${cycle[1]}). The search stops: no topological order exists.`);
    else yield f('end', `Done. Reading the stack from the top gives ${stack.slice().reverse().join(' → ')}. Every arrow points to a later node.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: a cycle exists iff some node can reach itself (transitive closure)
    const R = {};
    for (const u of ids) { R[u] = {}; for (const v of ids) R[u][v] = false; }
    for (const [u, v] of g.edges) R[u][v] = true;
    for (const k of ids) for (const i of ids) for (const j of ids) if (R[i][k] && R[k][j]) R[i][j] = true;
    const cyclic = ids.some(u => R[u][u]);
    const last = frames[frames.length - 1];
    const order = last.lists[1].items.map(i => i.id);
    if (cyclic) {
      if (last.vars.cycle === 'none') return 'the cycle was not reported';
      if (order.length) return 'an order was printed for a graph with a cycle';
      return;
    }
    if (last.vars.cycle !== 'none') return 'reported a cycle in an acyclic graph';
    if (order.length !== ids.length) return `order has ${order.length} of ${ids.length} nodes`;
    const pos = Object.fromEntries(order.map((v, k) => [v, k]));
    for (const [u, v] of g.edges) if (pos[u] > pos[v]) return `${u}→${v} points backwards in ${order.join(',')}`;
  },
};
