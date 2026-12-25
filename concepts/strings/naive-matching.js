// Naive string matching: put the pattern at every start position and compare left to right. On a mismatch the
// pattern slides one step right and the comparison starts again from its first character. Simple, and O(n·m) worst case.
const range = k => Array.from({ length: k }, (_, x) => x);

export default {
  viz: 'strings',
  input: { kind: 'pair', value: { a: 'aabaacaadaabaaba', b: 'aaba' },
    presets: {
      'Worst case: a long run of a': { a: 'aaaaaaaaaa', b: 'aaaab' },
      'Overlapping matches': { a: 'ababababa', b: 'aba' },
      'No match at all': { a: 'the quick brown fox', b: 'zebra' },
    },
    random: (n, rnd) => {
      const L = 'abc', t = Array.from({ length: Math.max(6, n + rnd(0, 6)) }, () => L[rnd(0, 2)]).join('');
      const m = rnd(2, 4), s = rnd(0, t.length - m);
      const b = rnd(0, 99) < 80 ? t.slice(s, s + m) : Array.from({ length: m }, () => L[rnd(0, 2)]).join('');
      return { a: t, b };
    } },
  legend: [{ cls: 'cmp', label: 'being compared' }, { cls: 'done', label: 'matched so far' }, { cls: 'bad', label: 'mismatch' }],
  code: {
    cpp: `
vector<int> naiveSearch(const string& text, const string& pat) {
  int n = text.size(), m = pat.size();               // @init
  vector<int> matches;
  for (int i = 0; i + m <= n; i++) {                 // @shift
    int j = 0;
    while (j < m && text[i + j] == pat[j]) j++;      // @compare
    if (j < m) continue;                             // @mismatch
    matches.push_back(i);                            // @found
  }
  return matches;                                    // @end
}`,
    py: `
def naive_search(text, pat):
    n, m = len(text), len(pat)                       # @init
    matches = []
    for i in range(n - m + 1):                       # @shift
        j = 0
        while j < m and text[i + j] == pat[j]:       # @compare
            j += 1
        if j < m:                                    # @mismatch
            continue
        matches.append(i)                            # @found
    return matches                                   # @end`,
    js: `
function naiveSearch(text, pat) {
  const n = text.length, m = pat.length;             // @init
  const matches = [];
  for (let i = 0; i + m <= n; i++) {                 // @shift
    let j = 0;
    while (j < m && text[i + j] === pat[j]) j++;     // @compare
    if (j < m) continue;                             // @mismatch
    matches.push(i);                                 // @found
  }
  return matches;                                    // @end
}`,
  },
  *run({ a: text, b: pat }) {
    const n = text.length, m = pat.length, found = [];
    let comparisons = 0;
    const frame = (at, say, { i = null, j = 0, cmp = false, bad = false } = {}) => {
      const tmark = {}, pmark = {};
      if (i !== null) {
        tmark.done = range(j).map(k => i + k);
        pmark.done = range(j);
        if (cmp && j < m) { tmark.cmp = [i + j]; pmark.cmp = [j]; }
        if (bad) { tmark.bad = [i + j]; pmark.bad = [j]; }
      }
      return {
        at, say, text, pat: i === null ? null : pat, shift: i ?? 0, tmark, pmark,
        ptr: i === null ? {} : { i }, pptr: i === null ? {} : { j: Math.min(j, m - 1) },
        lists: [{ title: 'matches found', items: found.map(k => ({ id: 'm' + k, label: String(k), cls: 'done' })) }],
        vars: { shift: i ?? '-', j: i === null ? '-' : j, comparisons, matches: found.length },
      };
    };
    yield frame('init', `The text has ${n} characters and the pattern has ${m}. Try every start from 0 to ${n - m}.`);
    for (let i = 0; i + m <= n; i++) {
      yield frame('shift', `Line the pattern up at index ${i}.`, { i, j: 0 });
      let j = 0;
      for (; j < m; j++) {
        comparisons++;
        const same = text[i + j] === pat[j];
        yield frame(same ? 'compare' : 'mismatch', same
          ? `${text[i + j]} = ${pat[j]} (text ${i + j}, pattern ${j}): keep going.`
          : `${text[i + j]} ≠ ${pat[j]} at text ${i + j}. Only ${j} character${j === 1 ? '' : 's'} matched, so slide the pattern one step.`,
          { i, j, cmp: true, bad: !same });
        if (!same) break;
      }
      if (j === m) {
        found.push(i);
        yield frame('found', `All ${m} characters match at index ${i}.`, { i, j: m });
      }
    }
    yield frame('end', found.length
      ? `Done after ${comparisons} character comparisons. Matches start at ${found.join(', ')}.`
      : `Done after ${comparisons} character comparisons. The pattern does not occur in the text.`);
  },
  test({ a: text, b: pat }, frames) {
    const want = [];
    for (let i = 0; i + pat.length <= text.length; i++) if (text.startsWith(pat, i)) want.push(i);
    const got = frames[frames.length - 1].lists[0].items.map(x => Number(x.label));
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected matches at [${want}], got [${got}]`;
  },
};
