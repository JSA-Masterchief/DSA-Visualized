// Unbounded knapsack: like 0/1 knapsack, but each item can be packed any number of times. dp[c] is the best value that
// fits in capacity c. Each item gets one pass over the row, left to right. Because dp[c - w] was already updated in this
// pass, a copy of the item can sit on top of another copy. A traceback then reads off the packed items.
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
  if (items.length > 5) throw new Error('Use at most 5 items so the row stays readable.');
  const cap = Number(r.trim());
  if (!Number.isInteger(cap) || cap < 1 || cap > 12) throw new Error('The capacity is a whole number from 1 to 12.');
  return { items, cap };
};

export default {
  viz: 'grid',
  input: {
    kind: 'knapsack',
    value: { items: [{ w: 2, v: 3 }, { w: 3, v: 4 }, { w: 5, v: 6 }], cap: 8 },
    parse: parseItems,
    format: v => `${v.items.map(it => `${it.w}:${it.v}`).join(', ')} | ${v.cap}`,
    random(n, rnd) {
      const items = Array.from({ length: rnd(2, 4) }, () => ({ w: rnd(1, 6), v: rnd(1, 9) }));
      return { items, cap: rnd(5, 12) };
    },
    presets: {
      'Reuse one item: 2:3, 5:9 | 10': { items: [{ w: 2, v: 3 }, { w: 5, v: 9 }], cap: 10 },
      'Nothing fits: 6:9, 7:10 | 5': { items: [{ w: 6, v: 9 }, { w: 7, v: 10 }], cap: 5 },
      'Two different items: 3:4, 4:5 | 7': { items: [{ w: 3, v: 4 }, { w: 4, v: 5 }], cap: 7 },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'best value' }],
  code: {
    cpp: `
int unboundedKnapsack(const vector<int>& w, const vector<int>& v, int cap) {
  int m = w.size();
  vector<int> dp(cap + 1, 0);                               // @init
  for (int i = 0; i < m; i++)                               // @item
    for (int c = w[i]; c <= cap; c++)                       // @cap
      dp[c] = max(dp[c], v[i] + dp[c - w[i]]);              // @reuse
  int c = cap;                                              // @trace
  vector<int> packed;
  while (c > 0) {
    if (dp[c] == dp[c - 1]) { c--; continue; }              // @waste
    for (int i = 0; i < m; i++)                             // @pick
      if (w[i] <= c && dp[c] == v[i] + dp[c - w[i]]) {
        packed.push_back(i); c -= w[i]; break;
      }
  }
  return dp[cap];                                           // @end
}`,
    py: `
def unbounded_knapsack(w, v, cap):
    dp = [0] * (cap + 1)                                    # @init
    for i in range(len(w)):                                 # @item
        for c in range(w[i], cap + 1):                      # @cap
            dp[c] = max(dp[c], v[i] + dp[c - w[i]])         # @reuse
    c, packed = cap, []                                     # @trace
    while c > 0:
        if dp[c] == dp[c - 1]:                              # @waste
            c -= 1
            continue
        for i in range(len(w)):                             # @pick
            if w[i] <= c and dp[c] == v[i] + dp[c - w[i]]:
                packed.append(i); c -= w[i]
                break
    return dp[cap]                                          # @end`,
    js: `
function unboundedKnapsack(w, v, cap) {
  const m = w.length;
  const dp = new Array(cap + 1).fill(0);                    // @init
  for (let i = 0; i < m; i++)                               // @item
    for (let c = w[i]; c <= cap; c++)                       // @cap
      dp[c] = Math.max(dp[c], v[i] + dp[c - w[i]]);         // @reuse
  let c = cap;                                              // @trace
  const packed = [];
  while (c > 0) {
    if (dp[c] === dp[c - 1]) { c--; continue; }             // @waste
    for (let i = 0; i < m; i++)                             // @pick
      if (w[i] <= c && dp[c] === v[i] + dp[c - w[i]]) {
        packed.push(i); c -= w[i]; break;
      }
  }
  return dp[cap];                                           // @end
}`,
  },
  *run({ items, cap }) {
    const dp = Array(cap + 1).fill(0);
    const key = c => `0,${c}`;
    const colHead = Array.from({ length: cap + 1 }, (_, c) => c);
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], packed = [], vars = {} } = {}) => ({
      at, say,
      cells: [dp.slice()],
      rowHead: ['best value'],
      colHead,
      mark: { cur: cur.map(key), cmp: cmp.map(key), path: path.map(key), done: done.map(key) },
      arrows: arrows.map(([a, b]) => [0, a, 0, b]),
      note: `columns: capacity 0 to ${cap}; each item gets one pass from left to right`,
      lists: [{ title: 'packed items', items: packed.map((it, j) => ({ id: 'p' + j, label: `#${it} (${items[it - 1].w}:${items[it - 1].v})`, cls: 'done' })) }],
      vars: { capacity: cap, ...vars },
    });
    yield frame('init', 'With no items, every capacity is worth 0. Each item then gets one pass over the row.');
    for (let i = 1; i <= items.length; i++) {
      const { w, v } = items[i - 1];
      if (w > cap) {
        yield frame('item', `Item ${i} weighs ${w}, more than the capacity ${cap}. It can never be packed, so its pass changes nothing.`, { vars: { item: i } });
        continue;
      }
      yield frame('item', `Item ${i}: weight ${w}, value ${v}. Its pass runs from capacity ${w} up to ${cap}, so each capacity can take another copy of it.`,
        { vars: { item: i, weight: w, value: v } });
      for (let c = w; c <= cap; c++) {
        const old = dp[c], prev = dp[c - w], take = v + prev, best = Math.max(old, take);
        dp[c] = best;
        const again = c - w >= w
          ? `dp[${c - w}] was already updated in this pass, so it already counts item ${i}: a second copy fits.`
          : `dp[${c - w}] is still the value before item ${i}'s pass.`;
        yield frame(['cap', 'reuse'], `dp[${c}] = max(dp[${c}], ${v} + dp[${c - w}]) = max(${old}, ${v} + ${prev}) = max(${old}, ${take}) = ${best}. ${again}`,
          { cur: [c], cmp: [c - w], arrows: [[c - w, c]], vars: { item: i, capacity: c, 'dp[c - w]': prev } });
      }
    }
    // traceback: a capacity worth the same as one less is wasted room; otherwise find the item that made the value
    let c = cap;
    const packed = [], path = [c];
    yield frame('trace', `Trace back from capacity ${cap}, which is worth ${dp[cap]}, to see which items were packed.`, { cur: [c], path: [...path], packed: [...packed] });
    while (c > 0) {
      if (dp[c] === dp[c - 1]) {
        yield frame('waste', `dp[${c}] = dp[${c - 1}] = ${dp[c]}, so one unit of capacity is not needed. Move to ${c - 1}.`,
          { cur: [c], cmp: [c - 1], path: [...path], packed: [...packed] });
        c -= 1;
      } else {
        const j = items.findIndex(({ w, v }) => w <= c && dp[c] === v + dp[c - w]);
        const { w, v } = items[j];
        packed.push(j + 1);
        yield frame('pick', `dp[${c}] = ${dp[c]} = ${v} + dp[${c - w}] = ${v} + ${dp[c - w]}, so item ${j + 1} (weight ${w}) is packed. Move to capacity ${c - w}.`,
          { cur: [c], cmp: [c - w], path: [...path], packed: [...packed] });
        c -= w;
      }
      path.push(c);
    }
    yield frame('end', `Best value ${dp[cap]}. Packed: ${packed.length ? packed.map(p => '#' + p).join(', ') : 'nothing'}.`,
      { done: [cap], path: [...path], packed: [...packed], vars: { result: dp[cap], packed: [...packed] } });
  },
  test({ items, cap }, frames) {
    const best = Array(cap + 1).fill(0);
    for (let c = 1; c <= cap; c++) for (const { w, v } of items) if (w <= c) best[c] = Math.max(best[c], best[c - w] + v);
    const last = frames[frames.length - 1].vars;
    if (last.result !== best[cap]) return `expected ${best[cap]}, got ${last.result}`;
    const wt = last.packed.reduce((s, p) => s + items[p - 1].w, 0), val = last.packed.reduce((s, p) => s + items[p - 1].v, 0);
    if (wt > cap) return `packed weight ${wt} is over capacity ${cap}`;
    if (val !== best[cap]) return `packed items are worth ${val}, not ${best[cap]}`;
  },
};
