// Boundary traversal: list the outer edge of a binary tree, counter-clockwise from the root. Three parts, each
// collected by its own rule: the left edge going down (skipping leaves), then every leaf from left to right, then
// the right edge going up, which is collected bottom-up and reversed so it reads top-down. Each part has its own
// colour on the tree, and the list row shows the answer as it grows.
// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 2, 3, null, 4.');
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

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [1, 2, 3, 4, 5, null, 6, 7, null, null, 8],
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
      'Only a right side: the leaf 3 comes before 2': [1, null, 2, null, null, 3],
      'Full tree of 7': [1, 2, 3, 4, 5, 6, 7],
      'A single root, which is also a leaf': [9],
    },
  },
  legend: [
    { cls: 'pivot', label: 'the root' }, { cls: 'cmp', label: 'left edge, top down' },
    { cls: 'done', label: 'leaves, left to right' }, { cls: 'frontier', label: 'right edge, bottom up then reversed' },
    { cls: 'cur', label: 'being looked at' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };
bool isLeaf(Node* n) { return !n->left && !n->right; }

void leftEdge(Node* n, vector<int>& out) {              // @left
  while (n && !isLeaf(n)) {
    out.push_back(n->val);
    n = n->left ? n->left : n->right;
  }
}

void leaves(Node* n, vector<int>& out) {                // @leaves
  if (!n) return;
  if (isLeaf(n)) { out.push_back(n->val); return; }
  leaves(n->left, out);
  leaves(n->right, out);
}

void rightEdge(Node* n, vector<int>& out) {             // @right
  vector<int> edge;
  while (n && !isLeaf(n)) {
    edge.push_back(n->val);
    n = n->right ? n->right : n->left;
  }
  out.insert(out.end(), edge.rbegin(), edge.rend());    // reversed: top down
}

vector<int> boundary(Node* root) {                      // @start
  if (!root) return {};
  if (isLeaf(root)) return {root->val};                 // @end
  vector<int> out{root->val};
  leftEdge(root->left, out);
  leaves(root, out);
  rightEdge(root->right, out);
  return out;                                           // @end
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def is_leaf(n):
    return n.left is None and n.right is None

def left_edge(n, out):                                  # @left
    while n is not None and not is_leaf(n):
        out.append(n.val)
        n = n.left or n.right

def leaves(n, out):                                     # @leaves
    if n is None:
        return
    if is_leaf(n):
        out.append(n.val)
        return
    leaves(n.left, out)
    leaves(n.right, out)

def right_edge(n, out):                                 # @right
    edge = []
    while n is not None and not is_leaf(n):
        edge.append(n.val)
        n = n.right or n.left
    out.extend(reversed(edge))                          # reversed: top down

def boundary(root):                                     # @start
    if root is None: return []
    if is_leaf(root): return [root.val]                 # @end
    out = [root.val]
    left_edge(root.left, out)
    leaves(root, out)
    right_edge(root.right, out)
    return out                                          # @end`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }
const isLeaf = n => !n.left && !n.right;

function leftEdge(n, out) {                             // @left
  while (n && !isLeaf(n)) {
    out.push(n.val);
    n = n.left || n.right;
  }
}

function leaves(n, out) {                               // @leaves
  if (!n) return;
  if (isLeaf(n)) { out.push(n.val); return; }
  leaves(n.left, out);
  leaves(n.right, out);
}

function rightEdge(n, out) {                            // @right
  const edge = [];
  while (n && !isLeaf(n)) {
    edge.push(n.val);
    n = n.right || n.left;
  }
  out.push(...edge.reverse());                          // reversed: top down
}

function boundary(root) {                               // @start
  if (!root) return [];
  if (isLeaf(root)) return [root.val];                  // @end
  const out = [root.val];
  leftEdge(root.left, out);
  leaves(root, out);
  rightEdge(root.right, out);
  return out;                                           // @end
}`,
  },
  *run(levels) {
    const N = buildTree(levels), part = new Map(), out = [];   // part: id -> colour class
    const L = id => N.get(id).label;
    const leaf = id => { const n = N.get(id); return !n.left && !n.right; };
    const frame = (at, say, cur, { tmp = [], vars = {} } = {}) => {
      const mark = { pivot: [], cmp: [], done: [], frontier: [] };
      for (const [id, c] of part) mark[c].push(id);
      if (cur) mark.cur = [cur];
      const lists = [{ title: 'boundary so far (counter-clockwise)', items: out.map((id, k) => ({ id: k, label: L(id), cls: part.get(id) })) }];
      if (tmp.length) lists.push({ title: 'right edge, collected bottom up', items: tmp.map((id, k) => ({ id: k, label: L(id), cls: 'frontier' })) });
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark, lists,
        vars: { collected: out.length, ...vars },
      };
    };
    const root = 'n0';
    part.set(root, 'pivot'); out.push(root);
    if (leaf(root)) {
      yield frame('start', `The root ${L(root)} is a leaf, so the boundary is just the root.`, root);
      yield { ...frame('end', `Done. Boundary: ${L(root)}.`, null), result: [L(root)] };
      return;
    }
    yield frame('start', `Start with the root ${L(root)}. It is always the first item.`, root);

    // part 1: the left edge, top down, leaves skipped
    let n = N.get(root).left;
    if (!n) yield frame('left', `${L(root)} has no left child, so the left edge is empty.`, root);
    yield frame('left', 'Left edge, top down: follow the left children and keep every node that is not a leaf.', null);
    while (n && !leaf(n)) {
      part.set(n, 'cmp'); out.push(n);
      const next = N.get(n).left || N.get(n).right;
      yield frame('left', `${L(n)} is not a leaf, so add it. Go to its ${N.get(n).left ? 'left' : 'right'} child ${L(next)}.`, n);
      n = next;
    }
    if (n) yield frame('left', `${L(n)} is a leaf, so the left edge stops. Leaves are collected next.`, n);

    // part 2: every leaf, left to right
    yield frame('leaves', 'Leaves, left to right: walk the whole tree and keep only the nodes with no children.', null);
    const walk = function* (id) {
      if (!id) return;
      if (leaf(id)) {
        part.set(id, 'done'); out.push(id);
        yield frame('leaves', `Leaf ${L(id)} has no children, so add it.`, id);
        return;
      }
      yield* walk(N.get(id).left);
      yield* walk(N.get(id).right);
    };
    yield* walk(root);

    // part 3: the right edge, bottom up, then reversed
    const edge = [];
    let m = N.get(root).right;
    if (!m) yield frame('right', `${L(root)} has no right child, so the right edge is empty.`, root);
    yield frame('right', 'Right edge: follow the right children, keep the non-leaves, then reverse them so they read top down.', null, { tmp: edge });
    while (m && !leaf(m)) {
      part.set(m, 'frontier'); edge.push(m);
      const next = N.get(m).right || N.get(m).left;
      yield frame('right', `${L(m)} is not a leaf, so keep it. Go to its ${N.get(m).right ? 'right' : 'left'} child ${L(next)}.`, m, { tmp: edge });
      m = next;
    }
    if (m) yield frame('right', `${L(m)} is a leaf, so the right edge stops. It was already added with the leaves.`, m, { tmp: edge });
    const rev = [...edge].reverse();
    out.push(...rev);
    yield frame('right', rev.length
      ? `Reverse the right edge and add it top down: ${rev.map(L).join(', ')}.`
      : 'The right edge is empty, so nothing more is added.', null, { vars: { collected: out.length } });
    yield { ...frame('end', `Done. Boundary: ${out.map(L).join(', ')}.`, null), result: out.map(L) };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    const kids = i => [2 * i + 1, 2 * i + 2].filter(c => val(c) !== null);
    const leafI = i => kids(i).length === 0;
    const D = Math.floor(Math.log2(levels.length));
    const depth = i => Math.floor(Math.log2(i + 1));
    let want;
    if (val(0) === null) return;
    if (leafI(0)) want = [val(0)];
    else {
      const left = [];
      for (let i = val(1) !== null ? 1 : null; i !== null && !leafI(i); i = val(2 * i + 1) !== null ? 2 * i + 1 : 2 * i + 2) left.push(val(i));
      const right = [];
      for (let i = val(2) !== null ? 2 : null; i !== null && !leafI(i); i = val(2 * i + 2) !== null ? 2 * i + 2 : 2 * i + 1) right.push(val(i));
      // leaves left to right: scale each leaf's position in its level to the bottom level's width
      const lv = [];
      levels.forEach((v, i) => { if (v !== null && leafI(i)) { const d = depth(i); lv.push([(i - (2 ** d - 1)) * 2 ** (D - d), v]); } });
      const leafVals = lv.sort((a, b) => a[0] - b[0]).map(p => p[1]);
      want = [val(0), ...left, ...leafVals, ...right.reverse()];
    }
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `boundary ${last.result} should be ${want}`;
  },
};
