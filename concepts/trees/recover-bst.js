// Recover a BST in which two nodes were swapped by mistake. An inorder walk of a correct BST gives an increasing list,
// so the two swapped values show up as places where a value is smaller than the one before it. The first place
// gives the first wrong node (the earlier, larger value); the last place gives the second wrong node. Swapping
// their values back fixes the tree. The shape never changes, only two values move.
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

// A BST built by inserting the keys in the given order, written out level by level (null for a missing child).
function levelsOf(keys) {
  let root = null;
  for (const v of keys) {
    const node = { v, l: null, r: null };
    if (root === null) { root = node; continue; }
    let c = root;
    for (;;) {
      const side = v < c.v ? 'l' : 'r';
      if (c[side] === null) { c[side] = node; break; }
      c = c[side];
    }
  }
  const out = [], q = [root];
  for (let h = 0; h < q.length; h++) {
    const x = q[h];
    if (x === null) { out.push(null); continue; }
    out.push(x.v);
    q.push(x.l, x.r);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

const nodesOf = N => [...N].map(([id, n]) => ({ id, label: n.label, left: n.left, right: n.right }));

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [4, 3, 10, 1, 6, null, 14, null, null, 8, 7, 13, null],
    parse: text => {
      const parts = text.split(',').map(s => s.trim()).filter(s => s !== '');
      if (!parts.length) throw new Error('Write the tree level by level, with null for a missing child: 1, 3, null, null, 2');
      const vals = parts.map(s => (/^null$/i.test(s) ? null : Number(s)));
      if (vals.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use whole numbers and null, like 1, 3, null, null, 2.');
      if (vals[0] === null) throw new Error('The first entry is the root, so it cannot be null.');
      const real = vals.filter(v => v !== null);
      if (real.length > 15) throw new Error('Keep it to 15 nodes or fewer.');
      if (new Set(real).size !== real.length) throw new Error('The values must be different.');
      return vals;
    },
    format: v => v.map(x => (x === null ? 'null' : String(x))).join(', '),
    random: (n, rnd) => {
      // a random BST with two values swapped
      const s = new Set(), want = rnd(5, 9);
      while (s.size < want) s.add(rnd(1, 50));
      const vals = levelsOf([...s]);
      const idx = vals.map((v, i) => (v !== null ? i : -1)).filter(i => i >= 0);
      const a = idx[rnd(0, idx.length - 1)];
      let b;
      do { b = idx[rnd(0, idx.length - 1)]; } while (b === a);
      [vals[a], vals[b]] = [vals[b], vals[a]];
      return vals;
    },
    presets: {
      'Two neighbours swapped: one violation': [1, 2, 3],
      'The small classic: a 3-node tree': [1, 3, null, null, 2],
      'Already a valid tree: nothing to fix': [4, 2, 6, 1, 3, 5, 7],
    },
  },
  legend: [
    { cls: 'cur', label: 'being visited' }, { cls: 'cmp', label: 'the value before it' },
    { cls: 'bad', label: 'out of order (suspects)' }, { cls: 'visited', label: 'visited in order' },
    { cls: 'done', label: 'swapped back' },
  ],
  code: {
    cpp: `
struct TreeNode { int val; TreeNode* left; TreeNode* right; };

TreeNode *first = nullptr, *second = nullptr, *prev = nullptr;   // @start

void inorder(TreeNode* node) {
  if (!node) return;
  inorder(node->left);
  if (prev && prev->val > node->val) {                           // @visit
    if (!first) first = prev;                                    // @first
    second = node;                                               // @second
  }
  prev = node;
  inorder(node->right);
}

void recoverTree(TreeNode* root) {
  inorder(root);
  if (first && second) swap(first->val, second->val);            // @swap
}`,
    py: `
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def recover_tree(root):
    first = second = prev = None                                 # @start

    def inorder(node):
        nonlocal first, second, prev
        if node is None:
            return
        inorder(node.left)
        if prev and prev.val > node.val:                         # @visit
            if first is None:
                first = prev                                     # @first
            second = node                                        # @second
        prev = node
        inorder(node.right)

    inorder(root)
    if first and second:
        first.val, second.val = second.val, first.val            # @swap`,
    js: `
function recoverTree(root) {
  let first = null, second = null, prev = null;                  // @start
  function inorder(node) {
    if (!node) return;
    inorder(node.left);
    if (prev && prev.val > node.val) {                           // @visit
      if (!first) first = prev;                                  // @first
      second = node;                                             // @second
    }
    prev = node;
    inorder(node.right);
  }
  inorder(root);
  if (first && second) [first.val, second.val] = [second.val, first.val]; // @swap
}`,
  },
  *run(vals) {
    const { N, root } = fromLevels(vals);
    let prev = null, first = null, second = null;
    let seq = [];                 // { id, label } in order, as visited
    const visited = [];
    const badIds = () => [first, second].filter(x => x !== null);
    const snap = (at, say, o = {}) => {
      const bad = badIds();
      return {
        at, say, root, nodes: nodesOf(N),
        mark: {
          cur: o.cur ? [o.cur] : [],
          cmp: prev !== null && prev !== o.cur && !bad.includes(prev) ? [prev] : [],
          bad: bad.filter(id => id !== o.cur),
          visited: visited.filter(id => id !== o.cur && !bad.includes(id)),
          done: o.done || [],
        },
        lists: [{ title: 'values in order so far', items: seq.map((x, k) => ({ id: 's' + k, label: x.label, cls: bad.includes(x.id) ? 'bad' : 'visited' })) }],
        vars: {
          prev: prev !== null ? N.get(prev).label : '-',
          first: first !== null ? N.get(first).label : '-',
          second: second !== null ? N.get(second).label : '-',
        },
      };
    };
    function* walk(id) {
      if (id === null) return;
      const n = N.get(id);
      yield* walk(n.left);
      if (prev !== null && N.get(prev).label > n.label) {
        if (first === null) {
          first = prev;
          second = id;
          yield snap('first', `${N.get(prev).label} > ${n.label}: out of order. ${N.get(prev).label} is the first suspect, and ${n.label} is the second for now.`, { cur: id });
        } else {
          second = id;
          yield snap('second', `${N.get(prev).label} > ${n.label}: out of order again. ${n.label} is now the second suspect.`, { cur: id });
        }
      } else {
        yield snap('visit', `Visit ${n.label}. ${prev !== null ? `${N.get(prev).label} < ${n.label}, so the order holds here.` : 'It is the first value in order.'}`, { cur: id });
      }
      visited.push(id);
      seq.push({ id, label: n.label });
      prev = id;
      yield* walk(n.right);
    }
    yield snap('start', 'Walk the tree in order (left, node, right). In a correct BST the values rise. Watch for a value smaller than the one before it.');
    yield* walk(root);
    if (first !== null) {
      const f = first, s = second;
      const a = N.get(f), b = N.get(s);
      const x = a.label, y = b.label;
      a.label = y;
      b.label = x;
      first = second = null;
      seq = visited.map(id => ({ id, label: N.get(id).label }));
      yield snap('swap', `Swap ${x} and ${y} back. Read in order, the values are now sorted.`, { done: [f, s] });
    } else {
      yield snap('swap', 'No value is out of order, so the tree is already a valid BST and nothing is swapped.');
    }
  },
  test(vals, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const out = [];
    const walk = id => { if (id === null || id === undefined) return; const n = by.get(id); walk(n.left); out.push(n.label); walk(n.right); };
    walk(last.root);
    const want = vals.filter(v => v !== null).sort((a, b) => a - b);
    if (JSON.stringify(out) !== JSON.stringify(want)) return `in order after recovery: ${out.join(', ')}`;
  },
};
