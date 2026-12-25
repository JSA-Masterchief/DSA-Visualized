// Next permutation: the next arrangement in dictionary order. Scan from the right for the first pivot a[i] that is
// smaller than its right neighbour: everything after it is decreasing, so that suffix is already as large as it can
// be. Swap the pivot with the smallest value to its right that is still bigger, then reverse the suffix so it is as
// small as it can be. With no pivot, the whole array is the largest arrangement and reversing it wraps to the first.
const nextLex = a => {
  const perms = [];
  const rec = (rest, cur) => {
    if (!rest.length) { perms.push(cur); return; }
    rest.forEach((x, k) => rec(rest.filter((_, m) => m !== k), [...cur, x]));
  };
  rec(a, []);
  const cmp = (p, q) => { for (let k = 0; k < p.length; k++) if (p[k] !== q[k]) return p[k] - q[k]; return 0; };
  perms.sort(cmp);
  return perms.find(p => cmp(p, a) > 0) || perms[0];
};

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [1, 3, 5, 4, 2], size: [1, 8], range: [1, 9],
    presets: {
      'Largest arrangement (wraps)': [3, 2, 1],
      'Duplicates': [1, 1, 5],
      'Only the last two change': [1, 2, 3],
    },
    random: (n, rnd) => Array.from({ length: rnd(3, 7) }, () => rnd(1, 9)),
  },
  legend: [
    { cls: 'cmp', label: 'scanning from the right' },
    { cls: 'pivot', label: 'pivot (the first value that can grow)' },
    { cls: 'cur', label: 'successor (smallest bigger value to its right)' },
    { cls: 'swap', label: 'swapping' },
    { cls: 'done', label: 'in its final place' },
    { cls: 'dim', label: 'unchanged prefix' },
  ],
  code: {
    cpp: `
void nextPermutation(vector<int>& a) {
  int n = a.size(), i = n - 2;                              // @init
  while (i >= 0 && a[i] >= a[i + 1]) i--;                   // @scan
  if (i >= 0) {                                             // @pivot
    int j = n - 1;                                          // @succ
    while (a[j] <= a[i]) j--;
    swap(a[i], a[j]);                                       // @swap
  }
  reverse(a.begin() + i + 1, a.end());                      // @reverse
}                                                           // @end`,
    py: `
def next_permutation(a):
    n = len(a)
    i = n - 2                                               # @init
    while i >= 0 and a[i] >= a[i + 1]:                      # @scan
        i -= 1
    if i >= 0:                                              # @pivot
        j = n - 1                                           # @succ
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]                             # @swap
    a[i + 1:] = a[i + 1:][::-1]                             # @reverse
    return a                                                # @end`,
    js: `
function nextPermutation(a) {
  const n = a.length;
  let i = n - 2;                                            // @init
  while (i >= 0 && a[i] >= a[i + 1]) i--;                   // @scan
  if (i >= 0) {                                             // @pivot
    let j = n - 1;                                          // @succ
    while (a[j] <= a[i]) j--;
    [a[i], a[j]] = [a[j], a[i]];                            // @swap
  }
  for (let l = i + 1, r = n - 1; l < r; l++, r--) {         // @reverse
    [a[l], a[r]] = [a[r], a[l]];
  }
  return a;                                                 // @end
}`,
  },
  *run(input) {
    const a = input.slice();
    const n = a.length;
    let i = n - 2, j = null;
    const f = (at, say, { cmp = [], cur = [], pivot = [], swap = [], done = [], visited = [], dim = [] } = {}, ptr = {}, vars = {}) => ({
      at, say,
      cells: a.slice(),
      mark: { cmp, cur, pivot, swap, done, visited, dim },
      ptr: { ...(i >= 0 && i < n ? { i } : {}), ...(j !== null ? { j } : {}), ...ptr },
      vars: { i: i >= 0 ? i : '-', j: j ?? '-', ...vars },
    });
    yield f('init', n < 2 ? 'Only one value: there is just one arrangement.' : `Start at index ${i}, the second to last. Look for a value smaller than the one after it.`, { cmp: n >= 2 ? [i, i + 1] : [] });
    while (i >= 0 && a[i] >= a[i + 1]) {
      yield f('scan', `a[${i}] = ${a[i]} is not smaller than a[${i + 1}] = ${a[i + 1]}. The part after it is decreasing, so move left.`, { cmp: [i, i + 1] });
      i--;
    }
    if (i < 0) {
      yield f('pivot', 'No such pair: the whole array is decreasing, so it is the largest arrangement. Reversing it wraps to the smallest.', { visited: a.map((_, k) => k) });
    } else {
      yield f('pivot', `a[${i}] = ${a[i]} is smaller than a[${i + 1}] = ${a[i + 1]}. Index ${i} is the pivot, and everything after it is decreasing.`, { pivot: [i], visited: a.map((_, k) => k).filter(k => k > i) });
      j = n - 1;
      while (a[j] <= a[i]) {
        yield f('succ', `a[${j}] = ${a[j]} is not bigger than the pivot ${a[i]}. Move left.`, { pivot: [i], cmp: [j] });
        j--;
      }
      yield f('succ', `a[${j}] = ${a[j]} is the smallest value bigger than the pivot ${a[i]}. It is the successor.`, { pivot: [i], cur: [j] });
      yield f('swap', `Swap the pivot ${a[i]} with ${a[j]}. Now the suffix is still decreasing, but the prefix has grown.`, { swap: [i, j], dim: a.map((_, k) => k).filter(k => k < i) });
      [a[i], a[j]] = [a[j], a[i]];
      yield f('swap', `Now a[${i}] = ${a[i]}. The part after index ${i} is still decreasing, and it must be made as small as possible.`, { cur: [i], dim: a.map((_, k) => k).filter(k => k < i), visited: a.map((_, k) => k).filter(k => k > i) });
    }
    let l = i + 1, r = n - 1;
    const suffix = a.map((_, k) => k).filter(k => k > i);
    yield f('reverse', `Reverse the part after index ${i}. Reversing a decreasing run makes it increasing: the smallest arrangement for this prefix.`,
      { dim: a.map((_, k) => k).filter(k => k <= i), visited: suffix }, { left: l, right: r });
    while (l < r) {
      [a[l], a[r]] = [a[r], a[l]];
      const settled = suffix.filter(k => k < l || k > r);
      yield f('reverse', `Swap the ends: a[${l}] and a[${r}] trade places.`,
        { swap: [l, r], dim: a.map((_, k) => k).filter(k => k <= i), done: settled, visited: suffix.filter(k => k >= l && k <= r) },
        { left: l, right: r });
      l++; r--;
    }
    yield f('end', `Next arrangement: ${a.join(', ')}.`, { done: a.map((_, k) => k) }, {}, { answer: a.join(',') });
  },
  test(input, frames) {
    const want = nextLex(input).join(',');
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
