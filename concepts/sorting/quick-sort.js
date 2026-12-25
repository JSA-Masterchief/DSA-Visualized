// Quick sort (Lomuto partition). Pick the last value as the pivot, move every smaller value to its left, and put the
// pivot between the two sides: it is now in its final place. Then sort each side the same way.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted (worst case for a last-value pivot)': [1, 2, 3, 4, 5, 6, 7], 'Reversed': [9, 8, 7, 6, 5, 4, 3], 'Equal values (also worst case)': [4, 4, 4, 4, 4] } },
  legend: [{ cls: 'pivot', label: 'pivot' }, { cls: 'cmp', label: 'being compared' }, { cls: 'swap', label: 'swapping' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
int partition(vector<int>& a, int lo, int hi) {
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
void quickSort(vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;                          // @base
  int p = partition(a, lo, hi);
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
}
void sortAll(vector<int>& a) {
  quickSort(a, 0, (int)a.size() - 1);           // @end
}`,
    py: `
def partition(a, lo, hi):
    pivot = a[hi]                                # @pivot
    i = lo
    for j in range(lo, hi):                      # @scan
        if a[j] < pivot:                         # @compare
            a[i], a[j] = a[j], a[i]              # @swap
            i += 1
    a[i], a[hi] = a[hi], a[i]                    # @place
    return i

def quick_sort(a, lo, hi):
    if lo >= hi:                                 # @base
        return
    p = partition(a, lo, hi)
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)

def sort_all(a):
    quick_sort(a, 0, len(a) - 1)                 # @end
    return a`,
    js: `
function partition(a, lo, hi) {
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
function quickSort(a, lo, hi) {
  if (lo >= hi) return;                          // @base
  const p = partition(a, lo, hi);
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
}
function sortAll(a) {
  quickSort(a, 0, a.length - 1);                 // @end
  return a;
}`,
  },
  *run(arr) {
    const a = arr.map((v, i) => ({ id: i, v }));
    const n = a.length, done = [];
    let comparisons = 0, swaps = 0;
    const frame = (at, say, { cur = [], cmp = [], swap = [], pivot = [], ptr = {}, range = null, vars = {} } = {}) => ({
      at, say, bars: a.map(x => ({ ...x })),
      mark: { done: [...done], cur, cmp, swap, pivot }, range, ptr,
      vars: { comparisons, swaps, ...vars },
    });
    const qs = function* (lo, hi) {
      if (lo > hi) return;
      if (lo === hi) {
        yield frame('base', `Only ${a[lo].v} is left in positions ${lo} to ${hi}. It is in place.`, { cur: [a[lo].id], range: [lo, hi], vars: { lo, hi } });
        done.push(a[lo].id);
        return;
      }
      const pv = a[hi];
      yield frame('pivot', `Pivot ${pv.v} is the last value in positions ${lo} to ${hi}. Smaller values will go to its left.`,
        { pivot: [pv.id], range: [lo, hi], ptr: { i: lo, j: lo }, vars: { lo, hi, pivot: pv.v } });
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        const less = a[j].v < pv.v;
        yield frame('compare', less ? `${a[j].v} < ${pv.v}: it belongs left of the pivot.` : `${a[j].v} ≥ ${pv.v}: it stays right of the pivot.`,
          { pivot: [pv.id], cmp: [a[j].id], range: [lo, hi], ptr: { i, j }, vars: { lo, hi, pivot: pv.v, i, j } });
        if (less) {
          const small = a[j].v, big = a[i].v, moved = i !== j;
          [a[i], a[j]] = [a[j], a[i]];
          if (moved) swaps++;
          yield frame('swap', moved ? `Swap: ${small} moves left to position ${i}, and ${big} moves right.` : `${small} is already in the left part.`,
            { pivot: [pv.id], swap: moved ? [a[i].id, a[j].id] : [], range: [lo, hi], ptr: { i, j }, vars: { lo, hi, pivot: pv.v, i, j } });
          i++;
        }
      }
      if (i !== hi) swaps++;
      [a[i], a[hi]] = [a[hi], a[i]];
      yield frame('place', `Put the pivot ${pv.v} at position ${i}. Smaller values are to its left, bigger ones to its right: it is done.`,
        { swap: [a[i].id, a[hi].id], range: [lo, hi], ptr: { i }, vars: { lo, hi, pivot: pv.v } });
      done.push(pv.id);
      yield* qs(lo, i - 1);
      yield* qs(i + 1, hi);
    };
    if (n) yield* qs(0, n - 1);
    yield frame('end', `Sorted in ${comparisons} comparisons. The pivots went to their final places one at a time.`,
      { done: a.map(x => x.id) });
  },
  test(arr, frames) {
    const got = frames[frames.length - 1].bars.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
