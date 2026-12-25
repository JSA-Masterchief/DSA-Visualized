// Frequency counting: two words are anagrams when every letter appears the same number of times in both. Count the
// letters of each word into a hash map, then compare the two counts letter by letter. The counts sit in a table with
// one column per letter, so a mismatch shows up as one cell that differs from its neighbour in the other row.

const parse = text => {
  if (!text.includes('|')) throw new Error('Write two words separated by |, like listen | silent.');
  const [a, b] = text.split('|').map(s => s.trim());
  for (const w of [a, b]) {
    if (!w) throw new Error('Both words need at least one letter.');
    if (!/^[a-z]+$/.test(w)) throw new Error('Use lowercase letters only.');
    if (w.length > 12) throw new Error('Keep each word to 12 letters or fewer.');
  }
  return { a, b };
};

const format = ({ a, b }) => `${a} | ${b}`;

function random(_, rnd) {
  const L = 'abcdefgh', len = rnd(3, 7);
  const a = Array.from({ length: len }, () => L[rnd(0, L.length - 1)]).join('');
  if (Math.random() < 0.5) return { a, b: [...a].sort(() => Math.random() - 0.5).join('') };
  const k = rnd(0, len - 1);
  return { a, b: a.slice(0, k) + L[rnd(0, L.length - 1)] + a.slice(k + 1) };
}

export default {
  viz: 'strings',
  input: {
    value: { a: 'anagram', b: 'nagaram' },
    size: [3, 10], parse, format, random,
    presets: {
      'Anagram (same letters, new order)': { a: 'listen', b: 'silent' },
      'Same length, not an anagram': { a: 'rat', b: 'car' },
      'Different lengths (no need to count)': { a: 'aab', b: 'aabb' },
    },
  },
  legend: [{ cls: 'cur', label: 'letter being counted' }, { cls: 'done', label: 'counts match' }, { cls: 'bad', label: 'counts differ' }],
  code: {
    cpp: `
bool isAnagram(const string& a, const string& b) {
  if (a.size() != b.size()) return false;              // @length
  unordered_map<char, int> ca, cb;                     // one count per letter
  for (char c : a) ca[c]++;                            // @countA
  for (char c : b) cb[c]++;                            // @countB
  for (auto [c, n] : ca) {                             // @compare
    if (cb[c] != n) return false;                      // @mismatch
  }
  return true;                                         // @end
}`,
    py: `
def is_anagram(a, b):
    if len(a) != len(b):                               # @length
        return False
    ca, cb = {}, {}                                    # one count per letter
    for c in a:                                        # @countA
        ca[c] = ca.get(c, 0) + 1
    for c in b:                                        # @countB
        cb[c] = cb.get(c, 0) + 1
    for c in ca:                                       # @compare
        if cb.get(c, 0) != ca[c]:                      # @mismatch
            return False
    return True                                        # @end`,
    js: `
function isAnagram(a, b) {
  if (a.length !== b.length) return false;             // @length
  const ca = new Map(), cb = new Map();                // one count per letter
  for (const c of a) ca.set(c, (ca.get(c) || 0) + 1);  // @countA
  for (const c of b) cb.set(c, (cb.get(c) || 0) + 1);  // @countB
  for (const [c, n] of ca) {                           // @compare
    if (cb.get(c) !== n) return false;                 // @mismatch
  }
  return true;                                         // @end
}`,
  },
  *run({ a, b }) {
    const letters = [...new Set([...a, ...b])].sort();
    const cnt = { a: new Map(), b: new Map() };
    const cells = w => Object.fromEntries([...cnt[w]]);
    const positions = (w, c) => [...w].flatMap((x, i) => (x === c ? [i] : []));
    const frame = (at, say, { ai = null, bi = null, tdone = [], tbad = [], pdone = [], pbad = [], clsA = {}, clsB = {}, vars = {} } = {}) => ({
      at, say,
      text: a, pat: b,
      ptr: { i: ai, j: bi },
      tmark: { cur: ai === null ? [] : [ai], done: tdone, bad: tbad },
      pmark: { cur: bi === null ? [] : [bi], done: pdone, bad: pbad },
      table: {
        cols: letters.map(c => ({ id: c, label: c })),
        rows: [
          { id: 'a', label: 'word a', cells: cells('a'), cls: clsA },
          { id: 'b', label: 'word b', cells: cells('b'), cls: clsB },
        ],
      },
      vars,
    });
    if (a.length !== b.length) {
      yield frame(['length'], `"${a}" has ${a.length} letters and "${b}" has ${b.length}. Different lengths: they cannot be anagrams.`);
      yield frame(['length'], 'Not an anagram: false.', { vars: { answer: false } });
      return;
    }
    yield frame(['length'], `Both words have ${a.length} letters, so they might be anagrams. Count the letters of each word.`);
    for (let i = 0; i < a.length; i++) {
      const c = a[i];
      cnt.a.set(c, (cnt.a.get(c) || 0) + 1);
      yield frame(['countA'], `Read a[${i}] = "${c}". The count of "${c}" in word a is now ${cnt.a.get(c)}.`,
        { ai: i, clsA: { [c]: 'cur' }, vars: { letter: c, 'count in a': cnt.a.get(c) } });
    }
    for (let j = 0; j < b.length; j++) {
      const c = b[j];
      cnt.b.set(c, (cnt.b.get(c) || 0) + 1);
      yield frame(['countB'], `Read b[${j}] = "${c}". The count of "${c}" in word b is now ${cnt.b.get(c)}.`,
        { bi: j, clsB: { [c]: 'cur' }, vars: { letter: c, 'count in b': cnt.b.get(c) } });
    }
    const ok = [];
    for (const c of cnt.a.keys()) {
      const na = cnt.a.get(c), nb = cnt.b.get(c) || 0;
      const same = na === nb;
      if (same) ok.push(c);
      const doneA = ok.flatMap(x => positions(a, x)), doneB = ok.flatMap(x => positions(b, x));
      const cls = same ? 'done' : 'bad';
      const base = { tdone: doneA, pdone: doneB, clsA: { [c]: cls }, clsB: { [c]: cls }, vars: { letter: c, 'in a': na, 'in b': nb } };
      if (same) {
        yield frame(['compare'], `"${c}" appears ${na} time${na > 1 ? 's' : ''} in both words. Match.`, base);
      } else {
        yield frame(['compare', 'mismatch'], `"${c}" appears ${na} time${na > 1 ? 's' : ''} in word a but ${nb} in word b. The counts differ.`,
          { ...base, tbad: positions(a, c), pbad: positions(b, c) });
        yield frame(['mismatch'], 'Stop: the counts differ, so these are not anagrams.', { vars: { answer: false } });
        return;
      }
    }
    yield frame(['end'], 'Every letter has the same count in both words, so they are anagrams.',
      { tdone: letters.flatMap(c => positions(a, c)), pdone: letters.flatMap(c => positions(b, c)), vars: { answer: true } });
  },
  test({ a, b }, frames) {
    const want = [...a].sort().join('') === [...b].sort().join('');
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answer ${got}, expected ${want}`;
  },
};
