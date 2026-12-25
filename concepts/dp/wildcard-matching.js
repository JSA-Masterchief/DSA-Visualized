// Wildcard matching: does the whole text match the pattern, where ? matches any one letter and * matches any run of
// letters (possibly none)? dp[i][j] says whether the first i letters of the text match the first j pattern characters.
// A letter or ? reads the cell up-left. A * reads two cells: left (the * matches nothing) and up (the * eats one more letter).
const parseWild = text => {
  const [t, p] = text.split('|').map(s => (s || '').trim());
  if (!t || !p) throw new Error('Write the text, then | and the pattern: adceb | *a*b');
  if (!/^[A-Za-z]+$/.test(t)) throw new Error('The text uses letters only.');
  if (!/^[A-Za-z?*]+$/.test(p)) throw new Error('The pattern uses letters, ? (any one letter) and * (any run, even empty).');
  if (t.length > 7 || p.length > 7) throw new Error('Keep both to 7 characters or fewer so the table stays readable.');
  return { a: t, b: p };
};

export default {
  viz: 'grid',
  input: {
    kind: 'pair',
    value: { a: 'adceb', b: '*a*b' },
    parse: parseWild,
    format: v => `${v.a} | ${v.b}`,
    random(n, rnd) {
      const text = Array.from({ length: rnd(3, 6) }, () => 'ab'[rnd(0, 1)]).join('');
      const pat = Array.from({ length: rnd(3, 6) }, () => 'ab?*'[rnd(0, 3)]).join('');
      return { a: text, b: pat };
    },
    presets: {
      'Star matches a run: adceb | *a*b': { a: 'adceb', b: '*a*b' },
      'Ends wrong: abcd | a*c': { a: 'abcd', b: 'a*c' },
      'Empty stars: ab | *a*b*': { a: 'ab', b: '*a*b*' },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'cells it reads' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'final answer' }],
  code: {
    cpp: `
bool isMatch(const string& s, const string& p) {
  int n = s.size(), m = p.size();
  vector<vector<bool>> dp(n + 1, vector<bool>(m + 1, false));
  dp[0][0] = true;                                          // @base
  for (int j = 1; j <= m; j++)                              // @row
    dp[0][j] = p[j - 1] == '*' && dp[0][j - 1];
  for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++) {
      char c = p[j - 1];
      if (c == '*')                                         // @star
        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];            // @reads
      else                                                  // @char
        dp[i][j] = dp[i - 1][j - 1] && (c == '?' || c == s[i - 1]);   // @match
    }
  int i = n, j = m;                                         // @trace
  while (i > 0 || j > 0) {
    if (j > 0 && p[j - 1] == '*' && dp[i][j - 1]) j--;      // @empty
    else if (j > 0 && p[j - 1] == '*') i--;                 // @eat
    else { i--; j--; }                                      // @diag
  }
  return dp[n][m];                                          // @end
}`,
    py: `
def is_match(s, p):
    n, m = len(s), len(p)
    dp = [[False] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = True                                         # @base
    for j in range(1, m + 1):                               # @row
        dp[0][j] = p[j - 1] == '*' and dp[0][j - 1]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            c = p[j - 1]
            if c == '*':                                    # @star
                dp[i][j] = dp[i][j - 1] or dp[i - 1][j]     # @reads
            else:                                           # @char
                dp[i][j] = dp[i - 1][j - 1] and (c == '?' or c == s[i - 1])   # @match
    i, j = n, m                                             # @trace
    while i > 0 or j > 0:
        if j > 0 and p[j - 1] == '*' and dp[i][j - 1]:      # @empty
            j -= 1
        elif j > 0 and p[j - 1] == '*':                     # @eat
            i -= 1
        else:                                               # @diag
            i -= 1; j -= 1
    return dp[n][m]                                         # @end`,
    js: `
function isMatch(s, p) {
  const n = s.length, m = p.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(false));
  dp[0][0] = true;                                          // @base
  for (let j = 1; j <= m; j++)                              // @row
    dp[0][j] = p[j - 1] === '*' && dp[0][j - 1];
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const c = p[j - 1];
      if (c === '*')                                        // @star
        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];            // @reads
      else                                                  // @char
        dp[i][j] = dp[i - 1][j - 1] && (c === '?' || c === s[i - 1]);   // @match
    }
  let i = n, j = m;                                         // @trace
  while (i > 0 || j > 0) {
    if (j > 0 && p[j - 1] === '*' && dp[i][j - 1]) j--;     // @empty
    else if (j > 0 && p[j - 1] === '*') i--;                // @eat
    else { i--; j--; }                                      // @diag
  }
  return dp[n][m];                                          // @end
}`,
  },
  *run({ a: s, b: p }) {
    const n = s.length, m = p.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
    const show = v => (v === null ? null : v ? 'T' : 'F');
    const key = (i, j) => `${i},${j}`;
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.map(show)),
      rowHead: ['ε', ...s], colHead: ['ε', ...p],
      mark: { cur: cur.map(q => key(...q)), cmp: cmp.map(q => key(...q)), done: done.map(q => key(...q)), path: path.map(q => key(...q)) },
      arrows,
      note: 'rows: text letters; columns: pattern characters; T = those prefixes match',
      vars: { ...vars },
    });
    dp[0][0] = true;
    for (let i = 1; i <= n; i++) dp[i][0] = false;
    yield frame('base', 'Empty text and empty pattern match: T at the top-left corner. Any text with an empty pattern does not match: F down the left column.', { cur: [[0, 0]] });
    for (let j = 1; j <= m; j++) {
      dp[0][j] = p[j - 1] === '*' && dp[0][j - 1];
      yield frame(['row'], p[j - 1] === '*'
        ? `${p[j - 1]} can match nothing, so dp[0][${j}] = dp[0][${j - 1}] = ${show(dp[0][j])}.`
        : `${p[j - 1]} needs a letter of text, and there is none, so dp[0][${j}] = F. Every cell after it in this row is F too.`,
        { cur: [[0, j]], cmp: [[0, j - 1]], arrows: [[0, j - 1, 0, j]], vars: { pattern: p[j - 1] } });
    }
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const c = p[j - 1], ch = s[i - 1];
        if (c === '*') {
          const left = dp[i][j - 1], up = dp[i - 1][j];
          dp[i][j] = left || up;
          yield frame(['star', 'reads'],
            `* reads two cells. Left, dp[${i}][${j - 1}] = ${show(left)}: * matches nothing. Up, dp[${i - 1}][${j}] = ${show(up)}: * eats ${ch}. Result: ${show(dp[i][j])}.`,
            { cur: [[i, j]], cmp: [[i, j - 1], [i - 1, j]], arrows: [[i, j - 1, i, j], [i - 1, j, i, j]], vars: { text: ch, pattern: c } });
        } else {
          const diag = dp[i - 1][j - 1];
          dp[i][j] = diag && (c === '?' || c === ch);
          const why = !diag ? `dp[${i - 1}][${j - 1}] is F`
            : c === '?' ? `? matches any letter`
              : c === ch ? `${ch} = ${c}`
                : `${ch} is not ${c}`;
          yield frame(c === ch || c === '?' ? ['char', 'match'] : ['char'],
            `${ch} against ${c}: ${why}. Result: dp[${i}][${j}] = ${show(dp[i][j])}.`,
            { cur: [[i, j]], cmp: [[i - 1, j - 1]], arrows: [[i - 1, j - 1, i, j]], vars: { text: ch, pattern: c } });
        }
      }
    }
    const ok = dp[n][m];
    if (!ok) {
      yield frame('end', `No match: dp[${n}][${m}] = F.`, { done: [[n, m]], vars: { result: ok } });
      return;
    }
    yield frame('trace', `The whole text matches: dp[${n}][${m}] = T. Trace back to see how.`,
      { cur: [[n, m]], path: [[n, m]], vars: { result: ok } });
    // traceback: a * that matches nothing moves left; a * that eats a letter moves up; a letter moves diagonally
    let i = n, j = m;
    const path = [[i, j]];
    while (i > 0 || j > 0) {
      if (j > 0 && p[j - 1] === '*' && dp[i][j - 1]) {
        yield frame('empty', `dp[${i}][${j - 1}] = T, so the * at pattern position ${j} matched nothing. Move left.`,
          { cur: [[i, j]], path: [...path], vars: { result: ok } });
        j -= 1;
      } else if (j > 0 && p[j - 1] === '*') {
        yield frame('eat', `dp[${i}][${j - 1}] = F, so the * at position ${j} must have eaten ${s[i - 1]}. Move up.`,
          { cur: [[i, j]], path: [...path], vars: { result: ok } });
        i -= 1;
      } else {
        yield frame('diag', `${s[i - 1]} was matched by ${p[j - 1]} at this step. Move diagonally up-left.`,
          { cur: [[i, j]], path: [...path], vars: { result: ok } });
        i -= 1; j -= 1;
      }
      path.push([i, j]);
    }
    yield frame('end', `Traced back to the top-left corner: the pattern matches "${s}".`,
      { done: [[n, m]], path: [...path], vars: { result: ok } });
  },
  test({ a, b }, frames) {
    const re = new RegExp('^' + b.replace(/\?/g, '.').replace(/\*/g, '.*') + '$');
    const want = re.test(a);
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
