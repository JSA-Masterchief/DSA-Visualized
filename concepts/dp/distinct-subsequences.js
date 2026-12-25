// Distinct subsequences: how many ways can the pattern t be read out of the text s, by choosing which letters of s to keep
// (keeping the order, skipping letters freely)? dp[i][j] counts the ways the first i letters of t appear in the first j
// letters of s. The next letter of s is either skipped (dp[i][j-1]) or, if it equals t[i-1], used to finish a match of
// t's first i-1 letters (dp[i-1][j-1]). An empty pattern appears once, so row 0 is all 1.
export default {
  viz: 'grid',
  input: {
    kind: 'pair',
    value: { a: 'rabbbit', b: 'rabbit' },
    random(n, rnd) {
      const text = Array.from({ length: rnd(5, 8) }, () => 'ab'[rnd(0, 1)]).join('');
      const pat = Array.from({ length: rnd(2, 3) }, () => 'ab'[rnd(0, 1)]).join('');
      return { a: text, b: pat };
    },
    presets: {
      'Classic: rabbbit | rabbit': { a: 'rabbbit', b: 'rabbit' },
      'Many repeats: aaaa | aa': { a: 'aaaa', b: 'aa' },
      'Nothing matches: abc | d': { a: 'abc', b: 'd' },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'done', label: 'number of ways' }],
  code: {
    cpp: `
long long distinctSubseq(const string& s, const string& t) {
  int n = s.size(), m = t.size();
  vector<vector<long long>> dp(m + 1, vector<long long>(n + 1, 0));
  for (int j = 0; j <= n; j++) dp[0][j] = 1;                        // @base
  for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++) {                                  // @cell
      dp[i][j] = dp[i][j - 1];                                      // @skip
      if (s[j - 1] == t[i - 1])                                     // @match
        dp[i][j] += dp[i - 1][j - 1];                               // @use
    }
  return dp[m][n];                                                  // @end
}`,
    py: `
def distinct_subseq(s, t):
    n, m = len(s), len(t)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for j in range(n + 1):
        dp[0][j] = 1                                                # @base
    for i in range(1, m + 1):
        for j in range(1, n + 1):                                   # @cell
            dp[i][j] = dp[i][j - 1]                                 # @skip
            if s[j - 1] == t[i - 1]:                                # @match
                dp[i][j] += dp[i - 1][j - 1]                        # @use
    return dp[m][n]                                                 # @end`,
    js: `
function distinctSubseq(s, t) {
  const n = s.length, m = t.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let j = 0; j <= n; j++) dp[0][j] = 1;                        // @base
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) {                                  // @cell
      dp[i][j] = dp[i][j - 1];                                      // @skip
      if (s[j - 1] === t[i - 1])                                    // @match
        dp[i][j] += dp[i - 1][j - 1];                               // @use
    }
  return dp[m][n];                                                  // @end
}`,
  },
  *run({ a: s, b: t }) {
    const n = s.length, m = t.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
    const k = (r, c) => `${r},${c}`;
    // rows are the pattern t, columns are the text s
    const rowHead = ['-', ...t.split('')], colHead = ['-', ...s.split('')];
    const frame = (at, say, { cur = [], cmp = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()), rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: done.map(p => k(...p)) },
      arrows,
      note: 'ways the first i letters of the pattern appear in the first j letters of the text',
      vars: { ...vars },
    });
    for (let j = 0; j <= n; j++) dp[0][j] = 1;
    for (let i = 1; i <= m; i++) dp[i][0] = 0;
    yield frame('base', 'An empty pattern appears once in any text (by skipping every letter), so row 0 is all 1. With an empty text, a non-empty pattern appears 0 times.', { vars: { pattern: t, text: s } });
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const sc = s[j - 1], tc = t[i - 1], skip = dp[i][j - 1];
        if (sc !== tc) {
          yield frame('skip', `'${sc}' does not match '${tc}', so this letter of the text can only be skipped: dp[${i}][${j}] = dp[${i}][${j - 1}] = ${skip}.`,
            { cur: [[i, j]], cmp: [[i, j - 1]], arrows: [[i, j - 1, i, j]], vars: { 'text letter': sc, 'pattern letter': tc, 'ways': skip } });
          dp[i][j] = skip;
        } else {
          const use = dp[i - 1][j - 1], total = skip + use;
          yield frame('skip', `'${sc}' matches '${tc}'. Skip it: dp[${i}][${j - 1}] = ${skip}. Use it: dp[${i - 1}][${j - 1}] = ${use}.`,
            { cur: [[i, j]], cmp: [[i, j - 1], [i - 1, j - 1]], arrows: [[i, j - 1, i, j], [i - 1, j - 1, i, j]], vars: { 'text letter': sc, 'pattern letter': tc, 'ways': skip + use } });
          dp[i][j] = total;
          yield frame('match', `dp[${i}][${j}] = ${skip} + ${use} = ${total}`,
            { cur: [[i, j]], cmp: [[i, j - 1], [i - 1, j - 1]], arrows: [[i, j - 1, i, j], [i - 1, j - 1, i, j]], vars: { 'text letter': sc, 'pattern letter': tc, 'ways': total } });
          continue;
        }
        yield frame('skip', `dp[${i}][${j}] = ${dp[i][j]}`, { cur: [[i, j]], vars: { 'text letter': sc, 'pattern letter': tc, 'ways': dp[i][j] } });
      }
    }
    const result = dp[m][n];
    yield frame('end', `"${t}" appears ${result} time${result === 1 ? '' : 's'} as a subsequence of "${s}".`, { done: [[m, n]], vars: { result } });
  },
  test({ a: s, b: t }, frames) {
    // brute force: every subset of the text's positions that spells the pattern
    let want = 0;
    for (let mask = 0; mask < 1 << s.length; mask++) {
      let out = '';
      for (let i = 0; i < s.length; i++) if (mask >> i & 1) out += s[i];
      if (out === t) want++;
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
