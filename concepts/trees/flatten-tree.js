// Flatten a binary tree to a linked list in preorder, in place. Walk down the right side. Whenever the current node
// has a left subtree, find that subtree's rightmost node, hang the current node's right subtree from it, then move
// the left subtree into the right slot. No node is copied and no stack is kept: each left subtree is spliced in
// once, and the nodes glide into a single line that follows the right pointers.
// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 2, 5, 3, 4, null, 6.');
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
    kind: 'array', value: [1, 2, 5, 3, 4, null, 6],
    parse: parseLevels,
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(3, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'A left-leaning chain becomes a straight line': [1, 2, null, 3, null, null, null, 4],
      'Full tree of 7': [1, 2, 3, 4, 5, 6, 7],
      'A single node is already flat': [7],
    },
  },
  legend: [
    { cls: 'cur', label: 'current node' }, { cls: 'cmp', label: 'rightmost node of its left subtree' },
    { cls: 'done', label: 'already in the line' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

void flatten(Node* root) {                              // @start
  Node* cur = root;
  while (cur) {
    if (cur->left) {                                    // @has-left
      Node* pre = cur->left;                            // @find
      while (pre->right) pre = pre->right;              // @rightmost
      pre->right = cur->right;                          // @splice
      cur->right = cur->left;                           // @move
      cur->left = nullptr;                              // @move
    }
    cur = cur->right;                                   // @next
  }
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def flatten(root):                                      # @start
    cur = root
    while cur:
        if cur.left:                                    # @has-left
            pre = cur.left                              # @find
            while pre.right: pre = pre.right            # @rightmost
            pre.right = cur.right                       # @splice
            cur.right = cur.left                        # @move
            cur.left = None                             # @move
        cur = cur.right                                 # @next`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function flatten(root) {                                // @start
  let cur = root;
  while (cur) {
    if (cur.left) {                                     // @has-left
      let pre = cur.left;                               // @find
      while (pre.right) pre = pre.right;                // @rightmost
      pre.right = cur.right;                            // @splice
      cur.right = cur.left;                             // @move
      cur.left = null;                                  // @move
    }
    cur = cur.right;                                    // @next
  }
}`,
  },
  *run(levels) {
    const N = buildTree(levels), passed = [];
    const L = id => N.get(id).label;
    let curr = 'n0', pre = null, edge = {};
    const frame = (at, say, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { cur: curr ? [curr] : [], cmp: pre ? [pre] : [], done: [...passed] },
      ptr: curr ? { curr } : {},
      edge: { ...edge },
      vars: { node: curr ? L(curr) : '-', line: passed.length, ...vars },
    });
    yield frame('start', 'Walk down the right side from the root. Wherever a node has a left subtree, move that subtree over to the right.');
    while (curr) {
      const n = N.get(curr);
      if (n.left) {
        let p = n.left;
        while (N.get(p).right) p = N.get(p).right;
        pre = p;
        yield frame(['find', 'rightmost'], `${n.label} has a left subtree. Its rightmost node is ${L(p)}.`);
        const hang = n.right;
        N.get(p).right = hang;
        if (hang) edge = { [`${p}-${hang}`]: 'cur' };
        yield frame('splice', hang
          ? `Hang ${n.label}'s right subtree (${L(hang)}) under ${L(p)}, the rightmost node.`
          : `${n.label} has no right subtree, so ${L(p)} simply ends the line here.`);
        n.right = n.left;
        n.left = null;
        edge = { [`${curr}-${n.right}`]: 'cur' };
        yield frame('move', `Move the left subtree into the right slot: ${n.label}'s right child is now ${L(n.right)}, and its left is empty.`);
        edge = {};
        pre = null;
      } else {
        yield frame('has-left', `${n.label} has no left subtree, so nothing moves.`);
      }
      passed.push(curr);
      curr = n.right;
      if (curr) yield frame('next', `Move down the line to ${L(curr)}, the right child of ${n.label}.`);
    }
    const chain = [];
    for (let c = 'n0'; c; c = N.get(c).right) chain.push(L(c));
    const lefts = [...N.values()].filter(n => n.left).length;
    yield {
      ...frame('next', `Flat: following the right pointers from the root gives ${chain.join(', ')}, and no node has a left child.`),
      mark: { cur: [], cmp: [], done: [...N.keys()] },
      result: { chain, lefts },
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    const want = [];
    const rec = i => {
      if (val(i) === null) return;
      want.push(val(i));
      rec(2 * i + 1);
      rec(2 * i + 2);
    };
    rec(0);
    if (JSON.stringify(last.result.chain) !== JSON.stringify(want)) return `line ${last.result.chain} should be ${want}`;
    if (last.result.lefts !== 0) return `${last.result.lefts} nodes still have a left child`;
  },
};
