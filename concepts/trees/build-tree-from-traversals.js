// Build a binary tree from its preorder and inorder lists. The first value of a preorder range is always the root of
// that part of the tree. Find the root in the inorder range: everything before it is the left subtree, everything after
// it is the right subtree. Each side then has its own range in both lists, and the same steps repeat on it. The tree
// grows as each root is picked, and the two lists are drawn as tables with the current ranges highlighted.

// The input is two lists, separated by |: the preorder list, then the inorder list.
const list = s => s.split(/[\s,]+/).filter(Boolean).map(Number);

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { pre: [3, 9, 20, 15, 7], inorder: [9, 3, 15, 20, 7] },
    parse: text => {
      const [a = '', b = ''] = text.split('|');
      const pre = list(a), inorder = list(b);
      if (!pre.length || !inorder.length) throw new Error('Write the preorder list, then | and the inorder list: 3, 9, 20 | 9, 3, 20');
      if (pre.some(x => !Number.isFinite(x)) || inorder.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas.');
      if (pre.length !== inorder.length) throw new Error('Both lists need the same number of values.');
      if (new Set(pre).size !== pre.length) throw new Error('Use different values: this method needs each value once.');
      if (pre.length > 15) throw new Error('Keep it to 15 values or fewer.');
      if ([...pre].sort((x, y) => x - y).join() !== [...inorder].sort((x, y) => x - y).join()) throw new Error('Both lists must hold the same values.');
      return { pre, inorder };
    },
    format: v => v.pre.join(', ') + ' | ' + v.inorder.join(', '),
    random: (n, rnd) => {
      const size = rnd(3, 9), vals = new Set();
      while (vals.size < size) vals.add(rnd(1, 99));
      // a random shape: pick a random root from the values, split the rest into left and right
      const shape = arr => {
        if (!arr.length) return null;
        const k = rnd(0, arr.length - 1);
        return { v: arr[k], l: shape(arr.slice(0, k)), r: shape(arr.slice(k + 1)) };
      };
      const pre = [], inorder = [];
      const walk = t => { if (!t) return; pre.push(t.v); walk(t.l); inorder.push(t.v); walk(t.r); };
      walk(shape([...vals]));
      return { pre, inorder };
    },
    presets: {
      'A left-leaning chain': { pre: [1, 2, 3, 4], inorder: [4, 3, 2, 1] },
      'A full tree of 7 nodes': { pre: [1, 2, 4, 5, 3, 6, 7], inorder: [4, 2, 5, 1, 6, 3, 7] },
      'A right-leaning chain': { pre: [1, 2, 3], inorder: [1, 2, 3] },
    },
  },
  legend: [
    { cls: 'cur', label: 'root being placed' }, { cls: 'cmp', label: 'range being split' },
    { cls: 'done', label: 'already in the tree' },
  ],
  code: {
    cpp: `
Node* build(vector<int>& pre, vector<int>& in, unordered_map<int, int>& pos,
            int preL, int preR, int inL, int inR) {    // @enter
  if (preL > preR) return nullptr;                      // @nil
  Node* root = new Node(pre[preL]);                     // @root
  int m = pos[root->val];                               // @find
  int leftSize = m - inL;                               // @split
  root->left = build(pre, in, pos, preL + 1, preL + leftSize, inL, m - 1);   // @left
  root->right = build(pre, in, pos, preL + leftSize + 1, preR, m + 1, inR);  // @right
  return root;                                          // @end
}

Node* buildTree(vector<int>& pre, vector<int>& in) {    // @start
  unordered_map<int, int> pos;
  for (int i = 0; i < (int)in.size(); i++) pos[in[i]] = i;
  return build(pre, in, pos, 0, pre.size() - 1, 0, in.size() - 1);
}`,
    py: `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def build(pre, inorder, pos, pl, pr, il, ir):           # @enter
    if pl > pr: return None                             # @nil
    root = Node(pre[pl])                                # @root
    m = pos[root.val]                                   # @find
    left_size = m - il                                  # @split
    root.left = build(pre, inorder, pos, pl + 1, pl + left_size, il, m - 1)    # @left
    root.right = build(pre, inorder, pos, pl + left_size + 1, pr, m + 1, ir)   # @right
    return root                                         # @end

def build_tree(pre, inorder):                           # @start
    pos = {v: i for i, v in enumerate(inorder)}
    return build(pre, inorder, pos, 0, len(pre) - 1, 0, len(inorder) - 1)`,
    js: `
class Node { constructor(val) { this.val = val; this.left = this.right = null; } }

function build(pre, inorder, pos, pl, pr, il, ir) {     // @enter
  if (pl > pr) return null;                             // @nil
  const root = new Node(pre[pl]);                       // @root
  const m = pos.get(root.val);                          // @find
  const leftSize = m - il;                              // @split
  root.left = build(pre, inorder, pos, pl + 1, pl + leftSize, il, m - 1);    // @left
  root.right = build(pre, inorder, pos, pl + leftSize + 1, pr, m + 1, ir);   // @right
  return root;                                          // @end
}

function buildTree(pre, inorder) {                      // @start
  const pos = new Map(inorder.map((v, i) => [v, i]));
  return build(pre, inorder, pos, 0, pre.length - 1, 0, inorder.length - 1);
}`,
  },
  *run({ pre, inorder }) {
    const n = pre.length;
    const pos = new Map(inorder.map((v, i) => [v, i]));
    const N = new Map();                 // id (the preorder index of the root) -> node
    const stack = [];                    // calls still waiting: { id, label }
    let root = null;
    const frame = (say, cur, o = {}) => {
      const made = new Set([...N.values()].map(x => x.label));
      const preRow = {}, preCls = {}, inRow = {}, inCls = {};
      for (let i = 0; i < n; i++) {
        const c = 'i' + i, r = o.range;
        preRow[c] = pre[i];
        inRow[c] = inorder[i];
        if (r && i === r.pl) preCls[c] = 'cur';
        else if (made.has(pre[i])) preCls[c] = 'done';
        else if (r && i >= r.pl && i <= r.pr) preCls[c] = 'cmp';
        if (r && r.m === i) inCls[c] = 'cur';
        else if (made.has(inorder[i])) inCls[c] = 'done';
        else if (r && i >= r.il && i <= r.ir) inCls[c] = 'cmp';
      }
      return {
        at: o.at, say, root,
        nodes: [...N.values()].map(x => ({ ...x })),
        mark: { cur: cur ? [cur] : [], done: [...N.keys()].filter(id => id !== cur) },
        stack: stack.map((s, k) => ({ id: s.id, label: s.label, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
        table: {
          cols: [...Array(n).keys()].map(i => ({ id: 'i' + i, label: String(i) })),
          rows: [
            { id: 'pre', label: 'preorder', cells: preRow, cls: preCls },
            { id: 'in', label: 'inorder', cells: inRow, cls: inCls },
          ],
        },
        vars: { ...(o.vars || {}) },
      };
    };
    function* build(pl, pr, il, ir, parent, side) {
      if (pl > pr) return;
      const v = pre[pl], id = 'p' + pl;
      N.set(id, { id, label: v, left: null, right: null });
      if (parent) N.get(parent)[side] = id; else root = id;
      stack.push({ id, label: `build(${v})` });
      yield frame(parent
        ? `Take ${v} from the preorder list. It is the ${side} child of ${N.get(parent).label}.`
        : `Take ${v}, the first value of the preorder list. It is the root of the whole tree.`, id,
        { at: 'root', range: { pl, pr, il, ir }, vars: { root: v, 'preorder range': `${pl} to ${pr}` } });
      const m = pos.get(v), leftSize = m - il;
      yield frame(`${v} is at position ${m} of the inorder list. The ${leftSize} value${leftSize === 1 ? '' : 's'} before it form the left subtree.`, id,
        { at: ['find', 'split'], range: { pl, pr, il, ir, m }, vars: { 'left size': leftSize } });
      yield* build(pl + 1, pl + leftSize, il, m - 1, id, 'left');
      yield* build(pl + leftSize + 1, pr, m + 1, ir, id, 'right');
      stack.pop();
    }
    yield frame('Preorder lists each root before its subtrees. Inorder shows which values fall on each side of a root.', null, { at: 'start' });
    yield* build(0, n - 1, 0, n - 1, null, null);
    yield { ...frame(`The tree is built from ${n} node${n === 1 ? '' : 's'}.`, null, { at: 'end' }), result: N.size };
  },
  test(value, frames) {
    const last = frames[frames.length - 1];
    // rebuild the answer from the final frame and read its preorder and inorder back
    const byId = new Map(last.nodes.map(x => [x.id, x]));
    const pre = [], inord = [];
    const walk = id => {
      if (!id) return;
      const x = byId.get(id);
      pre.push(x.label);
      walk(x.left);
      inord.push(x.label);
      walk(x.right);
    };
    walk(last.root);
    if (JSON.stringify(pre) !== JSON.stringify(value.pre)) return `the tree's preorder ${pre} should be ${value.pre}`;
    if (JSON.stringify(inord) !== JSON.stringify(value.inorder)) return `the tree's inorder ${inord} should be ${value.inorder}`;
    if (last.nodes.length !== value.pre.length) return `the tree has ${last.nodes.length} nodes, not ${value.pre.length}`;
  },
};
