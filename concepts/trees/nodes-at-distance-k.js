// Nodes at distance k: a tree has no way back up, so first record every node's parent. Then search outward from
// the target node with a breadth-first search over three kinds of neighbour: left child, right child and parent.
// Each step outward is one more minute, so the nodes first reached at minute k are exactly the ones k edges away.
// The same search answers the "burning tree" question: the last minute the fire reaches a node is the time to
// burn the whole tree from that start.
// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 3, 5, 1, null, 2.');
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

const CLASSIC = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4];

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { levels: CLASSIC, target: 5, k: 2 },
    parse: text => {
      const parts = text.split('|').map(s => s.trim());
      if (parts.length !== 3) throw new Error('Write the tree, the target value and k, separated by |: 3, 5, 1, null | 5 | 2');
      const levels = parseLevels(parts[0]);
      if (parts[1] === '' || !Number.isFinite(Number(parts[1]))) throw new Error('The target must be a number in the tree.');
      const target = Number(parts[1]);
      const k = Number(parts[2]);
      if (!Number.isInteger(k) || k < 0) throw new Error('k must be a whole number, 0 or more.');
      const vals = levels.filter(v => v !== null);
      if (!vals.includes(target)) throw new Error(`The target ${target} is not in the tree.`);
      if (new Set(vals).size !== vals.length) throw new Error('Use distinct values, so the target can be found by its value.');
      return { levels, target, k };
    },
    format: v => {
      const A = [...v.levels];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ') + ' | ' + v.target + ' | ' + v.k;
    },
    random: (n, rnd) => {
      const pool = Array.from({ length: 40 }, (_, i) => i + 1);
      const take = () => pool.splice(rnd(0, pool.length - 1), 1)[0];
      const L = [take()], len = rnd(3, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : take());
      const vals = L.filter(v => v !== null);
      return { levels: L, target: vals[rnd(0, vals.length - 1)], k: rnd(0, 3) };
    },
    presets: {
      'Burn from a leaf: the whole tree burns in 5 minutes': { levels: CLASSIC, target: 7, k: 1 },
      'k past the far end: nothing is that far': { levels: CLASSIC, target: 3, k: 4 },
      'A single node: it burns at minute 0': { levels: [9], target: 9, k: 0 },
    },
  },
  legend: [
    { cls: 'cur', label: 'being popped' }, { cls: 'frontier', label: 'burning next (queued)' },
    { cls: 'done', label: 'exactly k away' }, { cls: 'visited', label: 'burnt already' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; };

pair<vector<int>, int> burnTimes(Node* root, int target, int k) {   // @start
  unordered_map<Node*, Node*> parent;                   // @parents
  vector<Node*> stack{root}, all;
  while (!stack.empty()) {
    Node* n = stack.back(); stack.pop_back(); all.push_back(n);
    for (Node* c : {n->left, n->right}) {
      if (c) { parent[c] = n; stack.push_back(c); }     // @parent-map
    }
  }
  Node* start = nullptr;
  for (Node* n : all) if (n->val == target) start = n;  // @target
  unordered_map<Node*, int> dist{{start, 0}};           // @start-fire
  queue<Node*> q; q.push(start);
  vector<int> answer;
  while (!q.empty()) {                                  // @loop
    Node* n = q.front(); q.pop();                       // @pop
    int d = dist[n];
    if (d == k) answer.push_back(n->val);               // @answer
    for (Node* m : {n->left, n->right, parent.count(n) ? parent[n] : nullptr}) {   // @neighbours
      if (m && !dist.count(m)) { dist[m] = d + 1; q.push(m); }
    }
  }
  int far = 0;
  for (auto& kv : dist) far = max(far, kv.second);
  sort(answer.begin(), answer.end());
  return {answer, far};                                 // @end
}`,
    py: `
from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def burn_times(root, target, k):                        # @start
    parent = {}
    stack, nodes = [root], []                           # @parents
    while stack:
        n = stack.pop(); nodes.append(n)
        for c in (n.left, n.right):
            if c is not None:
                parent[c] = n; stack.append(c)          # @parent-map
    start = next(n for n in nodes if n.val == target)   # @target
    dist = {start: 0}                                   # @start-fire
    queue, answer = deque([start]), []
    while queue:                                        # @loop
        n = queue.popleft()                             # @pop
        d = dist[n]
        if d == k: answer.append(n.val)                 # @answer
        for m in (n.left, n.right, parent.get(n)):      # @neighbours
            if m is not None and m not in dist:
                dist[m] = d + 1; queue.append(m)
    return sorted(answer), max(dist.values())           # @end`,
    js: `
class Node { constructor(val, left = null, right = null) { Object.assign(this, { val, left, right }); } }

function burnTimes(root, target, k) {                   // @start
  const parent = new Map(), stack = [root], nodes = [];  // @parents
  while (stack.length) {
    const n = stack.pop(); nodes.push(n);
    for (const c of [n.left, n.right]) {
      if (c) { parent.set(c, n); stack.push(c); }       // @parent-map
    }
  }
  const start = nodes.find(n => n.val === target);      // @target
  const dist = new Map([[start, 0]]);                   // @start-fire
  const queue = [start], answer = [];
  while (queue.length) {                                // @loop
    const n = queue.shift(), d = dist.get(n);           // @pop
    if (d === k) answer.push(n.val);                    // @answer
    for (const m of [n.left, n.right, parent.get(n)]) { // @neighbours
      if (m && !dist.has(m)) { dist.set(m, d + 1); queue.push(m); }
    }
  }
  const far = Math.max(...dist.values());
  return { answer: answer.sort((a, b) => a - b), far }; // @end
}`,
  },
  *run({ levels, target, k }) {
    const N = buildTree(levels), parentOf = new Map(), pm = [], dist = new Map();
    const queue = [], answers = [], visited = new Set();
    const L = id => N.get(id).label;
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: {
        cur: cur ? [cur] : [], done: [...answers], visited: [...visited].filter(id => !answers.includes(id)),
        frontier: queue.filter(id => id !== cur),
      },
      note: Object.fromEntries([...dist].map(([id, d]) => [id, 'd' + d])),
      lists: [
        { title: 'parent map (child : parent)', items: pm.map(([c, p], i) => ({ id: i, label: `${L(c)} : ${L(p)}` })) },
        { title: 'queue, front first (minute burnt)', items: queue.map(id => ({ id, label: `${L(id)} @${dist.get(id)}`, cls: 'frontier' })) },
      ],
      vars: { minute: cur ? dist.get(cur) : 0, queued: queue.length, answers: answers.length, ...vars },
    });
    const walk = function* (id) {
      const n = N.get(id);
      for (const c of [n.left, n.right]) {
        if (!c) continue;
        parentOf.set(c, id); pm.push([c, id]);
        yield frame('parent-map', `Record that ${L(c)}'s parent is ${L(id)}.`, c);
        yield* walk(c);
      }
    };
    yield frame('parents', 'First, a parent map. A tree only points down, so record each node\'s parent to let the search go up too.', null);
    yield* walk('n0');
    const start = [...N.keys()].find(id => L(id) === target);
    yield frame('target', `Find ${target}. The fire starts there, at minute 0.`, start);
    dist.set(start, 0);
    queue.push(start);
    yield frame('start-fire', `Queue ${target} at minute 0. Each minute the fire spreads one step to every neighbour not yet burnt.`, null);
    while (queue.length) {
      const id = queue.shift(), d = dist.get(id);
      yield frame('pop', `Take ${L(id)} off the queue. It burns at minute ${d}.`, id);
      if (d === k) {
        answers.push(id);
        yield frame('answer', `${L(id)} is exactly ${k} away from ${target}: it is an answer.`, id);
      }
      visited.add(id);
      const fresh = [];
      for (const m of [N.get(id).left, N.get(id).right, parentOf.get(id)]) {
        if (m && !dist.has(m)) { dist.set(m, d + 1); queue.push(m); fresh.push(L(m)); }
      }
      yield frame('neighbours', fresh.length
        ? `The fire spreads from ${L(id)} to ${fresh.join(', ')} at minute ${d + 1}.`
        : `${L(id)} has no new neighbours to burn.`, id);
    }
    const atK = answers.map(L).sort((a, b) => a - b), minutes = Math.max(...dist.values());
    yield {
      ...frame('end', `Nodes ${k} away from ${target}: ${atK.length ? atK.join(', ') : 'none'}. Burning the whole tree from ${target} takes ${minutes} minute${minutes === 1 ? '' : 's'}.`, null),
      result: { atK, minutes },
    };
  },
  test({ levels, target, k }, frames) {
    const last = frames[frames.length - 1];
    const val = i => (i < levels.length ? levels[i] : null);
    const path = i => { const p = []; for (let j = i; j >= 0; j = j === 0 ? -1 : (j - 1) >> 1) p.unshift(j); return p; };
    const t = levels.findIndex(v => v === target);
    const pt = path(t);
    let far = 0;
    const atK = [];
    levels.forEach((v, i) => {
      if (v === null) return;
      const pi = path(i);
      let c = 0;
      while (c < pi.length && c < pt.length && pi[c] === pt[c]) c++;
      const d = pi.length + pt.length - 2 * c;
      far = Math.max(far, d);
      if (d === k) atK.push(v);
    });
    atK.sort((a, b) => a - b);
    if (JSON.stringify(last.result.atK) !== JSON.stringify(atK)) return `nodes at distance ${k}: ${last.result.atK} should be ${atK}`;
    if (last.result.minutes !== far) return `minutes ${last.result.minutes} should be ${far}`;
  },
};
