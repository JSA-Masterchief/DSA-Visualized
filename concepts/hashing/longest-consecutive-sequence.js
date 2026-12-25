// Longest consecutive sequence with a hash set. Put every number in a set, so "is x+1 here?" costs one step. Then
// count a run only from its start: a number x whose x-1 is in the set is inside someone else's run, so skipping it
// keeps each number counted once. Every number is visited a constant number of times, so the whole pass is linear.

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [100, 4, 200, 1, 3, 2], size: [1, 12], range: [0, 30],
    random(n, rnd) {
      const out = [];
      let start = rnd(0, 20);
      for (let len = rnd(2, 4); len > 0; len--) out.push(start++);
      while (out.length < Math.min(Math.max(n, 3), 10)) out.push(rnd(0, 30));
      return out.sort(() => Math.random() - 0.5);
    },
    presets: {
      'One long run, shuffled': [5, 3, 8, 1, 7, 2, 6, 4],
      'No neighbours (every number starts a run)': [10, 30, 50, 70],
      'Duplicates count once': [2, 2, 2, 3, 1, 1],
    },
  },
  legend: [
    { cls: 'cur', label: 'number being checked' },
    { cls: 'frontier', label: 'run being counted' },
    { cls: 'done', label: 'finished run' },
    { cls: 'dim', label: 'not a start (skipped)' },
  ],
  code: {
    cpp: `
int longestConsecutive(const vector<int>& nums) {
  unordered_set<int> s(nums.begin(), nums.end());   // every value once, O(1) lookups  // @init
  int best = 0;
  for (int x : s) {
    if (s.count(x - 1)) {                           // @check
      continue;                                     // @skip
    }
    int y = x;                                      // @start
    while (s.count(y + 1)) y++;                     // @grow
    best = max(best, y - x + 1);                    // @record
  }
  return best;                                      // @end
}`,
    py: `
def longest_consecutive(nums):
    s = set(nums)                                   # every value once, O(1) lookups  # @init
    best = 0
    for x in s:
        if x - 1 in s:                              # @check
            continue                                # @skip
        y = x                                       # @start
        while y + 1 in s:                           # @grow
            y += 1
        best = max(best, y - x + 1)                 # @record
    return best                                     # @end`,
    js: `
function longestConsecutive(nums) {
  const set = new Set(nums);                        // every value once, O(1) lookups  // @init
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) {                           // @check
      continue;                                     // @skip
    }
    let y = x;                                      // @start
    while (set.has(y + 1)) y++;                     // @grow
    best = Math.max(best, y - x + 1);               // @record
  }
  return best;                                      // @end
}`,
  },
  *run(nums) {
    const vals = [...new Set(nums)];
    const status = new Map();          // value -> chip class once it is settled: 'dim' or 'done'
    const idxOf = v => nums.indexOf(v);
    let best = 0, bestRun = [], run = [];
    let showDone = [];
    const frame = (at, say, { cur = null, vars = {} } = {}) => {
      const idx = cur === null ? null : idxOf(cur);
      return {
        at, say,
        cells: nums.slice(),
        ptr: idx === null ? {} : { i: idx },
        mark: { cur: idx === null ? [] : [idx], done: showDone.map(idxOf) },
        lists: [
          { title: 'hash set (each value once)', items: vals.map(v => ({ id: v, label: String(v), cls: v === cur ? 'cur' : (status.get(v) || '') })) },
          { title: 'run being counted (upward from its start)', items: run.map(v => ({ id: v, label: String(v), cls: 'frontier' })) },
        ],
        vars: { x: cur ?? '-', run: run.length, best, ...vars },
      };
    };
    yield frame(['init'], `Put the ${vals.length} distinct number${vals.length > 1 ? 's' : ''} in a hash set. Now "is x + 1 here?" takes one step.`);
    for (const x of vals) {
      if (vals.includes(x - 1)) {
        if (status.get(x) !== 'done') status.set(x, 'dim');
        yield frame(['check', 'skip'], `${x - 1} is in the set, so ${x} is inside a run that starts lower. Skip it.`, { cur: x });
        continue;
      }
      run = [x];
      yield frame(['check', 'start'], `${x - 1} is not in the set, so ${x} is the start of a run. Count upward from ${x}.`, { cur: x });
      let y = x;
      while (vals.includes(y + 1)) {
        y++;
        run.push(y);
        yield frame(['grow'], `${y} is in the set, so the run grows to ${run.join(', ')}: length ${run.length}.`, { cur: y });
      }
      const improved = run.length > best;
      if (improved) { best = run.length; bestRun = [...run]; }
      yield frame(['record'], `${y + 1} is not in the set, so the run stops at ${y}. Length ${run.length}${improved ? ': a new longest run.' : '.'}`, { cur: x });
      for (const v of run) status.set(v, 'done');
      run = [];
    }
    run = [...bestRun]; showDone = bestRun;
    yield frame(['end'], `Longest run: ${best}${bestRun.length ? ` (${bestRun.join(', ')})` : ''}. Each number was counted at most twice.`);
  },
  test(nums, frames) {
    const s = [...new Set(nums)].sort((a, b) => a - b);
    let want = 0;
    for (let i = 0; i < s.length; i++) {
      let len = 1;
      while (i + len < s.length && s[i + len] === s[i] + len) len++;
      want = Math.max(want, len);
    }
    const got = frames[frames.length - 1].vars.best;
    if (got !== want) return `longest run ${got}, expected ${want}`;
  },
};
