// Serialize and deserialize: turn a tree into one line of tokens and back again. Preorder works because the walk
// writes a null marker for every empty child, so the token line records exactly where each branch ends. To rebuild,
// read the tokens in the same order: a value makes a node and its two children are read next, a null leaves the
// slot empty. The tree grows as the tokens are read, one node at a time.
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
    kind: 'array', value: [4, 2, 6, 1, 3, null, 7],
    parse: parseLevels,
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
      'A lopsided chain: many null markers': [5, 3, null, 2, null, null, null, 1],
      'Full tree of 7: 15 tokens': [1, 2, 3, 4, 5, 6, 7],
      'A single node: value, null, null': [9],
    },
  },
  legend: [
    { cls: 'cur', label: 'written or read now' }, { cls: 'done', label: 'done' },
    { cls: 'frontier', label: 'token not read yet' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };
const string NUL = "null";

vector<string> serialize(Node* root) {                  // @start
  vector<string> tokens;
  function<void(Node*)> walk = [&](Node* n) {
    if (!n) { tokens.push_back(NUL); return; }          // @null
    tokens.push_back(to_string(n->val));                // @write
    walk(n->left);
    walk(n->right);
  };
  walk(root);
  return tokens;
}

Node* deserialize(const vector<string>& tokens) {       // @rstart
  size_t pos = 0;
  function<Node*()> build = [&]() -> Node* {
    const string& tok = tokens[pos++];                  // @read
    if (tok == NUL) return nullptr;                     // @null-read
    Node* n = new Node{stoi(tok), nullptr, nullptr};    // @make
    n->left = build();
    n->right = build();
    return n;
  };
  return build();                                       // @rend
}`,
    py: `
NULL = 'null'

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def serialize(root):                                    # @start
    tokens = []
    def walk(n):
        if n is None:
            tokens.append(NULL)                         # @null
            return
        tokens.append(str(n.val))                       # @write
        walk(n.left)
        walk(n.right)
    walk(root)
    return tokens

def deserialize(tokens):                                # @rstart
    pos = 0
    def build():
        nonlocal pos
        tok = tokens[pos]; pos += 1                     # @read
        if tok == NULL: return None                     # @null-read
        n = Node(int(tok))                              # @make
        n.left = build()
        n.right = build()
        return n
    return build()                                      # @rend`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }
const NULL = 'null';

function serialize(root) {                              // @start
  const tokens = [];
  const walk = n => {
    if (!n) { tokens.push(NULL); return; }              // @null
    tokens.push(String(n.val));                         // @write
    walk(n.left);
    walk(n.right);
  };
  walk(root);
  return tokens;
}

function deserialize(tokens) {                          // @rstart
  let pos = 0;
  const build = () => {
    const tok = tokens[pos++];                          // @read
    if (tok === NULL) return null;                      // @null-read
    const n = new Node(Number(tok));                    // @make
    n.left = build();
    n.right = build();
    return n;
  };
  return build();                                       // @rend
}`,
  },
  *run(levels) {
    const N = buildTree(levels), tokens = [], written = new Set(), R = new Map();
    let phase = 'A', root = 'n0', pos = 0, nid = 0;
    const lab = id => (N.get(id) || R.get(id)).label;
    const frame = (at, say, { cur = [], vars = {} } = {}) => {
      const nodes = phase === 'A' ? N : R;
      return {
        at, say, root,
        nodes: [...nodes.values()].map(n => ({ ...n })),
        mark: { cur: cur.filter(Boolean), done: phase === 'A' ? [...written] : [...R.keys()].filter(id => !cur.includes(id)) },
        lists: [{
          title: phase === 'A' ? 'tokens written, left to right' : 'tokens read (done, then the next one)',
          items: tokens.map((t, k) => ({ id: k, label: t, cls: phase === 'A' || k < pos ? 'done' : k === pos ? 'cur' : 'frontier' })),
        }],
        vars: { tokens: tokens.length, read: pos, ...vars },
      };
    };

    yield frame('start', 'Serialize: walk the tree in preorder. Write each value, and write null for every empty child.', { cur: ['n0'] });
    const ser = function* (id, parent, side) {
      if (!id) {
        tokens.push('null');
        yield frame('null', `The ${side} child of ${lab(parent)} is empty: write the marker null.`, { cur: [parent] });
        return;
      }
      const n = N.get(id);
      tokens.push(String(n.label)); written.add(id);
      yield frame('write', `Write ${n.label} as a token. Then its left subtree, then its right.`, { cur: [id] });
      yield* ser(n.left, id, 'left');
      yield* ser(n.right, id, 'right');
    };
    yield* ser('n0', null, 'root');

    phase = 'B';
    yield frame('rstart', 'Rebuild: read the tokens in the same order. A value makes a node, and the next two tokens are its children.', {});
    const build = function* (parent, side) {
      const tok = tokens[pos++];
      if (tok === 'null') {
        yield frame('null-read', `Read null: the ${side} slot of ${lab(parent)} stays empty.`, { cur: [parent] });
        return;
      }
      const id = 'r' + nid++;
      R.set(id, { id, label: Number(tok), left: null, right: null });
      if (parent === null) root = id; else R.get(parent)[side] = id;
      yield frame(['read', 'make'], `Read ${tok}: make a node for it${parent === null ? ', the root.' : ` as the ${side} child of ${lab(parent)}.`}`, { cur: [id] });
      yield* build(id, 'left');
      yield* build(id, 'right');
    };
    yield* build(null, 'root');

    const again = [];
    const reser = id => { if (!id) { again.push('null'); return; } again.push(String(R.get(id).label)); reser(R.get(id).left); reser(R.get(id).right); };
    reser(root);
    const same = again.join(',') === tokens.join(',');
    yield {
      ...frame('rend', `Rebuilt the tree from ${tokens.length} tokens. Written back out in preorder, it ${same ? 'matches' : 'does not match'} the tokens.`, { cur: [root] }),
      result: { tokens: [...tokens], rebuilt: again },
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    const want = [];
    const rec = i => {
      if (val(i) === null) { want.push('null'); return; }
      want.push(String(val(i)));
      rec(2 * i + 1);
      rec(2 * i + 2);
    };
    rec(0);
    if (JSON.stringify(last.result.tokens) !== JSON.stringify(want)) return `tokens ${last.result.tokens} should be ${want}`;
    if (JSON.stringify(last.result.rebuilt) !== JSON.stringify(want)) return `rebuilt tree ${last.result.rebuilt} should be ${want}`;
  },
};
