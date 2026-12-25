// Difference array: to add v to every value from l to r, change only two cells of a "difference" array:
// diff[l] += v, and diff[r + 1] -= v (which cancels the change after r). Each update is O(1). One prefix-sum pass at
// the end turns the difference array back into the real values.
const parse = text => {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the size, then | and the updates: 6 | 1-3 +2, 2-4 +5');
  const n = Number(parts[0].trim());
  if (!Number.isInteger(n) || n < 2 || n > 12) throw new Error('The size is a whole number from 2 to 12.');
  const ops = parts[1].split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(\d+)-(\d+)\s+([+-]\d+)$/);
    if (!m) throw new Error(`"${s}": write an update like 1-3 +2 (range, then the change).`);
    const l = Number(m[1]), r = Number(m[2]), v = Number(m[3]);
    if (l > r || r >= n) throw new Error(`Range ${l}-${r} must sit inside 0 to ${n - 1}.`);
    return [l, r, v];
  });
  if (!ops.length || ops.length > 6) throw new Error('Give between 1 and 6 updates.');
  return { n, ops };
};
export default {
  viz: 'array',
  input: {
    kind: 'array', value: { n: 8, ops: [[1, 3, 2], [2, 5, 3], [6, 7, -1]] }, size: [2, 12], range: [-9, 9],
    presets: {
      'Update to the very end (no cancel)': { n: 5, ops: [[2, 4, 4]] },
      'Overlapping updates': { n: 6, ops: [[0, 3, 1], [1, 4, 2], [3, 5, -2]] },
      'One cell changed twice': { n: 4, ops: [[1, 1, 5], [1, 1, -2]] },
    },
    parse,
    format: ({ n, ops }) => `${n} | ${ops.map(([l, r, v]) => `${l}-${r} ${v >= 0 ? '+' : ''}${v}`).join(', ')}`,
    random(n, rnd) {
      const size = rnd(4, 8), ops = [];
      for (let k = rnd(2, 4); k > 0; k--) {
        const a = rnd(0, size - 1), b = rnd(0, size - 1);
        ops.push([Math.min(a, b), Math.max(a, b), rnd(-5, 5) || 1]);
      }
      return { n: size, ops };
    },
  },
  legend: [{ cls: 'cur', label: 'diff cell being changed' }, { cls: 'cmp', label: 'cell being read in the scan' }, { cls: 'done', label: 'final value' }],
  code: {
    cpp: `
vector<int> applyUpdates(int n, const vector<array<int, 3>>& ops) {
  vector<int> diff(n + 1, 0);                    // @init
  for (auto [l, r, v] : ops) {
    diff[l] += v;                                // @add
    diff[r + 1] -= v;                            // @cancel
  }
  vector<int> out;
  int run = 0;
  for (int i = 0; i < n; i++) {
    run += diff[i];                              // @scan
    out.push_back(run);
  }
  return out;                                    // @done
}`,
    py: `
def apply_updates(n, ops):
    diff = [0] * (n + 1)                         # @init
    for l, r, v in ops:
        diff[l] += v                             # @add
        diff[r + 1] -= v                         # @cancel
    out, run = [], 0
    for i in range(n):
        run += diff[i]                           # @scan
        out.append(run)
    return out                                   # @done`,
    js: `
function applyUpdates(n, ops) {
  const diff = Array(n + 1).fill(0);             // @init
  for (const [l, r, v] of ops) {
    diff[l] += v;                                // @add
    diff[r + 1] -= v;                            // @cancel
  }
  const out = [];
  let run = 0;
  for (let i = 0; i < n; i++) {
    run += diff[i];                              // @scan
    out.push(run);
  }
  return out;                                    // @done
}`,
  },
  *run({ n, ops }) {
    const diff = Array(n + 1).fill(0);
    const out = Array(n).fill(null);
    let note = 'diff[i] = value[i] - value[i - 1]';
    const frame = (at, say, { cur = [], cmp = [], done = [], ptr = {}, vars = {} } = {}) => ({
      at, say, cells: diff.slice(), win: undefined,
      rows: [{ label: 'values', cells: out.slice(), mark: { cmp, done }, ptr }],
      mark: { cur }, note, vars: { ...vars },
    });
    yield frame('init', `All ${n} values start at 0, so the difference array starts at 0 too. The extra last cell catches cancels past the end.`);
    for (const [l, r, v] of ops) {
      diff[l] += v;
      note = `add ${v} to ${l}..${r}`;
      yield frame('add', `Add ${v} to values ${l} to ${r}: change diff[${l}] by ${v}.`, { cur: [l], vars: { update: `${l}-${r} ${v}` } });
      diff[r + 1] -= v;
      yield frame('cancel', r + 1 < n
        ? `diff[${r + 1}] changes by ${-v}, which cancels the change after index ${r}. Two cells changed, not ${r - l + 1}.`
        : `The range reaches the end, so the cancel goes to the spare last cell. Two cells changed, not ${r - l + 1}.`, { cur: [r + 1] });
    }
    note = 'value[i] = value[i - 1] + diff[i]';
    let run = 0;
    for (let i = 0; i < n; i++) {
      run += diff[i];
      out[i] = run;
      yield frame('scan', `value[${i}] = ${i ? `${out[i - 1]} + ` : ''}${diff[i]} = ${run}.`, { cur: [i], cmp: [i], done: out.flatMap((x, k) => (x === null ? [] : [k])) });
    }
    note = `final values: ${out.join(', ')}`;
    yield frame('done', `Done. One update cost two cells, and one scan rebuilt all ${n} values: ${out.join(', ')}.`, { done: out.map((_, k) => k), vars: { values: out.join(', ') } });
  },
  test({ n, ops }, frames) {
    const want = Array(n).fill(0);
    for (const [l, r, v] of ops) for (let i = l; i <= r; i++) want[i] += v;
    const last = frames[frames.length - 1];
    const got = last.rows[0].cells;
    if (JSON.stringify(got) !== JSON.stringify(want)) return `values ${got} expected ${want}`;
  },
};
