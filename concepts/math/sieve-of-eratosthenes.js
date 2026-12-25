// Sieve of Eratosthenes: walk up from 2. A number that is still not crossed out has no smaller prime factor, so it
// is prime; cross out its multiples, starting at its square (smaller multiples were crossed out by smaller primes).
const range = k => Array.from({ length: k }, (_, x) => x);

export default {
  viz: 'grid',
  input: { kind: 'number', value: 50, range: [2, 150],
    presets: { 'Tiny: n = 10': 10, 'Edge case: n = 2': 2, 'Larger: n = 120': 120 },
    random: (n, rnd) => rnd(20, 100) },
  legend: [{ cls: 'cur', label: 'prime being used' }, { cls: 'done', label: 'prime found' }, { cls: 'dim', label: 'crossed out (not prime)' }],
  code: {
    cpp: `
vector<int> sieve(int n) {
  vector<bool> composite(n + 1, false);              // @init
  vector<int> primes;
  for (int p = 2; p <= n; p++) {                     // @check
    if (composite[p]) continue;                      // @skip
    primes.push_back(p);                             // @prime
    for (int m = p * p; m <= n; m += p)              // @cross
      composite[m] = true;
  }
  return primes;                                     // @end
}`,
    py: `
def sieve(n):
    composite = [False] * (n + 1)                    # @init
    primes = []
    for p in range(2, n + 1):                        # @check
        if composite[p]:                             # @skip
            continue
        primes.append(p)                             # @prime
        for m in range(p * p, n + 1, p):             # @cross
            composite[m] = True
    return primes                                    # @end`,
    js: `
function sieve(n) {
  const composite = new Array(n + 1).fill(false);    // @init
  const primes = [];
  for (let p = 2; p <= n; p++) {                     // @check
    if (composite[p]) continue;                      // @skip
    primes.push(p);                                  // @prime
    for (let m = p * p; m <= n; m += p) composite[m] = true;   // @cross
  }
  return primes;                                     // @end
}`,
  },
  *run(n) {
    const comp = new Array(n + 1).fill(false), primes = [];
    const rows = Math.ceil((n - 1) / 10);
    const cells = Array.from({ length: rows }, (_, r) => Array.from({ length: 10 }, (_, c) => (2 + r * 10 + c <= n ? 2 + r * 10 + c : null)));
    const key = v => `${Math.floor((v - 2) / 10)},${(v - 2) % 10}`;
    const frame = (at, say, cur = null, note = '') => {
      const dim = [], done = [];
      for (let v = 2; v <= n; v++) if (comp[v]) dim.push(key(v));
      for (const p of primes) if (p !== cur) done.push(key(p));
      return {
        at, say, cells, note,
        mark: { dim, done, cur: cur === null ? [] : [key(cur)] },
        rowHead: range(rows).map(r => String(2 + r * 10)),
        lists: [{ title: 'primes found', items: primes.map(p => ({ id: p, label: p, cls: 'done' })) }],
        vars: { p: cur ?? '-', primes: primes.length, 'crossed out': dim.length },
      };
    };
    yield frame('init', `Numbers 2 to ${n}. Nothing is crossed out yet.`);
    for (let p = 2; p <= n; p++) {
      if (comp[p]) { yield frame('skip', `${p} is already crossed out, so it has a smaller prime factor. Skip it.`); continue; }
      primes.push(p);
      yield frame('prime', `${p} is not crossed out, so it is prime. Add it to the list.`, p);
      if (p * p <= n) {
        for (let m = p * p; m <= n; m += p) comp[m] = true;
        yield frame('cross', `Cross out the multiples of ${p} from ${p * p} up: ${p * p}, ${p * p + p}, ${p * p + 2 * p}, … are not prime.`, p, `crossing out multiples of ${p}`);
      }
    }
    yield frame('end', `${primes.length} primes up to ${n}: ${primes.join(', ')}.`);
  },
  test(n, frames) {
    const want = [];
    for (let v = 2; v <= n; v++) { let ok = true; for (let d = 2; d * d <= v; d++) if (v % d === 0) { ok = false; break; } if (ok) want.push(v); }
    const got = frames[frames.length - 1].lists[0].items.map(x => x.label);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected primes [${want}], got [${got}]`;
  },
};
