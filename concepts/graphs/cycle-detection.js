// Cycle detection in a directed graph with depth-first search and three colours. White: not seen yet. Grey: on
// the current recursion stack. Black: finished. An edge that leads to a grey node is a back edge, and a back edge
// is proof of a cycle: the path down the stack from that node, plus the edge, goes round in a loop.
const G = {
  nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 40, y: 120 }, { id: 'C', x: 280, y: 120 }, { id: 'D', x: 160, y: 240 }, { id: 'E', x: 320, y: 300 }],
  edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'C', 1]],
  directed: true, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 8], weights: [1, 1], directed: true,
    presets: {
      'Cycle C→D→E→C hidden in a larger graph': G,
      'No cycle: a DAG (every arrow goes down)': { nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 40, y: 120 }, { id: 'C', x: 280, y: 120 }, { id: 'D', x: 160, y: 240 }, { id: 'E', x: 320, y: 300 }],
        edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1], ['D', 'E', 1], ['C', 'E', 1]], directed: true, start: 'A' },
      'A short loop A→B→C→A with a tail': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 0 }, { id: 'C', x: 150, y: 150 }, { id: 'D', x: 300, y: 150 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1]], directed: true, start: 'A' },
      'Cycle only in the second part': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 60 }, { id: 'C', x: 330, y: 0 }, { id: 'D', x: 330, y: 120 }, { id: 'E', x: 330, y: 240 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'C', 1]], directed: true, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'exploring now' }, { cls: 'frontier', label: 'grey: on the stack' }, { cls: 'done', label: 'black: finished' }, { cls: 'bad', label: 'back edge: a cycle' }],
  code: {
    cpp: `
enum Color { WHITE, GREY, BLACK };
bool dfs(const Graph& g, int u, vector<int>& color) {
  color[u] = GREY;                                       // @enter
  for (int v : g.adj[u]) {                               // @edge
    if (color[v] == GREY) return true;                   // @back
    if (color[v] == WHITE && dfs(g, v, color))           // @tree
      return true;
  }
  color[u] = BLACK;                                      // @leave
  return false;
}
bool hasCycle(const Graph& g) {
  vector<int> color(g.n, WHITE);                         // @init
  for (int u = 0; u < g.n; u++)
    if (color[u] == WHITE && dfs(g, u, color)) return true;
  return false;                                          // @end
}`,
    py: `
WHITE, GREY, BLACK = 0, 1, 2

def dfs(adj, u, color):
    color[u] = GREY                                      # @enter
    for v in adj[u]:                                     # @edge
        if color[v] == GREY:                             # @back
            return True
        if color[v] == WHITE and dfs(adj, v, color):     # @tree
            return True
    color[u] = BLACK                                     # @leave
    return False

def has_cycle(adj, n):
    color = [WHITE] * n                                  # @init
    for u in range(n):
        if color[u] == WHITE and dfs(adj, u, color):
            return True
    return False                                         # @end`,
    js: `
const WHITE = 0, GREY = 1, BLACK = 2;
function dfs(adj, u, color) {
  color[u] = GREY;                                       // @enter
  for (const v of adj[u]) {                              // @edge
    if (color[v] === GREY) return true;                  // @back
    if (color[v] === WHITE && dfs(adj, v, color)) return true; // @tree
  }
  color[u] = BLACK;                                      // @leave
  return false;
}
function hasCycle(adj, n) {
  const color = Array(n).fill(WHITE);                    // @init
  for (let u = 0; u < n; u++)
    if (color[u] === WHITE && dfs(adj, u, color)) return true;
  return false;                                          // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const adj = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) adj.get(u).push(v);
    const color = {}, stack = [], tree = {};
    let cycleEdge = null;
    const f = (at, say, { cur, look } = {}) => {
      const node = {}, edge = { ...tree };
      for (const v of ids) if (color[v] === 'grey') node[v] = 'frontier';
      for (const v of ids) if (color[v] === 'black') node[v] = 'done';
      if (cur) node[cur] = 'cur';
      if (look) edge[`${look[0]}-${look[1]}`] = look[2];
      if (cycleEdge) edge[`${cycleEdge[0]}-${cycleEdge[1]}`] = 'bad';
      return {
        at, say, node, edge, hideWeights: true,
        lists: [{ title: 'stack of grey nodes (top on the right)', items: stack.map((v, k) => ({ id: v, label: v, cls: k === stack.length - 1 ? 'cur' : 'frontier' })) }],
        vars: { grey: stack.length, black: ids.filter(v => color[v] === 'black').length, cycle: cycleEdge ? `${cycleEdge[0]}→${cycleEdge[1]}` : 'none' },
        cycleEdge,
      };
    };
    function* visit(u) {
      color[u] = 'grey'; stack.push(u);
      yield f('enter', `Enter ${u}: it turns grey, because it is on the stack now.`, { cur: u });
      for (const v of adj.get(u)) {
        if (color[v] === 'grey') {
          cycleEdge = [u, v];
          const cyc = [...stack.slice(stack.indexOf(v)), v];
          yield f('back', `${u}→${v}: ${v} is still grey (on the stack). Cycle: ${cyc.join(' → ')}. Stop here.`, { cur: u, look: [u, v, 'bad'] });
          return true;
        }
        if (color[v] === 'black') {
          yield f('edge', `${u}→${v}: ${v} is black (finished). It cannot lead back to ${u}, so skip it.`, { cur: u, look: [u, v, 'dim'] });
          continue;
        }
        yield f('edge', `${u}→${v}: ${v} is white (new), so go there.`, { cur: u, look: [u, v, 'relax'] });
        tree[`${u}-${v}`] = 'tree';
        if (yield* visit(v)) return true;
      }
      stack.pop(); color[u] = 'black';
      yield f('leave', `${u} has no arrows left to follow, so it turns black (finished).`, { cur: u });
      return false;
    }
    for (const s of ids) {
      if (color[s] !== undefined) continue;
      if (yield* visit(s)) break;
    }
    yield cycleEdge
      ? f('end', `Cycle found. The back edge ${cycleEdge[0]}→${cycleEdge[1]} proves it, so the search stops.`)
      : f('end', `No cycle: every node finished (black) and no edge led to a grey node.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: a node lies on a cycle iff it can reach itself (transitive closure)
    const R = {};
    for (const u of ids) { R[u] = {}; for (const v of ids) R[u][v] = false; }
    for (const [u, v] of g.edges) R[u][v] = true;
    for (const k of ids) for (const i of ids) for (const j of ids) if (R[i][k] && R[k][j]) R[i][j] = true;
    const cyclic = ids.some(u => R[u][u]);
    const last = frames[frames.length - 1];
    if (!!last.cycleEdge !== cyclic) return `expected ${cyclic ? 'a cycle' : 'no cycle'}, got ${last.cycleEdge ? 'one' : 'none'}`;
    if (cyclic) {
      const [u, v] = last.cycleEdge;
      if (!g.edges.some(([a, b]) => a === u && b === v)) return `reported edge ${u}→${v} is not in the graph`;
      if (!R[v][u]) return `reported edge ${u}→${v} does not close a cycle`;
    }
  },
};
