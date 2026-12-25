// Euclid's algorithm: gcd(a, b) equals gcd(b, a mod b), because any number that divides both a and b also divides
// the remainder. Repeat until the remainder is 0; the last non-zero value is the greatest common divisor.
const parsePair = text => {
  const nums = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (nums.length !== 2 || nums.some(x => !Number.isInteger(x))) throw new Error('Write two whole numbers, like 48, 18.');
  const [a, b] = nums;
  if (a < 1 || b < 1) throw new Error('Use positive numbers.');
  if (a > 1e9 || b > 1e9) throw new Error('Keep both numbers up to 1000000000.');
  return { a, b };
};

export default {
  viz: 'array',
  input: { kind: 'pair', value: { a: 48, b: 18 },
    presets: {
      'Consecutive Fibonacci numbers (many steps)': { a: 89, b: 55 },
      'One divides the other': { a: 100, b: 25 },
      'Coprime: the answer is 1': { a: 35, b: 12 },
    },
    parse: parsePair,
    format: v => `${v.a}, ${v.b}`,
    random: () => ({ a: 10 + Math.floor(Math.random() * 990), b: 2 + Math.floor(Math.random() * 498) }) },
  legend: [{ cls: 'cur', label: 'pair being reduced' }, { cls: 'cmp', label: 'a is divided by b' }, { cls: 'done', label: 'gcd found' }],
  code: {
    cpp: `
int gcd(int a, int b) {
  while (b != 0) {                                   // @check
    int r = a % b;                                   // @mod
    a = b;                                           // @shift
    b = r;
  }
  return a;                                          // @end
}`,
    py: `
def gcd(a, b):
    while b != 0:                                    # @check
        r = a % b                                    # @mod
        a, b = b, r                                  # @shift
    return a                                         # @end`,
    js: `
function gcd(a, b) {
  while (b !== 0) {                                  // @check
    const r = a % b;                                 // @mod
    a = b;                                           // @shift
    b = r;
  }
  return a;                                          // @end
}`,
  },
  *run({ a, b }) {
    const rows = [];
    let steps = 0;
    const fr = (at, say, { cells, mark = {}, note = '', row = null, vars = {} }) => ({
      at, say, cells, mark, ptr: { a: 0, b: 1 }, note,
      table: { cols: [{ id: 'a', label: 'a' }, { id: 'b', label: 'b' }, { id: 'r', label: 'a mod b' }], rows: rows.map(x => ({ ...x, cells: { ...x.cells }, cls: { ...(x.cls || {}) } })) },
      vars: { a: cells[0], b: cells[1], ...vars },
    });
    yield fr('check', `gcd(${a}, ${b}). While b is not 0, replace the pair (a, b) with (b, a mod b).`, { cells: [a, b], mark: { cur: [0, 1] } });
    let x = a, y = b;
    while (y !== 0) {
      const r = x % y;
      steps++;
      rows.push({ id: 's' + steps, label: `step ${steps}`, cells: { a: x, b: y, r }, cls: { r: 'cur' } });
      yield fr('mod', `${x} mod ${y} = ${r}. That remainder is what is left after dividing ${x} by ${y}.`, { cells: [x, y], mark: { cmp: [0, 1] }, note: `${x} mod ${y} = ${r}`, vars: { 'a mod b': r } });
      rows[rows.length - 1].cls = {};
      x = y; y = r;
      yield fr('shift', `The pair becomes (${x}, ${y}). The gcd of the old pair equals the gcd of this one.`, { cells: [x, y], mark: { cur: [0, 1] }, vars: { 'a mod b': '-' } });
    }
    yield fr('end', `b is 0, so the greatest common divisor of ${a} and ${b} is ${x}. Found in ${steps} step${steps === 1 ? '' : 's'}.`, { cells: [x, 0], mark: { done: [0] }, vars: { gcd: x, steps } });
  },
  test({ a, b }, frames) {
    let want = 1;
    for (let d = Math.min(a, b); d >= 1; d--) if (a % d === 0 && b % d === 0) { want = d; break; }
    const got = frames[frames.length - 1].vars.gcd;
    if (got !== want) return `gcd(${a}, ${b}) should be ${want}, got ${got}`;
  },
};
