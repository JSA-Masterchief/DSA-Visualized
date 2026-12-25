// Tree diameter: the longest path between two nodes, counted in edges. A post-order walk computes each node's height
// (the number of nodes on its longest way down, a leaf is 1). The best path through a node joins its two tallest
// sides: left height + right height edges. The answer is the best of those, and the path is marked at the end.

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 1, 2, 3, 4, 5, null, null, 6.');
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
    kind: 'array', value: [1, 2, 3, 4, 5, null, null, 6],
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
      'A straight chain: the whole chain is the diameter': [1, 2, null, 3, null, null, null, 4],
      'A single node: no edges at all': [5],
      'A full tree of 7 nodes: the path crosses the root': [1, 2, 3, 4, 5, 6, 7],
    },
  },
  legend: [
    { cls: 'cur', label: 'height being worked out' }, { cls: 'done', label: 'height known' },
    { cls: 'path', label: 'the diameter' }, { cls: 'cmp', label: 'waiting on the call stack' },
  ],
  code: {
    cpp: `
int diameter = 0;                                       // @start

int height(Node* n) {                                   // @enter
  if (!n) return 0;                                     // @nil
  int lh = height(n->left);                             // @left
  int rh = height(n->right);                            // @right
  diameter = max(diameter, lh + rh);                    // @through
  return 1 + max(lh, rh);                               // @height
}

int diameterOf(Node* root) {
  height(root);
  return diameter;                                      // @end
}`,
    py: `
best = 0                                                # @start

def height(n):                                          # @enter
    global best
    if n is None: return 0                              # @nil
    lh = height(n.left)                                 # @left
    rh = height(n.right)                                # @right
    best = max(best, lh + rh)                           # @through
    return 1 + max(lh, rh)                              # @height

def diameter_of(root):
    height(root)
    return best                                         # @end`,
    js: `
let best = 0;                                           // @start

function height(n) {                                    // @enter
  if (!n) return 0;                                     // @nil
  const lh = height(n.left);                            // @left
  const rh = height(n.right);                           // @right
  best = Math.max(best, lh + rh);                       // @through
  return 1 + Math.max(lh, rh);                          // @height
}

function diameterOf(root) {
  height(root);
  return best;                                          // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const H = new Map();                 // id -> height (nodes on the longest way down), once known
    const kidsOf = id => [N.get(id).left, N.get(id).right].filter(Boolean);
    let best = 0, bestTop = 'n0';        // the best diameter so far (in edges) and the node it bends at
    const stack = [];
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { cur: cur ? [cur] : [], done: [...H.keys()].filter(id => id !== cur) },
      note: Object.fromEntries([...H].map(([id, h]) => [id, 'h ' + h])),
      stack: stack.map((id, k) => ({ id, label: `height(${N.get(id).label})`, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
      vars: { best, ...vars },
    });
    function* height(id) {
      const n = N.get(id);
      stack.push(id);
      yield frame('enter', `Call height(${n.label}). It needs the heights of its two children first.`, id);
      let lh = 0, rh = 0;
      if (n.left) lh = yield* height(n.left);
      if (n.right) rh = yield* height(n.right);
      const through = lh + rh, h = 1 + Math.max(lh, rh);
      H.set(id, h);
      const improved = through > best;
      if (improved) { best = through; bestTop = id; }
      yield frame('through', `${n.label}: left height ${lh}, right height ${rh}. The path through ${n.label} has ${through} edge${through === 1 ? '' : 's'}${improved ? ', the best so far' : ''}. Its height is ${h}.`,
        id, { left: lh, right: rh, through });
      stack.pop();
      return h;
    }
    yield frame('start', 'Start the post-order walk at the root. Each node reports its height to its parent.', null);
    yield* height('n0');
    // the path: down the tallest side of the bending node on each side, then across the node
    const down = id => {
      const out = [id];
      let c = id;
      while (kidsOf(c).length) {
        const deeper = kidsOf(c).reduce((a, b) => (H.get(b) > H.get(a) ? b : a));
        out.push(deeper);
        c = deeper;
      }
      return out;
    };
    const top = N.get(bestTop);
    const armL = top.left ? down(top.left).reverse() : [];
    const armR = top.right ? down(top.right) : [];
    const path = [...armL, bestTop, ...armR];
    const edge = {};
    for (let k = 0; k + 1 < path.length; k++) {
      const a = path[k], b = path[k + 1];
      if (N.get(a).left === b || N.get(a).right === b) edge[`${a}-${b}`] = 'path';
      else edge[`${b}-${a}`] = 'path';
    }
    const onPath = new Set(path);
    const labels = path.map(id => N.get(id).label);
    yield {
      at: 'end', root: 'n0', path,
      say: `Diameter: ${best} edge${best === 1 ? '' : 's'}. The longest path is ${labels.join(' - ')}.`,
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { path, done: [...H.keys()].filter(id => !onPath.has(id)) },
      edge,
      note: Object.fromEntries([...H].map(([id, h]) => [id, 'h ' + h])),
      stack: [],
      vars: { best },
      result: best,
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: a search from every node finds the longest distance between two nodes
    const adj = new Map();
    levels.forEach((v, i) => { if (v !== null) adj.set(i, []); });
    levels.forEach((v, i) => {
      if (v === null || i === 0) return;
      const p = (i - 1) >> 1;
      adj.get(i).push(p);
      adj.get(p).push(i);
    });
    let want = 0;
    for (const s of adj.keys()) {
      const dist = new Map([[s, 0]]), q = [s];
      while (q.length) {
        const u = q.shift();
        for (const w of adj.get(u)) if (!dist.has(w)) { dist.set(w, dist.get(u) + 1); q.push(w); }
      }
      for (const d of dist.values()) want = Math.max(want, d);
    }
    if (last.result !== want) return `diameter ${last.result} should be ${want}`;
    if (last.path.length - 1 !== want) return `the marked path has ${last.path.length - 1} edges, not ${want}`;
  },
};
