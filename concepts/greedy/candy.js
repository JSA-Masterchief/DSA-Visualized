// Candy: every child gets at least one candy, and a child with a higher rating than a neighbour must get more candy
// than that neighbour. Two passes settle it. Left to right, a child who beats the left neighbour gets one more than
// that neighbour. Right to left, a child who beats the right neighbour gets at least one more than that neighbour,
// keeping the larger of the two results. Each child then has the fewest candies that satisfies both sides.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [1, 0, 2, 2, 1, 3], size: [1, 12], range: [0, 5],
    presets: {
      'Strictly rising (one pass is enough)': [1, 2, 3, 4],
      'Valley (the second pass matters)': [1, 0, 2],
      'All equal (one candy each)': [2, 2, 2],
    },
  },
  legend: [
    { cls: 'cur', label: 'child being settled' },
    { cls: 'cmp', label: 'neighbour it is compared with' },
    { cls: 'done', label: 'raised in this pass' },
  ],
  code: {
    cpp: `
int candy(const vector<int>& r) {
  int n = r.size();
  vector<int> c(n, 1);                                  // @init
  for (int i = 1; i < n; i++)                           // @left
    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (int i = n - 2; i >= 0; i--)                      // @right
    if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
  return accumulate(c.begin(), c.end(), 0);             // @end
}`,
    py: `
def candy(r):
    n = len(r)
    c = [1] * n                                         # @init
    for i in range(1, n):                               # @left
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):                      # @right
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)                                       # @end`,
    js: `
function candy(r) {
  const n = r.length;
  const c = Array(n).fill(1);                           // @init
  for (let i = 1; i < n; i++)                           // @left
    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--)                      // @right
    if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((s, x) => s + x, 0);                  // @end
}`,
  },
  *run(r) {
    const n = r.length;
    const c = Array(n).fill(1);
    const f = (at, say, { i = null, nb = null, changed = [], vars = {} } = {}) => ({
      at, say,
      cells: r.slice(),
      mark: { cur: i === null ? [] : [i], cmp: nb === null ? [] : [nb] },
      ptr: i === null ? {} : { i },
      rows: [{ label: 'candies', cells: c.slice(), mark: { cur: i === null ? [] : [i], cmp: nb === null ? [] : [nb], done: changed } }],
      note: `total so far ${c.reduce((s, x) => s + x, 0)}`,
      vars: { ...vars },
    });
    yield f('init', `Every child starts with 1 candy. Pass 1 goes left to right, pass 2 goes right to left.`);
    for (let i = 1; i < n; i++) {
      if (r[i] > r[i - 1]) {
        c[i] = c[i - 1] + 1;
        yield f('left', `Child ${i} (rating ${r[i]}) beats the left neighbour (${r[i - 1]}): candy ${c[i - 1]} + 1 = ${c[i]}.`, { i, nb: i - 1, changed: [i] });
      } else {
        yield f('left', `Child ${i} (rating ${r[i]}) is not higher than the left neighbour (${r[i - 1]}): still ${c[i]}.`, { i, nb: i - 1 });
      }
    }
    for (let i = n - 2; i >= 0; i--) {
      if (r[i] > r[i + 1]) {
        const old = c[i];
        c[i] = Math.max(c[i], c[i + 1] + 1);
        const msg = c[i] !== old
          ? `Child ${i} (rating ${r[i]}) beats the right neighbour (${r[i + 1]}): max(${old}, ${c[i + 1]} + 1) = ${c[i]}.`
          : `Child ${i} (rating ${r[i]}) beats the right neighbour (${r[i + 1]}), but already has ${old} from the left pass.`;
        yield f('right', msg, { i, nb: i + 1, changed: c[i] !== old ? [i] : [] });
      } else {
        yield f('right', `Child ${i} (rating ${r[i]}) is not higher than the right neighbour (${r[i + 1]}): keep ${c[i]}.`, { i, nb: i + 1 });
      }
    }
    const total = c.reduce((s, x) => s + x, 0);
    yield f('end', `Every child has the fewest candies that satisfies both neighbours. Total: ${total}.`, { vars: { answer: total } });
  },
  test(r, frames) {
    // independent check: raise each child until no rule is broken (the least fixed point is the minimum)
    const n = r.length, c = Array(n).fill(1);
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i++) {
        if (i > 0 && r[i] > r[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; changed = true; }
        if (i < n - 1 && r[i] > r[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; changed = true; }
      }
    }
    const want = c.reduce((s, x) => s + x, 0);
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
