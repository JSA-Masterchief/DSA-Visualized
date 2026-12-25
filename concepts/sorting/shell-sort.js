// Shell sort: insertion sort run on values that are a gap apart. A large gap moves values across the array in
// few steps; each smaller gap then tidies up, and the last pass (gap 1) is plain insertion sort on a nearly sorted list.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted': [1, 2, 3, 4, 5, 6, 7, 8], 'Reversed': [8, 7, 6, 5, 4, 3, 2, 1], 'Smallest value at the end': [6, 5, 4, 3, 2, 1, 0] } },
  legend: [{ cls: 'cur', label: 'value being placed' }, { cls: 'cmp', label: 'compared (one gap apart)' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
void shellSort(vector<int>& a) {
  int n = a.size();
  for (int gap = n / 2; gap > 0; gap /= 2) {        // @gap
    for (int i = gap; i < n; i++) {                 // @insert
      int tmp = a[i], j = i;
      while (j >= gap && a[j - gap] > tmp) {        // @compare
        a[j] = a[j - gap];                          // @shift
        j -= gap;
      }
      a[j] = tmp;                                   // @place
    }
  }
}                                                   // @end`,
    py: `
def shell_sort(a):
    n = len(a)
    gap = n // 2
    while gap > 0:                                  # @gap
        for i in range(gap, n):                     # @insert
            tmp, j = a[i], i
            while j >= gap and a[j - gap] > tmp:    # @compare
                a[j] = a[j - gap]                   # @shift
                j -= gap
            a[j] = tmp                              # @place
        gap //= 2
    return a                                        # @end`,
    js: `
function shellSort(a) {
  const n = a.length;
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) { // @gap
    for (let i = gap; i < n; i++) {                 // @insert
      const tmp = a[i];
      let j = i;
      while (j >= gap && a[j - gap] > tmp) {        // @compare
        a[j] = a[j - gap];                          // @shift
        j -= gap;
      }
      a[j] = tmp;                                   // @place
    }
  }
  return a;                                         // @end
}`,
  },
  *run(arr) {
    const main = arr.map((v, i) => ({ id: i, v }));
    const n = main.length;
    let aux = [], comparisons = 0, shifts = 0, gap = 0;
    // The one moving value sits in the aux row. The hole is a blank, dimmed bar (the bars view needs a value in each slot).
    const groups = cmp => {
      const out = [];
      for (let r = 0; r < Math.min(gap, n); r++) {
        const items = [];
        for (let p = r; p < n; p += gap) if (main[p]) items.push({ id: main[p].id, label: main[p].v, cls: cmp.includes(main[p].id) ? 'cmp' : '' });
        const spots = [r, r + gap, r + 2 * gap].filter(p => p < n).join(', ') + (r + 3 * gap < n ? ', …' : '');
        out.push({ title: `group ${r + 1} (positions ${spots})`, items });
      }
      return out;
    };
    const frame = (at, say, { cur = [], cmp = [], ptr = {}, done = [], vars = {} } = {}) => ({
      at, say,
      bars: main.map(x => (x ? { ...x } : { id: 'hole', v: '' })),
      aux: aux.map(x => ({ ...x })), auxLabel: 'lifted',
      mark: { done, cur, cmp, dim: main.includes(null) ? ['hole'] : [] },
      lists: gap ? groups(cmp) : [],
      ptr, vars: { gap, comparisons, shifts, ...vars },
    });
    for (gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      yield frame('gap', `Gap ${gap}: sort the values ${gap} places apart. That makes ${Math.min(gap, n)} separate group${gap > 1 ? 's' : ''}.`);
      for (let i = gap; i < n; i++) {
        const tmp = main[i];
        main[i] = null;
        aux = [{ id: tmp.id, v: tmp.v, slot: i }];
        yield frame('insert', `Lift ${tmp.v} out of position ${i} and look at the value ${gap} places to its left.`,
          { cur: [tmp.id], ptr: { i }, vars: { i, tmp: tmp.v } });
        let j = i;
        while (j >= gap && main[j - gap].v > tmp.v) {
          comparisons++;
          const src = j - gap;
          yield frame('compare', `${main[src].v} > ${tmp.v}: ${main[src].v} is too big for this group. Move it right.`,
            { cur: [tmp.id], cmp: [main[src].id], ptr: { j: src }, vars: { i, tmp: tmp.v } });
          main[j] = main[src];
          main[src] = null;
          shifts++;
          j = src;
          yield frame('shift', `Shift ${main[j + gap].v} right by ${gap}. The hole moves to position ${j}.`,
            { cur: [tmp.id], ptr: { j }, vars: { i, tmp: tmp.v } });
        }
        if (j >= gap) {
          comparisons++;
          yield frame('compare', `${main[j - gap].v} ≤ ${tmp.v}: ${tmp.v} stops here.`,
            { cur: [tmp.id], cmp: [main[j - gap].id], ptr: { j: j - gap }, vars: { i, tmp: tmp.v } });
        }
        main[j] = tmp;
        aux = [];
        yield frame('place', `Drop ${tmp.v} into position ${j}.`, { ptr: { j }, vars: { i, tmp: tmp.v } });
      }
    }
    yield frame('end', `Sorted in ${comparisons} comparisons and ${shifts} shifts. The large gaps did most of the moving.`,
      { done: main.map(x => x.id) });
  },
  test(arr, frames) {
    const got = frames[frames.length - 1].bars.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
