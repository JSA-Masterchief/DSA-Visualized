// Two pointers on a sorted array: find two values that add up to a target. Start one pointer at each end. If the
// sum is too small, the left value is too small for any partner left of the right pointer, so move left inward;
// if it is too big, move right inward. Each step discards one value, so one pass is enough.
export default {
  viz: 'array',
  input: { kind: 'search', value: { arr: [1, 3, 4, 6, 8, 9, 11, 15], target: 14 }, size: [2, 14], range: [1, 30],
    presets: {
      'Pair at the two ends': { arr: [1, 4, 6, 9], target: 10 },
      'No pair (worst case to search)': { arr: [1, 2, 4, 7, 11], target: 20 },
      'Same value twice': { arr: [2, 2, 5], target: 4 },
    } },
  legend: [{ cls: 'cmp', label: 'the two pointers (being checked)' }, { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'the pair' }],
  code: {
    cpp: `
pair<int, int> pairSum(const vector<int>& a, int target) {
  int left = 0, right = a.size() - 1;                 // @init
  while (left < right) {                              // @loop
    int sum = a[left] + a[right];                     // @sum
    if (sum == target) return {left, right};          // @found
    if (sum < target) left++;                         // @less
    else right--;                                     // @more
  }
  return {-1, -1};                                    // @none
}`,
    py: `
def pair_sum(a, target):
    left, right = 0, len(a) - 1                       # @init
    while left < right:                               # @loop
        s = a[left] + a[right]                        # @sum
        if s == target:
            return (left, right)                      # @found
        if s < target:
            left += 1                                 # @less
        else:
            right -= 1                                # @more
    return None                                       # @none`,
    js: `
function pairSum(a, target) {
  let left = 0, right = a.length - 1;                 // @init
  while (left < right) {                              // @loop
    const sum = a[left] + a[right];                   // @sum
    if (sum === target) return [left, right];         // @found
    if (sum < target) left++;                         // @less
    else right--;                                     // @more
  }
  return null;                                        // @none
}`,
  },
  *run({ arr, target }) {
    let left = 0, right = arr.length - 1, steps = 0;
    const f = (at, say, { mark = {}, ptr = {}, vars = {} } = {}) => ({
      at, say, cells: arr,
      note: `target sum = ${target}`,
      mark: { dim: arr.map((_, i) => i).filter(i => i < left || i > right), ...mark },
      ptr, vars: { sum: vars.sum ?? '-', target, steps, pair: vars.pair ?? null },
    });
    yield f('init', `Sorted list. Put left at index ${left} and right at index ${right}.`, { ptr: { left, right } });
    while (left < right) {
      steps++;
      const s = arr[left] + arr[right];
      yield f('sum', `${arr[left]} + ${arr[right]} = ${s}. Target is ${target}.`, {
        mark: { cmp: [left, right] }, ptr: { left, right }, vars: { sum: s },
      });
      if (s === target) {
        yield f('found', `${arr[left]} + ${arr[right]} = ${target}. The pair is at indices ${left} and ${right}.`, {
          mark: { done: [left, right] }, ptr: { left, right }, vars: { sum: s, pair: [left, right] },
        });
        return;
      }
      if (s < target) {
        yield f('less', `${s} is too small. Move left right: the next value is bigger.`, { mark: { cmp: [left, right] }, ptr: { left, right }, vars: { sum: s } });
        left++;
      } else {
        yield f('more', `${s} is too big. Move right left: the next value is smaller.`, { mark: { cmp: [left, right] }, ptr: { left, right }, vars: { sum: s } });
        right--;
      }
    }
    yield f('none', `The pointers met and no two values add up to ${target}.`, { vars: { pair: null } });
  },
  test({ arr, target }, frames) {
    const last = frames[frames.length - 1];
    let want = false;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (arr[i] + arr[j] === target) want = true;
    if (last.vars.pair === null) return want ? `missed a pair that sums to ${target}` : undefined;
    if (!want) return `reported a pair for ${target}, but there is none`;
    const [i, j] = last.vars.pair;
    if (!(i < j && arr[i] + arr[j] === target)) return `indices ${i}, ${j} do not sum to ${target}`;
  },
};
