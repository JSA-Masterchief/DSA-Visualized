// Maximum path sum: the best total of values along a path, where a path goes from any node to any node. A post-order
// walk gives each node its gain: the best downward sum that can start at the node and go into one child. A negative
// gain is clipped to 0, because a path is better off not taking that side. The best path through a node adds both
// clipped gains to the node's value.

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like -10, 9, 20, null, null, 15, 7.');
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
    kind: 'array', value: [-10, 9, 20, null, null, 15, 7],
    parse: text => parseLevels(text.trim()),
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(-20, 20)], len = rnd(3, 10);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(-20, 20));
      return L;
    },
    presets: {
      'Every value negative: the best path is one node': [-3, -1, -2],
      'A single node beats any path through a negative root': [1, -5, 2, 3, 4],
      'The best path runs through a negative node': [1, -2, 3, 4, null, null, 5],
    },
  },
  legend: [
    { cls: 'cur', label: 'node being worked out' }, { cls: 'done', label: 'gain known' },
    { cls: 'path', label: 'the best path' }, { cls: 'cmp', label: 'waiting on the call stack' },
  ],
  code: {
    cpp: `
int best = INT_MIN;                                     // @start

int gain(Node* n) {                                     // @enter
  if (!n) return 0;                                     // @nil
  int l = gain(n->left);                                // @left
  int r = gain(n->right);                               // @right
  best = max(best, n->val + l + r);                     // @through
  return max(0, n->val + max(l, r));                    // @gain
}

int maxPathSum(Node* root) {
  gain(root);
  return best;                                          // @end
}`,
    py: `
best = float('-inf')                                    # @start

def gain(n):                                            # @enter
    global best
    if n is None: return 0                              # @nil
    l = gain(n.left)                                    # @left
    r = gain(n.right)                                   # @right
    best = max(best, n.val + l + r)                     # @through
    return max(0, n.val + max(l, r))                    # @gain

def max_path_sum(root):
    gain(root)
    return best                                         # @end`,
    js: `
let best = -Infinity;                                   // @start

function gain(n) {                                      // @enter
  if (!n) return 0;                                     // @nil
  const l = gain(n.left);                               // @left
  const r = gain(n.right);                              // @right
  best = Math.max(best, n.val + l + r);                 // @through
  return Math.max(0, n.val + Math.max(l, r));           // @gain
}

function maxPathSum(root) {
  gain(root);
  return best;                                          // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const G = new Map();                 // id -> clipped gain (what the node offers its parent)
    const kidsOf = id => [N.get(id).left, N.get(id).right].filter(Boolean);
    let best = -Infinity, bestTop = 'n0';
    const stack = [];
    const frame = (at, say, cur, vars = {}) => ({
      at, say, root: 'n0',
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { cur: cur ? [cur] : [], done: [...G.keys()].filter(id => id !== cur) },
      note: Object.fromEntries([...G].map(([id, g]) => [id, 'gain ' + g])),
      stack: stack.map((id, k) => ({ id, label: `gain(${N.get(id).label})`, cls: k === stack.length - 1 ? 'cur' : 'cmp' })),
      vars: { best: best === -Infinity ? '-∞' : best, ...vars },
    });
    function* gain(id) {
      const n = N.get(id);
      stack.push(id);
      yield frame('enter', `Call gain(${n.label}). First find the gains of its children.`, id);
      let l = 0, r = 0;
      if (n.left) l = yield* gain(n.left);
      if (n.right) r = yield* gain(n.right);
      const through = n.label + l + r;
      const improved = through > best;
      if (improved) { best = through; bestTop = id; }
      const down = n.label + Math.max(l, r);
      const g = Math.max(0, down);
      G.set(id, g);
      const clip = down < 0 ? ` The downward sum is ${down}, which is negative, so it is clipped to 0.` : '';
      yield frame(['through', 'gain'], `${n.label}: left gain ${l}, right gain ${r}. The best path through ${n.label} is ${through}${improved ? ', the best so far' : ''}.${clip} Its gain for the parent is ${g}.`,
        id, { left: l, right: r, through });
      stack.pop();
      return g;
    }
    yield frame('start', 'Start the post-order walk at the root. Each node reports its clipped gain to its parent.', null);
    yield* gain('n0');
    // the path: down the child with the larger gain on each side, but only where that gain is above 0
    const chain = id => {
      const out = [id];
      let c = id;
      while (kidsOf(c).length) {
        const deeper = kidsOf(c).reduce((a, b) => (G.get(b) > G.get(a) ? b : a));
        if (G.get(deeper) <= 0) break;
        out.push(deeper);
        c = deeper;
      }
      return out;
    };
    const top = N.get(bestTop);
    const armL = top.left && G.get(top.left) > 0 ? chain(top.left).reverse() : [];
    const armR = top.right && G.get(top.right) > 0 ? chain(top.right) : [];
    const path = [...armL, bestTop, ...armR];
    const edge = {};
    for (let k = 0; k + 1 < path.length; k++) {
      const a = path[k], b = path[k + 1];
      if (N.get(a).left === b || N.get(a).right === b) edge[`${a}-${b}`] = 'path';
      else edge[`${b}-${a}`] = 'path';
    }
    const onPath = new Set(path);
    const sum = path.reduce((s, id) => s + N.get(id).label, 0);
    yield {
      at: 'end', root: 'n0', path,
      say: `Maximum path sum: ${best}. The path is ${path.map(id => N.get(id).label).join(' - ')}.`,
      nodes: [...N.values()].map(n => ({ ...n })),
      mark: { path, done: [...G.keys()].filter(id => !onPath.has(id)) },
      edge,
      note: Object.fromEntries([...G].map(([id, g]) => [id, 'gain ' + g])),
      stack: [],
      vars: { best, 'path sum': sum },
      result: best,
    };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: from every node, add up the values along every path that leaves it
    const adj = new Map(), val = new Map();
    levels.forEach((v, i) => { if (v !== null) { adj.set(i, []); val.set(i, v); } });
    levels.forEach((v, i) => {
      if (v === null || i === 0) return;
      const p = (i - 1) >> 1;
      adj.get(i).push(p);
      adj.get(p).push(i);
    });
    let want = -Infinity;
    for (const s of val.keys()) {
      const sum = new Map([[s, val.get(s)]]), q = [s];
      while (q.length) {
        const u = q.shift();
        for (const w of adj.get(u)) if (!sum.has(w)) { sum.set(w, sum.get(u) + val.get(w)); q.push(w); }
      }
      for (const t of sum.values()) want = Math.max(want, t);
    }
    if (last.result !== want) return `max path sum ${last.result} should be ${want}`;
  },
};
