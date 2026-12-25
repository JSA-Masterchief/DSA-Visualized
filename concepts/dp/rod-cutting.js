// Rod cutting: a rod of length n can be sold whole or cut into pieces. price[i-1] is the price of a piece of length i.
// r[len] is the best revenue for a rod of length len. Its first piece has some length i, which earns price[i-1] and
// leaves a rod of length len - i, already solved in r[len - i]. Try every first piece and keep the best.
export default {
  viz: 'grid',
  input: { kind: 'array', value: [1, 5, 8, 9, 10, 17, 17, 20], size: [1, 10], range: [1, 30],
    presets: { 'Flat prices: 3, 3, 3, 3': [3, 3, 3, 3], 'One big piece wins: 1, 2, 3, 20': [1, 2, 3, 20], 'Cutting pays: 1, 5, 8, 9': [1, 5, 8, 9] } },
  legend: [{ cls: 'cur', label: 'rod length being solved' }, { cls: 'cmp', label: 'shorter rod it reads' }, { cls: 'done', label: 'best revenue (answer)' }],
  code: {
    cpp: `
int cutRod(const vector<int>& price, int n) {
  vector<int> r(n + 1, 0);                                  // @base
  for (int len = 1; len <= n; len++) {                      // @length
    int best = INT_MIN;
    for (int i = 1; i <= len; i++)                          // @piece
      best = max(best, price[i - 1] + r[len - i]);          // @best
    r[len] = best;                                          // @store
  }
  return r[n];                                              // @end
}`,
    py: `
def cut_rod(price, n):
    r = [0] * (n + 1)                                       # @base
    for length in range(1, n + 1):                          # @length
        best = float('-inf')
        for i in range(1, length + 1):                      # @piece
            best = max(best, price[i - 1] + r[length - i])  # @best
        r[length] = best                                    # @store
    return r[n]                                             # @end`,
    js: `
function cutRod(price, n) {
  const r = new Array(n + 1).fill(0);                       // @base
  for (let len = 1; len <= n; len++) {                      // @length
    let best = -Infinity;
    for (let i = 1; i <= len; i++)                          // @piece
      best = Math.max(best, price[i - 1] + r[len - i]);     // @best
    r[len] = best;                                          // @store
  }
  return r[n];                                              // @end
}`,
  },
  *run(price) {
    const n = price.length;
    const r = Array(n + 1).fill(null), first = Array(n + 1).fill(0);
    r[0] = 0;
    const frame = (at, say, { cur = null, cmp = [], arrows = [], done = [], piece = null, vars = {} } = {}) => ({
      at, say,
      cells: [r.slice()],
      rowHead: ['revenue'],
      colHead: r.map((_, i) => i),
      mark: { cur: cur === null ? [] : [`0,${cur}`], cmp: cmp.map(c => `0,${c}`), done: done.map(c => `0,${c}`) },
      arrows: arrows.map(([a, b]) => [0, a, 0, b]),
      lists: [{ title: 'price of a piece, by length', items: price.map((p, i) => ({ id: 'p' + (i + 1), label: `${i + 1}: ${p}`, cls: i + 1 === piece ? 'cmp' : '' })) }],
      note: 'r[len] = best revenue for a rod of length len',
      vars: { n, ...vars },
    });
    yield frame('base', `A rod of length 0 earns 0. Fill r[1] to r[${n}] from left to right.`, { cur: 0, vars: { 'r[0]': 0 } });
    for (let len = 1; len <= n; len++) {
      const terms = [];
      for (let i = 1; i <= len; i++) {
        const sum = price[i - 1] + r[len - i];
        terms.push(sum);
        yield frame('piece', `First piece of length ${i}: price ${price[i - 1]} + r[${len - i}] = ${price[i - 1]} + ${r[len - i]} = ${sum}`,
          { cur: len, cmp: [len - i], arrows: [[len - i, len]], piece: i, vars: { len, piece: i, 'best so far': Math.max(...terms) } });
      }
      const best = Math.max(...terms);
      first[len] = terms.indexOf(best) + 1;
      r[len] = best;
      yield frame('store', `r[${len}] = max(${terms.join(', ')}) = ${best}. The best first piece is ${first[len]}.`,
        { cur: len, vars: { len, 'r[len]': best } });
    }
    const pieces = [];
    for (let x = n; x > 0; x -= first[x]) pieces.push(first[x]);
    yield frame('end', `Best revenue for length ${n}: ${r[n]}. Cut into pieces of length ${pieces.join(' + ') || 'none'}.`,
      { done: [n], vars: { result: r[n], pieces: pieces.join(' + ') } });
  },
  test(price, frames) {
    const n = price.length;
    let want = -Infinity;
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      let len = 0, rev = 0;
      for (let i = 1; i <= n; i++) {
        len++;
        if (i === n || (mask >> (i - 1) & 1)) { rev += price[len - 1]; len = 0; }
      }
      want = Math.max(want, rev);
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
