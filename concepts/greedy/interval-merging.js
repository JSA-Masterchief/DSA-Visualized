// Interval merging: sort the intervals by start. Walk them in that order, and each one either overlaps the group
// being built (extend that group's end if it reaches further) or starts a new group. Sorting makes every overlap
// show up between neighbours, so one pass is enough.
const parse = text => {
  const list = text.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) throw new Error(`Could not read "${s}". Write intervals as start-end, like 1-3, 2-6.`);
    const st = Number(m[1]), en = Number(m[2]);
    if (st >= en) throw new Error(`In ${s}, the start must be before the end.`);
    return [st, en];
  });
  if (!list.length) throw new Error('Add at least one interval, like 1-3, 2-6.');
  if (list.length > 14) throw new Error('Keep it to 14 intervals or fewer.');
  return list;
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: [[1, 3], [2, 6], [8, 10], [15, 18]],
    parse,
    format: v => v.map(([s, e]) => `${s}-${e}`).join(', '),
    random: (n, rnd) => Array.from({ length: n }, () => { const s = rnd(0, 20); return [s, s + rnd(1, 6)]; }),
    presets: {
      'Touching intervals merge': [[1, 4], [4, 5]],
      'One contains the rest': [[1, 10], [2, 3], [4, 8]],
      'Nothing overlaps': [[1, 2], [4, 5], [7, 9]],
    },
  },
  legend: [
    { cls: 'cur', label: 'being checked, or the group growing' },
    { cls: 'done', label: 'merged group' },
    { cls: 'dim', label: 'absorbed into a group' },
  ],
  code: {
    cpp: `
vector<pair<int,int>> mergeIntervals(vector<pair<int,int>> a) {   // @start
  sort(a.begin(), a.end());                                       // @sort
  vector<pair<int,int>> out;
  for (auto [s, e] : a) {                                         // @next
    if (out.empty() || s > out.back().second) {                   // @gap
      out.push_back({s, e});                                      // @new
    } else {
      out.back().second = max(out.back().second, e);              // @merge
    }
  }
  return out;                                                     // @end
}`,
    py: `
def merge_intervals(a):                                           # @start
    a = sorted(a)                                                 # @sort
    out = []
    for s, e in a:                                                # @next
        if not out or s > out[-1][1]:                             # @gap
            out.append([s, e])                                    # @new
        else:
            out[-1][1] = max(out[-1][1], e)                       # @merge
    return out                                                    # @end`,
    js: `
function mergeIntervals(a) {                                      // @start
  a = [...a].sort((x, y) => x[0] - y[0]);                         // @sort
  const out = [];
  for (const [s, e] of a) {                                       // @next
    if (!out.length || s > out[out.length - 1][1]) {              // @gap
      out.push([s, e]);                                           // @new
    } else {
      const last = out[out.length - 1];                           // @merge
      last[1] = Math.max(last[1], e);
    }
  }
  return out;                                                     // @end
}`,
  },
  *run(list) {
    const iv = list.map(([s, e], i) => ({ id: i, s, e }));
    const cellsOf = order => order.map(x => ({ id: x.id, v: `${x.s}-${x.e}` }));
    const posOf = (order, ids) => ids.map(id => order.findIndex(x => x.id === id));
    const groups = [], absorbed = [];
    const f = (at, say, order, { cur, growing } = {}) => ({
      at, say,
      cells: cellsOf(order),
      mark: { cur: cur === undefined ? [] : posOf(order, [cur]), dim: posOf(order, absorbed) },
      lists: [{ title: 'merged groups', items: groups.map(g => ({ id: g.id, label: `${g.s}-${g.e}`, cls: g.id === growing ? 'cur' : 'done' })) }],
      vars: { groups: groups.length, group_end: groups.length ? groups[groups.length - 1].e : '-' },
    });
    yield f('start', `${iv.length} intervals in the order given. Sort them by start, so overlaps sit next to each other.`, iv);
    const order = [...iv].sort((a, b) => a.s - b.s || a.e - b.e);
    yield f('sort', 'Sorted by start time.', order);
    for (const x of order) {
      yield f('next', `Look at ${x.s}-${x.e}.`, order, { cur: x.id });
      const last = groups[groups.length - 1];
      if (!last || x.s > last.e) {
        const g = { id: 'g' + groups.length, s: x.s, e: x.e };
        groups.push(g);
        const say = last ? `${x.s} > ${last.e}: there is a gap, so ${x.s}-${x.e} starts a new group.` : `Nothing merged yet, so ${x.s}-${x.e} starts the first group.`;
        yield f('gap', say, order, { cur: x.id, growing: g.id });
      } else {
        const old = last.e;
        last.e = Math.max(last.e, x.e);
        absorbed.push(x.id);
        yield f('merge', `${x.s} ≤ ${old}: it overlaps ${last.s}-${old}. Extend the group to ${last.s}-${last.e}.`, order, { cur: x.id, growing: last.id });
      }
    }
    const labels = groups.map(g => `${g.s}-${g.e}`);
    yield f('end', `${groups.length} merged interval${groups.length === 1 ? '' : 's'}: ${labels.join(', ')}.`, order);
  },
  test(list, frames) {
    const got = frames[frames.length - 1].lists[0].items.map(it => it.label);
    // independent check: mark every unit step covered by an interval, then read off the runs of covered steps
    const lo = Math.min(...list.map(x => x[0])), hi = Math.max(...list.map(x => x[1]));
    const covered = k => list.some(([s, e]) => s <= k && k + 1 <= e);
    const want = [];
    for (let k = lo; k < hi; k++) {
      if (!covered(k)) continue;
      const last = want[want.length - 1];
      if (last && last[1] === k) last[1] = k + 1; else want.push([k, k + 1]);
    }
    const wantLabels = want.map(([s, e]) => `${s}-${e}`);
    if (JSON.stringify(got) !== JSON.stringify(wantLabels)) return `got [${got.join(', ')}], expected [${wantLabels.join(', ')}]`;
  },
};
