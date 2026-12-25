// Lower bound: the first index whose value is at least x (the number of values smaller than x). It is binary search
// with a half-open range [lo, hi): when the middle is too small, the answer is to its right; otherwise the middle
// might be the first one that is big enough, so it stays in range.
export default {
  viz: 'array',
  input: { kind: 'search', value: { arr: [1, 3, 3, 3, 5, 8, 8, 12], target: 3 }, size: [1, 16], range: [1, 99],
    presets: { 'Duplicates: the first one': { arr: [1, 3, 3, 3, 5, 8, 8, 12], target: 3 }, 'Target past the end': { arr: [2, 4, 6, 8], target: 9 }, 'Target before all': { arr: [2, 4, 6, 8], target: 1 } } },
  legend: [{ cls: 'cmp', label: 'middle (being checked)' }, { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'the answer' }],
  code: {
    cpp: `
int lowerBound(const vector<int>& a, int x) {
  int lo = 0, hi = a.size();                 // @init
  while (lo < hi) {                          // @loop
    int mid = lo + (hi - lo) / 2;            // @mid
    if (a[mid] < x)                          // @check
      lo = mid + 1;                          // @right
    else
      hi = mid;                              // @left
  }
  return lo;                                 // @answer
}`,
    py: `
def lower_bound(a, x):
    lo, hi = 0, len(a)                       # @init
    while lo < hi:                           # @loop
        mid = (lo + hi) // 2                 # @mid
        if a[mid] < x:                       # @check
            lo = mid + 1                     # @right
        else:
            hi = mid                         # @left
    return lo                                # @answer`,
    js: `
function lowerBound(a, x) {
  let lo = 0, hi = a.length;                 // @init
  while (lo < hi) {                          // @loop
    const mid = lo + ((hi - lo) >> 1);       // @mid
    if (a[mid] < x)                          // @check
      lo = mid + 1;                          // @right
    else
      hi = mid;                              // @left
  }
  return lo;                                 // @answer
}`,
  },
  *run({ arr, target }) {
    const a = [...arr].sort((p, q) => p - q), x = target, n = a.length;
    let lo = 0, hi = n, looks = 0;
    const f = (at, say, { mark = {}, ptr, result } = {}) => ({
      at, say,
      cells: a,
      mark: { dim: a.map((_, i) => i).filter(i => i < lo || i >= hi), ...mark },
      ptr: ptr || { lo, hi },
      note: `find the first value ≥ ${x}`,
      vars: { x, lo, hi, looks, ...(result === undefined ? {} : { result }) },
    });
    yield f('init', `Range is the whole array: lo = 0, hi = ${n} (hi is one past the end).`);
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      looks++;
      yield f('mid', `Middle is index ${mid}, holding ${a[mid]}.`, { mark: { cmp: [mid] }, ptr: { lo, mid, hi } });
      if (a[mid] < x) {
        yield f('check', `${a[mid]} < ${x}: everything up to index ${mid} is too small. The answer is further right.`,
          { mark: { cmp: [mid] }, ptr: { lo, mid, hi } });
        lo = mid + 1;
        yield f('right', `Move lo to ${lo}. The range is now [${lo}, ${hi}).`, { ptr: { lo, hi } });
      } else {
        yield f('check', `${a[mid]} ≥ ${x}: index ${mid} could be the first one that is big enough. Keep it in range.`,
          { mark: { cmp: [mid] }, ptr: { lo, mid, hi } });
        hi = mid;
        yield f('left', `Move hi to ${hi}. The range is now [${lo}, ${hi}).`, { ptr: { lo, hi } });
      }
    }
    const note = lo < n ? `a[${lo}] = ${a[lo]} is the first value ≥ ${x}` : `no value is ≥ ${x}`;
    yield f('answer', `lo = hi = ${lo}: ${lo < n ? `index ${lo} is the first value at least ${x}.` : `every value is smaller than ${x}, so the answer is the end, ${n}.`}`,
      { mark: { done: lo < n ? [lo] : [], dim: [] }, ptr: { lo }, result: lo });
  },
  test({ arr, target }, frames) {
    const want = arr.filter(v => v < target).length;
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
