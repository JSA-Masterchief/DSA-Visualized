// Symmetric tree: a tree is symmetric when its left subtree is a mirror image of its right subtree. The check walks
// two pointers down the tree at once: the left pointer goes left while the right pointer goes right (the outer
// pair), then left/right swap (the inner pair). The first pair that does not match stops the whole check.
// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 2, 2, 3, 4, 4, 3.');
  while (L.length && L[L.length - 1] === null) L.pop();
  if (!L.length || L[0] === null) throw new Error('The root (the first value) cannot be null.');
  if (L.length > 15) throw new Error('Keep the tree to 15 slots or fewer.');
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
    kind: 'array', value: [1, 2, 2, 3, 4, 4, 3],
    parse: parseLevels,
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 3)], len = rnd(3, 9);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.25 ? null : rnd(1, 3));
      return L;
    },
    presets: {
      'Same values, wrong shape: not symmetric': [1, 2, 2, null, 3, null, 3],
      'Matching values, mirror fails one level down': [1, 2, 2, 3, null, 3, null],
      'Only the outer pairs match: symmetric': [1, 2, 2, 3, null, null, 3],
    },
  },
  legend: [
    { cls: 'cur', label: 'pair being compared' }, { cls: 'cmp', label: 'waiting on the call stack' },
    { cls: 'done', label: 'pair matched' }, { cls: 'bad', label: 'mismatch' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

bool isMirror(Node* a, Node* b) {                       // @start
  if (!a && !b) return true;                            // @both-empty
  if (!a || !b) return false;                           // @one-empty
  if (a->val != b->val) return false;                   // @compare
  return isMirror(a->left, b->right)                    // @outer
      && isMirror(a->right, b->left);                   // @inner
}

bool isSymmetric(Node* root) {
  return !root || isMirror(root->left, root->right);    // @end
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def is_mirror(a, b):                                    # @start
    if a is None and b is None: return True             # @both-empty
    if a is None or b is None: return False             # @one-empty
    if a.val != b.val: return False                     # @compare
    return (is_mirror(a.left, b.right)                  # @outer
            and is_mirror(a.right, b.left))             # @inner

def is_symmetric(root):
    return root is None or is_mirror(root.left, root.right)   # @end`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function isMirror(a, b) {                               // @start
  if (!a && !b) return true;                            // @both-empty
  if (!a || !b) return false;                           // @one-empty
  if (a.val !== b.val) return false;                    // @compare
  return isMirror(a.left, b.right)                      // @outer
      && isMirror(a.right, b.left);                     // @inner
}

function isSymmetric(root) {
  return !root || isMirror(root.left, root.right);      // @end
}`,
  },
  *run(levels) {
    const N = buildTree(levels), done = new Set(), bad = new Set(), calls = [];   // calls: pairs on the call stack
    const L = id => (id ? N.get(id).label : 'null');
    let why = '';
    const frame = (at, say, pair = [null, null], vars = {}) => {
      const [pa, pb] = pair;
      const cur = [pa, pb].filter(Boolean);
      const inCalls = new Set(calls.flat().filter(Boolean));
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: { cur, done: [...done], bad: [...bad], cmp: [...inCalls].filter(id => !cur.includes(id) && !done.has(id)) },
        ptr: { ...(pa ? { left: pa } : {}), ...(pb ? { right: pb } : {}) },
        stack: calls.map((c, k) => ({ id: `${c[0] || '_'}|${c[1] || '_'}`, label: `(${L(c[0])}, ${L(c[1])})`, cls: k === calls.length - 1 ? 'cur' : 'cmp' })),
        vars: { pairs: calls.length, ...vars },
      };
    };
    const mirror = function* (a, b, at) {
      calls.push([a, b]);
      yield frame(at, `Compare ${L(a)} with ${L(b)}: a mirror pair must hold equal values.`, [a, b]);
      if (!a && !b) {
        yield frame('both-empty', 'Both sides are empty, so this pair matches.', [a, b]);
        calls.pop();
        return true;
      }
      if (!a || !b) {
        const x = a || b;
        bad.add(x);
        why = `${L(x)} has a child on one side and nothing on the other.`;
        yield frame('one-empty', `${L(a)} and ${L(b)}: one side is empty. Not a mirror.`, [a, b]);
        calls.pop();
        return false;
      }
      if (N.get(a).label !== N.get(b).label) {
        bad.add(a); bad.add(b);
        why = `${L(a)} and ${L(b)} differ.`;
        yield frame('compare', `${L(a)} and ${L(b)} differ, so the tree is not symmetric. Stop.`, [a, b]);
        calls.pop();
        return false;
      }
      yield frame('compare', `${L(a)} and ${L(b)} match. Check the outer pair, then the inner pair.`, [a, b]);
      const ok = (yield* mirror(N.get(a).left, N.get(b).right, 'outer')) && (yield* mirror(N.get(a).right, N.get(b).left, 'inner'));
      if (ok) {
        done.add(a); done.add(b);
        yield frame('compare', `Both pairs under ${L(a)} and ${L(b)} matched, so this pair is done.`, [a, b]);
      }
      calls.pop();
      return ok;
    };
    const ok = yield* mirror(N.get('n0').left || null, N.get('n0').right || null, 'start');
    yield { ...frame('end', ok ? 'Symmetric: every mirror pair matches.' : `Not symmetric: ${why}`, [null, null]), result: ok };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    const ser = (i, flip) => {
      const v = val(i);
      if (v === null) return '#';
      const l = flip ? 2 * i + 2 : 2 * i + 1, r = flip ? 2 * i + 1 : 2 * i + 2;
      return v + '(' + ser(l, flip) + ',' + ser(r, flip) + ')';
    };
    const want = ser(0, false) === ser(0, true);
    if (last.result !== want) return `answer ${last.result} should be ${want}`;
  },
};
