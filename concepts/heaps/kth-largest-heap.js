// Top k with a heap: the k-th largest value is found by keeping a min-heap of the k largest values seen so far.
// Its root is the smallest of them, so it is the k-th largest once every value has been read. A new value that is
// not bigger than the root cannot be in the top k: skip it. A bigger one replaces the root and sinks down.
const parse = text => {
  const [body, opt = ''] = text.split('|');
  const nums = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
  if (!nums.length || nums.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 3, 2, 1, 5.');
  if (nums.length > 15) throw new Error('Keep it to 15 numbers or fewer.');
  const km = opt.match(/^\s*k\s+(\d+)\s*$/i);
  if (!km) throw new Error('After the |, write k and the rank, like | k 2');
  const k = Number(km[1]);
  if (k < 1 || k > nums.length) throw new Error(`k must be from 1 to ${nums.length}.`);
  return { nums, k };
};

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { nums: [3, 2, 1, 5, 6, 4], k: 2 },
    parse,
    format: v => v.nums.join(', ') + ' | k ' + v.k,
    random: (n, rnd) => {
      const len = rnd(5, 9);
      return { nums: Array.from({ length: len }, () => rnd(1, 50)), k: rnd(1, len) };
    },
    presets: {
      'Rising values (each one replaces the root)': { nums: [1, 2, 3, 4, 5, 6, 7, 8], k: 3 },
      'Repeated values': { nums: [5, 5, 5, 2, 5], k: 3 },
      'k = 1 (just the maximum)': { nums: [4, 1, 9, 7, 3], k: 1 },
    },
  },
  legend: [
    { cls: 'cur', label: 'just read / being moved' }, { cls: 'cmp', label: 'compared with' },
    { cls: 'swap', label: 'trading places' }, { cls: 'frontier', label: 'in the top k' },
    { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'k-th largest' },
  ],
  code: {
    cpp: `
void siftDown(vector<int>& h, int i) {
  int n = h.size();
  while (true) {
    int m = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && h[l] < h[m]) m = l;
    if (r < n && h[r] < h[m]) m = r;
    if (m == i) return;
    swap(h[i], h[m]);                                  // @sift
    i = m;
  }
}

int kthLargest(const vector<int>& nums, int k) {
  vector<int> h;                                       // @start
  for (int x : nums) {                                 // @read
    if ((int)h.size() < k) {                           // @fill
      h.push_back(x);
      for (int i = h.size() - 1; i > 0 && h[(i - 1) / 2] > h[i]; i = (i - 1) / 2)
        swap(h[i], h[(i - 1) / 2]);                    // @up
    } else if (x > h[0]) {                             // @compare
      h[0] = x;                                        // @replace
      siftDown(h, 0);
    }
  }
  return h[0];                                         // @done
}`,
    py: `
def sift_down(h, i):
    n = len(h)
    while True:
        m, l, r = i, 2 * i + 1, 2 * i + 2
        if l < n and h[l] < h[m]: m = l
        if r < n and h[r] < h[m]: m = r
        if m == i: return
        h[i], h[m] = h[m], h[i]                        # @sift
        i = m

def kth_largest(nums, k):
    h = []                                             # @start
    for x in nums:                                     # @read
        if len(h) < k:                                 # @fill
            h.append(x)
            i = len(h) - 1
            while i > 0 and h[(i - 1) // 2] > h[i]:    # @up
                p = (i - 1) // 2
                h[i], h[p] = h[p], h[i]
                i = p
        elif x > h[0]:                                 # @compare
            h[0] = x                                   # @replace
            sift_down(h, 0)
    return h[0]                                        # @done`,
    js: `
function siftDown(h, i) {
  const n = h.length;
  for (;;) {
    let m = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && h[l] < h[m]) m = l;
    if (r < n && h[r] < h[m]) m = r;
    if (m === i) return;
    [h[i], h[m]] = [h[m], h[i]];                       // @sift
    i = m;
  }
}

function kthLargest(nums, k) {
  const h = [];                                        // @start
  for (const x of nums) {                              // @read
    if (h.length < k) {                                // @fill
      h.push(x);
      for (let i = h.length - 1; i > 0 && h[(i - 1) >> 1] > h[i]; i = (i - 1) >> 1) {
        [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]];   // @up
      }
    } else if (x > h[0]) {                             // @compare
      h[0] = x;                                        // @replace
      siftDown(h, 0);
    }
  }
  return h[0];                                         // @done
}`,
  },
  *run({ nums, k }) {
    const h = [], log = [];      // h: heap items { id, v, e (the log entry) }; log: every value read, in order
    let seq = 0;
    const snap = (at, say, pos = {}, vars = {}) => {
      const idx = c => (pos[c] || []).filter(i => i < h.length);
      const mark = {}, am = {};
      for (const c of ['cur', 'cmp', 'swap', 'done']) { am[c] = idx(c); mark[c] = am[c].map(i => h[i].id); }
      return {
        at, say,
        root: h.length ? h[0].id : null,
        nodes: h.map((x, i) => ({ id: x.id, label: x.v, children: [2 * i + 1, 2 * i + 2].filter(c => c < h.length).map(c => h[c].id) })),
        mark,
        arr: { label: 'min-heap', cells: h.map(x => x.v), mark: am },
        lists: [{ title: `values read (${log.length} of ${nums.length})`, items: log.map(e => ({ id: e.id, label: e.v, cls: e.cls })) }],
        vars: { k, size: h.length, root: h.length ? h[0].v : '-', ...vars },
      };
    };
    yield snap('start', `Keep a min-heap of at most ${k} values. Its root is the smallest of the largest values seen, so once every value is read, the root is the ${k}-th largest.`);
    for (const x of nums) {
      const e = { id: 'r' + log.length, v: x, cls: 'cur' };
      log.push(e);
      yield snap('read', `Next value: ${x}.`, {}, { x });
      if (h.length < k) {
        h.push({ id: 'h' + seq++, v: x, e });
        let i = h.length - 1;
        yield snap('fill', `The heap has room (${h.length} of ${k}), so ${x} joins it at the end.`, { cur: [i] }, { x });
        e.cls = 'frontier';
        while (i > 0 && h[(i - 1) >> 1].v > h[i].v) {
          const p = (i - 1) >> 1;
          yield snap('up', `${h[p].v} is bigger than ${h[i].v}, its child, so swap them.`, { cur: [i], cmp: [p] }, { x });
          const pv = h[p].v, cv = h[i].v;
          [h[p], h[i]] = [h[i], h[p]];
          yield snap('up', `${cv} rises to slot ${p}, and ${pv} drops to slot ${i}.`, { swap: [p, i] }, { x });
          i = p;
        }
      } else if (x > h[0].v) {
        const top = h[0];
        yield snap('compare', `${x} > ${top.v}, the root: ${x} belongs in the top ${k}, so ${top.v} must leave.`, { cur: [0] }, { x });
        top.e.cls = 'dim';
        h[0] = { id: 'h' + seq++, v: x, e };
        e.cls = 'frontier';
        yield snap('replace', `Replace the root ${top.v} with ${x}. ${top.v} is out of the top ${k} now.`, { cur: [0] }, { x });
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = 2 * i + 2;
          let m = i;
          if (l < h.length && h[l].v < h[m].v) m = l;
          if (r < h.length && h[r].v < h[m].v) m = r;
          if (m === i) { yield snap('sift', `${h[i].v} is not bigger than its children, so it stays at the root.`, { cur: [i] }, { x }); break; }
          const cv = h[m].v, pv = h[i].v;
          [h[i], h[m]] = [h[m], h[i]];
          yield snap('sift', `${cv} < ${pv}, so ${cv} rises to slot ${i} and ${pv} sinks to slot ${m}.`, { swap: [i, m] }, { x });
          i = m;
        }
      } else {
        e.cls = 'dim';
        yield snap('compare', `${x} is not bigger than the root ${h[0].v}, so it cannot be in the top ${k}. Skip it.`, { cur: [0] }, { x });
      }
    }
    const kth = h[0].v;
    yield { ...snap('done', `The heap holds the ${k} largest values. Its root, ${kth}, is the ${k}-th largest.`, { done: [0] }), result: kth };
  },
  test({ nums, k }, frames) {
    const last = frames[frames.length - 1];
    const want = [...nums].sort((a, b) => b - a)[k - 1];
    if (last.result !== want) return `answer ${last.result}, should be ${want}`;
  },
};
