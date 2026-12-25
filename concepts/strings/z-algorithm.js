// Z-algorithm: z[i] is the length of the longest substring starting at i that matches the start of the string.
// Glue the pattern, a $, and the text together; any z[i] equal to the pattern length marks a match. The Z-box
// [l, r] is the rightmost span already matched against the start, and it lets many z values be copied, not recomputed.
const range = k => Array.from({ length: k }, (_, x) => x);

export default {
  viz: 'strings',
  input: { kind: 'pair', value: { a: 'aabcaabxaaz', b: 'aab' },
    presets: {
      'Pattern repeats inside itself': { a: 'abababab', b: 'abab' },
      'Single letter pattern': { a: 'banana', b: 'a' },
      'No match': { a: 'hello there', b: 'xyz' },
    },
    random: (n, rnd) => {
      const L = 'ab', t = Array.from({ length: Math.max(6, n + rnd(0, 6)) }, () => L[rnd(0, 1)]).join('');
      const m = rnd(2, 3), s = rnd(0, t.length - m);
      return { a: t, b: t.slice(s, s + m) };
    } },
  legend: [{ cls: 'cur', label: 'Z-box [l, r]' }, { cls: 'cmp', label: 'letters being compared' }, { cls: 'done', label: 'Z value filled in' }, { cls: 'frontier', label: 'pattern' }, { cls: 'dim', label: 'separator $' }],
  code: {
    cpp: `
vector<int> zSearch(const string& text, const string& pat) {
  string s = pat + "$" + text;                       // @concat
  int n = s.size(), m = pat.size(), l = 0, r = -1;
  vector<int> z(n, 0), found;                        // @init
  for (int i = 1; i < n; i++) {                      // @index
    if (i <= r) z[i] = min(r - i + 1, z[i - l]);     // @reuse
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;   // @extend
    if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }       // @box
    if (z[i] == m) found.push_back(i - m - 1);       // @found
  }
  return found;                                      // @end
}`,
    py: `
def z_search(text, pat):
    s = pat + '$' + text                             # @concat
    n, m = len(s), len(pat)
    z = [0] * n                                      # @init
    found, l, r = [], 0, -1
    for i in range(1, n):                            # @index
        if i <= r:
            z[i] = min(r - i + 1, z[i - l])          # @reuse
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:   # @extend
            z[i] += 1
        if i + z[i] - 1 > r:
            l, r = i, i + z[i] - 1                   # @box
        if z[i] == m:
            found.append(i - m - 1)                  # @found
    return found                                     # @end`,
    js: `
function zSearch(text, pat) {
  const s = pat + '$' + text;                        // @concat
  const n = s.length, m = pat.length, z = new Array(n).fill(0);   // @init
  const found = [];
  let l = 0, r = -1;
  for (let i = 1; i < n; i++) {                      // @index
    if (i <= r) z[i] = Math.min(r - i + 1, z[i - l]);   // @reuse
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;   // @extend
    if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }        // @box
    if (z[i] === m) found.push(i - m - 1);           // @found
  }
  return found;                                      // @end
}`,
  },
  *run({ a: text, b: pat }) {
    if (text.includes('$') || pat.includes('$')) throw new Error('Leave out the $ sign: it is used as the separator.');
    const s = pat + '$' + text, n = s.length, m = pat.length;
    const z = new Array(n).fill(null), found = [];
    let l = 0, r = -1;
    const fr = (at, say, i = null, { cmp = [] } = {}) => {
      const tmark = { frontier: range(m), dim: [m] };
      if (l <= r) tmark.cur = range(r - l + 1).map(x => l + x);
      if (cmp.length) tmark.cmp = cmp;
      const ptr = i === null ? {} : { i };
      if (i !== null && l <= r) { ptr.left = l; ptr.right = r; }
      const zz = z.slice();
      return {
        at, say, text: s, pat: null, shift: 0, tmark, pmark: {}, ptr,
        arr: { label: 'Z', vals: zz, mark: { done: range(n).filter(x => zz[x] !== null && (i === null || x < i)), cur: i === null ? [] : [i] } },
        lists: [{ title: 'matches start at', items: found.map(x => ({ id: 'm' + x, label: String(x), cls: 'done' })) }],
        vars: { i: i ?? '-', 'z[i]': i === null || z[i] === null ? '-' : z[i], 'box [l, r]': l <= r ? `[${l}, ${r}]` : 'none' },
      };
    };
    yield fr('init', `Join them as ${pat}$${text}. Z[i] counts how many characters from position i match the start of the whole string.`);
    for (let i = 1; i < n; i++) {
      yield fr('index', `Position ${i}: the Z-box is ${l <= r ? `[${l}, ${r}]` : 'empty'}.`, i);
      z[i] = 0;
      if (i <= r) {
        const mirror = i - l, zm = z[mirror], zi = Math.min(r - i + 1, zm);
        z[i] = zi;
        yield fr('reuse', `Position ${i} is inside the box. Its mirror ${mirror} has Z = ${zm}, so Z[${i}] starts at min(${r - i + 1}, ${zm}) = ${zi} without any letter checks.`, i);
      }
      for (;;) {
        const lo = z[i], hi = i + z[i];
        if (hi >= n) { yield fr('extend', `Reached the end of the string, so Z[${i}] = ${z[i]}.`, i); break; }
        if (s[lo] !== s[hi]) { yield fr('extend', `s[${lo}] = ${s[lo]} ≠ s[${hi}] = ${s[hi]}: stop. Z[${i}] = ${z[i]}.`, i, { cmp: [lo, hi] }); break; }
        z[i]++;
        yield fr('extend', `s[${lo}] = ${s[lo]} = s[${hi}]: extend, Z[${i}] = ${z[i]}.`, i, { cmp: [lo, hi] });
      }
      if (z[i] > 0 && i + z[i] - 1 > r) {
        l = i; r = i + z[i] - 1;
        yield fr('box', `The Z-box moves to [${l}, ${r}]: it now reaches furthest to the right.`, i);
      } else if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
      if (z[i] === m) {
        found.push(i - m - 1);
        yield fr('found', `Z[${i}] = ${m}, the pattern length. The pattern starts at text index ${i - m - 1}.`, i);
      }
    }
    yield fr('end', found.length ? `Done in one pass. Matches start at ${found.join(', ')}.` : 'Done in one pass. The pattern does not occur in the text.');
  },
  test({ a: text, b: pat }, frames) {
    const want = [];
    for (let i = 0; i + pat.length <= text.length; i++) if (text.startsWith(pat, i)) want.push(i);
    const last = frames[frames.length - 1];
    const got = last.lists[0].items.map(x => Number(x.label));
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected matches at [${want}], got [${got}]`;
    const s = pat + '$' + text;
    for (let i = 1; i < s.length; i++) {
      let k = 0;
      while (i + k < s.length && s[k] === s[i + k]) k++;
      if (last.arr.vals[i] !== k) return `Z[${i}] should be ${k}, got ${last.arr.vals[i]}`;
    }
  },
};
