// Rehashing: a chained table stays fast only while its load (keys per bucket) stays low. When the load passes 0.75,
// double the number of buckets and re-insert every key, because key mod size changes with the size. The table
// starts at 2 buckets so the growth is visible; the 8 rows on screen are the most it can reach here.
const MAX = 8;
const parse = text => {
  const keys = text.trim().split(/[\s,]+/).filter(Boolean).map(Number);
  if (!keys.length || keys.some(k => !Number.isInteger(k) || k < 0 || k > 99)) throw new Error('Keys are whole numbers from 0 to 99, separated by commas.');
  if (keys.length > 6) throw new Error('Use at most 6 keys, so the table stays within 8 buckets.');
  if (new Set(keys).size !== keys.length) throw new Error('Each key can be added only once.');
  return keys;
};
export default {
  viz: 'hash',
  input: {
    kind: 'array', value: [2, 5, 4, 7, 10, 3], size: [1, 6], range: [0, 99],
    presets: {
      'Even keys pile up': [2, 4, 6, 8, 10, 12],
      'Just over the line': [1, 2, 3, 4],
      'One key, no growth': [9],
    },
    parse,
    random(n, rnd) {
      const s = new Set(), count = rnd(3, 6);
      while (s.size < count) s.add(rnd(0, 99));
      return [...s];
    },
  },
  legend: [{ cls: 'cur', label: 'key being placed' }, { cls: 'swap', label: 'moving to its new bucket' }, { cls: 'dim', label: 'bucket not in use yet' }, { cls: 'done', label: 'settled' }],
  code: {
    cpp: `
vector<vector<int>> table(2);               // chained buckets
int count = 0;

void insert(int key) {
  int b = key % table.size();               // @hash
  table[b].push_back(key);                  // @place
  count++;
  if ((double)count / table.size() > 0.75)  // @load
    rehash(table.size() * 2);               // @grow
}

void rehash(size_t newSize) {
  vector<vector<int>> bigger(newSize);
  for (auto& chain : table)
    for (int key : chain)
      bigger[key % newSize].push_back(key); // @move
  table.swap(bigger);
}`,
    py: `
table = [[], []]                            # chained buckets
count = 0

def insert(key):
    global count
    b = key % len(table)                    # @hash
    table[b].append(key)                    # @place
    count += 1
    if count / len(table) > 0.75:           # @load
        rehash(len(table) * 2)              # @grow

def rehash(new_size):
    bigger = [[] for _ in range(new_size)]
    for chain in table:
        for key in chain:
            bigger[key % new_size].append(key)   # @move
    table[:] = bigger`,
    js: `
let table = [[], []];                       // chained buckets
let count = 0;

function insert(key) {
  const b = key % table.length;             // @hash
  table[b].push(key);                       // @place
  count++;
  if (count / table.length > 0.75)          // @load
    rehash(table.length * 2);               // @grow
}

function rehash(newSize) {
  const bigger = Array.from({ length: newSize }, () => []);
  for (const chain of table)
    for (const key of chain)
      bigger[key % newSize].push(key);      // @move
  table = bigger;
}`,
  },
  *run(keys) {
    let table = Array.from({ length: MAX }, () => []);
    let size = 2, count = 0, note = `load = ${count} / ${size}`;
    const id = k => 'k' + k;
    const snap = (at, say, mark = {}) => ({
      at, say,
      buckets: table.map(c => c.map(k => ({ id: id(k), k }))),
      note, mark: { dim: Array.from({ length: MAX - size }, (_, i) => 's' + (size + i)), ...mark },
      vars: { keys: count, buckets: size, load: +(count / size).toFixed(2) },
    });
    yield snap('hash', `Start with ${size} buckets. Add keys one at a time. When the load passes 0.75, the table doubles.`);
    for (const key of keys) {
      const b = key % size;
      note = `h(${key}) = ${key} mod ${size} = ${b}`;
      yield snap('hash', `${note}: ${key} belongs in bucket ${b}.`, { cur: ['s' + b] });
      const busy = table[b].length > 0;
      table[b].push(key);
      count++;
      note = `load = ${count} / ${size} = ${(count / size).toFixed(2)}`;
      yield snap('place', busy ? `Bucket ${b} already had a key, so ${key} joins its chain.` : `Bucket ${b} was empty: ${key} goes in.`,
        { cur: ['s' + b, id(key)] });
      if (count / size > 0.75) {
        const old = size;
        size *= 2;
        note = `load ${count} / ${old} = ${(count / old).toFixed(2)} is above 0.75: ${size} buckets`;
        yield snap('grow', `Load ${count} / ${old} is above 0.75, so double the table to ${size} buckets. Every key moves to a new bucket.`);
        const order = [];
        table.forEach((c, bi) => c.forEach(k => order.push([bi, k])));
        for (const [from, k] of order) {
          table[from].splice(table[from].indexOf(k), 1);
          const nb = k % size;
          table[nb].push(k);
          note = `${k} mod ${size} = ${nb}`;
          yield snap('move', `Re-insert ${k}: ${k} mod ${size} = ${nb}, so it moves to bucket ${nb}.`, { cur: ['s' + nb, id(k)] });
        }
      }
    }
    note = `load = ${count} / ${size} = ${(count / size).toFixed(2)}`;
    yield snap('load', `${count} key${count > 1 ? 's' : ''} in ${size} buckets: load ${count} / ${size} = ${(count / size).toFixed(2)}, so lookups stay short.`);
  },
  test(keys, frames) {
    let size = 2, count = 0;
    for (const k of keys) { count++; if (count / size > 0.75) size *= 2; }
    const last = frames[frames.length - 1];
    if (last.vars.buckets !== size) return `expected ${size} buckets, got ${last.vars.buckets}`;
    const seen = [];
    for (const [i, chain] of last.buckets.entries()) for (const x of chain) {
      if (i >= size || x.k % size !== i) return `${x.k} is in bucket ${i}`;
      seen.push(x.k);
    }
    if (JSON.stringify(seen.sort((a, b) => a - b)) !== JSON.stringify([...keys].sort((a, b) => a - b))) return 'keys lost or duplicated during the rehash';
  },
};
