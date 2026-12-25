// Merge sort: split the array in half until single values remain, then merge sorted halves. Each merge copies its
// values down into a buffer row, then takes the smallest front value back up, in order. Ties take the left value
// first, so equal values keep their order (the sort is stable).
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted': [1, 2, 3, 4, 5, 6, 7, 8], 'Reversed': [8, 7, 6, 5, 4, 3, 2, 1], 'Equal values keep their order': [4, 2, 4, 1, 2, 4] } },
  legend: [{ cls: 'cmp', label: 'being compared' }, { cls: 'swap', label: 'moving (down to the buffer, up to the array)' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
void merge(vector<int>& a, vector<int>& buf, int lo, int mid, int hi) {
  for (int k = lo; k <= hi; k++) buf[k] = a[k];  // @copy
  int i = lo, j = mid + 1;
  for (int k = lo; k <= hi; k++) {
    if (i > mid) a[k] = buf[j++];                // @restRight
    else if (j > hi) a[k] = buf[i++];            // @restLeft
    else if (buf[j] < buf[i]) a[k] = buf[j++];   // @takeRight
    else a[k] = buf[i++];                        // @takeLeft
  }
}
void mergeSort(vector<int>& a, vector<int>& buf, int lo, int hi) {
  if (lo >= hi) return;
  int mid = lo + (hi - lo) / 2;                  // @split
  mergeSort(a, buf, lo, mid);
  mergeSort(a, buf, mid + 1, hi);
  merge(a, buf, lo, mid, hi);
}
void sortAll(vector<int>& a) {
  vector<int> buf(a.size());
  mergeSort(a, buf, 0, (int)a.size() - 1);       // @end
}`,
    py: `
def merge(a, buf, lo, mid, hi):
    for k in range(lo, hi + 1):                  # @copy
        buf[k] = a[k]
    i, j = lo, mid + 1
    for k in range(lo, hi + 1):
        if i > mid:
            a[k] = buf[j]                        # @restRight
            j += 1
        elif j > hi:
            a[k] = buf[i]                        # @restLeft
            i += 1
        elif buf[j] < buf[i]:
            a[k] = buf[j]                        # @takeRight
            j += 1
        else:
            a[k] = buf[i]                        # @takeLeft
            i += 1

def merge_sort(a, buf, lo, hi):
    if lo >= hi:
        return
    mid = (lo + hi) // 2                         # @split
    merge_sort(a, buf, lo, mid)
    merge_sort(a, buf, mid + 1, hi)
    merge(a, buf, lo, mid, hi)

def sort_all(a):
    buf = [0] * len(a)
    merge_sort(a, buf, 0, len(a) - 1)            # @end
    return a`,
    js: `
function merge(a, buf, lo, mid, hi) {
  for (let k = lo; k <= hi; k++) buf[k] = a[k];  // @copy
  let i = lo, j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) a[k] = buf[j++];                // @restRight
    else if (j > hi) a[k] = buf[i++];            // @restLeft
    else if (buf[j] < buf[i]) a[k] = buf[j++];   // @takeRight
    else a[k] = buf[i++];                        // @takeLeft
  }
}
function mergeSort(a, buf, lo, hi) {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);         // @split
  mergeSort(a, buf, lo, mid);
  mergeSort(a, buf, mid + 1, hi);
  merge(a, buf, lo, mid, hi);
}
function sortAll(a) {
  const buf = new Array(a.length);
  mergeSort(a, buf, 0, a.length - 1);            // @end
  return a;
}`,
  },
  *run(arr) {
    const main = arr.map((v, i) => ({ id: i, v }));
    const n = main.length;
    const buf = new Array(n).fill(null);
    let comparisons = 0, copies = 0;
    const holes = () => main.map((x, i) => (x ? null : `hole${i}`)).filter(Boolean);
    const frame = (at, say, { cmp = [], swap = [], ptr = {}, range = null, split = null, done = [], vars = {} } = {}) => ({
      at, say,
      bars: main.map((x, i) => (x ? { ...x } : { id: `hole${i}`, v: '' })),
      aux: buf.filter(Boolean).map(x => ({ ...x })), auxLabel: 'buffer',
      mark: { done, cmp, swap, dim: holes() },
      range, split: split || [], ptr, vars: { comparisons, copies, ...vars },
    });
    const merge = function* (lo, mid, hi) {
      const range = [lo, hi];
      for (let k = lo; k <= hi; k++) {
        buf[k] = { ...main[k], slot: k };
        main[k] = null;
        copies++;
        yield frame('copy', `Copy ${buf[k].v} down into the buffer. Position ${k} is free now.`,
          { range, swap: [buf[k].id], ptr: { k }, vars: { lo, hi } });
      }
      let i = lo, j = mid + 1;
      for (let k = lo; k <= hi; k++) {
        const L = i <= mid ? buf[i] : null, R = j <= hi ? buf[j] : null;
        let from, how;
        if (i > mid) { from = j++; how = 'restRight'; }
        else if (j > hi) { from = i++; how = 'restLeft'; }
        else if (R.v < L.v) { from = j++; how = 'takeRight'; }
        else { from = i++; how = 'takeLeft'; }
        const item = buf[from];
        let say;
        if (how === 'restRight') say = `The left half is used up. Take ${item.v} from the right half into position ${k}.`;
        else if (how === 'restLeft') say = `The right half is used up. Take ${item.v} from the left half into position ${k}.`;
        else if (how === 'takeRight') say = `${R.v} < ${L.v}: take the smaller, ${R.v}, into position ${k}.`;
        else say = `${L.v} ≤ ${R.v}: take ${L.v} into position ${k}. On a tie the left value goes first.`;
        if (R && L) comparisons++;
        main[k] = { id: item.id, v: item.v };
        buf[from] = null;
        const cmp = [L, R].filter(Boolean).map(x => x.id);
        const ptr = {};
        if (i <= mid) ptr.i = i;
        if (j <= hi) ptr.j = j;
        ptr.k = k;
        yield frame(how, say, { range, cmp, swap: [item.id], ptr, vars: { lo, hi } });
      }
    };
    const sort = function* (lo, hi) {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      yield frame('split', `Split positions ${lo} to ${hi} into two halves, ${lo} to ${mid} and ${mid + 1} to ${hi}.`,
        { range: [lo, hi], split: [mid + 1], vars: { lo, hi } });
      yield* sort(lo, mid);
      yield* sort(mid + 1, hi);
      yield* merge(lo, mid, hi);
    };
    if (n) yield* sort(0, n - 1);
    yield frame('end', `Sorted in ${comparisons} comparisons. Every merge kept equal values in their original order.`,
      { done: main.map(x => x.id) });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].bars;
    const got = last.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
    for (let i = 1; i < last.length; i++) if (last[i].v === last[i - 1].v && last[i].id < last[i - 1].id) return 'equal values changed order';
  },
};
