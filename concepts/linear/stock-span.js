// Stock span: for each day, count the days in a row up to and including today whose price is at most today's price.
// Keep a stack of (price, span) for the days that still might be covered. When today's price is at least as high as
// the top of the stack, that day's whole span is covered by today too: add it to today's span and pop. Then push today.
// Every day is pushed and popped once, so the whole run is linear.

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [100, 80, 60, 70, 60, 75, 85], size: [2, 12], range: [1, 99],
    presets: {
      'Steady rise (each day covers all before it)': [1, 2, 3, 4, 5],
      'Falling (every span is 1)': [9, 7, 5, 3],
      'Equal prices count (less than or equal)': [5, 5, 5],
    },
  },
  legend: [{ cls: 'cur', label: 'today' }, { cls: 'cmp', label: 'stack entry being absorbed' },
    { cls: 'done', label: 'span found' }],
  code: {
    cpp: `
vector<int> stockSpan(const vector<int>& prices) {
  vector<pair<int, int>> st;                            // (price, span): prices fall from bottom to top
  vector<int> out;
  for (int p : prices) {                                // @scan
    int span = 1;                                       // today counts as one day
    while (!st.empty() && st.back().first <= p) {       // @pop
      span += st.back().second;                         // that span is covered by today
      st.pop_back();                                    // @merge
    }
    st.push_back({p, span});                            // @push
    out.push_back(span);
  }
  return out;                                           // @end
}`,
    py: `
def stock_span(prices):
    st = []                                             # (price, span): prices fall from bottom to top
    out = []
    for p in prices:                                    # @scan
        span = 1                                        # today counts as one day
        while st and st[-1][0] <= p:                    # @pop
            span += st[-1][1]                           # that span is covered by today
            st.pop()                                    # @merge
        st.append((p, span))                            # @push
        out.append(span)
    return out                                          # @end`,
    js: `
function stockSpan(prices) {
  const st = [], out = [];                              // st: { price, span }, prices fall from bottom to top
  for (const p of prices) {                             // @scan
    let span = 1;                                       // today counts as one day
    while (st.length && st[st.length - 1].price <= p) { // @pop
      span += st[st.length - 1].span;                   // that span is covered by today
      st.pop();                                         // @merge
    }
    st.push({ price: p, span });                        // @push
    out.push(span);
  }
  return out;                                           // @end
}`,
  },
  *run(prices) {
    const n = prices.length;
    const spans = Array(n).fill(null);
    const st = [];                                      // { price, span, day }
    const frame = (at, say, { i = null, cmp = [], vars = {} } = {}) => ({
      at, say,
      cells: prices.slice(),
      mark: { cur: i === null ? [] : [i], cmp, done: spans.flatMap((s, k) => (s === null ? [] : [k])) },
      ptr: { i },
      rows: [{ label: 'span', cells: spans.slice() }],
      lists: [{ title: 'stack of (price, span), prices fall upwards', items: st.map(x => ({ id: 'd' + x.day, label: `${x.price} (${x.span})` })) }],
      vars: { day: i === null ? '-' : i, price: i === null ? '-' : prices[i], span: '-', ...vars },
    });
    for (let i = 0; i < n; i++) {
      const p = prices[i];
      let span = 1;
      yield frame('scan', `Day ${i}, price ${p}. Its span starts at 1, for today.`, { i, vars: { span } });
      while (st.length && st[st.length - 1].price <= p) {
        const t = st[st.length - 1];
        yield frame('pop', `${t.price} is at most ${p}, so day ${t.day}'s span of ${t.span} is covered by today. Absorb it.`,
          { i, cmp: [t.day], vars: { span } });
        st.pop();
        span += t.span;
        yield frame('merge', `Today's span grows to ${span}.`, { i, vars: { span } });
      }
      spans[i] = span;
      st.push({ price: p, span, day: i });
      yield frame('push', `Day ${i}: span ${span}. Push (${p}, ${span}) onto the stack.`, { i, vars: { span } });
    }
    yield frame('end', `Spans for every day: ${spans.join(', ')}.`, { vars: { span: '-' } });
  },
  test(prices, frames) {
    const want = prices.map((p, i) => {
      let c = 0;
      for (let j = i; j >= 0 && prices[j] <= p; j--) c++;
      return c;
    });
    const got = frames[frames.length - 1].rows[0].cells;
    if (JSON.stringify(got) !== JSON.stringify(want)) return `spans [${got}], expected [${want}]`;
  },
};
