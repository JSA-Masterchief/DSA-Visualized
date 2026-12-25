// Jump search: on sorted data, jump ahead one block at a time (block size = √n), checking the last value of each
// block. Once a block's last value is big enough, the target can only be in that block, so scan it one by one.
export default {
  viz: 'array',
  input: { kind: 'search', value: { arr: [2, 5, 9, 12, 16, 20, 25, 31, 36, 42, 47, 55, 60, 71, 80, 91], target: 36 }, size: [1, 16], range: [1, 99],
    presets: { 'Target in the last block': { arr: [2, 5, 9, 12, 16, 20, 25, 31, 36, 42, 47, 55, 60, 71, 80, 91], target: 91 },
      'Missing inside a block': { arr: [2, 5, 9, 12, 16, 20, 25, 31, 36, 42, 47, 55, 60, 71, 80, 91], target: 37 },
      'Missing past the end': { arr: [2, 5, 9, 12, 16, 20, 25, 31, 36, 42, 47, 55, 60, 71, 80, 91], target: 99 } } },
  legend: [{ cls: 'cur', label: 'block end (jump check)' }, { cls: 'cmp', label: 'scanning this block' }, { cls: 'dim', label: 'jumped over' }, { cls: 'done', label: 'found' }],
  code: {
    cpp: `
int jumpSearch(const vector<int>& a, int x) {
  int n = a.size();
  int m = sqrt(n), prev = 0, step = m;       // @init
  while (a[min(step, n) - 1] < x) {          // @jump
    prev = step;                             // @skip
    step += m;
    if (prev >= n) return -1;                // @missing
  }
  for (int i = prev; i < min(step, n); i++)  // @scan
    if (a[i] == x) return i;                 // @found
  return -1;                                 // @missing
}`,
    py: `
import math

def jump_search(a, x):
    n = len(a)
    m = int(math.sqrt(n))
    prev, step = 0, m                        # @init
    while a[min(step, n) - 1] < x:           # @jump
        prev = step                          # @skip
        step += m
        if prev >= n:                        # @missing
            return -1
    for i in range(prev, min(step, n)):      # @scan
        if a[i] == x:                        # @found
            return i
    return -1                                # @missing`,
    js: `
function jumpSearch(a, x) {
  const n = a.length, m = Math.floor(Math.sqrt(n));  // @init
  let prev = 0, step = m;
  while (a[Math.min(step, n) - 1] < x) {     // @jump
    prev = step;                             // @skip
    step += m;
    if (prev >= n) return -1;                // @missing
  }
  for (let i = prev; i < Math.min(step, n); i++)     // @scan
    if (a[i] === x) return i;                // @found
  return -1;                                 // @missing
}`,
  },
  *run({ arr, target }) {
    const a = [...arr].sort((p, q) => p - q), n = a.length, x = target;
    const m = Math.floor(Math.sqrt(n));
    let prev = 0, step = m, jumps = 0;
    const idx = (lo, hi) => Array.from({ length: Math.max(0, hi - lo) }, (_, k) => lo + k);
    const f = (at, say, { mark = {}, ptr = {}, win, result } = {}) => ({
      at, say,
      cells: a,
      mark: { dim: idx(0, Math.min(prev, n)), ...mark },
      ptr,
      win,
      note: `block size √${n} ≈ ${m}`,
      vars: { x, block: m, jumps, prev: Math.min(prev, n), ...(result === undefined ? {} : { result }) },
    });
    yield f('init', `Block size m = √${n} = ${m}. Jump ahead ${m} at a time, checking the last value of each block.`, { ptr: { prev, k: step - 1 } });
    while (true) {
      const end = Math.min(step, n) - 1;
      jumps++;
      yield f('jump', `Check a[${end}] = ${a[end]}. ${a[end] >= x ? `${a[end]} ≥ ${x}: ${x} can only be in this block, from index ${prev} to ${end}.` : `${a[end]} < ${x}: ${x} is further right.`}`,
        { mark: { cur: [end] }, ptr: { prev, k: end }, win: [prev, end] });
      if (!(a[end] < x)) break;
      prev = step;
      step += m;
      if (prev >= n) {
        yield f('missing', `The jump went past the end of the array with no block that can hold ${x}. Return -1.`, { result: -1 });
        return;
      }
      yield f('skip', `Skip ahead: the next block starts at index ${prev}.`, { ptr: { prev }, win: undefined });
    }
    for (let i = prev; i < Math.min(step, n); i++) {
      const hit = a[i] === x;
      if (hit) {
        yield f('found', `${a[i]} = ${x}: found it at index ${i} after ${jumps} jump${jumps > 1 ? 's' : ''} and a scan.`,
          { mark: { done: [i] }, ptr: { i }, win: [prev, Math.min(step, n) - 1], result: i });
        return;
      }
      yield f('scan', `${a[i]} ≠ ${x}: scan on to index ${i + 1}.`, { mark: { cmp: [i] }, ptr: { i }, win: [prev, Math.min(step, n) - 1] });
    }
    yield f('missing', `Scanned the block and ${x} is not in it. Return -1.`, { result: -1 });
  },
  test({ arr, target }, frames) {
    const got = frames[frames.length - 1].vars.result;
    const want = arr.indexOf(target);
    if (got !== want) return `expected index ${want}, got ${got}`;
  },
};
