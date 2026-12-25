// Binary min-heap: a complete tree in which every parent is smaller than its children. It is stored in an array
// (the children of slot i sit at 2i+1 and 2i+2), so the tree and the array below it always show the same items.
// Insert puts the key at the end and floats it up; extract-min takes the root, moves the last item to the root
// and sinks it down. Every item keeps its id, so a swap shows two nodes trading places.
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { keys: [9, 4, 7, 1, 8, 3, 6], pops: 2 },
    parse: text => {
      const [body, opt = ''] = text.split('|');
      const keys = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!keys.length || keys.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 9, 4, 7.');
      if (keys.length > 15) throw new Error('Keep it to 15 keys or fewer.');
      let pops = 0;
      if (opt.trim()) {
        const pm = opt.match(/^\s*pop\s+(\d+)\s*$/i);
        if (!pm) throw new Error('After the |, write pop and a count, like | pop 2');
        pops = Number(pm[1]);
      }
      if (pops > keys.length) throw new Error(`You can pop at most ${keys.length} times.`);
      return { keys, pops };
    },
    format: v => v.keys.join(', ') + ' | pop ' + v.pops,
    random: (n, rnd) => {
      const s = new Set(), want = rnd(6, 10);
      while (s.size < want) s.add(rnd(1, 99));
      const keys = [...s];
      return { keys, pops: rnd(0, 3) };
    },
    presets: {
      'Keys arrive largest first (each one floats to the top)': { keys: [9, 8, 7, 6, 5, 4, 3], pops: 2 },
      'Pop until the heap is empty': { keys: [5, 3, 8, 1, 9, 2], pops: 6 },
      'Repeated keys': { keys: [4, 4, 2, 4, 1], pops: 3 },
    },
  },
  legend: [
    { cls: 'cur', label: 'being moved' }, { cls: 'cmp', label: 'compared with' },
    { cls: 'swap', label: 'trading places' }, { cls: 'done', label: 'smallest (extracted)' },
  ],
  code: {
    cpp: `
struct MinHeap {
  vector<int> a;

  void push(int v) {
    a.push_back(v);                                        // @append
    int i = a.size() - 1;
    while (i > 0 && a[(i - 1) / 2] > a[i]) {               // @compare
      swap(a[i], a[(i - 1) / 2]);                          // @swap
      i = (i - 1) / 2;
    }
  }

  int pop() {
    int top = a[0];                                        // @pop
    int last = a.back(); a.pop_back();
    if (!a.empty()) a[0] = last;                           // @move
    int i = 0, n = a.size();
    while (true) {
      int m = i, l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && a[l] < a[m]) m = l;                     // @child
      if (r < n && a[r] < a[m]) m = r;
      if (m == i) break;                                   // @stop
      swap(a[i], a[m]);                                    // @swap
      i = m;
    }
    return top;
  }
};`,
    py: `
class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, v):
        self.a.append(v)                                   # @append
        i = len(self.a) - 1
        while i > 0 and self.a[(i - 1) // 2] > self.a[i]:  # @compare
            p = (i - 1) // 2
            self.a[i], self.a[p] = self.a[p], self.a[i]    # @swap
            i = p

    def pop(self):
        top = self.a[0]                                    # @pop
        last = self.a.pop()
        if self.a: self.a[0] = last                        # @move
        i, n = 0, len(self.a)
        while True:
            m = i
            l, r = 2 * i + 1, 2 * i + 2
            if l < n and self.a[l] < self.a[m]: m = l      # @child
            if r < n and self.a[r] < self.a[m]: m = r
            if m == i: break                               # @stop
            self.a[i], self.a[m] = self.a[m], self.a[i]    # @swap
            i = m
        return top`,
    js: `
class MinHeap {
  constructor() { this.a = []; }

  push(v) {
    this.a.push(v);                                        // @append
    let i = this.a.length - 1;
    while (i > 0 && this.a[(i - 1) >> 1] > this.a[i]) {    // @compare
      const p = (i - 1) >> 1;
      [this.a[i], this.a[p]] = [this.a[p], this.a[i]];     // @swap
      i = p;
    }
  }

  pop() {
    const top = this.a[0];                                 // @pop
    const last = this.a.pop();
    if (this.a.length) this.a[0] = last;                   // @move
    let i = 0;
    const n = this.a.length;
    for (;;) {
      let m = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.a[l] < this.a[m]) m = l;           // @child
      if (r < n && this.a[r] < this.a[m]) m = r;
      if (m === i) break;                                  // @stop
      [this.a[i], this.a[m]] = [this.a[m], this.a[i]];     // @swap
      i = m;
    }
    return top;
  }
}`,
  },
  *run({ keys, pops }) {
    let heap = [], seq = 0;
    const out = [];
    const snap = (at, say, pos = {}, vars = {}) => {
      const H = heap, mk = {}, am = {};
      for (const c of ['cur', 'cmp', 'swap', 'done']) {
        const idx = (pos[c] || []).filter(i => i < H.length);
        mk[c] = idx.map(i => H[i].id);
        am[c] = idx;
      }
      return {
        at, say,
        root: H.length ? H[0].id : null,
        nodes: H.map((x, i) => ({ id: x.id, label: x.v, children: [2 * i + 1, 2 * i + 2].filter(c => c < H.length).map(c => H[c].id) })),
        mark: mk,
        arr: { label: 'array', cells: H.map(x => x.v), mark: am },
        lists: [{ title: 'extracted (smallest first)', items: out.map((v, k) => ({ id: 'x' + k, label: v, cls: 'done' })) }],
        vars: { size: H.length, root: H.length ? H[0].v : '-', extracted: out.length, ...vars },
      };
    };
    const heapOK = () => heap.every((x, i) => i === 0 || heap[(i - 1) >> 1].v <= x.v);
    yield snap('append', 'Start with an empty min-heap. Each new key goes at the end, then floats up while it is smaller than its parent.');
    for (const v of keys) {
      heap.push({ id: 'h' + seq++, v });
      let i = heap.length - 1;
      yield snap('append', `Put ${v} at the end, the next free spot in the tree.`, { cur: [i] }, { inserting: v });
      while (i > 0 && heap[(i - 1) >> 1].v > heap[i].v) {
        const p = (i - 1) >> 1;
        yield snap('compare', `${heap[p].v} is bigger than ${v}, so ${v} must go above it. Swap them.`, { cur: [i], cmp: [p] }, { inserting: v });
        [heap[p], heap[i]] = [heap[i], heap[p]];
        yield snap('swap', `${v} moves up to slot ${p}. ${heap[i].v} drops down to slot ${i}.`, { swap: [p, i] }, { inserting: v });
        i = p;
      }
      if (i > 0) yield snap('compare', `${heap[(i - 1) >> 1].v} is not bigger than ${v}, so the heap order holds. ${v} stays.`, { cur: [i], cmp: [(i - 1) >> 1] }, { inserting: v });
      else yield snap('compare', `${v} reached the root: it is now the smallest key.`, { cur: [0] }, { inserting: v });
    }
    for (let k = 0; k < pops && heap.length; k++) {
      const top = heap[0];
      yield snap('pop', `${top.v} is the smallest key, at the root. It is the next answer.`, { done: [0] });
      out.push(top.v);
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        yield snap('move', `Move the last item, ${last.v}, up into the root. The old root has left the heap.`, { cur: [0] });
      }
      if (heap.length === 0) { yield snap('stop', 'The heap is empty now.'); continue; }
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = 2 * i + 2;
        let m = i;
        if (l < heap.length && heap[l].v < heap[m].v) m = l;
        if (r < heap.length && heap[r].v < heap[m].v) m = r;
        if (m === i) { yield snap('stop', `${heap[i].v} is not bigger than its children, so it stays put.`, { cur: [i] }); break; }
        yield snap('child', `The smaller child is ${heap[m].v}, and ${heap[m].v} < ${heap[i].v}. Swap them.`, { cur: [i], cmp: [m] });
        [heap[i], heap[m]] = [heap[m], heap[i]];
        yield snap('swap', `${heap[m].v} sinks to slot ${m}, and ${heap[i].v} rises to slot ${i}.`, { swap: [i, m] });
        i = m;
      }
    }
    yield { ...snap('stop', `Done. The smallest keys came out in order: ${out.join(', ') || 'none'}.`), result: { extracted: [...out], size: heap.length, valid: heapOK() } };
  },
  test({ keys, pops }, frames) {
    const last = frames[frames.length - 1];
    const sorted = [...keys].sort((a, b) => a - b);
    const want = sorted.slice(0, Math.min(pops, keys.length));
    if (JSON.stringify(last.result.extracted) !== JSON.stringify(want)) return `extracted ${last.result.extracted}, should be ${want}`;
    if (!last.result.valid) return 'the heap order is broken at the end';
    if (last.result.size !== keys.length - want.length) return `heap holds ${last.result.size} items, should hold ${keys.length - want.length}`;
  },
};
