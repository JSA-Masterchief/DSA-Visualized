// Matrix chain multiplication: multiply A1 x A2 x ... x An where matrix Ai is p[i-1] by p[i]. The order of the brackets
// changes the cost. m[i][j] is the fewest multiplications for Ai..Aj. Try every split point k: finish the left part
// and the right part, then multiply the two results (p[i-1] * p[k] * p[j] multiplications). Fill by chain length.
export default {
  viz: 'grid',
  input: { kind: 'array', value: [10, 30, 5, 60], size: [3, 8], range: [2, 40],
    random(n, rnd) { return Array.from({ length: rnd(4, 6) }, () => rnd(2, 30)); },
    presets: { 'Two matrices: 10, 20, 30': [10, 20, 30], 'Classic six: 30, 35, 15, 5, 10, 20, 25': [30, 35, 15, 5, 10, 20, 25], 'Equal sizes (order does not matter)': [8, 8, 8, 8] } },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'the two parts joined at k' }, { cls: 'done', label: 'whole chain (answer)' }],
  code: {
    cpp: `
long long matrixChain(const vector<long long>& p) {
  int n = p.size() - 1;                                      // Ai is p[i-1] x p[i]
  vector<vector<long long>> m(n + 1, vector<long long>(n + 1, 0));
  for (int len = 2; len <= n; len++)                         // @length
    for (int i = 1; i + len - 1 <= n; i++) {
      int j = i + len - 1;
      m[i][j] = LLONG_MAX;                                   // @cell
      for (int k = i; k < j; k++) {                          // @split
        long long cost = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j];  // @cost
        m[i][j] = min(m[i][j], cost);                        // @best
      }
    }
  return m[1][n];                                            // @end
}`,
    py: `
def matrix_chain(p):
    n = len(p) - 1                                           # Ai is p[i-1] x p[i]
    m = [[0] * (n + 1) for _ in range(n + 1)]
    for length in range(2, n + 1):                           # @length
        for i in range(1, n - length + 2):
            j = i + length - 1
            m[i][j] = float('inf')                           # @cell
            for k in range(i, j):                            # @split
                cost = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j]   # @cost
                m[i][j] = min(m[i][j], cost)                 # @best
    return m[1][n]                                           # @end`,
    js: `
function matrixChain(p) {
  const n = p.length - 1;                                    // Ai is p[i-1] x p[i]
  const m = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let len = 2; len <= n; len++)                         // @length
    for (let i = 1; i + len - 1 <= n; i++) {
      const j = i + len - 1;
      m[i][j] = Infinity;                                    // @cell
      for (let k = i; k < j; k++) {                          // @split
        const cost = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j];  // @cost
        m[i][j] = Math.min(m[i][j], cost);                   // @best
      }
    }
  return m[1][n];                                            // @end
}`,
  },
  *run(p) {
    const n = p.length - 1;
    // 1-based costs m[i][j] and split points sp[i][j]; the grid shows them 0-based
    const m = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null));
    const sp = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null));
    for (let i = 1; i <= n; i++) m[i][i] = 0;
    const show = v => (v === null ? null : v === Infinity ? '∞' : v);
    const g = (i, j) => `${i - 1},${j - 1}`;
    const rowHead = Array.from({ length: n }, (_, i) => `A${i + 1}`), colHead = rowHead;
    const paren = (i, j) => (i === j ? `A${i}` : `(${paren(i, sp[i][j])} ${paren(sp[i][j] + 1, j)})`);
    const frame = (at, say, { cur = null, cmp = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r + 1 <= c + 1 ? show(m[r + 1][c + 1]) : null))),
      rowHead, colHead,
      mark: { cur: cur ? [g(...cur)] : [], cmp: cmp.map(([a, b]) => g(a, b)), done: done.map(([a, b]) => g(a, b)) },
      arrows,
      note: 'm[i][j]: fewest multiplications for Ai … Aj',
      vars: { n, ...vars },
    });
    yield frame('length', `A single matrix needs no multiplications: m[i][i] = 0 on the diagonal. Fill the longer chains next.`, { vars: { len: 1 } });
    for (let len = 2; len <= n; len++) {
      yield frame('length', `Chains of ${len} matrices. Each one is built from two shorter chains.`, { vars: { len } });
      for (let i = 1; i + len - 1 <= n; i++) {
        const j = i + len - 1;
        let best = Infinity, bestK = null;
        for (let k = i; k < j; k++) {
          const pr = p[i - 1] * p[k] * p[j], cost = m[i][k] + m[k + 1][j] + pr;
          yield frame('cost', `m[${i}][${j}] with split after A${k}: m[${i}][${k}] + m[${k + 1}][${j}] + ${p[i - 1]}×${p[k]}×${p[j]} = ${m[i][k]} + ${m[k + 1][j]} + ${pr} = ${cost}`,
            { cur: [i, j], cmp: [[i, k], [k + 1, j]], arrows: [[i - 1, k - 1, i - 1, j - 1], [k, j - 1, i - 1, j - 1]],
              vars: { i, j, k, 'best so far': best === Infinity ? '∞' : best } });
          if (cost < best) { best = cost; bestK = k; }
        }
        m[i][j] = best; sp[i][j] = bestK;
        yield frame('best', `m[${i}][${j}] = ${best}. The cheapest split is after A${bestK}.`, { cur: [i, j], vars: { i, j, split: bestK, 'm[i][j]': best } });
      }
    }
    const result = m[1][n];
    const order = n === 1 ? 'A1' : paren(1, n);
    yield frame('end', `Fewest multiplications: ${result}. Bracket order: ${order}.`, { done: [[1, n]], vars: { result, order } });
  },
  test(p, frames) {
    const n = p.length - 1;
    const memo = new Map();
    const best = (i, j) => {
      if (i === j) return 0;
      const key = i * 100 + j;
      if (memo.has(key)) return memo.get(key);
      let r = Infinity;
      for (let k = i; k < j; k++) r = Math.min(r, best(i, k) + best(k + 1, j) + p[i - 1] * p[k] * p[j]);
      memo.set(key, r);
      return r;
    };
    const want = best(1, n), got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
