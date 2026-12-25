// Longest common subsequence: the longest run of letters that appears in both strings in the same order (letters
// may be skipped). dp[i][j] is the LCS of the first i letters of A and the first j letters of B. A match extends the
// diagonal; a mismatch takes the better of dropping a letter from A or from B.
export default {
  viz: 'grid',
  input: { kind: 'pair', value: { a: 'ABCBDAB', b: 'BDCABA' },
    random(n, rnd) {
      const word = () => Array.from({ length: rnd(4, 6) }, () => 'ABCD'[rnd(0, 3)]).join('');
      return { a: word(), b: word() };
    },
    presets: { 'Same word: ABCD | ABCD': { a: 'ABCD', b: 'ABCD' }, 'No shared letters: ABC | XYZ': { a: 'ABC', b: 'XYZ' }, 'Letters in different order: ABC | CBA': { a: 'ABC', b: 'CBA' } } },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'letter in the LCS' }],
  code: {
    cpp: `
string lcs(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++) {                                  // @cell
      if (a[i - 1] == b[j - 1])                                     // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                            // @diag
      else                                                          // @mismatch
        dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);                 // @max
    }
  string out;                                                       // @trace
  int i = n, j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] == b[j - 1]) { out += a[i - 1]; i--; j--; }       // @chosen
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;                     // @move
    else j--;
  }
  reverse(out.begin(), out.end());
  return out;                                                       // @end
}`,
    py: `
def lcs(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):                                    # @cell
            if a[i - 1] == b[j - 1]:                                 # @match
                dp[i][j] = dp[i - 1][j - 1] + 1                      # @diag
            else:                                                    # @mismatch
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])           # @max
    out = []                                                         # @trace
    i, j = n, m
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:                                     # @chosen
            out.append(a[i - 1]); i -= 1; j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:                           # @move
            i -= 1
        else:
            j -= 1
    return ''.join(reversed(out))                                    # @end`,
    js: `
function lcs(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {                                   // @cell
      if (a[i - 1] === b[j - 1])                                     // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                             // @diag
      else                                                           // @mismatch
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);             // @max
    }
  const out = [];                                                    // @trace
  let i = n, j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { out.push(a[i - 1]); i--; j--; }     // @chosen
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;                      // @move
    else j--;
  }
  return out.reverse().join('');                                     // @end
}`,
  },
  *run({ a, b }) {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
    for (let i = 0; i <= n; i++) dp[i][0] = 0;
    for (let j = 0; j <= m; j++) dp[0][j] = 0;
    const k = (r, c) => `${r},${c}`;
    const rowHead = ['-', ...a.split('')], colHead = ['-', ...b.split('')];
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()), rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'LCS of the first i letters of A and the first j letters of B',
      vars: { ...vars },
    });
    yield frame('cell', `The first row and column are 0: an empty string shares nothing with anything.`);
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const ca = a[i - 1], cb = b[j - 1];
        if (ca === cb) {
          const prev = dp[i - 1][j - 1];
          yield frame('match', `${ca} = ${cb}: they match. dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${prev} + 1 = ${prev + 1}`,
            { cur: [[i, j]], cmp: [[i - 1, j - 1]], arrows: [[i - 1, j - 1, i, j]], vars: { i, j, 'A letter': ca, 'B letter': cb } });
          dp[i][j] = prev + 1;
        } else {
          const up = dp[i - 1][j], left = dp[i][j - 1], best = Math.max(up, left);
          yield frame('mismatch', `${ca} ≠ ${cb}: dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${up}, ${left}) = ${best}`,
            { cur: [[i, j]], cmp: [[i - 1, j], [i, j - 1]], arrows: [[i - 1, j, i, j], [i, j - 1, i, j]], vars: { i, j, 'A letter': ca, 'B letter': cb } });
          dp[i][j] = best;
        }
        yield frame('cell', `dp[${i}][${j}] = ${dp[i][j]}`, { cur: [[i, j]], vars: { i, j, 'LCS so far': dp[i][j] } });
      }
    }
    // traceback: matched letters are the answer; otherwise step toward the larger neighbour
    let i = n, j = m;
    const path = [[i, j]], done = [], out = [];
    yield frame('trace', `Trace back from dp[${n}][${m}] = ${dp[n][m]} to read off the letters.`, { path: [...path], cur: [[i, j]], vars: { i, j } });
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) {
        out.push(a[i - 1]); done.push([i, j]);
        yield frame('chosen', `${a[i - 1]} is in both and matches here: take it and move diagonally to [${i - 1}][${j - 1}].`,
          { cur: [[i, j]], path: [...path], done: [...done], vars: { i, j, letters: out.slice().reverse().join('') } });
        i--; j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        yield frame('move', `dp[${i - 1}][${j}] = ${dp[i - 1][j]} is at least dp[${i}][${j - 1}] = ${dp[i][j - 1]}: move up.`,
          { cur: [[i, j]], path: [...path], done: [...done], vars: { i, j, letters: out.slice().reverse().join('') } });
        i--;
      } else {
        yield frame('move', `dp[${i}][${j - 1}] = ${dp[i][j - 1]} is bigger than dp[${i - 1}][${j}] = ${dp[i - 1][j]}: move left.`,
          { cur: [[i, j]], path: [...path], done: [...done], vars: { i, j, letters: out.slice().reverse().join('') } });
        j--;
      }
      path.push([i, j]);
    }
    const res = out.reverse().join('');
    yield frame('end', res ? `LCS is "${res}", length ${res.length}.` : 'No letter is shared, so the LCS is empty.',
      { done: [...done, [n, m]], path: [...path], vars: { result: res, length: res.length } });
  },
  test({ a, b }, frames) {
    const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    const got = frames[frames.length - 1].vars.result;
    const isSub = (s, t) => { let k = 0; for (const ch of t) if (k < s.length && s[k] === ch) k++; return k === s.length; };
    if (got.length !== d[n][m]) return `length ${got.length}, expected ${d[n][m]}`;
    if (!isSub(got, a) || !isSub(got, b)) return `"${got}" is not common to both`;
  },
};
