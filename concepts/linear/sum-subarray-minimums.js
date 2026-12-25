// Sum of subarray minimums: every subarray has one minimum. Count, for each value, how many subarrays it is the
// minimum of. For value a[i] that count is left[i] * right[i]: left[i] choices of start, right[i] choices of end.
// Both counts come from one monotonic stack each: left[i] runs to the previous smaller value, right[i] runs to the
// next value that is smaller or equal. Using different tie rules on the two sides counts each subarray exactly once.

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [3, 1, 4, 2], size: [2, 10], range: [1, 9],
    presets: {
      'Equal values (ties counted once)': [2, 2, 2],
      'Increasing (each value starts its own run)': [1, 2, 3, 4],
      'One deep dip': [5, 5, 1, 5, 5],
    },
  },
  legend: [{ cls: 'cur', label: 'value being measured' }, { cls: 'cmp', label: 'stack entry being popped' },
    { cls: 'done', label: 'contribution counted' }],
  code: {
    cpp: `
long long sumSubarrayMins(const vector<int>& a) {
  int n = a.size();
  vector<int> left(n), right(n);                        // subarray counts on each side
  stack<int> st;                                        // indices
  for (int i = 0; i < n; i++) {                         // @left
    while (!st.empty() && a[st.top()] >= a[i]) {        // @popLeft
      st.pop();
    }
    int prev = st.empty() ? -1 : st.top();              // previous strictly smaller
    left[i] = i - prev;                                 // @countLeft
    st.push(i);
  }
  while (!st.empty()) st.pop();
  for (int i = n - 1; i >= 0; i--) {                    // @right
    while (!st.empty() && a[st.top()] > a[i]) {         // @popRight
      st.pop();
    }
    int next = st.empty() ? n : st.top();               // next smaller or equal
    right[i] = next - i;                                // @countRight
    st.push(i);
  }
  long long total = 0;
  for (int i = 0; i < n; i++) {                         // @sum
    total += (long long)a[i] * left[i] * right[i];
  }
  return total;                                         // @end
}`,
    py: `
def sum_subarray_mins(a):
    n = len(a)
    left, right = [0] * n, [0] * n                      # subarray counts on each side
    st = []                                             # indices
    for i in range(n):                                  # @left
        while st and a[st[-1]] >= a[i]:                 # @popLeft
            st.pop()
        prev = st[-1] if st else -1                     # previous strictly smaller
        left[i] = i - prev                              # @countLeft
        st.append(i)
    st = []
    for i in range(n - 1, -1, -1):                      # @right
        while st and a[st[-1]] > a[i]:                  # @popRight
            st.pop()
        nxt = st[-1] if st else n                       # next smaller or equal
        right[i] = nxt - i                              # @countRight
        st.append(i)
    total = 0
    for i in range(n):                                  # @sum
        total += a[i] * left[i] * right[i]
    return total                                        # @end`,
    js: `
function sumSubarrayMins(a) {
  const n = a.length;
  const left = new Array(n), right = new Array(n);      // subarray counts on each side
  let st = [];                                          // indices
  for (let i = 0; i < n; i++) {                         // @left
    while (st.length && a[st[st.length - 1]] >= a[i]) { // @popLeft
      st.pop();
    }
    const prev = st.length ? st[st.length - 1] : -1;    // previous strictly smaller
    left[i] = i - prev;                                 // @countLeft
    st.push(i);
  }
  st = [];
  for (let i = n - 1; i >= 0; i--) {                    // @right
    while (st.length && a[st[st.length - 1]] > a[i]) {  // @popRight
      st.pop();
    }
    const next = st.length ? st[st.length - 1] : n;     // next smaller or equal
    right[i] = next - i;                                // @countRight
    st.push(i);
  }
  let total = 0;
  for (let i = 0; i < n; i++) {                         // @sum
    total += a[i] * left[i] * right[i];
  }
  return total;                                         // @end
}`,
  },
  *run(a) {
    const n = a.length;
    const L = Array(n).fill(null), R = Array(n).fill(null), C = Array(n).fill(null);
    let st = [];                                        // indices, values rising from top to bottom
    const frame = (at, say, { i = null, top = null, cmp = [], done = [], total = '-' } = {}) => ({
      at, say,
      cells: a.slice(),
      mark: { cur: i === null ? [] : [i], cmp, done },
      ptr: { i, top },
      rows: [
        { label: 'left count', cells: L.slice() },
        { label: 'right count', cells: R.slice() },
        { label: 'v × left × right', cells: C.slice() },
      ],
      lists: [{ title: 'monotonic stack (index:value)', items: st.map(k => ({ id: 's' + k, label: `${k}:${a[k]}`, cls: k === top ? 'cur' : '' })) }],
      vars: { value: i === null ? '-' : a[i], left: i === null || L[i] === null ? '-' : L[i],
        right: i === null || R[i] === null ? '-' : R[i], total },
    });
    // pass 1: left counts, previous strictly smaller value
    for (let i = 0; i < n; i++) {
      yield frame('left', `Index ${i}, value ${a[i]}: look left for the first value smaller than ${a[i]}.`, { i });
      while (st.length && a[st[st.length - 1]] >= a[i]) {
        const top = st[st.length - 1];
        yield frame('popLeft', `${a[top]} ≥ ${a[i]}: index ${top} is not smaller, so pop it.`, { i, top, cmp: [top] });
        st.pop();
      }
      const prev = st.length ? st[st.length - 1] : -1;
      L[i] = i - prev;
      st.push(i);
      yield frame('countLeft', `Previous smaller value: ${prev < 0 ? 'none, so the count runs to the start' : `${a[prev]} at index ${prev}`}. Left count is ${L[i]}.`,
        { i, top: i });
    }
    // pass 2: right counts, next smaller or equal value
    st = [];
    for (let i = n - 1; i >= 0; i--) {
      yield frame('right', `Index ${i}, value ${a[i]}: look right for the first value that is ${a[i]} or less.`, { i });
      while (st.length && a[st[st.length - 1]] > a[i]) {
        const top = st[st.length - 1];
        yield frame('popRight', `${a[top]} > ${a[i]}: index ${top} is bigger, so pop it.`, { i, top, cmp: [top] });
        st.pop();
      }
      const next = st.length ? st[st.length - 1] : n;
      R[i] = next - i;
      st.push(i);
      yield frame('countRight', `Next value that is ${a[i]} or less: ${next === n ? 'none, so the count runs to the end' : `${a[next]} at index ${next}`}. Right count is ${R[i]}.`,
        { i, top: i });
    }
    // pass 3: each value times the subarrays it is the minimum of
    st = [];
    let total = 0;
    for (let i = 0; i < n; i++) {
      C[i] = a[i] * L[i] * R[i];
      total += C[i];
      yield frame('sum', `${a[i]} × ${L[i]} × ${R[i]} = ${C[i]}. Running total: ${total}.`,
        { i, done: Array.from({ length: i + 1 }, (_, k) => k), total });
    }
    yield frame('end', `Add the contributions: the sum of subarray minimums is ${total}.`,
      { done: Array.from({ length: n }, (_, k) => k), total });
  },
  test(a, frames) {
    let want = 0;
    for (let i = 0; i < a.length; i++) {
      let m = Infinity;
      for (let j = i; j < a.length; j++) {
        m = Math.min(m, a[j]);
        want += m;
      }
    }
    const got = frames[frames.length - 1].vars.total;
    if (got !== want) return `total ${got}, expected ${want}`;
  },
};
