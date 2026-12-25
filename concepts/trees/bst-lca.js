// Lowest common ancestor in a BST. The ordering says where to go: let lo and hi be the smaller and the larger of the
// two keys. If hi is below the node, both keys lie on the left; if lo is above the node, both lie on the right. The
// first node that sits between them (or equals one of them) is the split point, and it is the lowest common ancestor.
// Only one path is walked, unlike the general binary tree version.
// Builds the tree by plain insertion; keys are distinct, so an id follows its key.
function build(keys) {
  const N = new Map();
  let root = null;
  for (const k of keys) {
    const id = 'n' + k;
    N.set(id, { key: k, left: null, right: null });
    if (root === null) { root = id; continue; }
    let cur = root;
    for (;;) {
      const n = N.get(cur), side = k < n.key ? 'left' : 'right';
      if (n[side] === null) { n[side] = id; break; }
      cur = n[side];
    }
  }
  return { N, root };
}

const nodesOf = N => [...N].map(([id, n]) => ({ id, label: n.key, left: n.left, right: n.right }));

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [50, 30, 70, 20, 40, 60, 80], a: 20, b: 40 },
    parse: text => {
      const m = text.match(/^(.*)\|\s*(-?\d+)\s*,\s*(-?\d+)\s*$/);
      if (!m) throw new Error('Write the keys, then | and two keys from the tree, like 50, 30, 70 | 20, 40');
      const keys = m[1].split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 50, 30, 70.');
      if (new Set(keys).size !== keys.length) throw new Error('The keys must be different.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      const a = Number(m[2]), b = Number(m[3]);
      if (!keys.includes(a) || !keys.includes(b)) throw new Error('Both keys must be in the tree.');
      return { keys, a, b };
    },
    format: v => v.keys.join(', ') + ' | ' + v.a + ', ' + v.b,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(6, 10);
      while (s.size < want) s.add(rnd(1, 99));
      const keys = [...s];
      return { keys, a: keys[rnd(0, keys.length - 1)], b: keys[rnd(0, keys.length - 1)] };
    },
    presets: {
      'Keys on opposite sides of the root': { keys: [50, 30, 70, 20, 40, 60, 80], a: 40, b: 60 },
      'One key is the ancestor of the other': { keys: [50, 30, 70, 20, 40, 60, 80], a: 30, b: 20 },
      'The same key twice': { keys: [50, 30, 70, 20, 40, 60, 80], a: 60, b: 60 },
    },
  },
  legend: [
    { cls: 'cur', label: 'where the walk is' }, { cls: 'cmp', label: 'passed on the way' },
    { cls: 'done', label: 'lowest common ancestor' },
  ],
  code: {
    cpp: `
struct Node { int key; Node* left; Node* right; };

// lo <= hi, and both keys are in the tree.
Node* lca(Node* root, int lo, int hi) {
  Node* cur = root;                                       // @start
  while (cur) {
    if (hi < cur->key) cur = cur->left;                   // @left
    else if (lo > cur->key) cur = cur->right;             // @right
    else return cur;                                      // @split
  }
  return nullptr;
}`,
    py: `
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def lca(root, lo, hi):
    cur = root                                            # @start
    while cur is not None:
        if hi < cur.key:
            cur = cur.left                                # @left
        elif lo > cur.key:
            cur = cur.right                               # @right
        else:
            return cur                                    # @split
    return None`,
    js: `
class Node {
  constructor(key, left = null, right = null) { this.key = key; this.left = left; this.right = right; }
}

// lo <= hi, and both keys are in the tree.
function lca(root, lo, hi) {
  let cur = root;                                         // @start
  while (cur) {
    if (hi < cur.key) cur = cur.left;                     // @left
    else if (lo > cur.key) cur = cur.right;               // @right
    else return cur;                                      // @split
  }
  return null;
}`,
  },
  *run({ keys, a, b }) {
    const { N, root } = build(keys);
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const loId = 'n' + lo, hiId = 'n' + hi;
    const path = [];
    const snap = (at, say, o = {}) => ({
      at, say, root, nodes: nodesOf(N),
      mark: { cur: o.cur ? [o.cur] : [], cmp: path.slice(), done: o.done ?? [] },
      ptr: { lo: loId, hi: hiId },
      vars: { lo, hi, node: o.node ?? '-' },
      ...(o.result !== undefined ? { result: o.result } : {}),
    });
    yield snap('start', `lo is ${lo} and hi is ${hi}. Start at the root ${N.get(root).key}.`, { cur: root, node: N.get(root).key });
    let cur = root;
    while (cur !== null) {
      const n = N.get(cur);
      if (hi < n.key) {
        yield snap('left', `${hi} < ${n.key}: both keys are smaller, so both lie on the left. Go left.`, { cur, node: n.key });
        path.push(cur);
        cur = n.left;
      } else if (lo > n.key) {
        yield snap('right', `${lo} > ${n.key}: both keys are larger, so both lie on the right. Go right.`, { cur, node: n.key });
        path.push(cur);
        cur = n.right;
      } else {
        const why = n.key === lo || n.key === hi
          ? `${n.key} is one of the two keys, so it is the ancestor of the other.`
          : `${lo} <= ${n.key} <= ${hi}: the two keys part here.`;
        yield snap('split', `${why} The lowest common ancestor is ${n.key}.`, { cur, done: [cur], node: n.key, result: n.key });
        return;
      }
    }
  },
  test({ keys, a, b }, frames) {
    const { N, root } = build(keys);
    const pathTo = x => {
      const p = [];
      let cur = root;
      while (cur !== null) {
        const n = N.get(cur);
        p.push(n.key);
        if (n.key === x) break;
        cur = x < n.key ? n.left : n.right;
      }
      return p;
    };
    const pa = pathTo(a), pb = pathTo(b);
    let want = null;
    for (let i = 0; i < Math.min(pa.length, pb.length) && pa[i] === pb[i]; i++) want = pa[i];
    const last = frames[frames.length - 1];
    if (last.result !== want) return `lowest common ancestor is ${last.result}, should be ${want}`;
  },
};
