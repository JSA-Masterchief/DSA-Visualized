// Expand around the centre: every palindrome is mirrored around its middle. Try each letter as the middle of an odd
// palindrome, and each gap between two letters as the middle of an even one. From each centre, grow outwards while the
// letters on both sides match. Each centre costs at most the length of its palindrome, so the whole search is O(n²).
const span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);

export default {
  viz: 'strings',
  input: {
    kind: 'text', value: 'forgeeksskeegfor', maxLen: 30,
    presets: {
      'Odd palindrome around a centre': 'racecar',
      'Even palindrome (the centre is a gap)': 'cabbad',
      'No pair matches (the answer is one letter)': 'abcd',
    },
    random: (n, rnd) => Array.from({ length: Math.max(6, n) }, () => 'abc'[rnd(0, 2)]).join(''),
  },
  legend: [
    { cls: 'cur', label: 'pair being compared' },
    { cls: 'cmp', label: 'palindrome around this centre' },
    { cls: 'done', label: 'longest so far' },
  ],
  code: {
    cpp: `
string expand(const string& s, int l, int r) {
  while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {    // @compare
    l--; r++;                                              // @grow
  }
  return s.substr(l + 1, r - l - 1);                       // @window
}
string longestPalindrome(const string& s) {
  string best = "";                                        // @init
  for (int c = 0; c < (int)s.size(); c++) {                // @centre
    string odd = expand(s, c, c);                          // @odd
    string even = expand(s, c, c + 1);                     // @even
    if (odd.size() > best.size()) best = odd;              // @keep
    if (even.size() > best.size()) best = even;            // @keep
  }
  return best;                                             // @end
}`,
    py: `
def expand(s, l, r):
    while l >= 0 and r < len(s) and s[l] == s[r]:          # @compare
        l -= 1
        r += 1                                             # @grow
    return s[l + 1:r]                                      # @window

def longest_palindrome(s):
    best = ''                                              # @init
    for c in range(len(s)):                                # @centre
        odd = expand(s, c, c)                              # @odd
        even = expand(s, c, c + 1)                         # @even
        if len(odd) > len(best):
            best = odd                                     # @keep
        if len(even) > len(best):
            best = even                                    # @keep
    return best                                            # @end`,
    js: `
function expand(s, l, r) {
  while (l >= 0 && r < s.length && s[l] === s[r]) {        // @compare
    l--; r++;                                              // @grow
  }
  return s.slice(l + 1, r);                                // @window
}
function longestPalindrome(s) {
  let best = '';                                           // @init
  for (let c = 0; c < s.length; c++) {                     // @centre
    const odd = expand(s, c, c);                           // @odd
    const even = expand(s, c, c + 1);                      // @even
    if (odd.length > best.length) best = odd;              // @keep
    if (even.length > best.length) best = even;            // @keep
  }
  return best;                                             // @end
}`,
  },
  *run(s) {
    const n = s.length;
    let bestStart = 0, bestLen = 0;
    const frame = (at, say, { c = null, pair = [], win = [], vars = {} } = {}) => {
      const tmark = {};
      if (bestLen > 0) tmark.done = span(bestStart, bestStart + bestLen - 1);
      if (win.length) tmark.cmp = win;
      if (pair.length) tmark.cur = pair;
      const ptr = {};
      if (c !== null) ptr.mid = c;
      return {
        at, say, text: s, pat: null, shift: 0, tmark, pmark: {}, ptr, pptr: {},
        vars: {
          centre: c ?? '-',
          best: bestLen ? s.slice(bestStart, bestStart + bestLen) : '-',
          length: bestLen,
          ...vars,
        },
      };
    };
    yield frame('init', 'Every palindrome has a centre. Try each letter as the middle of an odd palindrome, and each gap between letters as the middle of an even one.');
    for (let c = 0; c < n; c++) {
      for (const kind of ['odd', 'even']) {
        let l = c, r = kind === 'odd' ? c : c + 1;
        if (kind === 'odd') {
          yield frame('odd', `Centre ${c} (${s[c]}). As an odd palindrome it starts with the single letter ${s[c]}.`, { c, pair: [c] });
        } else if (r < n) {
          yield frame('even', `Even centre: start with the pair ${s[l]} and ${s[r]} on either side of the gap.`, { c, pair: [l, r] });
        } else {
          yield frame('even', `Even centre after the last letter: there is no pair to start from, so it has no palindrome.`, { c });
        }
        for (;;) {
          const inside = l >= 0 && r < n;
          const match = inside && s[l] === s[r];
          if (!inside) {
            yield frame('compare', `The text ends here, so the palindrome cannot grow any more.`, { c, win: span(l + 1, r - 1) });
            break;
          }
          yield frame('compare', match
            ? `${s[l]} = ${s[r]}: the pair matches, so the palindrome grows outwards.`
            : `${s[l]} ≠ ${s[r]}: the palindrome stops here.`,
          { c, pair: [l, r], win: span(l + 1, r - 1) });
          if (!match) break;
          l--; r++;
        }
        const start = l + 1, len = r - l - 1, pal = s.slice(start, start + len);
        yield frame('window', len
          ? `The palindrome around centre ${c} is "${pal}", ${len} letter${len > 1 ? 's' : ''} long.`
          : 'No letters match around this gap, so there is no palindrome here.',
        { c, win: span(start, start + len - 1) });
        if (len > bestLen) {
          bestStart = start; bestLen = len;
          yield frame('keep', `"${pal}" is the longest palindrome so far.`, { c, win: span(start, start + len - 1) });
        }
      }
    }
    const answer = s.slice(bestStart, bestStart + bestLen);
    yield frame('end', `The longest palindrome is "${answer}", ${bestLen} letter${bestLen > 1 ? 's' : ''} long.`, { vars: { answer } });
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
