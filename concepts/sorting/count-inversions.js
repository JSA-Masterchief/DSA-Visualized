// Counting inversions: pairs (i, j) with i < j and a[i] > a[j]. Merge sort finds them for free. While merging two sorted
// halves, when a value on the right is taken before the values still waiting on the left, it is smaller than every one
// of them, so it forms one inversion with each. Equal values are not inversions, so ties take the left value first.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [2, 4, 1, 3, 5], size: [2, 14], range: [1, 60],
    presets: { 'Sorted: no inversions': [1, 2, 3, 4, 5, 6], 'Reversed: every pair is an inversion': [5, 4, 3, 2, 1], 'Equal values are not inversions': [3, 1, 3] } },
  legend: [{ cls: 'cmp', label: 'being compared' }, { cls: 'swap', label: 'moving (down to the buffer, up to the array)' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
long long mergeCount(vector<int>& a, vector<int>& buf, int lo, int mid, int hi) {
  for (int k = lo; k <= hi; k++) buf[k] = a[k];          // @copy
  int i = lo, j = mid + 1;
  long long inv = 0;
  for (int k = lo; k <= hi; k++) {
    if (i > mid) a[k] = buf[j++];                        // @restRight
    else if (j > hi) a[k] = buf[i++];                    // @restLeft
    else if (buf[j] < buf[i]) {                          // @compare
      a[k] = buf[j++];                                   // @takeRight
      inv += mid - i + 1;                                // @count
    }
    else a[k] = buf[i++];                                // @takeLeft
  }
  return inv;
}

long long countInversions(vector<int>& a, vector<int>& buf, int lo, int hi) {
  if (lo >= hi) return 0;                                // @base
  int mid = lo + (hi - lo) / 2;                          // @split
  long long inv = countInversions(a, buf, lo, mid) + countInversions(a, buf, mid + 1, hi);
  return inv + mergeCount(a, buf, lo, mid, hi);          // @merge
}

long long countAll(vector<int> a) {
  vector<int> buf(a.size());
  return countInversions(a, buf, 0, (int)a.size() - 1);  // @end
}`,
    py: `
def merge_count(a, buf, lo, mid, hi):
    for k in range(lo, hi + 1):                          # @copy
        buf[k] = a[k]
    i, j, inv = lo, mid + 1, 0
    for k in range(lo, hi + 1):
        if i > mid:
            a[k] = buf[j]                                # @restRight
            j += 1
        elif j > hi:
            a[k] = buf[i]                                # @restLeft
            i += 1
        elif buf[j] < buf[i]:                            # @compare
            a[k] = buf[j]                                # @takeRight
            j += 1
            inv += mid - i + 1                           # @count
        else:
            a[k] = buf[i]                                # @takeLeft
            i += 1
    return inv

def count_inversions(a, buf, lo, hi):
    if lo >= hi:                                         # @base
        return 0
    mid = (lo + hi) // 2                                 # @split
    inv = count_inversions(a, buf, lo, mid) + count_inversions(a, buf, mid + 1, hi)
    return inv + merge_count(a, buf, lo, mid, hi)        # @merge

def count_all(a):
    return count_inversions(list(a), [0] * len(a), 0, len(a) - 1)   # @end`,
    js: `
function mergeCount(a, buf, lo, mid, hi) {
  for (let k = lo; k <= hi; k++) buf[k] = a[k];          // @copy
  let i = lo, j = mid + 1, inv = 0;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) a[k] = buf[j++];                        // @restRight
    else if (j > hi) a[k] = buf[i++];                    // @restLeft
    else if (buf[j] < buf[i]) {                          // @compare
      a[k] = buf[j++];                                   // @takeRight
      inv += mid - i + 1;                                // @count
    } else a[k] = buf[i++];                              // @takeLeft
  }
  return inv;
}

function countInversions(a, buf, lo, hi) {
  if (lo >= hi) return 0;                                // @base
  const mid = Math.floor((lo + hi) / 2);                 // @split
  const inv = countInversions(a, buf, lo, mid) + countInversions(a, buf, mid + 1, hi);
  return inv + mergeCount(a, buf, lo, mid, hi);          // @merge
}

function countAll(a) {
  return countInversions([...a], new Array(a.length), 0, a.length - 1);   // @end
}`,
  },
  *run(arr) {
    const main = arr.map((v, i) => ({ id: i, v }));
    const n = main.length;
    const buf = new Array(n).fill(null);
    let inversions = 0, comparisons = 0;
    const holes = () => main.map((x, i) => (x ? null : `hole${i}`)).filter(Boolean);
    const frame = (at, say, { cmp = [], swap = [], ptr = {}, range = null, split = null, done = [], vars = {} } = {}) => ({
      at, say,
      bars: main.map((x, i) => (x ? { ...x } : { id: `hole${i}`, v: '' })),
      aux: buf.filter(Boolean).map(x => ({ ...x })), auxLabel: 'buffer',
      mark: { done, cmp, swap, dim: holes() },
      range, split: split || [], ptr,
      vars: { inversions, comparisons, ...vars },
    });
    const merge = function* (lo, mid, hi) {
      const range = [lo, hi];
      for (let k = lo; k <= hi; k++) {
        buf[k] = { ...main[k], slot: k };
        main[k] = null;
        yield frame('copy', `Copy ${buf[k].v} down into the buffer. Position ${k} is free now.`, { range, swap: [buf[k].id], ptr: { k } });
      }
      let i = lo, j = mid + 1;
      for (let k = lo; k <= hi; k++) {
        const L = i <= mid ? buf[i] : null, R = j <= hi ? buf[j] : null;
        let from, how, say, inv = 0;
        if (i > mid) { from = j++; how = 'restRight'; say = `The left half is used up. Take ${buf[from].v} from the right half into position ${k}.`; }
        else if (j > hi) { from = i++; how = 'restLeft'; say = `The right half is used up. Take ${buf[from].v} from the left half into position ${k}.`; }
        else if (R.v < L.v) {
          const waiting = buf.slice(i, mid + 1).filter(Boolean).map(x => x.v);
          inv = waiting.length;
          inversions += inv;
          from = j++; how = 'takeRight';
          say = `${R.v} < ${L.v}: ${R.v} is smaller than ${waiting.join(', ')} still waiting on the left, so it makes ${inv} inversion${inv > 1 ? 's' : ''}.`;
        } else { from = i++; how = 'takeLeft'; say = `${L.v} ≤ ${R.v}: take ${L.v}. Equal values keep their order, so this is no inversion.`; }
        if (R && L) comparisons++;
        const item = buf[from];
        main[k] = { id: item.id, v: item.v };
        buf[from] = null;
        const cmp = [L, R].filter(Boolean).map(x => x.id);
        const ptr = {};
        if (i <= mid) ptr.i = i;
        if (j <= hi) ptr.j = j;
        ptr.k = k;
        yield frame(how === 'takeRight' ? ['takeRight', 'count'] : how, say, { range, cmp, swap: [item.id], ptr, vars: { lo, hi } });
      }
    };
    const sort = function* (lo, hi) {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      yield frame('split', `Split positions ${lo} to ${hi} into halves ${lo} to ${mid} and ${mid + 1} to ${hi}. Count inversions inside each half first.`,
        { range: [lo, hi], split: [mid + 1], vars: { lo, hi } });
      yield* sort(lo, mid);
      yield* sort(mid + 1, hi);
      yield* merge(lo, mid, hi);
    };
    if (n) yield* sort(0, n - 1);
    yield frame('end', `${inversions} inversion${inversions === 1 ? '' : 's'} counted in ${comparisons} comparisons. The array is sorted as a side effect.`, {
      done: main.map(x => x.id),
    });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1];
    let want = 0;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) want++;
    if (last.vars.inversions !== want) return `expected ${want} inversions, got ${last.vars.inversions}`;
    const got = last.bars.map(b => b.v), sorted = [...arr].sort((x, y) => x - y);
    if (JSON.stringify(got) !== JSON.stringify(sorted)) return `array not sorted: ${got}`;
  },
};
