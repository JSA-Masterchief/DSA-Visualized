// Sliding window: the longest substring with no repeated character. A window [left, right] slides across the text.
// Each step adds the character at right; if it is already in the window, the left edge moves right until the
// repeat is gone. The window never moves backwards, so the whole text is scanned once.
const longest = s => {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length && !seen.has(s[j]); j++) { seen.add(s[j]); best = Math.max(best, j - i + 1); }
  }
  return best;
};
export default {
  viz: 'array',
  input: {
    kind: 'text', value: 'abcabcbb', maxLen: 14,
    presets: {
      'One letter repeated (worst case for the set)': 'bbbbb',
      'Repeat in the middle': 'pwwkew',
      'Shrink past two letters': 'abba',
    },
    random(n, rnd) {
      let s = '';
      for (let i = 0; i < rnd(6, 11); i++) s += 'abcde'[rnd(0, 4)];
      return s;
    },
  },
  legend: [{ cls: 'cur', label: 'character being added' }, { cls: 'swap', label: 'repeat, shrinking' }, { cls: 'done', label: 'longest so far' }],
  code: {
    cpp: `
int longestUnique(const string& s) {
  unordered_set<char> seen;                              // @init
  int best = 0, left = 0;
  for (int right = 0; right < (int)s.size(); right++) {  // @scan
    while (seen.count(s[right])) {                       // @dup
      seen.erase(s[left]);                               // @shrink
      left++;
    }
    seen.insert(s[right]);                               // @add
    best = max(best, right - left + 1);                  // @best
  }
  return best;                                           // @end
}`,
    py: `
def longest_unique(s):
    seen = set()                                # @init
    best = left = 0
    for right, ch in enumerate(s):              # @scan
        while ch in seen:                       # @dup
            seen.remove(s[left])                # @shrink
            left += 1
        seen.add(ch)                            # @add
        best = max(best, right - left + 1)      # @best
    return best                                 # @end`,
    js: `
function longestUnique(s) {
  const seen = new Set();                       // @init
  let best = 0, left = 0;
  for (let right = 0; right < s.length; right++) {   // @scan
    while (seen.has(s[right])) {                // @dup
      seen.delete(s[left]);                     // @shrink
      left++;
    }
    seen.add(s[right]);                         // @add
    best = Math.max(best, right - left + 1);    // @best
  }
  return best;                                  // @end
}`,
  },
  *run(text) {
    const chars = [...text];
    const seen = new Set();
    let left = 0, best = 0, bestL = 0, bestR = -1;
    const show = (at, say, { lo = left, hi, cur, cls = {}, vars = {} } = {}) => {
      const items = [];
      for (let i = lo; i <= hi; i++) items.push({ id: `w${i}`, label: chars[i] });
      return {
        at, say, cells: chars, win: hi >= lo ? [lo, hi] : undefined,
        ptr: { left: lo, right: cur }, mark: cls,
        lists: [{ title: 'window (no repeats)', items }],
        note: `longest so far: ${best}`,
        vars: { left: lo, right: cur, best, ...vars },
      };
    };
    yield show('init', 'An empty window. Left and right both start at index 0.', { hi: -1, cur: 0 });
    for (let r = 0; r < chars.length; r++) {
      const c = chars[r];
      if (seen.has(c)) {
        yield show('dup', `'${c}' at index ${r} is already in the window. Move the left edge right until it is gone.`, { hi: r - 1, cur: r, cls: { cmp: [r] } });
        while (seen.has(c)) {
          const gone = chars[left];
          seen.delete(gone);
          left++;
          yield show('shrink', `Drop '${gone}' from the left. The window is now index ${left} to ${r - 1}.`, { hi: r - 1, cur: r, cls: { swap: [left - 1] } });
        }
      }
      seen.add(c);
      yield show('add', `Add '${c}' to the window: it is ${r - left + 1} long.`, { hi: r, cur: r, cls: { cur: [r] } });
      if (r - left + 1 > best) {
        best = r - left + 1; bestL = left; bestR = r;
        yield show('best', `Length ${best} is the longest so far: "${chars.slice(left, r + 1).join('')}".`, { hi: r, cur: r, cls: { done: [...Array(best).keys()].map(k => left + k) } });
      }
    }
    yield show('end', `The longest run with no repeats is "${chars.slice(bestL, bestR + 1).join('')}", length ${best}.`,
      { lo: bestL, hi: bestR, cur: bestR, cls: { done: [...Array(best).keys()].map(k => bestL + k) }, vars: { answer: best } });
  },
  test(text, frames) {
    const last = frames[frames.length - 1];
    const want = longest(text);
    if (last.vars.answer !== want) return `expected ${want}, got ${last.vars.answer}`;
  },
};
