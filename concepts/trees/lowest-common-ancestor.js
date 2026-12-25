// Lowest common ancestor in a binary tree: walk up from p to the root and mark every node on the way. Then walk up
// from q; the first node that is already marked is the lowest one that is an ancestor of both. Each walk is
// at most the height of the tree.
const ROOT_LABEL = 'root';

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 3, 5, 1, 6, 2, 0, 8, null, null, 7, 4.');
  while (L.length && L[L.length - 1] === null) L.pop();
  if (!L.length || L[0] === null) throw new Error('The root (the first value) cannot be null.');
  if (L.length > 31) throw new Error('Keep the tree to 31 slots or fewer.');
  L.forEach((v, i) => {
    if (i > 0 && v !== null && L[(i - 1) >> 1] === null) throw new Error(`Slot ${i} has a value under an empty slot.`);
  });
  const vals = L.filter(v => v !== null);
  if (new Set(vals).size !== vals.length) throw new Error('Every value in the tree must be different.');
  return L;
}

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { levels: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 7, q: 4 },
    parse: text => {
      const [body, opt = ''] = text.split('|');
      const levels = parseLevels(body);
      const two = opt.split(/[\s,]+/).filter(Boolean).map(Number);
      if (two.length !== 2 || two.some(x => !Number.isFinite(x))) throw new Error('After the |, write two values from the tree, like | 7 4');
      const [p, q] = two;
      if (!levels.includes(p) || !levels.includes(q)) throw new Error('Both values must be in the tree.');
      return { levels, p, q };
    },
    format: v => {
      const L = [...v.levels];
      while (L.length && L[L.length - 1] === null) L.pop();
      return L.map(x => (x === null ? 'null' : x)).join(', ') + ' | ' + v.p + ' ' + v.q;
    },
    random: (n, rnd) => {
      const used = new Set();
      const val = () => { let x; do { x = rnd(1, 99); } while (used.has(x)); used.add(x); return x; };
      const L = [val()], len = rnd(5, 11);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : val());
      const vals = L.filter(x => x !== null);
      return { levels: L, p: vals[rnd(0, vals.length - 1)], q: vals[rnd(0, vals.length - 1)] };
    },
    presets: {
      'Opposite sides: the root is the answer': { levels: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 1 },
      'One node is the ancestor of the other': { levels: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 },
      'Both deep in one branch': { levels: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 7, q: 4 },
    },
  },
  legend: [
    { cls: 'cmp', label: 'on the path from p to the root' }, { cls: 'frontier', label: 'on the path from q' },
    { cls: 'cur', label: 'being checked' }, { cls: 'done', label: 'lowest common ancestor' },
  ],
  code: {
    cpp: `
struct Node { int val; Node* left; Node* right; Node* parent; };

Node* lca(Node* p, Node* q) {                                 // @start
  unordered_set<Node*> onPath;
  for (Node* n = p; n; n = n->parent) {                       // @climbp
    onPath.insert(n);                                         // @mark
  }
  for (Node* n = q; n; n = n->parent) {                       // @climbq
    if (onPath.count(n)) return n;                            // @meet
  }
  return nullptr;                                             // @none
}`,
    py: `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right, self.parent = val, None, None, None

def lca(p, q):                                                # @start
    on_path = set()
    n = p
    while n:                                                  # @climbp
        on_path.add(n)                                        # @mark
        n = n.parent
    n = q
    while n:                                                  # @climbq
        if n in on_path: return n                             # @meet
        n = n.parent
    return None                                               # @none`,
    js: `
class Node {
  constructor(val) { this.val = val; this.left = this.right = this.parent = null; }
}

function lca(p, q) {                                          // @start
  const onPath = new Set();
  for (let n = p; n; n = n.parent) {                          // @climbp
    onPath.add(n);                                            // @mark
  }
  for (let n = q; n; n = n.parent) {                          // @climbq
    if (onPath.has(n)) return n;                              // @meet
  }
  return null;                                                // @none
}`,
  },
  *run({ levels, p, q }) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const parent = new Map();
    for (const n of N.values()) { if (n.left) parent.set(n.left, n.id); if (n.right) parent.set(n.right, n.id); }
    const idOfValue = v => [...N.values()].find(n => n.label === v).id;
    const pid = idOfValue(p), qid = idOfValue(q);
    const edgesOf = path => {
      const out = {};
      for (let k = 0; k + 1 < path.length; k++) out[`${path[k + 1]}-${path[k]}`] = 'relax';
      return out;
    };
    const frame = (at, say, o = {}) => {
      const pathP = o.pathP || [], pathQ = o.pathQ || [];
      const edge = { ...edgesOf(pathP), ...Object.fromEntries(Object.entries(edgesOf(pathQ)).map(([k]) => [k, 'cur'])) };
      const cmpAll = o.cmp || [];
      return {
        at, say,
        root: 'n0',
        nodes: [...N.values()].map(n => ({ id: n.id, label: n.label, left: n.left, right: n.right })),
        mark: { cur: o.cur || [], cmp: cmpAll.filter(id => !(o.done || []).includes(id) && !(o.cur || []).includes(id)), frontier: (o.frontier || []).filter(id => !(o.done || []).includes(id)), done: o.done || [] },
        edge,
        ptr: { p: pid, q: qid },
        vars: { p, q, ...o.vars },
        ...(o.result !== undefined ? { result: o.result } : {}),
      };
    };
    const lab = id => N.get(id).label;

    yield frame('start', `Find the lowest common ancestor of ${p} and ${q}. First walk up from ${p} to the root, marking each node.`, {});
    const pathP = [];
    for (let n = pid; n !== null && n !== undefined; n = parent.get(n) ?? null) {
      pathP.push(n);
      yield frame('mark', `${lab(n)} is on the path from ${p} to the root. Mark it.`, { cur: [n], cmp: [...pathP.slice(0, -1)], pathP: [...pathP] });
    }
    const pathQ = [];
    let meet = null;
    for (let m = qid; m !== null && m !== undefined; m = parent.get(m) ?? null) {
      if (pathP.includes(m)) {
        meet = m;
        pathQ.push(m);
        yield frame('meet', `${lab(m)} is marked already, so it is an ancestor of both ${p} and ${q}. It is the lowest one: stop.`,
          { done: [m], cmp: pathP, frontier: pathQ.slice(0, -1), pathP, pathQ, result: lab(m), vars: { answer: lab(m) } });
        break;
      }
      pathQ.push(m);
      yield frame('climbq', `${lab(m)} is not marked, so it is not above ${p}. Mark it as part of the path from ${q} and go up.`,
        { cur: [m], cmp: pathP, frontier: pathQ.slice(0, -1), pathP, pathQ });
    }
    if (meet === null) yield frame('none', `No common ancestor.`, { cmp: pathP, frontier: pathQ, result: null });
  },
  test({ levels, p, q }, frames) {
    const last = frames[frames.length - 1];
    const at = i => (i < levels.length ? levels[i] : null);
    const anc = v => {
      let i = levels.indexOf(v);
      const out = [];
      while (i >= 0) { out.push(at(i)); i = i === 0 ? -1 : (i - 1) >> 1; }
      return out;
    };
    const ap = anc(p), aq = anc(q);
    const want = aq.find(v => ap.includes(v));
    if (last.result !== want) return `lca(${p}, ${q}) gave ${last.result}, should be ${want}`;
  },
};
