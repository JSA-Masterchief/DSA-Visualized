// Palindrome partitioning II (minimum cuts): cut a string into palindromes with as few cuts as possible. First a table
// isPal[i][j] records whether s[i..j] is a palindrome: the ends must match and the inside must be a palindrome too. Then
// cuts[i] is the fewest cuts that split s[0..i] into palindromes. If the whole prefix is a palindrome, cuts[i] = 0.
// Otherwise try every palindrome that ends at i, starting at j, and cut just before it: cuts[j - 1] + 1.
const isPal = s => s === [...s].reverse().join('');

export default {
  viz: 'grid',
  input: {
    kind: 'text',
    maxLen: 8,
    value: 'abbac',
    random(n, rnd) {
      return Array.from({ length: rnd(3, 6) }, () => 'abc'[rnd(0, 2)]).join('');
    },
    presets: {
      'Already a palindrome: racecar': 'racecar',
      'Every letter alone: abcd': 'abcd',
      'Mirror pairs: aabb': 'aabb',
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'inside or cut points read to compute it' }, { cls: 'path', label: 'best partition (traceback)' }, { cls: 'done', label: 'palindrome piece or answer' }],
  code: {
    cpp: `
int minCut(const string& s) {
  int n = s.size();
  vector<vector<bool>> pal(n, vector<bool>(n, false));                // @table
  for (int len = 1; len <= n; len++)                                  // @length
    for (int i = 0; i + len - 1 < n; i++) {                           // @span
      int j = i + len - 1;
      pal[i][j] = s[i] == s[j] && (len <= 2 || pal[i + 1][j - 1]);    // @isPal
    }
  vector<int> cuts(n, 0);
  for (int i = 0; i < n; i++) {                                       // @cut
    if (pal[0][i]) { cuts[i] = 0; continue; }                         // @whole
    cuts[i] = INT_MAX;
    for (int j = 1; j <= i; j++)
      if (pal[j][i]) cuts[i] = min(cuts[i], cuts[j - 1] + 1);         // @last
  }
  vector<string> pieces;                                              // @trace
  int i = n - 1;
  while (i >= 0) {                                                    // @walk
    int j = 0;
    while (!(pal[j][i] && (j ? cuts[j - 1] + 1 : 0) == cuts[i])) j++;
    pieces.insert(pieces.begin(), s.substr(j, i - j + 1));
    i = j - 1;
  }
  return cuts[n - 1];                                                 // @end
}`,
    py: `
def min_cut(s):
    n = len(s)
    pal = [[False] * n for _ in range(n)]                             # @table
    for length in range(1, n + 1):                                    # @length
        for i in range(n - length + 1):                               # @span
            j = i + length - 1
            pal[i][j] = s[i] == s[j] and (length <= 2 or pal[i + 1][j - 1])   # @isPal
    cuts = [0] * n
    for i in range(n):                                                # @cut
        if pal[0][i]:                                                 # @whole
            cuts[i] = 0
        else:
            cuts[i] = min(cuts[j - 1] + 1 for j in range(1, i + 1) if pal[j][i])   # @last
    pieces = []                                                       # @trace
    i = n - 1
    while i >= 0:                                                     # @walk
        j = 0
        while not (pal[j][i] and (cuts[j - 1] + 1 if j else 0) == cuts[i]):
            j += 1
        pieces.insert(0, s[j:i + 1])
        i = j - 1
    return cuts[n - 1]                                                # @end`,
    js: `
function minCut(s) {
  const n = s.length;
  const pal = Array.from({ length: n }, () => new Array(n).fill(false));  // @table
  for (let len = 1; len <= n; len++)                                  // @length
    for (let i = 0; i + len <= n; i++) {                              // @span
      const j = i + len - 1;
      pal[i][j] = s[i] === s[j] && (len <= 2 || pal[i + 1][j - 1]);   // @isPal
    }
  const cuts = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {                                       // @cut
    if (pal[0][i]) { cuts[i] = 0; continue; }                         // @whole
    cuts[i] = Infinity;
    for (let j = 1; j <= i; j++)
      if (pal[j][i]) cuts[i] = Math.min(cuts[i], cuts[j - 1] + 1);    // @last
  }
  const pieces = [];                                                  // @trace
  let i = n - 1;
  while (i >= 0) {                                                    // @walk
    let j = 0;
    while (!(pal[j][i] && (j ? cuts[j - 1] + 1 : 0) === cuts[i])) j++;
    pieces.unshift(s.slice(j, i + 1));
    i = j - 1;
  }
  return cuts[n - 1];                                                 // @end
}`,
  },
  *run(s) {
    const n = s.length;
    const pal = Array.from({ length: n }, () => Array(n).fill(null));
    const cuts = Array(n).fill(null);
    const k = (r, c) => `${r},${c}`;
    const rowHead = [...s].map((ch, i) => `${i} ${ch}`), colHead = [...s].map((ch, j) => `${j} ${ch}`);
    const cutsTable = (cur = -1, done = [], cmp = []) => ({
      cols: [...s].map((ch, j) => ({ id: j, label: ch })),
      rows: [{
        id: 'cuts', label: 'min cuts',
        cells: Object.fromEntries(cuts.map((v, j) => [j, v === null ? '' : v])),
        cls: Object.fromEntries(s.split('').map((_, j) => [j, j === cur ? 'cur' : cmp.includes(j) ? 'cmp' : done.includes(j) ? 'done' : ''])),
      }],
    });
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {}, cutCur = -1, cutCmp = [], cutDone = [] } = {}) => ({
      at, say,
      cells: pal.map(r => r.map(v => (v === null ? null : v ? 'yes' : 'no'))),
      rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'pal[i][j]: is s[i..j] a palindrome?',
      table: cutsTable(cutCur, cutDone, cutCmp),
      vars: { ...vars },
    });
    yield frame('table', `Table: pal[i][j] says whether the piece from letter i to letter j reads the same both ways. Fill it by piece length.`);
    // phase 1: isPal, by length
    for (let len = 1; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        if (len === 1) {
          pal[i][j] = true;
          yield frame('isPal', `"${s[i]}" on its own is a palindrome.`, { cur: [[i, j]], vars: { piece: s.slice(i, j + 1), 'is palindrome': 'yes' } });
          continue;
        }
        const same = s[i] === s[j];
        if (!same || len === 2) {
          pal[i][j] = same;
          yield frame('span', same ? `"${s.slice(i, j + 1)}": the ends match and there is nothing inside, so it is a palindrome.` : `"${s[i]}" and "${s[j]}" differ, so "${s.slice(i, j + 1)}" is not a palindrome.`,
            { cur: [[i, j]], vars: { piece: s.slice(i, j + 1), 'ends match': same ? 'yes' : 'no' } });
          yield frame('isPal', `pal[${i}][${j}] = ${same ? 'yes' : 'no'}`, { cur: [[i, j]], vars: { piece: s.slice(i, j + 1), 'is palindrome': same ? 'yes' : 'no' } });
          continue;
        }
        const inner = pal[i + 1][j - 1];
        yield frame('span', `"${s[i]}" = "${s[j]}", and the inside "${s.slice(i + 1, j)}" is ${inner ? 'a palindrome' : 'not a palindrome'}.`,
          { cur: [[i, j]], cmp: [[i + 1, j - 1]], arrows: [[i + 1, j - 1, i, j]], vars: { piece: s.slice(i, j + 1), 'ends match': 'yes', 'inside is palindrome': inner ? 'yes' : 'no' } });
        pal[i][j] = same && inner;
        yield frame('isPal', `pal[${i}][${j}] = ${same} and ${inner ? 'yes' : 'no'} = ${pal[i][j] ? 'yes' : 'no'}`,
          { cur: [[i, j]], cmp: [[i + 1, j - 1]], vars: { piece: s.slice(i, j + 1), 'is palindrome': pal[i][j] ? 'yes' : 'no' } });
      }
    }
    // phase 2: cuts[i], the fewest cuts for the prefix s[0..i]
    const cutsDone = [];
    for (let i = 0; i < n; i++) {
      if (pal[0][i]) {
        cuts[i] = 0;
        cutsDone.push(i);
        yield frame('whole', `The prefix "${s.slice(0, i + 1)}" is a palindrome, so it needs no cuts: cuts[${i}] = 0.`,
          { cur: [[0, i]], vars: { 'prefix': s.slice(0, i + 1), 'cuts': 0 }, cutCur: i, cutDone: [...cutsDone] });
        continue;
      }
      const starts = [];
      for (let j = 1; j <= i; j++) if (pal[j][i]) starts.push(j);
      const options = starts.map(j => cuts[j - 1] + 1);
      cuts[i] = Math.min(...options);
      const text = starts.map((j, t) => `"${s.slice(j, i + 1)}" after cuts[${j - 1}] + 1 = ${options[t]}`).join(', ');
      yield frame('last', `Last piece choices for cuts[${i}]: ${text}. The fewest is ${cuts[i]}.`,
        { cur: [[0, i]], cmp: starts.map(j => [j, i]), vars: { 'prefix': s.slice(0, i + 1), 'best': cuts[i] }, cutCur: i, cutCmp: starts.map(j => j - 1), cutDone: [...cutsDone] });
      cutsDone.push(i);
      yield frame('cut', `cuts[${i}] = ${cuts[i]}`, { cur: [[0, i]], vars: { 'prefix': s.slice(0, i + 1), 'cuts': cuts[i] }, cutCur: i, cutDone: [...cutsDone] });
    }
    // traceback: the last piece is the palindrome ending at the last letter that fits the best count; repeat on what is left
    const pieces = [], path = [];
    let i = n - 1;
    yield frame('trace', `Best count for the whole string: ${cuts[n - 1]} cut${cuts[n - 1] === 1 ? '' : 's'}. Find the last piece of one best cut.`,
      { cur: [[0, n - 1]], vars: { 'cuts': cuts[n - 1] }, cutCur: n - 1, cutDone: [...cutsDone] });
    while (i >= 0) {
      let j = 0;
      while (!(pal[j][i] && (j ? cuts[j - 1] + 1 : 0) === cuts[i])) j++;
      pieces.unshift(s.slice(j, i + 1));
      path.push([j, i]);
      yield frame('walk', `"${s.slice(j, i + 1)}" is a palindrome ending at letter ${i}, and ${j ? `cuts[${j - 1}] + 1 = ${cuts[j - 1] + 1} = ${cuts[i]}` : `no cut is needed before it`}. Cut before it.`,
        { cur: [[j, i]], path: [...path], vars: { piece: s.slice(j, i + 1), 'pieces so far': pieces.join(' | ') } });
      i = j - 1;
    }
    const result = cuts[n - 1];
    yield frame('end', `Fewest cuts: ${result}. Best partition: ${pieces.join(' | ')}.`,
      { done: [[n - 1, n - 1]], path: [...path], vars: { result, partition: pieces.join(' | ') } });
  },
  test(s, frames) {
    // brute force: the fewest palindromic pieces, minus one, by trying every first piece
    const pieces = t => {
      if (t.length === 0) return 0;
      if (isPal(t)) return 1;
      let best = Infinity;
      for (let k = 1; k < t.length; k++) if (isPal(t.slice(0, k))) best = Math.min(best, 1 + pieces(t.slice(k)));
      return best;
    };
    const want = pieces(s) - 1;
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
