// Hash chaining: the key's hash (key mod 7) picks a bucket, and each bucket holds a chain. Keys that land in the
// same bucket simply join its chain, so a lookup walks only the keys in one bucket, never the whole table.
const KEYS = { keys: [42, 7, 15, 23, 14, 30], find: 14 };
const parse = text => {
  const [head, ...rest] = text.split('|');
  const keys = head.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!keys.length || keys.some(k => !Number.isInteger(k) || k < 0 || k > 99)) throw new Error('Keys are whole numbers from 0 to 99, separated by commas.');
  if (keys.length > 12) throw new Error('Use at most 12 keys.');
  if (new Set(keys).size !== keys.length) throw new Error('Each key can be added only once.');
  const f = rest.join('|').match(/find\s+(\d+)/i);
  if (!f) throw new Error('After a bar, say which key to find: 42, 7, 15 | find 15');
  return { keys, find: Number(f[1]) };
};
export default {
  viz: 'hash',
  input: {
    kind: 'array', value: KEYS, size: [1, 12], range: [0, 99],
    presets: {
      'No collisions': { keys: [0, 1, 2, 3, 4, 5, 6], find: 6 },
      'One long chain (worst case)': { keys: [7, 14, 21, 28, 35], find: 49 },
      'Miss in a busy bucket': { keys: [42, 7, 15, 23, 14, 30], find: 21 },
    },
    parse,
    format: ({ keys, find }) => `${keys.join(', ')} | find ${find}`,
    random(n, rnd) {
      const s = new Set(), count = rnd(4, 8);
      while (s.size < count) s.add(rnd(0, 99));
      const keys = [...s];
      return { keys, find: Math.random() < 0.7 ? keys[rnd(0, keys.length - 1)] : rnd(0, 99) };
    },
  },
  legend: [{ cls: 'cur', label: 'bucket or key being worked on' }, { cls: 'cmp', label: 'checked, not the key' }, { cls: 'done', label: 'found' }],
  code: {
    cpp: `
const int M = 7;
vector<vector<int>> table(M);

void insert(int key) {
  int b = key % M;                          // @hash
  table[b].push_back(key);                  // @append
}

bool contains(int key) {
  int b = key % M;                          // @hash
  for (int k : table[b]) {                  // @walk
    if (k == key) return true;              // @found
  }
  return false;                             // @missing
}`,
    py: `
M = 7
table = [[] for _ in range(M)]

def insert(key):
    b = key % M                             # @hash
    table[b].append(key)                    # @append

def contains(key):
    b = key % M                             # @hash
    for k in table[b]:                      # @walk
        if k == key:
            return True                     # @found
    return False                            # @missing`,
    js: `
const M = 7;
const table = Array.from({ length: M }, () => []);

function insert(key) {
  const b = key % M;                        // @hash
  table[b].push(key);                       // @append
}

function contains(key) {
  const b = key % M;                        // @hash
  for (const k of table[b]) {               // @walk
    if (k === key) return true;             // @found
  }
  return false;                             // @missing
}`,
  },
  *run({ keys, find }) {
    const M = 7;
    const table = Array.from({ length: M }, () => []);
    const id = k => 'k' + k;
    let note = `h(key) = key mod ${M}`, compares = 0;
    const snap = (at, say, mark = {}, vars = {}) => ({
      at, say, buckets: table.map(b => b.map(k => ({ id: id(k), k }))), note, mark,
      vars: { compares, ...vars },
    });
    for (const key of keys) {
      const b = key % M;
      note = `h(${key}) = ${key} mod ${M} = ${b}`;
      yield snap('hash', `${note}: ${key} belongs in bucket ${b}.`, { cur: ['s' + b] }, { key, bucket: b });
      const busy = table[b].length > 0;
      table[b].push(key);
      yield snap('append', busy ? `Bucket ${b} is not empty, so ${key} joins the end of its chain.` : `Bucket ${b} was empty: ${key} is its first entry.`,
        { cur: ['s' + b, id(key)] }, { key, bucket: b });
    }
    const b = find % M;
    note = `h(${find}) = ${find} mod ${M} = ${b}`;
    yield snap('hash', `Look up ${find}: ${note}. Only bucket ${b} can hold it.`, { cur: ['s' + b] }, { key: find, bucket: b });
    for (const k of table[b]) {
      compares++;
      if (k === find) {
        yield snap('found', `${k} is the key we want. Found it after ${compares} comparison${compares > 1 ? 's' : ''}.`,
          { cur: ['s' + b], done: [id(k)] }, { key: find, bucket: b, found: true });
        return;
      }
      yield snap('walk', `${k} is not ${find}. Follow the chain to the next entry.`, { cur: ['s' + b], cmp: [id(k)] }, { key: find, bucket: b });
    }
    yield snap('missing', `The chain ends and ${find} is not in it. ${find} is not in the table.`,
      { cur: ['s' + b] }, { key: find, bucket: b, found: false });
  },
  test({ keys, find }, frames) {
    const last = frames[frames.length - 1];
    const want = keys.includes(find);
    if (last.vars.found !== want) return `lookup ${find}: expected ${want}, got ${last.vars.found}`;
    const stored = [];
    for (const [i, chain] of last.buckets.entries()) for (const x of chain) {
      if (x.k % 7 !== i) return `${x.k} is in bucket ${i}`;
      stored.push(x.k);
    }
    if (JSON.stringify(stored.sort((a, b) => a - b)) !== JSON.stringify([...keys].sort((a, b) => a - b))) return 'stored keys do not match the input';
  },
};
