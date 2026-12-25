// Graph representation: an adjacency matrix has one cell per pair of nodes (n x n, so it is wide but O(1) to check
// an edge), and an adjacency list keeps only the neighbours of each node (O(n + m) space). Both are built here
// edge by edge, so you can watch each edge land in both structures.
const G = {
  nodes: [{ id: 'A', x: 0, y: 120 }, { id: 'B', x: 160, y: 0 }, { id: 'C', x: 160, y: 240 }, { id: 'D', x: 320, y: 120 }],
  edges: [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'D', 3]],
  directed: false, start: 'A',
};
export default {
  viz: 'graph',
  input: { kind: 'graph', value: G, size: [3, 8], weights: [1, 9],
    presets: {
      'Undirected, weighted': G,
      'Directed (arrows go one way)': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 0, y: 180 }, { id: 'D', x: 200, y: 180 }],
        edges: [['A', 'B', 2], ['B', 'C', 3], ['C', 'A', 1], ['B', 'D', 4], ['D', 'C', 5]], directed: true, start: 'A' },
      'Complete graph (every pair joined)': { nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'B', x: 200, y: 0 }, { id: 'C', x: 200, y: 180 }, { id: 'D', x: 0, y: 180 }],
        edges: [['A', 'B', 1], ['A', 'C', 1], ['A', 'D', 1], ['B', 'C', 1], ['B', 'D', 1], ['C', 'D', 1]], directed: false, start: 'A' },
    } },
  legend: [{ cls: 'cur', label: 'edge being written' }, { cls: 'cmp', label: 'mirror entry (undirected)' }],
  code: {
    cpp: `
struct Graph {
  int n;
  vector<vector<int>> matrix;                  // @init
  vector<vector<pair<int, int>>> adj;          // adj[u] = (neighbour, weight) pairs
  Graph(int n) : n(n), matrix(n, vector<int>(n, 0)), adj(n) {}
  void addEdge(int u, int v, int w, bool directed) {
    matrix[u][v] = w;                          // @matrix
    adj[u].push_back({v, w});                  // @list
    if (!directed) {                           // @undirected
      matrix[v][u] = w;                        // @mirror
      adj[v].push_back({u, w});                // @mirror-list
    }
  }
};`,
    py: `
class Graph:
    def __init__(self, n):
        self.n = n
        self.matrix = [[0] * n for _ in range(n)]   # @init
        self.adj = [[] for _ in range(n)]           # adj[u] = (neighbour, weight) pairs

    def add_edge(self, u, v, w, directed):
        self.matrix[u][v] = w                       # @matrix
        self.adj[u].append((v, w))                  # @list
        if not directed:                            # @undirected
            self.matrix[v][u] = w                   # @mirror
            self.adj[v].append((u, w))              # @mirror-list`,
    js: `
class Graph {
  constructor(n) {
    this.n = n;
    this.matrix = Array.from({ length: n }, () => Array(n).fill(0)); // @init
    this.adj = Array.from({ length: n }, () => []);  // adj[u] = [neighbour, weight] pairs
  }
  addEdge(u, v, w, directed) {
    this.matrix[u][v] = w;                           // @matrix
    this.adj[u].push([v, w]);                        // @list
    if (!directed) {                                 // @undirected
      this.matrix[v][u] = w;                         // @mirror
      this.adj[v].push([u, w]);                      // @mirror-list
    }
  }
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id);
    const M = Object.fromEntries(ids.map(u => [u, Object.fromEntries(ids.map(v => [v, 0]))]));
    const L = Object.fromEntries(ids.map(u => [u, []]));
    let entries = 0;
    // hot: the matrix cell just written (u|v). last: the list entry just added (owner|neighbour).
    const f = (at, say, { hot, last, edge } = {}) => ({
      at, say,
      edge: edge ? { [edge]: 'cur' } : {},
      table: {
        cols: ids.map(id => ({ id, label: id })),
        rows: ids.map(u => ({
          id: u, label: u, cells: { ...M[u] },
          cls: Object.fromEntries(ids.filter(v => hot === `${u}|${v}`).map(v => [v, 'cur'])),
        })),
      },
      lists: ids.map(u => ({
        title: `neighbours of ${u}`,
        items: L[u].map(([v, w], k) => ({ id: v, label: `${v} (${w})`, cls: last === `${u}|${v}` ? 'cur' : '' })),
      })),
      vars: { entries, nodes: ids.length, edges: g.edges.length },
    });
    yield f('init', `${ids.length} nodes: start with an all-0 matrix and an empty list for every node.`);
    for (const [u, v, w] of g.edges) {
      M[u][v] = w; L[u].push([v, w]); entries++;
      yield f('matrix', `Edge ${u}${g.directed ? '→' : '-'}${v} (weight ${w}): write ${w} in row ${u}, column ${v}.`, { hot: `${u}|${v}`, edge: `${u}-${v}` });
      yield f('list', `Add ${v} to the list of ${u}.`, { hot: `${u}|${v}`, last: `${u}|${v}`, edge: `${u}-${v}` });
      if (!g.directed) {
        M[v][u] = w; L[v].push([u, w]); entries++;
        yield f('mirror', `An undirected edge also works the other way: write ${w} in row ${v}, column ${u}.`, { hot: `${v}|${u}`, edge: `${u}-${v}` });
        yield f('mirror-list', `And add ${u} to the list of ${v}.`, { hot: `${v}|${u}`, last: `${v}|${u}`, edge: `${u}-${v}` });
      }
    }
    const cells = ids.length * ids.length;
    yield f('init', `Done. The matrix has ${cells} cells, but the lists hold only ${entries} entries: the lists are smaller when the graph is sparse.`);
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    const want = {}, lists = {};
    for (const u of ids) { lists[u] = []; for (const v of ids) want[u + '|' + v] = 0; }
    for (const [u, v, w] of g.edges) {
      want[u + '|' + v] = w; lists[u].push(v);
      if (!g.directed) { want[v + '|' + u] = w; lists[v].push(u); }
    }
    const last = frames[frames.length - 1];
    for (const r of last.table.rows) for (const c of last.table.cols) {
      const got = r.cells[c.id];
      if (got !== want[r.id + '|' + c.id]) return `matrix ${r.id},${c.id}: expected ${want[r.id + '|' + c.id]}, got ${got}`;
    }
    for (let k = 0; k < ids.length; k++) {
      const got = last.lists[k].items.map(i => i.id).join(',');
      if (got !== lists[ids[k]].join(',')) return `list of ${ids[k]}: expected ${lists[ids[k]]}, got ${got}`;
    }
  },
};
