// Line sweep (closest pair of points): move a vertical line from left to right across the points. Only points
// within the current best distance to the left of the line can form a closer pair, so the points that fall behind
// by more than that are dropped from the "strip". Each new point is checked only against the strip.
const LETTERS = 'ABCDEFGHIJKL';

const parse = text => {
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 12) throw new Error('Give 2 to 12 points, like 0 0, 4 3, 1 5.');
  const pts = parts.map((s, k) => {
    const nums = s.split(/\s+/).map(Number);
    if (nums.length !== 2 || nums.some(x => !Number.isInteger(x) || Math.abs(x) > 99)) throw new Error(`Write each point as x y with whole numbers from -99 to 99. Problem: "${s}"`);
    return { id: LETTERS[k], x: nums[0], y: nums[1] };
  });
  if (new Set(pts.map(p => `${p.x},${p.y}`)).size !== pts.length) throw new Error('Two points are the same. Give every point a different place.');
  return pts;
};

export default {
  viz: 'plane',
  input: { kind: 'array', value: parse('1 2, 4 6, 7 1, 2 9, 6 5, 9 8, 3 4, 8 7'),
    presets: {
      'Two points that are very close': parse('0 0, 9 9, 3 1, 8 2'),
      'Points on one line': parse('0 0, 2 0, 5 0, 9 0'),
      'Grid with many equal distances': parse('0 0, 0 4, 4 0, 4 4, 8 0, 8 4'),
    },
    parse,
    format: pts => pts.map(p => `${p.x} ${p.y}`).join(', '),
    random: (n, rnd) => {
      const seen = new Set(), out = [];
      while (out.length < n) {
        const x = rnd(0, 30), y = rnd(0, 30), k = `${x},${y}`;
        if (!seen.has(k)) { seen.add(k); out.push({ id: LETTERS[out.length], x, y }); }
      }
      return out;
    } },
  legend: [
    { cls: 'cur', label: 'point at the sweep line' }, { cls: 'frontier', label: 'strip: close enough to check' },
    { cls: 'cmp', label: 'pair being checked' }, { cls: 'done', label: 'closest pair so far' }, { cls: 'dim', label: 'swept past' },
  ],
  code: {
    cpp: `
struct P { int x, y; };

long long d2(P a, P b) {
  long long dx = a.x - b.x, dy = a.y - b.y;
  return dx * dx + dy * dy;
}

pair<P, P> closestPair(vector<P> pts) {
  sort(pts.begin(), pts.end(), [](P a, P b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });   // @sort
  long long best = LLONG_MAX;                        // @init
  pair<P, P> ans = {pts[0], pts[1]};
  int left = 0;                                      // oldest point still in the strip
  for (int i = 1; i < (int)pts.size(); i++) {        // @sweep
    while (left < i && (long long)(pts[i].x - pts[left].x) * (pts[i].x - pts[left].x) >= best)
      left++;                                        // @expire
    for (int j = left; j < i; j++)                   // @check
      if (d2(pts[i], pts[j]) < best) {               // @closer
        best = d2(pts[i], pts[j]);
        ans = {pts[j], pts[i]};
      }
  }
  return ans;                                        // @end
}`,
    py: `
def closest_pair(points):
    pts = sorted(points)                             # @sort, by x then y
    best, ans = float('inf'), None                   # @init
    left = 0                                         # oldest point still in the strip
    for i in range(1, len(pts)):                     # @sweep
        while left < i and (pts[i][0] - pts[left][0]) ** 2 >= best:   # @expire
            left += 1
        for j in range(left, i):                     # @check
            d = (pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2
            if d < best:                             # @closer
                best, ans = d, (pts[j], pts[i])
    return ans                                       # @end`,
    js: `
function closestPair(points) {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);   // @sort
  // left is the oldest point still in the strip
  let best = Infinity, ans = null, left = 0;         // @init
  for (let i = 1; i < pts.length; i++) {             // @sweep
    while (left < i && (pts[i].x - pts[left].x) ** 2 >= best) left++;   // @expire
    for (let j = left; j < i; j++) {                 // @check
      const d = (pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2;
      if (d < best) { best = d; ans = [pts[j], pts[i]]; }   // @closer
    }
  }
  return ans;                                        // @end
}`,
  },
  *run(pts) {
    const sorted = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
    const n = sorted.length;
    const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
    let best = Infinity, ans = null, left = 0;
    const bestText = () => (best === Infinity ? '∞' : best);
    const frame = (at, say, { i = null, cur = null, cmp = null }) => {
      const donePair = ans ? [ans[0].id, ans[1].id] : [];
      const strip = i === null ? [] : sorted.slice(left, i).map(p => p.id).filter(id => !donePair.includes(id));
      const swept = sorted.slice(0, left).map(p => p.id).filter(id => !donePair.includes(id) && (!cur || id !== cur.id));
      const segs = [];
      if (cmp) segs.push({ key: 'cmp', a: [cmp[0].x, cmp[0].y], b: [cmp[1].x, cmp[1].y], cls: 'cmp' });
      if (ans) segs.push({ key: 'best', a: [ans[0].x, ans[0].y], b: [ans[1].x, ans[1].y], cls: 'done' });
      return {
        at, say, points: pts.map(p => ({ id: p.id, x: p.x, y: p.y, label: p.id })), segs,
        sweep: i === null ? sorted[n - 1].x : sorted[i].x,
        mark: { cur: cur ? [cur.id] : [], frontier: strip, dim: swept, done: donePair.filter(id => !cur || id !== cur.id) },
        lists: [{ title: 'points in x order (the sweep reads them left to right)', items: sorted.map((p, k) => ({ id: p.id, label: `${p.id} (${p.x},${p.y})`, cls: i !== null && k === i ? 'cur' : i !== null && k < i ? 'done' : '' })) }],
        vars: { sweep: i === null ? '-' : sorted[i].x, 'closest d²': bestText(), strip: strip.length },
      };
    };
    yield frame('init', `Sort the points by x: ${sorted.map(p => p.id).join(', ')}. The sweep line starts at the leftmost point.`, { i: 0 });
    for (let i = 1; i < n; i++) {
      const p = sorted[i];
      yield frame('sweep', `The sweep reaches ${p.id} at x = ${p.x}. The strip holds the points within √${bestText()} of it on the left.`, { i, cur: p });
      const before = left;
      while (left < i && (p.x - sorted[left].x) ** 2 >= best) left++;
      if (left > before) {
        const gone = sorted.slice(before, left).map(q => q.id).join(', ');
        yield frame('expire', `${gone} ${left - before > 1 ? 'are' : 'is'} too far to the left to be closer than √${bestText()}, so ${left - before > 1 ? 'they leave' : 'it leaves'} the strip.`, { i, cur: p });
      }
      for (let j = left; j < i; j++) {
        const q = sorted[j], d = d2(p, q);
        yield frame('check', `${p.id}–${q.id}: distance² = ${d}, best so far is ${bestText()}. ${d < best ? 'Smaller, so this is a new best.' : 'Not smaller, so it is not the closest.'}`, { i, cur: p, cmp: [p, q] });
        if (d < best) {
          best = d; ans = [q, p];
          yield frame('closer', `${q.id}–${p.id} is the closest pair so far: distance √${d} ≈ ${Math.sqrt(d).toFixed(2)}.`, { i, cur: p, cmp: [p, q] });
        }
      }
    }
    yield frame('end', `The closest pair is ${ans[0].id} and ${ans[1].id}, at distance √${best} ≈ ${Math.sqrt(best).toFixed(2)}. Each point was checked only against its strip.`, {});
  },
  test(pts, frames) {
    let want = Infinity;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) want = Math.min(want, (pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2);
    const got = frames[frames.length - 1].vars['closest d²'];
    if (got !== want) return `closest distance² should be ${want}, got ${got}`;
  },
};
