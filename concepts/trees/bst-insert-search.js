// Binary search tree: insert each key by walking down from the root (smaller goes left, bigger goes right) until
// an empty spot is found, then search for one key the same way. A key that runs into an empty spot is missing;
// the dashed ghost shows where it would have to sit.
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [50, 30, 70, 20, 40, 60, 80], find: 40 },
    parse: text => {
      const m = text.match(/^(.*)\|\s*find\s+(-?\d+)\s*$/i);
      if (!m) throw new Error('Write the keys, then | find and the key to look for, like 50, 30, 70 | find 30');
      const keys = m[1].split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 50, 30, 70.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      return { keys, find: Number(m[2]) };
    },
    format: v => v.keys.join(', ') + ' | find ' + v.find,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(6, 10);
      while (s.size < want) s.add(rnd(1, 99));
      const keys = [...s];
      return { keys, find: Math.random() < 0.7 ? keys[rnd(0, keys.length - 1)] : rnd(1, 99) };
    },
    presets: {
      'Sorted keys: the tree becomes a line': { keys: [10, 20, 30, 40, 50, 60], find: 60 },
      'A key that is missing': { keys: [50, 30, 70, 20, 40, 60, 80], find: 35 },
      'Inserting a key twice': { keys: [8, 3, 10, 3, 14], find: 14 },
    },
  },
  legend: [
    { cls: 'cmp', label: 'on the path' }, { cls: 'cur', label: 'being compared or just placed' },
    { cls: 'done', label: 'found' }, { cls: 'bad', label: 'missing (where it would go)' },
  ],
  code: {
    cpp: `
struct Node { int key; Node* left; Node* right; };

Node* insert(Node* root, int key) {
  if (!root) return new Node{key, nullptr, nullptr};       // @place
  Node* cur = root;
  while (true) {
    if (key == cur->key) return root;                      // @dup
    Node** next = key < cur->key ? &cur->left : &cur->right; // @compare
    if (!*next) { *next = new Node{key, nullptr, nullptr}; return root; }  // @attach
    cur = *next;
  }
}

bool search(Node* root, int key) {
  Node* cur = root;                                        // @start
  while (cur) {                                            // @loop
    if (key == cur->key) return true;                      // @found
    cur = key < cur->key ? cur->left : cur->right;         // @step
  }
  return false;                                            // @missing
}`,
    py: `
class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def insert(root, key):
    if root is None:                                       # @place
        return Node(key)
    cur = root
    while True:
        if key == cur.key:                                 # @dup
            return root
        side = 'left' if key < cur.key else 'right'        # @compare
        child = getattr(cur, side)
        if child is None:
            setattr(cur, side, Node(key))                  # @attach
            return root
        cur = child

def search(root, key):
    cur = root                                             # @start
    while cur is not None:                                 # @loop
        if key == cur.key:                                 # @found
            return True
        cur = cur.left if key < cur.key else cur.right     # @step
    return False                                           # @missing`,
    js: `
class Node { constructor(key) { this.key = key; this.left = null; this.right = null; } }

function insert(root, key) {
  if (!root) return new Node(key);                         // @place
  let cur = root;
  while (true) {
    if (key === cur.key) return root;                      // @dup
    const side = key < cur.key ? 'left' : 'right';         // @compare
    if (!cur[side]) { cur[side] = new Node(key); return root; }  // @attach
    cur = cur[side];
  }
}

function search(root, key) {
  let cur = root;                                          // @start
  while (cur) {                                            // @loop
    if (key === cur.key) return true;                      // @found
    cur = key < cur.key ? cur.left : cur.right;            // @step
  }
  return false;                                            // @missing
}`,
  },
  *run({ keys, find }) {
    const N = new Map();
    let root = null, seq = 0, comparisons = 0;
    const newNode = key => { const id = 'k' + seq++; N.set(id, { key, left: null, right: null }); return id; };
    const snap = (at, say, o = {}) => {
      const nodes = [...N].map(([id, n]) => ({ id, label: n.key, left: n.left, right: n.right }));
      if (o.ghost) {
        nodes.find(x => x.id === o.ghost.parent)[o.ghost.side] = 'ghost';
        nodes.push({ id: 'ghost', label: o.ghost.key, left: null, right: null });
      }
      const mark = { cur: o.cur ? [o.cur] : [], done: [...(o.done || [])], cmp: (o.cmp || []).filter(id => id !== o.cur), bad: o.bad || [] };
      return { at, say, root, nodes, mark, vars: { keys: N.size, comparisons, ...o.vars }, ...(o.result !== undefined ? { result: o.result } : {}) };
    };
    for (const key of keys) {
      if (root === null) {
        root = newNode(key);
        yield snap('place', `${key} becomes the root, because the tree is empty.`, { cur: root, vars: { insert: key } });
        continue;
      }
      let cur = root;
      const path = [];
      for (;;) {
        const n = N.get(cur);
        if (key === n.key) {
          yield snap('dup', `${key} is already in the tree. Nothing to add.`, { cur, cmp: path, vars: { insert: key } });
          break;
        }
        const side = key < n.key ? 'left' : 'right';
        comparisons++;
        yield snap('compare', `${key} ${key < n.key ? '<' : '>'} ${n.key}: go ${side}.`, { cur, cmp: path, vars: { insert: key } });
        path.push(cur);
        if (n[side] === null) {
          n[side] = newNode(key);
          yield snap('attach', `Nothing is ${side} of ${n.key}, so ${key} is placed there.`, { cur: n[side], cmp: path, vars: { insert: key } });
          break;
        }
        cur = n[side];
      }
    }
    yield { ...snap('start', `The tree is built. Now search for ${find}, starting at the root ${N.get(root).key}.`, { vars: { search: find } }), built: true };
    let cur = root, found = false;
    const path = [];
    while (cur !== null) {
      const n = N.get(cur);
      if (find === n.key) {
        found = true;
        yield snap('found', `${find} is here. Found after ${path.length + 1} comparison${path.length ? 's' : ''}.`, { done: [cur], cmp: path, vars: { search: find }, result: true });
        break;
      }
      const side = find < n.key ? 'left' : 'right';
      comparisons++;
      yield snap('step', `${find} ${find < n.key ? '<' : '>'} ${n.key}: go ${side}.`, { cur, cmp: path, vars: { search: find } });
      path.push(cur);
      cur = n[side];
    }
    if (!found) {
      const last = path[path.length - 1], lk = N.get(last).key, side = find < lk ? 'left' : 'right';
      yield snap('missing', `${find} is not in the tree. The search ran out below ${lk}, where ${find} would have to be.`,
        { cmp: path, bad: ['ghost'], ghost: { parent: last, side, key: find }, vars: { search: find }, result: false });
    }
  },
  test({ keys, find }, frames) {
    const built = frames.filter(f => f.built).pop(), last = frames[frames.length - 1];
    const by = new Map(built.nodes.map(n => [n.id, n]));
    const inorder = [];
    const walk = id => { if (id === null || id === undefined) return; const n = by.get(id); walk(n.left); inorder.push(n.label); walk(n.right); };
    walk(built.root);
    const want = [...new Set(keys)].sort((a, b) => a - b);
    if (JSON.stringify(inorder) !== JSON.stringify(want)) return 'the built tree does not hold the keys in order';
    if (last.result !== keys.includes(find)) return `search for ${find} answered ${last.result}`;
  },
};
