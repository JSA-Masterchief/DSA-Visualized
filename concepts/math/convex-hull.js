// Convex hull by Andrew's monotone chain: sort the points by x, then build the lower hull left to right and the
// upper hull right to left. Each new point pops the last hull point while the turn is not a left turn, so only
// counter-clockwise corners survive. The result is the boundary of the smallest convex shape around all points.
const LETTERS = 'ABCDEFGHIJKL';

const parse = text => {
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length < 3 || parts.length > 12) throw new Error('Give 3 to 12 points, like 0 0, 4 0, 2 3.');
  const pts = parts.map((s, k) => {
    const nums = s.split(/\s+/).map(Number);
    if (nums.length !== 2 || nums.some(x => !Number.isInteger(x) || Math.abs(x) > 99)) throw new Error(`Write each point as x y with whole numbers from -99 to 99. Problem: "${s}"`);
    return { id: LETTERS[k], x: nums[0], y: nums[1] };
  });
  const seen = new Set(pts.map(p => `${p.x},${p.y}`));
  if (seen.size !== pts.length) throw new Error('Two points are the same. Give every point a different place.');
  return pts;
};

export default {
  viz: 'plane',
  input: { kind: 'array', value: parse('0 0, 4 0, 5 3, 3 4, 1 3, 2 1'),
    presets: {
      'Points on one line (the hull is a segment)': parse('0 0, 1 1, 2 2, 3 3, 4 4'),
      'A square with a point in the middle': parse('0 0, 4 0, 4 4, 0 4, 2 2'),
      'Many points, few corners': parse('0 0, 6 0, 6 6, 0 6, 3 1, 1 3, 5 2, 2 5'),
    },
    parse,
    format: pts => pts.map(p => `${p.x} ${p.y}`).join(', '),
    random: (n, rnd) => {
      const seen = new Set(), out = [];
      while (out.length < n) {
        const x = rnd(0, 20), y = rnd(0, 20), k = `${x},${y}`;
        if (!seen.has(k)) { seen.add(k); out.push({ id: LETTERS[out.length], x, y }); }
      }
      return out;
    } },
  legend: [
    { cls: 'cur', label: 'point being added' }, { cls: 'cmp', label: 'turn being tested' },
    { cls: 'done', label: 'on the hull' }, { cls: 'bad', label: 'right turn: removed' }, { cls: 'dim', label: 'not on the hull' },
  ],
  code: {
    cpp: `
struct Point { int x, y; char id; };

long long cross(Point o, Point a, Point b) {
  return (long long)(a.x - o.x) * (b.y - o.y) - (long long)(a.y - o.y) * (b.x - o.x);
}

vector<Point> convexHull(vector<Point> p) {
  sort(p.begin(), p.end(), [](Point a, Point b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });   // @sort
  int n = p.size(), k = 0;
  vector<Point> h(2 * n);                            // @init
  for (int i = 0; i < n; i++) {                      // @add
    while (k >= 2 && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;   // @reject
    h[k++] = p[i];                                   // @accept
  }
  for (int i = n - 2, t = k + 1; i >= 0; i--) {      // @upper
    while (k >= t && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;   // @reject
    h[k++] = p[i];                                   // @accept
  }
  h.resize(k - 1);
  return h;                                          // @end
}`,
    py: `
def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

def convex_hull(points):
    pts = sorted(points)                             # @sort, by x then y
    h = []                                           # @init
    for p in pts:                                    # @add
        while len(h) >= 2 and cross(h[-2], h[-1], p) <= 0:   # @reject
            h.pop()
        h.append(p)                                  # @accept
    lower = len(h) + 1
    for p in reversed(pts[:-1]):                     # @upper
        while len(h) >= lower and cross(h[-2], h[-1], p) <= 0:   # @reject
            h.pop()
        h.append(p)                                  # @accept
    return h[:-1]                                    # @end`,
    js: `
function convexHull(points) {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);   // @sort
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const h = [];                                      // @init
  for (const p of pts) {                             // @add
    while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();   // @reject
    h.push(p);                                       // @accept
  }
  const lower = h.length + 1;
  for (let i = pts.length - 2; i >= 0; i--) {        // @upper
    const p = pts[i];
    while (h.length >= lower && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();   // @reject
    h.push(p);                                       // @accept
  }
  return h.slice(0, -1);                             // @end
}`,
  },
  *run(pts) {
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const sorted = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
    const n = sorted.length;
    const sortedList = [{ title: 'sorted by x, then y', items: sorted.map(p => ({ id: p.id, label: `${p.id} (${p.x},${p.y})`, cls: '' })) }];
    const edge = (u, v, cls) => ({ key: `${u.id}${v.id}`, a: [u.x, u.y], b: [v.x, v.y], cls });
    const frame = (at, say, { chain, cur = null, badPt = null, cmp = null, bad = null, seen = [], phase = 'lower', closed = false }) => {
      const segs = [];
      for (let k = 0; k + 1 < chain.length; k++) segs.push(edge(chain[k], chain[k + 1], 'done'));
      if (closed && chain.length > 2) segs.push(edge(chain[chain.length - 1], chain[0], 'done'));
      if (bad) segs.push(edge(bad[0], bad[1], 'bad'));
      if (cmp) segs.push(edge(cmp[0], cmp[1], 'cmp'));
      const inChain = new Set(chain.map(p => p.id));
      return {
        at, say, points: pts.map(p => ({ id: p.id, x: p.x, y: p.y, label: p.id })), segs,
        mark: {
          done: chain.map(p => p.id), cur: cur ? [cur.id] : [], bad: badPt ? [badPt.id] : [],
          dim: seen.filter(p => !inChain.has(p.id) && p !== badPt).map(p => p.id),
        },
        lists: sortedList,
        vars: { point: cur ? cur.id : '-', 'hull points so far': chain.length, phase },
      };
    };
    const h = [];
    yield frame('init', `Sort the points by x, then y: ${sorted.map(p => p.id).join(', ')}. Build the lower hull from left to right first.`, { chain: h });
    for (let i = 0; i < n; i++) {
      const p = sorted[i], seen = sorted.slice(0, i);
      yield frame('add', `Next point is ${p.id} = (${p.x}, ${p.y}).`, { chain: h, cur: p, seen });
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) {
        const a = h[h.length - 2], b = h[h.length - 1];
        yield frame('reject', `${a.id} → ${b.id} → ${p.id} is a right turn or straight, so ${b.id} is not on the lower hull. Remove ${b.id}.`,
          { chain: h.slice(0, -1), cur: p, badPt: b, bad: [a, b], cmp: [b, p], seen });
        h.pop();
      }
      h.push(p);
      yield frame('accept', h.length >= 2
        ? `${h[h.length - 2].id} → ${p.id} is kept: the turn at ${h[h.length - 2].id} is a left turn.`
        : `${p.id} starts the chain.`, { chain: h, seen: sorted.slice(0, i + 1) });
    }
    const lower = h.length + 1;
    yield frame('upper', 'Now walk back from the right to build the upper hull, which closes the top.', { chain: h, seen: sorted, phase: 'upper' });
    for (let i = n - 2; i >= 0; i--) {
      const p = sorted[i];
      yield frame('upper', `Walk back to ${p.id} = (${p.x}, ${p.y}).`, { chain: h, cur: p, seen: sorted, phase: 'upper' });
      while (h.length >= lower && cross(h[h.length - 2], h[h.length - 1], p) <= 0) {
        const a = h[h.length - 2], b = h[h.length - 1];
        yield frame('reject', `${a.id} → ${b.id} → ${p.id} is a right turn or straight, so ${b.id} is inside the hull. Remove ${b.id}.`,
          { chain: h.slice(0, -1), cur: p, badPt: b, bad: [a, b], cmp: [b, p], seen: sorted, phase: 'upper' });
        h.pop();
      }
      h.push(p);
      yield frame('accept', `${h[h.length - 2].id} → ${p.id} is kept: a left turn.`, { chain: h, seen: sorted, phase: 'upper' });
    }
    const hull = h.slice(0, -1);
    yield frame('end', `The hull has ${hull.length} corners, ${hull.map(p => p.id).join(' → ')} and back to ${hull[0].id}. The other ${n - hull.length} point${n - hull.length === 1 ? '' : 's'} are inside or on an edge.`,
      { chain: hull, seen: sorted, closed: true, phase: 'done' });
  },
  test(pts, frames) {
    const last = frames[frames.length - 1];
    const got = [...last.mark.done].sort();
    const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
    let start = pts[0];
    for (const p of pts) if (p.x < start.x || (p.x === start.x && p.y < start.y)) start = p;
    const want = [];
    let cur = start;
    do {
      want.push(cur.id);
      let next = null;
      for (const q of pts) {
        if (q === cur) continue;
        if (next === null) { next = q; continue; }
        const c = cr(cur, next, q);
        if (c < 0 || (c === 0 && d2(cur, q) > d2(cur, next))) next = q;
      }
      cur = next;
    } while (cur !== start && want.length <= pts.length);
    if (JSON.stringify(got.sort()) !== JSON.stringify(want.sort())) return `hull should be [${want}], got [${got}]`;
  },
};
