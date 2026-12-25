// Largest BST subtree. Every node reports four facts about its subtree to its parent, after its children have
// reported (post-order): is it a BST, its smallest and largest key, and its size. The node is a BST when both
// children are BSTs and its key sits between the largest key on the left and the smallest key on the right. If it
// is, its size is the sum of the children's sizes plus one. If it is not, its size is the largest BST found below
// it. The biggest BST seen at any node is the answer, and that subtree is marked.
// The tree is typed level by level, with null for a missing child (the same format as LeetCode).

// Level-order list (null for a missing child) -> nodes. Node ids follow the position in the list.
function fromLevels(vals) {
  const N = new Map();
  const id = i => 'n' + i;
  N.set(id(0), { label: vals[0], left: null, right: null });
  const queue = [0];
  let k = 1;
  for (let q = 0; q < queue.length; q++) {
    const p = queue[q];
    for (const side of ['left', 'right']) {
      if (k >= vals.length) break;
      const v = vals[k++];
      if (v === null) continue;
      N.set(id(k - 1), { label: v, left: null, right: null });
      N.get(id(p))[side] = id(k - 1);
      queue.push(k - 1);
    }
  }
  return { N, root: id(0) };
}

const nodesOf = N => [...N].map(([id, n]) => ({ id, label: n.label, left: n.left, right: n.right }));

function subtreeIds(N, id, out = []) {
  if (id === null) return out;
  out.push(id);
  subtreeIds(N, N.get(id).left, out);
  subtreeIds(N, N.get(id).right, out);
  return out;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [10, 5, 15, 1, 8, null, 20, null, null, 6, 9, 12, 25],
    parse: text => {
      const parts = text.split(',').map(s => s.trim()).filter(s => s !== '');
      if (!parts.length) throw new Error('Write the tree level by level, with null for a missing child: 10, 5, 15, 1, 8, null, 7');
      const vals = parts.map(s => (/^null$/i.test(s) ? null : Number(s)));
      if (vals.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use whole numbers and null, like 10, 5, 15, 1, 8, null, 7.');
      if (vals[0] === null) throw new Error('The first entry is the root, so it cannot be null.');
      if (vals.filter(v => v !== null).length > 15) throw new Error('Keep it to 15 nodes or fewer.');
      return vals;
    },
    format: v => v.map(x => (x === null ? 'null' : String(x))).join(', '),
    random: (n, rnd) => {
      // any shape and any values: a BST is not required, the answer is the largest BST inside
      const len = rnd(5, 9), vals = [rnd(1, 20)];
      for (let i = 1; i < len; i++) vals.push(Math.random() < 0.25 ? null : rnd(1, 20));
      return vals;
    },
    presets: {
      'The whole tree is a BST': [10, 5, 15, 1, 8, null, 20],
      'The biggest BST sits deep, under a bad root': [5, 1, 4, null, null, 3, 6],
      'Nothing is a BST except single nodes': [3, 5, 1],
    },
  },
  legend: [
    { cls: 'cur', label: 'being checked' }, { cls: 'cmp', label: 'its children' },
    { cls: 'done', label: 'the largest BST' }, { cls: 'bad', label: 'the order breaks here' },
  ],
  code: {
    cpp: `
#include <algorithm>
#include <climits>

struct TreeNode { int val; TreeNode* left; TreeNode* right; };
struct Info { bool isBST; int lo, hi, size; };   // lo, hi: smallest and largest key in the subtree

int best = 0;

Info post(TreeNode* n) {
  if (!n) return {true, INT_MAX, INT_MIN, 0};                     // @empty
  Info L = post(n->left);                                         // @left
  Info R = post(n->right);                                        // @right
  bool ok = L.isBST && R.isBST && L.hi < n->val && n->val < R.lo; // @check
  int size = ok ? L.size + R.size + 1 : max(L.size, R.size);      // @size
  if (ok && size > best) best = size;                             // @best
  return {ok, min(n->val, L.lo), max(n->val, R.hi), size};
}

int largestBST(TreeNode* root) {
  best = 0;                                                       // @start
  post(root);
  return best;                                                    // @result
}`,
    py: `
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def largest_bst(root):
    best = [0]                                                    # @start

    def post(n):
        if n is None:
            return True, float('inf'), float('-inf'), 0
        ok_l, lo_l, hi_l, size_l = post(n.left)                   # @left
        ok_r, lo_r, hi_r, size_r = post(n.right)                  # @right
        ok = ok_l and ok_r and hi_l < n.val < lo_r                # @check
        size = size_l + size_r + 1 if ok else max(size_l, size_r) # @size
        if ok and size > best[0]:                                 # @best
            best[0] = size
        return ok, min(n.val, lo_l), max(n.val, hi_r), size

    post(root)
    return best[0]                                                # @result`,
    js: `
function largestBST(root) {
  let best = 0;                                                   // @start
  function post(n) {
    if (!n) return { ok: true, lo: Infinity, hi: -Infinity, size: 0 };
    const L = post(n.left);                                       // @left
    const R = post(n.right);                                      // @right
    const ok = L.ok && R.ok && L.hi < n.val && n.val < R.lo;      // @check
    const size = ok ? L.size + R.size + 1 : Math.max(L.size, R.size); // @size
    if (ok && size > best) best = size;                           // @best
    return { ok, lo: Math.min(n.val, L.lo), hi: Math.max(n.val, R.hi), size };
  }
  post(root);
  return best;                                                    // @result
}`,
  },
  *run(vals) {
    const { N, root } = fromLevels(vals);
    const notes = {};
    let best = 0, bestId = null;
    const snap = (at, say, o = {}) => ({
      at, say, root, nodes: nodesOf(N),
      note: { ...notes },
      mark: {
        cur: o.cur ? [o.cur] : [],
        cmp: o.cmp || [],
        done: o.done ?? (bestId ? [bestId] : []),
      },
      vars: { node: o.node ?? '-', best },
      ...(o.result !== undefined ? { result: o.result } : {}),
    });
    const describe = r => (r.size === 0 ? 'empty' : r.ok ? `a BST of ${r.size}` : `not a BST (largest inside: ${r.size})`);
    function* post(id) {
      if (id === null) return { ok: true, lo: Infinity, hi: -Infinity, size: 0 };
      const n = N.get(id);
      const L = yield* post(n.left);
      const R = yield* post(n.right);
      const ok = L.ok && R.ok && L.hi < n.label && n.label < R.lo;
      const size = ok ? L.size + R.size + 1 : Math.max(L.size, R.size);
      const res = { ok, lo: Math.min(n.label, L.lo), hi: Math.max(n.label, R.hi), size };
      notes[id] = ok ? `BST: ${size}` : `not BST: ${size}`;
      const cond = [L.size ? `${L.hi} < ${n.label}` : null, R.size ? `${n.label} < ${R.lo}` : null].filter(Boolean).join(' and ');
      const cmp = [n.left, n.right].filter(x => x !== null);
      yield snap('check', `Node ${n.label}: left is ${describe(L)}, right is ${describe(R)}. ${ok
        ? `${cond || 'No keys to compare'}, so this subtree is a BST of ${size} node${size === 1 ? '' : 's'}.`
        : `The order breaks at ${n.label} or below, so this subtree is not a BST.`}`, { cur: id, cmp });
      if (ok && size > best) {
        best = size;
        bestId = id;
        yield snap('best', `The subtree at ${n.label} is a BST of ${size} node${size === 1 ? '' : 's'}: the largest so far.`, { cur: id, cmp });
      }
      return res;
    }
    yield snap('start', 'Walk the tree bottom up. Each node waits for its children to report whether they are BSTs, and their key ranges and sizes.');
    yield* post(root);
    const inside = bestId ? subtreeIds(N, bestId) : [];
    yield snap('result', bestId
      ? `The largest BST has ${best} node${best === 1 ? '' : 's'}, rooted at ${N.get(bestId).label}.`
      : 'No subtree is a BST, so the answer is 0.', { done: inside, result: best });
  },
  test(vals, frames) {
    const { N } = fromLevels(vals);
    const inorderOf = id => (id === null ? [] : [...inorderOf(N.get(id).left), N.get(id).label, ...inorderOf(N.get(id).right)]);
    let want = 0;
    for (const id of N.keys()) {
      const seq = inorderOf(id);
      if (seq.every((x, i) => i === 0 || seq[i - 1] < x)) want = Math.max(want, seq.length);
    }
    const last = frames[frames.length - 1];
    if (last.result !== want) return `largest BST has ${last.result} nodes, should be ${want}`;
  },
};
