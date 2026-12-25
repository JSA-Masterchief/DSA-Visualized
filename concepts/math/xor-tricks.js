// Single number with XOR: XOR is 1 for bits that differ and 0 for bits that match. So x ^ x = 0 (a pair cancels),
// x ^ 0 = x, and XOR does not care about order. XOR every value into one accumulator: the pairs cancel out and only
// the number that appears once is left. The grid shows the eight bits of each value and the running accumulator.
const COLS = ['128', '64', '32', '16', '8', '4', '2', '1'];
const bitsOf = v => Array.from({ length: 8 }, (_, c) => (v >> (7 - c)) & 1);

export default {
  viz: 'grid',
  input: {
    kind: 'array', value: [4, 1, 2, 1, 2], size: [1, 11], range: [0, 255],
    parse: text => {
      const a = text.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!a.length || a.some(x => !Number.isInteger(x) || x < 0 || x > 255)) throw new Error('Use whole numbers from 0 to 255, separated by commas.');
      if (a.length > 11) throw new Error('Use 11 numbers or fewer.');
      const count = new Map();
      for (const v of a) count.set(v, (count.get(v) || 0) + 1);
      if ([...count.values()].filter(c => c % 2).length !== 1) throw new Error('Every number should appear twice, except one that appears once, like 4, 1, 2, 1, 2.');
      return a;
    },
    random: (n, rnd) => {
      const pairs = Math.max(1, Math.floor((Math.max(3, n) - 1) / 2));
      const set = new Set();
      while (set.size < pairs + 1) set.add(rnd(0, 255));
      const [single, ...pv] = [...set];
      const a = [single, ...pv, ...pv];
      for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    presets: {
      'The single number comes last': [2, 2, 7],
      'Only one number (no pairs to cancel)': [9],
      'Zero is the answer (the edge case)': [0, 5, 5],
    },
  },
  legend: [
    { cls: 'cur', label: 'value being XORed in' },
    { cls: 'swap', label: 'bits that flip' },
    { cls: 'done', label: 'the single number' },
  ],
  code: {
    cpp: `
// x ^ x = 0 cancels a pair, x ^ 0 = x keeps a single value, and XOR does not care about order.
// Example: 4, 1, 2, 1, 2 gives 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4.
// The single value is never cancelled, because nothing else carries its bits.
int singleNumber(const vector<int>& a) {
  int acc = 0;                       // @init
  for (int x : a)                    // @loop
    acc ^= x;                        // @xor
  return acc;                        // @end
}
// The same answer one bit at a time: bit b of the result is the parity of bit b across the values.
int singleNumberByBits(const vector<int>& a) {     // values are 0..255
  int result = 0;
  for (int bit = 0; bit < 8; bit++) {
    int ones = 0;
    for (int x : a) ones += (x >> bit) & 1;
    if (ones % 2 == 1) result |= 1 << bit;
  }
  return result;
}`,
    py: `
# x ^ x = 0 cancels a pair, x ^ 0 = x keeps a single value, and XOR does not care about order.
# Example: 4, 1, 2, 1, 2 gives 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4.
# The single value is never cancelled, because nothing else carries its bits.
def single_number(a):
    acc = 0                          # @init
    for x in a:                      # @loop
        acc ^= x                     # @xor
    return acc                       # @end

# The same answer one bit at a time: bit b of the result is the parity of bit b across the values.
def single_number_by_bits(a):                     # values are 0..255
    result = 0
    for bit in range(8):
        ones = sum((x >> bit) & 1 for x in a)
        if ones % 2 == 1:
            result |= 1 << bit
    return result`,
    js: `
// x ^ x = 0 cancels a pair, x ^ 0 = x keeps a single value, and XOR does not care about order.
// Example: 4, 1, 2, 1, 2 gives 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4.
// The single value is never cancelled, because nothing else carries its bits.
function singleNumber(a) {
  let acc = 0;                       // @init
  for (const x of a)                 // @loop
    acc ^= x;                        // @xor
  return acc;                        // @end
}
// The same answer one bit at a time: bit b of the result is the parity of bit b across the values.
function singleNumberByBits(a) {                  // values are 0..255
  let result = 0;
  for (let bit = 0; bit < 8; bit++) {
    let ones = 0;
    for (const x of a) ones += (x >> bit) & 1;
    if (ones % 2 === 1) result |= 1 << bit;
  }
  return result;
}`,
  },
  *run(a) {
    const n = a.length;
    let acc = 0;
    const seen = new Set();
    const rowsCells = () => [...a.map(bitsOf), bitsOf(acc)];
    const frame = (at, say, { row = null, flipped = [], done = false, vars = {} } = {}) => {
      const mark = { cur: [], swap: [], done: [] };
      if (row !== null) for (let c = 0; c < 8; c++) mark.cur.push(`${row},${c}`);
      for (const c of flipped) mark.swap.push(`${n},${c}`);
      if (done) for (let c = 0; c < 8; c++) if (bitsOf(acc)[c]) mark.done.push(`${n},${c}`);
      return {
        at, say,
        cells: rowsCells(),
        rowHead: [...a.map(String), 'acc'],
        colHead: COLS,
        size: 38,
        mark,
        vars: { acc, ...vars },
      };
    };
    yield frame('init', `Start with acc = 0. Anything XOR 0 stays the same, so acc begins as 0 in binary.`);
    for (let i = 0; i < n; i++) {
      const v = a[i], before = acc, again = seen.has(v);
      acc ^= v;
      seen.add(v);
      const flipped = [];
      const b0 = bitsOf(before), b1 = bitsOf(acc);
      for (let c = 0; c < 8; c++) if (b0[c] !== b1[c]) flipped.push(c);
      const say = again
        ? `${v} appears again: each bit of it cancels with its earlier copy (1 XOR 1 = 0). acc = ${before} XOR ${v} = ${acc}.`
        : `${v} is new: acc = ${before} XOR ${v} = ${acc}. Its bits are copied in, since 0 XOR bit = bit.`;
      yield frame('xor', say, { row: i, flipped, vars: { 'value': v, 'step': i + 1 } });
    }
    yield frame('end', `Every pair cancelled to 0, and the value left is ${acc}: it is the only number that appeared an odd number of times.`,
      { done: true, vars: { result: acc } });
  },
  test(a, frames) {
    const count = new Map();
    for (const v of a) count.set(v, (count.get(v) || 0) + 1);
    const want = [...count].find(([, c]) => c % 2)[0];
    const got = frames[frames.length - 1].vars.acc;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
