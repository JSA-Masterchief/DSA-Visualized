// Manacher: find the longest palindromic substring in O(n). Put # between every letter (so every palindrome has
// an odd length and a centre), then compute for each centre its radius, reusing the mirror image of the rightmost
// palindrome found so far. The centre and right edge of that palindrome are the two boundary pointers.
const range = k => Array.from({ length: k }, (_, x) => x);

export default {
  viz: 'strings',
  input: { kind: 'text', value: 'bananas', maxLen: 30,
    presets: {
      'Whole string is a palindrome': 'abacdcaba',
      'Every letter the same': 'aaaaa',
      'No palindrome longer than one letter': 'abcd',
    },
    random: (n, rnd) => Array.from({ length: Math.max(6, n) }, () => 'abc'[rnd(0, 2)]).join('') },
  legend: [{ cls: 'cur', label: 'centre being expanded' }, { cls: 'cmp', label: 'pair being compared' }, { cls: 'done', label: 'longest so far' }],
  code: {
    cpp: `
string longestPalindrome(const string& s) {
  string t = "#";                                    // @transform
  for (char c : s) { t += c; t += '#'; }
  int n = t.size(), c = 0, r = 0;
  vector<int> p(n, 0);                               // @radius
  for (int i = 0; i < n; i++) {                      // @centre
    if (i < r) p[i] = min(r - i, p[2 * c - i]);      // @mirror
    while (i - p[i] - 1 >= 0 && i + p[i] + 1 < n &&
           t[i - p[i] - 1] == t[i + p[i] + 1]) p[i]++;   // @expand
    if (i + p[i] > r) { c = i; r = i + p[i]; }       // @boundary
  }
  int best = 0;
  for (int i = 1; i < n; i++) if (p[i] > p[best]) best = i;
  int start = (best - p[best]) / 2;                  // @best
  return s.substr(start, p[best]);                   // @end
}`,
    py: `
def longest_palindrome(s):
    t = '#' + '#'.join(s) + '#'                      # @transform
    n = len(t)
    p = [0] * n                                      # @radius
    c = r = 0                                        # centre and right edge
    for i in range(n):                               # @centre
        if i < r:
            p[i] = min(r - i, p[2 * c - i])          # @mirror
        while i - p[i] - 1 >= 0 and i + p[i] + 1 < n and t[i - p[i] - 1] == t[i + p[i] + 1]:
            p[i] += 1                                # @expand
        if i + p[i] > r:
            c, r = i, i + p[i]                       # @boundary
    best = max(range(n), key=lambda i: p[i])
    start = (best - p[best]) // 2                    # @best
    return s[start:start + p[best]]                  # @end`,
    js: `
function longestPalindrome(s) {
  const t = '#' + [...s].join('#') + '#';            // @transform
  const n = t.length, p = new Array(n).fill(0);      // @radius
  let c = 0, r = 0;                                  // centre and right edge
  for (let i = 0; i < n; i++) {                      // @centre
    if (i < r) p[i] = Math.min(r - i, p[2 * c - i]); // @mirror
    while (i - p[i] - 1 >= 0 && i + p[i] + 1 < n && t[i - p[i] - 1] === t[i + p[i] + 1]) p[i]++;   // @expand
    if (i + p[i] > r) { c = i; r = i + p[i]; }       // @boundary
  }
  let best = 0;
  for (let i = 1; i < n; i++) if (p[i] > p[best]) best = i;
  const start = (best - p[best]) / 2;                // @best
  return s.slice(start, start + p[best]);            // @end
}`,
  },
  *run(s) {
    const t = '#' + [...s].join('#') + '#', n = t.length, p = new Array(n).fill(0);
    let c = 0, r = 0, bestI = 0;
    const fr = (at, say, { i = null, cmp = [], answer = null } = {}) => {
      const tmark = {};
      if (p[bestI] > 0) tmark.done = range(2 * p[bestI] + 1).map(x => bestI - p[bestI] + x);
      if (i !== null) tmark.cur = [i];
      if (cmp.length) tmark.cmp = cmp;
      const ptr = i === null ? {} : { i };
      if (i !== null) ptr.centre = c;
      if (i !== null && r - 1 >= 0) ptr.right = r - 1;
      return {
        at, say, text: t, pat: null, shift: 0, tmark, pmark: {}, ptr,
        arr: { label: 'radius', vals: p.map((v, k) => (i === null ? (answer == null ? null : v) : k <= i ? v : null)), mark: { done: range(n).filter(k => (i === null ? answer != null : k < i)), cur: i === null ? [] : [i] } },
        vars: { centre: i ?? '-', radius: i === null ? '-' : p[i], 'right edge': r - 1, best: p[bestI], answer: answer ?? '-' },
      };
    };
    yield fr('transform', `Insert # between the letters and at both ends: ${t}. Every palindrome now has odd length and a middle cell.`);
    for (let i = 0; i < n; i++) {
      yield fr('centre', `Centre ${i} (${t[i]}). ${i < r ? 'It is inside the rightmost palindrome.' : 'It is outside every palindrome found so far.'}`, { i });
      if (i < r) {
        const mir = 2 * c - i;
        p[i] = Math.min(r - i, p[mir]);
        yield fr('mirror', `Its mirror image is ${mir}, with radius ${p[mir]}. The radius starts at min(${r - i}, ${p[mir]}) = ${p[i]}, with no comparisons.`, { i });
      }
      for (;;) {
        const lo = i - p[i] - 1, hi = i + p[i] + 1;
        if (lo < 0 || hi >= n) { yield fr('expand', `The text ends here, so radius ${p[i]} is final.`, { i }); break; }
        if (t[lo] !== t[hi]) { yield fr('expand', `${t[lo]} ≠ ${t[hi]}: radius ${p[i]} is final.`, { i, cmp: [lo, hi] }); break; }
        p[i]++;
        yield fr('expand', `${t[lo]} = ${t[hi]}: the palindrome around ${i} grows to radius ${p[i]}.`, { i, cmp: [lo, hi] });
      }
      if (i + p[i] > r) {
        c = i; r = i + p[i];
        yield fr('boundary', `The palindrome at ${i} reaches index ${r - 1}, further right than any before. Its centre becomes the new centre.`, { i });
      }
      if (p[i] > p[bestI]) bestI = i;
    }
    const start = (bestI - p[bestI]) / 2, ans = s.slice(start, start + p[bestI]);
    yield fr('best', `The largest radius is ${p[bestI]}, at centre ${bestI}. A radius equals the length of the palindrome in the original text.`, { answer: ans });
    yield fr('end', `The longest palindromic substring is "${ans}", with length ${p[bestI]}.`, { answer: ans });
  },
  test(s, frames) {
    const ans = frames[frames.length - 1].vars.answer;
    let want = 0;
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) {
      const w = s.slice(i, j);
      if (w === [...w].reverse().join('') && w.length > want) want = w.length;
    }
    if (ans.length !== want) return `expected length ${want}, got "${ans}"`;
    if (!s.includes(ans) || ans !== [...ans].reverse().join('')) return `"${ans}" is not a palindrome inside the text`;
  },
};
