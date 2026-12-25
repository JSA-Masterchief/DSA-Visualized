// Monotonic stack: next greater element. Walk the array left to right and keep a stack of indices whose answer is
// still unknown. The stack's values only decrease from bottom to top. A new value that is bigger than the top
// answers every index it pops: it is the first bigger value to their right. The stack is "monotonic" because the
// values never go up, and that is what makes one pass enough.

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [2, 1, 5, 3, 6, 4], size: [2, 10], range: [1, 99],
    presets: {
      'Increasing (each value answers the one before)': [1, 2, 3, 4, 5],
      'Decreasing (nothing is ever popped)': [9, 7, 5, 3, 1],
      'Equal values (only strictly bigger counts)': [4, 4, 2, 4],
    },
  },
  legend: [{ cls: 'cur', label: 'value being read' }, { cls: 'cmp', label: 'top of the stack, being checked' },
    { cls: 'done', label: 'answer found' }, { cls: 'dim', label: 'no bigger value to the right' }],
  code: {
    cpp: `
vector<int> nextGreater(const vector<int>& a) {
  int n = a.size();
  vector<int> ans(n, -1);                          // -1: no greater value to the right
  stack<int> st;                                   // indices waiting for a bigger value
  for (int i = 0; i < n; i++) {                    // @scan
    while (!st.empty() && a[st.top()] < a[i]) {   // @check
      ans[st.top()] = a[i];                        // @resolve
      st.pop();
    }
    st.push(i);                                    // @push
  }
  // whatever is still on the stack keeps -1      // @left
  return ans;                                      // @end
}`,
    py: `
def next_greater(a):
    n = len(a)
    ans = [-1] * n                                 # -1: no greater value to the right
    st = []                                        # indices waiting for a bigger value
    for i in range(n):                             # @scan
        while st and a[st[-1]] < a[i]:             # @check
            ans[st.pop()] = a[i]                   # @resolve
        st.append(i)                               # @push
    # whatever is still on the stack keeps -1     # @left
    return ans                                     # @end`,
    js: `
function nextGreater(a) {
  const n = a.length, ans = new Array(n).fill(-1);   // -1: no greater value to the right
  const st = [];                                   // indices waiting for a bigger value
  for (let i = 0; i < n; i++) {                    // @scan
    while (st.length && a[st[st.length - 1]] < a[i]) {   // @check
      ans[st.pop()] = a[i];                        // @resolve
    }
    st.push(i);                                    // @push
  }
  // whatever is still on the stack keeps -1      // @left
  return ans;                                      // @end
}`,
  },
  *run(a) {
    const n = a.length;
    const ans = Array(n).fill(null);               // null: not known yet
    const stack = [], done = [];
    const frame = (at, say, { i = null, cmp = [], dim = [], vars = {} } = {}) => {
      const top = stack.length ? stack[stack.length - 1] : null;
      return {
        at, say,
        cells: a.slice(),
        mark: { cur: i === null ? [] : [i], cmp, dim, done: [...done] },
        ptr: { i, top },
        rows: [{ label: 'next greater', cells: ans.slice(), mark: { done: [...done] } }],
        lists: [{ title: 'stack of indices (values decrease upwards)', items: stack.map(k => ({ id: 's' + k, label: k, cls: k === top ? 'cur' : '' })) }],
        vars: { i: i === null ? '-' : i, value: i === null ? '-' : a[i], top: top === null ? '-' : a[top], ...vars },
      };
    };
    for (let i = 0; i < n; i++) {
      yield frame('scan', `Read a[${i}] = ${a[i]}. Compare it with the value on top of the stack.`, { i });
      while (stack.length && a[stack[stack.length - 1]] < a[i]) {
        const j = stack[stack.length - 1];
        yield frame('check', `${a[j]} < ${a[i]}: ${a[i]} is the first bigger value to the right of index ${j}.`, { i, cmp: [j] });
        stack.pop();
        ans[j] = a[i];
        done.push(j);
        yield frame('resolve', `Write ${a[i]} as the answer for index ${j}, then pop index ${j}: its answer is final.`, { i });
      }
      if (stack.length) {
        const top = stack[stack.length - 1];
        yield frame('check', `${a[top]} ≥ ${a[i]}: index ${top} still has no bigger value, so it stays on the stack.`, { i, cmp: [top] });
      } else {
        yield frame('check', 'The stack is empty, so nothing is waiting for an answer.', { i });
      }
      stack.push(i);
      yield frame('push', `Push index ${i}. The stack now runs ${stack.map(k => a[k]).join(' ≥ ')}, bottom to top.`, { i });
    }
    const left = stack.slice();
    for (const j of left) { ans[j] = '-'; }
    yield frame('left', left.length ? `Indices ${left.join(', ')} are still waiting. No bigger value came after them, so their answer is -.`
      : 'Every index found an answer.', { dim: left });
    done.push(...left);
    yield frame('end', `Done. Next greater values: ${ans.join(', ')}.`, {});
  },
  test(a, frames) {
    const want = a.map((v, i) => { for (let j = i + 1; j < a.length; j++) if (a[j] > v) return a[j]; return '-'; });
    const got = frames[frames.length - 1].rows[0].cells;
    if (JSON.stringify(got) !== JSON.stringify(want)) return `answers [${got}], expected [${want}]`;
  },
};
