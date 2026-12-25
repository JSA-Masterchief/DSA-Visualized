// Bit tricks on an 8-bit number: x & (x - 1) clears the lowest set bit, so counting how many times you can do it
// counts the 1 bits, and x & (x - 1) = 0 on a non-zero x means x is a power of two. x & -x isolates the lowest bit.
const BITS = 8, MASK = 255;
const bitsOf = v => Array.from({ length: BITS }, (_, c) => (v >> (BITS - 1 - c)) & 1);
// column (0 = leftmost, the 128 bit) of the lowest set bit of v, or -1 for 0
const colOfLowest = v => (v === 0 ? -1 : BITS - 1 - Math.log2(v & -v));
const HEADS = ['x', 'x − 1', 'x & (x − 1)', 'x & −x'];
const COLS = ['128', '64', '32', '16', '8', '4', '2', '1'];

export default {
  viz: 'grid',
  input: { kind: 'number', value: 12, range: [0, 255],
    presets: { 'Power of two (8)': 8, 'Many set bits (107)': 107, 'Zero (the edge case)': 0 } },
  legend: [{ cls: 'cur', label: 'lowest set bit' }, { cls: 'swap', label: 'flipped by x − 1' }, { cls: 'bad', label: 'cleared by x & (x − 1)' }, { cls: 'done', label: 'x & −x: the lowest bit alone' }],
  code: {
    cpp: `
int countBits(unsigned x) {
  int count = 0;
  while (x != 0) {                  // @loop
    x &= x - 1;                     // @clear
    count++;                        // @count
  }
  return count;                     // @end
}
bool isPowerOfTwo(unsigned x) {
  return x != 0 && (x & (x - 1)) == 0;   // @power
}
unsigned lowestBit(unsigned x) {
  return x & -x;                    // @lowest
}`,
    py: `
def count_bits(x):
    count = 0
    while x != 0:                   # @loop
        x &= x - 1                  # @clear
        count += 1                  # @count
    return count                    # @end

def is_power_of_two(x):
    return x != 0 and (x & (x - 1)) == 0      # @power

def lowest_bit(x):
    return x & -x                   # @lowest`,
    js: `
function countBits(x) {
  let count = 0;
  while (x !== 0) {                 // @loop
    x &= x - 1;                     // @clear
    count++;                        // @count
  }
  return count;                     // @end
}
function isPowerOfTwo(x) {
  return x !== 0 && (x & (x - 1)) === 0;   // @power
}
function lowestBit(x) {
  return x & -x;                    // @lowest
}`,
  },
  *run(x0) {
    const isPow = x0 !== 0 && (x0 & (x0 - 1)) === 0;
    const row = (x, y, res) => [bitsOf(x), bitsOf(y), bitsOf(res), bitsOf(x & -x)];
    const frame = (at, say, x, y, res, extra = {}) => ({
      at, say,
      cells: row(x, y, res),
      mark: extra.mark || {},
      rowHead: HEADS, colHead: COLS,
      note: extra.note,
      vars: { x: x0, count: extra.count ?? 0, 'lowest bit': x & -x, ...extra.vars },
    });

    // Intro: the lowest set bit, then the power-of-two rule.
    const low0 = x0 & -x0;
    yield frame(['lowest'], `Start with x = ${x0} (${bitsOf(x0).join('')} in binary). x & −x = ${low0}: that is the lowest set bit.`,
      x0, x0, x0, { mark: { cur: colOfLowest(x0) >= 0 ? [`0,${colOfLowest(x0)}`] : [] } });
    yield frame(['power'], 'Power-of-two rule: x is a power of two only if x ≠ 0 and x & (x − 1) = 0. The first step below checks that.',
      x0, (x0 - 1) & MASK, x0 & ((x0 - 1) & MASK), { vars: { 'power of 2': 'checking' } });

    // Loop: each step clears the lowest set bit and counts it.
    let x = x0, count = 0;
    while (x !== 0) {
      const y = (x - 1) & MASK, res = x & y, low = x & -x;
      count++;
      const bx = bitsOf(x), by = bitsOf(y), br = bitsOf(res);
      const mark = { cur: [], swap: [], bad: [], done: [] };
      mark.cur.push(`0,${colOfLowest(x)}`);
      mark.done.push(`3,${colOfLowest(x)}`);
      for (let c = 0; c < BITS; c++) {
        if (bx[c] !== by[c]) mark.swap.push(`1,${c}`);
        if (bx[c] === 1 && br[c] === 0) mark.bad.push(`2,${c}`);
      }
      let say = `${x} & ${y} = ${res}: the lowest 1 bit (${low}) is cleared. Count ${count}.`;
      if (count === 1) say = res === 0
        ? `${x} & ${y} = 0: the lowest 1 bit (${low}) is the only one, so x is a power of two.`
        : `${x} & ${y} = ${res}: the lowest 1 bit (${low}) is cleared, but more bits remain. Not a power of two.`;
      yield frame(['clear', 'count'], say, x, y, res, { mark, note: `x & (x − 1) = ${res}`, count,
        vars: { 'power of 2': isPow ? 'yes' : 'no' } });
      x = res;
    }

    // Done: the count and the power-of-two answer.
    const pow = isPow ? 'yes' : 'no';
    const powText = isPow ? `${x0} is a power of two.` : x0 === 0 ? '0 is not a power of two: the check needs x ≠ 0.' : `${x0} is not a power of two.`;
    yield frame(['end'], `Done: ${count} set bit${count === 1 ? '' : 's'} in ${x0}. ${powText}`,
      x0, 0, 0, { count, mark: { done: bitsOf(x0).map((b, c) => b ? `0,${c}` : null).filter(Boolean) }, vars: { x: x0, 'power of 2': pow } });
  },
  test(x0, frames) {
    const want = [...x0.toString(2)].filter(c => c === '1').length;
    const last = frames[frames.length - 1];
    if (last.vars.count !== want) return `count of set bits should be ${want}, got ${last.vars.count}`;
    const pow = x0 !== 0 && (x0 & (x0 - 1)) === 0 ? 'yes' : 'no';
    if (last.vars['power of 2'] !== pow) return `power of two should be ${pow}`;
    if (frames[0].vars['lowest bit'] !== (x0 & -x0)) return 'lowest bit is wrong';
  },
};
