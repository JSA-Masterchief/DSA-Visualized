// Binary search on a sorted array: compare the middle value with the target and discard the half that cannot
// contain it. Every look halves what is left, so n items need about log2(n) looks.
export default {
  viz: 'array',
  input: { kind: 'search', value: { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 }, size: [1, 16], range: [1, 99],
    presets: { 'Target at the start': { arr: [3, 9, 14, 20, 27, 31, 40], target: 3 }, 'Target missing': { arr: [1, 4, 9, 16, 25, 36, 49, 64], target: 30 }, 'One element': { arr: [7], target: 7 } } },
  legend: [{ cls: 'cmp', label: 'middle (being checked)' }, { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'found' }],
  code: {
    cpp: `
int binarySearch(const vector<int>& a, int target) {
  int lo = 0, hi = a.size() - 1;                    // @init
  while (lo <= hi) {                                // @loop
    int mid = lo + (hi - lo) / 2;                   // @mid
    if (a[mid] == target) return mid;               // @found
    if (a[mid] < target) lo = mid + 1;              // @right
    else hi = mid - 1;                              // @left
  }
  return -1;                                        // @missing
}`,
    py: `
def binary_search(a, target):
    lo, hi = 0, len(a) - 1                          # @init
    while lo <= hi:                                 # @loop
        mid = (lo + hi) // 2                        # @mid
        if a[mid] == target:                        # @found
            return mid
        if a[mid] < target:                         # @right
            lo = mid + 1
        else:                                       # @left
            hi = mid - 1
    return -1                                       # @missing`,
    js: `
function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;                    // @init
  while (lo <= hi) {                                // @loop
    const mid = lo + ((hi - lo) >> 1);              // @mid
    if (a[mid] === target) return mid;              // @found
    if (a[mid] < target) lo = mid + 1;              // @right
    else hi = mid - 1;                              // @left
  }
  return -1;                                        // @missing
}`,
  },
  *run({ arr, target }) {
    let lo = 0, hi = arr.length - 1, looks = 0;
    const out = [];
    const f = (at, say, extra = {}) => {
      const dim = arr.map((_, i) => i).filter(i => i < lo || i > hi);
      return { at, say, cells: arr, note: `target = ${target}`, mark: { dim, ...extra.mark }, ptr: extra.ptr || { lo, hi }, vars: { target, lo, hi, looks, ...extra.vars } };
    };
    yield f('init', `Search the whole array: lo = 0, hi = ${hi}.`);
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      looks++;
      yield f('mid', `Look at the middle: index ${mid} holds ${arr[mid]}.`, { mark: { cmp: [mid] }, ptr: { lo, mid, hi }, vars: { mid } });
      if (arr[mid] === target) {
        yield f('found', `${arr[mid]} is the target. Found at index ${mid} after ${looks} look${looks > 1 ? 's' : ''}.`, { mark: { done: [mid] }, ptr: { mid }, vars: { mid, result: mid } });
        return;
      }
      if (arr[mid] < target) {
        yield f('right', `${arr[mid]} < ${target}, so the target can only be to the right. Drop the left half.`, { mark: { cmp: [mid] }, ptr: { lo, mid, hi }, vars: { mid } });
        lo = mid + 1;
      } else {
        yield f('left', `${arr[mid]} > ${target}, so the target can only be to the left. Drop the right half.`, { mark: { cmp: [mid] }, ptr: { lo, mid, hi }, vars: { mid } });
        hi = mid - 1;
      }
      yield f('loop', lo <= hi ? `${hi - lo + 1} candidate${hi - lo ? 's' : ''} left.` : 'Nothing left to check.');
    }
    yield f('missing', `lo passed hi: ${target} is not in the array. Return -1 after ${looks} looks.`, { ptr: {}, vars: { result: -1 } });
  },
  test({ arr, target }, frames) {
    const last = frames[frames.length - 1];
    const want = arr.indexOf(target);
    const got = last.vars.result;
    if (want === -1 ? got !== -1 : arr[got] !== target) return `expected index of ${target}, got ${got}`;
  },
};
