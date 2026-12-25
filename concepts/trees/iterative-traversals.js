// Iterative tree traversals: the same three orders as the recursive walk, but the call stack is an explicit array
// that the program manages. Preorder pops a node, visits it and pushes its children (right first, so the left one
// is served next). Inorder dives down the left edge, pushing as it goes, then pops and turns right. Postorder does
// the same dive, but a node is popped only after its right subtree is finished, which is why it needs one extra
// variable: the node visited last.
const NAME = { pre: 'preorder', in: 'inorder', post: 'postorder' };

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 4, 2, 6, 1, 3, null, 7.');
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
      'Preorder: the stack holds the right children': { levels: [4, 2, 6, 1, 3, null, 7], order: 'pre' },
      'Postorder on a lopsided tree': { levels: [5, 3, null, 2, null, null, null, 1], order: 'post' },
      'Inorder of a full tree of 7': { levels: [1, 2, 3, 4, 5, 6, 7], order: 'in' },
    },
  },
  legend: [{ cls: 'cur', label: 'being looked at' }, { cls: 'cmp', label: 'waiting on the stack' }, { cls: 'done', label: 'visited' }],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };
enum Order { PRE, IN, POST };

vector<int> traverse(Node* root, Order order) {          // @start
  vector<int> out;
  vector<Node*> stack;
  if (order == PRE) {                                    // @pre
    if (root) stack.push_back(root);
    while (!stack.empty()) {
      Node* n = stack.back(); stack.pop_back();          // @pop
      out.push_back(n->val);                             // @visit
      if (n->right) stack.push_back(n->right);           // @push-right
      if (n->left) stack.push_back(n->left);             // @push-left
    }
  } else if (order == IN) {                              // @in
    Node* cur = root;
    while (cur || !stack.empty()) {
      while (cur) { stack.push_back(cur); cur = cur->left; }   // @descend
      Node* n = stack.back(); stack.pop_back();          // @pop
      out.push_back(n->val);                             // @visit
      cur = n->right;                                    // @turn-right
    }
  } else {                                               // @post
    Node* cur = root; Node* prev = nullptr;
    while (cur || !stack.empty()) {
      if (cur) { stack.push_back(cur); cur = cur->left; }      // @descend
      else {
        Node* top = stack.back();
        if (top->right && top->right != prev) cur = top->right; // @turn-right
        else { stack.pop_back(); out.push_back(top->val); prev = top; }  // @pop, visit
      }
    }
  }
  return out;                                            // @end
}`,
    py: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def traverse(root, order):                               # @start
    out, stack = [], []
    if order == 'pre':                                   # @pre
        if root: stack.append(root)
        while stack:
            n = stack.pop()                              # @pop
            out.append(n.val)                            # @visit
            if n.right: stack.append(n.right)            # @push-right
            if n.left: stack.append(n.left)              # @push-left
    elif order == 'in':                                  # @in
        cur = root
        while cur or stack:
            while cur:
                stack.append(cur); cur = cur.left        # @descend
            n = stack.pop()                              # @pop
            out.append(n.val)                            # @visit
            cur = n.right                                # @turn-right
    else:                                                # @post
        cur, prev = root, None
        while cur or stack:
            if cur:
                stack.append(cur); cur = cur.left        # @descend
            else:
                top = stack[-1]
                if top.right and top.right is not prev:
                    cur = top.right                      # @turn-right
                else:
                    stack.pop(); out.append(top.val)     # @pop, visit
                    prev = top
    return out                                           # @end`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function traverse(root, order) {                         // @start
  const out = [], stack = [];
  if (order === 'pre') {                                 // @pre
    if (root) stack.push(root);
    while (stack.length) {
      const n = stack.pop();                             // @pop
      out.push(n.val);                                   // @visit
      if (n.right) stack.push(n.right);                  // @push-right
      if (n.left) stack.push(n.left);                    // @push-left
    }
  } else if (order === 'in') {                           // @in
    let cur = root;
    while (cur || stack.length) {
      while (cur) { stack.push(cur); cur = cur.left; }   // @descend
      const n = stack.pop();                             // @pop
      out.push(n.val);                                   // @visit
      cur = n.right;                                     // @turn-right
    }
  } else {                                               // @post
    let cur = root, prev = null;
    while (cur || stack.length) {
      if (cur) { stack.push(cur); cur = cur.left; }      // @descend
      else {
        const top = stack[stack.length - 1];
        if (top.right && top.right !== prev) cur = top.right;    // @turn-right
        else { stack.pop(); out.push(top.val); prev = top; }     // @pop, visit
      }
    }
  }
  return out;                                            // @end
}`,
  },
  *run({ levels, order }) {
    const N = buildTree(levels), visited = [], seq = new Map(), stack = [];   // stack holds node ids, top last
    const L = id => N.get(id).label;
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { cur: cur ? [cur] : [], done: [...seq.keys()], cmp: stack.filter(id => id !== cur) },
      ptr: cur ? { cur } : {},
      note: Object.fromEntries([...seq].map(([id, k]) => [id, '#' + k])),
      stackTitle: 'explicit stack (top is next)',
      stack: stack.map((id, k) => ({ id, label: String(L(id)), cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
      lists: [{ title: `visit order (${NAME[order]})`, items: visited.map((v, k) => ({ id: k, label: v, cls: 'done' })) }],
      vars: { stack: stack.length, visited: visited.length, ...vars },
    });
    const visit = id => { visited.push(L(id)); seq.set(id, visited.length); };

    if (order === 'pre') {
      stack.push('n0');
      yield frame('pre', `Preorder with a stack. Push the root ${L('n0')}. Nothing is visited yet.`, null);
      while (stack.length) {
        const id = stack.pop(), n = N.get(id);
        yield frame('pop', `Pop ${n.label} off the stack.`, id);
        visit(id);
        yield frame('visit', `Visit ${n.label}: record it before its children.`, id);
        if (n.right) {
          stack.push(n.right);
          yield frame('push-right', `Push the right child ${L(n.right)}. It waits under the left child.`, id);
        }
        if (n.left) {
          stack.push(n.left);
          yield frame('push-left', `Push the left child ${L(n.left)}. It is on top, so it is visited next.`, id);
        }
      }
    } else if (order === 'in') {
      yield frame('in', 'Inorder with a stack. Go down the left edge first and push every node on the way.', null);
      let cur = 'n0';
      while (cur || stack.length) {
        while (cur) {
          stack.push(cur);
          const n = N.get(cur);
          yield frame('descend', `Push ${n.label} and move to its left child. Nothing is visited until the left side is done.`, cur);
          cur = n.left;
        }
        const id = stack.pop(), n = N.get(id);
        yield frame('pop', `No left child to go to. Pop ${n.label} off the stack.`, id);
        visit(id);
        yield frame('visit', `Visit ${n.label}: its left side is done, so record it now.`, id);
        cur = n.right;
        yield frame('turn-right', cur
          ? `Turn right: ${n.label}'s right child ${L(cur)} is next. Dive down its left edge.`
          : `${n.label} has no right child, so the next pop is taken from the stack.`, null);
      }
    } else {
      yield frame('post', 'Postorder with a stack. A node is popped only after its right subtree is finished.', null);
      let cur = 'n0', prev = null;
      while (cur || stack.length) {
        if (cur) {
          stack.push(cur);
          yield frame('descend', `Push ${L(cur)} and go to its left child. It waits until its right side is done.`, cur);
          cur = N.get(cur).left;
        } else {
          const top = stack[stack.length - 1], t = N.get(top);
          if (t.right && t.right !== prev) {
            cur = t.right;
            yield frame('turn-right', `${t.label} has a right child that is not visited yet. Go into it.`, top);
          } else {
            stack.pop();
            visit(top);
            yield frame('pop', `Both sides of ${t.label} are done. Pop it and visit it.`, top);
            prev = top;
          }
        }
      }
    }
    yield { ...frame('end', `Done. ${NAME[order]} order: ${visited.join(', ')}.`, null), result: [...visited] };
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
