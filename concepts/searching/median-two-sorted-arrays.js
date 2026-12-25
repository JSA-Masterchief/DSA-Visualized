// Median of two sorted arrays: cut both arrays so the left sides hold half of all the values and every left value is
// at most every right value. Binary search the cut in the shorter array A (the cut in B then follows from the total),
// and check the four values next to the two cuts. Too big a value on the left of A means the cut in A is too far right.
const span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);
const show = v => (v === -Infinity ? '−∞' : v === Infinity ? '+∞' : v);

function parseTwo(text) {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the two sorted lists separated by |, like 1, 3, 8 | 2, 4, 9.');
  const side = (s, name) => {
    const v = s.split(/[\s,]+/).filter(Boolean).map(Number);
    if (v.some(x => !Number.isFinite(x))) throw new Error(`Use numbers in the ${name} list.`);
    for (let i = 0; i + 1 < v.length; i++) if (v[i] > v[i + 1]) throw new Error(`The ${name} list must be sorted, smallest first.`);
    return v;
  };
  const a = side(parts[0], 'first'), b = side(parts[1], 'second');
  if (a.length + b.length === 0) throw new Error('Type at least one number.');
  if (a.length > 8 || b.length > 8) throw new Error('Use 8 numbers or fewer in each list.');
  return { a, b };
}

export default {
  viz: 'array',
  input: {
    kind: 'pair', value: { a: [1, 3, 8, 9, 15], b: [7, 11, 18, 19, 21, 25] },
    parse: parseTwo,
    format: v => v.a.join(', ') + ' | ' + v.b.join(', '),
    random: (n, rnd) => {
      const list = k => Array.from({ length: k }, () => rnd(1, 99)).sort((x, y) => x - y);
      return { a: list(rnd(1, Math.min(6, n))), b: list(rnd(1, Math.min(6, n))) };
    },
    presets: {
      'Odd total, lists of different length': { a: [1, 3], b: [2] },
      'Even total: the median is an average': { a: [1, 2], b: [3, 4] },
      'One list empty (the edge case)': { a: [], b: [1, 2, 3, 4] },
    },
  },
  legend: [
    { cls: 'frontier', label: 'left of the cut' },
    { cls: 'cmp', label: 'values beside the cut' },
  ],
  code: {
    cpp: `
double findMedian(vector<int> A, vector<int> B) {
  if (A.size() > B.size()) swap(A, B);            // @shorter
  int m = A.size(), n = B.size();
  int half = (m + n + 1) / 2;                     // @half
  int lo = 0, hi = m;                             // @init
  while (lo <= hi) {                              // @loop
    int i = (lo + hi) / 2;                        // @cut
    int j = half - i;
    int aL = i == 0 ? INT_MIN : A[i - 1];
    int aR = i == m ? INT_MAX : A[i];
    int bL = j == 0 ? INT_MIN : B[j - 1];
    int bR = j == n ? INT_MAX : B[j];
    if (aL <= bR && bL <= aR) {                   // @fits
      int left = max(aL, bL), right = min(aR, bR);
      if ((m + n) % 2) return left;               // @odd
      return (left + right) / 2.0;                // @even
    }
    if (aL > bR) hi = i - 1;                      // @too-big
    else lo = i + 1;                              // @too-small
  }
  return 0;
}`,
    py: `
def find_median(A, B):
    if len(A) > len(B):                           # @shorter
        A, B = B, A
    m, n = len(A), len(B)
    half = (m + n + 1) // 2                       # @half
    lo, hi = 0, m                                 # @init
    while lo <= hi:                               # @loop
        i = (lo + hi) // 2                        # @cut
        j = half - i
        a_left = A[i - 1] if i > 0 else float('-inf')
        a_right = A[i] if i < m else float('inf')
        b_left = B[j - 1] if j > 0 else float('-inf')
        b_right = B[j] if j < n else float('inf')
        if a_left <= b_right and b_left <= a_right:   # @fits
            left, right = max(a_left, b_left), min(a_right, b_right)
            if (m + n) % 2:
                return left                       # @odd
            return (left + right) / 2             # @even
        if a_left > b_right:
            hi = i - 1                            # @too-big
        else:
            lo = i + 1                            # @too-small
    return 0`,
    js: `
function findMedian(A, B) {
  if (A.length > B.length) [A, B] = [B, A];       // @shorter
  const m = A.length, n = B.length;
  const half = (m + n + 1) >> 1;                  // @half
  let lo = 0, hi = m;                             // @init
  while (lo <= hi) {                              // @loop
    const i = (lo + hi) >> 1;                     // @cut
    const j = half - i;
    const aL = i === 0 ? -Infinity : A[i - 1];
    const aR = i === m ? Infinity : A[i];
    const bL = j === 0 ? -Infinity : B[j - 1];
    const bR = j === n ? Infinity : B[j];
    if (aL <= bR && bL <= aR) {                   // @fits
      const left = Math.max(aL, bL), right = Math.min(aR, bR);
      if ((m + n) % 2 === 1) return left;         // @odd
      return (left + right) / 2;                  // @even
    }
    if (aL > bR) hi = i - 1;                      // @too-big
    else lo = i + 1;                              // @too-small
  }
  return 0;
}`,
  },
  *run({ a: X, b: Y }) {
    const [A, B] = X.length <= Y.length ? [X, Y] : [Y, X];
    const m = A.length, n = B.length, half = (m + n + 1) >> 1;
    let lo = 0, hi = m, looks = 0;
    const frame = (at, say, { i = null, j = null, vars = {}, doneA = [], doneB = [] } = {}) => {
      const cmpA = [], cmpB = [];
      if (i !== null) {
        if (i - 1 >= 0) cmpA.push(i - 1);
        if (i < m) cmpA.push(i);
        if (j - 1 >= 0) cmpB.push(j - 1);
        if (j < n) cmpB.push(j);
      }
      const leftA = i === null ? [] : span(0, i - 1).filter(k => !cmpA.includes(k));
      const leftB = i === null ? [] : span(0, j - 1).filter(k => !cmpB.includes(k));
      return {
        at, say, cells: A,
        note: `A is the shorter list. The left side must hold ${half} values.`,
        mark: { frontier: leftA.filter(k => !doneA.includes(k)), cmp: cmpA.filter(k => !doneA.includes(k)), done: doneA },
        ptr: i === null ? { lo, hi } : { lo, mid: i, hi },
        rows: [{ label: 'B (longer)', cells: B, mark: { frontier: leftB.filter(k => !doneB.includes(k)), cmp: cmpB.filter(k => !doneB.includes(k)), done: doneB }, ptr: i === null ? {} : { mid: j } }],
        vars: { looks, i: i ?? '-', j: j ?? '-', ...vars },
      };
    };
    yield frame(['init', 'half'], `${m} + ${n} = ${m + n} values in all, so the left side of the cut must hold ${half}. Search for the cut i in A, from 0 to ${m}.`);
    while (lo <= hi) {
      const i = (lo + hi) >> 1, j = half - i;
      const aL = i === 0 ? -Infinity : A[i - 1], aR = i === m ? Infinity : A[i];
      const bL = j === 0 ? -Infinity : B[j - 1], bR = j === n ? Infinity : B[j];
      looks++;
      const vals = { 'A left': show(aL), 'A right': show(aR), 'B left': show(bL), 'B right': show(bR) };
      yield frame('cut', `Try cut i = ${i} in A. B is cut at j = ${half} − ${i} = ${j}, so both left sides hold ${half} values.`, { i, j, vars: vals });
      if (aL <= bR && bL <= aR) {
        const left = Math.max(aL, bL), right = Math.min(aR, bR);
        // the values that make up the median: the biggest on the left (and the smallest on the right when the total is even)
        const doneA = [], doneB = [];
        if (aL === left && i > 0) doneA.push(i - 1); else if (j > 0) doneB.push(j - 1);
        if (!((m + n) % 2)) { if (aR === right && i < m) doneA.push(i); else if (j < n) doneB.push(j); }
        if ((m + n) % 2) {
          yield frame(['fits', 'odd'], `${show(aL)} ≤ ${show(bR)} and ${show(bL)} ≤ ${show(aR)}: every left value is at most every right value. Total ${m + n} is odd, so the median is the biggest value on the left: ${left}.`,
            { i, j, doneA, doneB, vars: { ...vals, median: left } });
          return;
        }
        const med = (left + right) / 2;
        yield frame(['fits', 'even'], `The cut is right. Total ${m + n} is even, so average the biggest value on the left (${left}) and the smallest on the right (${right}): ${med}.`,
          { i, j, doneA, doneB, vars: { ...vals, median: med } });
        return;
      }
      if (aL > bR) {
        hi = i - 1;
        yield frame('too-big', `${show(aL)} > ${show(bR)}: A's left value is too big, so the cut in A must move left. hi = ${hi}.`, { i, j, vars: vals });
      } else {
        lo = i + 1;
        yield frame('too-small', `${show(bL)} > ${show(aR)}: B's left value is too big, so the cut in A must move right. lo = ${lo}.`, { i, j, vars: vals });
      }
    }
  },
  test({ a, b }, frames) {
    const merged = [...a, ...b].sort((x, y) => x - y), N = merged.length;
    const want = N % 2 ? merged[(N - 1) / 2] : (merged[N / 2 - 1] + merged[N / 2]) / 2;
    const got = frames[frames.length - 1].vars.median;
    if (got === undefined || Math.abs(got - want) > 1e-9) return `expected median ${want}, got ${got}`;
  },
};
