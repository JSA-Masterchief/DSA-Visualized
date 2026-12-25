// AVL tree insertion: insert like a BST, then walk back up updating heights. Where a node's balance factor
// (left height - right height) reaches ±2, one or two rotations restore balance, keeping the height O(log n).
export default {
  viz: 'tree',
  input: { kind: 'array', value: [30, 20, 10, 25, 40, 50, 22, 5], size: [1, 15], range: [1, 99],
    presets: { 'Ascending (would be a list in a plain BST)': [1, 2, 3, 4, 5, 6, 7], 'Left-right case': [30, 10, 20], 'Right-left case': [10, 30, 20] },
    random: (n, rnd) => { const s = new Set(); while (s.size < n) s.add(rnd(1, 99)); return [...s]; } },
  legend: [{ cls: 'cmp', label: 'comparing' }, { cls: 'cur', label: 'just inserted' }, { cls: 'bad', label: 'out of balance' }, { cls: 'done', label: 'rotated into place' }],
  code: {
    cpp: `
Node* insert(Node* n, int key) {
  if (!n) return new Node(key);                     // @place
  if (key < n->key) n->left = insert(n->left, key); // @compare
  else if (key > n->key) n->right = insert(n->right, key);
  else return n;                                    // @dup
  n->height = 1 + max(h(n->left), h(n->right));     // @height
  int bal = h(n->left) - h(n->right);               // @balance
  if (bal > 1 && key < n->left->key) return rotateRight(n);          // @LL
  if (bal < -1 && key > n->right->key) return rotateLeft(n);         // @RR
  if (bal > 1) { n->left = rotateLeft(n->left); return rotateRight(n); }    // @LR
  if (bal < -1) { n->right = rotateRight(n->right); return rotateLeft(n); } // @RL
  return n;
}`,
    py: `
def insert(n, key):
    if n is None:                                   # @place
        return Node(key)
    if key < n.key:                                 # @compare
        n.left = insert(n.left, key)
    elif key > n.key:
        n.right = insert(n.right, key)
    else:                                           # @dup
        return n
    n.height = 1 + max(h(n.left), h(n.right))       # @height
    bal = h(n.left) - h(n.right)                    # @balance
    if bal > 1 and key < n.left.key:                # @LL
        return rotate_right(n)
    if bal < -1 and key > n.right.key:              # @RR
        return rotate_left(n)
    if bal > 1:                                     # @LR
        n.left = rotate_left(n.left); return rotate_right(n)
    if bal < -1:                                    # @RL
        n.right = rotate_right(n.right); return rotate_left(n)
    return n`,
    js: `
function insert(n, key) {
  if (!n) return new Node(key);                     // @place
  if (key < n.key) n.left = insert(n.left, key);    // @compare
  else if (key > n.key) n.right = insert(n.right, key);
  else return n;                                    // @dup
  n.height = 1 + Math.max(h(n.left), h(n.right));   // @height
  const bal = h(n.left) - h(n.right);               // @balance
  if (bal > 1 && key < n.left.key) return rotateRight(n);           // @LL
  if (bal < -1 && key > n.right.key) return rotateLeft(n);          // @RR
  if (bal > 1) { n.left = rotateLeft(n.left); return rotateRight(n); }     // @LR
  if (bal < -1) { n.right = rotateRight(n.right); return rotateLeft(n); }  // @RL
  return n;
}`,
  },
  *run(keys) {
    const N = new Map();                     // id -> { key, left, right, height }
    let root = null, rotations = 0;
    const h = id => (id === null ? 0 : N.get(id).height);
    const bal = id => h(N.get(id).left) - h(N.get(id).right);
    const fix = id => { const n = N.get(id); n.height = 1 + Math.max(h(n.left), h(n.right)); };
    const snap = (at, say, mark = {}, ptr = {}) => ({
      at, say, root,
      nodes: [...N].map(([id, n]) => ({ id, label: n.key, left: n.left, right: n.right })),
      note: Object.fromEntries([...N.keys()].map(id => [id, (bal(id) > 0 ? '+' : '') + bal(id)])),
      mark, ptr, vars: { nodes: N.size, height: h(root), rotations },
    });
    const rotR = y => { const x = N.get(y).left; N.get(y).left = N.get(x).right; N.get(x).right = y; fix(y); fix(x); return x; };
    const rotL = x => { const y = N.get(x).right; N.get(x).right = N.get(y).left; N.get(y).left = x; fix(x); fix(y); return y; };
    function* ins(id, key, nid) {
      if (id === null) { N.set(nid, { key, left: null, right: null, height: 1 }); return nid; }
      const n = N.get(id);
      if (key === n.key) { yield snap('dup', `${key} is already in the tree. Nothing to insert.`, { cmp: [id] }); return id; }
      yield snap('compare', `${key} ${key < n.key ? '<' : '>'} ${n.key}: go ${key < n.key ? 'left' : 'right'}.`, { cmp: [id] }, { key: id });
      if (key < n.key) n.left = yield* ins(n.left, key, nid); else n.right = yield* ins(n.right, key, nid);
      fix(id);
      const b = bal(id);
      if (Math.abs(b) <= 1) return id;
      yield snap('balance', `${n.key} has balance ${b > 0 ? '+' : ''}${b}: one side is two levels taller. Rotate.`, { bad: [id], cur: [nid] });
      rotations++;
      if (b > 1 && key < N.get(n.left).key) { const r = rotR(id); yield snap('LL', `Left-left case: rotate ${n.key} right. ${N.get(r).key} moves up.`, { done: [r, id] }); return r; }
      if (b < -1 && key > N.get(n.right).key) { const r = rotL(id); yield snap('RR', `Right-right case: rotate ${n.key} left. ${N.get(r).key} moves up.`, { done: [r, id] }); return r; }
      if (b > 1) {
        const l = n.left; n.left = rotL(l);
        yield snap('LR', `Left-right case, step 1: rotate ${N.get(l).key} left so the long side is outside.`, { done: [n.left, l], bad: [id] });
        const r = rotR(id); rotations++;
        yield snap('LR', `Step 2: rotate ${n.key} right. ${N.get(r).key} becomes the subtree root.`, { done: [r, id] });
        return r;
      }
      const rr = n.right; n.right = rotR(rr);
      yield snap('RL', `Right-left case, step 1: rotate ${N.get(rr).key} right so the long side is outside.`, { done: [n.right, rr], bad: [id] });
      const r = rotL(id); rotations++;
      yield snap('RL', `Step 2: rotate ${n.key} left. ${N.get(r).key} becomes the subtree root.`, { done: [r, id] });
      return r;
    }
    let nid = 0;
    for (const key of keys) {
      const id = 'k' + nid++;
      yield snap('compare', `Insert ${key}.`, {}, {});
      const before = N.size;
      root = yield* ins(root, key, id);
      if (N.size > before) yield snap('place', `${key} is in place. Every node's balance is between -1 and +1.`, { cur: [id] });
    }
    yield snap('height', `${N.size} keys, height ${h(root)}. A plain BST of the same keys could be up to ${N.size} levels tall.`, {});
  },
  test(keys, frames) {
    const last = frames[frames.length - 1], by = new Map(last.nodes.map(n => [n.id, n]));
    const inorder = [], hgt = id => { if (id === null || id === undefined) return 0; const n = by.get(id); const l = hgt(n.left), r = hgt(n.right); if (Math.abs(l - r) > 1) throw new Error('unbalanced at ' + n.label); return 1 + Math.max(l, r); };
    const walk = id => { if (id === null || id === undefined) return; const n = by.get(id); walk(n.left); inorder.push(n.label); walk(n.right); };
    try { hgt(last.root); } catch (e) { return e.message; }
    walk(last.root);
    const want = [...new Set(keys)].sort((a, b) => a - b);
    if (JSON.stringify(inorder) !== JSON.stringify(want)) return 'inorder is not the sorted keys';
  },
};
