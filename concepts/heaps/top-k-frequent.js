// Top k frequent: first count how often each value appears (a hash table). Then keep a min-heap of the k most frequent
// values, keyed by their counts. Its root has the smallest count among them. A value with a bigger count than the
// root replaces it; any other value is skipped. The heap holds the answer once every distinct value has been looked at.
const parse = text => {
  const [body, opt = ''] = text.split('|');
  const nums = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
  if (!nums.length || nums.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas, like 1, 1, 2, 3.');
  if (nums.length > 15) throw new Error('Keep it to 15 numbers or fewer.');
  const km = opt.match(/^\s*k\s+(\d+)\s*$/i);
  if (!km) throw new Error('After the |, write k and how many to keep, like | k 2');
  const k = Number(km[1]);
  if (k < 1 || k > nums.length) throw new Error(`k must be from 1 to ${nums.length}.`);
  return { nums, k };
};

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { nums: [1, 1, 1, 2, 2, 3, 3, 3, 3, 4], k: 2 },
    parse,
    format: v => v.nums.join(', ') + ' | k ' + v.k,
    random: (n, rnd) => {
      const len = rnd(8, 12);
      return { nums: Array.from({ length: len }, () => rnd(1, 6)), k: rnd(1, 4) };
    },
    presets: {
      'Every value appears once (any k of them tie)': { nums: [5, 8, 2, 9], k: 2 },
      'One value dominates': { nums: [7, 7, 7, 7, 7, 1, 2, 3], k: 1 },
      'k equals the number of distinct values': { nums: [4, 4, 6, 6, 6, 9], k: 3 },
    },
  },
  legend: [
    { cls: 'cur', label: 'being counted / checked' }, { cls: 'cmp', label: 'compared with' },
    { cls: 'swap', label: 'trading places' }, { cls: 'frontier', label: 'in the top k' },
    { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'top k (answer)' },
  ],
  code: {
    cpp: `
void siftDown(vector<pair<int, int>>& h, int i) {
  int n = h.size();
  while (true) {
    int m = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && h[l].first < h[m].first) m = l;
    if (r < n && h[r].first < h[m].first) m = r;
    if (m == i) return;
    swap(h[i], h[m]);                                    // @sift
    i = m;
  }
}

vector<int> topKFrequent(const vector<int>& nums, int k) {
  unordered_map<int, int> cnt;
  vector<int> order;                                     // distinct values, first seen first
  for (int x : nums) {                                   // @read
    if (cnt[x]++ == 0) order.push_back(x);               // @count
  }
  vector<pair<int, int>> h;                              // @start: (count, value), min-heap by count
  for (int v : order) {                                  // @each
    pair<int, int> item = {cnt[v], v};
    if ((int)h.size() < k) {                             // @fill
      h.push_back(item);
      for (int i = h.size() - 1; i > 0 && h[(i - 1) / 2].first > h[i].first; i = (i - 1) / 2)
        swap(h[i], h[(i - 1) / 2]);                      // @up
    } else if (item.first > h[0].first) {                // @compare
      h[0] = item;                                       // @replace
      siftDown(h, 0);
    }
  }
  vector<int> out;
  for (auto& p : h) out.push_back(p.second);
  return out;                                            // @done
}`,
    py: `
def sift_down(h, i):
    n = len(h)
    while True:
        m, l, r = i, 2 * i + 1, 2 * i + 2
        if l < n and h[l][0] < h[m][0]: m = l
        if r < n and h[r][0] < h[m][0]: m = r
        if m == i: return
        h[i], h[m] = h[m], h[i]                          # @sift
        i = m

def top_k_frequent(nums, k):
    cnt = {}
    for x in nums:                                       # @read
        cnt[x] = cnt.get(x, 0) + 1                       # @count
    h = []                                               # @start: (count, value), min-heap by count
    for v in cnt:                                        # @each
        item = (cnt[v], v)
        if len(h) < k:                                   # @fill
            h.append(item)
            i = len(h) - 1
            while i > 0 and h[(i - 1) // 2][0] > h[i][0]:  # @up
                p = (i - 1) // 2
                h[i], h[p] = h[p], h[i]
                i = p
        elif item[0] > h[0][0]:                          # @compare
            h[0] = item                                  # @replace
            sift_down(h, 0)
    return [v for _, v in h]                             # @done`,
    js: `
function siftDown(h, i) {
  const n = h.length;
  for (;;) {
    let m = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && h[l][0] < h[m][0]) m = l;
    if (r < n && h[r][0] < h[m][0]) m = r;
    if (m === i) return;
    [h[i], h[m]] = [h[m], h[i]];                         // @sift
    i = m;
  }
}

function topKFrequent(nums, k) {
  const cnt = new Map();
  for (const x of nums) {                                // @read
    cnt.set(x, (cnt.get(x) || 0) + 1);                   // @count
  }
  const h = [];                                          // @start: [count, value], min-heap by count
  for (const [v, c] of cnt) {                            // @each
    const item = [c, v];
    if (h.length < k) {                                  // @fill
      h.push(item);
      for (let i = h.length - 1; i > 0 && h[(i - 1) >> 1][0] > h[i][0]; i = (i - 1) >> 1) {
        [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]];   // @up
      }
    } else if (c > h[0][0]) {                            // @compare
      h[0] = item;                                       // @replace
      siftDown(h, 0);
    }
  }
  return h.map(([, v]) => v);                            // @done
}`,
  },
  *run({ nums, k }) {
    const cnt = new Map(), order = [], st = new Map();   // st: value -> 'frontier' (in heap) or 'dim' (ruled out)
    const h = [];                                        // heap items { id, v, c }, min-heap by count
    const snap = (at, say, pos = {}, vars = {}, curV = null) => {
      const idx = c => (pos[c] || []).filter(i => i < h.length);
      const mark = {}, am = {};
      for (const c of ['cur', 'cmp', 'swap', 'done']) { am[c] = idx(c); mark[c] = am[c].map(i => h[i].id); }
      const cells = {}, tcls = {};
      for (const u of order) { cells['c' + u] = cnt.get(u); tcls['c' + u] = u === curV ? 'cur' : (st.get(u) || ''); }
      return {
        at, say,
        root: h.length ? h[0].id : null,
        nodes: h.map((x, i) => ({ id: x.id, label: `${x.v} ×${x.c}`, children: [2 * i + 1, 2 * i + 2].filter(c => c < h.length).map(c => h[c].id) })),
        mark,
        arr: { label: 'counts', cells: h.map(x => x.c), mark: am },
        table: { cols: order.map(u => ({ id: 'c' + u, label: String(u) })), rows: [{ id: 'n', label: 'count', cells, cls: tcls }] },
        vars: { nums: nums.join(' '), k, distinct: order.length, heap: h.length, root: h.length ? h[0].c : '-', ...vars },
      };
    };
    yield snap('read', `Step 1: count how often each value appears. Step 2: keep the ${k} most frequent in a min-heap, keyed by count.`);
    for (const x of nums) {
      cnt.set(x, (cnt.get(x) || 0) + 1);
      if (cnt.get(x) === 1) order.push(x);
      yield snap('count', cnt.get(x) === 1 ? `${x} is new: count 1.` : `${x} again: its count is now ${cnt.get(x)}.`, {}, { value: x }, x);
    }
    yield snap('read', `Every value is counted: ${order.map(u => `${u} ×${cnt.get(u)}`).join(', ')}. Now pick the ${k} with the highest counts.`);
    for (const v of order) {
      const c = cnt.get(v), item = { id: 'v' + v, v, c };
      yield snap('each', `${v} appears ${c} times. Is it in the top ${k}?`, {}, { value: v, count: c }, v);
      if (h.length < k) {
        h.push(item);
        st.set(v, 'frontier');
        let i = h.length - 1;
        yield snap('fill', `The heap has room (${h.length} of ${k}), so ${v} (count ${c}) joins it.`, { cur: [i] }, { value: v, count: c }, v);
        while (i > 0 && h[(i - 1) >> 1].c > h[i].c) {
          const p = (i - 1) >> 1;
          yield snap('up', `${h[p].c} is bigger than ${h[i].c}, its child, so swap them.`, { cur: [i], cmp: [p] }, { value: v, count: c }, v);
          const pc = h[p].c, cc = h[i].c;
          [h[p], h[i]] = [h[i], h[p]];
          yield snap('up', `Count ${cc} rises to slot ${p}, and ${pc} drops to slot ${i}.`, { swap: [p, i] }, { value: v, count: c }, v);
          i = p;
        }
      } else if (c > h[0].c) {
        const top = h[0];
        yield snap('compare', `${c} > ${top.c}, the root's count: ${v} belongs in the top ${k}, so ${top.v} must leave.`, { cur: [0] }, { value: v, count: c }, v);
        st.set(top.v, 'dim');
        h[0] = item;
        st.set(v, 'frontier');
        yield snap('replace', `Replace the root with ${v}. ${top.v} is out of the top ${k} now.`, { cur: [0] }, { value: v, count: c }, v);
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = 2 * i + 2;
          let m = i;
          if (l < h.length && h[l].c < h[m].c) m = l;
          if (r < h.length && h[r].c < h[m].c) m = r;
          if (m === i) { yield snap('sift', `Count ${h[i].c} is not bigger than its children, so it stays at the root.`, { cur: [i] }, { value: v, count: c }, v); break; }
          const cc = h[m].c, pc = h[i].c;
          [h[i], h[m]] = [h[m], h[i]];
          yield snap('sift', `Count ${cc} < ${pc}, so ${cc} rises to slot ${i} and ${pc} sinks to slot ${m}.`, { swap: [i, m] }, { value: v, count: c }, v);
          i = m;
        }
      } else {
        st.set(v, 'dim');
        yield snap('compare', `${c} is not more than the root's count ${h[0].c}, so ${v} cannot be in the top ${k}. Skip it.`, { cur: [0] }, { value: v, count: c }, v);
      }
    }
    const out = h.map(x => x.v).sort((a, b) => a - b);
    yield { ...snap('done', `The ${k} most frequent values are ${out.join(', ')}.`, { done: h.map((_, i) => i) }), result: out };
  },
  test({ nums, k }, frames) {
    const last = frames[frames.length - 1];
    const cnt = new Map();
    for (const x of nums) cnt.set(x, (cnt.get(x) || 0) + 1);
    const want = [...cnt.values()].sort((a, b) => b - a).slice(0, k);
    const got = last.result;
    if (new Set(got).size !== got.length) return `repeated value in ${got}`;
    if (got.length !== want.length) return `returned ${got.length} values, should be ${want.length}`;
    if (got.some(v => !cnt.has(v))) return `${got} has a value that is not in the input`;
    const gotCounts = got.map(v => cnt.get(v)).sort((a, b) => b - a);
    if (JSON.stringify(gotCounts) !== JSON.stringify(want)) return `counts ${gotCounts} should be ${want}`;
  },
};
