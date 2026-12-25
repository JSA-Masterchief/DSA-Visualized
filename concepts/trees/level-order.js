// Level-order traversal (breadth-first search on a tree): visit the root, then every node one level down, then
// the next level, left to right. A queue remembers the nodes waiting their turn. Each node's children join the
// back of the queue as soon as the node is visited, so the whole queue always holds exactly one level or two.
const LEVEL_CLS = ['pivot', 'cmp', 'frontier', 'done'];

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 4, 2, 6, 1, 3, null, 7.');
  while (L.length && L[L.length - 1] === null) L.pop();
  if (!L.length || L[0] === null) throw new Error('The root (the first value) cannot be null.');
  if (L.length > 31) throw new Error('Keep the tree to 31 slots or fewer.');
  L.forEach((v, i) => {
    if (i > 0 && v !== null && L[(i - 1) >> 1] === null) throw new Error(`Slot ${i} has a value under an empty slot.`);
  });
  return L;
}

const levelOf = id => Math.floor(Math.log2(Number(id.slice(1)) + 1));

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [4, 2, 6, 1, 3, null, 7],
    parse: text => parseLevels(text.trim()),
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(4, 13);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'Full tree of 15 nodes': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      'Zigzag with gaps': [8, 4, 12, null, 6, 10, null, null, null, 5, 7],
      'A single chain going left': [9, 4, null, 2, null, null, null, 1],
    },
  },
  legend: [
    { cls: 'pivot', label: 'level 0' }, { cls: 'cmp', label: 'level 1' }, { cls: 'frontier', label: 'level 2' },
    { cls: 'done', label: 'level 3' }, { cls: 'cur', label: 'being visited' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

vector<vector<int>> levelOrder(Node* root) {
  vector<vector<int>> levels;
  if (!root) return levels;                         // @empty
  queue<Node*> q;
  q.push(root);                                     // @start
  while (!q.empty()) {                              // @loop
    int size = q.size();                            // @level
    vector<int> row;
    for (int i = 0; i < size; i++) {                // @each
      Node* n = q.front(); q.pop();                 // @dequeue
      row.push_back(n->val);                        // @visit
      if (n->left) q.push(n->left);                 // @enqueue
      if (n->right) q.push(n->right);               // @enqueue
    }
    levels.push_back(row);                          // @row
  }
  return levels;                                    // @end
}`,
    py: `
from collections import deque

def level_order(root):
    levels = []
    if root is None: return levels                  # @empty
    q = deque([root])                               # @start
    while q:                                        # @loop
        size = len(q)                               # @level
        row = []
        for _ in range(size):                       # @each
            n = q.popleft()                         # @dequeue
            row.append(n.val)                       # @visit
            if n.left: q.append(n.left)             # @enqueue
            if n.right: q.append(n.right)           # @enqueue
        levels.append(row)                          # @row
    return levels                                   # @end`,
    js: `
function levelOrder(root) {
  const levels = [];
  if (!root) return levels;                         // @empty
  const q = [root];                                 // @start
  while (q.length) {                                // @loop
    const size = q.length;                          // @level
    const row = [];
    for (let i = 0; i < size; i++) {                // @each
      const n = q.shift();                          // @dequeue
      row.push(n.val);                              // @visit
      if (n.left) q.push(n.left);                   // @enqueue
      if (n.right) q.push(n.right);                 // @enqueue
    }
    levels.push(row);                               // @row
  }
  return levels;                                    // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const q = ['n0'], seq = new Map(), rows = [];
    let visited = [], depth = 0;
    const frame = (at, say, cur, vars = {}) => {
      const mark = { pivot: [], cmp: [], frontier: [], done: [] };
      for (const n of N.values()) if (n.id !== cur) mark[LEVEL_CLS[levelOf(n.id) % 4]].push(n.id);
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: { ...mark, cur: cur ? [cur] : [] },
        note: Object.fromEntries([...seq].map(([id, k]) => [id, '#' + k])),
        lists: [
          { title: 'queue (front first)', items: q.map(id => ({ id, label: N.get(id).label, cls: 'frontier' })) },
          { title: 'visit order', items: visited.map((v, k) => ({ id: k, label: v, cls: 'done' })) },
        ],
        vars: { level: depth, queue: q.length, visited: visited.length, ...vars },
      };
    };
    yield frame('start', `Put the root ${N.get('n0').label} in the queue. The queue is first in, first out.`, null);
    while (q.length) {
      const size = q.length;
      const row = [];
      yield frame('loop', `Level ${depth}: ${size} node${size > 1 ? 's are' : ' is'} in the queue. Visit them all before going deeper.`, null, { size });
      for (let i = 0; i < size; i++) {
        const id = q.shift(), n = N.get(id);
        yield frame('dequeue', `Take ${n.label} off the front of the queue.`, id);
        row.push(n.label);
        visited.push(n.label);
        seq.set(id, visited.length);
        yield frame('visit', `Visit ${n.label}: record it in the answer.`, id);
        const kids = [n.left, n.right].filter(Boolean);
        for (const k of kids) q.push(k);
        yield frame('enqueue', kids.length
          ? `${kids.length > 1 ? "Its children" : "Its child"} ${kids.map(k => N.get(k).label).join(" and ")} ${kids.length > 1 ? "join" : "joins"} the back of the queue.`
          : `${n.label} has no children, so nothing joins the queue.`, id);
      }
      rows.push(row);
      depth++;
      yield frame('row', `Level done: ${row.join(', ')}.`, null);
    }
    yield { ...frame('end', `Done. Level by level: ${rows.map(r => '[' + r.join(', ') + ']').join(' ')}.`, null), result: rows };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const want = [];
    for (let d = 0; 2 ** d - 1 < levels.length; d++) {
      const row = [];
      for (let i = 2 ** d - 1; i < Math.min(levels.length, 2 ** (d + 1) - 1); i++) if (levels[i] !== null) row.push(levels[i]);
      if (row.length) want.push(row);
    }
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `levels ${JSON.stringify(last.result)} should be ${JSON.stringify(want)}`;
  },
};
