// Fractional knapsack: items can be cut into pieces. Sort by value per unit of weight, then take the best items whole
// until the next one does not fit, and take just the part that fills the rest of the bag. Nothing beats the best
// value per unit, so the greedy order is optimal here (it is not for 0/1 knapsack).
const round = x => Math.round(x * 100) / 100;

const parse = text => {
  const [body, cap] = text.split('|');
  if (cap === undefined) throw new Error('Write the items, then | and the bag size: 60/10, 100/20 | 50');
  const items = body.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (!m) throw new Error(`Could not read "${s}". Write each item as value/weight, like 60/10.`);
    const v = Number(m[1]), w = Number(m[2]);
    if (w <= 0) throw new Error(`The weight in ${s} must be more than 0.`);
    return [v, w];
  });
  if (!items.length) throw new Error('Add at least one item, like 60/10.');
  if (items.length > 12) throw new Error('Keep it to 12 items or fewer.');
  const c = Number(cap.trim());
  if (!Number.isFinite(c) || c <= 0) throw new Error('The bag size after | must be a number above 0.');
  return { items, cap: c };
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: { items: [[60, 10], [100, 20], [120, 30], [80, 15], [30, 5]], cap: 60 },
    parse,
    format: v => v.items.map(([a, b]) => `${a}/${b}`).join(', ') + ' | ' + v.cap,
    random: (n, rnd) => {
      const items = Array.from({ length: n }, () => [rnd(1, 60), rnd(1, 30)]);
      const total = items.reduce((s, [, w]) => s + w, 0);
      return { items, cap: rnd(5, Math.max(6, Math.floor(total * 0.7))) };
    },
    presets: {
      'Everything fits': { items: [[60, 10], [100, 20], [120, 30]], cap: 100 },
      'The ratio, not the size, decides': { items: [[500, 30], [300, 10], [40, 2]], cap: 40 },
      'The last item is cut': { items: [[10, 4], [9, 3], [4, 4]], cap: 8 },
    },
  },
  legend: [{ cls: 'cur', label: 'cut to fit' }, { cls: 'done', label: 'taken whole' }, { cls: 'dim', label: 'left out' }],
  code: {
    cpp: `
double fractionalKnapsack(vector<Item> items, double cap) {          // @start
  sort(items.begin(), items.end(), [](const Item& a, const Item& b) {  // @sort
    return a.v * b.w > b.v * a.w;                                       // value per weight, best first
  });
  double total = 0;                                                   // @init
  for (auto& it : items) {                                            // @next
    if (cap <= 0) break;                                              // @full
    if (it.w <= cap) {                                                // @whole
      total += it.v;
      cap -= it.w;
    } else {                                                          // @part
      total += it.v * (cap / it.w);
      cap = 0;
    }
  }
  return total;                                                       // @end
}`,
    py: `
def fractional_knapsack(items, cap):                                  # @start
    items = sorted(items, key=lambda it: it[0] / it[1], reverse=True)  # @sort
    total = 0.0                                                       # @init
    for v, w in items:                                                # @next
        if cap <= 0:                                                  # @full
            break
        if w <= cap:                                                  # @whole
            total += v
            cap -= w
        else:                                                         # @part
            total += v * cap / w
            cap = 0
    return total                                                      # @end`,
    js: `
function fractionalKnapsack(items, cap) {                             // @start
  items = [...items].sort((a, b) => b.v / b.w - a.v / a.w);           // @sort
  let total = 0;                                                      // @init
  for (const it of items) {                                           // @next
    if (cap <= 0) break;                                              // @full
    if (it.w <= cap) {                                                // @whole
      total += it.v;
      cap -= it.w;
    } else {                                                          // @part
      total += it.v * (cap / it.w);
      cap = 0;
    }
  }
  return total;                                                       // @end
}`,
  },
  *run({ items: list, cap }) {
    const iv = list.map(([v, w], i) => ({ id: i, v, w, r: v / w }));
    const cellsOf = order => order.map(x => ({ id: x.id, v: `${x.v}/${x.w}` }));
    const posOf = (order, ids) => ids.map(id => order.findIndex(x => x.id === id));
    const bag = [], skipped = [];
    let left = cap, total = 0;
    const f = (at, say, order, cur, vars = {}) => ({
      at, say,
      cells: cellsOf(order),
      mark: { cur: cur === undefined ? [] : posOf(order, [cur]), done: posOf(order, bag.filter(b => b.cls === 'done').map(b => b.id)), dim: posOf(order, skipped) },
      lists: [{ title: `bag, capacity ${cap} (items as value/weight)`, items: bag.map(b => ({ id: b.id, label: b.label, cls: b.cls })) }],
      vars: { left: round(left), value: round(total), ...vars },
    });
    yield f('start', `${iv.length} items in the order given. Sort them by value per unit of weight, best first.`, iv, undefined);
    const order = [...iv].sort((a, b) => b.r - a.r);
    yield f('sort', `Sorted by value per weight: ${order.map(x => round(x.r)).join(', ')}.`, order, undefined);
    yield f('init', `The bag holds ${cap}. Nothing is in it yet.`, order, undefined);
    for (let k = 0; k < order.length; k++) {
      const x = order[k];
      if (left <= 0) {
        for (const y of order.slice(k)) skipped.push(y.id);
        yield f('full', 'The bag is full, so the remaining items stay out.', order, undefined);
        break;
      }
      yield f('next', `Next best: ${x.v}/${x.w}, which is ${round(x.r)} per unit. Room left: ${round(left)}.`, order, x.id);
      if (x.w <= left) {
        bag.push({ id: x.id, label: `${x.v}/${x.w}`, cls: 'done' });
        left -= x.w; total += x.v;
        yield f('whole', `Weight ${x.w} fits, so take the whole item. Room left: ${round(left)}.`, order, x.id);
      } else {
        const part = left, frac = part / x.w, gain = x.v * frac;
        bag.push({ id: x.id, label: `${x.v}/${x.w} × ${round(part)}/${x.w}`, cls: 'cur' });
        total += gain; left = 0;
        yield f('part', `Weight ${x.w} does not fit in ${round(part)}. Take ${round(frac * 100)}% of it, worth ${round(gain)}.`, order, x.id);
      }
    }
    for (const y of order) if (!bag.some(b => b.id === y.id) && !skipped.includes(y.id)) skipped.push(y.id);
    yield f('end', `Best value ${round(total)}. The bag is full, or every item was taken.`, order, undefined);
  },
  test({ items: list, cap }, frames) {
    const got = frames[frames.length - 1].vars.value;
    let best = 0;
    const n = list.length;
    for (let m = 0; m < 1 << n; m++) {
      let W = 0, V = 0;
      for (let i = 0; i < n; i++) if ((m >> i) & 1) { W += list[i][1]; V += list[i][0]; }
      if (W > cap) continue;
      best = Math.max(best, V);
      for (let j = 0; j < n; j++) if (!((m >> j) & 1)) best = Math.max(best, V + list[j][0] * Math.min(1, (cap - W) / list[j][1]));
    }
    if (Math.abs(got - best) > 0.011) return `value ${got}, the best is ${round(best)}`;
  },
};
