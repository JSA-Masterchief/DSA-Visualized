// Counting sort: count how many times each value occurs, turn the counts into running totals (where each value's
// block ends), then place every value into the output. Walking the input backwards keeps equal values in order,
// so the sort is stable. It never compares two values: the values themselves are the positions.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [4, 2, 2, 8, 3, 3, 1], size: [2, 14], range: [0, 9],
    presets: { 'Equal values keep their order': [3, 1, 3, 0, 2, 3], 'All the same (one count does all the work)': [5, 5, 5, 5], 'Spread across the range': [9, 0, 9, 0, 4, 9] } },
  legend: [{ cls: 'cur', label: 'value being counted or placed' }, { cls: 'cmp', label: 'checked' }, { cls: 'done', label: 'in final place' }],
  code: {
    cpp: `
vector<int> countingSort(const vector<int>& a, int k) {   // k = largest value + 1
  vector<int> count(k, 0);
  for (int x : a) count[x]++;                  // @count
  for (int v = 1; v < k; v++)
    count[v] += count[v - 1];                  // @prefix
  vector<int> out(a.size());
  for (int i = (int)a.size() - 1; i >= 0; i--) {   // @place
    out[--count[a[i]]] = a[i];                 // @write
  }
  return out;                                  // @end
}`,
    py: `
def counting_sort(a, k):                         # k = largest value + 1
    count = [0] * k
    for x in a:                                  # @count
        count[x] += 1
    for v in range(1, k):                        # @prefix
        count[v] += count[v - 1]
    out = [0] * len(a)
    for x in reversed(a):                        # @place
        count[x] -= 1
        out[count[x]] = x                        # @write
    return out                                   # @end`,
    js: `
function countingSort(a, k) {                    // k = largest value + 1
  const count = new Array(k).fill(0);
  for (const x of a) count[x]++;                 // @count
  for (let v = 1; v < k; v++)
    count[v] += count[v - 1];                    // @prefix
  const out = new Array(a.length);
  for (let i = a.length - 1; i >= 0; i--) {      // @place
    out[--count[a[i]]] = a[i];                   // @write
  }
  return out;                                    // @end
}`,
  },
  *run(arr) {
    if (arr.some(v => !Number.isInteger(v) || v < 0 || v > 20)) throw new Error('Counting sort needs whole numbers from 0 to 20: the table has one column per value.');
    const n = arr.length, k = Math.max(...arr) + 1;
    const main = arr.map((v, i) => ({ id: i, v }));
    const count = new Array(k).fill(0), pos = new Array(k).fill(null);
    let aux = [];
    const cols = Array.from({ length: k }, (_, v) => ({ id: v, label: String(v) }));
    const table = (v = -1) => ({
      cols,
      rows: [
        { id: 'count', label: 'count', cells: Object.fromEntries(count.map((c, x) => [x, c])), cls: v >= 0 ? { [v]: 'cur' } : {} },
        { id: 'pos', label: 'pos', cells: Object.fromEntries(pos.map((p, x) => [x, p]).filter(([, p]) => p !== null)), cls: v >= 0 ? { [v]: 'cur' } : {} },
      ],
    });
    const frame = (at, say, { cur = [], cmp = [], ptr = {}, t = table(), vars = {} } = {}) => ({
      at, say,
      bars: main.map((x, i) => (x ? { ...x } : { id: `hole${i}`, v: '' })),
      aux: aux.map(x => ({ ...x })), auxLabel: 'output',
      mark: { cur, cmp, dim: main.map((x, i) => (x ? null : `hole${i}`)).filter(Boolean) },
      ptr, table: t, vars: { k, ...vars },
    });
    for (let i = 0; i < n; i++) {
      const v = main[i].v;
      count[v]++;
      yield frame('count', `${v} is at position ${i}: count[${v}] goes up to ${count[v]}.`,
        { cur: [main[i].id], ptr: { i }, t: table(v), vars: { value: v, [`count[${v}]`]: count[v] } });
    }
    for (let v = 0; v < k; v++) {
      pos[v] = (v ? pos[v - 1] : 0) + count[v];
      yield frame('prefix', count[v] ? `${pos[v]} value${pos[v] === 1 ? '' : 's'} are ≤ ${v}, so the ${v}s fill up to position ${pos[v] - 1}.`
        : `There are no ${v}s. The running total stays at ${pos[v]}.`, { t: table(v), vars: { value: v, total: pos[v] } });
    }
    for (let i = n - 1; i >= 0; i--) {
      const item = main[i], v = item.v;
      pos[v]--;
      const slot = pos[v];
      main[i] = null;
      aux.push({ id: 'o' + item.id, v, slot, orig: item.id });
      yield frame(['place', 'write'], `Take ${v} from position ${i}, going backwards. It goes to output position ${slot}.`,
        { cur: ['o' + item.id], ptr: { i }, t: table(v), vars: { value: v, slot } });
    }
    const result = new Array(n);
    for (const o of aux) result[o.slot] = { id: o.orig, v: o.v };
    for (let i = 0; i < n; i++) main[i] = result[i];
    aux = [];
    yield frame('end', `Sorted with no comparisons between values. Equal values kept their order because the input was read backwards.`, { t: null });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].bars;
    const got = last.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
    for (let i = 1; i < last.length; i++) if (last[i].v === last[i - 1].v && last[i].id < last[i - 1].id) return 'equal values changed order';
  },
};
