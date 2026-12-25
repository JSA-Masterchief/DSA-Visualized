// Fast exponentiation (square-and-multiply): read the exponent's bits from the most significant end. For each bit,
// square the result, and multiply by the base when the bit is 1. An exponent of about n needs only log2(n) squarings.
const range = k => Array.from({ length: k }, (_, x) => x);

const parse = text => {
  const nums = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (nums.length !== 3 || nums.some(x => !Number.isInteger(x))) throw new Error('Write base, exponent and modulus, like 3, 13, 1000.');
  const [base, exp, mod] = nums;
  if (base < 0 || exp < 0 || exp > 100000) throw new Error('The base must be 0 or more, and the exponent from 0 to 100000.');
  if (mod < 2 || mod > 1000000) throw new Error('The modulus must be a whole number from 2 to 1000000.');
  return { base, exp, mod };
};

export default {
  viz: 'grid',
  input: { kind: 'pair', value: { base: 3, exp: 13, mod: 1000 },
    presets: {
      'Small: 2 to the power 10': { base: 2, exp: 10, mod: 1000 },
      'Large exponent: 7 to the power 1000': { base: 7, exp: 1000, mod: 13 },
      'Exponent zero: anything to the power 0 is 1': { base: 5, exp: 0, mod: 7 },
    },
    parse,
    format: v => `${v.base}, ${v.exp}, ${v.mod}`,
    random: (n, rnd) => ({ base: rnd(2, 50), exp: rnd(0, 200), mod: rnd(2, 1000) }) },
  legend: [{ cls: 'cur', label: 'bit being read' }, { cls: 'done', label: 'bits already read' }],
  code: {
    cpp: `
long long powMod(long long b, long long e, long long m) {
  b %= m;                                            // @init
  vector<int> bits;
  do { bits.push_back(e & 1); e >>= 1; } while (e > 0);   // @bits
  reverse(bits.begin(), bits.end());                 // most significant bit first
  long long result = 1 % m;
  for (int bit : bits) {                             // @bit
    result = result * result % m;                    // @square
    if (bit) result = result * b % m;                // @multiply
  }
  return result;                                     // @end
}`,
    py: `
def pow_mod(b, e, m):
    b %= m                                           # @init
    bits = bin(e)[2:]                                # @bits, most significant first
    result = 1 % m
    for bit in bits:                                 # @bit
        result = result * result % m                 # @square
        if bit == '1':
            result = result * b % m                  # @multiply
    return result                                    # @end`,
    js: `
function powMod(b, e, m) {
  b %= m;                                            // @init
  const bits = e.toString(2);                        // @bits, most significant first
  let result = 1 % m;
  for (const bit of bits) {                          // @bit
    result = (result * result) % m;                  // @square
    if (bit === '1') result = (result * b) % m;      // @multiply
  }
  return result;                                     // @end
}`,
  },
  *run({ base, exp, mod }) {
    const bits = exp.toString(2), L = bits.length;
    const B = base % mod;
    const cells = [bits.split('').map(Number)];
    let result = 1 % mod, prefix = 0;
    const fr = (at, say, { k = null, cur = null, note = '' } = {}) => ({
      at, say, cells, note,
      mark: { done: range(k ?? L).map(x => `0,${x}`), cur: cur === null ? [] : [`0,${cur}`] },
      colHead: bits.split('').map((_, x) => `2^${L - 1 - x}`),
      vars: { base: B, exponent: exp, 'bits read': prefix, result, bit: k === null ? '-' : (bits[k] ?? '-') },
    });
    yield fr('init', `Compute ${base}^${exp} mod ${mod}. The exponent ${exp} is ${bits} in binary, so it is built from the bits below.`, { k: 0, note: `${exp} = ${bits} in binary` });
    for (let k = 0; k < L; k++) {
      const bit = bits[k];
      prefix = prefix * 2 + Number(bit);
      yield fr('bit', `Bit ${k + 1} of ${L} is ${bit}. Reading so far: ${prefix}, so the exponent is doubled and maybe increased by one.`, { k, cur: k });
      const sq = result;
      result = (result * result) % mod;
      yield fr('square', `Square the result: ${sq}² mod ${mod} = ${result}. The power doubles.`, { k, cur: k });
      if (bit === '1') {
        const before = result;
        result = (result * B) % mod;
        yield fr('multiply', `The bit is 1, so multiply by the base: ${before} × ${B} mod ${mod} = ${result}.`, { k, cur: k });
      }
    }
    yield fr('end', `${base}^${exp} mod ${mod} = ${result}. That took ${L} squaring${L === 1 ? '' : 's'}, not ${exp} multiplications.`, { k: L });
  },
  test({ base, exp, mod }, frames) {
    let want = 1n % BigInt(mod);
    const B = BigInt(base) % BigInt(mod), M = BigInt(mod);
    for (let k = 0; k < exp; k++) want = (want * B) % M;
    const got = frames[frames.length - 1].vars.result;
    if (BigInt(got) !== want) return `${base}^${exp} mod ${mod} should be ${want}, got ${got}`;
  },
};
