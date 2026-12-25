// Subset sum: can some of the numbers add up to the target, using each number at most once? T[i][s] says whether the
// first i numbers can make the sum s. Number i either stays out (copy the cell above) or goes in (look at the cell
// above, s - number steps to the left). The answer is the bottom-right cell, and a traceback shows one subset that works.
const parseSubset = text => {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the numbers, then | and the target: 3, 34, 4, 12, 5, 2 | 9');
  const nums = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!nums.length) throw new Error('Add at least one number, like 3, 34, 4.');
  if (nums.some(x => !Number.isInteger(x) || x < 1 || x > 99)) throw new Error('Numbers are whole numbers from 1 to 99.');
  if (nums.length > 6) throw new Error('Use at most 6 numbers so the table stays small.');
  const target = Number(r.trim());
  if (!Number.isInteger(target) || target < 1 || target > 12) throw new Error('The target is a whole number from 1 to 12.');
  return { nums, target };
};

export default {
  viz: 'grid',
  input: {
    kind: 'search',
    value: { nums: [3, 34, 4, 12, 5, 2], target: 9 },
    parse: parseSubset,
    format: v => `${v.nums.join(', ')} | ${v.target}`,
    random: (n, rnd) => ({ nums: Array.from({ length: rnd(3, 5) }, () => rnd(2, 12)), target: rnd(4, 11) }),
    presets: {
      'Impossible: 3, 5, 7 | 4': { nums: [3, 5, 7], target: 4 },
      'Whole set adds up: 2, 4, 6 | 12': { nums: [2, 4, 6], target: 12 },
      'Only small numbers fit: 8, 9, 10, 2, 3 | 5': { nums: [8, 9, 10, 2, 3], target: 5 },
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to compute it' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'chosen numbers' }],
  code: {
    cpp: `
bool subsetSum(const vector<int>& a, int target) {
  int n = a.size();
  vector<vector<bool>> ok(n + 1, vector<bool>(target + 1, false));
  ok[0][0] = true;                                          // @base
  for (int i = 1; i <= n; i++)                              // @item
    for (int s = 0; s <= target; s++) {                     // @cell
      ok[i][s] = ok[i - 1][s];                              // @skip
      if (a[i - 1] <= s)                                    // @fits
        ok[i][s] = ok[i][s] || ok[i - 1][s - a[i - 1]];     // @take
    }
  if (!ok[n][target]) return false;
  vector<int> used;                                         // @trace
  int s = target;
  for (int i = n; i >= 1; i--)
    if (!ok[i - 1][s]) { used.push_back(a[i - 1]); s -= a[i - 1]; }  // @chosen
  return true;                                              // @end
}`,
    py: `
def subset_sum(a, target):
    n = len(a)
    ok = [[False] * (target + 1) for _ in range(n + 1)]
    ok[0][0] = True                                         # @base
    for i in range(1, n + 1):                               # @item
        for s in range(target + 1):                         # @cell
            ok[i][s] = ok[i - 1][s]                         # @skip
            if a[i - 1] <= s:                               # @fits
                ok[i][s] = ok[i][s] or ok[i - 1][s - a[i - 1]]    # @take
    if not ok[n][target]:
        return False
    used, s = [], target                                    # @trace
    for i in range(n, 0, -1):
        if not ok[i - 1][s]:                                # @chosen
            used.append(a[i - 1]); s -= a[i - 1]
    return True                                             # @end`,
    js: `
function subsetSum(a, target) {
  const n = a.length;
  const ok = Array.from({ length: n + 1 }, () => new Array(target + 1).fill(false));
  ok[0][0] = true;                                          // @base
  for (let i = 1; i <= n; i++)                              // @item
    for (let s = 0; s <= target; s++) {                     // @cell
      ok[i][s] = ok[i - 1][s];                              // @skip
      if (a[i - 1] <= s)                                    // @fits
        ok[i][s] = ok[i][s] || ok[i - 1][s - a[i - 1]];     // @take
    }
  if (!ok[n][target]) return false;
  const used = [];                                          // @trace
  let s = target;
  for (let i = n; i >= 1; i--)
    if (!ok[i - 1][s]) { used.push(a[i - 1]); s -= a[i - 1]; }   // @chosen
  return true;                                              // @end
}`,
  },
  *run({ nums, target }) {
    const n = nums.length;
    const T = Array.from({ length: n + 1 }, () => Array(target + 1).fill(null));
    const show = v => (v === null ? null : v ? 'T' : 'F');
    const key = (r, c) => `${r},${c}`;
    const rowHead = ['no items', ...nums.map((x, i) => `item ${i + 1} (${x})`)];
    const colHead = Array.from({ length: target + 1 }, (_, s) => s);
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], chosen = [], vars = {} } = {}) => ({
      at, say,
      cells: T.map(row => row.map(show)),
      rowHead, colHead,
      mark: { cur: cur.map(p => key(...p)), cmp: cmp.map(p => key(...p)), path: path.map(p => key(...p)), done: done.map(p => key(...p)) },
      arrows,
      note: 'rows: numbers used so far; columns: the sum; T = that sum can be made',
      lists: [{ title: 'chosen numbers', items: chosen.map(i => ({ id: 'u' + i, label: String(nums[i]), cls: 'done' })) }],
      vars: { target, ...vars },
    });
    for (let s = 0; s <= target; s++) T[0][s] = s === 0;
    yield frame('base', `With no numbers, only the sum 0 can be made: T at 0, F everywhere else.`,
      { cur: Array.from({ length: target + 1 }, (_, s) => [0, s]) });
    for (let i = 1; i <= n; i++) {
      const x = nums[i - 1];
      for (let s = 0; s <= target; s++) {
        const skip = T[i - 1][s];
        if (x > s) {
          T[i][s] = skip;
          yield frame(['cell', 'skip'], `${x} is bigger than ${s}, so item ${i} cannot be used. Copy the cell above: ${show(skip)}.`,
            { cur: [[i, s]], cmp: [[i - 1, s]], arrows: [[i - 1, s, i, s]], vars: { item: i, value: x, sum: s } });
        } else {
          const take = T[i - 1][s - x];
          T[i][s] = skip || take;
          yield frame(['cell', 'fits', 'take'],
            `Can ${s} be made with items 1 to ${i}? Without item ${i} (${x}): ${show(skip)}. With it: ${s} - ${x} = ${s - x}, and the cell above at ${s - x} is ${show(take)}. Result: ${show(T[i][s])}.`,
            { cur: [[i, s]], cmp: [[i - 1, s], [i - 1, s - x]], arrows: [[i - 1, s, i, s], [i - 1, s - x, i, s]], vars: { item: i, value: x, sum: s } });
        }
      }
    }
    const ok = T[n][target];
    if (!ok) {
      yield frame('end', `No mix of these numbers adds to ${target}. The bottom-right cell is F.`, { done: [[n, target]], vars: { result: false, chosen: [] } });
      return;
    }
    // traceback: if the cell above is F, this item must be in the subset
    let i = n, s = target;
    const path = [[i, s]], used = [];
    yield frame('trace', `Trace back from the bottom-right T (${n} items, sum ${target}) to find one subset that works.`, { cur: [[i, s]], path: [...path] });
    while (i > 0) {
      if (!T[i - 1][s]) {
        used.push(i - 1);
        yield frame('chosen', `The cell above, (${i - 1}, ${s}), is F, so item ${i} (${nums[i - 1]}) must be in the subset. Move to sum ${s - nums[i - 1]}.`,
          { cur: [[i, s]], path: [...path], chosen: [...used] });
        s -= nums[i - 1];
      } else {
        yield frame('trace', `The cell above, (${i - 1}, ${s}), is T, so item ${i} is not needed. Move up.`,
          { cur: [[i, s]], path: [...path], chosen: [...used] });
      }
      i -= 1;
      path.push([i, s]);
    }
    const picked = used.map(k => nums[k]);
    yield frame('end', `Found a subset: ${picked.join(' + ')} = ${target}.`,
      { done: [[n, target]], path: [...path], chosen: [...used], vars: { result: true, chosen: picked } });
  },
  test({ nums, target }, frames) {
    let want = false;
    for (let m = 0; m < 1 << nums.length; m++) {
      let s = 0;
      nums.forEach((x, i) => { if (m >> i & 1) s += x; });
      if (s === target) want = true;
    }
    const last = frames[frames.length - 1].vars;
    if (last.result !== want) return `expected ${want}, got ${last.result}`;
    if (want && last.chosen.reduce((a, b) => a + b, 0) !== target) return `chosen numbers do not add to ${target}`;
  },
};
