// Activity selection: sort the intervals by end time, then take each one that starts at or after the end of the
// last interval taken. Finishing earliest leaves the most room for everything that comes after, so the greedy
// choice is never beaten.
const parse = text => {
  const list = text.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) throw new Error(`Could not read "${s}". Write intervals as start-end, like 1-4, 3-5.`);
    const st = Number(m[1]), en = Number(m[2]);
    if (st >= en) throw new Error(`In ${s}, the start must be before the end.`);
    return [st, en];
  });
  if (!list.length) throw new Error('Add at least one interval, like 1-4, 3-5.');
  if (list.length > 14) throw new Error('Keep it to 14 intervals or fewer.');
  return list;
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]],
    parse,
    format: v => v.map(([s, e]) => `${s}-${e}`).join(', '),
    random: (n, rnd) => Array.from({ length: n }, () => { const s = rnd(0, 12); return [s, s + rnd(1, 6)]; }),
    presets: {
      'Everything overlaps': [[1, 5], [2, 6], [3, 7], [4, 8]],
      'Touching ends are fine': [[1, 3], [3, 5], [5, 7], [2, 4]],
      'One long interval hides the rest': [[0, 10], [1, 3], [4, 6], [7, 9]],
    },
  },
  legend: [{ cls: 'cur', label: 'being checked' }, { cls: 'done', label: 'chosen' }, { cls: 'dim', label: 'skipped (overlaps)' }],
  code: {
    cpp: `
vector<pair<int,int>> selectActivities(vector<pair<int,int>> a) {  // @start
  sort(a.begin(), a.end(), [](auto& x, auto& y) {                 // @sort
    return x.second < y.second;                                    // earliest end first
  });
  vector<pair<int,int>> chosen;
  int lastEnd = INT_MIN;                                           // @init
  for (auto [s, e] : a) {                                          // @next
    if (s < lastEnd) continue;                                     // @skip
    chosen.push_back({s, e});                                      // @take
    lastEnd = e;
  }
  return chosen;                                                   // @end
}`,
    py: `
def select_activities(a):                                          # @start
    a = sorted(a, key=lambda iv: iv[1])                            # @sort
    chosen, last_end = [], float('-inf')                           # @init
    for s, e in a:                                                 # @next
        if s < last_end:                                           # @skip
            continue
        chosen.append((s, e))                                      # @take
        last_end = e
    return chosen                                                  # @end`,
    js: `
function selectActivities(a) {                                     // @start
  a = [...a].sort((x, y) => x[1] - y[1]);                          // @sort
  const chosen = [];
  let lastEnd = -Infinity;                                         // @init
  for (const [s, e] of a) {                                        // @next
    if (s < lastEnd) continue;                                     // @skip
    chosen.push([s, e]);                                           // @take
    lastEnd = e;
  }
  return chosen;                                                   // @end
}`,
  },
  *run(list) {
    const iv = list.map(([s, e], i) => ({ id: i, s, e }));
    // the cells are the intervals in the order shown, so a cell keeps its id while the sort moves it
    const cellsOf = order => order.map(x => ({ id: x.id, v: `${x.s}-${x.e}` }));
    const posOf = (order, ids) => ids.map(id => order.findIndex(x => x.id === id));
    const chosenIds = [], skippedIds = [];
    let last = null;
    const f = (at, say, order, cur, vars = {}) => ({
      at, say,
      cells: cellsOf(order),
      mark: { cur: cur === undefined ? [] : posOf(order, [cur]), done: posOf(order, chosenIds), dim: posOf(order, skippedIds) },
      lists: [{ title: 'chosen so far (in end-time order)', items: chosenIds.map(id => ({ id, label: `${iv[id].s}-${iv[id].e}`, cls: 'done' })) }],
      vars: { last: last ?? '-', chosen: chosenIds.length, ...vars },
    });
    yield f('start', `${iv.length} intervals in the order given. Sort them by end time first.`, iv, undefined);
    const order = [...iv].sort((a, b) => a.e - b.e || a.s - b.s);
    yield f('sort', 'Sorted by end time: the interval that finishes first is at the front.', order, undefined);
    yield f('init', 'Nothing is chosen yet, so the last end is unknown.', order, undefined);
    for (const x of order) {
      yield f('next', `Look at ${x.s}-${x.e}.`, order, x.id);
      if (last !== null && x.s < last) {
        skippedIds.push(x.id);
        yield f('skip', `${x.s} < ${last}: it starts before the last chosen interval ends. Skip it.`, order, x.id);
      } else {
        chosenIds.push(x.id);
        yield f('take', last === null ? `Nothing chosen yet, so take ${x.s}-${x.e}.` : `${x.s} ≥ ${last}: it starts after the last chosen one ends. Take ${x.s}-${x.e}.`, order, x.id);
        last = x.e;
      }
    }
    const labels = chosenIds.map(id => `${iv[id].s}-${iv[id].e}`);
    yield f('end', `Chose ${chosenIds.length} non-overlapping intervals: ${labels.join(', ')}. No other set of these can fit more.`, order, undefined);
  },
  test(list, frames) {
    const got = frames[frames.length - 1].lists[0].items.map(it => it.label.split('-').map(Number));
    for (let k = 1; k < got.length; k++) if (got[k][0] < got[k - 1][1]) return `overlap: ${got[k - 1]} and ${got[k]}`;
    const key = ([s, e]) => `${s}-${e}`, pool = list.map(key);
    for (const g of got) { const at = pool.indexOf(key(g)); if (at < 0) return `not an input interval: ${key(g)}`; pool.splice(at, 1); }
    let best = 0;
    for (let m = 0; m < 1 << list.length; m++) {
      const pick = list.filter((_, i) => (m >> i) & 1).sort((a, b) => a[1] - b[1]);
      let end = -Infinity, cnt = 0, ok = true;
      for (const [s, e] of pick) { if (s < end) { ok = false; break; } end = e; cnt++; }
      if (ok && cnt > best) best = cnt;
    }
    if (got.length !== best) return `chose ${got.length}, the most that fit is ${best}`;
  },
};
