// Zigzag level order: the same level-by-level walk as a plain level order, but every other row runs right to left.
// The queue still reads each level left to right. A row that runs right to left drops its nodes into the slots from
// the right end, so no reversal is needed afterwards. The rows appear in the lists as they fill.

// The tree is written by levels: slot i has its children at 2i+1 and 2i+2, and null marks an empty slot.
function parseLevels(body) {
  const L = body.split(',').map(s => s.trim()).map(t => (t === '' || /^null$/i.test(t) ? null : Number(t)));
  if (L.some(v => v !== null && !Number.isFinite(v))) throw new Error('Use numbers and null, like 3, 9, 20, null, null, 15, 7.');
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
    kind: 'array', value: [3, 9, 20, null, null, 15, 7],
    parse: text => parseLevels(text.trim()),
    format: L => {
      const A = [...L];
      while (A.length && A[A.length - 1] === null) A.pop();
      return A.map(x => (x === null ? 'null' : x)).join(', ');
    },
    random: (n, rnd) => {
      const L = [rnd(1, 99)], len = rnd(4, 12);
      for (let i = 1; i < len; i++) L.push(L[(i - 1) >> 1] === null || Math.random() < 0.3 ? null : rnd(1, 99));
      return L;
    },
    presets: {
      'A full tree of 7 nodes': [1, 2, 3, 4, 5, 6, 7],
      'Zigzag with gaps': [8, 4, 12, null, 6, 10, null, null, null, 5, 7],
      'A single chain going left': [9, 4, null, 2, null, null, null, 1],
    },
  },
  legend: [
    { cls: 'cur', label: 'being visited' }, { cls: 'cmp', label: 'waiting in this row' },
    { cls: 'done', label: 'placed in its row' }, { cls: 'frontier', label: 'next row, in the queue' },
  ],
  code: {
    cpp: `
vector<vector<int>> zigzag(Node* root) {
  vector<vector<int>> out;
  deque<Node*> q;
  if (root) q.push_back(root);                          // @start
  bool leftToRight = true;                              // @dir
  while (!q.empty()) {                                  // @loop
    int size = q.size();                                // @level
    vector<int> row(size);
    for (int i = 0; i < size; i++) {                    // @each
      Node* n = q.front(); q.pop_front();               // @dequeue
      int slot = leftToRight ? i : size - 1 - i;        // @slot
      row[slot] = n->val;                               // @place
      if (n->left) q.push_back(n->left);                // @enqueue
      if (n->right) q.push_back(n->right);              // @enqueue
    }
    out.push_back(row);                                 // @row
    leftToRight = !leftToRight;                         // @flip
  }
  return out;                                           // @end
}`,
    py: `
from collections import deque

def zigzag(root):
    out = []
    q = deque([root]) if root else deque()              # @start
    left_to_right = True                                # @dir
    while q:                                            # @loop
        size = len(q)                                   # @level
        row = [None] * size
        for i in range(size):                           # @each
            n = q.popleft()                             # @dequeue
            slot = i if left_to_right else size - 1 - i # @slot
            row[slot] = n.val                           # @place
            if n.left: q.append(n.left)                 # @enqueue
            if n.right: q.append(n.right)               # @enqueue
        out.append(row)                                 # @row
        left_to_right = not left_to_right               # @flip
    return out                                          # @end`,
    js: `
function zigzag(root) {
  const out = [];
  const q = root ? [root] : [];                          // @start
  let leftToRight = true;                                // @dir
  while (q.length) {                                     // @loop
    const size = q.length;                               // @level
    const row = new Array(size);
    for (let i = 0; i < size; i++) {                     // @each
      const n = q.shift();                               // @dequeue
      const slot = leftToRight ? i : size - 1 - i;       // @slot
      row[slot] = n.val;                                 // @place
      if (n.left) q.push(n.left);                        // @enqueue
      if (n.right) q.push(n.right);                      // @enqueue
    }
    out.push(row);                                       // @row
    leftToRight = !leftToRight;                          // @flip
  }
  return out;                                            // @end
}`,
  },
  *run(levels) {
    const N = new Map();
    const kid = k => (k < levels.length && levels[k] !== null ? 'n' + k : null);
    levels.forEach((v, i) => { if (v !== null) N.set('n' + i, { id: 'n' + i, label: v, left: kid(2 * i + 1), right: kid(2 * i + 2) }); });
    const label = id => N.get(id).label;
    const q = ['n0'];
    const out = [];                    // one entry per row: { ltr, items: [{ id, label, slot }], done }
    const placed = new Set();
    let levelIds = [];                 // the nodes of the row being filled, left to right
    const frame = (at, say, cur, vars = {}) => {
      const inRow = new Set(levelIds);
      const ltrNow = out.length ? out[out.length - 1].ltr : true;
      return {
        at, say, root: 'n0',
        nodes: [...N.values()].map(n => ({ ...n })),
        mark: {
          cur: cur ? [cur] : [],
          done: [...placed].filter(id => id !== cur),
          cmp: levelIds.filter(id => !placed.has(id) && id !== cur),
          frontier: q.filter(id => !inRow.has(id)),
        },
        note: Object.fromEntries(levelIds.map(id => [id, ltrNow ? '→' : '←'])),
        lists: out.map((r, k) => ({
          title: `row ${k} (${r.ltr ? 'left to right' : 'right to left'})`,
          items: [...r.items].sort((a, b) => a.slot - b.slot).map(x => ({ id: x.slot, label: x.label, cls: r.done ? 'done' : 'cur' })),
        })),
        vars: { ...vars },
      };
    };
    yield frame('start', `Put the root ${label('n0')} in the queue. Row 0 runs left to right.`, null, { row: 0 });
    while (q.length) {
      const size = q.length, depth = out.length, ltr = depth % 2 === 0;
      levelIds = q.slice(0, size);
      out.push({ ltr, items: [], done: false });
      yield frame('level', `Row ${depth} has ${size} node${size > 1 ? 's' : ''}. This row runs ${ltr ? 'left to right' : 'right to left'}.`, null,
        { row: depth, direction: ltr ? 'left to right' : 'right to left' });
      for (let i = 0; i < size; i++) {
        const id = q.shift(), n = N.get(id);
        yield frame('dequeue', `Take ${n.label} off the front of the queue.`, id, { row: depth });
        const slot = ltr ? i : size - 1 - i;
        out[depth].items.push({ id, label: n.label, slot });
        placed.add(id);
        yield frame('place', `${n.label} goes in slot ${slot} of row ${depth}.`, id, { row: depth, slot });
        if (n.left) q.push(n.left);
        if (n.right) q.push(n.right);
      }
      out[depth].done = true;
      const row = [...out[depth].items].sort((a, b) => a.slot - b.slot).map(x => x.label);
      levelIds = [];
      yield frame('flip', `Row ${depth} is done: ${row.join(', ')}. ${ltr ? 'The next row runs right to left.' : 'The next row runs left to right.'}`, null, { row: depth });
    }
    const rows = out.map(r => [...r.items].sort((a, b) => a.slot - b.slot).map(x => x.label));
    yield { ...frame('end', `Zigzag order: ${rows.map(r => '[' + r.join(', ') + ']').join(' ')}.`, null), result: rows };
  },
  test(levels, frames) {
    const last = frames[frames.length - 1];
    // independent check: read each level from the array, then reverse every odd level
    const want = [];
    for (let d = 0; 2 ** d - 1 < levels.length; d++) {
      const row = [];
      for (let i = 2 ** d - 1; i < Math.min(levels.length, 2 ** (d + 1) - 1); i++) if (levels[i] !== null) row.push(levels[i]);
      if (row.length) want.push(d % 2 ? row.reverse() : row);
    }
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `rows ${JSON.stringify(last.result)} should be ${JSON.stringify(want)}`;
  },
};
