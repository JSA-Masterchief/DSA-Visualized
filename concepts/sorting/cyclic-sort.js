// Cyclic sort: when the values are 1..n, value v belongs at index v - 1. Walk the array and keep swapping the value at
// the current slot into its home slot until the slot holds a value that is already home (or a duplicate of it). Then
// move on. Every value is moved home at most once, so the whole thing is O(n). Afterwards, a slot that does not hold
// its own number tells you a missing number (the slot's number) and a duplicate (the value in it).
const labelOf = i => String(i + 1);

export default {
  viz: 'bars',
  input: {
    kind: 'array', value: [4, 3, 2, 7, 8, 2, 3, 1], size: [2, 12], range: [1, 12],
    parse: text => {
      const a = text.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!a.length || a.some(x => !Number.isFinite(x))) throw new Error('Use numbers separated by commas, like 4, 3, 2, 7, 8, 2, 3, 1.');
      if (a.length < 2 || a.length > 12) throw new Error('Use 2 to 12 numbers.');
      const out = a.find(x => !Number.isInteger(x) || x < 1 || x > a.length);
      if (out !== undefined) throw new Error(`Every number must be a whole number from 1 to ${a.length}, the count of numbers. ${out} is outside that.`);
      return a;
    },
    random: (n, rnd) => Array.from({ length: Math.max(2, n) }, () => rnd(1, Math.max(2, n))),
    presets: {
      'Already in place (no swaps)': [1, 2, 3, 4, 5],
      'Every value the same': [2, 2, 2, 2],
      'One gap and one duplicate at the end': [1, 2, 3, 4, 4],
    },
  },
  legend: [
    { cls: 'cur', label: 'value being placed' },
    { cls: 'cmp', label: 'value in its home slot' },
    { cls: 'swap', label: 'moving home' },
    { cls: 'done', label: 'in its own slot' },
    { cls: 'bad', label: 'duplicate or missing' },
  ],
  code: {
    cpp: `
pair<vector<int>, vector<int>> cyclicSort(vector<int> a) {   // values are in 1..n
  int n = a.size(), i = 0;                                   // @init
  while (i < n) {                                            // @loop
    int home = a[i] - 1;                                     // @home
    if (a[i] != a[home])                                     // @check
      swap(a[i], a[home]);                                   // @swap
    else
      i++;                                                   // @next
  }
  vector<int> missing, duplicates;
  for (int k = 0; k < n; k++)                                // @scan
    if (a[k] != k + 1) {                                     // @misplaced
      missing.push_back(k + 1);
      duplicates.push_back(a[k]);
    }
  return {missing, duplicates};                              // @end
}`,
    py: `
# Each value is moved home at most once, so the walk is O(n) even though it swaps.
def cyclic_sort(a):                                          # values are in 1..n
    n, i = len(a), 0                                         # @init
    while i < n:                                             # @loop
        home = a[i] - 1                                      # @home
        if a[i] != a[home]:                                  # @check
            a[i], a[home] = a[home], a[i]                    # @swap
        else:
            i += 1                                           # @next
    missing, duplicates = [], []
    for k in range(n):                                       # @scan
        if a[k] != k + 1:                                    # @misplaced
            missing.append(k + 1)
            duplicates.append(a[k])
    return missing, duplicates                               # @end`,
    js: `
function cyclicSort(a) {                                     // values are in 1..n
  const n = a.length;
  let i = 0;                                                 // @init
  while (i < n) {                                            // @loop
    const home = a[i] - 1;                                   // @home
    if (a[i] !== a[home])                                    // @check
      [a[i], a[home]] = [a[home], a[i]];                     // @swap
    else
      i++;                                                   // @next
  }
  const missing = [], duplicates = [];
  for (let k = 0; k < n; k++)                                // @scan
    if (a[k] !== k + 1) {                                    // @misplaced
      missing.push(k + 1);
      duplicates.push(a[k]);
    }
  return { missing, duplicates };                            // @end
}`,
  },
  *run(arr) {
    const n = arr.length;
    const a = arr.map((v, i) => ({ id: i, v }));
    let i = 0, swaps = 0;
    const misplaced = () => a.filter((x, k) => x.v !== k + 1).map(x => x.id);
    // only slots the walk has passed can be known to be wrong
    const passedWrong = () => a.filter((x, k) => k < i && x.v !== k + 1).map(x => x.id);
    const frame = (at, say, { cur = [], cmp = [], swap = [], bad = [], vars = {}, lists } = {}) => ({
      at, say,
      bars: a.map((x, k) => ({ ...x, label: labelOf(k) })),
      mark: {
        done: a.filter((x, k) => x.v === k + 1).map(x => x.id),
        bad, cur, cmp, swap,
      },
      ptr: {},
      ...(lists ? { lists } : {}),
      vars: { slot: Math.min(i + 1, n), swaps, ...vars },
    });
    yield frame('init', `Values run from 1 to ${n}, so each value v has a home: slot v, which is index v − 1. Start at slot 1.`);
    while (i < n) {
      const home = a[i].v - 1;
      yield frame('home', `Slot ${i + 1} holds ${a[i].v}, so it belongs in slot ${a[i].v}. Slot ${a[i].v} holds ${a[home].v}.`,
        { cur: [a[i].id], cmp: [a[home].id], bad: passedWrong() });
      if (a[i].v !== a[home].v) {
        const v = a[i].v, displaced = a[home].v;
        [a[i], a[home]] = [a[home], a[i]];
        swaps++;
        yield frame('swap', `Swap: ${v} goes home to slot ${v}, and the ${displaced} that was there moves to slot ${i + 1}.`,
          { cur: [a[i].id], swap: [a[i].id, a[home].id], bad: passedWrong() });
      } else {
        const say = home === i
          ? `${a[i].v} is already in its own slot. Move on to the next slot.`
          : `Slot ${a[i].v} already holds a ${a[i].v}, so this one is a duplicate. It stays here, and we move on.`;
        yield frame('next', say, { cur: [a[i].id], cmp: home === i ? [] : [a[home].id], bad: passedWrong() });
        i++;
      }
    }
    const missing = [], duplicates = [];
    yield frame('scan', 'Every value has been tried. Now check each slot: a slot that does not hold its own number is a problem.', { bad: misplaced() });
    for (let k = 0; k < n; k++) {
      if (a[k].v === k + 1) continue;
      missing.push(k + 1);
      duplicates.push(a[k].v);
      yield frame('misplaced', `Slot ${k + 1} holds ${a[k].v}, not ${k + 1}. So ${k + 1} is missing, and ${a[k].v} is a duplicate.`,
        { cur: [a[k].id], bad: misplaced(), vars: { slot: k + 1 } });
    }
    const items = (xs, cls) => xs.map((x, k) => ({ id: cls + k, label: String(x), cls }));
    yield frame('end', missing.length
      ? `Missing: ${missing.join(', ')}. Duplicates: ${duplicates.join(', ')}.`
      : 'Every slot holds its own number: nothing is missing and there are no duplicates.',
      {
        bad: misplaced(),
        vars: { missing, duplicates },
        lists: [
          { title: 'missing numbers', items: items(missing, 'bad') },
          { title: 'duplicates', items: items(duplicates, 'bad') },
        ],
      });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].vars;
    const n = arr.length, sort = xs => [...xs].sort((p, q) => p - q);
    const wantMissing = [];
    for (let v = 1; v <= n; v++) if (!arr.includes(v)) wantMissing.push(v);
    const count = new Map();
    for (const v of arr) count.set(v, (count.get(v) || 0) + 1);
    const wantDup = [];
    for (const [v, c] of count) for (let t = 1; t < c; t++) wantDup.push(v);
    if (JSON.stringify(sort(last.missing)) !== JSON.stringify(sort(wantMissing))) return `missing should be [${wantMissing}], got [${last.missing}]`;
    if (JSON.stringify(sort(last.duplicates)) !== JSON.stringify(sort(wantDup))) return `duplicates should be [${wantDup}], got [${last.duplicates}]`;
  },
};
