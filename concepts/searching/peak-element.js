// Find a peak (a value bigger than its neighbours) by binary search on the slope. Look at the middle and the value
// after it. If the slope rises there, a peak must lie to the right, because the values cannot keep rising past the
// end of the array forever. If it falls, the middle or something to its left is a peak. Each look halves the range.
const span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [1, 2, 1, 3, 5, 6, 4], size: [1, 14], range: [1, 99],
    parse: text => {
      const a = text.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!a.length || a.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas, like 1, 2, 1, 3, 5.');
      if (a.length > 14) throw new Error('Use 14 numbers or fewer.');
      for (let i = 0; i + 1 < a.length; i++) if (a[i] === a[i + 1]) throw new Error(`${a[i]} is repeated next to itself. Neighbours must differ, or there may be no peak.`);
      return a;
    },
    random: (n, rnd) => {
      const a = [];
      for (let k = 0; k < Math.max(3, n); k++) {
        let v;
        do v = rnd(1, 99); while (k && v === a[k - 1]);
        a.push(v);
      }
      return a;
    },
    presets: {
      'Rising all the way (peak at the end)': [1, 2, 3, 4, 5],
      'Falling all the way (peak at the start)': [5, 4, 3, 2, 1],
      'Single value (it is a peak)': [7],
    },
  },
  legend: [
    { cls: 'cur', label: 'middle (being checked)' },
    { cls: 'cmp', label: 'pair being compared' },
    { cls: 'dim', label: 'ruled out' },
    { cls: 'done', label: 'peak' },
  ],
  code: {
    cpp: `
// Any peak will do. isPeak checks one index against its neighbours, and the search keeps a range that holds one.
bool isPeak(const vector<int>& a, int i) {
  bool leftOk = i == 0 || a[i] > a[i - 1];
  bool rightOk = i == (int)a.size() - 1 || a[i] > a[i + 1];
  return leftOk && rightOk;
}
int findPeak(const vector<int>& a) {
  if (a.empty()) return -1;                      // no values, so no peak
  int lo = 0, hi = a.size() - 1;                 // @init
  while (lo < hi) {                              // @loop
    int mid = lo + (hi - lo) / 2;                // @mid
    if (a[mid] < a[mid + 1])                     // @rising
      lo = mid + 1;                              // @right
    else
      hi = mid;                                  // @falling
  }
  return isPeak(a, lo) ? lo : -1;                // @peak
}`,
    py: `
def is_peak(a, i):
    left_ok = i == 0 or a[i] > a[i - 1]
    right_ok = i == len(a) - 1 or a[i] > a[i + 1]
    return left_ok and right_ok

def find_peak(a):
    if not a:
        return -1                                # no values, so no peak
    lo, hi = 0, len(a) - 1                       # @init
    while lo < hi:                               # @loop
        mid = (lo + hi) // 2                     # @mid
        if a[mid] < a[mid + 1]:                  # @rising
            lo = mid + 1                         # @right
        else:
            hi = mid                             # @falling
    return lo if is_peak(a, lo) else -1         # @peak`,
    js: `
function isPeak(a, i) {
  const leftOk = i === 0 || a[i] > a[i - 1];
  const rightOk = i === a.length - 1 || a[i] > a[i + 1];
  return leftOk && rightOk;
}
function findPeak(a) {
  if (a.length === 0) return -1;                 // no values, so no peak
  let lo = 0, hi = a.length - 1;                 // @init
  while (lo < hi) {                              // @loop
    const mid = lo + ((hi - lo) >> 1);           // @mid
    if (a[mid] < a[mid + 1])                     // @rising
      lo = mid + 1;                              // @right
    else
      hi = mid;                                  // @falling
  }
  return isPeak(a, lo) ? lo : -1;                // @peak
}`,
  },
  *run(a) {
    const n = a.length;
    let lo = 0, hi = n - 1, looks = 0;
    const slope = Array(n).fill(null);
    const f = (at, say, { cur = [], cmp = [], ptr, done = [], vars = {}, result } = {}) => ({
      at, say, cells: a,
      win: lo < hi ? [lo, hi] : [lo, lo],
      mark: { cur, cmp, done, dim: span(0, n - 1).filter(i => i < lo || i > hi) },
      ptr: ptr || { lo, hi },
      rows: [{ label: 'a[i] vs a[i+1]', cells: slope.map(s => s), mark: { cur } }],
      vars: { lo, hi, looks, ...vars, ...(result === undefined ? {} : { result }) },
    });
    yield f('init', `Range is the whole array: lo = 0, hi = ${n - 1}. Values beyond the ends count as very small, so a peak always exists.`);
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      looks++;
      yield f('mid', `Middle is index ${mid}. Compare ${a[mid]} with the value after it, ${a[mid + 1]}.`,
        { cur: [mid], cmp: [mid + 1], ptr: { lo, mid, hi }, vars: { mid } });
      if (a[mid] < a[mid + 1]) {
        slope[mid] = '<';
        lo = mid + 1;
        yield f(['rising', 'right'], `${a[mid]} < ${a[mid + 1]}: the slope rises here, so a peak must lie to the right. lo moves to ${lo}.`,
          { cur: [mid], cmp: [mid + 1], vars: { mid } });
      } else {
        slope[mid] = '>';
        hi = mid;
        yield f('falling', `${a[mid]} > ${a[mid + 1]}: the slope falls here, so index ${mid} or something left of it is a peak. hi moves to ${hi}.`,
          { cur: [mid], cmp: [mid + 1], vars: { mid } });
      }
    }
    yield f('peak', `lo and hi meet at index ${lo}, holding ${a[lo]}. It is bigger than its neighbours, so it is a peak after ${looks} look${looks > 1 ? 's' : ''}.`,
      { done: [lo], ptr: { lo }, vars: { peak: a[lo] }, result: lo });
  },
  test(a, frames) {
    const p = frames[frames.length - 1].vars.result;
    if (!Number.isInteger(p) || p < 0 || p >= a.length) return `index ${p} is outside the array`;
    const left = p > 0 ? a[p - 1] : -Infinity, right = p < a.length - 1 ? a[p + 1] : -Infinity;
    if (!(a[p] > left && a[p] > right)) return `index ${p} (value ${a[p]}) is not a peak`;
  },
};
