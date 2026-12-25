// Heap sort. The array is first rearranged into a max-heap (every parent is at least as big as its children). Then
// the largest value at the top is swapped to the end, the heap shrinks by one, and the new top sifts down to its place.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [5, 1, 4, 2, 8, 3, 7], size: [2, 14], range: [1, 60],
    presets: { 'Already sorted': [1, 2, 3, 4, 5, 6, 7], 'Reversed': [7, 6, 5, 4, 3, 2, 1], 'Duplicates': [4, 2, 4, 1, 2, 4] } },
  legend: [{ cls: 'cur', label: 'being sifted down' }, { cls: 'cmp', label: 'children compared' }, { cls: 'swap', label: 'swapping' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
void siftDown(vector<int>& a, int i, int size) {
  while (2 * i + 1 < size) {                       // @sift
    int c = 2 * i + 1;                             // @child
    if (c + 1 < size && a[c + 1] > a[c]) c++;      // @pick
    if (a[i] >= a[c]) return;                      // @settled
    swap(a[i], a[c]);                              // @swap
    i = c;
  }
}
void heapSort(vector<int>& a) {
  int n = a.size();
  for (int i = n / 2 - 1; i >= 0; i--)             // @build
    siftDown(a, i, n);
  for (int end = n - 1; end > 0; end--) {          // @extract
    swap(a[0], a[end]);                            // @move
    siftDown(a, 0, end);
  }
}                                                  // @end`,
    py: `
def sift_down(a, i, size):
    while 2 * i + 1 < size:                        # @sift
        c = 2 * i + 1                              # @child
        if c + 1 < size and a[c + 1] > a[c]:       # @pick
            c += 1
        if a[i] >= a[c]:                           # @settled
            return
        a[i], a[c] = a[c], a[i]                    # @swap
        i = c

def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):           # @build
        sift_down(a, i, n)
    for end in range(n - 1, 0, -1):               # @extract
        a[0], a[end] = a[end], a[0]               # @move
        sift_down(a, 0, end)
    return a                                       # @end`,
    js: `
function siftDown(a, i, size) {
  while (2 * i + 1 < size) {                       // @sift
    let c = 2 * i + 1;                             // @child
    if (c + 1 < size && a[c + 1] > a[c]) c++;      // @pick
    if (a[i] >= a[c]) return;                      // @settled
    [a[i], a[c]] = [a[c], a[i]];                   // @swap
    i = c;
  }
}
function heapSort(a) {
  const n = a.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) // @build
    siftDown(a, i, n);
  for (let end = n - 1; end > 0; end--) {          // @extract
    [a[0], a[end]] = [a[end], a[0]];               // @move
    siftDown(a, 0, end);
  }
  return a;                                        // @end
}`,
  },
  *run(arr) {
    const main = arr.map((v, i) => ({ id: i, v }));
    const n = main.length, done = [];
    let comparisons = 0, swaps = 0, heapSize = n;
    const frame = (at, say, { cur = [], cmp = [], swap = [], ptr = {}, vars = {} } = {}) => ({
      at, say, bars: main.map(x => ({ ...x })),
      mark: { done: [...done], cur, cmp, swap },
      range: heapSize ? [0, heapSize - 1] : null,
      ptr, vars: { heapSize, comparisons, swaps, ...vars },
    });
    const sift = function* (i, size) {
      while (2 * i + 1 < size) {
        let c = 2 * i + 1;
        const r = c + 1;
        if (r < size) {
          comparisons++;
          const big = main[r].v > main[c].v ? r : c;
          yield frame('pick', `Children ${main[c].v} and ${main[r].v}: the larger one is ${main[big].v}.`,
            { cur: [main[i].id], cmp: [main[c].id, main[r].id], ptr: { i, left: c, right: r }, vars: { i } });
          c = big;
        }
        comparisons++;
        if (main[i].v >= main[c].v) {
          yield frame('settled', `${main[i].v} is at least as big as its larger child ${main[c].v}. It stays here.`,
            { cur: [main[i].id], cmp: [main[c].id], ptr: { i, k: c }, vars: { i } });
          return;
        }
        yield frame('settled', `${main[c].v} > ${main[i].v}: the bigger child must go above its parent.`,
          { cur: [main[i].id], cmp: [main[c].id], ptr: { i, k: c }, vars: { i } });
        const parent = main[i].v, child = main[c].v;
        [main[i], main[c]] = [main[c], main[i]];
        swaps++;
        yield frame('swap', `Swap ${child} up and ${parent} down. Keep sifting ${parent} down.`,
          { swap: [main[i].id, main[c].id], ptr: { i: c }, vars: { i: c } });
        i = c;
      }
    };
    yield frame('build', `Build a max-heap. Start at the last parent, position ${Math.floor(n / 2) - 1}, and sift down toward the leaves.`,
      { vars: { i: Math.floor(n / 2) - 1 } });
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) yield* sift(i, n);
    for (let end = n - 1; end > 0; end--) {
      heapSize = end + 1;
      const top = main[0];
      yield frame('extract', `${top.v} is the largest value, at the top of the heap. Swap it with the last heap position, ${end}.`,
        { cur: [top.id], ptr: { i: 0 }, vars: { i: 0 } });
      const last = main[end];
      [main[0], main[end]] = [main[end], main[0]];
      swaps++;
      yield frame('move', `${top.v} is now in its final place. The heap shrinks to ${end} values.`,
        { swap: [top.id, last.id], vars: { i: 0 } });
      done.push(top.id);
      heapSize = end;
      yield* sift(0, end);
    }
    done.push(main[0].id);
    heapSize = 0;
    yield frame('end', `Sorted in ${comparisons} comparisons. Each step put the largest remaining value at the end.`,
      { vars: {} });
  },
  test(arr, frames) {
    const got = frames[frames.length - 1].bars.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
