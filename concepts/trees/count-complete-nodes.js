// Count the nodes of a complete binary tree (every level full except possibly the last, which fills from the left).
// Walk the left edge and the right edge of a subtree. If they reach the same depth, the subtree is perfect, so it
// has 2^h - 1 nodes and no need to look inside. If they differ, the subtree is not perfect: count the left and the
// right subtree the same way, then add the root. Each level of recursion skips a whole perfect subtree, so the
// work is about log^2 n, not n.
// A complete tree has no gaps, so the input is the list of values in level order, with no null.

function parseComplete(text) {
  if (/null/i.test(text)) throw new Error('A complete tree has no gaps: list the values only, like 1, 2, 3, 4, 5, 6.');
  const L = text.split(',').map(s => s.trim()).filter(s => s !== '').map(Number);
  if (!L.length) throw new Error('Type at least one value.');
  if (L.some(v => !Number.isFinite(v))) throw new Error('Use numbers, like 1, 2, 3, 4, 5, 6.');
  if (L.length > 15) throw new Error('Keep the tree to 15 nodes or fewer.');
  return L;
}

function buildTree(levels) {
  const N = new Map();
  const kid = k => (k < levels.length ? 'n' + k : null);
  levels.forEach((v, i) => {
    N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) });
  });
  return N;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    parse: parseComplete,
    format: L => L.join(', '),
    random: (n, rnd) => Array.from({ length: rnd(1, 15) }, () => rnd(1, 99)),
    presets: {
      'Perfect tree of 15: one formula at the root': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      'Six nodes: the bottom level is partly filled': [1, 2, 3, 4, 5, 6],
      'A single node: a perfect tree of one level': [9],
    },
  },
  legend: [
    { cls: 'cur', label: 'subtree being counted' }, { cls: 'cmp', label: 'left edge' },
    { cls: 'frontier', label: 'right edge' }, { cls: 'done', label: 'counted by 2^h - 1' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

int countNodes(Node* root) {                            // @start
  if (!root) return 0;
  int lh = 0, rh = 0;
  for (Node* l = root; l; l = l->left) lh++;            // @left-height
  for (Node* r = root; r; r = r->right) rh++;           // @right-height
  if (lh == rh) return (1 << lh) - 1;                   // @formula
  return 1 + countNodes(root->left) + countNodes(root->right);   // @recurse
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def count_nodes(root):                                  # @start
    if root is None: return 0
    lh, rh = 0, 0
    l = root
    while l:                                            # @left-height
        lh += 1
        l = l.left
    r = root
    while r:                                            # @right-height
        rh += 1
        r = r.right
    if lh == rh: return (1 << lh) - 1                   # @formula
    return 1 + count_nodes(root.left) + count_nodes(root.right)   # @recurse`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function countNodes(root) {                             // @start
  if (!root) return 0;
  let lh = 0, rh = 0;
  for (let l = root; l; l = l.left) lh++;               // @left-height
  for (let r = root; r; r = r.right) rh++;              // @right-height
  if (lh === rh) return (1 << lh) - 1;                  // @formula
  return 1 + countNodes(root.left) + countNodes(root.right);     // @recurse
}`,
  },
  *run(levels) {
    const N = buildTree(levels), calls = [], formulaNodes = [];
    let byFormula = 0, spine = null, heights = null;
    const sub = id => (id ? [id, ...sub(N.get(id).left), ...sub(N.get(id).right)] : []);
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: {
        cur: cur ? [cur] : [],
        cmp: cur && spine ? spine.l.filter(x => x !== cur) : [],
        frontier: cur && spine ? spine.r.filter(x => x !== cur && !spine.l.includes(x)) : [],
        done: [...formulaNodes],
      },
      note: cur && heights ? { [cur]: `left ${heights.lh}, right ${heights.rh}` } : {},
      stack: calls.map((id, k) => ({ id: 's' + id, label: `count(${N.get(id).label})`, cls: k === calls.length - 1 ? 'cur' : 'cmp' })),
      vars: { calls: calls.length, byFormula, ...vars },
    });
    const count = function* (id) {
      if (!id) return 0;
      calls.push(id);
      const n = N.get(id), ls = [], rs = [];
      for (let x = id; x; x = N.get(x).left) ls.push(x);
      for (let x = id; x; x = N.get(x).right) rs.push(x);
      const lh = ls.length, rh = rs.length;
      spine = { l: ls, r: rs }; heights = { lh, rh };
      yield frame(['left-height', 'right-height'], `Subtree at ${n.label}: its left edge has ${lh} level${lh > 1 ? 's' : ''}, its right edge ${rh}.`, id);
      if (lh === rh) {
        const c = 2 ** lh - 1;
        formulaNodes.push(...sub(id));
        byFormula += c;
        spine = null; heights = null;
        yield frame('formula', `Both edges reach ${lh} level${lh > 1 ? 's' : ''}, so this subtree is perfect: 2^${lh} - 1 = ${c} nodes. No need to look inside.`, null);
        calls.pop();
        return c;
      }
      yield frame('recurse', `The edges differ (${lh} and ${rh}), so this subtree is not perfect. Count its left and right subtrees, then add ${n.label}.`, id);
      const a = yield* count(n.left);
      const b = yield* count(n.right);
      spine = null; heights = null;
      calls.pop();
      return 1 + a + b;
    };
    const total = yield* count('n0');
    yield {
      ...frame('start', `Done: ${total} nodes. ${byFormula} of them were counted by the 2^h - 1 formula, and the rest by recursion.`, null),
      result: { total, byFormula },
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    if (last.result.total !== levels.length) return `count ${last.result.total} should be ${levels.length}`;
  },
};
