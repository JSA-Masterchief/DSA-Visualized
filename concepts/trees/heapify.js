// Heapify (build a heap in place): an array is read as a complete tree. The leaves are already one-item heaps,
// so start at the last parent and sift each node down, working up to the root. Each sift-down swaps a node with
// its smaller child until it is no bigger than both children. The whole build takes O(n), not O(n log n).
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [9, 4, 7, 1, 8, 3, 6, 2], size: [1, 15], range: [1, 99],
    presets: {
      'Already a heap: no swaps': [1, 3, 2, 6, 5, 4, 7],
      'Largest first: the most work': [9, 8, 7, 6, 5, 4, 3, 2, 1],
      'Two items': [8, 2],
    },
  },
  legend: [
    { cls: 'cur', label: 'being sifted down' }, { cls: 'cmp', label: 'smaller child' },
    { cls: 'swap', label: 'trading places' }, { cls: 'done', label: 'settled' },
  ],
  code: {
    cpp: `
void siftDown(vector<int>& a, int i, int n) {          // @siftdown
  while (true) {
    int m = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] < a[m]) m = l;                   // @child
    if (r < n && a[r] < a[m]) m = r;                   // @child
    if (m == i) return;                                // @stop
    swap(a[i], a[m]);                                  // @swap
    i = m;
  }
}

void heapify(vector<int>& a) {
  int n = a.size();                                    // @start
  for (int i = n / 2 - 1; i >= 0; i--) {               // @loop
    siftDown(a, i, n);                                 // @pick
  }
}`,
    py: `
def sift_down(a, i, n):                                # @siftdown
    while True:
        m, l, r = i, 2 * i + 1, 2 * i + 2
        if l < n and a[l] < a[m]: m = l                # @child
        if r < n and a[r] < a[m]: m = r                # @child
        if m == i: return                              # @stop
        a[i], a[m] = a[m], a[i]                        # @swap
        i = m

def heapify(a):
    n = len(a)                                         # @start
    for i in range(n // 2 - 1, -1, -1):                # @loop
        sift_down(a, i, n)                             # @pick`,
    js: `
function siftDown(a, i, n) {                           // @siftdown
  for (;;) {
    let m = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] < a[m]) m = l;                   // @child
    if (r < n && a[r] < a[m]) m = r;                   // @child
    if (m === i) return;                               // @stop
    [a[i], a[m]] = [a[m], a[i]];                       // @swap
    i = m;
  }
}

function heapify(a) {
  const n = a.length;                                  // @start
  for (let i = (n >> 1) - 1; i >= 0; i--) {            // @loop
    siftDown(a, i, n);                                 // @pick
  }
  return a;
}`,
  },
  *run(a0) {
    const H = a0.map((v, k) => ({ id: 'h' + k, v }));
    const n = H.length;
    let swaps = 0;
    const snap = (at, say, pos = {}, vars = {}) => {
      const mk = {}, am = {};
      for (const c of ['cur', 'cmp', 'swap', 'done']) {
        const idx = (pos[c] || []).filter(i => i < H.length);
        mk[c] = idx.map(i => H[i].id);
        am[c] = idx;
      }
      return {
        at, say,
        root: n ? H[0].id : null,
        nodes: H.map((x, i) => ({ id: x.id, label: x.v, children: [2 * i + 1, 2 * i + 2].filter(c => c < n).map(c => H[c].id) })),
        mark: mk,
        arr: { label: 'array', cells: H.map(x => x.v), mark: am },
        vars: { slot: vars.slot ?? '-', swaps, ...vars },
      };
    };
    yield snap('start', n > 1
      ? `The array as a tree. The leaves are already one-item heaps, so start at the last parent, slot ${(n >> 1) - 1}, and work up.`
      : 'One item is already a heap.');
    for (let i = (n >> 1) - 1; i >= 0; i--) {
      yield snap('pick', `Sift slot ${i} down (${H[i].v}): let it sink until it is no bigger than its children.`, { cur: [i] }, { slot: i });
      let j = i;
      for (;;) {
        const l = 2 * j + 1, r = 2 * j + 2;
        let m = j;
        if (l < n && H[l].v < H[m].v) m = l;
        if (r < n && H[r].v < H[m].v) m = r;
        if (m === j) {
          yield snap('stop', `${H[j].v} is no bigger than its children, so slot ${j} is settled.`, { done: [j] }, { slot: i });
          break;
        }
        yield snap('child', `The smaller child is ${H[m].v} in slot ${m}, and ${H[m].v} < ${H[j].v}. Swap them.`, { cur: [j], cmp: [m] }, { slot: i });
        [H[j], H[m]] = [H[m], H[j]];
        swaps++;
        yield snap('swap', `${H[m].v} sinks to slot ${m}, and ${H[j].v} rises to slot ${j}.`, { swap: [j, m] }, { slot: i });
        j = m;
      }
    }
    const valid = H.every((x, i) => i === 0 || H[(i - 1) >> 1].v <= x.v);
    yield {
      ...snap('stop', `Done: the array is a min-heap after ${swaps} swap${swaps === 1 ? '' : 's'}. The smallest value is at the top.`, { done: [0] }),
      result: { values: H.map(x => x.v), valid },
    };
  },
  test(a0, frames) {
    const last = frames[frames.length - 1];
    if (!last.result.valid) return 'the result is not a min-heap';
    const a = [...a0].sort((x, y) => x - y), b = [...last.result.values].sort((x, y) => x - y);
    if (JSON.stringify(a) !== JSON.stringify(b)) return 'the result is not a rearrangement of the input';
  },
};
