// Tree traversals: visit every node of a binary tree once. Preorder records a node before its children, inorder
// between them, postorder after them. The walk is recursion, so the call stack column shows the calls still
// waiting, and each node is labelled with the order it was visited.
const NAME = { pre: 'preorder', in: 'inorder', post: 'postorder' };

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
    kind: 'array', value: { levels: [4, 2, 6, 1, 3, null, 7], order: 'in' },
    parse: text => {
      const [body, opt = ''] = text.split('|');
      const o = opt.trim().toLowerCase();
      const order = o === '' ? 'in' : o.startsWith('pre') ? 'pre' : o.startsWith('post') ? 'post' : o.startsWith('in') ? 'in' : null;
      if (!order) throw new Error('After the |, write preorder, inorder or postorder.');
      return { levels: parseLevels(body), order };
    },
    format: v => {
      const L = [...v.levels];
      while (L.length && L[L.length - 1] === null) L.pop();
      return L.map(x => (x === null ? 'null' : x)).join(', ') + ' | ' + NAME[v.order];
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(3, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return { levels: L, order: ['pre', 'in', 'post'][rnd(0, 2)] };
    },
    presets: {
      'Preorder on the classic tree': { levels: [4, 2, 6, 1, 3, null, 7], order: 'pre' },
      'Postorder: children before parents': { levels: [1, 2, 3, 4, 5, 6, 7], order: 'post' },
      'A lopsided tree': { levels: [5, 3, null, 2, null, null, null, 1], order: 'in' },
    },
  },
  legend: [{ cls: 'cur', label: 'being visited' }, { cls: 'cmp', label: 'waiting on the call stack' }, { cls: 'done', label: 'already visited' }],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };
enum Order { PRE, IN, POST };

void walk(Node* n, Order order, vector<int>& out) {   // @enter
  if (!n) return;                                      // @nil
  if (order == PRE) out.push_back(n->val);             // @pre
  walk(n->left, order, out);                           // @left
  if (order == IN) out.push_back(n->val);              // @in
  walk(n->right, order, out);                          // @right
  if (order == POST) out.push_back(n->val);            // @post
}

vector<int> traverse(Node* root, Order order) {        // @start
  vector<int> out;
  walk(root, order, out);                              // @call
  return out;
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def walk(n, order, out):                               # @enter
    if n is None:                                      # @nil
        return
    if order == 'pre': out.append(n.val)               # @pre
    walk(n.left, order, out)                           # @left
    if order == 'in': out.append(n.val)                # @in
    walk(n.right, order, out)                          # @right
    if order == 'post': out.append(n.val)              # @post

def traverse(root, order):                             # @start
    out = []
    walk(root, order, out)                             # @call
    return out`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function walk(n, order, out) {                         // @enter
  if (!n) return;                                      // @nil
  if (order === 'pre') out.push(n.val);                // @pre
  walk(n.left, order, out);                            // @left
  if (order === 'in') out.push(n.val);                 // @in
  walk(n.right, order, out);                           // @right
  if (order === 'post') out.push(n.val);               // @post
}

function traverse(root, order) {                       // @start
  const out = [];
  walk(root, order, out);                              // @call
  return out;
}`,
  },
  *run({ levels, order }) {
    const N = buildTree(levels), visited = [], seq = new Map(), stack = [];
    const frame = (at, say, cur, vars = {}) => {
      const edge = {};
      for (let k = 0; k + 1 < stack.length; k++) edge[`${stack[k].id}-${stack[k + 1].id}`] = 'cur';
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: { cur: cur ? [cur] : [], done: [...seq.keys()], cmp: stack.map(s => s.id).filter(id => id !== cur && !seq.has(id)) },
        edge,
        note: Object.fromEntries([...seq].map(([id, k]) => [id, '#' + k])),
        stack: stack.map((s, k) => ({ id: s.id, label: `walk(${s.label})`, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
        lists: [{ title: `visit order (${NAME[order]})`, items: visited.map((v, k) => ({ id: k, label: v, cls: 'done' })) }],
        vars: { node: cur ? N.get(cur).label : '-', visited: visited.length, ...vars },
      };
    };
    const visit = id => { visited.push(N.get(id).label); seq.set(id, visited.length); };
    const walk = function* (id) {
      const n = N.get(id);
      stack.push({ id, label: n.label });
      yield frame('enter', `Call walk(${n.label}). The node exists, so it does its three steps.`, id);
      if (order === 'pre') {
        visit(id);
        yield frame('pre', `Preorder: record ${n.label} before its children.`, id);
      }
      if (n.left) yield* walk(n.left);
      if (order === 'in') {
        visit(id);
        yield frame('in', `Inorder: record ${n.label} after the left subtree and before the right one.`, id);
      }
      if (n.right) yield* walk(n.right);
      if (order === 'post') {
        visit(id);
        yield frame('post', `Postorder: record ${n.label} last, after both of its subtrees.`, id);
      }
      stack.pop();
    };
    yield* walk('n0');
    yield { ...frame('enter', `Done. ${NAME[order]} order: ${visited.join(', ')}.`, null), result: [...visited] };
  },
  test({ levels, order }, frames) {
    const last = frames[frames.length - 1];
    const at = i => (i < levels.length ? levels[i] : null);
    const want = [];
    const rec = i => {
      const v = at(i);
      if (v === null || v === undefined) return;
      if (order === 'pre') want.push(v);
      rec(2 * i + 1);
      if (order === 'in') want.push(v);
      rec(2 * i + 2);
      if (order === 'post') want.push(v);
    };
    rec(0);
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `visit order ${last.result} should be ${want}`;
  },
};
