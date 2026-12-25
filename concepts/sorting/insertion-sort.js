// Insertion sort. Take the next value out (the key), shift every larger value on the left one place right,
// then drop the key into the gap. The left part is always sorted, so the key only moves past bigger values.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted (one compare each)': [1, 2, 3, 4, 5, 6], 'Reversed (worst case)': [9, 8, 7, 6, 5, 4, 3], 'Equal values keep their order': [4, 2, 4, 1, 2, 4] } },
  legend: [{ cls: 'cur', label: 'key being inserted' }, { cls: 'cmp', label: 'being compared' }, { cls: 'swap', label: 'shifting right' }, { cls: 'done', label: 'sorted part' }],
  code: {
    cpp: `
void insertionSort(vector<int>& a) {
  int n = a.size();
  for (int i = 1; i < n; i++) {              // @pass
    int key = a[i];                          // @lift
    int j = i - 1;
    while (j >= 0 && a[j] > key) {           // @compare
      a[j + 1] = a[j];                       // @shift
      j--;
    }
    a[j + 1] = key;                          // @drop
  }
}                                            // @end`,
    py: `
def insertion_sort(a):
    for i in range(1, len(a)):               # @pass
        key = a[i]                           # @lift
        j = i - 1
        while j >= 0 and a[j] > key:         # @compare
            a[j + 1] = a[j]                  # @shift
            j -= 1
        a[j + 1] = key                       # @drop
    return a                                 # @end`,
    js: `
function insertionSort(a) {
  const n = a.length;
  for (let i = 1; i < n; i++) {              // @pass
    const key = a[i];                        // @lift
    let j = i - 1;
    while (j >= 0 && a[j] > key) {           // @compare
      a[j + 1] = a[j];                       // @shift
      j--;
    }
    a[j + 1] = key;                          // @drop
  }
  return a;                                  // @end
}`,
  },
  *run(arr) {
    const main = arr.map((v, i) => ({ id: i, v }));
    const n = main.length;
    let aux = [], comparisons = 0, shifts = 0;
    // The hole is a blank, dimmed bar: the bars view needs a real value in every slot.
    const frame = (at, say, { cur = [], cmp = [], ptr = {}, done = [], vars = {} } = {}) => ({
      at, say,
      bars: main.map(x => (x ? { ...x } : { id: 'hole', v: '' })),
      aux: aux.map(x => ({ ...x })),
      auxLabel: 'key',
      mark: { done, cur, cmp, dim: main.includes(null) ? ['hole'] : [] },
      ptr, vars: { comparisons, shifts, ...vars },
    });
    const sortedIds = i => main.slice(0, i + 1).filter(Boolean).map(x => x.id);
    yield frame('pass', `Position 0 holds ${main[0].v} on its own: that is a sorted part of one value.`, { done: sortedIds(0) });
    for (let i = 1; i < n; i++) {
      const key = main[i];
      main[i] = null;
      aux = [{ id: key.id, v: key.v, slot: 0 }];
      yield frame('lift', `Lift ${key.v} out of position ${i}. The gap is now a hole to fill.`,
        { cur: [key.id], done: sortedIds(i - 1), ptr: { i } , vars: { key: key.v } });
      let j = i - 1;
      while (j >= 0 && main[j].v > key.v) {
        comparisons++;
        yield frame('compare', `${main[j].v} > ${key.v}: ${main[j].v} has to move to the right of ${key.v}.`,
          { cur: [key.id], cmp: [main[j].id], done: sortedIds(i - 1).filter(id => id !== main[j].id), ptr: { j, i }, vars: { key: key.v } });
        main[j + 1] = main[j];
        main[j] = null;
        shifts++;
        yield frame('shift', `Shift ${main[j + 1].v} one place right. The hole moves left to position ${j}.`,
          { cur: [key.id], done: sortedIds(i - 1), ptr: { j, i }, vars: { key: key.v } });
        j--;
      }
      if (j >= 0) {
        comparisons++;
        yield frame('compare', `${main[j].v} ≤ ${key.v}: ${key.v} stops here.`,
          { cur: [key.id], cmp: [main[j].id], done: sortedIds(i - 1), ptr: { j, i }, vars: { key: key.v } });
      }
      main[j + 1] = key;
      aux = [];
      yield frame('drop', `Drop ${key.v} into the gap at position ${j + 1}. The sorted part now has ${i + 1} values.`,
        { done: sortedIds(i), ptr: { i: j + 1 }, vars: { key: key.v } });
    }
    yield frame('end', `Sorted in ${comparisons} comparisons and ${shifts} shifts. Equal values never passed each other.`,
      { done: main.map(x => x.id) });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].bars;
    const got = last.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
    for (let i = 1; i < last.length; i++) if (last[i].v === last[i - 1].v && last[i].id < last[i - 1].id) return 'equal values changed order';
  },
};
