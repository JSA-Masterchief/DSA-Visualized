// Longest common substring: the longest run of letters that is unbroken in both strings. dp[i][j] is the length of the
// common run that ends at a[i-1] and b[j-1]. A match extends the run on the diagonal; a mismatch resets it to 0. The
// best cell is remembered, and its diagonal is the run itself.
const parsePair = text => {
  const [a, b] = text.split('|').map(s => (s || '').trim());
  if (!a || !b) throw new Error('Write two words separated by |, like ABABC | BABCA.');
  if (!/^[A-Za-z]+$/.test(a) || !/^[A-Za-z]+$/.test(b)) throw new Error('Use letters only.');
  if (a.length > 8 || b.length > 8) throw new Error('Keep each word to 8 letters so the table stays readable.');
  return { a, b };
};

export default {
  viz: 'grid',
  input: {
    kind: 'pair',
    value: { a: 'ABABC', b: 'BABCA' },
    parse: parsePair,
    format: v => `${v.a} | ${v.b}`,
    random(n, rnd) {
      const word = () => Array.from({ length: rnd(3, 6) }, () => 'ABC'[rnd(0, 2)]).join('');
      return { a: word(), b: word() };
    },
    presets: {
      'No shared letter: ABC | XYZ': { a: 'ABC', b: 'XYZ' },
      'Whole word: ABCD | ABCD': { a: 'ABCD', b: 'ABCD' },
      'Run restarts: ABAB | BABA': { a: 'ABAB', b: 'BABA' },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'run it extends' }, { cls: 'done', label: 'longest run so far' }, { cls: 'path', label: 'the answer (diagonal)' }],
  code: {
    cpp: `
string longestCommonSubstring(const string& a, const string& b) {
  int n = a.size(), m = b.size(), best = 0, endA = 0, endB = 0;
  vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));   // @base
  for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++) {                          // @cell
      if (a[i - 1] == b[j - 1]) {                           // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                    // @diag
        if (dp[i][j] > best) {                              // @best
          best = dp[i][j]; endA = i; endB = j;
        }
      } else {                                              // @reset
        dp[i][j] = 0;
      }
    }
  return a.substr(endA - best, best);                       // @end
}`,
    py: `
def longest_common_substring(a, b):
    n, m = len(a), len(b)
    best = end_a = end_b = 0
    dp = [[0] * (m + 1) for _ in range(n + 1)]              # @base
    for i in range(1, n + 1):
        for j in range(1, m + 1):                           # @cell
            if a[i - 1] == b[j - 1]:                        # @match
                dp[i][j] = dp[i - 1][j - 1] + 1             # @diag
                if dp[i][j] > best:                         # @best
                    best, end_a, end_b = dp[i][j], i, j
            else:                                           # @reset
                dp[i][j] = 0
    return a[end_a - best:end_a]                            # @end`,
    js: `
function longestCommonSubstring(a, b) {
  const n = a.length, m = b.length;
  let best = 0, endA = 0, endB = 0;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));   // @base
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {                          // @cell
      if (a[i - 1] === b[j - 1]) {                          // @match
        dp[i][j] = dp[i - 1][j - 1] + 1;                    // @diag
        if (dp[i][j] > best) {                              // @best
          best = dp[i][j]; endA = i; endB = j;
        }
      } else {                                              // @reset
        dp[i][j] = 0;
      }
    }
  return a.slice(endA - best, endA);                        // @end
}`,
  },
  *run({ a, b }) {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
    for (let i = 0; i <= n; i++) dp[i][0] = 0;
    for (let j = 0; j <= m; j++) dp[0][j] = 0;
    const key = (i, j) => `${i},${j}`;
    let best = 0, bi = 0, bj = 0;
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead: ['-', ...a], colHead: ['-', ...b],
      mark: { cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), done: done.map(p => key(...p)), path: path.map(p => key(...p)) },
      arrows,
      note: 'dp[i][j]: length of the common run ending at a[i-1] and b[j-1]',
      vars: { ...vars },
    });
    yield frame('base', 'The first row and column are 0: an empty part of either word shares no run.');
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const ca = a[i - 1], cb = b[j - 1];
        const doneCells = best ? [[bi, bj]] : [];
        if (ca === cb) {
          const prev = dp[i - 1][j - 1], val = prev + 1;
          dp[i][j] = val;
          const isBest = val > best;
          if (isBest) { best = val; bi = i; bj = j; }
          yield frame(isBest ? ['match', 'best'] : ['match', 'diag'],
            `${ca} = ${cb}: the run grows. dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${prev} + 1 = ${val}.${isBest ? ` New longest run: ${val}.` : ''}`,
            { cur: [[i, j]], cmp: [[i - 1, j - 1]], arrows: [[i - 1, j - 1, i, j]], done: best ? [[bi, bj]] : [], vars: { 'a letter': ca, 'b letter': cb, best } });
        } else {
          dp[i][j] = 0;
          yield frame(['reset'], `${ca} ≠ ${cb}: the run breaks here. dp[${i}][${j}] = 0.`,
            { cur: [[i, j]], done: doneCells, vars: { 'a letter': ca, 'b letter': cb, best } });
        }
      }
    }
    const word = a.slice(bi - best, bi);
    const run = [];
    for (let k = 0; k < best; k++) run.push([bi - k, bj - k]);
    yield frame('end', best
      ? `Longest common run: "${word}", length ${best}. It is the green diagonal ending at dp[${bi}][${bj}].`
      : 'No letter is shared, so the longest common run is empty.',
      { done: best ? [[bi, bj]] : [], path: run, vars: { result: word, length: best } });
  },
  test({ a, b }, frames) {
    let want = 0;
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) {
      let k = 0;
      while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++;
      want = Math.max(want, k);
    }
    const got = frames[frames.length - 1].vars.result;
    if (got.length !== want) return `length ${got.length}, expected ${want}`;
    if (!a.includes(got) || !b.includes(got)) return `"${got}" is not shared by both words`;
  },
};
