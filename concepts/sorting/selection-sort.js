// Selection sort. Each pass scans the unsorted part for its smallest value and swaps it into the next slot of the
// sorted prefix. It makes at most n - 1 swaps, but it always scans the whole unsorted part, even when sorted.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted (still scans everything)': [1, 2, 3, 4, 5, 6], 'Reversed': [9, 8, 7, 6, 5, 4, 3], 'Equal values': [5, 3, 5, 1, 3] } },
  legend: [{ cls: 'cur', label: 'smallest so far' }, { cls: 'cmp', label: 'being compared' }, { cls: 'swap', label: 'swapping' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
void selectionSort(vector<int>& a) {
  int n = a.size();
  for (int i = 0; i < n - 1; i++) {          // @pass
    int best = i;
    for (int j = i + 1; j < n; j++) {        // @scan
      if (a[j] < a[best]) best = j;          // @compare
    }
    swap(a[i], a[best]);                     // @swap
  }
}                                            // @end`,
    py: `
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):                   # @pass
        best = i
        for j in range(i + 1, n):            # @scan
            if a[j] < a[best]:               # @compare
                best = j
        a[i], a[best] = a[best], a[i]        # @swap
    return a                                 # @end`,
    js: `
function selectionSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {          // @pass
    let best = i;
    for (let j = i + 1; j < n; j++) {        // @scan
      if (a[j] < a[best]) best = j;          // @compare
    }
    [a[i], a[best]] = [a[best], a[i]];       // @swap
  }
  return a;                                  // @end
}`,
  },
  *run(arr) {
    const a = arr.map((v, i) => ({ id: i, v }));
    const n = a.length, done = [];
    let comparisons = 0, swaps = 0;
    const frame = (at, say, { cur = [], cmp = [], swap = [], ptr = {}, vars = {} } = {}) => ({
      at, say, bars: a.map(x => ({ ...x })),
      mark: { done: [...done], cur, cmp, swap }, ptr, vars: { comparisons, swaps, ...vars },
    });
    for (let i = 0; i < n - 1; i++) {
      let best = i;
      yield frame('pass', `Pass ${i + 1}: find the smallest value from position ${i} to the end.`,
        { cur: [a[best].id], ptr: { i }, vars: { pass: i + 1, smallest: a[best].v } });
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        const old = a[best].v, less = a[j].v < old;
        if (less) best = j;
        yield frame('compare', less ? `${a[j].v} < ${old}: ${a[j].v} is the new smallest.` : `${a[j].v} is not smaller than ${old}.`,
          { cur: [a[best].id], cmp: [a[j].id], ptr: { i, j, min: best }, vars: { pass: i + 1, smallest: a[best].v } });
      }
      if (best !== i) {
        const moving = a[best].v, displaced = a[i].v;
        [a[i], a[best]] = [a[best], a[i]];
        swaps++;
        yield frame('swap', `Swap ${moving} with ${displaced}: ${moving} lands in position ${i}, the sorted prefix grows by one.`,
          { swap: [a[i].id, a[best].id], ptr: { i } });
      } else {
        yield frame('swap', `${a[i].v} is already the smallest, so no swap is needed.`, { cur: [a[i].id], ptr: { i } });
      }
      done.push(a[i].id);
    }
    for (const x of a) if (!done.includes(x.id)) done.push(x.id);
    yield frame('end', `Sorted in ${comparisons} comparisons and ${swaps} swaps.`);
  },
  test(arr, frames) {
    const got = frames[frames.length - 1].bars.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
