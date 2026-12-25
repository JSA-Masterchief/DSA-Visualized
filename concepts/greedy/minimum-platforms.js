// Minimum platforms: trains arrive and leave at known times, and each train needs a platform while it is in the
// station. Sort the arrival times and the departure times separately. Walk both lists with two pointers: when the next
// arrival comes before (or at the same time as) the next departure, a platform is taken; otherwise a train has left and
// a platform is freed. The most platforms in use at any moment is the answer.
const parse = text => {
  const [a = '', d = ''] = text.split('|');
  const toList = s => s.split(/[\s,]+/).filter(Boolean).map(Number);
  const arr = toList(a).sort((x, y) => x - y), dep = toList(d).sort((x, y) => x - y);
  if (!arr.length || !dep.length) throw new Error('Write the arrival times, then | and the departure times, like 900, 940 | 910, 1200.');
  if (arr.length !== dep.length) throw new Error('Give one departure for each arrival: both lists need the same length.');
  if (arr.length > 12) throw new Error('Keep it to 12 trains or fewer.');
  if ([...arr, ...dep].some(x => !Number.isInteger(x) || x < 0)) throw new Error('Use whole-number times, like 900 for 9:00.');
  if (arr.some((x, k) => x > dep[k])) throw new Error('A train cannot leave before it arrives. Check the times.');
  return { arr, dep };
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: { arr: [900, 940, 950, 1100, 1500, 1800], dep: [910, 1200, 1120, 1130, 1900, 2000] },
    parse,
    format: v => `${v.arr.join(', ')} | ${v.dep.join(', ')}`,
    random: (n, rnd) => {
      const pairs = Array.from({ length: n }, () => { const a = rnd(0, 500); return [a, a + rnd(1, 200)]; });
      const sortNum = xs => xs.sort((x, y) => x - y);
      return { arr: sortNum(pairs.map(p => p[0])), dep: sortNum(pairs.map(p => p[1])) };
    },
    presets: {
      'Every train overlaps': { arr: [100, 110, 120], dep: [300, 310, 320] },
      'One after another (1 platform)': { arr: [100, 400, 700], dep: [200, 500, 800] },
      'Same minute: one leaves as one arrives': { arr: [900, 1000], dep: [1000, 1100] },
    },
  },
  legend: [
    { cls: 'cur', label: 'the next event' },
    { cls: 'visited', label: 'already happened' },
    { cls: 'done', label: 'most platforms at once' },
  ],
  code: {
    cpp: `
int minPlatforms(vector<int> arr, vector<int> dep) {
  sort(arr.begin(), arr.end());                        // @sort
  sort(dep.begin(), dep.end());
  int i = 0, j = 0, platforms = 0, best = 0;           // @init
  while (i < (int)arr.size()) {                        // @loop
    if (arr[i] <= dep[j]) {                            // @arrive
      platforms++;
      best = max(best, platforms);
      i++;
    } else {                                           // @leave
      platforms--;
      j++;
    }
  }
  return best;                                         // @end
}`,
    py: `
def min_platforms(arr, dep):
    arr, dep = sorted(arr), sorted(dep)                # @sort
    i = j = platforms = best = 0                       # @init
    while i < len(arr):                                # @loop
        if arr[i] <= dep[j]:                           # @arrive
            platforms += 1
            best = max(best, platforms)
            i += 1
        else:                                          # @leave
            platforms -= 1
            j += 1
    return best                                        # @end`,
    js: `
function minPlatforms(arr, dep) {
  arr = [...arr].sort((x, y) => x - y);                // @sort
  dep = [...dep].sort((x, y) => x - y);
  let i = 0, j = 0, platforms = 0, best = 0;           // @init
  while (i < arr.length) {                             // @loop
    if (arr[i] <= dep[j]) {                            // @arrive
      platforms++;
      best = Math.max(best, platforms);
      i++;
    } else {                                           // @leave
      platforms--;
      j++;
    }
  }
  return best;                                         // @end
}`,
  },
  *run({ arr, dep }) {
    const n = arr.length;
    let i = 0, j = 0, platforms = 0, best = 0;
    const f = (at, say, vars = {}) => ({
      at, say,
      cells: arr.slice(),
      mark: {
        visited: arr.map((_, k) => k).filter(k => k < i),
        cur: i < n ? [i] : [],
        done: best > 0 && at === 'end' ? arr.map((_, k) => k) : [],
      },
      ptr: i < n ? { i } : {},
      rows: [{
        label: 'departures',
        cells: dep.slice(),
        mark: { visited: dep.map((_, k) => k).filter(k => k < j), cur: j < n ? [j] : [] },
        ptr: j < n ? { j } : {},
      }],
      note: `${platforms} in use · most so far ${best}`,
      vars: { platforms, most: best, ...vars },
    });
    yield f('init', `Arrivals and departures are each sorted. Nothing has happened yet: 0 platforms in use.`);
    while (i < n) {
      if (arr[i] <= dep[j]) {
        platforms++;
        best = Math.max(best, platforms);
        yield f('arrive', `Train arriving at ${arr[i]} comes before the next departure at ${dep[j]}, so it takes a platform. In use: ${platforms}.`, { answer: best });
        i++;
      } else {
        platforms--;
        yield f('leave', `Train leaving at ${dep[j]} is before the next arrival at ${arr[i]}, so its platform is free. In use: ${platforms}.`, { answer: best });
        j++;
      }
    }
    yield f('end', `All trains have arrived. The most platforms in use at once was ${best}.`, { answer: best });
  },
  test({ arr, dep }, frames) {
    let want = 0;
    for (const t of arr) {
      const here = arr.filter(a => a <= t).length - dep.filter(d => d < t).length;
      want = Math.max(want, here);
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
