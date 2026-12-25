// Floyd-Warshall: shortest paths between EVERY pair of nodes. Start with the direct edges in a distance matrix,
// then let each node k in turn act as a stop-over: d[i][j] improves if going i to k and then k to j is cheaper.
// After all k have been tried, d[i][j] is the shortest distance from i to j.
const G = {
  nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }, { id: 'E' }],
  edges: [['A', 'B', 3], ['A', 'C', 8], ['B', 'C', 2], ['B', 'D', 6], ['C', 'D', 1], ['D', 'E', 4]],
  directed: false, start: 'A',
};
export default {
  viz: 'grid',
  input: { kind: 'graph', value: G, size: [4, 6], weights: [1, 9], directed: false,
    presets: {
      'Undirected, weighted (the default)': G,
      'Directed, with a negative edge (no negative cycle)': { nodes: G.nodes, directed: true, start: 'A',
        edges: [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -2], ['B', 'D', 3], ['C', 'D', 6], ['D', 'E', 2]] },
      'Two parts that never meet (∞ stays)': { nodes: G.nodes, directed: false, start: 'A',
        edges: [['A', 'B', 2], ['B', 'C', 5], ['D', 'E', 1]] },
    } },
  legend: [{ cls: 'pivot', label: 'the stop-over node k (its row and column)' }, { cls: 'cur', label: 'pair being improved' }, { cls: 'done', label: 'improved in this stop-over' }],
  code: {
    cpp: `
vector<vector<long long>> floyd(int n, vector<vector<long long>> d) {
  // d[i][j] = edge weight, 0 on the diagonal, INF if there is no edge   // @init
  for (int k = 0; k < n; k++) {                        // @stop
    for (int i = 0; i < n; i++) {
      for (int j = 0; j < n; j++) {                    // @cell
        if (d[i][k] == INF || d[k][j] == INF) continue; // @skip
        if (d[i][k] + d[k][j] < d[i][j]) {             // @test
          d[i][j] = d[i][k] + d[k][j];                 // @improve
        }
      }
    }
  }
  return d;                                            // @end
}`,
    py: `
def floyd(n, d):
    # d[i][j] = edge weight, 0 on the diagonal, INF if there is no edge   # @init
    for k in range(n):                                 # @stop
        for i in range(n):
            for j in range(n):                         # @cell
                if d[i][k] + d[k][j] < d[i][j]:        # @test
                    d[i][j] = d[i][k] + d[k][j]        # @improve
    return d                                           # @end`,
    js: `
function floyd(n, d) {
  // d[i][j] = edge weight, 0 on the diagonal, Infinity if there is no edge   // @init
  for (let k = 0; k < n; k++) {                        // @stop
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {                    // @cell
        if (d[i][k] + d[k][j] < d[i][j]) {             // @test
          d[i][j] = d[i][k] + d[k][j];                 // @improve
        }
      }
    }
  }
  return d;                                            // @end
}`,
  },
  *run(g) {
    const ids = g.nodes.map(n => n.id), n = ids.length;
    const idx = Object.fromEntries(ids.map((id, k) => [id, k]));
    const d = ids.map((_, i) => ids.map((_, j) => (i === j ? 0 : Infinity)));
    for (const [u, v, w] of g.edges) {
      d[idx[u]][idx[v]] = Math.min(d[idx[u]][idx[v]], w);
      if (!g.directed) d[idx[v]][idx[u]] = Math.min(d[idx[v]][idx[u]], w);
    }
    const fmt = x => (x === Infinity ? '∞' : String(x));
    const frame = (at, say, { mark = {} } = {}) => ({
      at, say,
      cells: d.map(row => row.map(fmt)),
      colHead: ids, rowHead: ids,
      mark,
      vars: { stopover: mark.pivot ? ids[+mark.pivot[0].split(',')[0]] : '-' },
    });
    yield frame('init', 'Start with the direct edges: d[i][j] is the edge weight, 0 on the diagonal, ∞ where there is no edge.');
    for (let k = 0; k < n; k++) {
      const piv = [];
      for (let x = 0; x < n; x++) { piv.push(`${k},${x}`); if (x !== k) piv.push(`${x},${k}`); }
      yield frame('stop', `Allow ${ids[k]} as a stop-over. Row ${ids[k]} and column ${ids[k]} are highlighted.`, { mark: { pivot: piv } });
      const hit = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const a = d[i][k], b = d[k][j];
        if (a === Infinity || b === Infinity) continue;
        if (a + b < d[i][j]) {
          const old = d[i][j];
          d[i][j] = a + b; hit.push(`${i},${j}`);
          yield frame('improve', `${ids[i]}→${ids[j]}: going through ${ids[k]} costs ${a} + ${b} = ${a + b}, less than ${fmt(old)}. Update it.`,
            { mark: { pivot: piv, cur: [`${i},${j}`], done: hit.slice(0, -1) } });
        }
      }
      yield frame('stop', `Done with ${ids[k]} as a stop-over: ${hit.length} distance${hit.length === 1 ? '' : 's'} improved.`, { mark: { done: hit } });
    }
    yield frame('end', 'Done: every cell is now the shortest distance from its row node to its column node. ∞ means unreachable.');
  },
  test(g, frames) {
    const ids = g.nodes.map(n => n.id);
    // brute force: Bellman-Ford from each source separately
    const last = frames[frames.length - 1];
    for (let si = 0; si < ids.length; si++) {
      const dist = Object.fromEntries(ids.map(x => [x, Infinity])); dist[ids[si]] = 0;
      for (let r = 0; r < ids.length; r++) for (const [u, v, w] of g.edges) {
        if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        if (!g.directed && dist[v] + w < dist[u]) dist[u] = dist[v] + w;
      }
      for (let ti = 0; ti < ids.length; ti++) {
        const want = dist[ids[ti]] === Infinity ? '∞' : String(dist[ids[ti]]);
        if (last.cells[si][ti] !== want) return `${ids[si]}→${ids[ti]}: expected ${want}, got ${last.cells[si][ti]}`;
      }
    }
  },
};
