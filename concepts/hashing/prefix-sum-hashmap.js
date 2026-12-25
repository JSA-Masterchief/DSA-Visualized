// Prefix sums with a hash map: count the subarrays whose sum is k. The sum of nums[p..r] equals sum(r) - sum(p-1),
// so a subarray ends at r exactly when the running sum minus k was already seen as a prefix. The map counts how
// often each prefix sum has appeared, so one pass counts every match, even with negative numbers.

const parse = text => {
  if (!text.includes('|')) throw new Error('Write the numbers, then | and k: 1, 2, 3, -2, 4, 1 | 5');
  const [l, r] = text.split('|');
  const nums = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!nums.length) throw new Error('Add at least one number.');
  if (nums.length > 10) throw new Error('Use at most 10 numbers.');
  if (nums.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers, separated by commas.');
  const k = Number(r.trim());
  if (!Number.isInteger(k)) throw new Error('After the bar, write k as a whole number, like 5.');
  return { nums, k };
};

const format = ({ nums, k }) => `${nums.join(', ')} | ${k}`;

function random(_, rnd) {
  return { nums: Array.from({ length: rnd(4, 9) }, () => rnd(-3, 5)), k: rnd(-2, 6) };
}

export default {
  viz: 'array',
  input: {
    value: { nums: [1, 2, 3, -2, 4, 1], k: 5 },
    size: [4, 9], parse, format, random,
    presets: {
      'Negative numbers (the sum can go down)': { nums: [-1, -1, 1], k: 0 },
      'Every prefix repeats (six subarrays)': { nums: [0, 0, 0], k: 0 },
      'No subarray (k is too big)': { nums: [1, 2, 3], k: 100 },
    },
  },
  legend: [{ cls: 'cur', label: 'prefix sum being stored' }, { cls: 'cmp', label: 'value being looked up' }, { cls: 'done', label: 'a subarray was found' }],
  code: {
    cpp: `
int subarraySum(const vector<int>& nums, int k) {
  int count = 0, sum = 0;
  // the empty prefix (sum 0) has been seen once, before any number
  unordered_map<int, int> seen{{0, 1}};              // @init
  for (int x : nums) {
    sum += x;                                        // @add
    auto it = seen.find(sum - k);
    if (it != seen.end()) count += it->second;       // @match
    seen[sum]++;                                     // @store
  }
  return count;                                      // @end
}`,
    py: `
def subarray_sum(nums, k):
    count, total = 0, 0
    # the empty prefix (sum 0) has been seen once, before any number
    seen = {0: 1}                                    # @init
    for x in nums:
        total += x                                   # @add
        count += seen.get(total - k, 0)              # @match
        seen[total] = seen.get(total, 0) + 1         # @store
    return count                                     # @end`,
    js: `
function subarraySum(nums, k) {
  let count = 0, sum = 0;
  // the empty prefix (sum 0) has been seen once, before any number
  const seen = new Map([[0, 1]]);                    // @init
  for (const x of nums) {
    sum += x;                                        // @add
    count += seen.get(sum - k) || 0;                 // @match
    seen.set(sum, (seen.get(sum) || 0) + 1);         // @store
  }
  return count;                                      // @end
}`,
  },
  *run({ nums, k }) {
    const n = nums.length;
    const prefixes = [0];
    for (const x of nums) prefixes.push(prefixes[prefixes.length - 1] + x);
    const cols = [...new Set(prefixes)];
    const seen = new Map([[0, 1]]);     // prefix sum -> how many times it has appeared
    const where = new Map([[0, [0]]]);  // prefix sum -> the prefix positions where it appeared
    const runs = Array(n).fill('');
    const matches = [];
    let count = 0, sum = 0;
    const frame = (at, say, { i = null, cur = {}, cmp = {}, vars = {} } = {}) => ({
      at, say,
      cells: nums.slice(),
      ptr: { i },
      note: `k = ${k}`,
      rows: [{ label: 'running sum', cells: runs.slice(), mark: {} }],
      table: {
        cols: cols.map(v => ({ id: String(v), label: String(v) })),
        rows: [{
          id: 'seen', label: 'seen',
          cells: Object.fromEntries([...seen].map(([v, c]) => [String(v), c])),
          cls: { ...Object.fromEntries(Object.entries(cur).map(([v, c]) => [String(v), c])), ...Object.fromEntries(Object.entries(cmp).map(([v, c]) => [String(v), c])) },
        }],
      },
      lists: [{ title: 'subarrays that sum to k (index range)', items: matches.map(m => ({ id: m, label: `[${m}]`, cls: 'done' })) }],
      vars: { sum, count, ...vars },
    });
    yield frame(['init'], `Start with prefix sum 0 seen once. Walk the numbers, keeping the running sum. We need ${k} in every subarray.`, { cur: { 0: 'cur' } });
    for (let r = 0; r < n; r++) {
      sum += nums[r];
      runs[r] = sum;
      yield frame(['add'], `Add ${nums[r]}: the running sum is now ${sum}.`, { i: r, vars: { sum } });
      const need = sum - k, c = seen.get(need) || 0;
      if (c) {
        for (const p of where.get(need)) matches.push(`${p}..${r}`);
        count += c;
      }
      yield frame(['match'], c
        ? `Look up ${need} (${sum} − ${k}). It was seen ${c} time${c > 1 ? 's' : ''}, so ${c} subarray${c > 1 ? 's' : ''} end at index ${r} and sum to ${k}.`
        : `Look up ${need} (${sum} − ${k}). It was never seen, so no subarray ends at index ${r}.`,
      { i: r, cmp: { [need]: c ? 'done' : 'cmp' }, vars: { need, found: c } });
      seen.set(sum, (seen.get(sum) || 0) + 1);
      where.set(sum, [...(where.get(sum) || []), r + 1]);
      yield frame(['store'], `Store ${sum} in the map. It has now been seen ${seen.get(sum)} time${seen.get(sum) > 1 ? 's' : ''}.`,
        { i: r, cur: { [sum]: 'cur' } });
    }
    yield frame(['end'], `Done: ${count} subarray${count === 1 ? '' : 's'} sum to ${k}.`, { vars: { answer: count } });
  },
  test({ nums, k }, frames) {
    let want = 0;
    for (let p = 0; p < nums.length; p++) {
      let s = 0;
      for (let r = p; r < nums.length; r++) { s += nums[r]; if (s === k) want++; }
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `counted ${got} subarrays, expected ${want}`;
  },
};
