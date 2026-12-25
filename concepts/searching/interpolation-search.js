// Interpolation search: on sorted values, guess the position from the value itself, the way you would guess a page in
// a phone book: if the target is 70% of the way from the smallest to the largest value, look 70% of the way along
// the range. Fast on evenly spread values, slow when the values bunch up.
export default {
  viz: 'array',
  input: { kind: 'search', value: { arr: [4, 9, 15, 22, 31, 40, 52, 61, 75, 88], target: 52 }, size: [1, 16], range: [1, 99],
    presets: {
      'Evenly spread (first guess hits)': { arr: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], target: 70 },
      'Skewed (small steps, many guesses)': { arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1000], target: 5 },
      'Target missing (the range shrinks)': { arr: [10, 20, 30, 40, 50], target: 35 },
    } },
  legend: [{ cls: 'cmp', label: 'the guessed position' }, { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'found' }],
  code: {
    cpp: `
int interpolationSearch(const vector<int>& a, int x) {
  int lo = 0, hi = a.size() - 1;                             // @init
  while (lo <= hi && x >= a[lo] && x <= a[hi]) {             // @loop
    if (a[hi] == a[lo]) return a[lo] == x ? lo : -1;         // @flat
    int pos = lo + (long long)(x - a[lo]) * (hi - lo) / (a[hi] - a[lo]);   // @guess
    if (a[pos] == x) return pos;                             // @found
    if (a[pos] < x) lo = pos + 1;                            // @right
    else hi = pos - 1;                                       // @left
  }
  return -1;                                                 // @missing
}`,
    py: `
def interpolation_search(a, x):
    lo, hi = 0, len(a) - 1                                   # @init
    while lo <= hi and a[lo] <= x <= a[hi]:                  # @loop
        if a[hi] == a[lo]:                                   # @flat
            return lo
        pos = lo + (x - a[lo]) * (hi - lo) // (a[hi] - a[lo])   # @guess
        if a[pos] == x:                                      # @found
            return pos
        if a[pos] < x:                                       # @right
            lo = pos + 1
        else:                                                # @left
            hi = pos - 1
    return -1                                                # @missing`,
    js: `
function interpolationSearch(a, x) {
  let lo = 0, hi = a.length - 1;                             // @init
  while (lo <= hi && x >= a[lo] && x <= a[hi]) {             // @loop
    if (a[hi] === a[lo]) return a[lo] === x ? lo : -1;       // @flat
    const pos = lo + Math.floor((x - a[lo]) * (hi - lo) / (a[hi] - a[lo])); // @guess
    if (a[pos] === x) return pos;                            // @found
    if (a[pos] < x) lo = pos + 1;                            // @right
    else hi = pos - 1;                                       // @left
  }
  return -1;                                                 // @missing
}`,
  },
  *run({ arr, target }) {
    const a = [...arr].sort((p, q) => p - q), x = target;
    let lo = 0, hi = a.length - 1, guesses = 0;
    const dimOut = () => a.map((_, i) => i).filter(i => i < lo || i > hi);
    const f = (at, say, { mark = {}, ptr, result, pos } = {}) => ({
      at, say,
      cells: a,
      mark: { dim: dimOut(), ...mark },
      ptr: ptr || { lo, hi, ...(pos === undefined ? {} : { mid: pos }) },
      note: `target = ${x}`,
      vars: { x, lo, hi, guesses, ...(pos === undefined ? {} : { guess: pos }), ...(result === undefined ? {} : { result }) },
    });
    yield f('init', `Range is the whole array. Its ends hold ${a[lo]} and ${a[hi]}, so ${x} should sit about where its value falls between them.`);
    while (lo <= hi && x >= a[lo] && x <= a[hi]) {
      if (a[hi] === a[lo]) {
        yield f('flat', `The ends are equal, so there is nothing to interpolate.`, { mark: { cmp: [lo] }, result: a[lo] === x ? lo : -1 });
        return;
      }
      const pos = lo + Math.floor((x - a[lo]) * (hi - lo) / (a[hi] - a[lo]));
      guesses++;
      const pct = Math.round(((x - a[lo]) / (a[hi] - a[lo])) * 100);
      yield f('guess', `${x} is about ${pct}% of the way from ${a[lo]} to ${a[hi]}, so look at index ${pos}.`,
        { mark: { cmp: [pos] }, pos });
      if (a[pos] === x) {
        yield f('found', `${a[pos]} = ${x}: found it at index ${pos} after ${guesses} guess${guesses > 1 ? 'es' : ''}.`,
          { mark: { done: [pos] }, pos, result: pos });
        return;
      }
      if (a[pos] < x) {
        lo = pos + 1;
        yield f('right', `${a[pos]} < ${x}: the target is to the right. Move lo to ${lo}.`, { pos });
      } else {
        hi = pos - 1;
        yield f('left', `${a[pos]} > ${x}: the target is to the left. Move hi to ${hi}.`, { pos });
      }
    }
    const why = lo > hi ? 'lo has passed hi' : `${x} is outside the values still in play (${a[lo]} to ${a[hi]})`;
    yield f('missing', `${why}, so ${x} is not in the array. Return -1 after ${guesses} guess${guesses === 1 ? '' : 'es'}.`, { result: -1 });
  },
  test({ arr, target }, frames) {
    const got = frames[frames.length - 1].vars.result;
    const want = arr.indexOf(target);
    if (got !== want) return `expected index ${want}, got ${got}`;
  },
};
