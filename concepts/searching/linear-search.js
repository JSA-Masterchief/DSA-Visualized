// Linear search: look at every value from the start until one matches. It works on unsorted data, and it needs up to
// n comparisons because the match may be the last value or missing altogether.
function parse(text) {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the list, then | and the number to find: 14, 3, 27 | 27');
  const arr = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas, like 14, 3, 27.');
  if (arr.length > 16) throw new Error('Use 16 numbers or fewer.');
  const target = Number(r.trim());
  if (!Number.isFinite(target)) throw new Error('Write the number to find after the |.');
  return { arr, target };
}

export default {
  viz: 'array',
  input: {
    kind: 'search',
    value: { arr: [14, 3, 27, 9, 41, 8, 22], target: 27 },
    size: [1, 16], range: [1, 99],
    parse,
    format: v => v.arr.join(', ') + ' | ' + v.target,
    random: (n, rnd) => {
      const arr = Array.from({ length: n }, () => rnd(1, 99));
      const target = Math.random() < 0.8 ? arr[rnd(0, n - 1)] : rnd(1, 99);
      return { arr, target };
    },
    presets: {
      'Found at the start': { arr: [7, 3, 9, 1, 4], target: 7 },
      'Missing (checks every value)': { arr: [5, 2, 8, 6], target: 9 },
      'Duplicates: the first match wins': { arr: [4, 1, 4, 9], target: 4 },
    },
  },
  legend: [{ cls: 'cmp', label: 'checking now' }, { cls: 'visited', label: 'already checked' }, { cls: 'done', label: 'found' }],
  code: {
    cpp: `
int linearSearch(const vector<int>& a, int target) {
  for (int i = 0; i < (int)a.size(); i++) {    // @loop
    if (a[i] == target) {                      // @compare
      return i;                                // @found
    }
  }
  return -1;                                   // @missing
}`,
    py: `
def linear_search(a, target):
    for i in range(len(a)):                    # @loop
        if a[i] == target:                     # @compare
            return i                           # @found
    return -1                                  # @missing`,
    js: `
function linearSearch(a, target) {
  for (let i = 0; i < a.length; i++) {         // @loop
    if (a[i] === target) {                     // @compare
      return i;                                // @found
    }
  }
  return -1;                                   // @missing
}`,
  },
  *run({ arr, target }) {
    const n = arr.length;
    const before = i => Array.from({ length: i }, (_, k) => k);
    let comparisons = 0;
    const f = (at, say, { mark = {}, ptr = {}, i = '-', result } = {}) => ({
      at, say,
      cells: arr,
      mark,
      ptr,
      note: `target = ${target}`,
      vars: { target, i, comparisons, ...(result === undefined ? {} : { result }) },
    });
    yield f('loop', `Start at the first value and check each one in turn, looking for ${target}.`);
    for (let i = 0; i < n; i++) {
      comparisons++;
      if (arr[i] === target) {
        yield f('found', `${arr[i]} = ${target}: found it at index ${i} after ${comparisons} comparison${comparisons > 1 ? 's' : ''}.`,
          { mark: { visited: before(i), done: [i] }, ptr: { i }, i, result: i });
        return;
      }
      yield f('compare', `${arr[i]} ≠ ${target}: not it. Move on.`,
        { mark: { visited: before(i), cmp: [i] }, ptr: { i }, i });
    }
    yield f('missing', `Checked all ${n} values and ${target} is not here. Return -1 after ${comparisons} comparisons.`,
      { mark: { visited: before(n) }, result: -1 });
  },
  test({ arr, target }, frames) {
    const got = frames[frames.length - 1].vars.result;
    const want = arr.indexOf(target);
    if (got !== want) return `expected index ${want}, got ${got}`;
  },
};
