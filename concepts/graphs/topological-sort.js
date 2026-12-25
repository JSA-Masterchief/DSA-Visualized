// Topological sort (Kahn's algorithm): list the nodes of a directed acyclic graph so that every arrow points from an
// earlier node to a later one. Repeatedly take a node with no arrows still pointing into it (in-degree 0), output
// it, and remove its outgoing arrows. If some nodes never reach in-degree 0, they wait on each other: a cycle.
const G = {
  nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'C', x: 0, y: 120 }, { id: 'E', x: 0, y: 240 },
    { id: 'B', x: 170, y: 30 }, { id: 'D', x: 170, y: 180 }, { id: 'F', x: 170, y: 300 }, { id: 'G', x: 340, y: 140 }],
  edges: [['A', 'B', 1], ['C', 'B', 1], ['C', 'D', 1], ['E', 'D', 1], ['E', 'F', 1], ['D', 'G', 1], ['F', 'G', 1]],
  directed: true, start: 'A',
};
const LETTERS = 'ABCDEFGHIJKLMNOPQRST';
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [1, 1], directed: true,
    presets: {
      'Getting dressed (several valid orders)': G,
      'A single chain (only one order)': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 120, y: 60 }, { id: 'C', x: 240, y: 60 }, { id: 'D', x: 360, y: 60 }, { id: 'E', x: 480, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]], directed: true, start: 'A' },
      'A cycle: no order exists': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 170, y: 0 }, { id: 'C', x: 170, y: 150 }, { id: 'D', x: 340, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1]], directed: true, start: 'A' },
    },
    // random DAG: every arrow goes from a lower letter to a higher one, so no cycle can form
    random: (n, rnd) => {
      n = Math.max(4, Math.min(n, 10));
      const cols = Math.ceil(Math.sqrt(n * 1.6));
      const nodes = Array.from({ length: n }, (_, k) => ({ id: LETTERS[k], x: (k % cols) * 130 + rnd(-10, 10), y: Math.floor(k / cols) * 120 + rnd(-10, 10) }));
      // every node gets an arrow from an earlier node, so no node is isolated and the text form round-trips
      const has = new Set(), edges = [];
      const add = (a, b) => { if (!has.has(a + b)) { has.add(a + b); edges.push([LETTERS[a], LETTERS[b], 1]); } };
      for (let b = 1; b < n; b++) add(rnd(0, b - 1), b);
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.25) add(a, b);
      if (!edges.some(([a]) => a === LETTERS[0])) add(0, 1);
      return { nodes, edges, directed: true, start: LETTERS[0] };
    } },
  legend: [{ cls: 'cur', label: 'taken from the queue' }, { cls: 'frontier', label: 'in the queue (no prerequisites left)' }, { cls: 'done', label: 'in the order' }, { cls: 'bad', label: 'stuck in a cycle' }],
  code: {
    cpp: `
vector<int> topoSort(int n, const vector<vector<int>>& adj) {
  vector<int> indeg(n, 0);                          // @init
  for (int u = 0; u < n; u++)
    for (int v : adj[u]) indeg[v]++;                // @count
  queue<int> q;
  for (int u = 0; u < n; u++)
    if (indeg[u] == 0) q.push(u);                   // @ready
  vector<int> order;
  while (!q.empty()) {                              // @loop
    int u = q.front(); q.pop();                     // @pop
    order.push_back(u);                             // @emit
    for (int v : adj[u]) {                          // @edge
      if (--indeg[v] == 0) q.push(v);               // @relax
    }
  }
  return order;                                     // @end
}`,
    py: `
from collections import deque

def topo_sort(n, adj):
    indeg = [0] * n                                 # @init
    for u in range(n):
        for v in adj[u]:
            indeg[v] += 1                           # @count
    q = deque(u for u in range(n) if indeg[u] == 0) # @ready
    order = []
    while q:                                        # @loop
        u = q.popleft()                             # @pop
        order.append(u)                             # @emit
        for v in adj[u]:                            # @edge
            indeg[v] -= 1                           # @relax
            if indeg[v] == 0:
                q.append(v)
    return order                                    # @end`,
    js: `
function topoSort(n, adj) {
  const indeg = Array(n).fill(0);                   // @init
  for (let u = 0; u < n; u++)
    for (const v of adj[u]) indeg[v]++;             // @count
  const q = [];
  for (let u = 0; u < n; u++)
    if (indeg[u] === 0) q.push(u);                  // @ready
  const order = [];
  while (q.length) {                                // @loop
    const u = q.shift();                            // @pop
    order.push(u);                                  // @emit
    for (const v of adj[u]) {                       // @edge
      if (--indeg[v] === 0) q.push(v);              // @relax
    }
  }
  return order;                                     // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const indeg = Object.fromEntries(ids.map(id => [id, 0]));
    for (const [, v] of g.edges) indeg[v]++;
    const queue = [], order = [], used = new Set();
    const f = (at, say, { cur, look, stuck } = {}) => {
      const node = {}, edge = {}, label = {};
      for (const v of queue) node[v] = 'frontier';
      for (const v of order) node[v] = 'done';
      if (stuck) for (const v of stuck) node[v] = 'bad';
      if (cur) node[cur] = 'cur';
      for (const k of used) edge[k] = 'tree';
      if (stuck) for (const [a, b] of g.edges) if (stuck.includes(a) && stuck.includes(b)) edge[`${a}-${b}`] = 'bad';
      if (look) edge[`${look[0]}-${look[1]}`] = 'relax';
      for (const v of ids) label[v] = `in: ${indeg[v]}`;
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [
          { title: 'queue (no arrows point into these)', items: queue.map(v => ({ id: v, label: v, cls: 'frontier' })) },
          { title: 'order so far', items: order.map(v => ({ id: v, label: v, cls: 'done' })) },
        ],
        vars: { placed: order.length, waiting: ids.length - order.length },
      };
    };
    yield f('init', `Label each node with its in-degree: how many arrows point into it. Nodes with 0 can go first.`);
    for (const id of ids) if (indeg[id] === 0) queue.push(id);
    yield f('ready', `Start the queue with every node whose in-degree is 0: ${queue.join(', ') || 'none'}.`);
    while (queue.length) {
      const u = queue.shift();
      yield f('pop', `Take ${u} from the front of the queue and add it to the order.`, { cur: u });
      order.push(u);
      yield f('emit', `${u} is placed at position ${order.length}. Its arrows are about to be removed.`, { cur: u });
      for (const [a, b] of g.edges) {
        if (a !== u) continue;
        indeg[b]--; used.add(`${a}-${b}`);
        const left = indeg[b];
        yield f('edge', `Remove the arrow ${u}→${b}: ${b} has ${left} arrow${left === 1 ? '' : 's'} left pointing into it.`, { cur: u, look: [a, b] });
        if (left === 0) {
          queue.push(b);
          yield f('relax', `${b} has no arrows left: add it to the back of the queue.`, { cur: u });
        }
      }
    }
    const stuck = ids.filter(v => !order.includes(v));
    if (stuck.length) {
      yield f('end', `Stuck: ${stuck.join(', ')} each wait for another node in the group, so they form a cycle. No order exists.`, { stuck });
    } else {
      yield f('end', `Order found: ${order.join(' → ')}. Every arrow goes from an earlier node to a later one.`);
    }
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: a cycle exists iff some node can reach itself (Warshall's transitive closure)
    const R = {};
    for (const u of ids) { R[u] = {}; for (const v of ids) R[u][v] = false; }
    for (const [u, v] of g.edges) R[u][v] = true;
    for (const k of ids) for (const i of ids) for (const j of ids) if (R[i][k] && R[k][j]) R[i][j] = true;
    const cyclic = ids.some(u => R[u][u]);
    const last = frames[frames.length - 1];
    const order = last.lists[1].items.map(i => i.id);
    if (cyclic) {
      if (order.length >= ids.length) return 'the cycle was not reported';
    } else if (order.length !== ids.length) return `order has ${order.length} of ${ids.length} nodes`;
    const pos = Object.fromEntries(order.map((v, k) => [v, k]));
    for (const [u, v] of g.edges) {
      if (pos[u] === undefined || pos[v] === undefined) continue;
      if (pos[u] > pos[v]) return `${u}→${v} points backwards in the order ${order.join(',')}`;
    }
  },
};
