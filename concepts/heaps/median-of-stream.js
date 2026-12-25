// Median of a stream with two heaps. The low half lives in a max-heap and the high half in a min-heap, and the two
// are kept balanced: the low heap has the same size as the high one, or one more. The median is then the root of the
// low heap (odd count), or the average of the two roots (even count). Each new value goes to the right half, and one
// root moves across if the sizes drift apart.
// Both heaps are drawn as arrays. The low heap stores negated values, so one min-heap routine serves both sides.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [5, 15, 1, 3], size: [1, 15], range: [-20, 60],
    presets: {
      'Ascending (every value joins the high half)': [1, 2, 3, 4, 5, 6, 7],
      'Descending (every value joins the low half)': [9, 8, 7, 6, 5],
      'One spike among repeats': [2, 2, 2, 100, 2],
    },
  },
  legend: [
    { cls: 'cur', label: 'just read / being moved' }, { cls: 'cmp', label: 'compared with' },
    { cls: 'swap', label: 'trading places' }, { cls: 'pivot', label: 'heap root (median candidate)' },
    { cls: 'visited', label: 'read so far' }, { cls: 'done', label: 'median so far' },
  ],
  code: {
    cpp: `
struct MinHeap {
  vector<int> a;
  void push(int v) {                                       // @push
    a.push_back(v);
    for (int i = a.size() - 1; i > 0 && a[(i - 1) / 2] > a[i]; i = (i - 1) / 2)
      swap(a[i], a[(i - 1) / 2]);
  }
  int pop() {                                              // @pop
    int top = a[0], last = a.back();
    a.pop_back();
    if (!a.empty()) {
      a[0] = last;
      for (int i = 0;;) {
        int m = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < (int)a.size() && a[l] < a[m]) m = l;
        if (r < (int)a.size() && a[r] < a[m]) m = r;
        if (m == i) break;
        swap(a[i], a[m]);
        i = m;
      }
    }
    return top;
  }
};

class MedianFinder {                                       // @start
  MinHeap low, high;   // low stores negatives, so its root is the largest of the low half
public:
  void add(int x) {                                        // @add
    if (low.a.empty() || x <= -low.a[0]) low.push(-x);     // @low
    else high.push(x);                                     // @high
    if ((int)low.a.size() > (int)high.a.size() + 1) {      // @rebalance
      high.push(-low.pop());
    } else if (high.a.size() > low.a.size()) {
      low.push(-high.pop());
    }
  }
  double median() {                                        // @median
    double lo = -low.a[0], hi = high.a[0];
    return low.a.size() > high.a.size() ? lo : (lo + hi) / 2;
  }
};`,
    py: `
class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, v):                                     # @push
        a = self.a
        a.append(v)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p

    def pop(self):                                         # @pop
        a = self.a
        top, last = a[0], a.pop()
        if a:
            a[0] = last
            i = 0
            while True:
                m, l, r = i, 2 * i + 1, 2 * i + 2
                if l < len(a) and a[l] < a[m]: m = l
                if r < len(a) and a[r] < a[m]: m = r
                if m == i: break
                a[i], a[m] = a[m], a[i]
                i = m
        return top

class MedianFinder:                                        # @start
    def __init__(self):
        self.low = MinHeap()     # stores negatives, so its root is the largest of the low half
        self.high = MinHeap()

    def add(self, x):                                      # @add
        if not self.low.a or x <= -self.low.a[0]:
            self.low.push(-x)                              # @low
        else:
            self.high.push(x)                              # @high
        if len(self.low.a) > len(self.high.a) + 1:         # @rebalance
            self.high.push(-self.low.pop())
        elif len(self.high.a) > len(self.low.a):
            self.low.push(-self.high.pop())

    def median(self):                                      # @median
        lo, hi = -self.low.a[0], self.high.a[0]
        return lo if len(self.low.a) > len(self.high.a) else (lo + hi) / 2`,
    js: `
class MinHeap {
  constructor() { this.a = []; }
  push(v) {                                                // @push
    const a = this.a;
    a.push(v);
    for (let i = a.length - 1; i > 0 && a[(i - 1) >> 1] > a[i]; i = (i - 1) >> 1) {
      [a[i], a[(i - 1) >> 1]] = [a[(i - 1) >> 1], a[i]];
    }
  }
  pop() {                                                  // @pop
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        let m = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < a.length && a[l] < a[m]) m = l;
        if (r < a.length && a[r] < a[m]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

class MedianFinder {                                       // @start
  constructor() {
    this.low = new MinHeap();   // stores negatives, so its root is the largest of the low half
    this.high = new MinHeap();
  }
  add(x) {                                                 // @add
    if (!this.low.a.length || x <= -this.low.a[0]) this.low.push(-x);   // @low
    else this.high.push(x);                                // @high
    if (this.low.a.length > this.high.a.length + 1) {      // @rebalance
      this.high.push(-this.low.pop());
    } else if (this.high.a.length > this.low.a.length) {
      this.low.push(-this.high.pop());
    }
  }
  median() {                                               // @median
    const lo = -this.low.a[0], hi = this.high.a[0];
    return this.low.a.length > this.high.a.length ? lo : (lo + hi) / 2;
  }
}`,
  },
  *run(nums) {
    const low = [], high = [], medians = [];   // heap items { id, v, key }: key is the min-heap order (low uses -v)
    let seq = 0;
    const frame = (at, say, pos = {}, vars = {}, read = null) => {
      const rowOf = name => {
        const p = pos[name] || {}, m = {};
        const heap = name === 'low' ? low : high;
        heap.forEach((_, i) => {
          const c = p.swap && p.swap.includes(i) ? 'swap' : p.cur && p.cur.includes(i) ? 'cur' : p.cmp && p.cmp.includes(i) ? 'cmp' : i === 0 ? 'pivot' : null;
          if (c) (m[c] ||= []).push(i);
        });
        return m;
      };
      const stream = read === null ? {} : { visited: nums.map((_, i) => i).filter(i => i < read - 1), cur: [read - 1] };
      return {
        at, say,
        cells: nums.slice(),
        mark: stream,
        rows: [
          { label: 'low (max-heap)', cells: low.map(x => ({ id: x.id, v: x.v })), mark: rowOf('low') },
          { label: 'high (min-heap)', cells: high.map(x => ({ id: x.id, v: x.v })), mark: rowOf('high') },
        ],
        lists: [{ title: 'median after each value', items: medians.map((m, k) => ({ id: 'm' + k, label: String(m), cls: 'done' })) }],
        vars: { read: read ?? 0, low: low.length, high: high.length, median: medians.length ? medians[medians.length - 1] : '-', ...vars },
      };
    };
    function* hpush(heap, item, name, why) {
      heap.push(item);
      let i = heap.length - 1;
      const kind = name === 'low' ? 'max' : 'min';
      yield frame('push', `${why} ${item.v} joins the ${name} heap at the end.`, { [name]: { cur: [i] } });
      while (i > 0 && heap[(i - 1) >> 1].key > heap[i].key) {
        const p = (i - 1) >> 1;
        yield frame('push', `${heap[p].v} and ${heap[i].v} are out of order for a ${kind}-heap: swap them.`, { [name]: { cur: [i], cmp: [p] } });
        [heap[p], heap[i]] = [heap[i], heap[p]];
        yield frame('push', `${heap[p].v} rises to the slot above.`, { [name]: { swap: [p, i] } });
        i = p;
      }
    }
    function* hpop(heap, name) {
      const top = heap[0], last = heap.pop();
      if (!heap.length) {
        yield frame('pop', `${top.v} leaves the ${name} heap, which is empty now.`, { [name]: {} });
        return top;
      }
      heap[0] = last;
      yield frame('pop', `${top.v} leaves the root. The last value, ${last.v}, moves up and sinks.`, { [name]: { cur: [0] } });
      let i = 0;
      for (;;) {
        let m = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l].key < heap[m].key) m = l;
        if (r < heap.length && heap[r].key < heap[m].key) m = r;
        if (m === i) break;
        yield frame('pop', `${heap[m].v} belongs above ${heap[i].v} in a ${name === 'low' ? 'max' : 'min'}-heap: swap them.`, { [name]: { cur: [i], cmp: [m] } });
        [heap[i], heap[m]] = [heap[m], heap[i]];
        yield frame('pop', `${heap[i].v} is now at slot ${i}.`, { [name]: { swap: [i, m] } });
        i = m;
      }
      return top;
    }
    yield frame('start', `Two heaps hold the values. The low heap (a max-heap) holds the smaller half, the high heap (a min-heap) the larger half.`);
    for (let r = 0; r < nums.length; r++) {
      const x = nums[r];
      yield frame('add', `Next value: ${x}. Read ${r + 1} of ${nums.length}.`, {}, {}, r + 1);
      if (!low.length || x <= low[0].v) {
        yield frame('low', low.length ? `${x} is not bigger than ${low[0].v}, the top of the low heap. It goes to the low heap.` : `The low heap is empty, so ${x} goes there.`, {}, {}, r + 1);
        yield* hpush(low, { id: 'l' + seq++, v: x, key: -x }, 'low', 'The new value');
      } else {
        yield frame('high', `${x} is bigger than ${low[0].v}, the top of the low heap. It goes to the high heap.`, {}, {}, r + 1);
        yield* hpush(high, { id: 'h' + seq++, v: x, key: x }, 'high', 'The new value');
      }
      if (low.length > high.length + 1) {
        yield frame('rebalance', `The low heap has ${low.length} values and the high heap ${high.length}: too many on the low side. Move its root ${low[0].v} across.`, {}, {}, r + 1);
        const it = yield* hpop(low, 'low');
        yield* hpush(high, { id: it.id, v: it.v, key: it.v }, 'high', 'Moved across:');
      } else if (high.length > low.length) {
        yield frame('rebalance', `The high heap has ${high.length} values and the low heap ${low.length}: move its root ${high[0].v} across.`, {}, {}, r + 1);
        const it = yield* hpop(high, 'high');
        yield* hpush(low, { id: it.id, v: it.v, key: -it.v }, 'low', 'Moved across:');
      } else {
        yield frame('rebalance', `The sizes are ${low.length} and ${high.length}: balanced, so nothing moves.`, {}, {}, r + 1);
      }
      const med = low.length > high.length ? low[0].v : (low[0].v + high[0].v) / 2;
      medians.push(med);
      const how = low.length > high.length ? `the root of the low heap, ${low[0].v}, since there are an odd number of values` : `(${low[0].v} + ${high[0].v}) / 2`;
      yield frame('median', `The median is ${how} = ${med}.`, {}, {}, r + 1);
    }
    yield { ...frame('median', `Done. The median after every value: ${medians.join(', ')}.`, {}, {}, nums.length), result: medians.slice() };
  },
  test(nums, frames) {
    const last = frames[frames.length - 1], want = [];
    for (let i = 1; i <= nums.length; i++) {
      const s = nums.slice(0, i).sort((a, b) => a - b), m = s.length >> 1;
      want.push(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
    }
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `medians ${last.result}, should be ${want}`;
  },
};
