// Linear probing: a key's hash picks a slot in one array. If the slot is taken, try the next one, then the next.
// Searching follows the same path and stops at the first empty slot. Deleting leaves a tombstone, so a search
// that passes the deleted key keeps going instead of wrongly stopping there.
const M = 11;
const parse = text => {
  const parts = text.split('|');
  const keys = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
  if (!keys.length || keys.some(k => !Number.isInteger(k) || k < 0 || k > 99)) throw new Error('Keys are whole numbers from 0 to 99, separated by commas.');
  if (keys.length > 8) throw new Error('Use at most 8 keys: the table has 11 slots.');
  if (new Set(keys).size !== keys.length) throw new Error('Each key can be added only once.');
  const f = parts.slice(1).join('|').match(/find\s+(\d+)/i), d = parts.slice(1).join('|').match(/delete\s+(\d+)/i);
  if (!f || !d) throw new Error('Write the keys, then | find and a key, then | delete and a key: 12, 23 | find 1 | delete 23');
  return { keys, find: Number(f[1]), del: Number(d[1]) };
};
export default {
  viz: 'hash',
  input: {
    kind: 'array', value: { keys: [12, 23, 34, 1, 5], find: 1, del: 23 }, size: [1, 8], range: [0, 99],
    presets: {
      'A long cluster': { keys: [1, 12, 23, 34, 45], find: 45, del: 12 },
      'Missing key stops at an empty slot': { keys: [12, 23, 34, 1, 5], find: 36, del: 12 },
      'Wrap around the end': { keys: [10, 21, 32], find: 32, del: 10 },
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
  int h = key % M;                                    // @hash
  for (int i = 0; i < M; i++) {                       // @probe
    int s = (h + i) % M;
    if (!table[s].used) return -1;                    // @empty
    if (table[s].tomb) continue;                      // @skip
    if (table[s].key == key) return s;                // @found
  }
  return -1;
}

void insert(int key) {
  int h = key % M;                                    // @hash
  for (int i = 0; i < M; i++) {                       // @probe
    int s = (h + i) % M;
    if (!table[s].used) { table[s] = {key, true, false}; return; }  // @place
  }
}

bool erase(int key) {
  int s = find(key);                                  // @find
  if (s < 0) return false;
  table[s].tomb = true;                               // @tomb
  return true;
}`,
    py: `
M = 11
table = [None] * M                        # None, or {"key": k, "tomb": False}

def find(key):
    h = key % M                           # @hash
    for i in range(M):                    # @probe
        s = (h + i) % M
        slot = table[s]
        if slot is None:
            return -1                     # @empty
        if slot["tomb"]:
            continue                      # @skip
        if slot["key"] == key:
            return s                      # @found
    return -1

def insert(key):
    h = key % M                           # @hash
    for i in range(M):                    # @probe
        s = (h + i) % M
        if table[s] is None:
            table[s] = {"key": key, "tomb": False}   # @place
            return

def erase(key):
    s = find(key)                         # @find
    if s < 0:
        return False
    table[s]["tomb"] = True               # @tomb
    return True`,
    js: `
const M = 11;
const table = Array(M).fill(null);        // null, or { key, tomb }

function find(key) {
  const h = key % M;                      // @hash
  for (let i = 0; i < M; i++) {           // @probe
    const s = (h + i) % M;
    const slot = table[s];
    if (slot === null) return -1;         // @empty
    if (slot.tomb) continue;              // @skip
    if (slot.key === key) return s;       // @found
  }
  return -1;
}

function insert(key) {
  const h = key % M;                      // @hash
  for (let i = 0; i < M; i++) {           // @probe
    const s = (h + i) % M;
    if (table[s] === null) { table[s] = { key, tomb: false }; return; }  // @place
  }
}

function erase(key) {
  const s = find(key);                    // @find
  if (s < 0) return false;
  table[s].tomb = true;                   // @tomb
  return true;
}`,
  },
  *run({ keys, find, del }) {
    const table = Array(M).fill(null);    // null | { key, tomb }
    const id = k => 'k' + k;
    const probe = [];
    let note = `h(key) = key mod ${M}`;
    const snap = (at, say, mark = {}, vars = {}) => ({
      at, say, slots: table.map(x => (x ? { id: id(x.key), k: x.key, ...(x.tomb ? { tomb: true } : {}) } : null)),
      probe: probe.slice(), note, mark, vars: { ...vars },
    });
    yield snap('hash', `An empty table of ${M} slots. A key goes in slot (key mod ${M}), or the next free slot after it.`);
    for (const key of keys) {
      const h = key % M;
      probe.length = 0;
      note = `h(${key}) = ${key} mod ${M} = ${h}`;
      yield snap('hash', `${note}: try slot ${h} first.`, { cur: ['s' + h] }, { key, slot: h });
      for (let i = 0; i < M; i++) {
        const s = (h + i) % M;
        probe.push(s);
        if (table[s] === null) {
          table[s] = { key, tomb: false };
          yield snap('place', i === 0 ? `Slot ${s} is empty, so ${key} goes there.` : `${i} collision${i > 1 ? 's' : ''} later, slot ${s} is free. ${key} goes there.`,
            { cur: ['s' + s, id(key)] }, { key, slot: s });
          break;
        }
        yield snap('probe', `Slot ${s} holds ${table[s].key}, so ${key} tries the next slot.`, { cmp: ['s' + s] }, { key, slot: s });
      }
    }
    function* lookup(key, title) {
      const h = key % M;
      probe.length = 0;
      note = `h(${key}) = ${key} mod ${M} = ${h}`;
      yield snap('hash', `${title}: ${note}. Start at slot ${h}.`, { cur: ['s' + h] }, { key, slot: h });
      for (let i = 0; i < M; i++) {
        const s = (h + i) % M;
        probe.push(s);
        const slot = table[s];
        if (slot === null) {
          yield snap('empty', `Slot ${s} is empty, so ${key} is not in the table.`, { cur: ['s' + s] }, { key, found: false });
          return -1;
        }
        if (slot.tomb) {
          yield snap('skip', `Slot ${s} is a tombstone: a key was deleted there. Keep searching past it.`, { cmp: ['s' + s] }, { key });
          continue;
        }
        if (slot.key === key) {
          yield snap('found', `Slot ${s} holds ${key}. Found it after ${i + 1} probe${i ? 's' : ''}.`, { cur: ['s' + s], done: [id(key)] }, { key, slot: s, found: true });
          return s;
        }
        yield snap('probe', `Slot ${s} holds ${slot.key}, not ${key}. Try the next slot.`, { cmp: ['s' + s] }, { key });
      }
      return -1;
    }
    yield* lookup(find, `Search for ${find}`);
    const at = yield* lookup(del, `Delete ${del}: search for it first`);
    if (at < 0) {
      yield snap('find', `${del} is not in the table, so there is nothing to delete.`, {}, { key: del, found: false });
    } else {
      table[at].tomb = true;
      yield snap('tomb', `Mark slot ${at} as a tombstone (†). The slot stays occupied, so searches can still pass it.`, { cur: ['s' + at] }, { key: del });
    }
    const again = yield* lookup(find, `Search for ${find} again`);
    return again;
  },
  test({ keys, find, del }, frames) {
    const last = frames[frames.length - 1];
    const live = last.slots.filter(x => x && !x.tomb).map(x => x.k).sort((a, b) => a - b);
    const want = keys.filter(k => k !== del).sort((a, b) => a - b);
    if (JSON.stringify(live) !== JSON.stringify(want)) return `stored keys ${live} but expected ${want}`;
    const tombs = last.slots.filter(x => x && x.tomb).length;
    if (tombs !== (keys.includes(del) ? 1 : 0)) return `expected ${keys.includes(del) ? 1 : 0} tombstone, got ${tombs}`;
    if (last.vars.found !== want.includes(find)) return `search for ${find}: expected ${want.includes(find)}, got ${last.vars.found}`;
  },
};
