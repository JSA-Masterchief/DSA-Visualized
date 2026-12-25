// Maximum product subarray: Kadane's idea with a twist. A negative value turns the most negative product so far into
// the most positive one, so track both the largest and the smallest product that end at the current value. The
// largest ending here is the biggest of: the value alone, the largest so far times it, or the smallest so far times it.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [2, 3, -2, 4, -1], size: [1, 10], range: [-5, 5],
    presets: {
      'Two negatives make a positive: [-2, 3, -4] is 24': [-2, 3, -4],
      'A zero splits the array: best is 3': [2, 0, 3, -2],
      'Only negatives: pick the pair that multiplies up': [-3, -1, -2],
    },
  },
  legend: [{ cls: 'cur', label: 'value being added' }, { cls: 'cmp', label: 'candidates for the run ending here' }, { cls: 'win', label: 'best subarray so far' }, { cls: 'done', label: 'new best' }],
  code: {
    cpp: `
long long maxProduct(const vector<int>& a) {
  long long best = a[0], hi = a[0], lo = a[0];        // @init
  for (int i = 1; i < (int)a.size(); i++) {           // @scan
    long long x = a[i];
    long long c1 = hi * x, c2 = lo * x;               // @candidates
    hi = max({x, c1, c2});                            // @largest
    lo = min({x, c1, c2});                            // @smallest
    best = max(best, hi);                             // @best
  }
  return best;                                        // @end
}`,
    py: `
def max_product(a):
    best = hi = lo = a[0]                             # @init
    for x in a[1:]:                                   # @scan
        c1, c2 = hi * x, lo * x                       # @candidates
        hi = max(x, c1, c2)                           # @largest
        lo = min(x, c1, c2)                           # @smallest
        best = max(best, hi)                          # @best
    return best                                       # @end`,
    js: `
function maxProduct(a) {
  let best = a[0], hi = a[0], lo = a[0];              // @init
  for (let i = 1; i < a.length; i++) {                // @scan
    const x = a[i], c1 = hi * x, c2 = lo * x;         // @candidates
    hi = Math.max(x, c1, c2);                         // @largest
    lo = Math.min(x, c1, c2);                         // @smallest
    best = Math.max(best, hi);                        // @best
  }
  return best;                                        // @end
}`,
  },
  *run(a) {
    const n = a.length;
    const hiRow = Array(n).fill(null), loRow = Array(n).fill(null);
    let hi = a[0], lo = a[0], best = a[0], hiS = 0, loS = 0, bestL = 0, bestR = 0;
    hiRow[0] = hi; loRow[0] = lo;
    const frame = (at, say, { i = null, mark = {}, vars = {} } = {}) => ({
      at, say, cells: a, win: [bestL, bestR],
      ptr: i === null ? {} : { i },
      rows: [{ label: 'largest ending here', cells: hiRow.slice() }, { label: 'smallest ending here', cells: loRow.slice() }],
      mark, note: `best product so far: ${best}`,
      vars: { largest: hi, smallest: lo, best, ...vars },
    });
    yield frame('init', `Start with ${a[0]}: it is the largest and the smallest product so far.`, { i: 0, mark: { cur: [0] } });
    for (let i = 1; i < n; i++) {
      const x = a[i], c1 = hi * x, c2 = lo * x;
      const nh = Math.max(x, c1, c2), nl = Math.min(x, c1, c2);
      const hS = nh === x ? i : nh === c1 ? hiS : loS;
      const lS = nl === x ? i : nl === c1 ? hiS : loS;
      yield frame('candidates', `${x} is at index ${i}. Products ending here: ${x} alone, ${hi} × ${x} = ${c1}, and ${lo} × ${x} = ${c2}.`, {
        i, mark: { cur: [i] },
      });
      hi = nh; lo = nl; hiS = hS; loS = lS;
      hiRow[i] = hi; loRow[i] = lo;
      const why = x < 0 ? `${x} is negative, so the smallest product times it can become the largest.`
        : x === 0 ? `${x} resets both runs to 0.` : `${x} is positive, so the largest run keeps growing.`;
      yield frame(['largest', 'smallest'], `${why} Largest ending here: ${hi}. Smallest ending here: ${lo}.`, {
        i, mark: { cur: [i] }, vars: { largest: hi, smallest: lo },
      });
      if (hi > best) {
        const prevBest = best;
        best = hi; bestL = hS; bestR = i;
        yield frame('best', `${hi} beats ${prevBest}. The new best product is from indices ${bestL} to ${bestR}.`, {
          i, mark: { cur: [i] }, vars: { best },
        });
      }
    }
    yield frame('end', `The largest product is ${best}, from indices ${bestL} to ${bestR}.`, {
      mark: { done: [...Array(bestR - bestL + 1).keys()].map(k => bestL + k) }, vars: { answer: best },
    });
  },
  test(a, frames) {
    let want = -Infinity;
    for (let i = 0; i < a.length; i++) { let p = 1; for (let j = i; j < a.length; j++) { p *= a[j]; want = Math.max(want, p); } }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
