// Morris inorder traversal: visit the nodes in inorder without a stack and without recursion. The empty right link of
// each node's inorder predecessor is borrowed as a thread back up to the node. When the walk comes back down that
// thread it removes the thread, so the tree is left exactly as it was. The threads are drawn as dashed links to a
// small stub labelled with the node they point back to, because the tree viz draws only real left and right links.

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

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [4, 2, 6, 1, 3, null, 7],
    parse: text => parseLevels(text.trim()),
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
      'A left-leaning chain: the threads do all the work': [3, 2, null, 1],
      'A full tree of 7 nodes': [4, 2, 6, 1, 3, 5, 7],
      'A single node: no thread is needed': [5],
    },
  },
  legend: [
    { cls: 'cur', label: 'current node' }, { cls: 'cmp', label: 'predecessor being searched' },
    { cls: 'done', label: 'visited in order' }, { cls: 'frontier', label: 'thread stub (a dashed link back up)' },
  ],
  code: {
    cpp: `
vector<int> morrisInorder(Node* root) {
  vector<int> out;
  Node* curr = root;                                     // @start
  while (curr) {                                         // @loop
    if (!curr->left) {                                   // @noleft
      out.push_back(curr->val);                          // @visit
      curr = curr->right;                                // @next
    } else {
      Node* prev = curr->left;                           // @pred
      while (prev->right && prev->right != curr)         // @walk
        prev = prev->right;
      if (!prev->right) {                                // @make
        prev->right = curr;                              // @thread
        curr = curr->left;                               // @down
      } else {
        prev->right = nullptr;                           // @unthread
        out.push_back(curr->val);                        // @visit
        curr = curr->right;                              // @next
      }
    }
  }
  return out;                                            // @end
}`,
    py: `
def morris_inorder(root):
    out = []
    curr = root                                          # @start
    while curr:                                          # @loop
        if curr.left is None:                            # @noleft
            out.append(curr.val)                         # @visit
            curr = curr.right                            # @next
        else:
            prev = curr.left                             # @pred
            while prev.right and prev.right is not curr: # @walk
                prev = prev.right
            if prev.right is None:                       # @make
                prev.right = curr                        # @thread
                curr = curr.left                         # @down
            else:
                prev.right = None                        # @unthread
                out.append(curr.val)                     # @visit
                curr = curr.right                        # @next
    return out                                           # @end`,
    js: `
function morrisInorder(root) {
  const out = [];
  let curr = root;                                       // @start
  while (curr) {                                         // @loop
    if (!curr.left) {                                    // @noleft
      out.push(curr.val);                                // @visit
      curr = curr.right;                                 // @next
    } else {
      let prev = curr.left;                              // @pred
      while (prev.right && prev.right !== curr) prev = prev.right;   // @walk
      if (!prev.right) {                                 // @make
        prev.right = curr;                               // @thread
        curr = curr.left;                                // @down
      } else {
        prev.right = null;                               // @unthread
        out.push(curr.val);                              // @visit
        curr = curr.right;                               // @next
      }
    }
  }
  return out;                                            // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const label = id => N.get(id).label;
    const thr = new Map();               // predecessor id -> the node its thread points back to
    const rightOf = id => (thr.has(id) ? thr.get(id) : N.get(id).right);
    const order = new Map(), out = [];   // visited id -> visit number; the values in visit order
    const visit = id => { out.push(label(id)); order.set(id, out.length); };
    const frame = (at, say, o = {}) => {
      // a thread is drawn as a stub node under its predecessor, joined by a dashed link
      const nodes = [...N.values()].map(n => ({ id: n.id, label: n.label, left: n.left, right: thr.has(n.id) ? 'g' + n.id : n.right }));
      for (const [p, t] of thr) nodes.push({ id: 'g' + p, label: '↪' + label(t) });
      const edge = {}, elabel = {};
      for (const p of thr.keys()) { edge[`${p}-g${p}`] = 'relax'; elabel[`${p}-g${p}`] = 'thread'; }
      const ptr = {};
      if (o.curr) ptr.curr = o.curr;
      if (o.prev) ptr.prev = o.prev;
      return {
        at, say, root: 'n0', nodes, edge, elabel, ptr,
        mark: {
          cur: o.curr ? [o.curr] : [],
          cmp: o.prev ? [o.prev] : [],
          done: [...order.keys()].filter(id => id !== o.curr),
          frontier: [...thr.keys()].map(p => 'g' + p),
        },
        note: Object.fromEntries([...order].map(([id, k]) => [id, '#' + k])),
        lists: [{ title: 'inorder so far', items: out.map((v, k) => ({ id: k, label: v, cls: 'done' })) }],
        vars: { threads: thr.size, visited: out.length },
      };
    };
    yield frame('start', 'Start at the root. No stack is needed: the empty right links will carry the way back up.', { curr: 'n0' });
    let curr = 'n0';
    while (curr !== null) {
      const c = N.get(curr);
      if (c.left === null) {
        visit(curr);
        const nxt = rightOf(curr);
        yield frame(['visit', 'next'], `${c.label} has no left child: visit ${c.label}, then move ${nxt === null ? 'on, the walk is over' : 'to ' + label(nxt)}.`, { curr });
        curr = nxt;
      } else {
        let prev = c.left;
        yield frame('pred', `${c.label} has a left subtree. Its predecessor is the rightmost node there: start at ${label(prev)}.`, { curr, prev });
        while (rightOf(prev) !== null && rightOf(prev) !== curr) {
          prev = rightOf(prev);
          yield frame('walk', `Follow the right link to ${label(prev)}.`, { curr, prev });
        }
        if (rightOf(prev) === null) {
          thr.set(prev, curr);
          yield frame(['make', 'thread'], `${label(prev)} has no right link. Point it at ${c.label}: a thread back up. Then go left to ${label(c.left)}.`, { curr, prev });
          curr = c.left;
        } else {
          thr.delete(prev);
          visit(curr);
          yield frame(['unthread', 'visit'], `${label(prev)} already points back to ${c.label}. Remove the thread, visit ${c.label}, then move right.`, { curr });
          curr = rightOf(curr);
        }
      }
    }
    yield { ...frame('end', `Inorder: ${out.join(', ')}. No stack was used, and every thread was removed.`, {}), result: out.slice() };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: a recursive inorder walk on the array
    const want = [];
    const walk = i => {
      if (i >= levels.length || levels[i] === null) return;
      walk(2 * i + 1);
      want.push(levels[i]);
      walk(2 * i + 2);
    };
    walk(0);
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `inorder ${JSON.stringify(last.result)} should be ${JSON.stringify(want)}`;
    if (last.nodes.some(n => n.id.startsWith('g'))) return 'a thread was left in the tree at the end';
  },
};
