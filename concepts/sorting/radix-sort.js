// Radix sort (LSD). Sort whole numbers one digit at a time, starting with the ones digit. Each pass drops every value
// into a bucket for its current digit (0 to 9), then gathers the buckets in order. Buckets keep their order, so the
// previous passes' order survives: after the last digit, the numbers are sorted.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [170, 45, 75, 90, 802, 24, 2, 66], size: [2, 14], range: [0, 999],
    presets: { 'Equal ones digits keep their order': [31, 21, 11, 1], 'Mixed lengths': [5, 120, 33, 7, 999], 'Zeros and a big value': [0, 0, 512, 7] } },
  legend: [{ cls: 'cur', label: 'value being bucketed' }, { cls: 'dim', label: 'already moved into a bucket' }],
  code: {
    cpp: `
void radixSort(vector<int>& a) {
  int maxV = a.empty() ? 0 : *max_element(a.begin(), a.end());
  for (int exp = 1; maxV / exp > 0; exp *= 10) {    // @pass
    vector<vector<int>> bucket(10);
    for (int x : a)                                  // @distribute
      bucket[(x / exp) % 10].push_back(x);           // @bucket
    a.clear();
    for (auto& b : bucket)                           // @collect
      a.insert(a.end(), b.begin(), b.end());
  }
}                                                    // @end`,
    py: `
def radix_sort(a):
    biggest = max(a, default=0)
    exp = 1
    while biggest // exp > 0:                        # @pass
        buckets = [[] for _ in range(10)]
        for x in a:                                  # @distribute
            buckets[(x // exp) % 10].append(x)       # @bucket
        a = [x for b in buckets for x in b]          # @collect
        exp *= 10
    return a                                         # @end`,
    js: `
function radixSort(a) {
  const maxV = Math.max(0, ...a);
  for (let exp = 1; Math.floor(maxV / exp) > 0; exp *= 10) { // @pass
    const buckets = Array.from({ length: 10 }, () => []);
    for (const x of a)                               // @distribute
      buckets[Math.floor(x / exp) % 10].push(x);     // @bucket
    a = buckets.flat();                              // @collect
  }
  return a;                                          // @end
}`,
  },
  *run(arr) {
    if (arr.some(v => !Number.isInteger(v) || v < 0)) throw new Error('Radix sort here takes whole numbers, zero or more.');
    const n = arr.length;
    let row = arr.map((v, i) => ({ id: i, v }));
    const maxV = Math.max(0, ...arr);
    const names = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands'];
    const bars = () => row.map((x, i) => (x ? { ...x } : { id: `hole${i}`, v: '' }));
    const tableOf = (buckets, cur) => {
      const R = Math.max(1, ...buckets.map(b => b.length));
      const cols = Array.from({ length: 10 }, (_, d) => ({ id: d, label: String(d) }));
      const rows = [];
      for (let r = 0; r < R; r++) {
        const cells = {}, cls = {};
        for (let d = 0; d < 10; d++) cells[d] = buckets[d][r] ? buckets[d][r].v : undefined;
        if (cur && cur.r === r) cls[cur.d] = 'cur';
        rows.push({ id: 'r' + r, label: String(r + 1), cells, cls });
      }
      return { cols, rows };
    };
    const frame = (at, say, { cur = [], ptr = {}, t = null, vars = {} } = {}) => ({
      at, say, bars: bars(), mark: { cur, dim: row.map((x, i) => (x ? null : `hole${i}`)).filter(Boolean) },
      ptr, table: t, vars: { n, ...vars },
    });
    let pass = 0;
    for (let exp = 1; Math.floor(maxV / exp) > 0; exp *= 10) {
      pass++;
      const name = names[pass - 1] || `10^${pass - 1}`;
      const buckets = Array.from({ length: 10 }, () => []);
      yield frame('pass', `Pass ${pass}: sort by the ${name} digit. Each value goes into the bucket that matches that digit.`,
        { vars: { pass, exp } });
      for (let i = 0; i < n; i++) {
        const item = row[i];
        const d = Math.floor(item.v / exp) % 10;
        row[i] = null;
        buckets[d].push(item);
        yield frame(['distribute', 'bucket'], `${item.v}: its ${name} digit is ${d}, so it goes into bucket ${d}.`,
          { cur: [item.id], ptr: { i }, t: tableOf(buckets, { d, r: buckets[d].length - 1 }), vars: { pass, exp, digit: d } });
      }
      row = buckets.flat();
      yield frame('collect', `Collect the buckets 0 to 9 in order: ${row.map(x => x.v).join(', ')}.`,
        { t: tableOf(buckets, null), vars: { pass, exp } });
    }
    yield frame('end', `Sorted in ${pass} pass${pass === 1 ? '' : 'es'}. Each pass kept the order of the last one for equal digits.`,
      { vars: { passes: pass } });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].bars;
    const got = last.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
    for (let i = 1; i < last.length; i++) if (last[i].v === last[i - 1].v && last[i].id < last[i - 1].id) return 'equal values changed order';
  },
};
