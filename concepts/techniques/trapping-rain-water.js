// Trapping rain water: a bar holds water up to the lower of the tallest bar on its left and the tallest bar on its
// right. Two pointers walk in from both ends. The side with the lower wall is decided by its own running maximum,
// because the other side has a wall at least as tall. So that bar's water is known now, and the pointer moves on.
export default {
  viz: 'bars',
  input: {
    kind: 'array', value: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], size: [1, 16], range: [0, 5],
    presets: {
      'Deep basin': [4, 2, 0, 3, 2, 5],
      'Staircase (no water)': [1, 2, 3, 4, 5],
      'Flat ground (no water)': [3, 3, 3],
    },
  },
  legend: [
    { cls: 'cmp', label: 'the two walls being compared' },
    { cls: 'cur', label: 'the bar being settled' },
    { cls: 'visited', label: 'water settled' },
    { cls: 'slot', label: 'water held above the bar (buffer row)' },
  ],
  code: {
    cpp: `
int trap(const vector<int>& h) {
  int n = h.size(), left = 0, right = n - 1;            // @init
  int leftMax = 0, rightMax = 0, total = 0;             // @init
  while (left < right) {                                // @loop
    if (h[left] < h[right]) {                           // @pick
      if (h[left] >= leftMax) leftMax = h[left];        // @raise
      else total += leftMax - h[left];                  // @fill
      left++;                                           // @move
    } else {
      if (h[right] >= rightMax) rightMax = h[right];    // @raise
      else total += rightMax - h[right];                // @fill
      right--;                                          // @move
    }
  }
  return total;                                         // @end
}`,
    py: `
def trap(h):
    n = len(h)                                          # @init
    left, right = 0, n - 1
    left_max = right_max = total = 0                    # @init
    while left < right:                                 # @loop
        if h[left] < h[right]:                          # @pick
            if h[left] >= left_max:                     # @raise
                left_max = h[left]
            else:
                total += left_max - h[left]             # @fill
            left += 1                                   # @move
        else:
            if h[right] >= right_max:                   # @raise
                right_max = h[right]
            else:
                total += right_max - h[right]           # @fill
            right -= 1                                  # @move
    return total                                        # @end`,
    js: `
function trap(h) {
  let n = h.length, left = 0, right = n - 1;            // @init
  let leftMax = 0, rightMax = 0, total = 0;             // @init
  while (left < right) {                                // @loop
    if (h[left] < h[right]) {                           // @pick
      if (h[left] >= leftMax) leftMax = h[left];        // @raise
      else total += leftMax - h[left];                  // @fill
      left++;                                           // @move
    } else {
      if (h[right] >= rightMax) rightMax = h[right];    // @raise
      else total += rightMax - h[right];                // @fill
      right--;                                          // @move
    }
  }
  return total;                                         // @end
}`,
  },
  *run(h) {
    const n = h.length;
    let left = 0, right = n - 1, leftMax = 0, rightMax = 0, total = 0;
    const water = h.map(() => null);           // settled water per index, null until decided
    const f = (at, say, { cur = [], cmp = [], vars = {} } = {}) => ({
      at, say,
      bars: h.map((v, i) => ({ id: i, v })),
      aux: water.flatMap((w, i) => (w === null ? [] : [{ id: 'w' + i, v: w, slot: i }])),
      auxLabel: 'water held',
      mark: { visited: water.flatMap((w, i) => (w === null || cur.includes(i) || cmp.includes(i) ? [] : [i])), cur, cmp: cmp.filter(i => !cur.includes(i)) },
      ptr: { left, right },
      note: `left wall ${leftMax} · right wall ${rightMax} · water ${total}`,
      vars: { left, right, leftMax, rightMax, total, ...vars },
    });
    yield f('init', `Walls start at both ends: left at index ${left}, right at index ${right}. No tallest wall yet, and no water.`);
    while (left < right) {
      yield f('pick', `h[${left}] = ${h[left]} and h[${right}] = ${h[right]}. ${h[left] < h[right]
        ? 'The left side is lower, so it is settled from the left.'
        : 'The right side is lower or equal, so it is settled from the right.'}`, { cmp: [left, right] });
      if (h[left] < h[right]) {
        if (h[left] >= leftMax) {
          leftMax = h[left]; water[left] = 0;
          yield f('raise', `${h[left]} is a new tallest bar on the left. It holds no water.`, { cur: [left], cmp: [left, right] });
        } else {
          const w = leftMax - h[left];
          total += w; water[left] = w;
          yield f('fill', `The tallest bar on the left is ${leftMax}, so index ${left} holds ${leftMax} − ${h[left]} = ${w}.`, { cur: [left], cmp: [left, right] });
        }
        left++;
        yield f('move', `Move the left pointer to index ${left}.`);
      } else {
        if (h[right] >= rightMax) {
          rightMax = h[right]; water[right] = 0;
          yield f('raise', `${h[right]} is a new tallest bar on the right. It holds no water.`, { cur: [right], cmp: [left, right] });
        } else {
          const w = rightMax - h[right];
          total += w; water[right] = w;
          yield f('fill', `The tallest bar on the right is ${rightMax}, so index ${right} holds ${rightMax} − ${h[right]} = ${w}.`, { cur: [right], cmp: [left, right] });
        }
        right--;
        yield f('move', `Move the right pointer to index ${right}.`);
      }
    }
    yield f('end', `The pointers met. Total water held: ${total}.`, { vars: { answer: total } });
  },
  test(h, frames) {
    let want = 0;
    for (let i = 0; i < h.length; i++) {
      let lm = 0, rm = 0;
      for (let j = 0; j <= i; j++) lm = Math.max(lm, h[j]);
      for (let j = i; j < h.length; j++) rm = Math.max(rm, h[j]);
      want += Math.max(0, Math.min(lm, rm) - h[i]);
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
