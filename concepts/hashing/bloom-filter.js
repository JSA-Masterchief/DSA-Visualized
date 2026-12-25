// Bloom filter: a row of bits and three hash functions. Adding a word sets its three bits to 1. Checking a word
// looks at its three bits: if any is 0 the word was certainly never added; if all are 1 it probably was, but other
// words may have set those same bits, which is a false positive. Nothing is ever removed.
const M = 16;
const hashes = w => [3, 5, 7].map(seed => {
  let h = 0;
  for (const ch of w) h = (h * seed + ch.charCodeAt(0)) % M;
  return h;
});
const WORDS = /^[a-z]+$/;
const parse = text => {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the words to add, then | and the words to check: cat, dog | cow, cat');
  const list = s => s.split(/[\s,]+/).filter(Boolean);
  const add = list(parts[0]), query = list(parts[1]);
  if (!add.length || add.length > 8) throw new Error('Add between 1 and 8 words.');
  if (!query.length || query.length > 6) throw new Error('Check between 1 and 6 words.');
  for (const w of [...add, ...query]) if (!WORDS.test(w)) throw new Error(`"${w}": use lowercase letters only.`);
  return { add, query };
};
export default {
  viz: 'array',
  input: {
    kind: 'pair', value: { add: ['cat', 'dog', 'fish'], query: ['cat', 'cow', 'bird'] }, size: [1, 8],
    presets: {
      'A false positive': { add: ['cat', 'dog', 'fish', 'bird'], query: ['pig', 'cow', 'bird'] },
      'Crowded filter': { add: ['cat', 'dog', 'fish', 'bird', 'cow', 'fox', 'owl', 'bee'], query: ['ant', 'hen', 'elk'] },
      'One word, a certain no': { add: ['cat'], query: ['cat', 'dog'] },
    },
    parse,
    format: ({ add, query }) => `${add.join(', ')} | ${query.join(', ')}`,
    random(n, rnd) {
      const pool = ['cat', 'dog', 'fish', 'bird', 'cow', 'fox', 'owl', 'bee', 'ant', 'bat', 'hen', 'pig', 'ram', 'eel', 'elk', 'gnu'];
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      const k = rnd(2, 5);
      return { add: shuffled.slice(0, k), query: [shuffled[0], ...shuffled.slice(k, k + rnd(2, 3))] };
    },
  },
  legend: [{ cls: 'cur', label: 'bits of the word being worked on' }, { cls: 'cmp', label: 'checked' }, { cls: 'done', label: 'set to 1' }],
  code: {
    cpp: `
const int M = 16;
bitset<M> bits;                             // one bit per slot

vector<int> hashes(const string& w) {       // three positions per word
  vector<int> out;
  for (int seed : {3, 5, 7}) {
    int h = 0;
    for (char c : w) h = (h * seed + c) % M;
    out.push_back(h);
  }
  return out;
}

void add(const string& w) {
  for (int p : hashes(w))                   // @hash
    bits[p] = 1;                            // @set
}

bool mightContain(const string& w) {
  for (int p : hashes(w)) {                 // @hash
    if (!bits[p]) return false;             // @check, zero
  }
  return true;                              // @maybe
}`,
    py: `
M = 16
bits = [0] * M                              # one bit per slot

def hashes(w):                              # three positions per word
    out = []
    for seed in (3, 5, 7):
        h = 0
        for ch in w:
            h = (h * seed + ord(ch)) % M
        out.append(h)
    return out

def add(w):
    for p in hashes(w):                     # @hash
        bits[p] = 1                         # @set

def might_contain(w):
    for p in hashes(w):                     # @hash
        if bits[p] == 0:                    # @check, zero
            return False
    return True                             # @maybe`,
    js: `
const M = 16;
const bits = Array(M).fill(0);              // one bit per slot

function hashes(w) {                        // three positions per word
  return [3, 5, 7].map(seed => {
    let h = 0;
    for (const ch of w) h = (h * seed + ch.charCodeAt(0)) % M;
    return h;
  });
}

function add(w) {
  for (const p of hashes(w)) {              // @hash
    bits[p] = 1;                            // @set
  }
}

function mightContain(w) {
  for (const p of hashes(w)) {              // @hash
    if (bits[p] === 0) return false;        // @check, zero
  }
  return true;                              // @maybe
}`,
  },
  *run({ add: toAdd, query }) {
    const bits = Array(M).fill(0);
    const added = new Set();
    let note = 'three hash functions pick 3 bits per word';
    const snap = (at, say, mark = {}, vars = {}) => {
      const hot = new Set([...(mark.cur || []), ...(mark.cmp || [])].map(Number));
      return {
        at, say, cells: bits.slice(), note,
        mark: { done: bits.flatMap((b, i) => (b && !hot.has(i) ? [i] : [])), ...mark },
        vars: { ones: bits.filter(b => b).length, ...vars },
      };
    };
    yield snap('hash', `An empty filter of ${M} bits. Adding a word sets its 3 bits to 1.`);
    for (const w of toAdd) {
      const p = hashes(w);
      note = `${w} -> bits ${p.join(', ')}`;
      yield snap('hash', `Add "${w}": its three hashes are ${p.join(', ')}.`, { cur: p });
      for (const i of p) bits[i] = 1;
      added.add(w);
      yield snap('set', `Set bits ${[...new Set(p)].sort((a, b) => a - b).join(', ')} to 1.`, { cur: p }, { added: added.size });
    }
    const results = [];
    for (const w of query) {
      const p = hashes(w);
      note = `${w} -> bits ${p.join(', ')}`;
      yield snap('hash', `Check "${w}": look at bits ${p.join(', ')}. All three must be 1 for a maybe.`, { cur: p });
      let answer = 'maybe';
      for (const i of p) {
        if (bits[i] === 0) {
          answer = 'no';
          yield snap('zero', `Bit ${i} is 0, so "${w}" was never added. Answer: no, for certain.`, { cmp: [i] }, { word: w, answer });
          break;
        }
        yield snap('check', `Bit ${i} is 1. Keep checking the others.`, { cmp: [i] }, { word: w });
      }
      if (answer === 'maybe') {
        const truth = added.has(w);
        yield snap('maybe', truth
          ? `All three bits are 1, and "${w}" was added. Answer: maybe, which is yes here.`
          : `All three bits are 1, but "${w}" was never added: other words set these bits. A false positive.`,
          { cmp: p }, { word: w, answer });
      }
      results.push(`${w}:${answer}`);
    }
    note = results.join('  ');
    yield snap('maybe', `Checked ${query.length} word${query.length > 1 ? 's' : ''}. A "no" is always right; a "maybe" can be a false positive.`, {}, { results: results.join(' ') });
  },
  test({ add: toAdd, query }, frames) {
    const last = frames[frames.length - 1];
    const bits = Array(M).fill(0);
    for (const w of toAdd) for (const p of hashes(w)) bits[p] = 1;
    if (JSON.stringify(last.cells) !== JSON.stringify(bits)) return 'final bits do not match the added words';
    const got = Object.fromEntries(last.vars.results.split(' ').map(s => s.split(':')));
    for (const w of query) {
      const truth = toAdd.includes(w);
      if (got[w] === 'no' && truth) return `"${w}" was added but the filter said no`;
      if (got[w] === 'no' && hashes(w).every(p => bits[p])) return `"${w}" said no although all its bits are 1`;
      if (got[w] === 'maybe' && !truth && !hashes(w).every(p => bits[p])) return `"${w}" said maybe with a 0 bit`;
    }
  },
};
