// Burst balloons: each balloon i is worth nums[i] times its two neighbours when it bursts, and the neighbours are whatever
// is still there. Pad the row with a 1 at each end. dp[l][r] is the most coins from bursting everything strictly between
// l and r. Think about which balloon k bursts LAST in that gap: its neighbours are then l and r, so it is worth
// a[l] * a[k] * a[r], and the two sides before it are independent subproblems dp[l][k] and dp[k][r].
export default {
  viz: 'grid',
  input: {
    kind: 'array',
    value: [3, 1, 5, 8],
    range: [1, 9],
    size: [1, 6],
    random: (n, rnd) => Array.from({ length: rnd(1, 5) }, () => rnd(1, 9)),
    presets: {
      'One balloon: 5': [5],
      'Equal balloons: 1, 1, 1': [1, 1, 1],
      'Big one in the middle: 1, 9, 1': [1, 9, 1],
    },
  },
  legend: [{ cls: 'cur', label: 'interval being filled' }, { cls: 'cmp', label: 'the two sides for this k' }, { cls: 'path', label: 'the split tree' }, { cls: 'done', label: 'whole row' }],
  code: {
    cpp: `
int maxCoins(const vector<int>& nums) {
  vector<int> a = {1};                                      // @pad
  a.insert(a.end(), nums.begin(), nums.end());
  a.push_back(1);
  int n = a.size();
  vector<vector<int>> dp(n, vector<int>(n, 0));
  for (int len = 2; len < n; len++)                         // @len
    for (int l = 0; l + len < n; l++) {                     // @interval
      int r = l + len;
      for (int k = l + 1; k < r; k++)                       // @choose
        dp[l][r] = max(dp[l][r],                            // @best
                       dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);   // @last
    }
  return dp[0][n - 1];                                      // @end
}`,
    py: `
def max_coins(nums):
    a = [1] + nums + [1]                                    # @pad
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):                              # @len
        for l in range(n - length):                         # @interval
            r = l + length
            for k in range(l + 1, r):                       # @choose
                dp[l][r] = max(dp[l][r],                    # @best
                               dp[l][k] + dp[k][r] + a[l] * a[k] * a[r])   # @last
    return dp[0][n - 1]                                     # @end`,
    js: `
function maxCoins(nums) {
  const a = [1, ...nums, 1];                                // @pad
  const n = a.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let len = 2; len < n; len++)                         // @len
    for (let l = 0; l + len < n; l++) {                     // @interval
      const r = l + len;
      for (let k = l + 1; k < r; k++)                       // @choose
        dp[l][r] = Math.max(dp[l][r],                       // @best
                            dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);  // @last
    }
  return dp[0][n - 1];                                      // @end
}`,
  },
  *run(nums) {
    const a = [1, ...nums, 1], N = a.length;
    const dp = Array.from({ length: N }, () => Array(N).fill(null));
    const bestK = Array.from({ length: N }, () => Array(N).fill(-1));
    const key = (i, j) => `${i},${j}`;
    const heads = a.map((v, i) => `${i} (${v})`);
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], order = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead: heads, colHead: heads,
      mark: { cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), path: path.map(p => key(...p)), done: done.map(p => key(...p)) },
      arrows,
      note: 'row = left edge l, column = right edge r; dp[l][r] = most coins strictly between them',
      lists: [{ title: 'last balloons (in order found)', items: order.map((k, j) => ({ id: 'o' + j, label: `k = ${k} (${a[k]})`, cls: 'done' })) }],
      vars: { ...vars },
    });
    for (let l = 0; l + 1 < N; l++) dp[l][l + 1] = 0;
    yield frame('pad', `Pad the row with a 1 at each end: ${a.join(', ')}. Two neighbours with nothing between them give 0 coins.`,
      { cur: Array.from({ length: N - 1 }, (_, l) => [l, l + 1]) });
    for (let len = 2; len < N; len++) {
      for (let l = 0; l + len < N; l++) {
        const r = l + len;
        let best = -1, bk = -1;
        for (let k = l + 1; k < r; k++) {
          const total = dp[l][k] + dp[k][r] + a[l] * a[k] * a[r];
          yield frame(['interval', 'choose', 'last'],
            `Suppose balloon k = ${k} (value ${a[k]}) bursts last between ${l} and ${r}. Its neighbours are then ${a[l]} and ${a[r]}: ${a[l]} × ${a[k]} × ${a[r]} = ${a[l] * a[k] * a[r]}. Add the two sides, dp[${l}][${k}] = ${dp[l][k]} and dp[${k}][${r}] = ${dp[k][r]}: total ${total}.`,
            { cur: [[l, r]], cmp: [[l, k], [k, r]], arrows: [[l, k, l, r], [k, r, l, r]], vars: { l, r, k, total } });
          if (total > best) { best = total; bk = k; }
        }
        dp[l][r] = best;
        bestK[l][r] = bk;
        yield frame(['interval', 'last'],
          `Best for [${l}, ${r}] is ${best}, when k = ${bk} (value ${a[bk]}) bursts last.`,
          { cur: [[l, r]], cmp: [[l, bk], [bk, r]], arrows: [[l, bk, l, r], [bk, r, l, r]], vars: { l, r, k: bk, best } });
      }
    }
    // traceback: the chosen k splits the gap into two gaps, each with its own last balloon
    const order = [], path = [[0, N - 1]];
    const queue = [[0, N - 1]];
    yield frame('end', `Trace the choices. Start with the whole row [0, ${N - 1}]: its last balloon is k = ${bestK[0][N - 1]}.`,
      { path: [[0, N - 1]], cur: [[0, N - 1]], vars: { result: dp[0][N - 1] } });
    while (queue.length) {
      const [l, r] = queue.shift();
      if (r - l < 2) continue;
      const k = bestK[l][r];
      order.push(k);
      yield frame('end', `In [${l}, ${r}], balloon k = ${k} (value ${a[k]}) bursts last. Its two sides, [${l}, ${k}] and [${k}, ${r}], are split the same way.`,
        { path: [...path], cur: [[l, r]], order: [...order], vars: { result: dp[0][N - 1] } });
      queue.push([l, k], [k, r]);
      path.push([l, k], [k, r]);
    }
    yield frame('end', `Most coins: ${dp[0][N - 1]}. Each balloon was burst after its sides, so the order above runs from the last burst back to the first.`,
      { done: [[0, N - 1]], path: [...path], order: [...order], vars: { result: dp[0][N - 1] } });
  },
  test(nums, frames) {
    let best = 0;
    const go = (list, total) => {
      if (!list.length) { best = Math.max(best, total); return; }
      for (let i = 0; i < list.length; i++) {
        const left = i ? list[i - 1] : 1, right = i < list.length - 1 ? list[i + 1] : 1;
        go([...list.slice(0, i), ...list.slice(i + 1)], total + left * list[i] * right);
      }
    };
    go(nums, 0);
    const got = frames[frames.length - 1].vars.result;
    if (got !== best) return `expected ${best}, got ${got}`;
  },
};
