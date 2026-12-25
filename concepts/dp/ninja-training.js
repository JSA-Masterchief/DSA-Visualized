// Ninja's training: each day you do one activity (run, swim or climb) and earn its points. The same activity may not
// be done on two days in a row. dp[day][a] is the most points for the days so far when that day uses activity a: its
// points plus the best total from the day before over the two other activities. The best finish is the top of the
// last row; a traceback walks back up the rows to read off the plan.
const ACT = ['run', 'swim', 'climb'];

export default {
  viz: 'grid',
  input: {
    kind: 'grid',
    value: [[10, 40, 70], [20, 50, 80], [30, 60, 90]],
    parse(text) {
      const days = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
      if (days.length > 6) throw new Error('Use at most 6 days.');
      if (days.some(d => d.length !== 3 || d.some(x => !Number.isFinite(x) || x < 0)))
        throw new Error('Give each day three points, one per activity, with days separated by /. Example: 10 40 70 / 20 50 80');
      return days;
    },
    format: v => v.map(r => r.join(' ')).join(' / '),
    random(n, rnd) {
      return Array.from({ length: rnd(2, 4) }, () => [rnd(1, 50), rnd(1, 50), rnd(1, 50)]);
    },
    presets: {
      'Classic: 10 40 70 / 20 50 80 / 30 60 90': [[10, 40, 70], [20, 50, 80], [30, 60, 90]],
      'Cannot repeat the best one: 5 1 1 / 5 1 1 / 5 1 1': [[5, 1, 1], [5, 1, 1], [5, 1, 1]],
      'One day, take the best: 3 8 4': [[3, 8, 4]],
    },
  },
  legend: [{ cls: 'cur', label: 'being filled' }, { cls: 'cmp', label: 'other activities, read from the day before' }, { cls: 'path', label: 'plan (traceback)' }, { cls: 'done', label: 'best total' }],
  code: {
    cpp: `
int ninjaTraining(const vector<vector<int>>& points) {
  int n = points.size();
  vector<vector<int>> dp(n, vector<int>(3, 0));                     // @table
  for (int a = 0; a < 3; a++) dp[0][a] = points[0][a];              // @first
  for (int day = 1; day < n; day++)                                 // @day
    for (int a = 0; a < 3; a++) {                                   // @cell
      int best = 0;                                                 // @best
      for (int b = 0; b < 3; b++)
        if (b != a) best = max(best, dp[day - 1][b]);
      dp[day][a] = points[day][a] + best;                           // @take
    }
  int a = max_element(dp[n - 1].begin(), dp[n - 1].end()) - dp[n - 1].begin();   // @trace
  int top = dp[n - 1][a];
  vector<int> plan(n);
  for (int day = n - 1; day >= 0; day--) {                          // @walk
    plan[day] = a;
    if (day == 0) break;
    int prev = -1;
    for (int b = 0; b < 3; b++)
      if (b != a && (prev < 0 || dp[day - 1][b] > dp[day - 1][prev])) prev = b;
    a = prev;
  }
  return top;                                                       // @end
}`,
    py: `
def ninja_training(points):
    n = len(points)
    dp = [[0] * 3 for _ in range(n)]                                # @table
    for a in range(3):
        dp[0][a] = points[0][a]                                     # @first
    for day in range(1, n):                                         # @day
        for a in range(3):                                          # @cell
            best = max(dp[day - 1][b] for b in range(3) if b != a)  # @best
            dp[day][a] = points[day][a] + best                      # @take
    a = max(range(3), key=lambda k: dp[n - 1][k])                   # @trace
    top = dp[n - 1][a]
    plan = [0] * n
    for day in range(n - 1, -1, -1):                                # @walk
        plan[day] = a
        if day == 0:
            break
        a = max((b for b in range(3) if b != a), key=lambda k: dp[day - 1][k])
    return top                                                      # @end`,
    js: `
function ninjaTraining(points) {
  const n = points.length;
  const dp = Array.from({ length: n }, () => [0, 0, 0]);            // @table
  for (let a = 0; a < 3; a++) dp[0][a] = points[0][a];              // @first
  for (let day = 1; day < n; day++)                                 // @day
    for (let a = 0; a < 3; a++) {                                   // @cell
      let best = 0;                                                 // @best
      for (let b = 0; b < 3; b++)
        if (b !== a) best = Math.max(best, dp[day - 1][b]);
      dp[day][a] = points[day][a] + best;                           // @take
    }
  let a = 0;                                                        // @trace
  for (let b = 1; b < 3; b++) if (dp[n - 1][b] > dp[n - 1][a]) a = b;
  const top = dp[n - 1][a];
  const plan = new Array(n);
  for (let day = n - 1; day >= 0; day--) {                          // @walk
    plan[day] = a;
    if (day === 0) break;
    let prev = -1;
    for (let b = 0; b < 3; b++)
      if (b !== a && (prev < 0 || dp[day - 1][b] > dp[day - 1][prev])) prev = b;
    a = prev;
  }
  return top;                                                       // @end
}`,
  },
  *run(points) {
    const n = points.length;
    const dp = Array.from({ length: n }, () => [null, null, null]);
    const k = (r, c) => `${r},${c}`;
    const rowHead = points.map((_, d) => `day ${d + 1}`);
    const frame = (at, say, { cur = [], cmp = [], done = [], path = [], arrows = [], vars = {} } = {}) => ({
      at, say,
      cells: dp.map(r => r.slice()),
      rowHead, colHead: ACT,
      mark: { cur: cur.map(p => k(...p)), cmp: cmp.map(p => k(...p)), done: [...done, ...path].map(p => k(...p)), path: path.map(p => k(...p)) },
      arrows,
      note: 'most points so far, if this day uses this activity',
      vars: { ...vars },
    });
    yield frame('table', 'Each row is a day and each column is an activity. A cell is the most points you can earn up to that day, if you do that activity on that day.');
    for (let a = 0; a < 3; a++) dp[0][a] = points[0][a];
    yield frame('first', `Day 1 has no earlier day, so each cell is just its points: ${points[0].join(', ')}.`, { cur: [[0, 0], [0, 1], [0, 2]], vars: { day: 1 } });
    for (let d = 1; d < n; d++) {
      for (let a = 0; a < 3; a++) {
        const others = [0, 1, 2].filter(b => b !== a);
        let pick = others[0];
        for (const b of others) if (dp[d - 1][b] > dp[d - 1][pick]) pick = b;
        const best = dp[d - 1][pick], gain = points[d][a], total = gain + best;
        yield frame('best', `Day ${d + 1} ${ACT[a]}: the best day ${d} without ${ACT[a]} is ${ACT[pick]}, with ${best} points. Compare: ${others.map(b => `${ACT[b]} ${dp[d - 1][b]}`).join(', ')}.`,
          { cur: [[d, a]], cmp: others.map(b => [d - 1, b]), arrows: others.map(b => [d - 1, b, d, a]), vars: { day: d + 1, activity: ACT[a], 'best before': best } });
        dp[d][a] = total;
        yield frame('take', `Day ${d + 1} ${ACT[a]}: ${gain} + ${best} = ${total}.`, { cur: [[d, a]], vars: { day: d + 1, activity: ACT[a], total } });
      }
    }
    // traceback: start from the best finish on the last day, then step back to the best other activity each day
    let a = 0;
    for (let b = 1; b < 3; b++) if (dp[n - 1][b] > dp[n - 1][a]) a = b;
    const top = dp[n - 1][a];
    const path = [[n - 1, a]], plan = new Array(n);
    yield frame('trace', `The best finish is ${ACT[a]} on day ${n}, with ${top} points. Trace back from there.`, { cur: [[n - 1, a]], path: [...path], vars: { day: n, activity: ACT[a] } });
    for (let d = n - 1; d >= 0; d--) {
      plan[d] = a;
      if (d === 0) {
        yield frame('walk', `Day 1 is ${ACT[a]}. The plan is complete.`, { cur: [[0, a]], path: [...path], vars: { day: 1, activity: ACT[a] } });
        break;
      }
      const others = [0, 1, 2].filter(b => b !== a);
      let pick = others[0];
      for (const b of others) if (dp[d - 1][b] > dp[d - 1][pick]) pick = b;
      path.push([d - 1, pick]);
      yield frame('walk', `Day ${d + 1} is ${ACT[a]}, so day ${d} must be ${ACT[pick]} (${dp[d - 1][pick]} points, the best that is not ${ACT[a]}).`,
        { cur: [[d - 1, pick]], path: [...path], vars: { day: d, activity: ACT[pick] } });
      a = pick;
    }
    yield frame('end', `Most points: ${top}. Plan: ${plan.map((x, d) => `day ${d + 1} ${ACT[x]}`).join(', ')}.`,
      { done: [[n - 1, plan[n - 1]]], path: [...path], vars: { result: top, plan: plan.map(x => ACT[x]).join(', ') } });
  },
  test(points, frames) {
    const n = points.length;
    let best = -Infinity;
    const rec = (d, prev, sum) => {
      if (d === n) { best = Math.max(best, sum); return; }
      for (let a = 0; a < 3; a++) if (a !== prev) rec(d + 1, a, sum + points[d][a]);
    };
    rec(0, -1, 0);
    const got = frames[frames.length - 1].vars.result;
    if (got !== best) return `expected ${best}, got ${got}`;
  },
};
