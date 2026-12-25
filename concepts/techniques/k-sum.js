// 3-sum: find every set of three values that add up to 0. Sort first. Fix the first value i, then use two pointers on
// the rest: if the sum is too small, move left up; if too big, move right down. Equal neighbours are skipped, so each
// distinct triplet is reported once. Sorting makes the pointer moves safe, and the work is O(n²) after the sort.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [-1, 0, 1, 2, -1, -4], size: [3, 12], range: [-9, 9],
    presets: {
      'Classic: two triplets, one repeated value': [-1, 0, 1, 2, -1, -4],
      'Duplicates to skip': [-2, 0, 0, 2, 2],
      'All zeros: one triplet, not many': [0, 0, 0, 0],
      'No triplet at all': [1, 2, 4, 8],
    },
  },
  legend: [{ cls: 'cur', label: 'fixed first value' }, { cls: 'cmp', label: 'left and right pointers' }, { cls: 'swap', label: 'sum too big or too small' }, { cls: 'done', label: 'triplet found' }],
  code: {
    cpp: `
vector<vector<int>> threeSum(vector<int> a) {
  sort(a.begin(), a.end());                                 // @init, sort
  vector<vector<int>> out;
  for (int i = 0; i + 2 < (int)a.size(); i++) {             // @fix
    if (i > 0 && a[i] == a[i - 1]) continue;                // @skipI
    int left = i + 1, right = a.size() - 1;                 // @pointers
    while (left < right) {                                  // @loop
      int sum = a[i] + a[left] + a[right];                  // @sum
      if (sum < 0) left++;                                  // @less
      else if (sum > 0) right--;                            // @more
      else {
        out.push_back({a[i], a[left], a[right]});           // @found
        while (left < right && a[left] == a[left + 1]) left++;     // @skipL
        while (left < right && a[right] == a[right - 1]) right--;  // @skipR
        left++; right--;
      }
    }
  }
  return out;                                               // @end
}`,
    py: `
def three_sum(a):
    a = sorted(a)                                           # @init, sort
    out = []
    for i in range(len(a) - 2):                             # @fix
        if i > 0 and a[i] == a[i - 1]:                      # @skipI
            continue
        left, right = i + 1, len(a) - 1                     # @pointers
        while left < right:                                 # @loop
            total = a[i] + a[left] + a[right]               # @sum
            if total < 0:                                   # @less
                left += 1
            elif total > 0:                                 # @more
                right -= 1
            else:
                out.append([a[i], a[left], a[right]])       # @found
                while left < right and a[left] == a[left + 1]:     # @skipL
                    left += 1
                while left < right and a[right] == a[right - 1]:   # @skipR
                    right -= 1
                left += 1
                right -= 1
    return out                                              # @end`,
    js: `
function threeSum(input) {
  const a = [...input].sort((x, y) => x - y);               // @init, sort
  const out = [];
  for (let i = 0; i + 2 < a.length; i++) {                  // @fix
    if (i > 0 && a[i] === a[i - 1]) continue;               // @skipI
    let left = i + 1, right = a.length - 1;                 // @pointers
    while (left < right) {                                  // @loop
      const sum = a[i] + a[left] + a[right];                // @sum
      if (sum < 0) left++;                                  // @less
      else if (sum > 0) right--;                            // @more
      else {
        out.push([a[i], a[left], a[right]]);                // @found
        while (left < right && a[left] === a[left + 1]) left++;    // @skipL
        while (left < right && a[right] === a[right - 1]) right--; // @skipR
        left++; right--;
      }
    }
  }
  return out;                                               // @end
}`,
  },
  *run(arr) {
    const items = arr.map((v, i) => ({ id: i, v }));
    const a = items.map(x => ({ ...x }));
    const found = [];
    let checks = 0;
    const list = () => [{ title: 'triplets found', items: found.map((t, k) => ({ id: 't' + k, label: `[${t.join(', ')}]`, cls: 'done' })) }];
    const frame = (at, say, { ptr = {}, mark = {}, vars = {} } = {}) => ({
      at, say, cells: a.map(x => ({ ...x })), ptr, mark, lists: list(),
      vars: { found: found.length, checks, ...vars },
    });
    yield frame('init', `Original order: ${arr.join(', ')}. Sort it first, so the pointers can move in a known direction.`);
    a.sort((x, y) => x.v - y.v);
    yield frame('sort', `Sorted: ${a.map(x => x.v).join(', ')}. Now fix one value at a time and look for two others that make 0.`);
    for (let i = 0; i + 2 < a.length; i++) {
      if (i > 0 && a[i].v === a[i - 1].v) {
        yield frame('skipI', `${a[i].v} is the same as the value before it. Skip it: it would only repeat the triplets just found.`, { ptr: { i }, mark: { cur: [i] } });
        continue;
      }
      let l = i + 1, r = a.length - 1;
      yield frame('pointers', `Fix ${a[i].v} at index ${i}. Left starts at ${l}, right at ${r}: they need to add up to ${-a[i].v}.`, { ptr: { i, left: l, right: r }, mark: { cur: [i] } });
      while (l < r) {
        checks++;
        const t = a[i].v + a[l].v + a[r].v;
        yield frame('sum', `${a[i].v} + ${a[l].v} + ${a[r].v} = ${t}.`, { ptr: { i, left: l, right: r }, mark: { cur: [i], cmp: [l, r] }, vars: { sum: t } });
        if (t < 0) {
          l++;
          yield frame('less', `${t} is too small. Move left up to a bigger value.`, { ptr: { i, left: l, right: r }, mark: { cur: [i], cmp: [l, r] }, vars: { sum: t } });
        } else if (t > 0) {
          r--;
          yield frame('more', `${t} is too big. Move right down to a smaller value.`, { ptr: { i, left: l, right: r }, mark: { cur: [i], cmp: [l, r] }, vars: { sum: t } });
        } else {
          found.push([a[i].v, a[l].v, a[r].v]);
          yield frame('found', `${a[i].v} + ${a[l].v} + ${a[r].v} = 0. Triplet found: [${found[found.length - 1].join(', ')}].`, {
            ptr: { i, left: l, right: r }, mark: { cur: [i], done: [l, r] }, vars: { sum: t },
          });
          while (l < r && a[l].v === a[l + 1].v) l++;
          while (l < r && a[r].v === a[r - 1].v) r--;
          yield frame('skipL', `Move left and right past equal values, so the same triplet is not counted again.`, { ptr: { i, left: l, right: r }, mark: { cur: [i] } });
          l++; r--;
        }
      }
    }
    yield frame('end', `${found.length} distinct triplet${found.length === 1 ? '' : 's'} sum to 0. Found after ${checks} pointer checks.`, {
      mark: {}, vars: { triplets: found.length },
    });
  },
  test(arr, frames) {
    // brute force over every index triple, keeping each distinct sorted triplet once
    const want = new Set();
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) for (let k = j + 1; k < arr.length; k++)
      if (arr[i] + arr[j] + arr[k] === 0) want.add(JSON.stringify([arr[i], arr[j], arr[k]].sort((p, q) => p - q)));
    const got = frames[frames.length - 1].lists[0].items.map(x => JSON.parse(x.label));
    const gotSet = new Set(got.map(t => JSON.stringify([...t].sort((p, q) => p - q))));
    for (const t of gotSet) if (!want.has(t)) return `reported ${t}, which does not sum to 0`;
    if (gotSet.size !== want.size) return `expected ${want.size} distinct triplets, got ${gotSet.size}`;
  },
};
