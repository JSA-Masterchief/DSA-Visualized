// Count subsets with a target sum: how many ways can you pick some of the numbers (each used at most once) so that they
// add up to the target? dp[i][s] counts the subsets of the first i numbers whose sum is s. Each number is either left
// out (dp[i-1][s]) or put in, which leaves s - x for the earlier numbers (dp[i-1][s - x]). The empty set makes sum 0, so
// column 0 is 1 in every row. A traceback from the bottom-right cell reads off one subset that works.
const parse = text => {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the numbers, then | and the target sum: 1, 2, 3, 4 | 6');
  const nums = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!nums.length) throw new Error('Add at least one number, like 1, 2, 3.');
  if (nums.length > 5) throw new Error('Use at most 5 numbers so the table stays small.');
  if (nums.some(x => !Number.isInteger(x) || x < 1)) throw new Error('The numbers are whole numbers of at least 1.');
  const target = Number(r.trim());
  if (!Number.isInteger(target) || target < 0 || target > 10) throw new Error('The target is a whole number from 0 to 10.');
  return { nums, target };
};

export default {
  viz: 'grid',
  input: {
    kind: 'countsum',
    value: { nums: [1, 2, 3, 4], target: 6 },
    parse,
    format: v => `${v.nums.join(', ')} | ${v.target}`,
    random(n, rnd) {
      return { nums: Array.from({ length: rnd(3, 5) }, () => rnd(1, 4)), target: rnd(3, 8) };
    },
    presets: {
      'No subset reaches 7: 2, 4, 6 | 7': { nums: [2, 4, 6], target: 7 },
      'Many ways: 1, 1, 1, 1 | 2': { nums: [1, 1, 1, 1], target: 2 },
      'Only the whole set: 2, 3, 5 | 10': { nums: [2, 3, 5], target: 10 },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'one subset (traceback)' }, { cls: 'done', label: 'number of subsets' }],
  code: {
    cpp: `
int countSubsets(const vector<int>& x, int target) {
  int n = x.size();
  vector<vector<int>> dp(n + 1, vector<int>(target + 1, 0));
  for (int i = 0; i <= n; i++) dp[i][0] = 1;                        // @base
  for (int i = 1; i <= n; i++)                                      // @item
    for (int s = 1; s <= target; s++) {                             // @cell
      dp[i][s] = dp[i - 1][s];                                      // @skip
      if (x[i - 1] <= s)                                            // @fits
        dp[i][s] += dp[i - 1][s - x[i - 1]];                        // @take
    }
  int s = target;                                                   // @trace
  for (int i = n; i >= 1 && s > 0; i--)                             // @walk
    if (dp[i - 1][s] == 0) s -= x[i - 1];                           // @chosen
  return dp[n][target];                                             // @end
}`,
    py: `
def count_subsets(x, target):
    n = len(x)
    dp = [[0] * (target + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = 1                                                # @base
    for i in range(1, n + 1):                                       # @item
        for s in range(1, target + 1):                              # @cell
            dp[i][s] = dp[i - 1][s]                                 # @skip
            if x[i - 1] <= s:                                       # @fits
                dp[i][s] += dp[i - 1][s - x[i - 1]]                 # @take
    s = target                                                      # @trace
    for i in range(n, 0, -1):                                       # @walk
        if s > 0 and dp[i - 1][s] == 0:                             # @chosen
            s -= x[i - 1]
    return dp[n][target]                                            # @end`,
    js: `
function countSubsets(x, target) {
  const n = x.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(target + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = 1;                        // @base
  for (let i = 1; i <= n; i++)                                      // @item
    for (let s = 1; s <= target; s++) {                             // @cell
      dp[i][s] = dp[i - 1][s];                                      // @skip
      if (x[i - 1] <= s)                                            // @fits
        dp[i][s] += dp[i - 1][s - x[i - 1]];                        // @take
    }
  let s = target;                                                   // @trace
  for (let i = n; i >= 1 && s > 0; i--)                             // @walk
    if (dp[i - 1][s] === 0) s -= x[i - 1];                          // @chosen
  return dp[n][target];                                             // @end
}`,
  },
  *run({ nums, target }) {
    const n = nums.length;
    const dp = Array.from({ length: n + 1 }, () => Array(target + 1).fill(null));
    const k = (r, c) => `${r},${c}`;
    const rowHead = ['no numbers', ...nums.map((x, i) => `#${i + 1} = ${x}`)];
    const colHead = Array.from({ length: target + 1 }, (_, s) => s);
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'columns: the sum, 0 to ' + target,
      vars: { target, ...vars },
    });
    for (let s = 0; s <= target; s++) dp[0][s] = s === 0 ? 1 : 0;
    for (let i = 0; i <= n; i++) dp[i][0] = 1;
    yield frame('base', 'The empty set makes sum 0 in exactly one way, so column 0 is 1 in every row. Row 0 (no numbers) is 0 for every other sum.');
    for (let i = 1; i <= n; i++) {
      const x = nums[i - 1];
      for (let s = 1; s <= target; s++) {
        const skip = dp[i - 1][s];
        if (x > s) {
          yield frame('fits', `${x} is more than ${s}, so it cannot be used: dp[${i}][${s}] = dp[${i - 1}][${s}] = ${skip}.`,
            { cur: [[i, s]], cmp: [[i - 1, s]], arrows: [[i - 1, s, i, s]], vars: { number: x, sum: s, 'ways': skip } });
          dp[i][s] = skip;
          continue;
        }
        const use = dp[i - 1][s - x], total = skip + use;
        yield frame('take', `dp[${i}][${s}] = dp[${i - 1}][${s}] + dp[${i - 1}][${s - x}] = ${skip} + ${use} = ${total}`,
          { cur: [[i, s]], cmp: [[i - 1, s], [i - 1, s - x]], arrows: [[i - 1, s, i, s], [i - 1, s - x, i, s]], vars: { number: x, sum: s, 'ways': total } });
        dp[i][s] = total;
        yield frame('take', `Subsets of the first ${i} number${i > 1 ? 's' : ''} that make ${s}: ${total}.`, { cur: [[i, s]], vars: { number: x, sum: s, 'ways': total } });
      }
    }
    const result = dp[n][target];
    if (result === 0) {
      yield frame('end', `No subset adds up to ${target}, so the count is 0.`, { done: [[n, target]], vars: { result } });
      return;
    }
    // traceback: a cell whose upper neighbour is 0 can only be reached by using this number
    let s = target;
    const path = [[n, s]], picked = [];
    yield frame('trace', `Walk back from dp[${n}][${target}] = ${result} to find one subset that works.`, { cur: [[n, s]], path: [...path], vars: { 'sum left': s } });
    for (let i = n; i >= 1 && s > 0; i--) {
      if (dp[i - 1][s] === 0) {
        picked.push(nums[i - 1]);
        yield frame('walk', `dp[${i - 1}][${s}] = 0, so ${nums[i - 1]} must be in the subset. Take it: sum ${s} becomes ${s - nums[i - 1]}.`,
          { cur: [[i - 1, s - nums[i - 1]]], path: [...path, [i - 1, s - nums[i - 1]]], vars: { 'sum left': s - nums[i - 1] } });
        s -= nums[i - 1];
      } else {
        yield frame('walk', `dp[${i - 1}][${s}] = ${dp[i - 1][s]} is more than 0, so this subset does not need ${nums[i - 1]}: skip it.`,
          { cur: [[i - 1, s]], path: [...path, [i - 1, s]], vars: { 'sum left': s } });
      }
      path.push([i - 1, s]);
    }
    yield frame('end', `${result} subset${result > 1 ? 's' : ''} add up to ${target}. One of them: ${picked.join(' + ')} = ${target}.`,
      { done: [[n, target]], path: [...path], vars: { result, 'one subset': picked.join(' + ') } });
  },
  test({ nums, target }, frames) {
    const n = nums.length;
    let want = 0;
    for (let m = 0; m < 1 << n; m++) {
      let sum = 0;
      nums.forEach((x, i) => { if (m >> i & 1) sum += x; });
      if (sum === target) want++;
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
