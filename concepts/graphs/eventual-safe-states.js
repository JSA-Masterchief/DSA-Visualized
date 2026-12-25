// Eventual safe states: a node is safe when every walk that starts there is finite, so it ends at a node with no
// arrows out. Reverse the search: start from the safe ends (out-degree 0), and a node becomes safe once every arrow
// leaving it points to a safe node. That is Kahn's algorithm run on the reversed arrows. Whatever never gets safe
// either sits on a cycle or can reach one, and those nodes are the unsafe ones.
const G = {
  nodes: [{ id: 'A', x: 0, y: 80 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 160 },
    { id: 'D', x: 160, y: 300 }, { id: 'E', x: 0, y: 260 }, { id: 'F', x: 320, y: 160 }],
  edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'C', 1], ['B', 'D', 1], ['C', 'F', 1], ['D', 'A', 1], ['E', 'F', 1]],
  directed: true, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [3, 8], weights: [1, 1], directed: true,
    presets: {
      'A cycle A→B→D→A taints its neighbours (the default)': G,
      'A plain chain: every node is safe': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 60 }, { id: 'C', x: 300, y: 60 }, { id: 'D', x: 450, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1]], directed: true, start: 'A' },
      'A self-loop: B can never settle': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 170, y: 60 }, { id: 'C', x: 170, y: 220 }, { id: 'D', x: 340, y: 220 }],
        edges: [['A', 'B', 1], ['B', 'B', 1], ['C', 'B', 1], ['C', 'D', 1]], directed: true, start: 'A' },
      'Two parts: one safe, one cyclic': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 170, y: 60 }, { id: 'C', x: 340, y: 0 }, { id: 'D', x: 340, y: 130 }, { id: 'E', x: 500, y: 130 }],
        edges: [['A', 'B', 1], ['B', 'A', 1], ['C', 'D', 1], ['D', 'E', 1]], directed: true, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'safe node being settled' }, { cls: 'cmp', label: 'arrow being removed' },
    { cls: 'frontier', label: 'in the queue (all arrows lead to safe nodes)' }, { cls: 'done', label: 'safe' }, { cls: 'bad', label: 'unsafe: a cycle is reachable' }],
  code: {
    cpp: `
vector<int> eventualSafeNodes(const vector<vector<int>>& graph) {
  int n = graph.size();
  vector<vector<int>> rev(n);                         // @reverse
  vector<int> outdeg(n, 0);                           // @init
  for (int u = 0; u < n; u++)
    for (int v : graph[u]) {
      rev[v].push_back(u);                            // @flip
      outdeg[u]++;                                    // @count
    }
  queue<int> q;
  for (int u = 0; u < n; u++)
    if (outdeg[u] == 0) q.push(u);                    // @ready
  vector<int> safe;
  while (!q.empty()) {                                // @loop
    int u = q.front(); q.pop();                       // @pop
    safe.push_back(u);                                // @emit
    for (int p : rev[u]) {                            // @edge
      if (--outdeg[p] == 0) q.push(p);                // @relax
    }
  }
  sort(safe.begin(), safe.end());                     // @end
  return safe;
}`,
    py: `
from collections import deque

def eventual_safe(graph):
    n = len(graph)
    rev = [[] for _ in range(n)]                      # @reverse
    outdeg = [0] * n                                  # @init
    for u in range(n):
        for v in graph[u]:
            rev[v].append(u)                          # @flip
            outdeg[u] += 1                            # @count
    q = deque(u for u in range(n) if outdeg[u] == 0)  # @ready
    safe = []
    while q:                                          # @loop
        u = q.popleft()                               # @pop
        safe.append(u)                                # @emit
        for p in rev[u]:                              # @edge
            outdeg[p] -= 1                            # @relax
            if outdeg[p] == 0:
                q.append(p)
    return sorted(safe)                               # @end`,
    js: `
function eventualSafeNodes(graph) {
  const n = graph.length;
  const rev = Array.from({ length: n }, () => []);    // @reverse
  const outdeg = Array(n).fill(0);                    // @init
  for (let u = 0; u < n; u++)
    for (const v of graph[u]) {
      rev[v].push(u);                                 // @flip
      outdeg[u]++;                                    // @count
    }
  const q = [];
  for (let u = 0; u < n; u++)
    if (outdeg[u] === 0) q.push(u);                   // @ready
  const safe = [];
  while (q.length) {                                  // @loop
    const u = q.shift();                              // @pop
    safe.push(u);                                     // @emit
    for (const p of rev[u]) {                         // @edge
      if (--outdeg[p] === 0) q.push(p);               // @relax
    }
  }
  return safe.sort((a, b) => a - b);                  // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const out = new Map(ids.map(id => [id, []])), rev = new Map(ids.map(id => [id, []]));
    for (const [u, v] of g.edges) { out.get(u).push(v); rev.get(v).push(u); }
    const left = Object.fromEntries(ids.map(id => [id, out.get(id).length]));   // arrows still going to unsafe nodes
    const queue = [], safe = [], done = new Set();
    let cur = null, look = null;
    const dropped = new Set();   // arrows already followed from a safe node
    const f = (at, say, extra = {}) => {
      const node = {}, edge = {}, label = {};
      for (const v of queue) node[v] = 'frontier';
      for (const v of safe) node[v] = 'done';
      if (extra.final) for (const v of ids) if (!done.has(v)) node[v] = 'bad';
      if (cur) node[cur] = 'cur';
      for (const [u, v] of g.edges) if (dropped.has(`${u}-${v}`)) edge[`${u}-${v}`] = 'tree';
      if (look) edge[`${look[0]}-${look[1]}`] = 'relax';
      for (const v of ids) label[v] = `left ${left[v]}`;
      return {
        at, say, node, edge, label, hideWeights: true,
        lists: [
          { title: 'queue (safe, arrows not yet followed)', items: queue.map(v => ({ id: v, label: v, cls: 'frontier' })) },
          { title: 'safe nodes', items: safe.map(v => ({ id: v, label: v, cls: 'done' })) },
        ],
        vars: { safe: safe.length, unsafe: ids.length - safe.length - queue.length, looking: look ? `${look[0]}→${look[1]}` : '-' },
      };
    };
    yield f(['reverse', 'init'], 'Count each node\'s arrows that lead to other nodes ("left"). Reverse every arrow, so we can walk back from the ends.');
    for (const id of ids) if (left[id] === 0) queue.push(id);
    yield f('ready', `Nodes with no arrows out are safe at once: ${queue.length ? queue.join(', ') : 'none'}.`);
    while (queue.length) {
      cur = queue.shift();
      yield f('pop', `${cur} is safe. Take it from the queue.`);
      safe.push(cur); done.add(cur);
      yield f('emit', `${cur} goes into the safe list. Each node that points to ${cur} loses one arrow to an unsafe node.`);
      for (const p of rev.get(cur)) {
        look = [p, cur];
        left[p]--;
        dropped.add(`${p}-${cur}`);
        yield f('edge', `${p}→${cur}: ${cur} is safe, so ${p} has ${left[p]} arrow${left[p] === 1 ? '' : 's'} left to an unsafe node.`);
        if (left[p] === 0) {
          queue.push(p);
          yield f('relax', `${p} now has no arrows to unsafe nodes, so ${p} is safe too. Add it to the queue.`);
        }
      }
      look = null; cur = null;
    }
    const unsafe = ids.filter(v => !done.has(v));
    cur = null; look = null;
    if (unsafe.length) {
      yield f('end', `Not safe: ${unsafe.join(', ')}. Each one can reach a cycle, so some walk from it never ends.`, { final: true });
    } else {
      yield f('end', `Every node is safe: no walk from any node can run into a cycle.`, { final: true });
    }
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: a node is unsafe iff it can reach a node that lies on a cycle (transitive closure)
    const R = {};
    for (const u of ids) { R[u] = {}; for (const v of ids) R[u][v] = false; }
    for (const [u, v] of g.edges) R[u][v] = true;
    for (const k of ids) for (const i of ids) for (const j of ids) if (R[i][k] && R[k][j]) R[i][j] = true;
    const onCycle = v => R[v][v];
    const want = ids.filter(u => !ids.some(v => (v === u || R[u][v]) && onCycle(v)));
    const last = frames[frames.length - 1];
    const got = last.lists[1].items.map(i => i.id).sort();
    if (got.join() !== want.slice().sort().join()) return `safe nodes: expected [${want.join(',')}], got [${got.join(',')}]`;
  },
};
