// Coin change (number of ways): how many different collections of coins make an amount, when every coin can be used any
// number of times? One row, dp[a], holds the number of ways to make each amount a. The coins are processed one at a
// time, and each coin's pass adds dp[a - coin] into dp[a] for a rising. Because the coins are the outer loop, each way is
// counted once as a collection (2 + 1 and 1 + 2 are the same), not once per order.
const parse = text => {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the coins, then | and the amount: 1, 2, 5 | 5');
  const coins = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!coins.length || coins.some(c => !Number.isInteger(c) || c < 1)) throw new Error('Coins are whole numbers of at least 1, like 1, 2, 5.');
  if (new Set(coins).size !== coins.length) throw new Error('Each coin value should appear once, or its ways would be counted twice.');
  if (coins.length > 6) throw new Error('Use at most 6 coins.');
  const amount = Number(r.trim());
  if (!Number.isInteger(amount) || amount < 0 || amount > 20) throw new Error('The amount is a whole number from 0 to 20.');
  return { coins, amount };
};

export default {
  viz: 'grid',
  input: {
    kind: 'coins',
    value: { coins: [1, 2, 5], amount: 5 },
    parse,
    format: v => `${v.coins.join(', ')} | ${v.amount}`,
    random(n, rnd) {
      const pool = [1, 2, 3, 4, 5, 6, 8, 10], coins = new Set();
      while (coins.size < 3) coins.add(pool[rnd(0, pool.length - 1)]);
      return { coins: [...coins].sort((a, b) => a - b), amount: rnd(4, 15) };
    },
    presets: {
      'Order does not matter: 1, 2 | 4': { coins: [1, 2], amount: 4 },
      'Only one kind of coin: 2 | 6': { coins: [2], amount: 6 },
      'Cannot be made: 3, 4 | 5': { coins: [3, 4], amount: 5 },
    },
  },
  legend: [{ cls: 'cur', label: 'amount being updated' }, { cls: 'cmp', label: 'amount it adds from' }, { cls: 'done', label: 'coins finished' }],
  code: {
    cpp: `
long long coinWays(const vector<int>& coins, int amount) {
  vector<long long> dp(amount + 1, 0);
  dp[0] = 1;                                         // @base
  for (int c : coins)                                // @coin
    for (int a = c; a <= amount; a++)                // @amount
      dp[a] += dp[a - c];                            // @step
  return dp[amount];                                 // @end
}`,
    py: `
def coin_ways(coins, amount):
    dp = [1] + [0] * amount                          # @base
    for c in coins:                                  # @coin
        for a in range(c, amount + 1):               # @amount
            dp[a] += dp[a - c]                       # @step
    return dp[amount]                                # @end`,
    js: `
function coinWays(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;                                         // @base
  for (const c of coins)                             // @coin
    for (let a = c; a <= amount; a++)                // @amount
      dp[a] += dp[a - c];                            // @step
  return dp[amount];                                 // @end
}`,
  },
  *run({ coins, amount }) {
    const dp = Array(amount + 1).fill(0);
    dp[0] = 1;
    const cells = () => [dp.slice()];
    const key = a => `0,${a}`;
    const frame = (at, say, { cur = [], cmp = [], done = [], arrows = [], pass = -1, vars = {} } = {}) => ({
      at, say,
      cells: cells(),
      rowHead: ['ways'],
      colHead: dp.map((_, a) => a),
      mark: { cur: cur.map(key), cmp: cmp.map(key), done: done.map(key) },
      arrows: arrows.map(([from, to]) => [0, from, 0, to]),
      lists: [{ title: 'coins, one pass each', items: coins.map((c, j) => ({ id: 'c' + j, label: String(c), cls: j === pass ? 'cur' : j < pass ? 'done' : '' })) }],
      note: 'columns: the amount, 0 to ' + amount,
      vars: { amount, ...vars },
    });
    yield frame('base', `Ways to make 0: one, using no coins. Every other amount starts at 0. Each coin then gets one pass over the row.`, { cur: [0], vars: { a: 0 } });
    for (let j = 0; j < coins.length; j++) {
      const c = coins[j];
      yield frame('coin', `Coin ${c}: every amount from ${c} up to ${amount} can add the ways that remain after using one more ${c}.`, { pass: j, vars: { coin: c } });
      for (let a = c; a <= amount; a++) {
        const old = dp[a], from = dp[a - c];
        yield frame('step', `dp[${a}] = ${old} + dp[${a - c}] = ${old} + ${from}`, { pass: j, cur: [a], cmp: [a - c], arrows: [[a - c, a]], vars: { coin: c, a, 'ways before': old } });
        dp[a] = old + from;
        yield frame('step', `dp[${a}] = ${dp[a]} ways to make ${a} with coins up to ${c}.`, { pass: j, cur: [a], vars: { coin: c, a, 'ways now': dp[a] } });
      }
    }
    const result = dp[amount];
    yield frame('end', result === 0 ? `No way to make ${amount} from these coins: 0.` : `${result} way${result > 1 ? 's' : ''} to make ${amount} from ${coins.join(', ')}.`,
      { done: [amount], pass: coins.length, vars: { result } });
  },
  test({ coins, amount }, frames) {
    // brute force: for each coin in turn, choose how many of it to use
    const ways = (a, j) => {
      if (j === coins.length) return a === 0 ? 1 : 0;
      let total = 0;
      for (let t = 0; t * coins[j] <= a; t++) total += ways(a - t * coins[j], j + 1);
      return total;
    };
    const want = ways(amount, 0);
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
