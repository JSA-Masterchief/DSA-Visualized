// Graph colouring: give every node one of m colours so that no two neighbours share a colour. Colour the nodes in
// order. For a node, try each colour: if no neighbour already has it, keep it and move to the next node. If a node
// has no colour left, the earlier choices were wrong: undo the last one and try its next colour. A clash is shown as
// a bad edge between the two nodes.
const layout = ids => {
  const n = ids.length, R = 150 + n * 8;
  return ids.map((id, k) => ({ id, x: Math.round(R * Math.cos(2 * Math.PI * k / n - Math.PI / 2)), y: Math.round(R * Math.sin(2 * Math.PI * k / n - Math.PI / 2)) }));
};
const parse = text => {
  const [body, opt = ''] = text.split('|');
  const edges = [], ids = [];
  const add = id => { if (!ids.includes(id)) ids.push(id); };
  for (const part of body.split(',').map(s => s.trim()).filter(Boolean)) {
    const mm = part.match(/^(\w+)\s*-\s*(\w+)$/);
    if (!mm) throw new Error(`Could not read "${part}". Write edges as A-B, separated by commas.`);
    if (mm[1] === mm[2]) throw new Error(`${mm[1]} cannot be its own neighbour.`);
    add(mm[1]); add(mm[2]);
    edges.push([mm[1], mm[2], 1]);
  }
  if (!edges.length) throw new Error('Add at least one edge, like A-B.');
  if (ids.length > 8) throw new Error('Keep it to 8 nodes or fewer.');
  const cm = opt.match(/colou?rs?\s+(\d+)/i);
  if (!cm) throw new Error('After the |, write colors and the number, like | colors 3');
  const m = Number(cm[1]);
  if (m < 1 || m > 4) throw new Error('Use 1 to 4 colours.');
  return { nodes: layout(ids), edges, directed: false, start: ids[0], m };
};

const TRI = ['A', 'B', 'C'];

export default {
  viz: 'graph',
  input: {
    kind: 'graph',
    value: { nodes: layout(['A', 'B', 'C', 'D', 'E']), edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1], ['C', 'D', 1], ['D', 'E', 1], ['E', 'C', 1]], directed: false, start: 'A', m: 3 },
    parse,
    format: v => v.edges.map(([u, w]) => `${u}-${w}`).join(', ') + ' | colors ' + v.m,
    random: (n, rnd) => {
      const count = rnd(4, 6), ids = 'ABCDEFGH'.slice(0, count).split('');
      const edges = [], deg = new Map(ids.map(id => [id, 0]));
      for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
        if (Math.random() < 0.5) { edges.push([ids[i], ids[j], 1]); deg.set(ids[i], deg.get(ids[i]) + 1); deg.set(ids[j], deg.get(ids[j]) + 1); }
      }
      for (const id of ids) if (!deg.get(id)) { const other = ids[0] === id ? ids[1] : ids[0]; edges.push([id, other, 1]); }
      return { nodes: layout(ids), edges, directed: false, start: ids[0], m: rnd(2, 3) };
    },
    presets: {
      'A triangle with 2 colours (impossible: an odd loop)': { nodes: layout(TRI), edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1]], directed: false, start: 'A', m: 2 },
      'A triangle with 3 colours': { nodes: layout(TRI), edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1]], directed: false, start: 'A', m: 3 },
      'Four in a square with 2 colours': { nodes: layout(['A', 'B', 'C', 'D']), edges: [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1]], directed: false, start: 'A', m: 2 },
    },
  },
  legend: [
    { cls: 'cmp', label: 'colour 1' }, { cls: 'done', label: 'colour 2' },
    { cls: 'frontier', label: 'colour 3' }, { cls: 'pivot', label: 'colour 4' },
    { cls: 'cur', label: 'node being coloured' }, { cls: 'bad', label: 'clash: same colour as a neighbour' },
  ],
  code: {
    cpp: `
bool safe(const vector<vector<int>>& adj, const vector<int>& color, int v, int c) {
  for (int u : adj[v])
    if (color[u] == c) return false;                       // @clash
  return true;
}

bool colour(const vector<vector<int>>& adj, vector<int>& color, int v, int m) {  // @start
  if (v == (int)adj.size()) return true;                   // @found
  for (int c = 1; c <= m; c++) {                           // @try
    if (!safe(adj, color, v, c)) continue;
    color[v] = c;                                          // @assign
    if (colour(adj, color, v + 1, m)) return true;
    color[v] = 0;                                          // @undo
  }
  return false;                                            // @stuck
}

bool colourGraph(const vector<vector<int>>& adj, int m) {
  vector<int> color(adj.size(), 0);
  return colour(adj, color, 0, m);                         // @done
}`,
    py: `
def safe(adj, color, v, c):
    for u in adj[v]:
        if color[u] == c: return False                     # @clash
    return True

def colour(adj, color, v, m):                              # @start
    if v == len(adj): return True                          # @found
    for c in range(1, m + 1):                              # @try
        if not safe(adj, color, v, c): continue
        color[v] = c                                       # @assign
        if colour(adj, color, v + 1, m): return True
        color[v] = 0                                       # @undo
    return False                                           # @stuck

def colour_graph(adj, m):
    color = [0] * len(adj)
    return colour(adj, color, 0, m)                        # @done`,
    js: `
function safe(adj, color, v, c) {
  for (const u of adj[v]) if (color[u] === c) return false;   // @clash
  return true;
}

function colour(adj, color, v, m) {                        // @start
  if (v === adj.length) return true;                       // @found
  for (let c = 1; c <= m; c++) {                           // @try
    if (!safe(adj, color, v, c)) continue;
    color[v] = c;                                          // @assign
    if (colour(adj, color, v + 1, m)) return true;
    color[v] = 0;                                          // @undo
  }
  return false;                                            // @stuck
}

function colourGraph(adj, m) {
  const color = new Array(adj.length).fill(0);
  return colour(adj, color, 0, m);                         // @done
}`,
  },
  *run({ nodes, edges, m }) {
    const idx = new Map(nodes.map((n, i) => [n.id, i]));
    const adj = nodes.map(() => []);
    for (const [u, v] of edges) { adj[idx.get(u)].push(idx.get(v)); adj[idx.get(v)].push(idx.get(u)); }
    const color = nodes.map(() => 0);
    const PAL = ['cmp', 'done', 'frontier', 'pivot'];
    let cur = -1, tryC = 0, bad = null;
    const frame = (at, say) => {
      const node = {}, label = {};
      nodes.forEach((n, i) => {
        if (color[i]) { node[n.id] = PAL[color[i] - 1]; label[n.id] = `colour ${color[i]}`; }
        if (i === cur && !color[i]) { node[n.id] = 'cur'; if (tryC) label[n.id] = `trying ${tryC}`; }
      });
      return {
        at, say,
        node, label, hideWeights: true,
        edge: bad ? { [`${nodes[bad[0]].id}-${nodes[bad[1]].id}`]: 'bad' } : {},
        vars: { node: cur >= 0 ? nodes[cur].id : '-', trying: tryC || '-', colours: m },
      };
    };
    function* colour(v) {
      if (v === nodes.length) {
        cur = -1; tryC = 0;
        yield frame('found', 'Every node has a colour, and no two neighbours share one.');
        return true;
      }
      cur = v;
      for (let c = 1; c <= m; c++) {
        tryC = c;
        yield frame('try', `Try colour ${c} for ${nodes[v].id}.`);
        const clash = adj[v].find(u => color[u] === c);
        if (clash !== undefined) {
          bad = [v, clash];
          yield frame('clash', `${nodes[clash].id} already has colour ${c} and is a neighbour of ${nodes[v].id}: a clash, so not this colour.`);
          bad = null;
          continue;
        }
        color[v] = c;
        tryC = 0;
        yield frame('assign', `${nodes[v].id} takes colour ${c}. No neighbour has it.`);
        if (yield* colour(v + 1)) return true;
        color[v] = 0;
        cur = v; tryC = c;
        yield frame('undo', `Nothing works after ${nodes[v].id} = colour ${c}. Take that colour back and try the next one.`);
      }
      cur = v; tryC = 0;
      yield frame('stuck', `No colour is left for ${nodes[v].id}. Go back and change an earlier node.`);
      return false;
    }
    yield frame('start', `Colour the ${nodes.length} nodes in order, with ${m} colour${m === 1 ? '' : 's'}. Neighbours may not share a colour.`);
    const ok = yield* colour(0);
    cur = -1; tryC = 0; bad = null;
    yield { ...frame('done', ok ? `Coloured with ${m} colour${m === 1 ? '' : 's'}: every edge joins two different colours.` : `No colouring with ${m} colour${m === 1 ? '' : 's'} exists.`),
      result: { ok, colors: nodes.map((n, i) => [n.id, color[i]]) } };
  },
  test({ nodes, edges, m }, frames) {
    const last = frames[frames.length - 1];
    const n = nodes.length, idx = new Map(nodes.map((x, i) => [x.id, i]));
    let exists = false;
    const total = m ** n;
    for (let code = 0; code < total && !exists; code++) {
      const col = [];
      let x = code;
      for (let i = 0; i < n; i++) { col.push((x % m) + 1); x = Math.floor(x / m); }
      if (edges.every(([u, v]) => col[idx.get(u)] !== col[idx.get(v)])) exists = true;
    }
    if (last.result.ok !== exists) return `reported ${last.result.ok}, but a colouring ${exists ? 'exists' : 'does not exist'}`;
    if (!last.result.ok) return;
    const col = Object.fromEntries(last.result.colors);
    for (const [id, c] of Object.entries(col)) if (!(c >= 1 && c <= m)) return `${id} has colour ${c}, outside 1 to ${m}`;
    for (const [u, v] of edges) if (col[u] === col[v]) return `${u} and ${v} share colour ${col[u]}`;
  },
};
