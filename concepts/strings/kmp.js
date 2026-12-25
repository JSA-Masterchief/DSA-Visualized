// Knuth-Morris-Pratt: first build lps[k], the length of the longest proper prefix of the pattern that is also a
// suffix of pattern[0..k]. On a mismatch the text pointer never moves back; the pattern jumps so that the lps
// characters it already matched stay in place.
const range = k => Array.from({ length: k }, (_, x) => x);

export default {
  viz: 'strings',
  input: { kind: 'pair', value: { a: 'abcabcabd', b: 'abcabd' },
    presets: {
      'Reuse on the second try': { a: 'aaaaaaaaab', b: 'aaaab' },
      'Pattern with no repeats': { a: 'xxabcxxabd', b: 'abd' },
      'No match': { a: 'mississippi', b: 'ssippix' },
    },
    random: (n, rnd) => {
      const L = 'ab', t = Array.from({ length: Math.max(6, n + rnd(0, 6)) }, () => L[rnd(0, 1)]).join('');
      const m = rnd(3, 5), s = rnd(0, t.length - m);
      return { a: t, b: t.slice(s, s + m) };
    } },
  legend: [{ cls: 'cur', label: 'lps entry being used' }, { cls: 'cmp', label: 'being compared' }, { cls: 'done', label: 'matched / filled in' }, { cls: 'bad', label: 'mismatch' }],
  code: {
    cpp: `
vector<int> buildLps(const string& p) {
  int m = p.size(), len = 0, i = 1;
  vector<int> lps(m, 0);                             // @init
  while (i < m) {                                    // @build
    if (p[i] == p[len]) {                            // @compare
      len++;
      lps[i] = len;                                  // @extend
      i++;
    } else if (len > 0) {
      len = lps[len - 1];                            // @fallback
    } else {
      lps[i] = 0;                                    // @zero
      i++;
    }
  }
  return lps;
}

vector<int> kmpSearch(const string& t, const string& p) {
  int n = t.size(), m = p.size(), i = 0, j = 0;
  vector<int> lps = buildLps(p), found;
  while (i < n) {                                    // @search
    if (t[i] == p[j]) {                              // @match
      i++; j++;
      if (j == m) {                                  // @found
        found.push_back(i - m);
        j = lps[j - 1];                              // @jump
      }
    } else if (j > 0) {                              // @mismatch
      j = lps[j - 1];                                // @jump
    } else {
      i++;                                           // @advance
    }
  }
  return found;                                      // @end
}`,
    py: `
def build_lps(p):
    m, length, i = len(p), 0, 1
    lps = [0] * m                                    # @init
    while i < m:                                     # @build
        if p[i] == p[length]:                        # @compare
            length += 1
            lps[i] = length                          # @extend
            i += 1
        elif length > 0:
            length = lps[length - 1]                 # @fallback
        else:
            lps[i] = 0                               # @zero
            i += 1
    return lps

def kmp_search(t, p):
    n, m = len(t), len(p)
    lps, found, i, j = build_lps(p), [], 0, 0
    while i < n:                                     # @search
        if t[i] == p[j]:                             # @match
            i += 1
            j += 1
            if j == m:                               # @found
                found.append(i - m)
                j = lps[j - 1]                       # @jump
        elif j > 0:                                  # @mismatch
            j = lps[j - 1]                           # @jump
        else:
            i += 1                                   # @advance
    return found                                     # @end`,
    js: `
function buildLps(p) {
  const m = p.length, lps = new Array(m).fill(0);    // @init
  let len = 0, i = 1;
  while (i < m) {                                    // @build
    if (p[i] === p[len]) {                           // @compare
      len++;
      lps[i] = len;                                  // @extend
      i++;
    } else if (len > 0) {
      len = lps[len - 1];                            // @fallback
    } else {
      lps[i] = 0;                                    // @zero
      i++;
    }
  }
  return lps;
}

function kmpSearch(t, p) {
  const n = t.length, m = p.length, lps = buildLps(p), found = [];
  let i = 0, j = 0;
  while (i < n) {                                    // @search
    if (t[i] === p[j]) {                             // @match
      i++; j++;
      if (j === m) {                                 // @found
        found.push(i - m);
        j = lps[j - 1];                              // @jump
      }
    } else if (j > 0) {                              // @mismatch
      j = lps[j - 1];                                // @jump
    } else {
      i++;                                           // @advance
    }
  }
  return found;                                      // @end
}`,
  },
  *run({ a: t, b: p }) {
    const n = t.length, m = p.length, lps = new Array(m).fill(null), found = [];
    let comps = 0;
    const filled = () => range(m).filter(k => lps[k] !== null);
    const lpsRow = cur => ({ label: 'lps', vals: lps.slice(), mark: { done: filled(), cur: cur === null ? [] : [cur] } });

    // Phase 1: build lps over the pattern. The text row is empty here.
    const lf = (at, say, { i, len, cmp = false, cur = null }) => ({
      at, say, text: '', pat: p, shift: 0, tmark: {}, pmark: cmp ? { cmp: [i, len] } : {},
      ptr: {}, pptr: { i, len }, arr: lpsRow(cur), vars: { i, len, phase: 'build lps' },
    });
    lps[0] = 0;
    yield lf('init', 'lps[0] is always 0: one character has no shorter prefix. Start with len = 0 and i = 1.', { i: 1, len: 0, cur: 0 });
    let len = 0;
    for (let i = 1; i < m;) {
      const eq = p[i] === p[len];
      yield lf('compare', `pattern[${i}] = ${p[i]} and pattern[${len}] = ${p[len]}: ${eq ? 'equal' : 'different'}.`, { i, len, cmp: true, cur: i });
      if (eq) {
        const nl = len + 1;
        yield lf('extend', `They match, so the longest border ending at ${i} has length ${nl}: lps[${i}] = ${nl}.`, { i, len: nl, cur: i });
        len = nl; lps[i] = len; i++;
      } else if (len > 0) {
        const back = lps[len - 1];
        yield lf('fallback', `They differ, but ${len} characters still match. Fall back: len = lps[${len - 1}] = ${back}, then compare again.`, { i, len, cur: len - 1 });
        len = back;
      } else {
        yield lf('zero', `They differ and len is 0, so lps[${i}] = 0.`, { i, len, cur: i });
        lps[i] = 0; i++;
      }
    }

    // Phase 2: search the text. The text pointer i only moves right.
    const sf = (at, say, { i = null, j = 0, cmp = false, bad = false, cur = null } = {}) => {
      const tmark = {}, pmark = {};
      if (i !== null) {
        tmark.done = range(j).map(k => i - j + k);
        pmark.done = range(j);
        if (cmp && i < n) { tmark.cmp = [i]; pmark.cmp = [j]; }
        if (bad) { tmark.bad = [i]; pmark.bad = [j]; }
      }
      return {
        at, say, text: t, pat: i === null ? null : p, shift: i === null ? 0 : i - j, tmark, pmark,
        ptr: i === null || i >= n ? {} : { i }, pptr: i === null ? {} : { j: Math.min(j, m - 1) },
        arr: lpsRow(cur),
        lists: [{ title: 'matches start at', items: found.map(k => ({ id: 'm' + k, label: String(k), cls: 'done' })) }],
        vars: { i: i ?? '-', j: i === null ? '-' : j, 'pattern start': i === null ? '-' : i - j, comparisons: comps },
      };
    };
    let i = 0, j = 0;
    yield sf('search', 'Now search the text. After a mismatch, lps tells us how many matched characters can stay.', { i, j });
    while (i < n) {
      comps++;
      if (t[i] === p[j]) {
        yield sf('match', `t[${i}] = ${t[i]} = p[${j}]: keep going.`, { i, j, cmp: true });
        i++; j++;
        if (j === m) {
          found.push(i - m);
          yield sf('found', `All ${m} characters match: the pattern starts at ${i - m}.`, { i, j: m });
          j = lps[m - 1];
          yield sf('jump', `Keep lps[${m - 1}] = ${j} characters. The pattern restarts with j = ${j}; the text pointer stays at ${i}.`, { i, j, cmp: true, cur: m - 1 });
        }
      } else if (j > 0) {
        const back = j - 1, keep = lps[back], shift = j - keep;
        yield sf('mismatch', `t[${i}] = ${t[i]} ≠ p[${j}] = ${p[j]} after ${j} matches. lps[${back}] = ${keep}: the last ${keep} matched characters are also the start of the pattern, so they can stay. The pattern moves by ${j} − ${keep} = ${shift}.`,
          { i, j, cmp: true, bad: true, cur: back });
        j = keep;
        yield sf('jump', `New alignment: the pattern starts at ${i - j}, and j = ${j}. The text pointer is still at ${i}.`, { i, j, cmp: true, cur: back });
      } else {
        yield sf('advance', `t[${i}] = ${t[i]} ≠ p[0] = ${p[0]}: nothing matched, so move the text pointer right.`, { i, j: 0, cmp: true, bad: true });
        i++;
      }
    }
    yield sf('end', found.length
      ? `Done after ${comps} comparisons. Matches start at ${found.join(', ')}. The text pointer never moved left.`
      : `Done after ${comps} comparisons. No match. The text pointer never moved left.`);
  },
  test({ a: t, b: p }, frames) {
    const want = [];
    for (let i = 0; i + p.length <= t.length; i++) if (t.startsWith(p, i)) want.push(i);
    const last = frames[frames.length - 1];
    const got = last.lists[0].items.map(x => Number(x.label));
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected matches at [${want}], got [${got}]`;
    for (let k = 0; k < p.length; k++) {
      let best = 0;
      for (let L = 1; L <= k; L++) if (p.slice(0, L) === p.slice(k - L + 1, k + 1)) best = L;
      if (last.arr.vals[k] !== best) return `lps[${k}] should be ${best}, got ${last.arr.vals[k]}`;
    }
  },
};
