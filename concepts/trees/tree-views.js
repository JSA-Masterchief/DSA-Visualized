// Tree views: what a binary tree looks like from one side. A left or right view keeps the first or last node on each
// depth. A top or bottom view keeps the first or last node in each column, where the column is the horizontal distance
// from the root (left child -1, right child +1). One level-order walk reaches every node once, top to bottom and left
// to right, and the rule is applied as each node comes off the queue. The view is picked after the |, like 4, 2, 6 | top
const SIDE = { left: 'left view', right: 'right view', top: 'top view', bottom: 'bottom view' };

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 2, 3, null, 5, null, 4.');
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
    kind: 'array', value: { levels: [1, 2, 3, null, 5, null, 4], side: 'top' },
    parse: text => {
      const [body, opt = ''] = text.split('|');
      const o = opt.trim().toLowerCase();
      const side = o === '' ? 'top' : Object.keys(SIDE).find(s => o.startsWith(s));
      if (!side) throw new Error('After the |, write left, right, top or bottom.');
      return { levels: parseLevels(body), side };
    },
    format: v => {
      const L = [...v.levels];
      while (L.length && L[L.length - 1] === null) L.pop();
      return L.map(x => (x === null ? 'null' : x)).join(', ') + ' | ' + v.side;
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(4, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return { levels: L, side: Object.keys(SIDE)[rnd(0, 3)] };
    },
    presets: {
      'Bottom view: the deeper 5 replaces 1': { levels: [1, 2, 3, null, 5, null, 4], side: 'bottom' },
      'Right view, one node on each depth': { levels: [1, 2, null, 3, null, null, null, 4], side: 'right' },
      'Left view of a right-leaning chain': { levels: [1, null, 2, null, null, null, 3], side: 'left' },
    },
  },
  legend: [
    { cls: 'cur', label: 'being looked at' }, { cls: 'done', label: 'in the view' },
    { cls: 'frontier', label: 'waiting in the queue' }, { cls: 'visited', label: 'seen, not in the view' },
  ],
  code: {
    cpp: `
enum Side { LEFT, RIGHT, TOP, BOTTOM };

vector<int> treeView(Node* root, Side side) {
  bool byDepth = side == LEFT || side == RIGHT;          // @key
  bool keepFirst = side == LEFT || side == TOP;          // @rule
  map<int, int> seen;                                    // key -> value shown
  queue<tuple<Node*, int, int>> q;                       // node, column, depth
  q.push({root, 0, 0});                                  // @start
  while (!q.empty()) {                                   // @loop
    auto [n, col, depth] = q.front(); q.pop();           // @visit
    int key = byDepth ? depth : col;                     // @keyof
    if (!keepFirst || !seen.count(key)) seen[key] = n->val;   // @keep
    if (n->left) q.push({n->left, col - 1, depth + 1});       // @enqueue
    if (n->right) q.push({n->right, col + 1, depth + 1});     // @enqueue
  }
  vector<int> out;
  for (auto& [key, v] : seen) out.push_back(v);        // @end
  return out;
}`,
    py: `
def tree_view(root, side):
    by_depth = side in ('left', 'right')                # @key
    keep_first = side in ('left', 'top')                # @rule
    seen = {}                                           # key -> value shown
    q = deque([(root, 0, 0)])                           # @start
    while q:                                            # @loop
        n, col, depth = q.popleft()                     # @visit
        key = depth if by_depth else col                # @keyof
        if not keep_first or key not in seen:           # @keep
            seen[key] = n.val
        if n.left: q.append((n.left, col - 1, depth + 1))     # @enqueue
        if n.right: q.append((n.right, col + 1, depth + 1))   # @enqueue
    return [seen[k] for k in sorted(seen)]              # @end`,
    js: `
function treeView(root, side) {
  const byDepth = side === 'left' || side === 'right';    // @key
  const keepFirst = side === 'left' || side === 'top';    // @rule
  const seen = new Map();                                 // key -> value shown
  const q = [{ n: root, col: 0, depth: 0 }];              // @start
  while (q.length) {                                      // @loop
    const { n, col, depth } = q.shift();                  // @visit
    const key = byDepth ? depth : col;                    // @keyof
    if (!keepFirst || !seen.has(key)) seen.set(key, n.val);   // @keep
    if (n.left) q.push({ n: n.left, col: col - 1, depth: depth + 1 });    // @enqueue
    if (n.right) q.push({ n: n.right, col: col + 1, depth: depth + 1 });  // @enqueue
  }
  return [...seen].sort((a, b) => a[0] - b[0]).map(e => e[1]);           // @end
}`,
  },
  *run({ levels, side }) {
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
    const byDepth = side === 'left' || side === 'right';
    const keepFirst = side === 'left' || side === 'top';
    const unit = byDepth ? 'depth' : 'column';
    const keyOf = id => (byDepth ? info.get(id).depth : info.get(id).col);
    const label = id => N.get(id).label;
    const seen = new Map();                                // key -> node id shown in the view
    const dequeued = new Set();
    const q = ['n0'];
    const frame = (at, say, cur, vars = {}) => {
      const inView = new Set(seen.values());
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: {
          cur: cur ? [cur] : [],
          done: [...inView].filter(id => id !== cur),
          frontier: [...q],
          visited: [...dequeued].filter(id => id !== cur && !inView.has(id)),
        },
        note: Object.fromEntries([...info].map(([id, o]) => [id, byDepth ? 'depth ' + o.depth : 'col ' + o.col])),
        lists: [
          { title: 'queue (front first)', items: q.map(id => ({ id, label: label(id), cls: 'frontier' })) },
          { title: byDepth ? 'view, top to bottom' : 'view, left to right',
            items: [...seen.keys()].sort((a, b) => a - b).map(k => ({ id: k, label: label(seen.get(k)), cls: 'done' })) },
        ],
        vars: { view: SIDE[side], ...vars },
      };
    };
    yield frame('start', `Put the root ${label('n0')} in the queue, at column 0 and depth 0.`, null);
    while (q.length) {
      const id = q.shift(), n = N.get(id), o = info.get(id);
      dequeued.add(id);
      yield frame('visit', `Take ${n.label} off the front: depth ${o.depth}, column ${o.col}.`, id, { depth: o.depth, column: o.col });
      const key = keyOf(id), old = seen.get(key);
      if (keepFirst && old !== undefined) {
        yield frame('keep', `${n.label} is not the first in ${unit} ${key}, so ${label(old)} stays in the view.`, id, { key });
      } else {
        seen.set(key, id);
        yield frame('keep', old === undefined
          ? `${n.label} is the first node seen in ${unit} ${key}, so it joins the view.`
          : `${n.label} comes later in the walk, so it replaces ${label(old)} in ${unit} ${key}.`, id, { key });
      }
      const kids = [n.left, n.right].filter(Boolean);
      kids.forEach(k => q.push(k));
      yield frame('enqueue', kids.length
        ? `${kids.map(k => `${label(k)} (column ${info.get(k).col})`).join(' and ')} join the back of the queue.`
        : `${n.label} has no children, so nothing joins the queue.`, id);
    }
    const labels = [...seen.keys()].sort((a, b) => a - b).map(k => label(seen.get(k)));
    yield { ...frame('end', `${SIDE[side][0].toUpperCase() + SIDE[side].slice(1)}: ${labels.join(', ')}.`, null), result: labels };
  },
  test({ levels, side }, frames) {
    const last = frames[frames.length - 1];
    // independent check: a depth-first walk gives every node its depth and column (preorder = left to right per depth)
    const nodes = [];
    const walk = (i, col, d) => {
      if (i >= levels.length || levels[i] === null) return;
      nodes.push({ v: levels[i], col, d });
      walk(2 * i + 1, col - 1, d + 1);
      walk(2 * i + 2, col + 1, d + 1);
    };
    walk(0, 0, 0);
    const want = [];
    if (side === 'left' || side === 'right') {
      const byD = new Map();
      for (const x of nodes) {
        if (side === 'right' || !byD.has(x.d)) byD.set(x.d, x.v);
      }
      for (const k of [...byD.keys()].sort((a, b) => a - b)) want.push(byD.get(k));
    } else {
      const byC = new Map();
      for (const x of nodes) {
        const cur = byC.get(x.col);
        if (!cur || (side === 'top' ? x.d < cur.d : x.d >= cur.d)) byC.set(x.col, x);
      }
      for (const k of [...byC.keys()].sort((a, b) => a - b)) want.push(byC.get(k).v);
    }
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `${side} view ${last.result} should be ${want}`;
  },
};
