// Digit math on one whole number. Taking digits off with % 10 and / 10 counts them and builds the reversed number,
// which decides whether the number is a palindrome. Raising each digit to the digit count and adding the results
// gives the Armstrong sum. Divisors come in pairs (d, n / d), so checking d only up to the square root finds them
// all. A number with exactly two divisors, 1 and itself, is prime.
const parse = text => {
  const t = text.trim();
  if (!/^\d+$/.test(t)) throw new Error('Write one whole number from 1 to 9999, like 153.');
  const n = Number(t);
  if (n < 1 || n > 9999) throw new Error('Use a whole number from 1 to 9999.');
  return n;
};

export default {
  viz: 'grid',
  input: {
    kind: 'number', value: 153, range: [1, 9999], parse,
    presets: { 'Armstrong: 153 = 1³ + 5³ + 3³': 153, 'Palindrome: 121 (11 × 11)': 121, 'Prime: 97': 97 },
  },
  legend: [{ cls: 'cur', label: 'digit or divisor being checked' }, { cls: 'done', label: 'reversed so far, or a divisor found' },
    { cls: 'dim', label: 'ruled out' }, { cls: 'bad', label: 'digits that do not match' }],
  code: {
    cpp: `
void analyze(int n) {
  string s = to_string(n);                             // @init
  int k = s.size(), rev = 0, x = n;
  while (x > 0) {                                      // @count
    rev = rev * 10 + x % 10;                           // @reverse
    x /= 10;
  }
  bool palindrome = (rev == n);                        // @palindrome
  long long sum = 0;
  for (char c : s) {                                   // @armstrong
    long long p = 1;
    for (int t = 0; t < k; t++) p *= c - '0';
    sum += p;
  }
  bool armstrong = (sum == n);
  vector<int> divs;
  for (int d = 1; d * d <= n; d++) {                   // @divisor
    if (n % d == 0) {                                  // @divides
      divs.push_back(d);
      if (d != n / d) divs.push_back(n / d);
    }
  }
  bool prime = n > 1 && divs.size() == 2;              // @prime
}                                                      // @end`,
    py: `
import math

def analyze(n):
    digits = str(n)                                    # @init
    k, rev, x = len(digits), 0, n
    while x > 0:                                       # @count
        rev = rev * 10 + x % 10                        # @reverse
        x //= 10
    palindrome = rev == n                              # @palindrome
    total = sum(int(c) ** k for c in digits)           # @armstrong
    armstrong = total == n
    divs = []
    for d in range(1, math.isqrt(n) + 1):              # @divisor
        if n % d == 0:                                 # @divides
            divs.append(d)
            if d != n // d:
                divs.append(n // d)
    prime = n > 1 and len(divs) == 2                   # @prime
    return palindrome, armstrong, divs, prime          # @end`,
    js: `
function analyze(n) {
  const digits = String(n);                            // @init
  const k = digits.length;
  let rev = 0, x = n;
  while (x > 0) {                                      // @count
    rev = rev * 10 + (x % 10);                         // @reverse
    x = Math.floor(x / 10);
  }
  const palindrome = rev === n;                        // @palindrome
  let sum = 0;
  for (const c of digits) sum += Number(c) ** k;       // @armstrong
  const armstrong = sum === n;
  const divs = [];
  for (let d = 1; d * d <= n; d++) {                   // @divisor
    if (n % d === 0) {                                 // @divides
      divs.push(d);
      if (d !== n / d) divs.push(n / d);
    }
  }
  const prime = n > 1 && divs.length === 2;            // @prime
  return { palindrome, armstrong, divs, prime };       // @end
}`,
  },
  *run(n) {
    const digits = String(n).split('').map(Number), k = digits.length;
    const known = { digits: k };
    const pad = arr => Array.from({ length: k }, (_, i) => (i < arr.length ? arr[i] : null));
    const frame = (at, say, { rows = [['digits', digits]], mark = {}, lists, note = '' } = {}) => ({
      at, say, cells: rows.map(r => r[1]), rowHead: rows.map(r => r[0]), mark, note, lists, vars: { ...known },
    });

    // 1. count the digits and build the reversed number, one digit at a time
    yield frame('init', `${n} has ${k} digit${k > 1 ? 's' : ''}. The first row holds them; the second will hold them reversed.`,
      { rows: [['digits', digits], ['reversed', pad([])]] });
    let x = n, rev = 0;
    const revDigits = [];
    while (x > 0) {
      const d = x % 10;
      x = Math.floor(x / 10);
      rev = rev * 10 + d;
      revDigits.push(d);
      const j = k - revDigits.length;
      yield frame('reverse', `Last digit ${d} goes first in the reversed number. Reversed so far: ${rev}.`, {
        rows: [['digits', digits], ['reversed', pad(revDigits)]],
        mark: {
          cur: [`0,${j}`],
          dim: Array.from({ length: k - j - 1 }, (_, t) => `0,${j + 1 + t}`),
          done: revDigits.map((_, t) => `1,${t}`),
        },
        note: `reversed so far: ${rev}`,
      });
    }
    known.reversed = rev;
    const reversedRow = () => [['digits', digits], ['reversed', pad(revDigits)]];

    // 2. palindrome: the number equals its reverse
    const pal = rev === n;
    known.palindrome = pal ? 'yes' : 'no';
    yield frame('palindrome', pal ? `${rev} read backwards is ${n} again: a palindrome.` : `${rev} is not ${n}, so it is not a palindrome. Mismatched digits are shown in coral.`, {
      rows: reversedRow(),
      mark: pal ? { done: [...digits.map((_, j) => `0,${j}`), ...digits.map((_, j) => `1,${j}`)] }
        : { bad: digits.map((d, j) => (d !== revDigits[j] ? `0,${j}` : null)).filter(Boolean) },
    });

    // 3. Armstrong: each digit to the power of the digit count, then add
    const powers = digits.map(d => d ** k);
    let sum = 0;
    for (let j = 0; j < k; j++) {
      sum += powers[j];
      yield frame('armstrong', `${digits[j]}^${k} = ${powers[j]}. Running sum: ${sum}.`, {
        rows: [['digits', digits], [`digit^${k}`, pad(powers.slice(0, j + 1))]],
        mark: { cur: [`0,${j}`], done: powers.slice(0, j).map((_, t) => `1,${t}`) },
      });
    }
    const arm = sum === n;
    known.armstrong = arm ? 'yes' : 'no';
    yield frame('armstrong', `${powers.join(' + ')} = ${sum}: ${arm ? `the same as ${n}, so it is an Armstrong number.` : `not ${n}, so it is not an Armstrong number.`}`, {
      rows: [['digits', digits], [`digit^${k}`, pad(powers)]],
      mark: { done: powers.map((_, t) => `1,${t}`) },
    });

    // 4. divisors: check d up to the square root; each hit gives a pair (d, n / d)
    const s = Math.floor(Math.sqrt(n)), W = 10;
    const cellOf = v => `${Math.floor((v - 1) / W)},${(v - 1) % W}`;
    const candRows = Array.from({ length: Math.ceil(s / W) }, (_, r) => [String(r * W + 1),
      Array.from({ length: W }, (_, c) => (r * W + c + 1 <= s ? r * W + c + 1 : null))]);
    const divs = [], pairs = [], checked = [];
    const divMark = cur => ({
      cur: cur ? [cellOf(cur)] : [],
      done: checked.filter(v => divs.includes(v)).map(cellOf),
      dim: checked.filter(v => !divs.includes(v) && v !== cur).map(cellOf),
    });
    const pairList = () => [{ title: 'divisor pairs', items: pairs.map((p, t) => ({ id: 'p' + t, label: p, cls: 'done' })) }];
    yield frame('divisor', `Divisors come in pairs. Check d from 1 up to the square root of ${n}, about ${Math.sqrt(n).toFixed(1)}. Each divisor below the root has a partner above it.`,
      { rows: candRows });
    for (let d = 1; d <= s; d++) {
      checked.push(d);
      if (n % d === 0) {
        divs.push(d);
        if (d !== n / d) divs.push(n / d);
        pairs.push(d === n / d ? `${d}` : `${d} × ${n / d}`);
        yield frame('divides', `${n} ÷ ${d} = ${n / d} with no remainder. ${d === n / d ? `${d} is its own partner.` : `${d} and ${n / d} are a divisor pair.`}`,
          { rows: candRows, mark: divMark(d), lists: pairList() });
      } else {
        yield frame('divisor', `${n} mod ${d} = ${n % d}: ${d} is not a divisor.`, { rows: candRows, mark: divMark(d), lists: pairList() });
      }
    }

    // 5. prime: exactly two divisors, 1 and n
    const sorted = [...divs].sort((a, b) => a - b);
    const prime = n > 1 && divs.length === 2;
    known.divisors = divs.length;
    known.prime = prime ? 'yes' : 'no';
    const primeWhy = prime ? 'Only 1 and itself, so it is prime.' : n === 1 ? '1 is not prime.' : `${divs.length} divisors, so it is not prime.`;
    yield frame('prime', `Divisors of ${n}: ${sorted.join(', ')}. ${primeWhy}`, { rows: candRows, mark: divMark(null), lists: pairList() });
    yield frame('end', `${n}: ${k} digit${k > 1 ? 's' : ''}, reversed ${rev}, ${pal ? 'a palindrome' : 'not a palindrome'}, ${arm ? 'an Armstrong number' : 'not an Armstrong number'}, ${divs.length} divisor${divs.length > 1 ? 's' : ''}, ${prime ? 'prime' : 'not prime'}.`,
      { rows: candRows, mark: divMark(null), lists: pairList() });
  },
  test(n, frames) {
    const v = frames[frames.length - 1].vars, s = String(n);
    const rev = Number([...s].reverse().join(''));
    const arm = [...s].reduce((t, c) => t + Number(c) ** s.length, 0) === n;
    let divs = 0;
    for (let d = 1; d <= n; d++) if (n % d === 0) divs++;
    const want = { digits: s.length, reversed: rev, palindrome: rev === n ? 'yes' : 'no', armstrong: arm ? 'yes' : 'no', divisors: divs, prime: n > 1 && divs === 2 ? 'yes' : 'no' };
    for (const k of Object.keys(want)) if (v[k] !== want[k]) return `${k}: expected ${want[k]}, got ${v[k]}`;
  },
};
