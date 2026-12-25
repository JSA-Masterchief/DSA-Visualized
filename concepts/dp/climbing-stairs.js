// Climbing stairs: you can climb 1 or 2 steps at a time. The ways to reach step i are the ways to reach i-1 (then
// one step) plus the ways to reach i-2 (then two steps). Build the row from the bottom up: each cell reads two cells.
export default {
  viz: 'grid',
  input: { kind: 'number', value: 6, range: [1, 15],
    presets: { 'One step': 1, 'Two steps: 1 or 2 ways': 2, 'Fifteen steps': 15 } },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'done', label: 'answer for n' }],
  code: {
    cpp: `
long long climbStairs(int n) {
  vector<long long> dp(n + 2);
  dp[0] = 1; dp[1] = 1;                          // @base
  for (int i = 2; i <= n; i++)                   // @loop
    dp[i] = dp[i - 1] + dp[i - 2];               // @step
  return dp[n];                                  // @end
}`,
    py: `
def climb_stairs(n):
    dp = [0] * (n + 2)
    dp[0] = dp[1] = 1                            # @base
    for i in range(2, n + 1):                    # @loop
        dp[i] = dp[i - 1] + dp[i - 2]            # @step
    return dp[n]                                 # @end`,
    js: `
function climbStairs(n) {
  const dp = new Array(n + 2).fill(0);
  dp[0] = 1; dp[1] = 1;                          // @base
  for (let i = 2; i <= n; i++)                   // @loop
    dp[i] = dp[i - 1] + dp[i - 2];               // @step
  return dp[n];                                  // @end
}`,
  },
  *run(n) {
    const dp = Array(n + 1).fill(null);
    const key = i => `0,${i}`;
    const frame = (at, say, { cur = [], cmp = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: [dp.slice()],
      rowHead: ['ways'],
      colHead: dp.map((_, i) => i),
      mark: { cur: cur.map(key), cmp: cmp.map(key), done: done.map(key) },
      arrows: arrows.map(([a, b]) => [0, a, 0, b]),
      note: `dp[i] = ways to climb i stairs`,
      vars: { n, ...vars },
    });
    yield frame('loop', `Fill dp[0] to dp[${n}] from left to right. dp[i] is the number of ways to reach step i.`);
    dp[0] = 1; dp[1] = 1;
    yield frame('base', `dp[0] = 1 (stand still) and dp[1] = 1 (one step). Every other step builds on these.`, { done: [], vars: { i: '-' } });
    for (let i = 2; i <= n; i++) {
      const a = dp[i - 1], b = dp[i - 2];
      yield frame('step', `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b} = ${a + b}`,
        { cur: [i], cmp: [i - 1, i - 2], arrows: [[i - 1, i], [i - 2, i]], vars: { i, [`dp[${i - 1}]`]: a, [`dp[${i - 2}]`]: b } });
      dp[i] = a + b;
      yield frame('step', `${dp[i]} ways to reach step ${i}.`, { cur: [i], vars: { i, [`dp[${i}]`]: dp[i] } });
    }
    yield frame('end', `Answer: ${dp[n]} ways to climb ${n} stair${n > 1 ? 's' : ''}.`, { done: [n], vars: { result: dp[n] } });
  },
  test(n, frames) {
    let a = 1, b = 1;
    for (let i = 2; i <= n; i++) [a, b] = [a + b, a];
    const got = frames[frames.length - 1].vars.result;
    if (got !== (n < 2 ? 1 : a)) return `n = ${n}: expected ${n < 2 ? 1 : a}, got ${got}`;
  },
};
