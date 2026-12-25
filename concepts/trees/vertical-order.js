// Vertical order: group the nodes by column. The column is the horizontal distance from the root (left child -1, right
// child +1), so the root is column 0. Read the columns from left to right, and each column from top to bottom. A
// level-order walk meets the nodes top to bottom, so appending each node to its column keeps the order right.

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 3, 9, 20, null, null, 15, 7.');
  while (L.length && L[L.length - 1] === null) L.pop();
  if (!L.length || L[0] === null) throw new Error('The root (the first value) cannot be null.');
  if (L.length > 31) throw new Error('Keep the tree to 31 slots or fewer.');
  L.forEach((v, i) => {
    if (i > 0 && v !== null && L[(i - 1) >> 1] === null) throw new Error(`Slot ${i} has a value under an empty slot.`);
  });
  return L;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [3, 9, 20, null, null, 15, 7],
    parse: text => parseLevels(text.trim()),
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(4, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'A full tree: column 0 holds three nodes': [1, 2, 3, 4, 5, 6, 7],
      'A right-leaning chain: one node per column': [1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4],
      'A zigzag tree: columns from -2 to 3': [5, 3, 8, 1, 4, null, 9, null, null, null, null, null, null, null, 10],
    },
  },
  legend: [
    { cls: 'cur', label: 'being placed' }, { cls: 'done', label: 'placed in its column' },
    { cls: 'frontier', label: 'waiting in the queue' },
  ],
  code: {
    cpp: `
vector<vector<int>> verticalOrder(Node* root) {
  map<int, vector<int>> byCol;                           // column -> values, top to bottom
  queue<pair<Node*, int>> q;                             // node and its column
  if (root) q.push({root, 0});                           // @start
  while (!q.empty()) {                                   // @loop
    auto [n, col] = q.front(); q.pop();                  // @visit
    byCol[col].push_back(n->val);                        // @place
    if (n->left) q.push({n->left, col - 1});             // @enqueue
    if (n->right) q.push({n->right, col + 1});           // @enqueue
  }
  vector<vector<int>> cols;
  for (auto& [col, vals] : byCol) cols.push_back(vals);  // @end
  return cols;
}`,
    py: `
from collections import defaultdict, deque

def vertical_order(root):
    by_col = defaultdict(list)                          # column -> values, top to bottom
    q = deque([(root, 0)] if root else [])              # @start
    while q:                                            # @loop
        n, col = q.popleft()                            # @visit
        by_col[col].append(n.val)                       # @place
        if n.left: q.append((n.left, col - 1))          # @enqueue
        if n.right: q.append((n.right, col + 1))        # @enqueue
    return [by_col[c] for c in sorted(by_col)]          # @end`,
    js: `
function verticalOrder(root) {
  const byCol = new Map();                               // column -> values, top to bottom
  const q = root ? [{ n: root, col: 0 }] : [];           // @start
  while (q.length) {                                     // @loop
    const { n, col } = q.shift();                        // @visit
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col).push(n.val);                          // @place
    if (n.left) q.push({ n: n.left, col: col - 1 });     // @enqueue
    if (n.right) q.push({ n: n.right, col: col + 1 });   // @enqueue
  }
  return [...byCol].sort((a, b) => a[0] - b[0]).map(e => e[1]);   // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const info = new Map();                                // id -> { col, depth }
    const place = (id, col, depth) => {
      info.set(id, { col, depth });
      const n = N.get(id);
      if (n.left) place(n.left, col - 1, depth + 1);
      if (n.right) place(n.right, col + 1, depth + 1);
    };
    place('n0', 0, 0);
    const cols = [...new Set([...info.values()].map(o => o.col))].sort((a, b) => a - b);
    const depths = Math.max(...[...info.values()].map(o => o.depth)) + 1;
    const placed = new Map();                              // "col,depth" -> labels in that cell
    const got = new Map();                                 // col -> labels, top to bottom
    const dequeued = new Set();
    const q = ['n0'];
    const frame = (at, say, cur, vars = {}) => {
      const rows = [];
      for (let d = 0; d < depths; d++) {
        const cells = {}, cls = {};
        for (const c of cols) {
          const vals = placed.get(`${c},${d}`);
          cells['c' + c] = vals ? vals.join('/') : '';
          if (cur && info.get(cur).col === c && info.get(cur).depth === d) cls['c' + c] = 'cur';
          else if (vals) cls['c' + c] = 'done';
        }
        rows.push({ id: 'd' + d, label: 'depth ' + d, cells, cls });
      }
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: { cur: cur ? [cur] : [], done: [...dequeued].filter(id => id !== cur), frontier: [...q] },
        note: Object.fromEntries([...info].map(([id, o]) => [id, 'col ' + o.col])),
        table: { cols: cols.map(c => ({ id: 'c' + c, label: String(c) })), rows },
        lists: [{
          title: 'output so far (column by column)',
          items: cols.filter(c => got.has(c)).map(c => ({ id: c, label: got.get(c).join(', '), cls: 'done' })),
        }],
        vars: { ...vars },
      };
    };
    yield frame('start', `Put the root ${N.get('n0').label} in the queue. It goes in column 0, depth 0.`, null);
    while (q.length) {
      const id = q.shift(), n = N.get(id), o = info.get(id);
      dequeued.add(id);
      yield frame('visit', `Take ${n.label} off the queue: column ${o.col}, depth ${o.depth}.`, id, { column: o.col, depth: o.depth });
      const key = `${o.col},${o.depth}`;
      placed.set(key, [...(placed.get(key) || []), n.label]);
      got.set(o.col, [...(got.get(o.col) || []), n.label]);
      yield frame('place', `${n.label} goes at the bottom of column ${o.col}.`, id, { column: o.col });
      const kids = [n.left, n.right].filter(Boolean);
      kids.forEach(k => q.push(k));
      yield frame('enqueue', kids.length
        ? `${kids.map(k => N.get(k).label).join(' and ')} join the back of the queue.`
        : `${n.label} has no children, so nothing joins the queue.`, id);
    }
    const result = cols.map(c => got.get(c));
    yield { ...frame('end', `Columns from left to right: ${result.map(c => '[' + c.join(', ') + ']').join(' ')}.`, null), result };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: collect every node with its column and depth; sort by column, then depth
    // (the depth-first order is already left to right within one depth, and a stable sort keeps it)
    const nodes = [];
    const walk = (i, col, d) => {
      if (i >= levels.length || levels[i] === null) return;
      nodes.push({ v: levels[i], col, d });
      walk(2 * i + 1, col - 1, d + 1);
      walk(2 * i + 2, col + 1, d + 1);
    };
    walk(0, 0, 0);
    const cols = [...new Set(nodes.map(x => x.col))].sort((a, b) => a - b);
    const want = cols.map(c => nodes.filter(x => x.col === c).sort((a, b) => a.d - b.d).map(x => x.v));
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `columns ${JSON.stringify(last.result)} should be ${JSON.stringify(want)}`;
  },
};
