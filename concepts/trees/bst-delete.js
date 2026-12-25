// Deleting from a binary search tree has three cases. A leaf is simply removed. A node with one child is replaced
// by that child. A node with two children takes the value of its inorder successor (the smallest key in its right
// subtree), and the successor's old node, which has no left child, is removed the same simple way.
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [50, 30, 70, 20, 40, 60, 80], del: 30 },
    parse: text => {
      const m = text.match(/^(.*)\|\s*delete\s+(-?\d+)\s*$/i);
      if (!m) throw new Error('Write the keys, then | delete and the key to remove, like 50, 30, 70 | delete 30');
      const keys = m[1].split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 50, 30, 70.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      return { keys, del: Number(m[2]) };
    },
    format: v => v.keys.join(', ') + ' | delete ' + v.del,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(7, 11);
      while (s.size < want) s.add(rnd(1, 99));
      const keys = [...s];
      return { keys, del: Math.random() < 0.85 ? keys[rnd(0, keys.length - 1)] : rnd(1, 99) };
    },
    presets: {
      'A leaf (no children)': { keys: [50, 30, 70, 20, 40, 60, 80], del: 20 },
      'A node with one child': { keys: [50, 30, 70, 20, 60, 80], del: 30 },
      'Two children, successor deep to the right': { keys: [50, 30, 80, 20, 40, 70, 90, 60, 75], del: 50 },
    },
  },
  legend: [
    { cls: 'cmp', label: 'on the path' }, { cls: 'cur', label: 'being looked at' },
    { cls: 'bad', label: 'going away' }, { cls: 'done', label: 'just moved or settled' },
  ],
  code: {
    cpp: `
struct Node { int key; Node* left; Node* right; };

Node* remove(Node* root, int key) {                                   // @start
  if (!root) return nullptr;                                          // @missing
  if (key < root->key) root->left = remove(root->left, key);          // @compare
  else if (key > root->key) root->right = remove(root->right, key);   // @compare
  else if (!root->left && !root->right) {                             // @found, leaf
    delete root;
    return nullptr;
  } else if (!root->left || !root->right) {                           // @one
    Node* child = root->left ? root->left : root->right;
    delete root;
    return child;
  } else {                                                            // @two
    Node* s = root->right;
    while (s->left) s = s->left;                                      // @successor
    root->key = s->key;                                               // @replace
    root->right = remove(root->right, s->key);                        // @cut
  }
  return root;                                                        // @end
}`,
    py: `
class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def remove(root, key):                                                # @start
    if root is None:                                                  # @missing
        return None
    if key < root.key:
        root.left = remove(root.left, key)                            # @compare
    elif key > root.key:
        root.right = remove(root.right, key)                          # @compare
    elif root.left is None and root.right is None:                    # @found, leaf
        return None
    elif root.left is None or root.right is None:                     # @one
        return root.left or root.right
    else:                                                             # @two
        s = root.right
        while s.left is not None:                                     # @successor
            s = s.left
        root.key = s.key                                              # @replace
        root.right = remove(root.right, s.key)                        # @cut
    return root                                                       # @end`,
    js: `
class Node { constructor(key) { this.key = key; this.left = null; this.right = null; } }

function remove(root, key) {                                          // @start
  if (!root) return null;                                             // @missing
  if (key < root.key) root.left = remove(root.left, key);             // @compare
  else if (key > root.key) root.right = remove(root.right, key);      // @compare
  else if (!root.left && !root.right) return null;                    // @found, leaf
  else if (!root.left || !root.right) return root.left || root.right; // @one
  else {                                                              // @two
    let s = root.right;
    while (s.left) s = s.left;                                        // @successor
    root.key = s.key;                                                 // @replace
    root.right = remove(root.right, s.key);                           // @cut
  }
  return root;                                                        // @end
}`,
  },
  *run({ keys, del }) {
    const N = new Map();
    let root = null, seq = 0;
    const newNode = key => { const id = 'k' + seq++; N.set(id, { key, left: null, right: null }); return id; };
    for (const key of keys) {
      if (root === null) { root = newNode(key); continue; }
      let cur = root;
      for (;;) {
        const n = N.get(cur);
        if (key === n.key) break;
        const side = key < n.key ? 'left' : 'right';
        if (n[side] === null) { n[side] = newNode(key); break; }
        cur = n[side];
      }
    }
    const snap = (at, say, o = {}) => ({
      at, say, root,
      nodes: [...N].map(([id, n]) => ({ id, label: n.key, left: n.left, right: n.right })),
      mark: { cur: [...(o.cur || [])], cmp: [...(o.cmp || [])], bad: [...(o.bad || [])], done: [...(o.done || [])] },
      vars: { delete: del, ...o.vars },
      ...(o.result !== undefined ? { result: o.result } : {}),
    });
    const inorder = () => {
      const out = [];
      const go = id => { if (id === null) return; const n = N.get(id); go(n.left); out.push(n.key); go(n.right); };
      go(root);
      return out;
    };
    yield snap('start', `Delete ${del}. Walk down from the root to find it.`);
    let cur = root, target = null;
    const path = [];
    while (cur !== null) {
      const n = N.get(cur);
      if (del === n.key) { target = cur; break; }
      const side = del < n.key ? 'left' : 'right';
      yield snap('compare', `${del} ${del < n.key ? '<' : '>'} ${n.key}: go ${side}.`, { cur: [cur], cmp: path });
      path.push(cur);
      cur = n[side];
    }
    if (target === null) {
      yield snap('missing', `${del} is not in the tree, so there is nothing to delete.`, { cmp: path });
    } else {
      const T = N.get(target), P = path.length ? path[path.length - 1] : null;
      const relinkTo = child => {
        if (P === null) root = child;
        else { const p = N.get(P); if (p.left === target) p.left = child; else p.right = child; }
      };
      yield snap('found', `${del} is here. Count its children to pick the case.`, { cur: [target], cmp: path });
      const kids = (T.left !== null) + (T.right !== null);
      if (kids === 0) {
        yield snap('leaf', `${del} has no children. It can simply go.`, { bad: [target], cmp: path });
        relinkTo(null);
        yield snap('leaf', `Its parent no longer points to it. The tree is still in order.`, { cmp: path });
      } else if (kids === 1) {
        const c = T.left !== null ? T.left : T.right;
        yield snap('one', `${del} has one child, ${N.get(c).key}. That child will take its place.`, { bad: [target], cur: [c], cmp: path });
        relinkTo(c);
        yield snap('one', `${N.get(c).key} glides up into ${del}'s spot, and ${del} is gone.`, { done: [c], cmp: path });
      } else {
        yield snap('two', `${del} has two children. Its inorder successor, the smallest key to its right, will take its place.`, { cur: [target], cmp: path });
        let s = T.right, sp = target;
        yield snap('successor', `Start at the right child, ${N.get(s).key}.`, { cur: [s], cmp: [...path, target] });
        while (N.get(s).left !== null) {
          sp = s;
          s = N.get(s).left;
          yield snap('successor', `${N.get(s).key} is smaller, so keep going left.`, { cur: [s], cmp: [...path, target, sp] });
        }
        const S = N.get(s);
        yield snap('successor', `${S.key} has no left child, so ${S.key} is the successor.`, { cur: [s], cmp: [...path, target] });
        T.key = S.key;
        yield snap('replace', `${S.key} is copied up into ${del}'s spot. The old ${S.key} lower down is now a duplicate to remove.`, { cur: [target], bad: [s], cmp: path });
        if (sp === target) T.right = S.right; else N.get(sp).left = S.right;
        yield snap('cut', `Remove the old ${S.key}. Its right child, if it has one, glides up into its place.`, { done: [target], cmp: path });
      }
    }
    const left = inorder();
    yield snap('end', `Done. In order, the keys are ${left.join(', ')}.`, { result: left });
  },
  test({ keys, del }, frames) {
    const last = frames[frames.length - 1];
    const want = [...new Set(keys)].filter(k => k !== del).sort((a, b) => a - b);
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `left in order ${last.result}, should be ${want}`;
  },
};
