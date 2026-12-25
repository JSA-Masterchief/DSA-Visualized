// Validate a binary search tree: every node must sit strictly between a lower and an upper bound. The root has no bounds.
// Going left passes the node's value down as the new upper bound; going right passes it as the new lower bound. A
// single node outside its bounds breaks the whole tree, even when it looks fine next to its own parent, so the walk
// stops at the first violation. The bounds are shown under each node as it is checked.

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 5, 1, 4, null, null, 3, 6.');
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
    kind: 'array', value: [5, 1, 4, null, null, 3, 6],
    parse: text => parseLevels(text.trim()),
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(3, 9);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'Valid: smaller on the left, bigger on the right': [2, 1, 3],
      'A deep value breaks the root\'s rule': [10, 5, 15, null, null, 6, 20],
      'Equal to an ancestor is not allowed': [5, 4, 6, null, null, 5, 7],
    },
  },
  legend: [
    { cls: 'cur', label: 'being checked' }, { cls: 'done', label: 'inside its bounds' },
    { cls: 'bad', label: 'outside its bounds' }, { cls: 'cmp', label: 'waiting on the call stack' },
  ],
  code: {
    cpp: `
bool check(Node* n, long lo, long hi) {                 // @enter
  if (!n) return true;                                  // @nil
  if (n->val <= lo || n->val >= hi) return false;       // @bounds
  return check(n->left, lo, n->val)                     // @left
      && check(n->right, n->val, hi);                   // @right
}

bool isValidBST(Node* root) {                           // @start
  return check(root, LONG_MIN, LONG_MAX);               // @end
}`,
    py: `
def check(n, lo, hi):                                   # @enter
    if n is None: return True                           # @nil
    if not (lo < n.val < hi): return False              # @bounds
    return check(n.left, lo, n.val) and check(n.right, n.val, hi)   # @left, right

def is_valid_bst(root):                                 # @start
    return check(root, float('-inf'), float('inf'))     # @end`,
    js: `
function check(n, lo, hi) {                             // @enter
  if (!n) return true;                                  // @nil
  if (!(lo < n.val && n.val < hi)) return false;        // @bounds
  return check(n.left, lo, n.val) && check(n.right, n.val, hi);   // @left, right
}

function isValidBST(root) {                             // @start
  return check(root, -Infinity, Infinity);              // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const fmt = v => (v === -Infinity ? '-∞' : v === Infinity ? '+∞' : String(v));
    const bounds = new Map();            // id -> [lo, hi] for every node checked
    const passed = new Set();
    let bad = null;
    const stack = [];
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { cur: cur ? [cur] : [], done: [...passed].filter(id => id !== cur), bad: bad ? [bad] : [] },
      note: Object.fromEntries([...bounds].map(([id, [lo, hi]]) => [id, `(${fmt(lo)}, ${fmt(hi)})`])),
      stack: stack.map((id, k) => ({ id, label: `check(${N.get(id).label})`, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
      vars,
    });
    function* check(id, lo, hi) {
      const n = N.get(id);
      bounds.set(id, [lo, hi]);
      stack.push(id);
      const range = { low: fmt(lo), high: fmt(hi) };
      yield frame('enter', `Check ${n.label}: it must be bigger than ${fmt(lo)} and smaller than ${fmt(hi)}.`, id, range);
      if (!(lo < n.label && n.label < hi)) {
        bad = id;
        yield frame('bounds', `${n.label} is not between ${fmt(lo)} and ${fmt(hi)}, so this is not a binary search tree.`, id, range);
        stack.pop();
        return false;
      }
      passed.add(id);
      yield frame('bounds', `${n.label} is in range. Its left subtree must stay below ${n.label}, its right subtree above it.`, id, range);
      if (n.left && !(yield* check(n.left, lo, n.label))) { stack.pop(); return false; }
      if (n.right && !(yield* check(n.right, n.label, hi))) { stack.pop(); return false; }
      stack.pop();
      return true;
    }
    yield frame('start', `Start at the root ${N.get('n0').label}. Nothing limits it, so its bounds are open on both sides.`, null);
    const valid = yield* check('n0', -Infinity, Infinity);
    yield {
      ...frame('end', valid
        ? 'Every node is inside its bounds: this is a valid binary search tree.'
        : `Not a binary search tree: ${N.get(bad).label} breaks its bounds.`, null),
      result: valid,
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: a binary search tree has a strictly increasing inorder walk
    const inorder = [];
    const walk = i => {
      if (i >= levels.length || levels[i] === null) return;
      walk(2 * i + 1);
      inorder.push(levels[i]);
      walk(2 * i + 2);
    };
    walk(0);
    const want = inorder.every((v, k) => k === 0 || inorder[k - 1] < v);
    if (last.result !== want) return `valid should be ${want}`;
  },
};
