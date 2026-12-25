// Coin change (fewest coins): dp[a] is the fewest coins that make amount a. For each coin c that fits, dp[a - c] + 1
// is one way to pay a, so dp[a] is the smallest of those. Coins can be reused, and the row is filled left to right.
export default {
  viz: 'grid',
  input: {
    kind: 'coins',
    value: { coins: [1, 2, 5], amount: 11 },
    parse(text) {
      const [l, r] = text.split('|');
      if (r === undefined) throw new Error('Write the coins, then | and the amount: 1, 2, 5 | 11');
      const coins = l.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!coins.length || coins.some(c => !Number.isInteger(c) || c < 1)) throw new Error('Coins are whole numbers of at least 1, like 1, 2, 5.');
      const amount = Number(r.trim());
      if (!Number.isInteger(amount) || amount < 0 || amount > 20) throw new Error('The amount is a whole number from 0 to 20.');
      return { coins, amount };
    },
    format: v => `${v.coins.join(', ')} | ${v.amount}`,
    random(n, rnd) {
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], coins = new Set();
      while (coins.size < 3) coins.add(pool[rnd(0, pool.length - 1)]);
      return { coins: [...coins].sort((a, b) => a - b), amount: rnd(5, 18) };
    },
    presets: {
      'Greedy fails: 1, 3, 4 | 6': { coins: [1, 3, 4], amount: 6 },
      'Impossible: 2, 4 | 7': { coins: [2, 4], amount: 7 },
      'Large coin: 1, 5, 10 | 18': { coins: [1, 5, 10], amount: 18 },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled (best coin)' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'done', label: 'answer for the amount' }],
  code: {
    cpp: `
int coinChange(const vector<int>& coins, int amount) {
  const int INF = 1e9;
  vector<int> dp(amount + 1, INF);
  dp[0] = 0;                                         // @base
  for (int a = 1; a <= amount; a++)                  // @amount
    for (int c : coins)
      if (c <= a && dp[a - c] != INF)                // @coin
        dp[a] = min(dp[a], dp[a - c] + 1);           // @step
  return dp[amount] == INF ? -1 : dp[amount];        // @end
}`,
    py: `
def coin_change(coins, amount):
    INF = float('inf')
    dp = [0] + [INF] * amount                        # @base
    for a in range(1, amount + 1):                   # @amount
        for c in coins:
            if c <= a and dp[a - c] != INF:          # @coin
                dp[a] = min(dp[a], dp[a - c] + 1)    # @step
    return -1 if dp[amount] == INF else dp[amount]   # @end`,
    js: `
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;                                         // @base
  for (let a = 1; a <= amount; a++)                  // @amount
    for (const c of coins)
      if (c <= a && dp[a - c] !== Infinity)          // @coin
        dp[a] = Math.min(dp[a], dp[a - c] + 1);      // @step
  return dp[amount] === Infinity ? -1 : dp[amount];  // @end
}`,
  },
  *run({ coins, amount }) {
    const dp = Array(amount + 1).fill(null);
    const show = v => (v === null ? null : v === Infinity ? '∞' : v);
    const key = i => `0,${i}`;
    const frame = (at, say, { cur = [], cmp = [], done = [], arrows = [], bestCoin = null, vars = {} } = {}) => ({
      at, say,
      cells: [dp.map(show)],
      rowHead: ['fewest coins'],
      colHead: dp.map((_, i) => i),
      mark: { cur: cur.map(key), cmp: cmp.map(key), done: done.map(key) },
      arrows: arrows.map(([a, b]) => [0, a, 0, b]),
      lists: [{ title: 'coins', items: coins.map(c => ({ id: 'c' + c, label: String(c), cls: c === bestCoin ? 'cur' : '' })) }],
      vars: { amount, ...vars },
    });
    yield frame('base', `Fill dp[0] to dp[${amount}]. dp[a] is the fewest coins that make a. Nothing needs zero coins except 0 itself.`);
    dp[0] = 0;
    yield frame('base', `dp[0] = 0: zero coins make 0.`, { vars: { a: 0 } });
    for (let a = 1; a <= amount; a++) {
      const terms = coins.filter(c => c <= a).map(c => ({ c, v: dp[a - c] === Infinity ? Infinity : dp[a - c] + 1 }));
      let best = Infinity, bestCoin = null;
      for (const t of terms) if (t.v < best) { best = t.v; bestCoin = t.c; }
      if (!terms.length) {
        dp[a] = Infinity;
        yield frame('coin', `No coin is at most ${a}, so ${a} cannot be made. dp[${a}] = ∞.`, { cur: [a], vars: { a, 'dp[a]': '∞' } });
        continue;
      }
      const text = terms.map(t => `dp[${a - t.c}]+1 = ${show(t.v)}`).join(', ');
      yield frame('step', `dp[${a}] = min(${text}) = ${best === Infinity ? '∞' : best}`, {
        cur: [a], cmp: terms.map(t => a - t.c), arrows: terms.map(t => [a - t.c, a]), vars: { a, 'dp[a]': '?' } });
      dp[a] = best;
      yield frame('step', best === Infinity ? `No combination makes ${a}: it stays ∞.` : `${best} coin${best > 1 ? 's' : ''} make ${a}, using a ${bestCoin}.`,
        { cur: [a], bestCoin, vars: { a, 'dp[a]': show(dp[a]) } });
    }
    const result = dp[amount] === Infinity ? -1 : dp[amount];
    yield frame('end', result === -1 ? `No mix of these coins makes ${amount}. Answer: -1.` : `Fewest coins for ${amount}: ${result}.`,
      { done: [amount], vars: { result } });
  },
  test({ coins, amount }, frames) {
    const dist = Array(amount + 1).fill(-1); dist[0] = 0;
    const q = [0];
    while (q.length) {
      const x = q.shift();
      for (const c of coins) { const y = x + c; if (y <= amount && dist[y] === -1) { dist[y] = dist[x] + 1; q.push(y); } }
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== dist[amount]) return `expected ${dist[amount]}, got ${got}`;
  },
};
