// Search in a rotated sorted array: the list was sorted and then rotated, so one of the two halves around the middle
// is always still in order. Check whether the target lies inside the sorted half: if it does, keep that half; if it
// does not, the target can only be in the other half. Each look still throws half of the range away.
const span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);

// The input is the rotated list, then | and the target: "4, 5, 6, 7, 0, 1, 2 | 0". The rule needs distinct values
// and a list that is sorted and then rotated, so the parser checks both.
function parseRotated(text) {
  const [l, r] = text.split('|');
  if (r === undefined || !r.trim()) throw new Error('Write the rotated list, then | and the target: 4, 5, 6, 7, 0, 1, 2 | 0');
  const arr = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.some(x => !Number.isFinite(x))) throw new Error('Use whole numbers separated by commas.');
  if (arr.length > 16) throw new Error('Use 16 numbers or fewer.');
  if (new Set(arr).size !== arr.length) throw new Error('Use distinct numbers: the rule needs every value to be different.');
  let descents = 0;
  for (let i = 0; i + 1 < arr.length; i++) if (arr[i] > arr[i + 1]) descents++;
  if (descents > 1 || (descents === 1 && arr[arr.length - 1] > arr[0])) throw new Error('The list must be sorted and then rotated, like 4, 5, 6, 0, 1, 2.');
  const target = Number(r.trim());
  if (!Number.isFinite(target)) throw new Error('The target after | must be a number.');
  return { arr, target };
}

export default {
  viz: 'array',
  input: {
    kind: 'search', value: { arr: [4, 5, 6, 7, 0, 1, 2], target: 0 }, size: [1, 16], range: [1, 99],
    parse: parseRotated,
    format: v => v.arr.join(', ') + ' | ' + v.target,
    random: (n, rnd) => {
      const set = new Set();
      while (set.size < Math.max(3, n)) set.add(rnd(1, 99));
      const sorted = [...set].sort((a, b) => a - b), k = rnd(0, sorted.length - 1);
      const arr = [...sorted.slice(k), ...sorted.slice(0, k)];
      return { arr, target: Math.random() < 0.8 ? arr[rnd(0, arr.length - 1)] : rnd(1, 99) };
    },
    presets: {
      'Target is the middle value (one look)': { arr: [4, 5, 6, 7, 0, 1, 2], target: 7 },
      'Target missing from the rotated list': { arr: [4, 5, 6, 7, 0, 1, 2], target: 3 },
      'Not rotated at all': { arr: [1, 2, 3, 4, 5, 6, 7], target: 6 },
    },
  },
  legend: [
    { cls: 'cmp', label: 'middle (being checked)' },
    { cls: 'frontier', label: 'the sorted half' },
    { cls: 'dim', label: 'ruled out' },
    { cls: 'done', label: 'found' },
  ],
  code: {
    cpp: `
int searchRotated(const vector<int>& a, int target) {
  int lo = 0, hi = a.size() - 1;                    // @init
  while (lo <= hi) {                                // @loop
    int mid = lo + (hi - lo) / 2;                   // @mid
    if (a[mid] == target) return mid;               // @found
    // the left half is in order when its first value is no bigger than the middle
    if (a[lo] <= a[mid]) {                          // @sorted
      if (a[lo] <= target && target < a[mid])
        hi = mid - 1;                               // @go-left
      else
        lo = mid + 1;                               // @drop-left
    } else {                                        // the right half is in order
      if (a[mid] < target && target <= a[hi])
        lo = mid + 1;                               // @go-right
      else
        hi = mid - 1;                               // @drop-right
    }
  }
  return -1;                                        // @missing
}`,
    py: `
def search_rotated(a, target):
    lo, hi = 0, len(a) - 1                          # @init
    while lo <= hi:                                 # @loop
        mid = (lo + hi) // 2                        # @mid
        if a[mid] == target:                        # @found
            return mid
        # the left half is in order when its first value is no bigger than the middle
        if a[lo] <= a[mid]:                         # @sorted
            if a[lo] <= target < a[mid]:
                hi = mid - 1                        # @go-left
            else:
                lo = mid + 1                        # @drop-left
        else:                                       # the right half is in order
            if a[mid] < target <= a[hi]:
                lo = mid + 1                        # @go-right
            else:
                hi = mid - 1                        # @drop-right
    return -1                                       # @missing`,
    js: `
function searchRotated(a, target) {
  let lo = 0, hi = a.length - 1;                    // @init
  while (lo <= hi) {                                // @loop
    const mid = lo + ((hi - lo) >> 1);              // @mid
    if (a[mid] === target) return mid;              // @found
    // the left half is in order when its first value is no bigger than the middle
    if (a[lo] <= a[mid]) {                          // @sorted
      if (a[lo] <= target && target < a[mid])
        hi = mid - 1;                               // @go-left
      else
        lo = mid + 1;                               // @drop-left
    } else {                                        // the right half is in order
      if (a[mid] < target && target <= a[hi])
        lo = mid + 1;                               // @go-right
      else
        hi = mid - 1;                               // @drop-right
    }
  }
  return -1;                                        // @missing
}`,
  },
  *run({ arr, target }) {
    const n = arr.length;
    let lo = 0, hi = n - 1, looks = 0;
    const outside = () => arr.map((_, i) => i).filter(i => i < lo || i > hi);
    const f = (at, say, { mark = {}, ptr, vars = {}, note } = {}) => ({
      at, say, cells: arr,
      win: lo <= hi ? [lo, hi] : null,
      mark: { dim: outside(), ...mark },
      ptr: ptr || (lo <= hi ? { lo, hi } : {}),
      note: note ?? `target = ${target}`,
      vars: { target, lo, hi, looks, ...vars },
    });
    yield f('init', `Start with the whole list: lo = 0, hi = ${n - 1}. The rotation splits it into two halves, and one of them is always in order.`);
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      looks++;
      yield f('mid', `Middle is index ${mid}, holding ${arr[mid]}.`, { mark: { cmp: [mid] }, ptr: { lo, mid, hi }, vars: { mid } });
      if (arr[mid] === target) {
        yield f('found', `${target} is at index ${mid}. Found after ${looks} look${looks > 1 ? 's' : ''}.`,
          { mark: { done: [mid] }, ptr: { mid }, vars: { mid, result: mid } });
        return;
      }
      if (arr[lo] <= arr[mid]) {
        yield f('sorted', `${arr[lo]} ≤ ${arr[mid]}, so positions ${lo} to ${mid} are in order: the left half is the sorted one.`,
          { mark: { cmp: [mid], frontier: span(lo, mid - 1) }, ptr: { lo, mid, hi }, vars: { mid } });
        if (arr[lo] <= target && target < arr[mid]) {
          yield f('go-left', `${arr[lo]} ≤ ${target} < ${arr[mid]}: the target is inside that sorted half. Drop the right half.`,
            { mark: { cmp: [mid], frontier: span(lo, mid - 1) }, ptr: { lo, mid, hi }, vars: { mid } });
          hi = mid - 1;
        } else {
          yield f('drop-left', `${target} is not between ${arr[lo]} and ${arr[mid]}, so it cannot be in the sorted left half. Drop that half.`,
            { mark: { cmp: [mid], frontier: span(lo, mid - 1) }, ptr: { lo, mid, hi }, vars: { mid } });
          lo = mid + 1;
        }
      } else {
        yield f('sorted', `${arr[lo]} > ${arr[mid]}, so the rotation is on the left. Positions ${mid} to ${hi} are in order: the right half is the sorted one.`,
          { mark: { cmp: [mid], frontier: span(mid + 1, hi) }, ptr: { lo, mid, hi }, vars: { mid } });
        if (arr[mid] < target && target <= arr[hi]) {
          yield f('go-right', `${arr[mid]} < ${target} ≤ ${arr[hi]}: the target is inside the sorted right half. Drop the left half.`,
            { mark: { cmp: [mid], frontier: span(mid + 1, hi) }, ptr: { lo, mid, hi }, vars: { mid } });
          lo = mid + 1;
        } else {
          yield f('drop-right', `${target} is not between ${arr[mid]} and ${arr[hi]}, so it must be in the rotated left half. Drop the sorted right half.`,
            { mark: { cmp: [mid], frontier: span(mid + 1, hi) }, ptr: { lo, mid, hi }, vars: { mid } });
          hi = mid - 1;
        }
      }
      yield f('loop', lo <= hi ? `${hi - lo + 1} candidate${hi - lo ? 's' : ''} left.` : 'Nothing left to check.');
    }
    yield f('missing', `lo passed hi: ${target} is not in the list. Return -1 after ${looks} looks.`, { ptr: {}, vars: { result: -1 } });
  },
  test({ arr, target }, frames) {
    const last = frames[frames.length - 1];
    const want = arr.indexOf(target);
    const got = last.vars.result ?? -1;
    if (got !== want) return `expected index ${want}, got ${got}`;
  },
};
