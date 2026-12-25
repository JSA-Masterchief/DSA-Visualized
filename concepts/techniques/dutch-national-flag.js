// Dutch national flag: sort values that are only 0, 1 or 2 in one pass, with three pointers. Everything left of lo
// is 0, everything from lo to mid is 1, everything right of hi is 2, and mid..hi is not checked yet. Each step
// settles one value at the edge it belongs to.
const parse = text => {
  const a = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!a.length || a.length > 14) throw new Error('Use between 1 and 14 values.');
  if (a.some(x => x !== 0 && x !== 1 && x !== 2)) throw new Error('Use only the values 0, 1 and 2, separated by commas.');
  return a;
};
export default {
  viz: 'bars',
  input: {
    kind: 'array', value: [2, 0, 2, 1, 0, 1, 2, 0], size: [1, 14], range: [0, 2],
    presets: {
      'Already sorted': [0, 0, 1, 1, 2, 2],
      'Reversed': [2, 2, 1, 1, 0, 0],
      'Only 1s (nothing moves)': [1, 1, 1],
    },
    parse,
    random(n, rnd) {
      return Array.from({ length: rnd(5, 10) }, () => rnd(0, 2));
    },
  },
  legend: [{ cls: 'cmp', label: 'being checked' }, { cls: 'swap', label: 'swapping' }, { cls: 'pivot', label: 'the 1s (between lo and mid)' }, { cls: 'done', label: 'in place (0s and 2s)' }],
  code: {
    cpp: `
void sort012(vector<int>& a) {
  int lo = 0, mid = 0, hi = (int)a.size() - 1;   // @init
  while (mid <= hi) {                            // @loop
    if (a[mid] == 0) {                           // @zero
      swap(a[lo++], a[mid++]);
    } else if (a[mid] == 1) {                    // @one
      mid++;
    } else {                                     // @two
      swap(a[mid], a[hi--]);
    }
  }
}                                                // @end`,
    py: `
def sort012(a):
    lo, mid, hi = 0, 0, len(a) - 1               # @init
    while mid <= hi:                             # @loop
        if a[mid] == 0:                          # @zero
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:                        # @one
            mid += 1
        else:                                    # @two
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    return a                                     # @end`,
    js: `
function sort012(a) {
  let lo = 0, mid = 0, hi = a.length - 1;        // @init
  while (mid <= hi) {                            // @loop
    if (a[mid] === 0) {                          // @zero
      [a[lo], a[mid]] = [a[mid], a[lo]];
      lo++; mid++;
    } else if (a[mid] === 1) {                   // @one
      mid++;
    } else {                                     // @two
      [a[mid], a[hi]] = [a[hi], a[mid]];
      hi--;
    }
  }
  return a;                                      // @end
}`,
  },
  *run(values) {
    const bars = values.map((v, i) => ({ id: i, v }));
    const n = bars.length;
    let lo = 0, mid = 0, hi = n - 1, swaps = 0;
    const ids = (from, to) => bars.slice(Math.max(0, from), Math.max(0, to)).map(b => b.id);
    const f = (at, say, { cmp = [], swap = [] } = {}) => ({
      at, say, bars: bars.map(b => ({ ...b })),
      mark: {
        done: [...ids(0, lo), ...ids(hi + 1, n)],
        pivot: ids(lo, mid),
        cmp: cmp.map(i => bars[i].id),
        swap: swap.map(i => bars[i].id),
      },
      ptr: { ...(lo < n ? { lo } : {}), ...(mid < n ? { mid } : {}), ...(hi >= 0 ? { hi } : {}) },
      vars: { lo, mid, hi, swaps },
    });
    yield f('init', `lo and mid start at the left end, hi at the right end. Left of lo is 0, from lo to mid is 1, right of hi is 2.`);
    while (mid <= hi) {
      const v = bars[mid].v;
      if (v === 0) {
        yield f('zero', `${v} is 0: it belongs at the front. Swap it with the value at lo (index ${lo}), then move lo and mid right.`, { cmp: [mid], swap: [lo, mid] });
        [bars[lo], bars[mid]] = [bars[mid], bars[lo]];
        swaps++; lo++; mid++;
        yield f('zero', `The 0 is settled at the front. lo is ${lo} and mid is ${mid}.`);
      } else if (v === 1) {
        yield f('one', `${v} is 1: it belongs in the middle, so leave it and move mid right.`, { cmp: [mid] });
        mid++;
      } else {
        yield f('two', `${v} is 2: it belongs at the end. Swap it with the value at hi (index ${hi}) and move hi left. mid stays: the value that came from hi is not checked yet.`, { cmp: [mid], swap: [mid, hi] });
        [bars[mid], bars[hi]] = [bars[hi], bars[mid]];
        swaps++; hi--;
        yield f('two', mid <= hi
          ? `The 2 is settled at the end. The value now at mid, ${bars[mid].v}, is checked next.`
          : `The 2 is settled at the end. Nothing is left to check.`, mid <= hi ? { cmp: [mid] } : {});
      }
    }
    yield f('end', `Sorted in one pass with ${swaps} swap${swaps === 1 ? '' : 's'}: ${bars.map(b => b.v).join(', ')}.`);
  },
  test(values, frames) {
    const last = frames[frames.length - 1];
    const got = last.bars.map(b => b.v), want = [...values].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
