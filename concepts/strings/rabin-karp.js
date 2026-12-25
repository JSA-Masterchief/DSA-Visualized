// Rabin-Karp: give the pattern a number (a hash) and give each window of the text a number too. The window's
// hash is updated in O(1) as it slides. Equal hashes are only a hint, so every hit is checked letter by letter.
const range = k => Array.from({ length: k }, (_, x) => x);
const val = c => c.charCodeAt(0) - 96;

export default {
  viz: 'strings',
  input: { kind: 'pair', value: { a: 'abracadabra', b: 'cad', q: 101 },
    presets: {
      'Small modulus: a spurious hit': { a: 'bcaadcad', b: 'cad', q: 5 },
      'Every window matches': { a: 'aaaaaa', b: 'aa', q: 101 },
      'No match': { a: 'thequickbrownfox', b: 'zebra', q: 101 },
    },
    parse(text) {
      const [a = '', b = '', qs = ''] = text.split('|').map(s => s.trim());
      if (!a || !b) throw new Error('Write the text, the pattern and an optional modulus, like abracadabra | cad | 101.');
      if (!/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b)) throw new Error('Use lowercase letters only.');
      const q = qs === '' ? 101 : Number(qs);
      if (!Number.isInteger(q) || q < 2 || q > 1000) throw new Error('The modulus is a whole number from 2 to 1000, like 101.');
      return { a, b, q };
    },
    format: v => `${v.a} | ${v.b} | ${v.q}`,
    random: (n, rnd) => {
      const L = 'abcd', t = Array.from({ length: Math.max(6, n + rnd(0, 6)) }, () => L[rnd(0, 3)]).join('');
      const m = rnd(2, 4), s = rnd(0, t.length - m);
      return { a: t, b: t.slice(s, s + m), q: [5, 7, 13, 101][rnd(0, 3)] };
    } },
  legend: [{ cls: 'cur', label: 'current window' }, { cls: 'cmp', label: 'letter being checked' }, { cls: 'done', label: 'checked letters / match' }, { cls: 'bad', label: 'spurious hit' }],
  code: {
    cpp: `
vector<int> rabinKarp(const string& t, const string& p, int q) {
  int n = t.size(), m = p.size(), d = 10;            // @init
  if (m > n) return {};
  auto val = [](char c) { return c - 'a' + 1; };
  long long hp = 0, hw = 0, high = 1;                // high = d^(m-1) mod q
  for (int k = 0; k < m - 1; k++) high = high * d % q;
  for (int k = 0; k < m; k++) {                      // @hash
    hp = (hp * d + val(p[k])) % q;
    hw = (hw * d + val(t[k])) % q;
  }
  vector<int> found; int spurious = 0;
  for (int i = 0; i + m <= n; i++) {                 // @window
    if (hw == hp) {                                  // @hash-hit
      int k = 0;
      while (k < m && t[i + k] == p[k]) k++;         // @verify
      if (k < m) spurious++;                         // @spurious
      else found.push_back(i);                       // @found
    }
    if (i + m < n) {                                 // @roll
      hw = (hw - val(t[i]) * high % q + q) % q;
      hw = (hw * d + val(t[i + m])) % q;
    }
  }
  return found;                                      // @end
}`,
    py: `
def rabin_karp(t, p, q):
    n, m, d = len(t), len(p), 10                     # @init
    if m > n:
        return []
    val = lambda c: ord(c) - ord('a') + 1
    high = pow(d, m - 1, q)                          # d^(m-1) mod q
    hp = hw = 0
    for k in range(m):                               # @hash
        hp = (hp * d + val(p[k])) % q
        hw = (hw * d + val(t[k])) % q
    found, spurious = [], 0
    for i in range(n - m + 1):                       # @window
        if hw == hp:                                 # @hash-hit
            k = 0
            while k < m and t[i + k] == p[k]:        # @verify
                k += 1
            if k < m:
                spurious += 1                        # @spurious
            else:
                found.append(i)                      # @found
        if i + m < n:                                # @roll
            hw = (hw - val(t[i]) * high) % q
            hw = (hw * d + val(t[i + m])) % q
    return found                                     # @end`,
    js: `
function rabinKarp(t, p, q) {
  const n = t.length, m = p.length, d = 10;          // @init
  if (m > n) return [];
  const val = c => c.charCodeAt(0) - 96;
  let high = 1;                                      // d^(m-1) mod q
  for (let k = 1; k < m; k++) high = (high * d) % q;
  let hp = 0, hw = 0;
  for (let k = 0; k < m; k++) {                      // @hash
    hp = (hp * d + val(p[k])) % q;
    hw = (hw * d + val(t[k])) % q;
  }
  const found = [];
  let spurious = 0;
  for (let i = 0; i + m <= n; i++) {                 // @window
    if (hw === hp) {                                 // @hash-hit
      let k = 0;
      while (k < m && t[i + k] === p[k]) k++;        // @verify
      if (k < m) spurious++;                         // @spurious
      else found.push(i);                            // @found
    }
    if (i + m < n) {                                 // @roll
      hw = (hw - val(t[i]) * high % q + q) % q;
      hw = (hw * d + val(t[i + m])) % q;
    }
  }
  return found;                                      // @end
}`,
  },
  *run({ a: t, b: p, q }) {
    const n = t.length, m = p.length, d = 10;
    const tv = [...t].map(val), pv = [...p].map(val);
    const found = [];
    let spurious = 0, hp = 0, hw = 0;
    let high = 1;
    for (let k = 1; k < m; k++) high = (high * d) % q;
    const fr = (at, say, { i = null, k = null, bad = false, note = '' } = {}) => {
      const tmark = {}, pmark = {};
      if (i !== null) {
        tmark.cur = range(m).map(x => i + x);
        if (k !== null) {
          tmark.done = range(k).map(x => i + x); pmark.done = range(k);
          if (k < m) { tmark[bad ? 'bad' : 'cmp'] = [i + k]; pmark[bad ? 'bad' : 'cmp'] = [k]; }
        }
      }
      return {
        at, say, text: t, pat: i === null ? null : p, shift: i ?? 0, tmark, pmark, ptr: i === null ? {} : { i }, note,
        lists: [{ title: 'matches', items: found.map(x => ({ id: 'm' + x, label: String(x), cls: 'done' })) }],
        vars: { window: i ?? '-', 'window hash': hw, 'pattern hash': hp, mod: q, spurious },
      };
    };
    if (m > n) { yield fr('end', 'The pattern is longer than the text, so nothing can match.'); return; }
    yield fr('init', `Give each letter a number (a = 1 … z = 26). A string's hash is its digits read in base ${d}, mod ${q}.`);
    for (let k = 0; k < m; k++) {
      const oldP = hp, oldW = hw;
      hp = (hp * d + pv[k]) % q;
      hw = (hw * d + tv[k]) % q;
      yield fr('hash', `Read '${p[k]}' (${pv[k]}). Pattern: ${oldP}·${d} + ${pv[k]} ≡ ${hp}. First window: ${oldW}·${d} + ${tv[k]} ≡ ${hw} (mod ${q}).`,
        { i: 0, note: `pattern hash ${hp}, window hash ${hw}` });
    }
    for (let i = 0; i + m <= n; i++) {
      const win = t.slice(i, i + m), same = hw === hp;
      yield fr('window', `Window ${i} is "${win}" with hash ${hw}. The pattern has hash ${hp}. ${same ? 'Equal, so check the letters.' : 'Different, so this window cannot match. Skip the letters.'}`,
        { i, note: `window ${hw} ${same ? '=' : '≠'} pattern ${hp}` });
      if (same) {
        let k = 0;
        while (k < m && t[i + k] === p[k]) {
          yield fr('verify', `${t[i + k]} = ${p[k]}: keep checking.`, { i, k });
          k++;
        }
        if (k === m) {
          found.push(i);
          yield fr('found', `All ${m} letters match: a real hit at index ${i}.`, { i, k: m });
        } else {
          spurious++;
          yield fr('spurious', `${t[i + k]} ≠ ${p[k]}: the hashes matched by accident. This is a spurious hit, so nothing is reported.`, { i, k, bad: true });
        }
      }
      if (i + m < n) {
        const out = tv[i], inn = tv[i + m], old = hw;
        const mid = ((hw - out * high) % q + q) % q;
        hw = (mid * d + inn) % q;
        yield fr('roll', `Slide right: remove '${t[i]}' (${out}), add '${t[i + m]}' (${inn}). (${old} − ${out}·${high}) mod ${q} = ${mid}; then ${mid}·${d} + ${inn} ≡ ${hw}.`,
          { i, note: `rolled: ${old} → ${hw}` });
      }
    }
    yield fr('end', found.length
      ? `Done: ${found.length} real match${found.length > 1 ? 'es' : ''} at ${found.join(', ')}. ${spurious} spurious hit${spurious === 1 ? '' : 's'} rejected by checking letters.`
      : `Done: no real match. ${spurious} spurious hit${spurious === 1 ? '' : 's'} rejected by checking letters.`);
  },
  test({ a: t, b: p }, frames) {
    const want = [];
    for (let i = 0; i + p.length <= t.length; i++) if (t.startsWith(p, i)) want.push(i);
    const got = frames[frames.length - 1].lists[0].items.map(x => Number(x.label));
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected matches at [${want}], got [${got}]`;
  },
};
