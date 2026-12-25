// Monotonic queue: sliding window maximum. Keep a deque of indices whose values decrease from front to back. The
// front is always the maximum of the current window. A new value removes smaller values from the back (they can
// never be a maximum again), and the front is dropped once it slides out of the window.

function parse(text) {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the numbers, then | and the window size: 1, 3, -1, -3, 5, 3, 6, 7 | 3');
  const nums = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
  if (!nums.length || nums.some(x => !Number.isFinite(x))) throw new Error('Write the numbers separated by commas.');
  if (nums.length > 15) throw new Error('Keep the list to 15 numbers or fewer.');
  const k = Number(parts[1].trim());
  if (!Number.isInteger(k) || k < 1 || k > nums.length) throw new Error(`The window size must be a whole number from 1 to ${nums.length}.`);
  return { nums, k };
}

function format({ nums, k }) {
  return `${nums.join(', ')} | ${k}`;
}

function random(n, rnd) {
  const len = Math.min(12, Math.max(5, n));
  const nums = Array.from({ length: len }, () => rnd(1, 20));
  return { nums, k: rnd(2, Math.min(4, len)) };
}

export default {
  viz: 'array',
  input: {
    value: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
    size: [5, 12], parse, format, random,
    presets: {
      'Window of 1 (each value is its own maximum)': { nums: [4, 2, 7], k: 1 },
      'Window as big as the list': { nums: [3, 9, 2, 5], k: 4 },
      'Falling values (the front leaves every time)': { nums: [9, 8, 7, 6, 5, 4], k: 3 },
    },
  },
  legend: [{ cls: 'cur', label: 'value being added' }, { cls: 'cmp', label: 'being dropped' }, { cls: 'done', label: 'window maximum' }],
  code: {
    cpp: `
vector<int> maxSlidingWindow(const vector<int>& a, int k) {
  vector<int> out;
  deque<int> dq;                                    // indices, values decreasing from front to back
  for (int i = 0; i < (int)a.size(); i++) {         // @scan
    while (!dq.empty() && a[dq.back()] <= a[i])     // @drop
      dq.pop_back();
    dq.push_back(i);                                // @push
    if (dq.front() <= i - k) dq.pop_front();        // @expire
    if (i >= k - 1) out.push_back(a[dq.front()]);   // @max
  }
  return out;                                       // @end
}`,
    py: `
from collections import deque

def max_sliding_window(a, k):
    out, dq = [], deque()                           # dq holds indices, values decreasing
    for i in range(len(a)):                         # @scan
        while dq and a[dq[-1]] <= a[i]:             # @drop
            dq.pop()
        dq.append(i)                                # @push
        if dq[0] <= i - k:                          # @expire
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])                    # @max
    return out                                      # @end`,
    js: `
function maxSlidingWindow(a, k) {
  const out = [], dq = [];                          // dq holds indices, values decreasing
  for (let i = 0; i < a.length; i++) {              // @scan
    while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();   // @drop
    dq.push(i);                                     // @push
    if (dq[0] <= i - k) dq.shift();                 // @expire
    if (i >= k - 1) out.push(a[dq[0]]);             // @max
  }
  return out;                                       // @end
}`,
  },
  *run({ nums, k }) {
    const n = nums.length;
    const dq = [];                                  // indices, values decreasing from front to back
    const out = Array(n).fill(null);
    const computed = [];
    const frame = (at, say, { i = null, cmp = [], vars = {} } = {}) => {
      const front = dq.length ? dq[0] : null, back = dq.length ? dq[dq.length - 1] : null;
      return {
        at, say,
        cells: nums.slice(),
        mark: { cur: i === null ? [] : [i], cmp, done: [...computed] },
        win: i === null ? undefined : [Math.max(0, i - k + 1), i],
        ptr: { i, front, back },
        rows: [{ label: 'window max', cells: out.slice(), mark: { done: [...computed] } }],
        lists: [{ title: 'deque of index:value (front = largest)', items: dq.map(j => ({ id: 'd' + j, label: `${j}:${nums[j]}`, cls: j === front ? 'cur' : '' })) }],
        vars: { i: i === null ? '-' : i, window: i === null ? '-' : `${Math.max(0, i - k + 1)}..${i}`, max: front === null ? '-' : nums[front], ...vars },
      };
    };
    for (let i = 0; i < n; i++) {
      yield frame('scan', `Read ${nums[i]} at index ${i}. The window now covers indices ${Math.max(0, i - k + 1)} to ${i}.`, { i });
      while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) {
        const j = dq[dq.length - 1];
        yield frame('drop', `${nums[j]} is not bigger than ${nums[i]}, and ${nums[i]} is newer. ${nums[j]} can never be the maximum again, so drop it.`,
          { i, cmp: [j] });
        dq.pop();
      }
      dq.push(i);
      yield frame('push', `Add index ${i} at the back. The deque is now ${dq.map(j => nums[j]).join(' ≥ ')}.`, { i });
      if (dq[0] <= i - k) {
        const j = dq[0];
        yield frame('expire', `Index ${j} is outside the window now, so take it off the front.`, { i, cmp: [j] });
        dq.shift();
      }
      if (i >= k - 1) {
        out[i] = nums[dq[0]];
        computed.push(i);
        yield frame('max', `The window ${Math.max(0, i - k + 1)}..${i} has maximum ${out[i]}. It is at the front of the deque.`, { i });
      }
    }
    yield frame('end', `Done. The window maxima are ${out.filter(x => x !== null).join(', ')}.`, {});
  },
  test({ nums, k }, frames) {
    const want = nums.map((_, i) => (i < k - 1 ? null : Math.max(...nums.slice(i - k + 1, i + 1))));
    const got = frames[frames.length - 1].rows[0].cells;
    if (JSON.stringify(got) !== JSON.stringify(want)) return `window maxima [${got}], expected [${want}]`;
  },
};
