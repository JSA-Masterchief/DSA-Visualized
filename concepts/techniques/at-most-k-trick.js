// The at-most-K trick: "exactly K distinct" is hard to count directly, but "at most K distinct" is easy with a sliding
// window (every window that is valid counts all its subarrays ending at the right edge). So exactly K equals
// atMost(K) minus atMost(K - 1): the subarrays with at most K, less those with at most K - 1.
const parse = text => {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the numbers, then | and K: 1, 2, 1, 2, 3 | 2');
  const arr = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.length > 12) throw new Error('Use 1 to 12 numbers.');
  if (arr.some(x => !Number.isInteger(x) || x < 0 || x > 9)) throw new Error('The numbers are whole numbers from 0 to 9.');
  const k = Number(parts[1].trim());
  if (!Number.isInteger(k) || k < 1) throw new Error('K is a whole number, 1 or more, after the |.');
  return { arr, k };
};

export default {
  viz: 'array',
  input: {
    kind: 'array', value: { arr: [1, 2, 1, 2, 3], k: 2 }, parse,
    format: v => `${v.arr.join(', ')} | ${v.k}`,
    random: (n, rnd) => ({ arr: Array.from({ length: rnd(5, 9) }, () => rnd(1, 4)), k: rnd(1, 3) }),
    presets: {
      'Runs of equal values (K = 1)': { arr: [1, 1, 2, 2, 2], k: 1 },
      'Every value distinct: K = 3 in 1, 2, 3, 4': { arr: [1, 2, 3, 4], k: 3 },
      'Repeats around the window: K = 2': { arr: [1, 2, 1, 3, 4, 3], k: 2 },
    },
  },
  legend: [{ cls: 'win', label: 'window (at most K distinct)' }, { cls: 'cur', label: 'right edge being added' }, { cls: 'done', label: 'subarrays counted' }],
  code: {
    cpp: `
int atMost(const vector<int>& a, int k) {
  unordered_map<int, int> cnt;                            // @init
  int left = 0, total = 0;
  for (int right = 0; right < (int)a.size(); right++) {   // @expand
    cnt[a[right]]++;                                      // @add
    while ((int)cnt.size() > k) {                         // @shrink
      if (--cnt[a[left]] == 0) cnt.erase(a[left]);        // @drop
      left++;
    }
    total += right - left + 1;                            // @count
  }
  return total;                                           // @end
}

int exactlyK(const vector<int>& a, int k) {
  return atMost(a, k) - atMost(a, k - 1);                 // @exact
}`,
    py: `
def at_most(a, k):
    cnt = {}                                              # @init
    left = total = 0
    for right, x in enumerate(a):                         # @expand
        cnt[x] = cnt.get(x, 0) + 1                        # @add
        while len(cnt) > k:                               # @shrink
            cnt[a[left]] -= 1                             # @drop
            if cnt[a[left]] == 0:
                del cnt[a[left]]
            left += 1
        total += right - left + 1                         # @count
    return total                                          # @end

def exactly_k(a, k):
    return at_most(a, k) - at_most(a, k - 1)              # @exact`,
    js: `
function atMost(a, k) {
  const cnt = new Map();                                  // @init
  let left = 0, total = 0;
  for (let right = 0; right < a.length; right++) {        // @expand
    cnt.set(a[right], (cnt.get(a[right]) || 0) + 1);      // @add
    while (cnt.size > k) {                                // @shrink
      const c = cnt.get(a[left]) - 1;                     // @drop
      if (c === 0) cnt.delete(a[left]); else cnt.set(a[left], c);
      left++;
    }
    total += right - left + 1;                            // @count
  }
  return total;                                           // @end
}

function exactlyK(a, k) {
  return atMost(a, k) - atMost(a, k - 1);                 // @exact
}`,
  },
  *run({ arr, k }) {
    const n = arr.length;
    const contrib = Array(n).fill(null);
    let answer = null, a1 = null, a2 = null;
    const frame = (at, say, { l = 0, r = null, cnt = new Map(), lim, pass, mark = {}, vars = {}, note } = {}) => ({
      at, say, cells: arr,
      win: r !== null && r >= l ? [l, r] : undefined,
      ptr: r === null ? { left: l } : { left: l, right: r },
      rows: [{ label: 'counted at this index', cells: contrib.slice() }],
      mark,
      note: note ?? (pass ? `${pass}: at most ${lim} distinct` : ''),
      lists: [{ title: 'counts in the window', items: [...cnt].map(([v, c]) => ({ id: 'c' + v, label: `${v}×${c}`, cls: '' })) }],
      vars: { K: k, ...(a1 !== null ? { 'at most K': a1 } : {}), ...(a2 !== null ? { 'at most K-1': a2 } : {}), ...vars },
    });
    function* pass(lim, label) {
      const cnt = new Map();
      let l = 0, total = 0;
      contrib.fill(null);
      yield frame('init', `Pass ${label}: count the subarrays with at most ${lim} distinct value${lim === 1 ? '' : 's'}. Left starts at 0.`, { pass: label, lim, vars: { passTotal: 0 } });
      for (let r = 0; r < n; r++) {
        cnt.set(arr[r], (cnt.get(arr[r]) || 0) + 1);
        yield frame('add', `Add ${arr[r]} at index ${r}: the window has ${cnt.size} distinct value${cnt.size === 1 ? '' : 's'}.`, { l, r, cnt, pass: label, lim, mark: { cur: [r] } });
        while (cnt.size > lim) {
          const d = arr[l], before = cnt.size;
          cnt.set(d, cnt.get(d) - 1);
          if (cnt.get(d) === 0) cnt.delete(d);
          l++;
          yield frame('drop', `${before} distinct is over ${lim}. Drop ${d} from the left: ${cnt.size > lim ? 'still too many, drop again.' : 'the window is valid again.'}`, { l, r, cnt, pass: label, lim });
        }
        total += r - l + 1;
        contrib[r] = r - l + 1;
        yield frame('count', `Every subarray ending at index ${r} that starts inside the window is valid: ${r - l + 1} more. Pass total: ${total}.`, {
          l, r, cnt, pass: label, lim, mark: { done: contrib.flatMap((v, i) => (v === null ? [] : [i])) }, vars: { passTotal: total },
        });
      }
      return total;
    }
    a1 = yield* pass(k, '1 of 2');
    yield frame('exact', `Subarrays with at most ${k}: ${a1}. Now count the ones with at most ${k - 1}, and subtract them.`, { vars: { 'at most K': a1 }, note: `at most ${k} distinct: ${a1} subarrays` });
    a2 = yield* pass(k - 1, '2 of 2');
    answer = a1 - a2;
    yield frame('exact', `Exactly ${k}: ${a1} − ${a2} = ${answer}. The subarrays with at most ${k - 1} are the ones that have too few distinct values, and they are removed.`, {
      vars: { 'at most K': a1, 'at most K-1': a2 }, note: `exactly ${k} = ${a1} − ${a2} = ${answer}`,
    });
    yield frame('end', `${answer} subarray${answer === 1 ? '' : 's'} with exactly ${k} distinct value${k === 1 ? '' : 's'}.`, {
      vars: { 'at most K': a1, 'at most K-1': a2, answer }, note: `exactly ${k} distinct: ${answer}`,
    });
  },
  test({ arr, k }, frames) {
    let want = 0;
    for (let i = 0; i < arr.length; i++) {
      const seen = new Set();
      for (let j = i; j < arr.length; j++) { seen.add(arr[j]); if (seen.size === k) want++; }
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
