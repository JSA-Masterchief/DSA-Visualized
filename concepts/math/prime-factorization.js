// Prime factorization with a smallest-prime-factor table. Sieve up to n, and each cell records the smallest prime
// that divides it (a prime is its own). Then factor n: its smallest factor p is in the table, divide p out, and
// look up the smallest factor of what is left. The table turns each division into one lookup.
const W = 10;

export default {
  viz: 'grid',
  input: { kind: 'number', value: 60, range: [2, 100],
    presets: { 'Prime: 97 (its only factor is itself)': 97, 'Repeated factors: 72 = 2 × 2 × 2 × 3 × 3': 72, 'Two primes: 91 = 7 × 13': 91 } },
  legend: [{ cls: 'cur', label: 'prime just found' }, { cls: 'cmp', label: 'number being factored' },
    { cls: 'done', label: 'prime (its own smallest factor)' }, { cls: 'dim', label: 'composite: smallest factor recorded' }],
  code: {
    cpp: `
vector<int> smallestPrimeFactor(int n) {
  vector<int> spf(n + 1, 0);                          // @init
  for (int p = 2; p <= n; p++) {                      // @check
    if (spf[p] != 0) continue;                        // @composite
    spf[p] = p;                                       // @prime
    for (int m = p * p; m <= n; m += p)               // @cross
      if (spf[m] == 0) spf[m] = p;                    // @set
  }
  return spf;                                         // @built
}

vector<int> factorize(int n) {
  vector<int> spf = smallestPrimeFactor(n);
  vector<int> factors;
  for (int x = n; x > 1; x = x / spf[x]) {            // @divide
    factors.push_back(spf[x]);                        // @record
  }
  return factors;                                     // @end
}`,
    py: `
def smallest_prime_factor(n):
    spf = [0] * (n + 1)                               # @init
    for p in range(2, n + 1):                         # @check
        if spf[p] != 0:                               # @composite
            continue
        spf[p] = p                                    # @prime
        for m in range(p * p, n + 1, p):              # @cross
            if spf[m] == 0:
                spf[m] = p                            # @set
    return spf                                        # @built

def factorize(n):
    spf = smallest_prime_factor(n)
    factors = []
    x = n
    while x > 1:                                      # @divide
        factors.append(spf[x])                        # @record
        x //= spf[x]
    return factors                                    # @end`,
    js: `
function smallestPrimeFactor(n) {
  const spf = new Array(n + 1).fill(0);               // @init
  for (let p = 2; p <= n; p++) {                      // @check
    if (spf[p] !== 0) continue;                       // @composite
    spf[p] = p;                                       // @prime
    for (let m = p * p; m <= n; m += p)               // @cross
      if (spf[m] === 0) spf[m] = p;                   // @set
  }
  return spf;                                         // @built
}

function factorize(n) {
  const spf = smallestPrimeFactor(n);
  const factors = [];
  for (let x = n; x > 1; x = x / spf[x]) {            // @divide
    factors.push(spf[x]);                             // @record
  }
  return factors;                                     // @end
}`,
  },
  *run(n) {
    const rows = Math.floor(n / W) + 1;
    const spf = new Array(n + 1).fill(0);
    const cellOf = v => `${Math.floor(v / W)},${v % W}`;
    const rowHead = Array.from({ length: rows }, (_, r) => String(r * W));
    const colHead = Array.from({ length: W }, (_, c) => String(c));
    const grid = () => Array.from({ length: rows }, (_, r) => Array.from({ length: W }, (_, c) => {
      const v = r * W + c;
      return v > n ? null : spf[v] || null;
    }));
    const marks = (cur = [], cmp = []) => {
      const done = [], dim = [];
      for (let v = 2; v <= n; v++) if (spf[v]) (spf[v] === v ? done : dim).push(cellOf(v));
      return { done, dim, cur: cur.map(cellOf), cmp: cmp.map(cellOf) };
    };
    const primes = [];
    const primeList = () => [{ title: 'primes found', items: primes.map(p => ({ id: 'q' + p, label: p, cls: 'done' })) }];
    const frame = (at, say, { cur = [], cmp = [], lists, note = '', vars = {} } = {}) => ({
      at, say, cells: grid(), rowHead, colHead, mark: marks(cur, cmp), lists, note, vars: { n, ...vars },
    });

    // 1. sieve: each cell records the smallest prime that divides it
    yield frame('init', `Every cell from 2 to ${n} starts empty. Each one will record its smallest prime factor.`);
    for (let p = 2; p <= n; p++) {
      if (spf[p]) {
        yield frame('composite', `${p} already has smallest prime factor ${spf[p]}, so it is not prime. Skip it.`, { cur: [p], lists: primeList() });
        continue;
      }
      spf[p] = p;
      primes.push(p);
      yield frame('prime', `${p} is still empty, so no smaller prime divides it. ${p} is prime, and its smallest prime factor is itself.`, { cur: [p], lists: primeList(), vars: { 'current prime': p } });
      let fresh = 0;
      for (let m = p * p; m <= n; m += p) if (!spf[m]) { spf[m] = p; fresh++; }
      if (p * p <= n) {
        yield frame('cross', `Multiples of ${p} from ${p * p} up: ${fresh} empty cell${fresh === 1 ? '' : 's'} record ${p} as their smallest prime factor.`,
          { cur: [p], lists: primeList(), vars: { 'current prime': p } });
      }
    }
    yield frame('built', `The table is full. Each cell now holds the smallest prime factor of its number, so ${n} can be factored with lookups.`, { vars: { primes: primes.length } });

    // 2. factor n: take the smallest factor, divide it out, repeat
    const factors = [];
    let x = n;
    while (x > 1) {
      const p = spf[x];
      factors.push(p);
      yield frame('record', `spf[${x}] = ${p}, so ${p} divides ${x}. Record ${p} as a factor.`, {
        cmp: [x], lists: [{ title: 'prime factors', items: factors.map((f, t) => ({ id: 'f' + t, label: f, cls: 'done' })) }],
        note: `${n} = ${factors.join(' × ')} …`, vars: { 'divide by': p },
      });
      const before = x;
      x = x / p;
      yield frame('divide', `${before} ÷ ${p} = ${x}. ${x > 1 ? `Factor ${x} next.` : 'Nothing is left to divide.'}`, {
        cmp: x > 1 ? [x] : [], lists: [{ title: 'prime factors', items: factors.map((f, t) => ({ id: 'f' + t, label: f, cls: 'done' })) }],
        note: `${n} = ${factors.join(' × ')} …`, vars: { 'divide by': p },
      });
    }
    const text = factors.join(' × ');
    yield frame('end', `${n} = ${text}. ${factors.length === 1 ? 'It is prime, so its only factor is itself.' : `${factors.length} prime factors, counting repeats.`}`, {
      lists: [{ title: 'prime factors', items: factors.map((f, t) => ({ id: 'f' + t, label: f, cls: 'done' })) }],
      note: `${n} = ${text}`, vars: { factors: text, count: factors.length },
    });
  },
  test(n, frames) {
    const got = frames[frames.length - 1].vars.factors.split(' × ').map(Number);
    const want = [];
    let x = n;
    for (let d = 2; x > 1; d++) while (x % d === 0) { want.push(d); x /= d; }
    if (JSON.stringify(got) !== JSON.stringify(want)) return `${n}: expected factors [${want}], got [${got}]`;
    const grid = frames[frames.length - 1].cells;
    for (let v = 2; v <= n; v++) {
      let sp = v; for (let d = 2; d * d <= v; d++) if (v % d === 0) { sp = d; break; }
      if (grid[Math.floor(v / W)][v % W] !== sp) return `table: spf of ${v} should be ${sp}`;
    }
  },
};
