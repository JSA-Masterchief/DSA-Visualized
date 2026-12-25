// House robber: houses sit in a row, and two neighbours cannot both be robbed. dp[i] is the most money from the first
// i houses. House i is either skipped (dp[i-1]) or robbed, which adds its money to the best from two houses back
// (dp[i-2]). One row is enough, because each cell only reads the two cells before it.
const parseHouses = text => {
  const h = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!h.length) throw new Error('Type the money in each house, like 2, 7, 9, 3, 1.');
  if (h.some(x => !Number.isInteger(x) || x < 1)) throw new Error('Each house holds a whole number of at least 1, like 2, 7, 9.');
  if (h.length > 12) throw new Error('Use at most 12 houses so the row stays readable.');
  return h;
};

export default {
  viz: 'grid',
  input: {
    kind: 'array',
    value: [2, 7, 9, 3, 1],
    parse: parseHouses,
    format: v => v.join(', '),
    random: (n, rnd) => Array.from({ length: rnd(3, 7) }, () => rnd(1, 9)),
    presets: {
      'Skip the middle pair: 2, 1, 1, 2': [2, 1, 1, 2],
      'Every house equal: 4, 4, 4, 4, 4': [4, 4, 4, 4, 4],
      'One house: 9': [9],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'read to decide' }, { cls: 'path', label: 'traceback path' }, { cls: 'done', label: 'best total and robbed houses' }],
  code: {
    cpp: `
int rob(const vector<int>& h) {
  int n = h.size();
  vector<int> dp(n + 1, 0);                             // @init
  dp[1] = h[0];                                         // @base
  for (int i = 2; i <= n; i++)                          // @house
    dp[i] = max(dp[i - 1],                              // @skip
                dp[i - 2] + h[i - 1]);                  // @rob
  vector<int> robbed;                                   // @trace
  for (int i = n; i >= 1; ) {
    if (dp[i] != dp[i - 1]) { robbed.push_back(i); i -= 2; }   // @chosen
    else i--;                                           // @skipped
  }
  return dp[n];                                         // @end
}`,
    py: `
def rob(h):
    n = len(h)
    dp = [0] * (n + 1)                                  # @init
    dp[1] = h[0]                                        # @base
    for i in range(2, n + 1):                           # @house
        dp[i] = max(dp[i - 1],                          # @skip
                    dp[i - 2] + h[i - 1])               # @rob
    robbed, i = [], n                                   # @trace
    while i >= 1:
        if dp[i] != dp[i - 1]:                          # @chosen
            robbed.append(i); i -= 2
        else:
            i -= 1                                      # @skipped
    return dp[n]                                        # @end`,
    js: `
function rob(h) {
  const n = h.length;
  const dp = new Array(n + 1).fill(0);                  // @init
  dp[1] = h[0];                                         // @base
  for (let i = 2; i <= n; i++)                          // @house
    dp[i] = Math.max(dp[i - 1],                         // @skip
                     dp[i - 2] + h[i - 1]);             // @rob
  const robbed = [];                                    // @trace
  for (let i = n; i >= 1; ) {
    if (dp[i] !== dp[i - 1]) { robbed.push(i); i -= 2; }      // @chosen
    else i--;                                           // @skipped
  }
  return dp[n];                                         // @end
}`,
  },
  *run(h) {
    const n = h.length;
    const dp = Array(n + 1).fill(null);
    dp[0] = 0;
    const key = i => `0,${i}`;
    const colHead = ['-', ...h.map(v => '$' + v)];
    const frame = (at, say, { cur = [], cmp = [], path = [], done = [], arrows = [], robbed = [], vars = {} } = {}) => ({
      at, say,
      cells: [dp.slice()],
      rowHead: ['best'],
      colHead,
      mark: { cur: cur.map(key), cmp: cmp.map(key), path: path.map(key), done: done.map(key) },
      arrows: arrows.map(([a, b]) => [0, a, 0, b]),
      note: 'columns: money in each house; cells: best total from the first i houses',
      lists: [{ title: 'robbed', items: robbed.map(i => ({ id: 'h' + i, label: `house ${i}`, cls: 'done' })) }],
      vars: { ...vars },
    });
    yield frame('base', `Houses 1 to ${n}. With no houses there is no money: dp[0] = 0.`, { cur: [0] });
    dp[1] = h[0];
    yield frame('base', `House 1 holds $${h[0]}. With one house, rob it: dp[1] = ${h[0]}.`, { cur: [1], vars: { house: 1, money: h[0] } });
    for (let i = 2; i <= n; i++) {
      const skip = dp[i - 1], rob = dp[i - 2] + h[i - 1], best = Math.max(skip, rob);
      dp[i] = best;
      yield frame(rob > skip ? ['house', 'rob'] : ['house', 'skip'],
        `House ${i} holds $${h[i - 1]}. Rob it: dp[${i - 2}] + ${h[i - 1]} = ${dp[i - 2]} + ${h[i - 1]} = ${rob}. Skip it: dp[${i - 1}] = ${skip}. ${rob > skip ? 'Robbing wins' : 'Skipping wins'}: dp[${i}] = ${best}.`,
        { cur: [i], cmp: [i - 1, i - 2], arrows: [[i - 2, i], [i - 1, i]], vars: { house: i, money: h[i - 1], rob, skip } });
    }
    // traceback: a change in value from the cell before means that house was robbed
    const robbed = [];
    const path = [n];
    let i = n;
    yield frame('trace', `Trace back from dp[${n}] = ${dp[n]} to find the robbed houses.`, { cur: [n], path: [...path], robbed: [...robbed] });
    while (i >= 1) {
      if (dp[i] !== dp[i - 1]) {
        robbed.push(i);
        yield frame('chosen', i >= 2
          ? `dp[${i}] = ${dp[i]} is not dp[${i - 1}] = ${dp[i - 1]}, so house ${i} was robbed. Jump two houses back to dp[${i - 2}].`
          : `House 1 was robbed. The trace ends here.`,
          { cur: [i], path: [...path], robbed: [...robbed] });
        i -= 2;
      } else {
        yield frame('skipped', `dp[${i}] = dp[${i - 1}] = ${dp[i]}, so house ${i} was skipped. Step back one house.`,
          { cur: [i], path: [...path], robbed: [...robbed] });
        i -= 1;
      }
      path.push(Math.max(i, 0));
    }
    const sorted = [...robbed].sort((a, b) => a - b);
    yield frame('end', `Best total is $${dp[n]}. Robbed houses: ${sorted.join(', ')}.`,
      { done: [n], path: [...path], robbed: sorted, vars: { result: dp[n], robbed: sorted } });
  },
  test(h, frames) {
    let p2 = 0, p1 = 0;
    for (const x of h) { const cur = Math.max(p1, p2 + x); p2 = p1; p1 = cur; }
    const last = frames[frames.length - 1].vars;
    if (last.result !== p1) return `expected ${p1}, got ${last.result}`;
    const r = [...last.robbed].sort((a, b) => a - b);
    for (let k = 1; k < r.length; k++) if (r[k] - r[k - 1] < 2) return `houses ${r[k - 1]} and ${r[k]} are neighbours`;
    const sum = r.reduce((s, i) => s + h[i - 1], 0);
    if (sum !== p1) return `robbed houses add to ${sum}, not ${p1}`;
  },
};
