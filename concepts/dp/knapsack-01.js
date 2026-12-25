// 0/1 knapsack: each item can be packed once or left out. dp[i][c] is the best value using the first i items with
// capacity c. Item i either stays out (copy the cell above) or goes in (its value plus the best for the room left).
// After the table is full, a traceback from dp[n][cap] shows which items were packed.
const parseItems = text => {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write each item as weight:value, then | and the capacity: 2:3, 3:4 | 5');
  const items = l.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+)\s*:\s*(\d+)$/);
    if (!m) throw new Error(`Could not read "${s}". Write items as weight:value, like 2:3.`);
    const w = Number(m[1]), v = Number(m[2]);
    if (w < 1) throw new Error('Weights must be at least 1.');
    return { w, v };
  });
  if (!items.length) throw new Error('Add at least one item, like 2:3.');
  if (items.length > 5) throw new Error('Use at most 5 items so the table stays small.');
  const cap = Number(r.trim());
  if (!Number.isInteger(cap) || cap < 1 || cap > 12) throw new Error('The capacity is a whole number from 1 to 12.');
  return { items, cap };
};

export default {
  viz: 'grid',
  input: {
    kind: 'knapsack',
    value: { items: [{ w: 2, v: 3 }, { w: 3, v: 4 }, { w: 4, v: 5 }, { w: 5, v: 6 }], cap: 5 },
    parse: parseItems,
    format: v => `${v.items.map(it => `${it.w}:${it.v}`).join(', ')} | ${v.cap}`,
    random(n, rnd) {
      const items = Array.from({ length: rnd(3, 4) }, () => ({ w: rnd(1, 6), v: rnd(1, 10) }));
      return { items, cap: rnd(5, 12) };
    },
    presets: {
      'Nothing fits: 6:9, 7:10 | 5': { items: [{ w: 6, v: 9 }, { w: 7, v: 10 }], cap: 5 },
      'Two light items beat one heavy one: 5:9, 3:5, 3:5 | 6': { items: [{ w: 5, v: 9 }, { w: 3, v: 5 }, { w: 3, v: 5 }], cap: 6 },
      'Everything fits: 1:1, 2:2, 3:3 | 12': { items: [{ w: 1, v: 1 }, { w: 2, v: 2 }, { w: 3, v: 3 }], cap: 12 },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'packed items (traceback)' }, { cls: 'done', label: 'best value' }],
  code: {
    cpp: `
int knapsack(const vector<int>& w, const vector<int>& v, int cap) {
  int n = w.size();
  vector<vector<int>> dp(n + 1, vector<int>(cap + 1, 0));
  for (int i = 1; i <= n; i++)                                       // @item
    for (int c = 0; c <= cap; c++) {                                 // @cell
      dp[i][c] = dp[i - 1][c];                                       // @skip
      if (w[i - 1] <= c)                                             // @fits
        dp[i][c] = max(dp[i][c], v[i - 1] + dp[i - 1][c - w[i - 1]]); // @take
    }
  int c = cap;                                                       // @trace
  for (int i = n; i >= 1; i--)
    if (dp[i][c] != dp[i - 1][c]) c -= w[i - 1];                     // @chosen
  return dp[n][cap];                                                 // @end
}`,
    py: `
def knapsack(w, v, cap):
    n = len(w)
    dp = [[0] * (cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):                                        # @item
        for c in range(cap + 1):                                     # @cell
            dp[i][c] = dp[i - 1][c]                                  # @skip
            if w[i - 1] <= c:                                        # @fits
                dp[i][c] = max(dp[i][c], v[i - 1] + dp[i - 1][c - w[i - 1]])  # @take
    c = cap                                                          # @trace
    for i in range(n, 0, -1):
        if dp[i][c] != dp[i - 1][c]:                                 # @chosen
            c -= w[i - 1]
    return dp[n][cap]                                                # @end`,
    js: `
function knapsack(w, v, cap) {
  const n = w.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
  for (let i = 1; i <= n; i++)                                       // @item
    for (let c = 0; c <= cap; c++) {                                 // @cell
      dp[i][c] = dp[i - 1][c];                                       // @skip
      if (w[i - 1] <= c)                                             // @fits
        dp[i][c] = Math.max(dp[i][c], v[i - 1] + dp[i - 1][c - w[i - 1]]); // @take
    }
  let c = cap;                                                       // @trace
  for (let i = n; i >= 1; i--)
    if (dp[i][c] !== dp[i - 1][c]) c -= w[i - 1];                    // @chosen
  return dp[n][cap];                                                 // @end
}`,
  },
  *run({ items, cap }) {
    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => Array(cap + 1).fill(null));
    const k = (r, c) => `${r},${c}`;
    const rowHead = ['no items', ...items.map((it, i) => `#${i + 1} w${it.w} v${it.v}`)];
    const colHead = Array.from({ length: cap + 1 }, (_, c) => c);
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead, colHead,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows: arrows.map(([r1, c1, r2, c2]) => [r1, c1, r2, c2]),
      note: 'columns: capacity 0 to ' + cap,
      vars: { cap, ...vars },
    });
    for (let c = 0; c <= cap; c++) dp[0][c] = 0;
    yield frame('item', `Row 0 (no items) is all 0: with nothing to pack, the value is 0. Fill one row per item.`);
    for (let i = 1; i <= n; i++) {
      const it = items[i - 1];
      for (let c = 0; c <= cap; c++) {
        const skip = dp[i - 1][c];
        if (it.w > c) {
          yield frame('fits', `Item ${i} weighs ${it.w}, more than capacity ${c}, so it cannot go in: dp[${i}][${c}] = dp[${i - 1}][${c}] = ${skip}.`,
            { cur: [[i, c]], cmp: [[i - 1, c]], arrows: [[i - 1, c, i, c]], vars: { item: i, 'capacity': c } });
          dp[i][c] = skip;
          yield frame('fits', `dp[${i}][${c}] = ${skip}`, { cur: [[i, c]], vars: { item: i, 'capacity': c, 'best': skip } });
          continue;
        }
        const prev = dp[i - 1][c - it.w], take = it.v + prev, best = Math.max(skip, take);
        yield frame('take', `dp[${i}][${c}] = max(dp[${i - 1}][${c}], ${it.v} + dp[${i - 1}][${c - it.w}]) = max(${skip}, ${it.v} + ${prev}) = max(${skip}, ${take}) = ${best}`,
          { cur: [[i, c]], cmp: [[i - 1, c], [i - 1, c - it.w]], arrows: [[i - 1, c, i, c], [i - 1, c - it.w, i, c]], vars: { item: i, 'capacity': c, 'take': take, 'skip': skip } });
        dp[i][c] = best;
        yield frame('take', `Best with the first ${i} item${i > 1 ? 's' : ''} at capacity ${c}: ${best}.`, { cur: [[i, c]], vars: { item: i, 'capacity': c, 'best': best } });
      }
    }
    // traceback: a change in value from the row above means item i was packed
    let c = cap;
    const path = [[n, c]], chosen = [];
    yield frame('trace', `Trace back from dp[${n}][${cap}] = ${dp[n][cap]} to see which items were packed.`, { path: [...path], cur: [[n, c]], vars: { 'capacity left': c } });
    for (let i = n; i >= 1; i--) {
      const it = items[i - 1];
      if (dp[i][c] !== dp[i - 1][c]) {
        chosen.push(i);
        yield frame('chosen', `dp[${i}][${c}] = ${dp[i][c]} is bigger than dp[${i - 1}][${c}] = ${dp[i - 1][c]}, so item ${i} was packed. Move to capacity ${c} - ${it.w} = ${c - it.w}.`,
          { cur: [[i, c]], path: [...path], vars: { item: i, 'capacity left': c } });
        c -= it.w;
        path.push([i - 1, c]);
      } else {
        yield frame('chosen', `dp[${i}][${c}] equals dp[${i - 1}][${c}], so item ${i} was left out. Move up one row.`,
          { cur: [[i, c]], path: [...path], vars: { item: i, 'capacity left': c } });
        path.push([i - 1, c]);
      }
    }
    const result = dp[n][cap];
    const shown = [...path];
    yield frame('end', `Best value ${result}. Packed item${chosen.length === 1 ? '' : 's'}: ${chosen.length ? chosen.reverse().join(', ') : 'none'}.`,
      { done: [[n, cap]], path: shown, vars: { result, packed: chosen.length ? chosen.join(', ') : 'none' } });
  },
  test({ items, cap }, frames) {
    let best = 0;
    for (let m = 0; m < 1 << items.length; m++) {
      let w = 0, v = 0;
      items.forEach((it, i) => { if (m >> i & 1) { w += it.w; v += it.v; } });
      if (w <= cap && v > best) best = v;
    }
    const got = frames[frames.length - 1].vars.result;
    if (got !== best) return `expected ${best}, got ${got}`;
  },
};
