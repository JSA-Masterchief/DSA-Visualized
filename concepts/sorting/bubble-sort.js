// Bubble sort. Each pass walks the unsorted part and swaps neighbours that are out of order, so the largest
// remaining value "bubbles" to the end. A pass with no swaps means the array is sorted, so we stop early.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted': [1, 2, 3, 4, 5, 6], 'Reversed (worst case)': [9, 8, 7, 6, 5, 4, 3], 'Duplicates': [4, 2, 4, 1, 2, 4] } },
  legend: [{ cls: 'cmp', label: 'comparing' }, { cls: 'swap', label: 'swapping' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
void bubbleSort(vector<int>& a) {
  int n = a.size();
  for (int pass = 0; pass < n - 1; pass++) {      // @pass
    bool swapped = false;
    for (int j = 0; j < n - 1 - pass; j++) {
      if (a[j] > a[j + 1]) {                       // @compare
        swap(a[j], a[j + 1]);                      // @swap
        swapped = true;
      }
    }
    if (!swapped) break;                           // @early
  }
}                                                  // @end`,
    py: `
def bubble_sort(a):
    n = len(a)
    for p in range(n - 1):                         # @pass
        swapped = False
        for j in range(n - 1 - p):
            if a[j] > a[j + 1]:                    # @compare
                a[j], a[j + 1] = a[j + 1], a[j]    # @swap
                swapped = True
        if not swapped:                            # @early
            break
    return a                                       # @end`,
    js: `
function bubbleSort(a) {
  const n = a.length;
  for (let pass = 0; pass < n - 1; pass++) {       // @pass
    let swapped = false;
    for (let j = 0; j < n - 1 - pass; j++) {
      if (a[j] > a[j + 1]) {                       // @compare
        [a[j], a[j + 1]] = [a[j + 1], a[j]];       // @swap
        swapped = true;
      }
    }
    if (!swapped) break;                           // @early
  }
  return a;                                        // @end
}`,
  },
  *run(arr) {
    const a = arr.map((v, i) => ({ id: i, v }));
    const n = a.length, done = [];
    let comparisons = 0, swaps = 0;
    const frame = (at, say, mark, ptr, vars) => ({ at, say, bars: a.map(x => ({ ...x })), mark: { done: [...done], ...mark }, ptr, vars: { comparisons, swaps, ...vars } });
    for (let pass = 0; pass < n - 1; pass++) {
      let swapped = false;
      yield frame('pass', `Pass ${pass + 1}: walk the unsorted part and push its largest value to the end.`, {}, {}, { pass });
      for (let j = 0; j < n - 1 - pass; j++) {
        comparisons++;
        const big = a[j].v > a[j + 1].v;
        yield frame('compare', big ? `${a[j].v} > ${a[j + 1].v}: they are out of order.` : `${a[j].v} ≤ ${a[j + 1].v}: already in order, leave them.`,
          { cmp: [a[j].id, a[j + 1].id] }, { j, 'j+1': j + 1 }, { pass, j });
        if (big) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++; swapped = true;
          yield frame('swap', `Swap them: ${a[j + 1].v} moves right.`, { swap: [a[j].id, a[j + 1].id] }, { j, 'j+1': j + 1 }, { pass, j });
        }
      }
      done.push(a[n - 1 - pass].id);
      if (!swapped) {
        for (const x of a) if (!done.includes(x.id)) done.push(x.id);
        yield frame('early', `No swaps in this pass, so everything is already in order. Stop early.`, {}, {}, { pass });
        break;
      }
      yield frame('pass', `${a[n - 1 - pass].v} has bubbled to the end: it is in its final place.`, {}, {}, { pass });
    }
    for (const x of a) if (!done.includes(x.id)) done.push(x.id);
    yield frame('end', `Sorted in ${comparisons} comparisons and ${swaps} swaps.`, {}, {}, {});
  },
  test(arr, frames) {
    const got = frames[frames.length - 1].bars.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
