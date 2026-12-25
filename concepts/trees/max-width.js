// Maximum width of a binary tree: the width of a level is the distance from its leftmost to its rightmost node,
// counting the empty slots between them as if the tree were complete. Every node gets a position: the root is 1,
// and a node at position p has its left child at 2p and its right child at 2p+1. Walking the levels, the width is
// last position minus first position, plus one. Empty slots are never stored, but their positions are kept.
// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 3, 2, 5, 3, null, 9.');
  while (L.length && L[L.length - 1] === null) L.pop();
  if (!L.length || L[0] === null) throw new Error('The root (the first value) cannot be null.');
  if (L.length > 15) throw new Error('Keep the tree to 15 slots or fewer.');
  L.forEach((v, i) => {
    if (i > 0 && v !== null && L[(i - 1) >> 1] === null) throw new Error(`Slot ${i} has a value under an empty slot.`);
  });
  return L;
}

function buildTree(levels) {
  const N = new Map();
  const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
  levels.forEach((v, i) => {
    if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) });
  });
  return N;
}

const COLS = [{ id: 'first', label: 'first' }, { id: 'last', label: 'last' }, { id: 'width', label: 'width' }];

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [1, 3, 2, 5, 3, null, 9],
    parse: parseLevels,
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(3, 13);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'Full tree of 7: the bottom level is 4 wide': [1, 2, 3, 4, 5, 6, 7],
      'Deep and far apart: the bottom level is 7 wide': [1, 3, 2, 5, null, null, 9, 6, null, null, null, null, null, 7],
      'A single chain: every level is 1 wide': [1, 2, null, 3, null, null, null, 4],
    },
  },
  legend: [
    { cls: 'frontier', label: 'this level' }, { cls: 'cur', label: 'first and last node' }, { cls: 'done', label: 'levels done' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

long long widthOfTree(Node* root) {                       // @start
  if (!root) return 0;
  long long best = 0;
  vector<pair<Node*, long long>> level{{root, 1}};        // @root
  while (!level.empty()) {
    long long first = level.front().second;               // @ends
    long long last = level.back().second;                 // @ends
    best = max(best, last - first + 1);                   // @width
    vector<pair<Node*, long long>> next;
    for (auto [node, pos] : level) {
      if (node->left) next.push_back({node->left, 2 * pos});
      if (node->right) next.push_back({node->right, 2 * pos + 1});
    }
    level = next;                                         // @next
  }
  return best;                                            // @end
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def width_of_tree(root):                                  # @start
    if root is None: return 0
    best = 0
    level = [(root, 1)]                                   # @root
    while level:
        first = level[0][1]                               # @ends
        last = level[-1][1]                               # @ends
        best = max(best, last - first + 1)                # @width
        nxt = []
        for node, pos in level:
            if node.left: nxt.append((node.left, 2 * pos))
            if node.right: nxt.append((node.right, 2 * pos + 1))
        level = nxt                                       # @next
    return best                                           # @end`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function widthOfTree(root) {                              // @start
  if (!root) return 0;
  let best = 0;
  let level = [[root, 1]];                                // @root
  while (level.length) {
    const first = level[0][1];                            // @ends
    const last = level[level.length - 1][1];              // @ends
    best = Math.max(best, last - first + 1);              // @width
    const next = [];
    for (const [node, pos] of level) {
      if (node.left) next.push([node.left, 2 * pos]);
      if (node.right) next.push([node.right, 2 * pos + 1]);
    }
    level = next;                                         // @next
  }
  return best;                                            // @end
}`,
  },
  *run(levels) {
    const N = buildTree(levels), seen = new Map(), done = new Set(), rows = [];
    const L = id => N.get(id).label;
    let best = 0, bestLevel = 0, depth = 0;
    const frame = (at, say, { level = [], cur = [], vars = {} } = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { done: [...done], frontier: level.map(([id]) => id), cur },
      note: Object.fromEntries([...seen].map(([id, p]) => [id, 'p' + p])),
      lists: [{ title: 'this level: value at position', items: level.map(([id, p]) => ({ id, label: `${L(id)}@${p}`, cls: 'frontier' })) }],
      table: rows.length ? { cols: COLS, rows: rows.map((r, k) => ({ ...r, cls: { width: k === rows.length - 1 ? 'cur' : 'done' } })) } : undefined,
      vars: { level: depth, best, ...vars },
    });
    let level = [['n0', 1]];
    seen.set('n0', 1);
    yield frame('root', `Level 0 starts with the root ${L('n0')} at position 1. A level's width is its last position minus its first, plus one.`, { level, cur: ['n0'] });
    while (level.length) {
      const [fId, fp] = level[0], [lId, lp] = level[level.length - 1];
      const w = lp - fp + 1;
      if (w > best) { best = w; bestLevel = depth; }
      rows.push({ id: 'd' + depth, label: 'level ' + depth, cells: { first: fp, last: lp, width: w } });
      yield frame(['ends', 'width'], `Level ${depth}: the first node is at position ${fp} and the last at ${lp}, so the width is ${lp} - ${fp} + 1 = ${w}.`,
        { level, cur: [fId, lId], vars: { width: w } });
      for (const [id] of level) done.add(id);
      const next = [];
      for (const [id, p] of level) {
        const n = N.get(id);
        if (n.left) { next.push([n.left, 2 * p]); seen.set(n.left, 2 * p); }
        if (n.right) { next.push([n.right, 2 * p + 1]); seen.set(n.right, 2 * p + 1); }
      }
      level = next;
      depth++;
      if (level.length) {
        yield frame('next', `Children go to positions 2p and 2p+1. Level ${depth}: ${level.map(([id, p]) => `${L(id)} at ${p}`).join(', ')}.`, { level });
      }
    }
    yield { ...frame('end', `Widest level: ${best}, at level ${bestLevel}. The answer is ${best}.`), result: best };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    let best = 0;
    for (let d = 0; 2 ** d - 1 < levels.length; d++) {
      const lo = 2 ** d - 1, hi = Math.min(levels.length - 1, 2 ** (d + 1) - 2);
      let first = null, end = null;
      for (let i = lo; i <= hi; i++) if (val(i) !== null) { if (first === null) first = i; end = i; }
      if (first !== null) best = Math.max(best, end - first + 1);
    }
    if (last.result !== best) return `width ${last.result} should be ${best}`;
  },
};
