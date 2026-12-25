// Kth smallest key in a BST. An inorder walk visits the keys in increasing order, so the k-th key visited is the
// answer. A counter tracks how many keys have been visited, and the walk stops as soon as it reaches k. The call
// stack column shows the calls still waiting: a node waits while its left side is being walked.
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

const ord = k => k + (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th');

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45], k: 6 },
    parse: text => {
      const m = text.match(/^(.*)\|\s*k\s*(\d+)\s*$/i);
      if (!m) throw new Error('Write the keys, then | k and the rank, like 50, 30, 70 | k 2');
      const keys = m[1].split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 50, 30, 70.');
      if (new Set(keys).size !== keys.length) throw new Error('The keys must be different.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      const k = Number(m[2]);
      if (k < 1 || k > keys.length) throw new Error(`k must be from 1 to ${keys.length}.`);
      return { keys, k };
    },
    format: v => v.keys.join(', ') + ' | k ' + v.k,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(6, 10);
      while (s.size < want) s.add(rnd(1, 99));
      const keys = [...s];
      return { keys, k: rnd(1, keys.length) };
    },
    presets: {
      'k = 1: the smallest key': { keys: [50, 30, 70, 20, 40, 60, 80], k: 1 },
      'Keys in sorted order: the tree is a line': { keys: [10, 20, 30, 40, 50, 60], k: 4 },
      'k = n: the largest key': { keys: [50, 30, 70, 20, 40, 60, 80], k: 7 },
    },
  },
  legend: [
    { cls: 'cur', label: 'being visited (counted)' }, { cls: 'cmp', label: 'waiting: left side in progress' },
    { cls: 'visited', label: 'already counted' }, { cls: 'done', label: 'the answer' },
  ],
  code: {
    cpp: `
struct Node { int key; Node* left; Node* right; };

int seen = 0, answer = 0;                                 // @start
bool found = false;

void inorder(Node* node, int k) {
  if (!node || found) return;                             // @stop
  inorder(node->left, k);                                 // @left
  if (found) return;
  seen++;                                                 // @count
  if (seen == k) {
    answer = node->key;                                   // @found
    found = true;
    return;
  }
  inorder(node->right, k);                                // @right
}

int kthSmallest(Node* root, int k) {
  seen = 0; found = false;
  inorder(root, k);
  return answer;                                          // @result
}`,
    py: `
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def kth_smallest(root, k):
    seen, answer = [0], [None]                            # @start
    def inorder(node):
        if node is None or answer[0] is not None:         # @stop
            return
        inorder(node.left)                                # @left
        if answer[0] is not None:
            return
        seen[0] += 1                                      # @count
        if seen[0] == k:
            answer[0] = node.key                          # @found
            return
        inorder(node.right)                               # @right
    inorder(root)
    return answer[0]                                      # @result`,
    js: `
class Node {
  constructor(key, left = null, right = null) { this.key = key; this.left = left; this.right = right; }
}

function kthSmallest(root, k) {
  let seen = 0, answer = null;                            // @start
  function inorder(node) {
    if (!node || answer !== null) return;                 // @stop
    inorder(node.left);                                   // @left
    if (answer !== null) return;
    seen++;                                               // @count
    if (seen === k) {
      answer = node.key;                                  // @found
      return;
    }
    inorder(node.right);                                  // @right
  }
  inorder(root);
  return answer;                                          // @result
}`,
  },
  *run({ keys, k }) {
    const { N, root } = build(keys);
    let seen = 0, answer = null, answerId = null;
    const stack = [], counted = [];
    const snap = (at, say, o = {}) => ({
      at, say, root, nodes: nodesOf(N),
      mark: {
        cur: o.cur ? [o.cur] : [],
        cmp: stack.filter(id => id !== o.cur),
        visited: counted.filter(id => id !== answerId),
        done: answerId ? [answerId] : [],
      },
      stack: stack.map((id, i) => ({ id: 'c' + id, label: `inorder(${N.get(id).key})`, cls: i === stack.length - 1 ? 'cur' : '' })),
      vars: { k, counted: seen, answer: answer ?? 'not yet' },
      ...(o.result !== undefined ? { result: o.result } : {}),
    });
    function* walk(id) {
      const n = N.get(id);
      stack.push(id);
      yield snap('start', `Enter the subtree of ${n.key}. The calls still waiting are on the stack.`, { cur: id });
      if (n.left !== null) {
        yield snap('left', `First walk the left side of ${n.key}: those keys are smaller, so they come first in order.`, { cur: id });
        yield* walk(n.left);
        if (answer !== null) { stack.pop(); return; }
      }
      seen++;
      counted.push(id);
      if (seen === k) {
        answer = n.key; answerId = id;
        yield snap('found', `Visit ${n.key}: key number ${seen} in order, which is the ${ord(k)} smallest. Stop.`, { cur: id });
        stack.pop();
        return;
      }
      yield snap('count', `Visit ${n.key}: key number ${seen} of ${k}. Not yet, so keep going.`, { cur: id });
      if (n.right !== null) {
        yield snap('right', `Now the right side of ${n.key}, where the larger keys are.`, { cur: id });
        yield* walk(n.right);
      }
      stack.pop();
    }
    yield* walk(root);
    yield snap('result', `The ${ord(k)} smallest key is ${answer}.`, { result: answer });
  },
  test({ keys, k }, frames) {
    const want = [...keys].sort((a, b) => a - b)[k - 1];
    const last = frames[frames.length - 1];
    if (last.result !== want) return `answer ${last.result}, should be ${want}`;
  },
};
