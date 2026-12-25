// Minimum window substring: the shortest stretch of s that contains every letter of t (with its count). The window
// grows on the right until it covers t. Then it shrinks on the left as far as it can while still covering t, and the
// shortest such window is recorded. "need" counts what t asks for; "have" counts what the window holds. Keeping a
// count of letters that are fully covered (matched) makes each check a single comparison.
export default {
  viz: 'strings',
  input: {
    kind: 'pair', value: { a: 'ADOBECODEBANC', b: 'ABC' },
    presets: {
      'Classic: the answer is BANC': { a: 'ADOBECODEBANC', b: 'ABC' },
      'Repeated letter needs two copies': { a: 'AABAAC', b: 'AAC' },
      'Letter missing: no window at all': { a: 'ABCDE', b: 'XY' },
    },
    random(n, rnd) {
      const pick = len => Array.from({ length: len }, () => 'ABCD'[rnd(0, 3)]).join('');
      return { a: pick(rnd(8, 14)), b: pick(rnd(2, 3)) };
    },
  },
  legend: [{ cls: 'cmp', label: 'letters in the window' }, { cls: 'cur', label: 'left and right edges (see pointers)' }, { cls: 'done', label: 'shortest valid window' }],
  code: {
    cpp: `
string minWindow(const string& s, const string& t) {
  unordered_map<char, int> need, have;                       // @init
  for (char c : t) need[c]++;
  int required = need.size(), matched = 0;
  int best = INT_MAX, bestL = 0, left = 0;
  for (int right = 0; right < (int)s.size(); right++) {      // @expand
    char c = s[right];
    have[c]++;                                               // @add
    if (need.count(c) && have[c] == need[c]) matched++;      // @match
    while (matched == required) {                            // @valid
      if (right - left + 1 < best) {                         // @best
        best = right - left + 1; bestL = left;
      }
      char d = s[left++];                                    // @shrink
      if (need.count(d) && have[d] == need[d]) matched--;
      have[d]--;
    }
  }
  return best == INT_MAX ? "" : s.substr(bestL, best);       // @end
}`,
    py: `
from collections import Counter

def min_window(s, t):
    need = Counter(t)                                        # @init
    have = Counter()
    required, matched = len(need), 0
    best, best_l, left = float('inf'), 0, 0
    for right, c in enumerate(s):                            # @expand
        have[c] += 1                                         # @add
        if c in need and have[c] == need[c]:                 # @match
            matched += 1
        while matched == required:                           # @valid
            if right - left + 1 < best:                      # @best
                best, best_l = right - left + 1, left
            d = s[left]                                      # @shrink
            left += 1
            if d in need and have[d] == need[d]:
                matched -= 1
            have[d] -= 1
    return '' if best == float('inf') else s[best_l:best_l + best]   # @end`,
    js: `
function minWindow(s, t) {
  const need = new Map(), have = new Map();                  // @init
  for (const c of t) need.set(c, (need.get(c) || 0) + 1);
  const required = need.size;
  let matched = 0, best = Infinity, bestL = 0, left = 0;
  for (let right = 0; right < s.length; right++) {           // @expand
    const c = s[right];
    have.set(c, (have.get(c) || 0) + 1);                     // @add
    if (need.has(c) && have.get(c) === need.get(c)) matched++;   // @match
    while (matched === required) {                           // @valid
      if (right - left + 1 < best) {                         // @best
        best = right - left + 1; bestL = left;
      }
      const d = s[left++];                                   // @shrink
      if (need.has(d) && have.get(d) === need.get(d)) matched--;
      have.set(d, have.get(d) - 1);
    }
  }
  return best === Infinity ? '' : s.slice(bestL, bestL + best);   // @end
}`,
  },
  *run({ a: s, b: t }) {
    const chars = [...s];
    const need = {}, have = {};
    for (const c of t) need[c] = (need[c] || 0) + 1;
    const letters = Object.keys(need), required = letters.length;
    let matched = 0, left = 0, best = Infinity, bestL = 0, bestR = -1;
    const needNote = () => letters.map(c => `${c}×${need[c]}`).join(' ');
    const haveNote = () => letters.map(c => `${c}×${have[c] || 0}`).join(' ');
    const frame = (at, say, { right = null, mark = {}, vars = {} } = {}) => {
      const win = right !== null && right >= left ? Array.from({ length: right - left + 1 }, (_, k) => left + k) : [];
      return {
        at, say, text: s,
        ptr: right === null ? { left } : { left, right },
        tmark: { cmp: win, ...mark },
        note: `need ${needNote()}  ·  have ${haveNote()}`,
        vars: {
          window: win.length ? s.slice(left, right + 1) : '(empty)',
          'letters covered': `${matched} of ${required}`,
          best: best === Infinity ? 'none yet' : bestText(),
          ...vars,
        },
      };
    };
    const bestText = () => s.slice(bestL, bestL + best);
    yield frame('init', `Find the shortest stretch of ${s} that holds every letter of ${t}. The window starts empty at index 0.`, { right: null });
    for (let r = 0; r < chars.length; r++) {
      const c = chars[r];
      have[c] = (have[c] || 0) + 1;
      yield frame('add', `Grow the window to the right: add ${c} at index ${r}.`, { right: r });
      if (need[c] && have[c] === need[c]) {
        matched++;
        yield frame('match', `${c} now has ${have[c]} of the ${need[c]} it needs. ${matched} of ${required} letters are covered.`, { right: r });
      }
      while (matched === required) {
        if (r - left + 1 < best) {
          best = r - left + 1; bestL = left; bestR = r;
          yield frame('best', `Every letter is covered by indices ${left} to ${r}: "${s.slice(left, r + 1)}", length ${best}. The shortest so far.`, {
            right: r, mark: { done: Array.from({ length: best }, (_, k) => bestL + k) },
          });
        }
        const d = chars[left];
        left++;
        if (need[d] && have[d] === need[d]) matched--;
        have[d]--;
        yield frame('shrink', `Drop ${d} from the left. ${matched < required ? `${d} was needed, so the window must grow again.` : 'Everything is still covered, so keep shrinking.'}`, { right: r });
      }
    }
    const answer = best === Infinity ? 'none' : bestText();
    yield frame('end', best === Infinity ? `No window of ${s} holds all of ${t}, so there is no answer.`
      : `The shortest window with every letter of ${t} is "${answer}", length ${best}.`, {
      right: best === Infinity ? null : bestR,
      mark: best === Infinity ? {} : { done: Array.from({ length: best }, (_, k) => bestL + k) },
      vars: { answer },
    });
  },
  test({ a: s, b: t }, frames) {
    const answer = frames[frames.length - 1].vars.answer;
    const need = {};
    for (const c of t) need[c] = (need[c] || 0) + 1;
    const covers = w => Object.entries(need).every(([c, k]) => [...w].filter(x => x === c).length >= k);
    let want = Infinity;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (covers(s.slice(i, j + 1)) && j - i + 1 < want) want = j - i + 1;
    if (answer === 'none') return want === Infinity ? undefined : `missed a window of length ${want}`;
    if (want === Infinity) return `reported "${answer}", but no window covers ${t}`;
    if (answer.length !== want) return `expected length ${want}, got "${answer}"`;
    if (!s.includes(answer) || !covers(answer)) return `"${answer}" does not cover ${t}`;
  },
};
