// Longest palindromic subsequence: the longest run of letters, in order and skipping allowed, that reads the same both
// ways. dp[i][j] is the answer for the piece s[i..j]. The table fills by length: a single letter is 1, and an end pair
// that matches wraps the palindrome inside it (+2). Otherwise drop one end and take the better piece.
export default {
  viz: 'grid',
  input: {
    kind: 'text',
    value: 'BBABCBA',
    maxLen: 8,
    random(n, rnd) {
      return Array.from({ length: rnd(3, 6) }, () => 'ABC'[rnd(0, 2)]).join('');
    },
    presets: {
      'All the same: AAAA': 'AAAA',
      'No repeats: ABCD': 'ABCD',
      'Already a palindrome: RACECAR': 'RACECAR',
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'the whole answer' }],
  code: {
    cpp: `
string longestPalindromicSubsequence(const string& s) {
  int n = s.size();
  vector<vector<int>> dp(n, vector<int>(n, 0));
  for (int i = 0; i < n; i++) dp[i][i] = 1;                 // @base
  for (int len = 2; len <= n; len++)                        // @len
    for (int i = 0; i + len - 1 < n; i++) {                 // @cell
      int j = i + len - 1;
      if (s[i] == s[j])                                     // @match
        dp[i][j] = (len == 2 ? 0 : dp[i + 1][j - 1]) + 2;   // @diag
      else                                                  // @mismatch
        dp[i][j] = max(dp[i + 1][j], dp[i][j - 1]);         // @max
    }
  string left, mid;                                         // @trace
  int i = 0, j = n - 1;
  while (i <= j) {
    if (i == j) { mid = s.substr(i, 1); break; }
    if (s[i] == s[j]) { left += s[i]; i++; j--; }           // @chosen
    else if (dp[i + 1][j] >= dp[i][j - 1]) i++;             // @move
    else j--;
  }
  string right(left.rbegin(), left.rend());
  return left + mid + right;                                // @end
}`,
    py: `
def longest_palindromic_subsequence(s):
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):                                      # @base
        dp[i][i] = 1
    for length in range(2, n + 1):                          # @len
        for i in range(n - length + 1):                     # @cell
            j = i + length - 1
            if s[i] == s[j]:                                # @match
                dp[i][j] = (0 if length == 2 else dp[i + 1][j - 1]) + 2   # @diag
            else:                                           # @mismatch
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])  # @max
    left, mid = '', ''                                      # @trace
    i, j = 0, n - 1
    while i <= j:
        if i == j:
            mid = s[i]
            break
        if s[i] == s[j]:                                    # @chosen
            left += s[i]; i += 1; j -= 1
        elif dp[i + 1][j] >= dp[i][j - 1]:                  # @move
            i += 1
        else:
            j -= 1
    return left + mid + left[::-1]                          # @end`,
    js: `
function longestPalindromicSubsequence(s) {
  const n = s.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = 1;                 // @base
  for (let len = 2; len <= n; len++)                        // @len
    for (let i = 0; i + len - 1 < n; i++) {                 // @cell
      const j = i + len - 1;
      if (s[i] === s[j])                                    // @match
        dp[i][j] = (len === 2 ? 0 : dp[i + 1][j - 1]) + 2;  // @diag
      else                                                  // @mismatch
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);    // @max
    }
  let left = '', mid = '';                                  // @trace
  let i = 0, j = n - 1;
  while (i <= j) {
    if (i === j) { mid = s[i]; break; }
    if (s[i] === s[j]) { left += s[i]; i++; j--; }          // @chosen
    else if (dp[i + 1][j] >= dp[i][j - 1]) i++;             // @move
    else j--;
  }
  return left + mid + [...left].reverse().join('');         // @end
}`,
  },
  *run(s) {
    const n = s.length;
    const dp = Array.from({ length: n }, () => Array(n).fill(null));
    const key = (i, j) => `${i},${j}`;
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead: [...s], colHead: [...s],
      mark: { cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), path: path.map(p => key(...p)), done: done.map(p => key(...p)) },
      arrows,
      note: 'dp[i][j]: the longest palindrome inside s[i..j] (row i, column j)',
      vars: { ...vars },
    });
    for (let i = 0; i < n; i++) dp[i][i] = 1;
    yield frame('base', 'Every single letter is a palindrome of length 1, so the diagonal is all 1.',
      { cur: Array.from({ length: n }, (_, i) => [i, i]) });
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1, a = s[i], b = s[j];
        if (a === b) {
          const inner = len === 2 ? 0 : dp[i + 1][j - 1];
          dp[i][j] = inner + 2;
          const src = len === 2 ? [] : [[i + 1, j - 1]];
          yield frame(['cell', 'match', 'diag'],
            len === 2
              ? `${a} = ${b}: two equal letters side by side make a palindrome of length 2. dp[${i}][${j}] = 0 + 2 = 2.`
              : `${a} = ${b}: wrap them around the palindrome inside. dp[${i}][${j}] = dp[${i + 1}][${j - 1}] + 2 = ${inner} + 2 = ${dp[i][j]}.`,
            { cur: [[i, j]], cmp: src, arrows: src.map(([r, c]) => [r, c, i, j]), vars: { piece: `s[${i}..${j}]`, length: len } });
        } else {
          const up = dp[i + 1][j], left = dp[i][j - 1], best = Math.max(up, left);
          dp[i][j] = best;
          yield frame(['cell', 'mismatch', 'max'],
            `${a} ≠ ${b}: drop one end. dp[${i}][${j}] = max(dp[${i + 1}][${j}], dp[${i}][${j - 1}]) = max(${up}, ${left}) = ${best}.`,
            { cur: [[i, j]], cmp: [[i + 1, j], [i, j - 1]], arrows: [[i + 1, j, i, j], [i, j - 1, i, j]], vars: { piece: `s[${i}..${j}]`, length: len } });
        }
      }
    }
    // traceback: matching ends go into the palindrome; otherwise step toward the larger piece
    let i = 0, j = n - 1, left = '', mid = '';
    const path = [[i, j]];
    yield frame('trace', `Trace from dp[0][${n - 1}] = ${dp[0][n - 1]}. Matching ends go into the palindrome; otherwise step toward the larger piece.`,
      { cur: [[i, j]], path: [...path] });
    while (i <= j) {
      if (i === j) {
        mid = s[i];
        yield frame('trace', `One letter is left: ${s[i]} sits in the middle of the palindrome.`, { cur: [[i, j]], path: [...path], vars: { built: left + mid } });
        break;
      }
      if (s[i] === s[j]) {
        left += s[i];
        yield frame('chosen', `${s[i]} = ${s[j]}: both ends go into the palindrome. Move in to s[${i + 1}..${j - 1}].`,
          { cur: [[i, j]], path: [...path], vars: { built: left } });
        i++; j--;
      } else if (dp[i + 1][j] >= dp[i][j - 1]) {
        yield frame('move', `dp[${i + 1}][${j}] = ${dp[i + 1][j]} is at least dp[${i}][${j - 1}] = ${dp[i][j - 1]}: drop the left letter ${s[i]}.`,
          { cur: [[i, j]], path: [...path], vars: { built: left } });
        i++;
      } else {
        yield frame('move', `dp[${i}][${j - 1}] = ${dp[i][j - 1]} is bigger than dp[${i + 1}][${j}] = ${dp[i + 1][j]}: drop the right letter ${s[j]}.`,
          { cur: [[i, j]], path: [...path], vars: { built: left } });
        j--;
      }
      if (i <= j) path.push([i, j]);
    }
    const result = left + mid + [...left].reverse().join('');
    yield frame('end', `The palindrome is ${result}, length ${result.length}.`,
      { done: [[0, n - 1]], path: [...path], vars: { result } });
  },
  test(s, frames) {
    const n = s.length;
    let best = 0;
    for (let m = 1; m < 1 << n; m++) {
      let t = '';
      for (let i = 0; i < n; i++) if (m >> i & 1) t += s[i];
      if (t === [...t].reverse().join('') && t.length > best) best = t.length;
    }
    const got = frames[frames.length - 1].vars.result;
    if (got.length !== best) return `length ${got.length}, expected ${best}`;
    if (got !== [...got].reverse().join('')) return `"${got}" is not a palindrome`;
    let k = 0;
    for (const ch of s) if (k < got.length && got[k] === ch) k++;
    if (k !== got.length) return `"${got}" is not a subsequence of ${s}`;
  },
};
