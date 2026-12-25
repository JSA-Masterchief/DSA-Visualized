// Edit distance (Levenshtein): the fewest single-letter inserts, deletes and replacements that turn text A into B.
// dp[i][j] is the distance between the first i letters of A and the first j of B. Matching letters cost nothing;
// otherwise take 1 plus the cheapest of: replace (diagonal), delete (from above), insert (from the left).
export default {
  viz: 'grid',
  input: { kind: 'pair', value: { a: 'kitten', b: 'sitting' },
    random(n, rnd) {
      const word = () => Array.from({ length: rnd(3, 5) }, () => 'abcd'[rnd(0, 3)]).join('');
      return { a: word(), b: word() };
    },
    presets: { 'Identical: abc | abc': { a: 'abc', b: 'abc' }, 'Completely different: abc | xyz': { a: 'abc', b: 'xyz' }, 'Classic: flaw | lawn': { a: 'flaw', b: 'lawn' } } },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'letters kept or changed' }],
  code: {
    cpp: `
int editDistance(const string& a, const string& b) {
  int n = a.size(), m = b.size();
  vector<vector<int>> dp(n + 1, vector<int>(m + 1));
  for (int i = 0; i <= n; i++) dp[i][0] = i;                 // @base
  for (int j = 0; j <= m; j++) dp[0][j] = j;
  for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++) {                           // @cell
      if (a[i - 1] == b[j - 1])                              // @match
        dp[i][j] = dp[i - 1][j - 1];                         // @diag
      else                                                   // @mismatch
        dp[i][j] = 1 + min({dp[i - 1][j - 1],                // @replace
                            dp[i - 1][j],                    // @delete
                            dp[i][j - 1]});                  // @insert
    }
  int i = n, j = m;                                          // @trace
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) { i--; j--; }        // @chosen
    else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + 1) { i--; j--; } // @replace
    else if (i > 0 && dp[i][j] == dp[i - 1][j] + 1) i--;             // @delete
    else j--;                                                        // @insert
  }
  return dp[n][m];                                           // @end
}`,
    py: `
def edit_distance(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = i                                         # @base
    for j in range(m + 1):
        dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):                            # @cell
            if a[i - 1] == b[j - 1]:                         # @match
                dp[i][j] = dp[i - 1][j - 1]                  # @diag
            else:                                            # @mismatch
                dp[i][j] = 1 + min(dp[i - 1][j - 1],         # @replace
                                   dp[i - 1][j],             # @delete
                                   dp[i][j - 1])             # @insert
    i, j = n, m                                              # @trace
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:         # @chosen
            i -= 1; j -= 1
        elif i > 0 and j > 0 and dp[i][j] == dp[i - 1][j - 1] + 1:   # @replace
            i -= 1; j -= 1
        elif i > 0 and dp[i][j] == dp[i - 1][j] + 1:         # @delete
            i -= 1
        else:                                                # @insert
            j -= 1
    return dp[n][m]                                          # @end`,
    js: `
function editDistance(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;                 // @base
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {                           // @cell
      if (a[i - 1] === b[j - 1])                             // @match
        dp[i][j] = dp[i - 1][j - 1];                         // @diag
      else                                                   // @mismatch
        dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],           // @replace
                                dp[i - 1][j],               // @delete
                                dp[i][j - 1]);              // @insert
    }
  let i = n, j = m;                                          // @trace
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) { i--; j--; }       // @chosen
    else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) { i--; j--; } // @replace
    else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) i--;            // @delete
    else j--;                                                        // @insert
  }
  return dp[n][m];                                           // @end
}`,
  },
  *run({ a, b }) {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
    const k = (r, c) => `${r},${c}`;
    const rowHead = ['-', ...a.split('')], colHead = ['-', ...b.split('')];
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()), rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'edits to turn the first i letters of A into the first j of B',
      vars: { ...vars },
    });
    for (let i = 0; i <= n; i++) dp[i][0] = i;
    for (let j = 0; j <= m; j++) dp[0][j] = j;
    yield frame('base', `Column 0 and row 0 are the cost of going from or to an empty text: dp[i][0] = i deletes, dp[0][j] = j inserts.`);
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const ca = a[i - 1], cb = b[j - 1];
        if (ca === cb) {
          const diag = dp[i - 1][j - 1];
          yield frame('match', `${ca} = ${cb}: no edit needed. dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = ${diag}`,
            { cur: [[i, j]], cmp: [[i - 1, j - 1]], arrows: [[i - 1, j - 1, i, j]], vars: { i, j, 'A letter': ca, 'B letter': cb } });
          dp[i][j] = diag;
        } else {
          const diag = dp[i - 1][j - 1], up = dp[i - 1][j], left = dp[i][j - 1], best = 1 + Math.min(diag, up, left);
          yield frame('mismatch', `${ca} ≠ ${cb}: dp[${i}][${j}] = 1 + min(${diag}, ${up}, ${left}) = 1 + ${Math.min(diag, up, left)} = ${best}`,
            { cur: [[i, j]], cmp: [[i - 1, j - 1], [i - 1, j], [i, j - 1]],
              arrows: [[i - 1, j - 1, i, j], [i - 1, j, i, j], [i, j - 1, i, j]], vars: { i, j, 'A letter': ca, 'B letter': cb } });
          dp[i][j] = best;
        }
        yield frame('cell', `dp[${i}][${j}] = ${dp[i][j]}`, { cur: [[i, j]], vars: { i, j, 'distance so far': dp[i][j] } });
      }
    }
    // traceback: every step is a match, replace, delete or insert
    let i = n, j = m;
    const path = [[i, j]], done = [], ops = [];
    yield frame('trace', `Trace back from dp[${n}][${m}] = ${dp[n][m]} to list the edits.`, { path: [...path], cur: [[i, j]], vars: { i, j } });
    while (i > 0 || j > 0) {
      const ca = i > 0 ? a[i - 1] : '', cb = j > 0 ? b[j - 1] : '';
      const here = [i, j];
      let at, say;
      if (i > 0 && j > 0 && ca === cb) {
        at = 'chosen'; say = `${ca} = ${cb}: keep it and move diagonally. No cost.`; ops.push(`keep ${ca}`); done.push([i, j]);
        i--; j--;
      } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
        at = 'replace'; say = `Replace ${ca} with ${cb}: that costs 1, so move diagonally.`; ops.push(`replace ${ca}→${cb}`);
        i--; j--;
      } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
        at = 'delete'; say = `Delete ${ca}: that costs 1, so move up.`; ops.push(`delete ${ca}`);
        i--;
      } else {
        at = 'insert'; say = `Insert ${cb}: that costs 1, so move left.`; ops.push(`insert ${cb}`);
        j--;
      }
      path.push([i, j]);
      yield frame(at, say, { cur: [here], path: [...path], done: [...done], vars: { i, j, edits: ops.filter(o => !o.startsWith('keep')).length } });
    }
    const dist = dp[n][m];
    yield frame('end', `Edit distance: ${dist}. Edits in order: ${ops.reverse().filter(o => !o.startsWith('keep')).join(', ') || 'none'}.`,
      { done: [...done, [n, m]], path: [...path], vars: { result: dist } });
  },
  test({ a, b }, frames) {
    const memo = new Map();
    const ed = (i, j) => {
      const key = i * 1000 + j;
      if (memo.has(key)) return memo.get(key);
      let r;
      if (i === 0) r = j; else if (j === 0) r = i;
      else if (a[i - 1] === b[j - 1]) r = ed(i - 1, j - 1);
      else r = 1 + Math.min(ed(i - 1, j - 1), ed(i - 1, j), ed(i, j - 1));
      memo.set(key, r);
      return r;
    };
    const want = ed(a.length, b.length), got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
