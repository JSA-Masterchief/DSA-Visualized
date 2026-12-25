// Merging two sorted runs in place with the gap method. Lay the two runs back to back in one array, then compare
// every value with the one `gap` places to its right and swap if they are out of order. Halve the gap each pass
// until it reaches 1, and one final pass leaves the whole array sorted. No second array is needed.
const parse = text => {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the two sorted lists with | between them: 1, 4, 7 | 2, 3, 9');
  const lists = parts.map(p => p.split(/[\s,]+/).filter(Boolean).map(Number));
  for (const l of lists) {
    if (!l.length) throw new Error('Each list needs at least one number.');
    if (l.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers, separated by commas.');
    for (let i = 1; i < l.length; i++) if (l[i] < l[i - 1]) throw new Error('Each list must already be sorted, smallest first.');
  }
  const [a, b] = lists;
  if (a.length + b.length > 14) throw new Error('Keep both lists to 14 numbers in total.');
  return { a, b };
};

export default {
  viz: 'array',
  input: {
    kind: 'pair', value: { a: [1, 5, 9], b: [2, 6, 7, 10] }, parse,
    format: v => `${v.a.join(', ')} | ${v.b.join(', ')}`,
    random: (n, rnd) => {
      const sorted = len => Array.from({ length: len }, () => rnd(1, 30)).sort((x, y) => x - y);
      return { a: sorted(rnd(2, 6)), b: sorted(rnd(2, 6)) };
    },
    presets: {
      'Interleaved values': { a: [1, 4, 7, 9], b: [2, 3, 8] },
      'Every value of b is smaller (all of b moves)': { a: [5, 6, 7], b: [1, 2, 3] },
      'Equal values': { a: [2, 2, 5], b: [2, 4] },
    },
  },
  legend: [{ cls: 'cur', label: 'gap pair being compared' }, { cls: 'swap', label: 'swapped into order' }, { cls: 'done', label: 'in final order' }],
  code: {
    cpp: `
void mergeInPlace(vector<int>& arr) {               // arr holds two sorted runs back to back
  int n = arr.size();                               // @init
  for (int gap = (n + 1) / 2; gap > 0; gap = gap > 1 ? (gap + 1) / 2 : 0) {   // @gap
    for (int i = 0; i + gap < n; i++) {             // @pair
      if (arr[i] > arr[i + gap])                    // @check
        swap(arr[i], arr[i + gap]);                 // @swap
    }
  }
}                                                   // @end`,
    py: `
def merge_in_place(arr):                            # arr holds two sorted runs back to back
    n = len(arr)                                    # @init
    gap = (n + 1) // 2
    while gap > 0:                                  # @gap
        for i in range(n - gap):                    # @pair
            if arr[i] > arr[i + gap]:               # @check
                arr[i], arr[i + gap] = arr[i + gap], arr[i]   # @swap
        gap = (gap + 1) // 2 if gap > 1 else 0
    return arr                                      # @end`,
    js: `
function mergeInPlace(arr) {                        // arr holds two sorted runs back to back
  const n = arr.length;                             // @init
  for (let gap = Math.ceil(n / 2); gap > 0; gap = gap > 1 ? Math.ceil(gap / 2) : 0) {   // @gap
    for (let i = 0; i + gap < n; i++) {             // @pair
      if (arr[i] > arr[i + gap])                    // @check
        [arr[i], arr[i + gap]] = [arr[i + gap], arr[i]];   // @swap
    }
  }
  return arr;                                       // @end
}`,
  },
  *run({ a, b }) {
    const n = a.length + b.length;
    const A = [...a, ...b].map((v, i) => ({ id: i, v, src: i < a.length ? 'a' : 'b' }));
    let gap = Math.ceil(n / 2), comparisons = 0, swaps = 0;
    const frame = (at, say, { ptr = {}, mark = {}, note = '', vars = {} } = {}) => ({
      at, say,
      cells: A.map(x => ({ id: x.id, v: x.v })),
      rows: [{ label: 'came from', cells: A.map(x => ({ id: 's' + x.id, v: x.src })) }],
      ptr, mark, note,
      vars: { gap, comparisons, swaps, ...vars },
    });
    yield frame('init', `Two sorted runs back to back: a = [${a.join(', ')}] and b = [${b.join(', ')}]. Merge them without a second array.`);
    while (gap > 0) {
      yield frame('gap', `Gap = ${gap}. Compare each value with the one ${gap} place${gap > 1 ? 's' : ''} to its right, and swap them if they are out of order.`, { vars: { gap } });
      for (let i = 0; i + gap < n; i++) {
        const j = i + gap;
        comparisons++;
        const out = A[i].v > A[j].v;
        yield frame('pair', out ? `${A[i].v} > ${A[j].v}: out of order.` : `${A[i].v} ≤ ${A[j].v}: already in order.`, {
          ptr: { i, j }, mark: { cmp: [i, j] },
        });
        if (out) {
          [A[i], A[j]] = [A[j], A[i]];
          swaps++;
          yield frame('swap', `Swapped. ${A[j].v} moved right to position ${j}, ${A[i].v} moved left to position ${i}.`, {
            ptr: { i, j }, mark: { swap: [i, j] },
          });
        }
      }
      gap = gap > 1 ? Math.ceil(gap / 2) : 0;
    }
    yield frame('end', `Merged: ${A.map(x => x.v).join(', ')}. ${comparisons} comparisons and ${swaps} swaps, and no second array.`, {
      mark: { done: A.map((_, i) => i) }, vars: { gap: 0 },
    });
  },
  test({ a, b }, frames) {
    const last = frames[frames.length - 1].cells.map(c => c.v);
    const want = [...a, ...b].sort((x, y) => x - y);
    if (JSON.stringify(last) !== JSON.stringify(want)) return `expected [${want}], got [${last}]`;
  },
};
