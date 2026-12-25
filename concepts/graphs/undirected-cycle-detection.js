// Cycle detection in an undirected graph with BFS and parent tracking. Each node remembers the edge it was reached by
// (its parent edge). When a node takes an edge to a neighbour that is already visited, and that edge is not its
// parent edge, the two routes into the neighbour form a loop: a cycle. (Edges are tracked by id, so two parallel edges
// between the same pair also count as a cycle.)
const G = {
  nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 40, y: 120 }, { id: 'C', x: 280, y: 120 }, { id: 'D', x: 160, y: 240 },
    { id: 'E', x: 320, y: 300 }, { id: 'F', x: 460, y: 240 }],
  edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'F', 1]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [4, 9], weights: [1, 1], directed: false,
    presets: {
      'The square A-B-D-C-A': G,
      'A tree: no cycle': { nodes: [{ id: 'A', x: 160, y: 0 }, { id: 'B', x: 40, y: 120 }, { id: 'C', x: 280, y: 120 }, { id: 'D', x: 0, y: 240 },
        { id: 'E', x: 110, y: 240 }, { id: 'F', x: 320, y: 240 }], edges: [['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['B', 'E', 1], ['C', 'F', 1]], directed: false, start: 'A' },
      'A triangle with a tail': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 0 }, { id: 'C', x: 150, y: 150 }, { id: 'D', x: 300, y: 60 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1]], directed: false, start: 'A' },
      'The loop is in the second part': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 150, y: 60 }, { id: 'C', x: 320, y: 0 }, { id: 'D', x: 320, y: 120 }, { id: 'E', x: 320, y: 240 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'C', 1]], directed: false, start: 'A' },
      'A square with a diagonal': { nodes: [{ id: 'A', x: 0, y: 60 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 320, y: 60 }, { id: 'D', x: 160, y: 160 }],
        edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1], ['A', 'C', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'taken from the queue' }, { cls: 'frontier', label: 'in the queue' }, { cls: 'done', label: 'processed (all edges checked)' },
    { cls: 'tree', label: 'parent edge (how it was reached)' }, { cls: 'relax', label: 'edge being checked' }, { cls: 'bad', label: 'edge that closes a cycle' }],
  code: {
    cpp: `
// adj[u] lists (neighbour, edge id). Returns the edge that closes a cycle as {u, v}, or {-1, -1}.
pair<int, int> findCycle(int n, const vector<vector<pair<int, int>>>& adj) {
  vector<int> visited(n, 0), parent(n, -1), parentEdge(n, -1);   // @init
  for (int s = 0; s < n; s++) {                                  // @start
    if (visited[s]) continue;
    visited[s] = 1;
    queue<int> q;
    q.push(s);
    while (!q.empty()) {                                         // @loop
      int u = q.front(); q.pop();                                // @pop
      for (auto [v, id] : adj[u]) {                              // @edge
        if (id == parentEdge[u]) continue;                       // @parent
        if (!visited[v]) {                                       // @new
          visited[v] = 1; parent[v] = u; parentEdge[v] = id;
          q.push(v);
        } else {
          return {u, v};                                         // @cycle
        }
      }
    }
  }
  return {-1, -1};                                               // @end
}`,
    py: `
from collections import deque

def find_cycle(n, adj):                       # adj[u] lists (neighbour, edge id)
    visited = [False] * n                     # @init
    parent = [-1] * n
    parent_edge = [-1] * n
    for s in range(n):                        # @start
        if visited[s]:
            continue
        visited[s] = True
        q = deque([s])
        while q:                              # @loop
            u = q.popleft()                   # @pop
            for v, eid in adj[u]:             # @edge
                if eid == parent_edge[u]:     # @parent
                    continue
                if not visited[v]:            # @new
                    visited[v] = True
                    parent[v] = u
                    parent_edge[v] = eid
                    q.append(v)
                else:
                    return (u, v)             # @cycle
    return None                               # @end`,
    js: `
// adj[u] lists [neighbour, edgeId]. Returns the edge that closes a cycle as [u, v], or null.
function findCycle(n, adj) {
  const visited = Array(n).fill(false), parent = Array(n).fill(-1), parentEdge = Array(n).fill(-1); // @init
  for (let s = 0; s < n; s++) {                                  // @start
    if (visited[s]) continue;
    visited[s] = true;
    const q = [s];
    while (q.length) {                                           // @loop
      const u = q.shift();                                       // @pop
      for (const [v, id] of adj[u]) {                            // @edge
        if (id === parentEdge[u]) continue;                      // @parent
        if (!visited[v]) {                                       // @new
          visited[v] = true; parent[v] = u; parentEdge[v] = id;
          q.push(v);
        } else {
          return [u, v];                                         // @cycle
        }
      }
    }
  }
  return null;                                                   // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id), n = ids.length, idx = new Map(ids.map((id, k) => [id, k]));
    const adj = ids.map(() => []);
    g.edges.forEach(([a, b], e) => { adj[idx.get(a)].push([idx.get(b), e]); adj[idx.get(b)].push([idx.get(a), e]); });
    const visited = Array(n).fill(false), parent = Array(n).fill(-1), parentEdge = Array(n).fill(-1), done = new Set();
    const queue = [];
    let cur = null, look = null, cycleEdge = null;
    const edgeKey = e => `${g.edges[e][0]}-${g.edges[e][1]}`;
    const f = (at, say) => {
      const node = {}, ed = {}, label = {};
      for (const v of queue) node[ids[v]] = 'frontier';
      for (const v of done) node[ids[v]] = 'done';
      if (cur !== null) node[ids[cur]] = 'cur';
      for (let v = 0; v < n; v++) {
        if (parentEdge[v] >= 0) ed[edgeKey(parentEdge[v])] = 'tree';
        if (visited[v]) label[ids[v]] = parent[v] < 0 ? 'root' : `from ${ids[parent[v]]}`;
      }
      if (look !== null) ed[edgeKey(look)] = 'relax';
      if (cycleEdge !== null) ed[edgeKey(cycleEdge)] = 'bad';
      return {
        at, say, node, edge: ed, label, hideWeights: true, cycleEdge,
        lists: [{ title: 'queue (front on the left)', items: queue.map(v => ({ id: ids[v], label: ids[v], cls: 'frontier' })) }],
        vars: { u: cur === null ? '-' : ids[cur], queued: queue.length, visited: visited.filter(Boolean).length },
      };
    };
    yield f('init', 'Go through the nodes in order. Each search starts at a node that no earlier search has visited.');
    let hit = false;
    for (let s = 0; s < n && !hit; s++) {
      if (visited[s]) continue;
      visited[s] = true; queue.push(s);
      yield f('start', `Start a search at ${ids[s]}. It has no parent.`);
      while (queue.length && !hit) {
        const u = queue.shift(); cur = u;
        yield f('pop', `Take ${ids[u]} from the front of the queue.`);
        for (const [v, e] of adj[u]) {
          look = e;
          if (e === parentEdge[u]) {
            yield f('parent', `${edgeKey(e)} is the edge ${ids[u]} was reached by. Skip it.`);
            continue;
          }
          if (!visited[v]) {
            visited[v] = true; parent[v] = u; parentEdge[v] = e; queue.push(v);
            yield f('new', `${ids[v]} is new. It joins the queue, with ${ids[u]} as its parent.`);
            continue;
          }
          cycleEdge = e;
          yield f('cycle', `${ids[v]} was already visited, and ${edgeKey(e)} is not ${ids[u]}'s parent edge. Two routes reach ${ids[v]}: that is a cycle.`);
          hit = true;
          break;
        }
        look = null;
        if (hit) break;
        done.add(u); cur = null;
      }
    }
    cur = null; look = null;
    yield cycleEdge !== null
      ? f('end', `Cycle found: ${edgeKey(cycleEdge)} closes a loop, so the graph is not a tree. Stop here.`)
      : f('end', 'No cycle: every edge either reached a new node or led back to the parent it came from.');
  },
  test(g, frames) {
    // brute force with union-find: an edge closes a cycle when its ends are already connected
    const ids = g.nodes.map(n => n.id);
    const mk = () => Object.fromEntries(ids.map(id => [id, id]));
    const find = (p, x) => (p[x] === x ? x : (p[x] = find(p, p[x])));
    const p = mk();
    let cyclic = false;
    for (const [a, b] of g.edges) { const ra = find(p, a), rb = find(p, b); if (ra === rb) cyclic = true; else p[ra] = rb; }
    const last = frames[frames.length - 1];
    if (last.cycleEdge === null || last.cycleEdge === undefined) return cyclic ? 'a cycle exists, but none was reported' : undefined;
    if (!cyclic) return 'a cycle was reported in a graph with none';
    // the reported edge must lie on a cycle: without it, its two ends are still connected
    const [a, b] = g.edges[last.cycleEdge];
    const q = mk();
    g.edges.forEach(([x, y], e) => { if (e !== last.cycleEdge) q[find(q, x)] = find(q, y); });
    if (find(q, a) !== find(q, b)) return `reported edge ${a}-${b} is not on a cycle`;
  },
};
