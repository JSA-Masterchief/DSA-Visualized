// Longest increasing subsequence in O(n log n): keep tails[k], the smallest value that can end an increasing run of
// length k + 1. For each new value x, binary search for the first tail that is >= x. If there is none, x extends the
// longest run; otherwise x replaces that tail, because a smaller tail is never worse for the runs to come. The
// length of tails is the answer. (The tails row is not itself the answer sequence.)
export default {
  viz: 'array',
  input: {
    kind: 'array',
    value: [10, 9, 2, 5, 3, 7, 101, 18],
    size: [1, 12],
    range: [1, 20],
    presets: {
      'Already increasing: 1, 2, 3, 4, 5': [1, 2, 3, 4, 5],
      'Decreasing: every value replaces tails[0]': [5, 4, 3, 2, 1],
      'Equal values do not extend: 2, 2, 2, 3': [2, 2, 2, 3],
    },
  },
  legend: [
    { cls: 'cur', label: 'value being placed' },
    { cls: 'cmp', label: 'tail being checked (mid)' },
    { cls: 'done', label: 'final tails' },
    { cls: 'visited', label: 'already placed' },
  ],
  code: {
    cpp: `
int lis(const vector<int>& a) {
  vector<int> tails;                                        // @init
  for (int x : a) {                                         // @value
    int lo = 0, hi = tails.size();                          // @search
    while (lo < hi) {                                       // @loop
      int mid = lo + (hi - lo) / 2;                         // @mid
      if (tails[mid] < x) lo = mid + 1;                     // @right
      else hi = mid;                                        // @left
    }
    if (lo == (int)tails.size()) tails.push_back(x);        // @append
    else tails[lo] = x;                                     // @replace
  }
  return tails.size();                                      // @end
}`,
    py: `
def lis(a):
    tails = []                                              # @init
    for x in a:                                             # @value
        lo, hi = 0, len(tails)                              # @search
        while lo < hi:                                      # @loop
            mid = (lo + hi) // 2                            # @mid
            if tails[mid] < x:                              # @right
                lo = mid + 1
            else:                                           # @left
                hi = mid
        if lo == len(tails):                                # @append
            tails.append(x)
        else:                                               # @replace
            tails[lo] = x
    return len(tails)                                       # @end`,
    js: `
function lis(a) {
  const tails = [];                                         // @init
  for (const x of a) {                                      // @value
    let lo = 0, hi = tails.length;                          // @search
    while (lo < hi) {                                       // @loop
      const mid = lo + ((hi - lo) >> 1);                    // @mid
      if (tails[mid] < x) lo = mid + 1;                     // @right
      else hi = mid;                                        // @left
    }
    if (lo === tails.length) tails.push(x);                 // @append
    else tails[lo] = x;                                     // @replace
  }
  return tails.length;                                      // @end
}`,
  },
  *run(nums) {
    const n = nums.length;
    const tails = [];
    const range = k => Array.from({ length: Math.max(0, k) }, (_, t) => t);
    const frame = (at, say, { i, lo, hi, mid, cur = [], done = [], vars = {} } = {}) => {
      const rowPtr = {};
      if (lo !== undefined) rowPtr.lo = lo;
      if (mid !== undefined) rowPtr.mid = mid;
      if (hi !== undefined) rowPtr.hi = hi;
      return {
        at, say,
        cells: nums.slice(),
        mark: { cur: i !== undefined ? [i] : [], visited: i !== undefined ? range(i) : range(n) },
        ptr: i !== undefined ? { i } : {},
        rows: [{
          label: 'tails',
          cells: tails.slice(),
          mark: { cur: cur, cmp: mid !== undefined ? [mid] : [], done: done },
          ptr: rowPtr,
        }],
        note: 'tails[k] = smallest value that ends an increasing run of length k + 1',
        vars: { ...vars },
      };
    };
    yield frame('init', 'Tails starts empty. Each value either extends it, or replaces the smallest tail that is not less than it.', { vars: { length: 0 } });
    for (let i = 0; i < n; i++) {
      const x = nums[i];
      let lo = 0, hi = tails.length;
      yield frame('value', `Next value is ${x}. Binary search tails for the first entry that is >= ${x}: lo = 0, hi = ${hi}.`,
        { i, lo, hi, vars: { x, lo, hi } });
      while (lo < hi) {
        const mid = lo + ((hi - lo) >> 1);
        if (tails[mid] < x) {
          yield frame(['loop', 'mid', 'right'], `tails[${mid}] = ${tails[mid]} < ${x}, so the place is to the right: lo moves to ${mid + 1}.`,
            { i, lo, hi, mid, vars: { x, lo, hi, mid } });
          lo = mid + 1;
        } else {
          yield frame(['loop', 'mid', 'left'], `tails[${mid}] = ${tails[mid]} >= ${x}, so the place is here or to the left: hi moves to ${mid}.`,
            { i, lo, hi, mid, vars: { x, lo, hi, mid } });
          hi = mid;
        }
      }
      if (lo === tails.length) {
        tails.push(x);
        yield frame('append', `No tail is ${x} or bigger, so ${x} extends the longest run. Tails now has ${tails.length} entr${tails.length === 1 ? 'y' : 'ies'}.`,
          { i, lo, hi: lo, cur: [lo], vars: { x, length: tails.length } });
      } else {
        const old = tails[lo];
        tails[lo] = x;
        yield frame('replace', `${old} >= ${x}, so tails[${lo}] becomes ${x}. A run of length ${lo + 1} can now end at the smaller ${x}.`,
          { i, lo, hi: lo, cur: [lo], vars: { x, length: tails.length } });
      }
    }
    const all = range(tails.length);
    yield frame('end', `Longest increasing subsequence: ${tails.length}. Tails holds the smallest ends of runs of each length.`,
      { done: all, vars: { result: tails.length } });
  },
  test(nums, frames) {
    const n = nums.length, d = Array(n).fill(1);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (nums[j] < nums[i]) d[i] = Math.max(d[i], d[j] + 1);
    const want = Math.max(...d);
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
