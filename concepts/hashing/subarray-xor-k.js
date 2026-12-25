// Subarray XOR equal to K: prefix XOR turns a range XOR into two lookups. Let p[i] be the XOR of the first i values.
// The XOR of the subarray after index j up to i is p[i] ^ p[j] (XOR cancels the shared part). So for each i, count the
// earlier prefixes equal to p[i] ^ k. A hashmap of prefix counts answers that in one lookup.
const KEYS = { arr: [4, 2, 2, 6, 4], k: 4 };
const M = 5;

export default {
  viz: 'hash',
  input: {
    kind: 'array', value: KEYS, size: [1, 12], range: [0, 15],
    parse(text) {
      const parts = text.split('|');
      if (parts.length !== 2) throw new Error('Write the numbers, then | and K: 4, 2, 2, 6, 4 | 4');
      const arr = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
      if (!arr.length || arr.length > 12) throw new Error('Use 1 to 12 numbers.');
      if (arr.some(x => !Number.isInteger(x) || x < 0 || x > 15)) throw new Error('The numbers are whole numbers from 0 to 15.');
      const k = Number(parts[1].trim());
      if (!Number.isInteger(k) || k < 0 || k > 15) throw new Error('K is a whole number from 0 to 15, after the |.');
      return { arr, k };
    },
    format: v => `${v.arr.join(', ')} | ${v.k}`,
    random(n, rnd) {
      return { arr: Array.from({ length: rnd(4, 9) }, () => rnd(0, 7)), k: rnd(0, 7) };
    },
    presets: {
      'K = 0: equal prefixes give the matches': { arr: [1, 1, 1], k: 0 },
      'No subarray matches': { arr: [1, 2, 4], k: 15 },
      'The whole array is the match': { arr: [5, 3, 6], k: 0 },
    },
  },
  legend: [{ cls: 'cur', label: 'prefix XOR being stored' }, { cls: 'cmp', label: 'the earlier prefix we need (p ^ k)' }, { cls: 'done', label: 'matches found' }],
  code: {
    cpp: `
int countXorK(const vector<int>& a, int k) {
  unordered_map<int, int> seen{{0, 1}};                  // @init
  int pre = 0, count = 0;
  for (int x : a) {                                      // @scan
    pre ^= x;                                            // @prefix
    int need = pre ^ k;                                  // @lookup
    if (seen.count(need)) count += seen[need];           // @count
    seen[pre]++;                                         // @store
  }
  return count;                                          // @end
}`,
    py: `
def count_xor_k(a, k):
    seen = {0: 1}                                        # @init
    pre = count = 0
    for x in a:                                          # @scan
        pre ^= x                                         # @prefix
        need = pre ^ k                                   # @lookup
        count += seen.get(need, 0)                       # @count
        seen[pre] = seen.get(pre, 0) + 1                 # @store
    return count                                         # @end`,
    js: `
function countXorK(a, k) {
  const seen = new Map([[0, 1]]);                        // @init
  let pre = 0, count = 0;
  for (const x of a) {                                   // @scan
    pre ^= x;                                            // @prefix
    const need = pre ^ k;                                // @lookup
    count += seen.get(need) || 0;                        // @count
    seen.set(pre, (seen.get(pre) || 0) + 1);             // @store
  }
  return count;                                          // @end
}`,
  },
  *run({ arr, k }) {
    const seen = new Map([[0, 1]]);
    const prefixes = [0];
    const bucketOf = v => v % M;
    const buckets = () => {
      const out = Array.from({ length: M }, () => []);
      for (const [v, c] of seen) out[bucketOf(v)].push({ id: 'v' + v, k: `${v} ×${c}` });
      return out;
    };
    let pre = 0, count = 0;
    const frame = (at, say, { cur = [], cmp = [], done = [], vars = {} } = {}) => ({
      at, say,
      buckets: buckets(),
      mark: {
        cur: cur.map(v => 's' + bucketOf(v)),
        cmp: cmp.flatMap(v => ['s' + bucketOf(v), 'v' + v]),
        done: done.map(v => 'v' + v),
      },
      note: `bucket = value mod ${M}`,
      lists: [{ title: 'prefix XOR so far', items: prefixes.map((v, t) => ({ id: 'q' + t, label: String(v), cls: t === prefixes.length - 1 ? 'cur' : '' })) }],
      vars: { k, prefix: pre, count, ...vars },
    });
    yield frame('init', `Prefix XOR starts at 0, and 0 is in the map once: the empty prefix before the first value.`);
    for (const x of arr) {
      const before = pre;
      pre ^= x;
      prefixes.push(pre);
      yield frame('prefix', `Read ${x}. Prefix XOR: ${before} ^ ${x} = ${pre}.`, { cur: [pre] });
      const need = pre ^ k;
      const hit = seen.get(need) || 0;
      yield frame('lookup', `We need an earlier prefix equal to ${pre} ^ ${k} = ${need}. ${hit ? `It is in the map ${hit} time${hit > 1 ? 's' : ''}.` : 'It is not in the map.'}`, {
        cur: [pre], cmp: [need], done: [], vars: { need },
      });
      if (hit) {
        count += hit;
        yield frame('count', `Each of those ${hit} earlier prefix${hit > 1 ? 'es' : ''} gives a subarray with XOR ${k}. Count is now ${count}.`, {
          cur: [pre], cmp: [need], done: [need], vars: { need },
        });
      }
      seen.set(pre, (seen.get(pre) || 0) + 1);
      yield frame('store', `Store prefix ${pre} in the map, so later values can match it.`, { cur: [pre], vars: { need: '-' } });
    }
    yield frame('end', `${count} subarray${count === 1 ? '' : 's'} have XOR ${k}. Each was found with one lookup per value.`, { vars: { count, answer: count, need: '-' } });
  },
  test({ arr, k }, frames) {
    let want = 0;
    for (let i = 0; i < arr.length; i++) {
      let x = 0;
      for (let j = i; j < arr.length; j++) { x ^= arr[j]; if (x === k) want++; }
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `expected ${want}, got ${got}`;
  },
};
