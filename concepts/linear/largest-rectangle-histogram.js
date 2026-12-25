// Largest rectangle in a histogram. Keep a stack of bar indices whose heights rise from bottom to top, each still
// waiting for a shorter bar to its right. A shorter bar closes the rectangles of the taller bars on top of the
// stack: each popped bar can stretch from just after the bar below it up to the bar before the current one. One
// pass finds every rectangle that is worth checking.

export default {
  viz: 'bars',
  input: {
    kind: 'array', value: [2, 1, 5, 6, 2, 3], size: [1, 12], range: [1, 9],
    presets: {
      'Classic example (the 6 and 5 make 10)': [2, 1, 5, 6, 2, 3],
      'Rising steps (nothing pops until the end)': [1, 2, 3, 4, 5],
      'Equal heights (one bar stretches across all)': [3, 3, 3, 3],
    },
  },
  legend: [
    { cls: 'cur', label: 'bar being read' },
    { cls: 'cmp', label: 'top of the stack, being checked' },
    { cls: 'pivot', label: 'popped: its rectangle' },
    { cls: 'frontier', label: 'waiting on the stack' },
  ],
  code: {
    cpp: `
int largestRectangle(const vector<int>& h) {
  int n = h.size(), best = 0;
  stack<int> st;                                    // indices; their heights rise from bottom to top
  for (int i = 0; i <= n; i++) {                    // @scan
    // a height of 0 past the last bar empties the stack
    int cur = (i == n) ? 0 : h[i];                  // @read
    while (!st.empty() && h[st.top()] >= cur) {     // @compare
      int top = st.top();                           // @pop
      st.pop();                                     // @pop
      int height = h[top];
      int left = st.empty() ? 0 : st.top() + 1;     // @width
      int width = i - left;
      best = max(best, height * width);             // @area
    }
    st.push(i);                                     // @push
  }
  return best;                                      // @end
}`,
    py: `
def largest_rectangle(h):
    n = len(h)
    best = 0
    st = []                                         # indices; their heights rise from bottom to top
    for i in range(n + 1):                          # @scan
        # a height of 0 past the last bar empties the stack
        cur = 0 if i == n else h[i]                 # @read
        while st and h[st[-1]] >= cur:              # @compare
            top = st.pop()                          # @pop
            height = h[top]
            left = st[-1] + 1 if st else 0          # @width
            width = i - left
            best = max(best, height * width)        # @area
        st.append(i)                                # @push
    return best                                     # @end`,
    js: `
function largestRectangle(h) {
  const n = h.length;
  let best = 0;
  const st = [];                                    // indices; their heights rise from bottom to top
  for (let i = 0; i <= n; i++) {                    // @scan
    // a height of 0 past the last bar empties the stack
    const cur = i === n ? 0 : h[i];                 // @read
    while (st.length && h[st[st.length - 1]] >= cur) {   // @compare
      const top = st.pop();                         // @pop
      const height = h[top];
      const left = st.length ? st[st.length - 1] + 1 : 0;   // @width
      const width = i - left;
      best = Math.max(best, height * width);        // @area
    }
    st.push(i);                                     // @push
  }
  return best;                                      // @end
}`,
  },
  *run(h) {
    const n = h.length, bars = h.map((v, i) => ({ id: i, v }));
    const st = [];
    let best = 0, bestSpan = null;
    const frame = (at, say, { cur = [], cmp = [], pivot = [], range, note, cmpTop = null, vars = {} } = {}) => ({
      at, say,
      bars: bars.map(b => ({ ...b })),
      mark: { frontier: [...st], cur, cmp, pivot },
      range, note,
      lists: [{ title: 'stack of bar indices (bottom → top)', items: st.map(j => ({ id: j, label: String(j), cls: j === cmpTop ? 'cmp' : 'frontier' })) }],
      vars: { best, stack: [...st], ...vars },
    });
    yield frame(['scan'], `Heights ${h.join(', ')}. Walk left to right, keeping a stack of bars still waiting for a shorter bar.`);
    for (let i = 0; i <= n; i++) {
      const cur = i === n ? 0 : h[i];
      yield frame(['scan', 'read'], i === n ? 'Past the last bar. A bar of height 0 will empty the stack.' : `Read bar ${i}, height ${cur}.`, { cur: i === n ? [] : [i] });
      while (st.length && h[st[st.length - 1]] >= cur) {
        const top = st[st.length - 1];
        yield frame(['compare'], i === n
          ? `Bar ${top} (height ${h[top]}) has no shorter bar to stop it, so it closes now.`
          : `${h[top]} ≥ ${cur}: bar ${top} cannot reach past bar ${i}, so it closes here.`,
        { cur: i < n ? [i] : [], cmp: [top], cmpTop: top });
        st.pop();
        const height = h[top];
        const left = st.length ? st[st.length - 1] + 1 : 0;
        const width = i - left;
        const area = height * width;
        const improved = area > best;
        if (improved) bestSpan = [left, i - 1, top, height, width];
        best = Math.max(best, area);
        yield frame(['pop', 'width', 'area'],
          `Bar ${top} (height ${height}) spans bars ${left} to ${i - 1}: width ${width}, area ${height} × ${width} = ${area}.${improved ? ` New best: ${area}.` : ''}`,
          { pivot: [top], range: [left, i - 1], note: `${height} × ${width} = ${area}`, vars: { area, height, width } });
      }
      if (i < n) {
        st.push(i);
        yield frame(['push'], `Push ${i}. Bar ${i} waits until a shorter bar shows up to its right.`, { cur: [i] });
      }
    }
    yield frame(['end'], `Largest rectangle: ${best}${bestSpan ? ` (height ${bestSpan[3]}, bars ${bestSpan[0]} to ${bestSpan[1]})` : ''}. Every bar was pushed once and popped once.`,
      bestSpan ? { pivot: [bestSpan[2]], range: [bestSpan[0], bestSpan[1]], note: `${bestSpan[3]} × ${bestSpan[4]} = ${best}` } : {});
  },
  test(h, frames) {
    let want = 0;
    for (let l = 0; l < h.length; l++) {
      let low = Infinity;
      for (let r = l; r < h.length; r++) {
        low = Math.min(low, h[r]);
        want = Math.max(want, low * (r - l + 1));
      }
    }
    const got = frames[frames.length - 1].vars.best;
    if (got !== want) return `largest rectangle ${got}, expected ${want}`;
  },
};
