// Longest increasing subsequence (O(n²) version): dp[i] is the length of the longest strictly increasing run that
// ends at value i. To work it out, look at every earlier j with a[j] < a[i] and extend its run by one. Keep a
// pointer back to the chosen j so the answer itself can be read off at the end.
export default {
  viz: 'array',
  input: { kind: 'array', value: [10, 9, 2, 5, 3, 7, 101, 18], size: [1, 12], range: [1, 99],
    presets: { 'Already increasing': [1, 2, 3, 4, 5], 'Decreasing: every run has length 1': [5, 4, 3, 2, 1], 'Zigzag': [3, 1, 4, 1, 5, 9, 2, 6] } },
  legend: [{ cls: 'cur', label: 'value being worked out' }, { cls: 'cmp', label: 'earlier value checked (j)' }, { cls: 'done', label: 'in the answer' }, { cls: 'bad', label: 'cannot extend' }],
  code: {
    cpp: `
vector<int> lis(const vector<int>& a) {
  int n = a.size();
  vector<int> dp(n, 1), prev(n, -1);                         // @init
  for (int i = 0; i < n; i++)                                // @outer
    for (int j = 0; j < i; j++)                              // @inner
      if (a[j] < a[i] && dp[j] + 1 > dp[i]) {                // @compare
        dp[i] = dp[j] + 1;                                   // @update
        prev[i] = j;
      }
  int k = max_element(dp.begin(), dp.end()) - dp.begin();    // @trace
  vector<int> seq;
  for (; k != -1; k = prev[k])                               // @chain
    seq.push_back(a[k]);
  reverse(seq.begin(), seq.end());
  return seq;                                                // @end
}`,
    py: `
def lis(a):
    n = len(a)
    dp, prev = [1] * n, [-1] * n                             # @init
    for i in range(n):                                       # @outer
        for j in range(i):                                   # @inner
            if a[j] < a[i] and dp[j] + 1 > dp[i]:            # @compare
                dp[i] = dp[j] + 1                            # @update
                prev[i] = j
    k = max(range(n), key=lambda t: dp[t])                   # @trace
    seq = []
    while k != -1:                                           # @chain
        seq.append(a[k])
        k = prev[k]
    return seq[::-1]                                         # @end`,
    js: `
function lis(a) {
  const n = a.length;
  const dp = new Array(n).fill(1), prev = new Array(n).fill(-1);  // @init
  for (let i = 0; i < n; i++)                                     // @outer
    for (let j = 0; j < i; j++)                                   // @inner
      if (a[j] < a[i] && dp[j] + 1 > dp[i]) {                     // @compare
        dp[i] = dp[j] + 1;                                        // @update
        prev[i] = j;
      }
  let k = dp.indexOf(Math.max(...dp));                            // @trace
  const seq = [];
  for (; k !== -1; k = prev[k]) seq.push(a[k]);                   // @chain
  return seq.reverse();                                           // @end
}`,
  },
  *run(a) {
    const n = a.length;
    const dp = Array(n).fill(null), prev = Array(n).fill(-1);
    const frame = (at, say, { i, j, cmp = [], bad = [], settled = [], chain = [], vals = [], vars = {}, answer } = {}) => ({
      at, say,
      cells: a.slice(),
      mark: { cur: i !== undefined ? [i] : [], cmp: j !== undefined ? [j] : [], bad, done: vals },
      ptr: { ...(i !== undefined ? { i } : {}), ...(j !== undefined ? { j } : {}) },
      rows: [{ label: 'best run ending here', cells: dp.slice(), mark: { cur: i !== undefined ? [i] : [], cmp, done: chain, path: chain } }],
      note: 'dp[i] = 1 + the largest dp[j] with j < i and a[j] < a[i]',
      vars: { ...vars },
      ...(answer ? { answer } : {}),
    });
    yield frame('init', `Every value on its own is a run of length 1. Fill dp from left to right.`);
    for (let i = 0; i < n; i++) {
      dp[i] = 1;
      yield frame('outer', `Work out the best run that ends at ${a[i]} (index ${i}). It starts at length ${dp[i]}.`, { i, settled: range(i - 1), vars: { i, 'a[i]': a[i] } });
      for (let j = 0; j < i; j++) {
        if (a[j] < a[i]) {
          const cand = dp[j] + 1;
          if (cand > dp[i]) {
            yield frame('compare', `${a[j]} < ${a[i]}, and the run of length ${dp[j]} ending at ${a[j]} grows to ${cand}. That beats ${dp[i]}: take it.`,
              { i, j, cmp: [j], settled: range(i - 1), vars: { i, j, 'a[j]': a[j], 'dp[j] + 1': cand } });
            dp[i] = cand; prev[i] = j;
            yield frame('update', `dp[${i}] = ${cand}, extending the run that ends at ${a[j]}.`, { i, j, cmp: [j], settled: range(i - 1), vars: { i, j, 'dp[i]': dp[i] } });
          } else {
            yield frame('compare', `${a[j]} < ${a[i]}, but extending gives ${cand}, not more than ${dp[i]}. Skip.`,
              { i, j, cmp: [j], settled: range(i - 1), vars: { i, j, 'dp[i]': dp[i] } });
          }
        } else {
          yield frame('compare', `${a[j]} is not less than ${a[i]}, so the run ending at ${a[j]} cannot be extended by ${a[i]}.`,
            { i, j, bad: [j], settled: range(i - 1), vars: { i, j, 'a[j]': a[j] } });
        }
      }
      yield frame('outer', `The best run ending at ${a[i]} has length ${dp[i]}.`, { i, settled: range(i), vars: { i, 'dp[i]': dp[i] } });
    }
    // traceback: follow prev[] back from the end of the best run
    const best = Math.max(...dp);
    let k = dp.indexOf(best);
    const chain = [];
    yield frame('trace', `The longest run has length ${best}. Trace back from index ${k} (value ${a[k]}) to recover it.`,
      { i: k, settled: range(n - 1), vars: { best } });
    while (k !== -1) {
      chain.push(k);
      yield frame('chain', prev[k] >= 0 ? `${a[k]} is in the run. Before it came ${a[prev[k]]} at index ${prev[k]}.` : `${a[k]} is in the run and starts it.`,
        { i: k, settled: range(n - 1), chain: [...chain], vals: chain.map(x => x), vars: { best, index: k } });
      k = prev[k];
    }
    const seq = chain.map(x => a[x]).reverse();
    yield frame('end', `Longest increasing subsequence: ${seq.join(', ')} (length ${seq.length}).`,
      { settled: range(n - 1), chain: [...chain], vals: [...chain], vars: { result: seq.length }, answer: seq });
  },
  test(a, frames) {
    const tails = [];
    for (const x of a) { let lo = 0, hi = tails.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; } tails[lo] = x; }
    const last = frames[frames.length - 1], seq = last.answer;
    if (seq.length !== tails.length) return `length ${seq.length}, expected ${tails.length}`;
    for (let i = 1; i < seq.length; i++) if (seq[i] <= seq[i - 1]) return `not increasing: ${seq}`;
    let p = 0;
    for (const x of a) if (p < seq.length && x === seq[p]) p++;
    if (p !== seq.length) return `${seq} is not a subsequence of the input`;
  },
};

function range(to) { return Array.from({ length: Math.max(0, to + 1) }, (_, k) => k); }
