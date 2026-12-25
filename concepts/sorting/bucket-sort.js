// Bucket sort. Spread the values over buckets by their range (here, the tens digit: 0-9 go to bucket 0, 10-19 to
// bucket 1, and so on). Sort each small bucket on its own, then join the buckets in order. It is fast when the values
// spread evenly, because each bucket stays short.
export default {
  viz: 'bars',
  input: { kind: 'array', value: [47, 42, 61, 45, 13, 49, 66, 41, 18, 44], size: [2, 14], range: [0, 99],
    presets: { 'All in one bucket (the sort inside does the work)': [41, 47, 42, 45, 49], 'One value per bucket': [72, 5, 38, 91, 14], 'Equal values': [30, 35, 30, 31] } },
  legend: [{ cls: 'cur', label: 'value being moved' }, { cls: 'cmp', label: 'being compared in a bucket' }, { cls: 'done', label: 'bucket sorted' }],
  code: {
    cpp: `
void bucketSort(vector<int>& a) {
  vector<vector<int>> bucket(10);
  for (int x : a)                                    // @distribute
    bucket[x / 10].push_back(x);                     // @bucket
  for (auto& b : bucket)                             // @sortEach
    for (int i = 1; i < (int)b.size(); i++)          // @inside
      for (int j = i; j > 0 && b[j - 1] > b[j]; j--) // @shift
        swap(b[j - 1], b[j]);
  int k = 0;
  for (auto& b : bucket)                             // @gather
    for (int x : b) a[k++] = x;
}`,
    py: `
def bucket_sort(a):
    buckets = [[] for _ in range(10)]
    for x in a:                                      # @distribute
        buckets[x // 10].append(x)                   # @bucket
    for b in buckets:                                # @sortEach
        for i in range(1, len(b)):                   # @inside
            j = i
            while j > 0 and b[j - 1] > b[j]:         # @shift
                b[j - 1], b[j] = b[j], b[j - 1]
                j -= 1
    return [x for b in buckets for x in b]           # @gather`,
    js: `
function bucketSort(a) {
  const buckets = Array.from({ length: 10 }, () => []);
  for (const x of a) buckets[Math.floor(x / 10)].push(x); // @distribute
  for (const b of buckets)                           // @sortEach
    for (let i = 1; i < b.length; i++)               // @inside
      for (let j = i; j > 0 && b[j - 1] > b[j]; j--) // @shift
        [b[j - 1], b[j]] = [b[j], b[j - 1]];
  return buckets.flat();                             // @gather
}`,
  },
  *run(arr) {
    if (arr.some(v => !Number.isInteger(v) || v < 0 || v > 99)) throw new Error('Bucket sort here takes whole numbers from 0 to 99.');
    const n = arr.length;
    let row = arr.map((v, i) => ({ id: i, v }));
    const buckets = Array.from({ length: 10 }, () => []);
    const finished = [];
    let comparisons = 0;
    const bucketOf = v => Math.floor(v / 10);
    const frame = (at, say, { cur = [], cmp = [], ptr = {}, vars = {} } = {}) => ({
      at, say,
      bars: row.map((x, i) => (x ? { ...x } : { id: `hole${i}`, v: '' })),
      mark: { cur, cmp, done: [...finished], dim: row.map((x, i) => (x ? null : `hole${i}`)).filter(Boolean) },
      lists: buckets.map((b, k) => ({ k, b })).filter(x => x.b.length).map(({ k, b }) => ({
        title: `bucket ${k} (${k * 10}–${k * 10 + 9})`,
        items: b.map(it => ({ id: it.id, label: it.v, cls: cur.includes(it.id) ? 'cur' : cmp.includes(it.id) ? 'cmp' : finished.includes(it.id) ? 'done' : '' })),
      })),
      ptr, vars: { comparisons, ...vars },
    });
    for (let i = 0; i < n; i++) {
      const item = row[i], k = bucketOf(item.v);
      row[i] = null;
      buckets[k].push(item);
      yield frame('distribute', `${item.v} is in the ${k * 10}s, so it goes into bucket ${k}.`,
        { cur: [item.id], ptr: { i }, vars: { value: item.v, bucket: k } });
    }
    for (const [k, b] of buckets.entries()) {
      if (b.length < 2) continue;
      yield frame('sortEach', `Bucket ${k} holds ${b.map(x => x.v).join(', ')}. Sort it with insertion sort.`, { vars: { bucket: k } });
      for (let i = 1; i < b.length; i++) {
        let j = i;
        while (j > 0 && b[j - 1].v > b[j].v) {
          comparisons++;
          const big = b[j - 1].v, small = b[j].v;
          [b[j - 1], b[j]] = [b[j], b[j - 1]];
          yield frame('shift', `${big} > ${small}: swap them inside bucket ${k}.`,
            { cur: [b[j - 1].id], cmp: [b[j].id], vars: { bucket: k, j: j - 1 } });
          j--;
        }
        if (j > 0) {
          comparisons++;
          yield frame('inside', `${b[j - 1].v} ≤ ${b[j].v}: ${b[j].v} is in place.`,
            { cur: [b[j].id], cmp: [b[j - 1].id], vars: { bucket: k } });
        }
      }
      finished.push(...b.map(x => x.id));
    }
    row = buckets.flat();
    for (const b of buckets) b.length = 0;
    yield frame('gather', `Join the buckets in order: ${row.map(x => x.v).join(', ')}. The list is sorted.`, { vars: { buckets: 10 } });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1].bars;
    const got = last.map(b => b.v), want = [...arr].sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `not sorted: ${got}`;
  },
};
