// Quickselect: find the k-th smallest value without sorting everything. Partition around a pivot exactly as quick
// sort does (Lomuto). The pivot lands in its final place, so if that place is the one we want we are done; otherwise
// only one side can hold the answer, and we recurse into that side alone.
const ord = x => x + (x % 10 === 1 && x % 100 !== 11 ? 'st' : x % 10 === 2 && x % 100 !== 12 ? 'nd' : x % 10 === 3 && x % 100 !== 13 ? 'rd' : 'th');

// The input is the values, then | and k, counting from 1: "5, 1, 4, 2, 8, 3, 7 | 3" finds the 3rd smallest, 3.
function parseSelect(text) {
  const [l, r] = text.split('|');
  if (r === undefined || !r.trim()) throw new Error('Write the values, then | and k: 5, 1, 4, 2, 8 | 3 finds the 3rd smallest.');
  const arr = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas.');
  if (arr.length > 14) throw new Error('Use 14 numbers or fewer.');
  const k = Number(r.trim());
  if (!Number.isInteger(k) || k < 1 || k > arr.length) throw new Error(`k must be a whole number from 1 to ${arr.length}.`);
  return { arr, k };
}

export default {
  viz: 'bars',
  input: {
    kind: 'array', value: { arr: [5, 1, 4, 2, 8, 3, 7], k: 3 }, size: [1, 14], range: [1, 60],
    parse: parseSelect,
    format: v => v.arr.join(', ') + ' | ' + v.k,
    random: (n, rnd) => {
      const arr = Array.from({ length: Math.max(3, n) }, () => rnd(1, 60));
      return { arr, k: rnd(1, arr.length) };
    },
    presets: {
      'Smallest value (k = 1)': { arr: [5, 1, 4, 2, 8, 3, 7], k: 1 },
      'Already sorted, k at the end (worst case)': { arr: [1, 2, 3, 4, 5, 6, 7, 8], k: 8 },
      'Equal values': { arr: [4, 4, 4, 4, 4], k: 3 },
    },
  },
  legend: [
    { cls: 'pivot', label: 'pivot' },
    { cls: 'cmp', label: 'being compared' },
    { cls: 'swap', label: 'swapping' },
    { cls: 'done', label: 'pivot in its final place' },
    { cls: 'dim', label: 'ruled out' },
  ],
  code: {
    cpp: `
int lomuto(vector<int>& a, int lo, int hi) {
  int pivot = a[hi];                             // @pivot
  int i = lo;
  for (int j = lo; j < hi; j++) {                // @scan
    if (a[j] < pivot) {                          // @compare
      swap(a[i], a[j]);                          // @swap
      i++;
    }
  }
  swap(a[i], a[hi]);                             // @place
  return i;
}
int quickSelect(vector<int>& a, int k) {         // k is the index in sorted order, from 0
  int lo = 0, hi = a.size() - 1;                 // @init
  while (lo < hi) {                              // @loop
    int p = lomuto(a, lo, hi);                   // @partition
    if (p == k) return a[p];                     // @found
    if (k < p) hi = p - 1;                       // @left
    else lo = p + 1;                             // @right
  }
  return a[lo];                                  // @single
}`,
    py: `
def lomuto(a, lo, hi):
    pivot = a[hi]                                # @pivot
    i = lo
    for j in range(lo, hi):                      # @scan
        if a[j] < pivot:                         # @compare
            a[i], a[j] = a[j], a[i]              # @swap
            i += 1
    a[i], a[hi] = a[hi], a[i]                    # @place
    return i

def quick_select(a, k):                          # k is the index in sorted order, from 0
    lo, hi = 0, len(a) - 1                       # @init
    while lo < hi:                               # @loop
        p = lomuto(a, lo, hi)                    # @partition
        if p == k:
            return a[p]                          # @found
        if k < p:
            hi = p - 1                           # @left
        else:
            lo = p + 1                           # @right
    return a[lo]                                 # @single`,
    js: `
function lomuto(a, lo, hi) {
  const pivot = a[hi];                           // @pivot
  let i = lo;
  for (let j = lo; j < hi; j++) {                // @scan
    if (a[j] < pivot) {                          // @compare
      [a[i], a[j]] = [a[j], a[i]];               // @swap
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]];                 // @place
  return i;
}
function quickSelect(a, k) {                     // k is the index in sorted order, from 0
  let lo = 0, hi = a.length - 1;                 // @init
  while (lo < hi) {                              // @loop
    const p = lomuto(a, lo, hi);                 // @partition
    if (p === k) return a[p];                    // @found
    if (k < p) hi = p - 1;                       // @left
    else lo = p + 1;                             // @right
  }
  return a[lo];                                  // @single
}`,
  },
  *run({ arr, k }) {
    const a = arr.map((v, i) => ({ id: i, v }));
    const n = a.length, K = k - 1, done = [];
    let lo = 0, hi = n - 1, comparisons = 0, swaps = 0;
    const frame = (at, say, { cur = [], cmp = [], swap = [], pivot = [], ptr = {}, vars = {}, result, doneNow = [] } = {}) => {
      const settled = [...done, ...doneNow];
      return {
        at, say,
        bars: a.map(x => ({ ...x })),
        range: lo <= hi ? [lo, hi] : null,
        mark: {
          done: settled, cur, cmp, swap, pivot,
          dim: a.map((_, i) => i).filter(i => (i < lo || i > hi) && !settled.includes(a[i].id)).map(i => a[i].id),
        },
        ptr: { k: K, ...ptr },
        vars: { 'k (1 = smallest)': k, lo, hi, comparisons, swaps, ...vars, ...(result === undefined ? {} : { result }) },
      };
    };
    yield frame('init', `Find the ${ord(k)} smallest of ${n} values: it belongs at index ${K} once sorted. Partition, then keep only the side that holds index ${K}.`);
    while (lo < hi) {
      const pv = a[hi];
      yield frame('pivot', `Pivot ${pv.v}, the last value in positions ${lo} to ${hi}. Smaller values will go to its left.`,
        { pivot: [pv.id], ptr: { i: lo, j: lo }, vars: { pivot: pv.v } });
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        const less = a[j].v < pv.v;
        yield frame('compare', less ? `${a[j].v} < ${pv.v}: it belongs left of the pivot.` : `${a[j].v} ≥ ${pv.v}: it stays right of the pivot.`,
          { pivot: [pv.id], cmp: [a[j].id], ptr: { i, j }, vars: { pivot: pv.v } });
        if (less) {
          const small = a[j].v, big = a[i].v, moved = i !== j;
          if (moved) { [a[i], a[j]] = [a[j], a[i]]; swaps++; }
          yield frame('swap', moved ? `Swap: ${small} moves left to position ${i}, and ${big} moves right.` : `${small} is already in the left part, so nothing moves.`,
            { pivot: [pv.id], swap: moved ? [a[i].id, a[j].id] : [], ptr: { i, j }, vars: { pivot: pv.v } });
          i++;
        }
      }
      if (i !== hi) swaps++;
      [a[i], a[hi]] = [a[hi], a[i]];
      done.push(pv.id);
      const p = i;
      yield frame('place', `Put the pivot ${pv.v} at position ${p}. Smaller values are to its left and bigger ones to its right: it is in its final place.`,
        { swap: [a[p].id, a[hi].id], ptr: { i: p }, vars: { pivot: pv.v } });
      if (p === K) {
        yield frame('found', `The pivot landed on index ${p}, which is index ${K}. ${pv.v} is the ${ord(k)} smallest.`,
          { cur: [pv.id], result: pv.v });
        return;
      }
      if (K < p) {
        hi = p - 1;
        yield frame('left', `${K} < ${p}: the ${ord(k)} smallest is left of the pivot. Drop the right side and recurse only on the left.`, { cur: [] });
      } else {
        lo = p + 1;
        yield frame('right', `${K} > ${p}: the answer is right of the pivot. Drop the left side and recurse only on the right.`, { cur: [] });
      }
    }
    yield frame('single', `Only index ${lo} is left, holding ${a[lo].v}. That is the ${ord(k)} smallest.`,
      { cur: [a[lo].id], doneNow: [a[lo].id], result: a[lo].v });
  },
  test({ arr, k }, frames) {
    const want = [...arr].sort((x, y) => x - y)[k - 1];
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected the ${k}th smallest to be ${want}, got ${got}`;
  },
};
