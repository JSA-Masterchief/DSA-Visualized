// Build a BST from its preorder. The first value is the root. Every value after it that is below the root belongs to
// the left side, and the values that follow belong to the right side. Each call is given an upper bound: it takes the
// next value only if the value is below that bound, otherwise its side is empty. The left side's bound is the node
// itself, and the right side keeps the bound of its parent. The preorder index moves forward as nodes are created.
// Node ids follow the position in the preorder, so each node keeps its id as the tree grows around it.

// Is this list the preorder of some binary search tree? Each value must fit between the values before it.
function validPreorder(pre) {
  let lo = -Infinity;
  const st = [];
  for (const v of pre) {
    if (v < lo) return false;
    while (st.length && st[st.length - 1] < v) lo = st.pop();
    st.push(v);
  }
  return true;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [8, 5, 1, 7, 10, 12],
    parse: text => {
      const pre = text.split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!pre.length || pre.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 8, 5, 1, 7, 10, 12.');
      if (new Set(pre).size !== pre.length) throw new Error('The values must be different.');
      if (pre.length > 15) throw new Error('Keep it to 15 values or fewer.');
      if (!validPreorder(pre)) throw new Error('That is not the preorder of a binary search tree: a value fits only between the values before it. Try 8, 5, 1, 7, 10, 12.');
      return pre;
    },
    format: v => v.join(', '),
    random: (n, rnd) => {
      // a random BST, written out in preorder, so every random input is a valid preorder
      const s = new Set(), want = rnd(5, 9);
      while (s.size < want) s.add(rnd(1, 99));
      const add = (node, k) => {
        if (!node) return { k, l: null, r: null };
        if (k < node.k) node.l = add(node.l, k); else node.r = add(node.r, k);
        return node;
      };
      let root = null;
      for (const k of s) root = add(root, k);
      const out = [];
      const walk = x => { if (!x) return; out.push(x.k); walk(x.l); walk(x.r); };
      walk(root);
      return out;
    },
    presets: {
      'Already sorted: a line of right children': [1, 2, 3, 4, 5, 6],
      'Decreasing: a line of left children': [6, 5, 4, 3, 2, 1],
      'Zig-zag: left and right mixed': [10, 4, 2, 8, 12, 11],
    },
  },
  legend: [
    { cls: 'cur', label: 'read now' }, { cls: 'done', label: 'already read' },
    { cls: 'bad', label: 'too big for this side' }, { cls: 'cmp', label: 'calls waiting' },
  ],
  code: {
    cpp: `
#include <climits>
#include <vector>
using namespace std;

struct Node { int val; Node* left; Node* right; };

Node* build(const vector<int>& pre, int& i, int bound) {
  if (i == (int)pre.size() || pre[i] >= bound) return nullptr;   // @empty
  Node* node = new Node{pre[i], nullptr, nullptr};               // @read
  i++;
  node->left = build(pre, i, node->val);                         // @left
  node->right = build(pre, i, bound);                            // @right
  return node;
}

Node* bstFromPreorder(const vector<int>& pre) {
  int i = 0;                                                     // @start
  return build(pre, i, INT_MAX);                                 // @done
}`,
    py: `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def bst_from_preorder(pre):
    i = 0                                                        # @start
    def build(bound):
        nonlocal i
        if i == len(pre) or pre[i] >= bound:                     # @empty
            return None
        node = Node(pre[i])                                      # @read
        i += 1
        node.left = build(node.val)                              # @left
        node.right = build(bound)                                # @right
        return node
    return build(float('inf'))                                   # @done`,
    js: `
function bstFromPreorder(pre) {
  let i = 0;                                                     // @start
  function build(bound) {
    if (i === pre.length || pre[i] >= bound) return null;        // @empty
    const node = { val: pre[i], left: null, right: null };       // @read
    i++;
    node.left = build(node.val);                                 // @left
    node.right = build(bound);                                   // @right
    return node;
  }
  return build(Infinity);                                        // @done
}`,
  },
  *run(pre) {
    const n = pre.length;
    const N = new Map();
    let i = 0, root = null, calls = 0;
    const stack = [];
    const lim = b => (b === Infinity ? 'no limit' : `below ${b}`);
    const snap = (at, say, o = {}) => {
      const note = {};
      for (const [id, x] of N) if (x.bound !== Infinity) note[id] = '< ' + x.bound;
      return {
        at, say, root, orphans: true,
        nodes: [...N].map(([id, x]) => ({ id, label: x.key, left: x.left, right: x.right })),
        note,
        mark: { cur: o.cur ? [o.cur] : [] },
        arr: {
          label: 'preorder', cells: pre,
          mark: {
            done: Array.from({ length: i }, (_, k) => k),
            cur: !o.bad && i < n ? [i] : [],
            bad: o.bad && i < n ? [i] : [],
          },
        },
        stack: stack.map((s, k) => ({ ...s, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
        vars: { next: i < n ? pre[i] : 'none', calls },
      };
    };
    function* build(bound) {
      const call = ++calls;
      stack.push({ id: call, label: `build(${lim(bound)})`, cls: '' });
      let id = null;
      if (i >= n) {
        yield snap('empty', 'The preorder is used up, so this branch is empty.');
      } else if (pre[i] >= bound) {
        yield snap('empty', `${pre[i]} is not ${lim(bound)}, so it belongs to an ancestor. This branch is empty.`, { bad: true });
      } else {
        const key = pre[i];
        id = 'p' + i;
        N.set(id, { key, left: null, right: null, bound });
        if (root === null) root = id;
        yield snap('read', bound === Infinity
          ? `Read ${key}: there is no limit yet, so it becomes the root.`
          : `Read ${key}: it is below ${bound}, so it becomes a node here.`, { cur: id });
        i++;
        yield snap('left', `Build the left side of ${key}. Its values must be below ${key}.`, { cur: id });
        N.get(id).left = yield* build(key);
        yield snap('right', bound === Infinity
          ? `The left side of ${key} is done. Now the right side, which has no upper limit.`
          : `The left side of ${key} is done. Now the right side, which must stay below ${bound}.`, { cur: id });
        N.get(id).right = yield* build(bound);
      }
      stack.pop();
      return id;
    }
    yield snap('start', 'Build from the preorder. The first value is the root, and each side then takes the values that fit its limit.');
    yield* build(Infinity);
    yield snap('done', `The tree has ${N.size} nodes. Its preorder is the input, and every node sits inside the limit it was built with.`);
  },
  test(pre, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(x => [x.id, x]));
    const pre2 = [];
    const walk = id => { if (id === null || id === undefined) return; const x = by.get(id); pre2.push(x.label); walk(x.left); walk(x.right); };
    walk(last.root);
    if (JSON.stringify(pre2) !== JSON.stringify(pre)) return `preorder of the built tree is ${pre2.join(', ')}`;
    const ino = [];
    const w2 = id => { if (id === null || id === undefined) return; const x = by.get(id); w2(x.left); ino.push(x.label); w2(x.right); };
    w2(last.root);
    if (JSON.stringify(ino) !== JSON.stringify([...pre].sort((a, b) => a - b))) return 'the built tree is not a valid BST';
  },
};
