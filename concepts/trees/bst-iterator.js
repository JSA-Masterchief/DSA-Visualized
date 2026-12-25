// BST iterator: hand out the keys one at a time in increasing order, without building a list of all of them.
// A stack holds the path of nodes whose keys are still to come. The constructor pushes the left spine, so the
// smallest key is on top. next() pops the top (it is the next key) and then pushes the left spine of its right
// child. hasNext() just asks whether the stack is empty. Each node is pushed and popped once, so the calls take
// O(1) time on average, and the stack never holds more than the height of the tree.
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
    kind: 'array', value: { keys: [7, 3, 15, 9, 20], ops: ['next', 'next', 'hasNext', 'next', 'next', 'next', 'hasNext'] },
    parse: text => {
      const [body, calls = ''] = text.split('|');
      const keys = (body || '').split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Write the keys, then | and the calls: 7, 3, 15 | next, next, hasNext');
      if (new Set(keys).size !== keys.length) throw new Error('The keys must be different.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      const ops = calls.split(',').map(s => s.trim()).filter(Boolean).map(s => {
        if (/^next$/i.test(s)) return 'next';
        if (/^has\s*next$/i.test(s)) return 'hasNext';
        throw new Error(`"${s}" is not a call. Use next or hasNext.`);
      });
      if (!ops.length) throw new Error('After the |, add at least one call: next, hasNext');
      if (ops.length > 14) throw new Error('Keep it to 14 calls or fewer.');
      return { keys, ops };
    },
    format: v => v.keys.join(', ') + ' | ' + v.ops.join(', '),
    random: (n, rnd) => {
      const s = new Set(), want = rnd(4, 8);
      while (s.size < want) s.add(rnd(1, 50));
      return { keys: [...s], ops: Array.from({ length: rnd(6, 10) }, () => (Math.random() < 0.6 ? 'next' : 'hasNext')) };
    },
    presets: {
      'Keys in a line: the stack stays at one node': { keys: [10, 20, 30, 40], ops: ['next', 'hasNext', 'next', 'next', 'hasNext', 'next', 'hasNext'] },
      'A long left branch: the stack fills up first': { keys: [40, 20, 10, 5, 30, 60], ops: ['next', 'next', 'next', 'hasNext', 'next', 'next', 'next', 'hasNext'] },
      'Asking past the last key': { keys: [2, 1], ops: ['next', 'next', 'hasNext', 'next'] },
    },
  },
  legend: [
    { cls: 'cur', label: 'being pushed or popped' }, { cls: 'cmp', label: 'waiting on the stack' },
    { cls: 'done', label: 'already returned by next()' },
  ],
  code: {
    cpp: `
struct TreeNode { int val; TreeNode* left; TreeNode* right; };

class BSTIterator {
  std::stack<TreeNode*> st;
public:
  BSTIterator(TreeNode* root) { pushLeft(root); }              // @start
  void pushLeft(TreeNode* n) {
    for (; n; n = n->left) st.push(n);                         // @push
  }
  int next() {
    if (st.empty()) return -1;                                 // @empty
    TreeNode* n = st.top(); st.pop();                          // @pop
    pushLeft(n->right);                                        // @right
    return n->val;                                             // @next
  }
  bool hasNext() { return !st.empty(); }                       // @has
};`,
    py: `
class BSTIterator:
    def __init__(self, root):
        self.stack = []
        self.push_left(root)                                   # @start

    def push_left(self, n):
        while n is not None:
            self.stack.append(n)                               # @push
            n = n.left

    def next(self):
        if not self.stack:
            return None                                        # @empty
        n = self.stack.pop()                                   # @pop
        self.push_left(n.right)                                # @right
        return n.val                                           # @next

    def has_next(self):
        return len(self.stack) > 0                             # @has`,
    js: `
class BSTIterator {
  constructor(root) { this.stack = []; this.pushLeft(root); }  // @start
  pushLeft(n) {
    for (; n; n = n.left) this.stack.push(n);                  // @push
  }
  next() {
    if (!this.stack.length) return null;                       // @empty
    const n = this.stack.pop();                                // @pop
    this.pushLeft(n.right);                                    // @right
    return n.val;                                              // @next
  }
  hasNext() { return this.stack.length > 0; }                  // @has
}`,
  },
  *run({ keys, ops }) {
    const { N, root } = build(keys);
    const stack = [], returned = [], results = [];
    const snap = (at, say, o = {}) => ({
      at, say, root, nodes: nodesOf(N),
      mark: {
        cur: o.cur ? [o.cur] : [],
        cmp: stack.filter(id => id !== o.cur),
        done: returned.filter(id => id !== o.cur),
      },
      lists: [
        { title: 'stack (top on the right)', items: stack.map((id, k) => ({ id, label: N.get(id).key, cls: k === stack.length - 1 ? 'cur' : 'cmp' })) },
        { title: 'results of the calls so far', items: results.map((r, k) => ({ id: 'r' + k, label: r.label, cls: r.cls })) },
      ],
      vars: { call: o.call ?? '-', stack: stack.length },
      ...(o.answer !== undefined ? { answer: o.answer } : {}),
    });
    function* pushLeft(id) {
      for (let c = id; c !== null; c = N.get(c).left) {
        stack.push(c);
        const n = N.get(c);
        yield snap('push', `Push ${n.key}. ${n.left !== null ? `Its left child ${N.get(n.left).key} is next.` : 'It has no left child, so the walk down stops here.'}`, { cur: c, call: 'constructor' });
      }
    }
    yield snap('start', `The constructor starts at the root ${N.get(root).key} and pushes the left spine: the smallest key ends up on top.`, { cur: root, call: 'constructor' });
    yield* pushLeft(root);
    for (const op of ops) {
      if (op === 'hasNext') {
        const v = stack.length > 0;
        results.push({ label: `hasNext() = ${v}`, cls: 'frontier' });
        yield snap('has', `hasNext(): the stack holds ${stack.length} node${stack.length === 1 ? '' : 's'}, so the answer is ${v ? 'yes' : 'no'}.`, { call: 'hasNext()', answer: { op, value: v } });
      } else if (!stack.length) {
        results.push({ label: 'next() = null', cls: 'bad' });
        yield snap('empty', 'The stack is empty, so there is no key left. next() returns null.', { call: 'next()', answer: { op, value: null } });
      } else {
        const id = stack[stack.length - 1], key = N.get(id).key;
        stack.pop();
        yield snap('pop', `next(): pop ${key} from the top. It is the smallest key not returned yet.`, { cur: id, call: 'next()' });
        const r = N.get(id).right;
        if (r !== null) {
          yield* pushLeft(r);
        } else {
          yield snap('right', `${key} has no right child, so nothing new is pushed.`, { cur: id, call: 'next()' });
        }
        returned.push(id);
        results.push({ label: `next() = ${key}`, cls: 'done' });
        yield snap('next', `next() returns ${key}.`, { cur: id, call: 'next()', answer: { op, value: key } });
      }
    }
  },
  test({ keys, ops }, frames) {
    const sorted = [...keys].sort((a, b) => a - b);
    const got = frames.filter(f => f.answer).map(f => f.answer);
    if (got.length !== ops.length) return `${got.length} answers for ${ops.length} calls`;
    let p = 0;
    for (let k = 0; k < ops.length; k++) {
      if (ops[k] === 'hasNext') {
        const want = p < sorted.length;
        if (got[k].value !== want) return `call ${k + 1}, hasNext: got ${got[k].value}, should be ${want}`;
      } else {
        const want = p < sorted.length ? sorted[p++] : null;
        if (got[k].value !== want) return `call ${k + 1}, next: got ${got[k].value}, should be ${want}`;
      }
    }
  },
};
