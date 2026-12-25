// Quadratic probing: like linear probing, but the probes jump by growing steps, h, h+1, h+4, h+9, ... (mod size).
// Keys that collide no longer pile up into one long run, so clusters grow more slowly. The jumps can also miss
// free slots, so an insert can fail when every probed slot is taken. Deleting leaves a tombstone, as before.
const M = 11;
const parse = text => {
  const parts = text.split('|');
  const keys = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
  if (!keys.length || keys.some(k => !Number.isInteger(k) || k < 0 || k > 99)) throw new Error('Keys are whole numbers from 0 to 99, separated by commas.');
  if (keys.length > 8) throw new Error('Use at most 8 keys: the table has 11 slots.');
  if (new Set(keys).size !== keys.length) throw new Error('Each key can be added only once.');
  const rest = parts.slice(1).join('|');
  const f = rest.match(/find\s+(\d+)/i), d = rest.match(/delete\s+(\d+)/i);
  if (!f || !d) throw new Error('Write the keys, then | find and a key, then | delete and a key: 12, 23 | find 1 | delete 23');
  return { keys, find: Number(f[1]), del: Number(d[1]) };
};
export default {
  viz: 'hash',
  input: {
    kind: 'array', value: { keys: [12, 23, 34, 1, 5], find: 1, del: 23 }, size: [1, 8], range: [0, 99],
    presets: {
      'Jumps skip the cluster': { keys: [12, 23, 34, 1, 5], find: 5, del: 1 },
      'Every key hashes to 0': { keys: [0, 11, 22, 33, 44, 55], find: 33, del: 11 },
      'Table too crowded to insert': { keys: [0, 11, 22, 33, 44, 55, 66], find: 66, del: 0 },
    },
    parse,
    format: ({ keys, find, del }) => `${keys.join(', ')} | find ${find} | delete ${del}`,
    random(n, rnd) {
      const s = new Set(), count = rnd(4, 8);
      while (s.size < count) s.add(rnd(0, 99));
      const keys = [...s];
      const pick = () => (Math.random() < 0.7 ? keys[rnd(0, keys.length - 1)] : rnd(0, 99));
      return { keys, find: pick(), del: keys[rnd(0, keys.length - 1)] };
    },
  },
  legend: [{ cls: 'cur', label: 'slot being worked on' }, { cls: 'cmp', label: 'probed, not it' }, { cls: 'done', label: 'found' }, { cls: 'bad', label: 'deleted (tombstone)' }],
  code: {
    cpp: `
const int M = 11;
struct Slot { int key = 0; bool used = false, tomb = false; };
vector<Slot> table(M);

int find(int key) {
  int h = key % M;                                      // @hash
  for (int i = 0; i < M; i++) {                         // @probe
    int s = (h + i * i) % M;
    if (!table[s].used) return -1;                      // @empty
    if (table[s].tomb) continue;                        // @skip
    if (table[s].key == key) return s;                  // @found
  }
  return -1;
}

bool insert(int key) {
  int h = key % M;                                      // @hash
  for (int i = 0; i < M; i++) {                         // @probe
    int s = (h + i * i) % M;
    if (!table[s].used) { table[s] = {key, true, false}; return true; }  // @place
  }
  return false;                                         // @full
}

bool erase(int key) {
  int s = find(key);                                    // @find
  if (s < 0) return false;
  table[s].tomb = true;                                 // @tomb
  return true;
}`,
    py: `
M = 11
table = [None] * M                          # None, or {"key": k, "tomb": False}

def find(key):
    h = key % M                             # @hash
    for i in range(M):                      # @probe
        s = (h + i * i) % M
        slot = table[s]
        if slot is None:
            return -1                       # @empty
        if slot["tomb"]:
            continue                        # @skip
        if slot["key"] == key:
            return s                        # @found
    return -1

def insert(key):
    h = key % M                             # @hash
    for i in range(M):                      # @probe
        s = (h + i * i) % M
        if table[s] is None:
            table[s] = {"key": key, "tomb": False}   # @place
            return True
    return False                            # @full

def erase(key):
    s = find(key)                           # @find
    if s < 0:
        return False
    table[s]["tomb"] = True                 # @tomb
    return True`,
    js: `
const M = 11;
const table = Array(M).fill(null);          // null, or { key, tomb }

function find(key) {
  const h = key % M;                        // @hash
  for (let i = 0; i < M; i++) {             // @probe
    const s = (h + i * i) % M;
    const slot = table[s];
    if (slot === null) return -1;           // @empty
    if (slot.tomb) continue;                // @skip
    if (slot.key === key) return s;         // @found
  }
  return -1;
}

function insert(key) {
  const h = key % M;                        // @hash
  for (let i = 0; i < M; i++) {             // @probe
    const s = (h + i * i) % M;
    if (table[s] === null) { table[s] = { key, tomb: false }; return true; }  // @place
  }
  return false;                             // @full
}

function erase(key) {
  const s = find(key);                      // @find
  if (s < 0) return false;
  table[s].tomb = true;                     // @tomb
  return true;
}`,
  },
  *run({ keys, find, del }) {
    const table = Array(M).fill(null);      // null | { key, tomb }
    const id = k => 'k' + k;
    const probe = [];
    let note = `h(key) = key mod ${M}`, failed = 0;
    const snap = (at, say, mark = {}, vars = {}) => ({
      at, say, slots: table.map(x => (x ? { id: id(x.key), k: x.key, ...(x.tomb ? { tomb: true } : {}) } : null)),
      probe: probe.slice(), note, mark, vars: { failed, ...vars },
    });
    yield snap('hash', `An empty table of ${M} slots. If a slot is taken, probe h + 1, then h + 4, then h + 9, and so on.`);
    for (const key of keys) {
      const h = key % M;
      probe.length = 0;
      note = `h(${key}) = ${key} mod ${M} = ${h}`;
      yield snap('hash', `${note}: try slot ${h} first.`, { cur: ['s' + h] }, { key, slot: h });
      let placed = false;
      for (let i = 0; i < M && !placed; i++) {
        const s = (h + i * i) % M;
        probe.push(s);
        if (table[s] === null) {
          table[s] = { key, tomb: false };
          placed = true;
          yield snap('place', i === 0 ? `Slot ${s} is empty, so ${key} goes there.` : `After ${i} collision${i > 1 ? 's' : ''}, slot ${s} (offset +${i * i}) is free. ${key} goes there.`,
            { cur: ['s' + s, id(key)] }, { key, slot: s });
        } else {
          yield snap('probe', `Slot ${s} holds ${table[s].key}. The next probe is offset +${(i + 1) ** 2}.`, { cmp: ['s' + s] }, { key });
        }
      }
      if (!placed) {
        failed++;
        yield snap('full', `Every slot ${key} probed is taken, so ${key} cannot be stored. The table is too crowded.`, {}, { key, failed });
      }
    }
    function* lookup(key, title) {
      const h = key % M;
      probe.length = 0;
      note = `h(${key}) = ${key} mod ${M} = ${h}`;
      yield snap('hash', `${title}: ${note}. Start at slot ${h}.`, { cur: ['s' + h] }, { key, slot: h });
      for (let i = 0; i < M; i++) {
        const s = (h + i * i) % M;
        probe.push(s);
        const slot = table[s];
        if (slot === null) {
          yield snap('empty', `Slot ${s} is empty, so ${key} is not in the table.`, { cur: ['s' + s] }, { key, found: false });
          return -1;
        }
        if (slot.tomb) {
          yield snap('skip', `Slot ${s} is a tombstone: a key was deleted there. Keep probing.`, { cmp: ['s' + s] }, { key });
          continue;
        }
        if (slot.key === key) {
          yield snap('found', `Slot ${s} holds ${key}. Found it after ${i + 1} probe${i ? 's' : ''}.`, { cur: ['s' + s], done: [id(key)] }, { key, slot: s, found: true });
          return s;
        }
        yield snap('probe', `Slot ${s} holds ${slot.key}, not ${key}. Probe the next slot.`, { cmp: ['s' + s] }, { key });
      }
      yield snap('empty', `All ${M} probes were tried and ${key} is not in the table.`, {}, { key, found: false });
      return -1;
    }
    yield* lookup(find, `Search for ${find}`);
    const at = yield* lookup(del, `Delete ${del}: search for it first`);
    if (at < 0) {
      yield snap('find', `${del} is not in the table, so there is nothing to delete.`, {}, { key: del, found: false });
    } else {
      table[at].tomb = true;
      yield snap('tomb', `Mark slot ${at} as a tombstone (†). Searches can still probe past it.`, { cur: ['s' + at] }, { key: del });
    }
    yield* lookup(find, `Search for ${find} again`);
  },
  test({ keys, find, del }, frames) {
    // simulate the same insertions on a plain array: which keys could be stored at all
    const sim = Array(M).fill(null);
    const placed = [];
    for (const key of keys) {
      for (let i = 0; i < M; i++) {
        const s = (key % M + i * i) % M;
        if (sim[s] === null) { sim[s] = key; placed.push(key); break; }
      }
    }
    const live = placed.filter(k => k !== del).sort((a, b) => a - b);
    const last = frames[frames.length - 1];
    const got = last.slots.filter(x => x && !x.tomb).map(x => x.k).sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(live)) return `stored keys ${got} but expected ${live}`;
    if (last.vars.failed !== keys.length - placed.length) return `expected ${keys.length - placed.length} failed inserts, got ${last.vars.failed}`;
    if (last.vars.found !== live.includes(find)) return `search for ${find}: expected ${live.includes(find)}, got ${last.vars.found}`;
  },
};
