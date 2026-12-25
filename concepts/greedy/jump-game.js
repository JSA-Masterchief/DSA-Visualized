// Jump game: each cell says how far you may jump from it. Walk forward and keep the furthest index you can reach so
// far. Any index you reach can also be reached from the start, so the greedy question is only "does the reach
// ever get as far as the last index, without the walk stopping first?"
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [2, 3, 1, 1, 0, 3, 1, 0, 1, 2], size: [1, 15], range: [0, 5],
    presets: {
      'Stuck at a zero': [3, 2, 1, 0, 4],
      'Zeros block the way': [1, 0, 1, 0],
      'Only one cell': [0],
    },
  },
  legend: [
    { cls: 'cur', label: 'standing here now' },
    { cls: 'frontier', label: 'within the furthest reach' },
    { cls: 'visited', label: 'already walked past' },
    { cls: 'dim', label: 'beyond the reach' },
    { cls: 'done', label: 'last index reached' },
    { cls: 'bad', label: 'cannot be reached' },
  ],
  code: {
    cpp: `
bool canJump(const vector<int>& a) {                 // @start
  int n = a.size(), far = 0;                         // @init
  for (int i = 0; i <= far; i++) {                   // @scan
    far = max(far, i + a[i]);                        // @reach
    if (far >= n - 1) return true;                   // @done
  }
  return false;                                      // @stuck
}`,
    py: `
def can_jump(a):                                     # @start
    n, far = len(a), 0                               # @init
    i = 0
    while i <= far:                                  # @scan
        far = max(far, i + a[i])                     # @reach
        if far >= n - 1:                             # @done
            return True
        i += 1
    return False                                     # @stuck`,
    js: `
function canJump(a) {                                // @start
  const n = a.length;
  let far = 0;                                       // @init
  for (let i = 0; i <= far; i++) {                   // @scan
    far = Math.max(far, i + a[i]);                   // @reach
    if (far >= n - 1) return true;                   // @done
  }
  return false;                                      // @stuck
}`,
  },
  *run(a) {
    const n = a.length;
    let far = 0;
    const f = (at, say, i, { result = '-', bad = false } = {}) => {
      const mark = { visited: [], frontier: [], dim: [], cur: [], bad: [], done: [] };
      for (let k = 0; k < n; k++) {
        if (k < i) mark.visited.push(k);
        else if (k === i) (bad ? mark.bad : mark.cur).push(k);
        else if (k <= far) mark.frontier.push(k);
        else mark.dim.push(k);
      }
      if (result === true) mark.done.push(n - 1);
      return {
        at, say,
        cells: a.slice(),
        mark,
        ptr: { i: Math.min(i, n - 1), far: Math.min(far, n - 1) },
        note: `furthest reach ${far}`,
        vars: { i, far, reachable: result },
      };
    };
    yield f('init', `Start at index 0. The furthest index reachable so far is ${far}.`, 0);
    let i = 0;
    while (i <= far) {
      yield f('scan', `Index ${i} has value ${a[i]}, so from here you can reach index ${i + a[i]}.`, i);
      far = Math.max(far, i + a[i]);
      if (far >= n - 1) {
        yield f('done', `From index ${i} the reach is ${far}, which covers the last index ${n - 1}. The answer is yes.`, i, { result: true });
        return;
      }
      i++;
    }
    yield f('stuck', `Index ${i} is past the furthest reach ${far}, so the walk cannot get there. The answer is no.`, i, { result: false, bad: true });
  },
  test(a, frames) {
    const reach = new Set([0]);
    for (let k = 0; k < a.length; k++) if (reach.has(k)) for (let j = k + 1; j <= Math.min(a.length - 1, k + a[k]); j++) reach.add(j);
    const want = reach.has(a.length - 1);
    const got = frames[frames.length - 1].vars.reachable;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
