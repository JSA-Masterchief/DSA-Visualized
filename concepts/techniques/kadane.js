// Kadane's algorithm: the largest sum of a contiguous run. Walk the values once, keeping the sum of the run that
// ends here. If that running sum is negative it can only hurt what comes next, so start a new run. Keep the best
// running sum seen so far, and the run that produced it.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [-2, 1, -3, 4, -1, 2, 1, -5, 4], size: [1, 12], range: [-9, 9],
    presets: {
      'Every value negative': [-3, -1, -4],
      'Restart in the middle': [5, -9, 6, -2, 3],
      'Whole array is the answer': [2, 3, -1, 4],
    },
  },
  legend: [{ cls: 'cmp', label: 'the current run' }, { cls: 'win', label: 'best run so far' }],
  code: {
    cpp: `
int maxSubarray(const vector<int>& a) {
  int cur = a[0], best = a[0];                       // @init
  int start = 0, bestL = 0, bestR = 0;
  for (int i = 1; i < (int)a.size(); i++) {
    if (cur < 0) { cur = a[i]; start = i; }          // @restart
    else cur += a[i];                                // @extend
    if (cur > best) {                                // @check
      best = cur; bestL = start; bestR = i;          // @best
    }
  }
  return best;                                       // @end
}`,
    py: `
def max_subarray(a):
    cur = best = a[0]                                # @init
    start = best_l = best_r = 0
    for i in range(1, len(a)):
        if cur < 0:                                  # @restart
            cur = a[i]
            start = i
        else:                                        # @extend
            cur += a[i]
        if cur > best:                               # @check
            best, best_l, best_r = cur, start, i     # @best
    return best                                      # @end`,
    js: `
function maxSubarray(a) {
  let cur = a[0], best = a[0];                       // @init
  let start = 0, bestL = 0, bestR = 0;
  for (let i = 1; i < a.length; i++) {
    if (cur < 0) { cur = a[i]; start = i; }          // @restart
    else cur += a[i];                                // @extend
    if (cur > best) {                                // @check
      best = cur; bestL = start; bestR = i;          // @best
    }
  }
  return best;                                       // @end
}`,
  },
  *run(a) {
    let cur = a[0], best = a[0], start = 0, bestL = 0, bestR = 0;
    const f = (at, say, { i = 0, vars = {} } = {}) => ({
      at, say, cells: a,
      win: bestR >= bestL ? [bestL, bestR] : undefined,
      ptr: { i },
      mark: { cmp: Array.from({ length: i - start + 1 }, (_, k) => start + k) },
      note: `best ${best} (indices ${bestL} to ${bestR})`,
      vars: { cur, best, start, i, ...vars },
    });
    yield f('init', `Start with the first value: the running sum and the best are both ${a[0]}.`, { i: 0 });
    for (let i = 1; i < a.length; i++) {
      if (cur < 0) {
        const dropped = cur;
        start = i; cur = a[i];
        yield f('restart', `The running sum ${dropped} is negative, so it would only drag the next values down. Start a new run at index ${i}.`, { i });
      } else {
        const before = cur;
        cur += a[i];
        yield f('extend', `The running sum ${before} is not negative, so keep it: ${before} + ${a[i]} = ${cur}.`, { i });
      }
      if (cur > best) {
        const oldBest = best;
        best = cur; bestL = start; bestR = i;
        yield f('best', `${cur} beats the best ${oldBest}. The best run is now indices ${bestL} to ${bestR}.`, { i, vars: { cur, best } });
      }
    }
    yield f('end', `The largest sum is ${best}, from index ${bestL} to ${bestR}.`, { i: a.length - 1, vars: { answer: best } });
  },
  test(a, frames) {
    let want = -Infinity;
    for (let i = 0; i < a.length; i++) { let s = 0; for (let j = i; j < a.length; j++) { s += a[j]; want = Math.max(want, s); } }
    const last = frames[frames.length - 1];
    if (last.vars.answer !== want) return `expected ${want}, got ${last.vars.answer}`;
  },
};
