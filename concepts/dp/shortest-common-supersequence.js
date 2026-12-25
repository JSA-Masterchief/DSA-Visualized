// Shortest common supersequence: the shortest string that contains both A and B as subsequences. First fill the LCS
// table, exactly as in the longest common subsequence lesson. Letters the two strings share can be written once, so the
// answer has length |A| + |B| - LCS. Then trace back from the bottom-right corner: a shared letter is written once, and
// otherwise the letter from whichever string the table says to step past is written. The letters come out backwards.
export default {
  viz: 'grid',
  input: {
    kind: 'pair',
    value: { a: 'ABCBDAB', b: 'BDCABA' },
    random(n, rnd) {
      const word = () => Array.from({ length: rnd(3, 5) }, () => 'ABC'[rnd(0, 2)]).join('');
      return { a: word(), b: word() };
    },
    presets: {
      'Same word: ABC | ABC': { a: 'ABC', b: 'ABC' },
      'Nothing shared: AB | CD': { a: 'AB', b: 'CD' },
      'One inside the other: ABC | B': { a: 'ABC', b: 'B' },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'letters in the answer' }],
  code: {
    cpp: `
string shortestSuper(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
  for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++) {                                  // @cell
      if (a[i - 1] == b[j - 1])                                     // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                            // @diag
      else                                                          // @mismatch
        dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);                 // @max
    }
  string out;                                                       // @build
  int i = n, j = m;
  while (i > 0 && j > 0) {                                          // @walk
    if (a[i - 1] == b[j - 1]) { out += a[i - 1]; i--; j--; }       // @shared
    else if (dp[i - 1][j] >= dp[i][j - 1]) { out += a[i - 1]; i--; } // @fromA
    else { out += b[j - 1]; j--; }                                  // @fromB
  }
  while (i > 0) out += a[--i];                                      // @rest
  while (j > 0) out += b[--j];                                      // @rest
  reverse(out.begin(), out.end());
  return out;                                                       // @end
}`,
    py: `
def shortest_super(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):                                    # @cell
            if a[i - 1] == b[j - 1]:                                 # @match
                dp[i][j] = dp[i - 1][j - 1] + 1                      # @diag
            else:                                                    # @mismatch
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])           # @max
    out = []                                                         # @build
    i, j = n, m
    while i > 0 and j > 0:                                           # @walk
        if a[i - 1] == b[j - 1]:                                     # @shared
            out.append(a[i - 1]); i -= 1; j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:                           # @fromA
            out.append(a[i - 1]); i -= 1
        else:                                                        # @fromB
            out.append(b[j - 1]); j -= 1
    out.extend(reversed(a[:i]))                                      # @rest
    out.extend(reversed(b[:j]))                                      # @rest
    return ''.join(reversed(out))                                    # @end`,
    js: `
function shortestSuper(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {                                   // @cell
      if (a[i - 1] === b[j - 1])                                     // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                             // @diag
      else                                                           // @mismatch
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);             // @max
    }
  const out = [];                                                    // @build
  let i = n, j = m;
  while (i > 0 && j > 0) {                                           // @walk
    if (a[i - 1] === b[j - 1]) { out.push(a[i - 1]); i--; j--; }     // @shared
    else if (dp[i - 1][j] >= dp[i][j - 1]) { out.push(a[i - 1]); i--; } // @fromA
    else { out.push(b[j - 1]); j--; }                                // @fromB
  }
  while (i > 0) out.push(a[--i]);                                    // @rest
  while (j > 0) out.push(b[--j]);                                    // @rest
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
    const rev = arr => arr.slice().reverse().join('');
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()), rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'LCS of the first i letters of A and the first j letters of B',
      vars: { ...vars },
    });
    // phase 1: the LCS table
    yield frame('cell', 'First, the LCS table. The first row and column are 0: an empty string shares nothing.');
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
    const lcs = dp[n][m];
    // phase 2: build the answer by walking back; each step writes one letter, or one shared letter for both
    let i = n, j = m;
    const out = [], path = [[i, j]];
    yield frame('build', `The LCS is ${lcs}, so the answer has ${n} + ${m} - ${lcs} = ${n + m - lcs} letters. Walk back from [${n}][${m}] and write letters, last first.`,
      { cur: [[i, j]], path: [...path], vars: { 'written (end first)': '' } });
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) {
        out.push(a[i - 1]);
        yield frame('shared', `${a[i - 1]} is in both strings: write it once and move diagonally.`, { cur: [[i, j]], path: [...path], vars: { 'written (end first)': rev(out) } });
        i--; j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        out.push(a[i - 1]);
        yield frame('fromA', `${a[i - 1]} is not shared. dp[${i - 1}][${j}] = ${dp[i - 1][j]} is at least dp[${i}][${j - 1}] = ${dp[i][j - 1]}, so write ${a[i - 1]} from A and move up.`,
          { cur: [[i, j]], path: [...path], vars: { 'written (end first)': rev(out) } });
        i--;
      } else {
        out.push(b[j - 1]);
        yield frame('fromB', `${b[j - 1]} is not shared. dp[${i}][${j - 1}] = ${dp[i][j - 1]} is bigger than dp[${i - 1}][${j}] = ${dp[i - 1][j]}, so write ${b[j - 1]} from B and move left.`,
          { cur: [[i, j]], path: [...path], vars: { 'written (end first)': rev(out) } });
        j--;
      }
      path.push([i, j]);
    }
    if (i > 0 || j > 0) {
      const tail = i > 0 ? a.slice(0, i) : b.slice(0, j);
      yield frame('rest', `One string is used up. Write the rest of ${i > 0 ? 'A' : 'B'}: "${tail}".`, { cur: [[i, j]], path: [...path], vars: { 'written (end first)': rev(out) } });
      while (i > 0) out.push(a[--i]);
      while (j > 0) out.push(b[--j]);
    }
    const res = rev(out);
    yield frame('end', `Shortest common supersequence: "${res}", length ${res.length} = ${n} + ${m} - ${lcs}.`,
      { done: [[n, m]], path: [...path], vars: { result: res, length: res.length } });
  },
  test({ a, b }, frames) {
    const lcs = (x, y) => (!x.length || !y.length) ? 0 : x[0] === y[0] ? 1 + lcs(x.slice(1), y.slice(1)) : Math.max(lcs(x.slice(1), y), lcs(x, y.slice(1)));
    // is sub a subsequence of sup?
    const contains = (sup, sub) => { let k = 0; for (const ch of sup) if (k < sub.length && sub[k] === ch) k++; return k === sub.length; };
    const res = frames[frames.length - 1].vars.result;
    const want = a.length + b.length - lcs(a, b);
    if (res.length !== want) return `length ${res.length}, expected ${want}`;
    if (!contains(res, a) || !contains(res, b)) return `"${res}" does not contain both strings`;
  },
};
