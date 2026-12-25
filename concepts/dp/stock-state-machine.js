// Best time to buy and sell with a cooldown: after you sell, the next day is a rest day and you cannot buy. Each day
// is in one of three states. Holding a stock. Just sold (so tomorrow is a cooldown day). Resting, with no stock and free
// to buy. The grid has the states as rows and the days as columns, and each cell reads the states it can come from.
export default {
  viz: 'grid',
  input: {
    kind: 'array',
    value: [1, 2, 3, 0, 2],
    range: [0, 9],
    size: [1, 9],
    presets: {
      'Prices only fall: 5, 4, 3, 2': [5, 4, 3, 2],
      'Two good trades: 1, 3, 2, 6, 4, 8': [1, 3, 2, 6, 4, 8],
      'One day: 7': [7],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'states it reads' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'best finish' }],
  code: {
    cpp: `
int maxProfit(const vector<int>& price) {
  int n = price.size();
  const int NONE = INT_MIN / 2;
  vector<int> hold(n), sold(n), rest(n);
  hold[0] = -price[0]; sold[0] = NONE; rest[0] = 0;         // @init
  for (int i = 1; i < n; i++) {                             // @day
    hold[i] = max(hold[i - 1], rest[i - 1] - price[i]);     // @buy
    sold[i] = hold[i - 1] + price[i];                       // @sell
    rest[i] = max(rest[i - 1], sold[i - 1]);                // @cooldown
  }
  return max(sold[n - 1], rest[n - 1]);                     // @end
}`,
    py: `
def max_profit(price):
    n = len(price)
    NONE = float('-inf')
    hold, sold, rest = [0] * n, [0] * n, [0] * n
    hold[0], sold[0], rest[0] = -price[0], NONE, 0          # @init
    for i in range(1, n):                                   # @day
        hold[i] = max(hold[i - 1], rest[i - 1] - price[i])  # @buy
        sold[i] = hold[i - 1] + price[i]                    # @sell
        rest[i] = max(rest[i - 1], sold[i - 1])             # @cooldown
    return max(sold[n - 1], rest[n - 1])                    # @end`,
    js: `
function maxProfit(price) {
  const n = price.length;
  const NONE = -Infinity;
  const hold = new Array(n).fill(0), sold = new Array(n).fill(0), rest = new Array(n).fill(0);
  hold[0] = -price[0]; sold[0] = NONE; rest[0] = 0;         // @init
  for (let i = 1; i < n; i++) {                             // @day
    hold[i] = Math.max(hold[i - 1], rest[i - 1] - price[i]);    // @buy
    sold[i] = hold[i - 1] + price[i];                       // @sell
    rest[i] = Math.max(rest[i - 1], sold[i - 1]);           // @cooldown
  }
  return Math.max(sold[n - 1], rest[n - 1]);                // @end
}`,
  },
  *run(price) {
    const n = price.length;
    const NONE = -Infinity;
    const H = Array(n).fill(null), S = Array(n).fill(null), R = Array(n).fill(null);
    const show = v => (v === null ? null : v === NONE ? '—' : String(v));
    const key = (r, c) => `${r},${c}`;
    const rowHead = ['holding', 'just sold', 'resting'];
    const colHead = price.map(p => `$${p}`);
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], trades = [], vars = {} } = {}) => ({
      at, say,
      cells: [H, S, R].map(row => row.map(show)),
      rowHead, colHead,
      mark: { cur: cur.map(([r, c]) => key(r, c)), cmp: cmp.map(([r, c]) => key(r, c)), path: path.map(([r, c]) => key(r, c)), done: done.map(([r, c]) => key(r, c)) },
      arrows,
      note: 'columns: days (header = that day\'s price); rows: the three states',
      lists: [{ title: 'trades (latest first)', items: trades.map((t, j) => ({ id: 't' + j, label: t, cls: 'done' })) }],
      vars: { ...vars },
    });
    const label = t => `buy $${t.buy} day ${t.buyDay}, sell $${t.sell} day ${t.sellDay}`;

    H[0] = -price[0]; S[0] = NONE; R[0] = 0;
    yield frame('init', `Day 1 at $${price[0]}. Holding: buy it, so ${H[0]}. Just sold: impossible on day 1 (—). Resting: stay out, 0.`,
      { cur: [[0, 0], [1, 0], [2, 0]], vars: { day: 1, price: price[0] } });
    for (let d = 1; d < n; d++) {
      const p = price[d], day = d + 1;
      H[d] = Math.max(H[d - 1], R[d - 1] - p);
      yield frame('buy', `Day ${day} at $${p}. Holding: keep yesterday's stock (${H[d - 1]}) or buy from resting (${R[d - 1]} - ${p} = ${R[d - 1] - p}). Best: ${H[d]}.`,
        { cur: [[0, d]], cmp: [[0, d - 1], [2, d - 1]], arrows: [[0, d - 1, 0, d], [2, d - 1, 0, d]], vars: { day, price: p } });
      S[d] = H[d - 1] + p;
      yield frame('sell', `Sell on day ${day}: holding ${H[d - 1]} + ${p} = ${S[d]}.`,
        { cur: [[1, d]], cmp: [[0, d - 1]], arrows: [[0, d - 1, 1, d]], vars: { day, price: p } });
      R[d] = Math.max(R[d - 1], S[d - 1]);
      yield frame('cooldown', `Resting on day ${day}: stay resting (${R[d - 1]}), or cool down from yesterday's sale (${show(S[d - 1])}). Best: ${R[d]}. A sale cannot be followed by a buy the next day.`,
        { cur: [[2, d]], cmp: [[2, d - 1], [1, d - 1]], arrows: [[2, d - 1, 2, d], [1, d - 1, 2, d]], vars: { day, price: p } });
    }
    // traceback: from the best final state, walk back and read off each buy and sell
    const last = n - 1, best = Math.max(S[last], R[last]);
    let d = last, st = S[last] >= R[last] ? 1 : 2;
    const endState = st;
    const path = [[st, d]], pairs = [];
    let sellAt = null;
    yield frame('end', `The best finish is ${best}, from the ${st === 1 ? 'just sold' : 'resting'} state on day ${n}. Trace back to find the trades.`,
      { cur: [[st, d]], path: [...path] });
    while (d > 0 || st === 0) {
      if (st === 1) {
        sellAt = { day: d + 1, sell: price[d] };
        yield frame('sell', `Sold on day ${d + 1} at $${price[d]}. That sale came from holding on day ${d}, so move up to the holding row.`,
          { cur: [[st, d]], path: [...path], trades: pairs.map(label) });
        st = 0; d -= 1;
      } else if (st === 0) {
        if (d > 0 && H[d - 1] >= R[d - 1] - price[d]) {
          yield frame('buy', `Holding on day ${d + 1} came from holding yesterday: ${H[d - 1]} is at least ${R[d - 1]} - ${price[d]}, so no buy today.`,
            { cur: [[st, d]], path: [...path], trades: pairs.map(label) });
          d -= 1;
        } else {
          pairs.push({ buyDay: d + 1, buy: price[d], sellDay: sellAt.day, sell: sellAt.sell });
          yield frame('buy', `Bought on day ${d + 1} at $${price[d]}. It came from resting on day ${d}, so move to the resting row.`,
            { cur: [[st, d]], path: [...path], trades: pairs.map(label) });
          st = 2; d -= 1;
        }
      } else {
        const fromRest = R[d - 1] >= S[d - 1];
        yield frame('cooldown', fromRest
          ? `Resting on day ${d + 1} came from resting on day ${d}: ${R[d - 1]} is at least ${show(S[d - 1])}.`
          : `Resting on day ${d + 1} came from the sale on day ${d}: ${S[d - 1]}. Move to the just sold row.`,
          { cur: [[st, d]], path: [...path], trades: pairs.map(label) });
        st = fromRest ? 2 : 1; d -= 1;
      }
      if (d >= 0) path.push([st, d]);
    }
    const trades = [...pairs].reverse();
    yield frame('end', `Best profit: ${best}. ${trades.length ? 'Trades: ' + trades.map(label).join('; ') + '.' : 'No profitable trade.'}`,
      { done: [[endState, last]], path: [...path], trades: trades.map(label), vars: { result: best, profits: trades.map(t => t.sell - t.buy) } });
  },
  test(price, frames) {
    const n = price.length;
    const go = (d, hold, cool) => {
      if (d === n) return 0;
      let best = go(d + 1, hold, false);
      if (!hold && !cool) best = Math.max(best, -price[d] + go(d + 1, true, false));
      if (hold) best = Math.max(best, price[d] + go(d + 1, false, true));
      return best;
    };
    const want = go(0, false, false);
    const last = frames[frames.length - 1].vars;
    if (last.result !== want) return `expected ${want}, got ${last.result}`;
    const sum = last.profits.reduce((a, b) => a + b, 0);
    if (sum !== want) return `trades add to ${sum}, not ${want}`;
  },
};
