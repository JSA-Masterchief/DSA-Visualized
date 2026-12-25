// Best time to buy and sell a stock: one trade (buy once, sell later) for the largest profit. Walk the prices once and
// keep the lowest price seen so far. Selling today is the best trade that ends today, because the buy must come
// earlier. Keep the best profit seen so far, and the day it came from.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [7, 1, 5, 3, 6, 4], size: [1, 14], range: [0, 9],
    presets: {
      'Prices only fall (no profit)': [9, 7, 5, 3, 1],
      'Dip, then climb': [2, 6, 1, 5],
      'Flat prices': [3, 3, 3],
    },
  },
  legend: [
    { cls: 'cur', label: 'today' },
    { cls: 'pivot', label: 'cheapest day so far (buy here)' },
    { cls: 'win', label: 'best buy and sell days' },
  ],
  code: {
    cpp: `
int maxProfit(const vector<int>& p) {
  int minPrice = p[0], best = 0;                   // @init
  for (int i = 1; i < (int)p.size(); i++) {        // @day
    best = max(best, p[i] - minPrice);             // @sell
    minPrice = min(minPrice, p[i]);                // @low
  }
  return best;                                     // @end
}`,
    py: `
def max_profit(p):
    min_price, best = p[0], 0                      # @init
    for price in p[1:]:                            # @day
        best = max(best, price - min_price)        # @sell
        min_price = min(min_price, price)          # @low
    return best                                    # @end`,
    js: `
function maxProfit(p) {
  let minPrice = p[0], best = 0;                   // @init
  for (let i = 1; i < p.length; i++) {             // @day
    best = Math.max(best, p[i] - minPrice);        // @sell
    minPrice = Math.min(minPrice, p[i]);           // @low
  }
  return best;                                     // @end
}`,
  },
  *run(p) {
    const n = p.length;
    let minPrice = p[0], minDay = 0, best = 0, bestBuy = null, bestSell = null;
    const lowRow = p.map((_, k) => Math.min(...p.slice(0, k + 1)));
    const f = (at, say, i, vars = {}) => ({
      at, say,
      cells: p.slice(),
      mark: { cur: [i], pivot: [minDay] },
      ptr: { i },
      win: bestBuy !== null ? [bestBuy, bestSell] : undefined,
      rows: [
        { label: 'lowest so far', cells: lowRow.map((v, k) => (k <= i ? v : null)), mark: { pivot: [minDay] } },
        { label: 'profit if sold here', cells: p.map((v, k) => (k > i ? null : k === 0 ? '-' : v - lowRow[k - 1])), mark: { cur: [i] } },
      ],
      note: `best profit ${best}`,
      vars: { today: i, lowest: minPrice, best, ...vars },
    });
    yield f('init', `Day 0: the price is ${p[0]}. That is the lowest price so far, and no profit is possible yet.`, 0);
    for (let i = 1; i < n; i++) {
      yield f('day', `Day ${i}: the price is ${p[i]}. The lowest price before today was ${minPrice} on day ${minDay}.`, i);
      const profit = p[i] - minPrice;
      if (profit > best) {
        const old = best;
        best = profit; bestBuy = minDay; bestSell = i;
        yield f('sell', `Selling today earns ${p[i]} − ${minPrice} = ${profit}, more than the best ${old}. The best trade is now day ${minDay} to day ${i}.`, i);
      } else if (profit < 0) {
        yield f('sell', `Selling today would lose ${-profit}. Not useful.`, i);
      } else {
        yield f('sell', `Selling today earns ${profit}, which does not beat the best ${best}.`, i);
      }
      if (p[i] < minPrice) {
        minPrice = p[i]; minDay = i;
        yield f('low', `${p[i]} is a new lowest price. A buy on day ${i} is the best starting point from now on.`, i);
      } else {
        yield f('low', `${p[i]} is not lower than ${minPrice}, so the cheapest day stays day ${minDay}.`, i);
      }
    }
    const say = best > 0
      ? `Best profit: ${best}. Buy on day ${bestBuy}, sell on day ${bestSell}.`
      : 'No profit is possible: no later price is higher than an earlier one.';
    yield f('end', say, n - 1, { answer: best });
  },
  test(p, frames) {
    let want = 0;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) want = Math.max(want, p[j] - p[i]);
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
