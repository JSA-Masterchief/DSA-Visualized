// LFU cache: a fixed number of keys. Every key counts how often it was used. When the cache is full, the key with the
// fewest uses goes; among keys tied on that count, the least recently used goes. Keys are grouped into frequency
// buckets (rows, oldest first), and minFreq tracks the lowest non-empty row, so the victim is always found at its front.

function parse(text) {
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  let cap = null;
  const ops = [];
  for (const part of parts) {
    let m;
    if ((m = part.match(/^cap\s+(\d+)$/i))) {
      if (cap !== null || ops.length) throw new Error('Write the capacity once, first: cap 2');
      cap = +m[1];
    } else if ((m = part.match(/^put\s+(\d+)\s+(-?\d+)$/i))) ops.push({ op: 'put', k: +m[1], v: +m[2] });
    else if ((m = part.match(/^get\s+(\d+)$/i))) ops.push({ op: 'get', k: +m[1] });
    else throw new Error(`Could not read "${part}". Use cap 2, put 1 10, or get 1.`);
  }
  if (cap === null) throw new Error('Start with the capacity, like cap 2.');
  if (cap < 1 || cap > 5) throw new Error('The capacity must be from 1 to 5.');
  if (!ops.length) throw new Error('Add at least one put or get after the capacity.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return { cap, ops };
}

function format(v) {
  return ['cap ' + v.cap, ...v.ops.map(o => (o.op === 'put' ? `put ${o.k} ${o.v}` : `get ${o.k}`))].join(', ');
}

function random(n, rnd) {
  const cap = rnd(2, 3), count = Math.max(5, Math.min(n, 12)), ops = [];
  for (let k = 0; k < count; k++) {
    const key = rnd(1, 4);
    if (k < 2 || Math.random() < 0.4) ops.push({ op: 'put', k: key, v: rnd(1, 99) });
    else ops.push({ op: 'get', k: key });
  }
  return { cap, ops };
}

export default {
  viz: 'hash',
  input: {
    value: parse('cap 2, put 1 10, put 2 20, get 1, put 3 30, get 2, put 4 40, get 1, get 3, get 4'),
    parse, format, random,
    presets: {
      'Evict the least used key': parse('cap 2, put 1 10, put 2 20, get 1, put 3 30, get 2, get 3, get 1'),
      'Tie on frequency: the older key goes': parse('cap 2, put 1 10, put 2 20, put 3 30, get 2, get 1'),
      'Capacity 1: every new key evicts': parse('cap 1, put 4 8, get 4, put 5 9, get 4, get 5'),
    },
  },
  legend: [{ cls: 'cmp', label: 'key being looked up' }, { cls: 'cur', label: 'just used or inserted' },
    { cls: 'bad', label: 'evicted' }, { cls: 'done', label: 'get answers' }],
  code: {
    cpp: `
class LFUCache {
  int capacity, minFreq = 0;
  unordered_map<int, pair<int, int>> cache;        // key -> (value, freq)
  unordered_map<int, list<int>> buckets;           // freq -> keys, least recently used first
public:
  LFUCache(int cap) : capacity(cap) {}

  void touch(int key) {                            // @move
    int& freq = cache[key].second;
    buckets[freq].remove(key);
    if (buckets[freq].empty() && minFreq == freq) minFreq++;
    freq++;
    buckets[freq].push_back(key);
  }

  int get(int key) {                               // @get
    if (!cache.count(key)) return -1;              // @miss
    touch(key);                                    // @hit
    return cache[key].first;                       // @answer
  }

  void put(int key, int value) {                   // @put
    if (cache.count(key)) {                        // @update
      cache[key].first = value;
      touch(key);                                  // @update
      return;
    }
    if ((int)cache.size() == capacity) {           // @evict
      int victim = buckets[minFreq].front();       // @evict
      buckets[minFreq].pop_front();                // @evict
      cache.erase(victim);                         // @evict
    }
    cache[key] = {value, 1};                       // @insert
    buckets[1].push_back(key);                     // @insert
    minFreq = 1;                                   // @insert
  }
};`,
    py: `
class LFUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = {}                  # key -> [value, freq]
        self.buckets = {}                # freq -> keys, least recently used first
        self.min_freq = 0

    def _touch(self, key):               # @move
        value, freq = self.cache[key]
        self.buckets[freq].remove(key)
        if not self.buckets[freq] and self.min_freq == freq:
            self.min_freq += 1
        self.cache[key] = [value, freq + 1]
        self.buckets.setdefault(freq + 1, []).append(key)

    def get(self, key):                  # @get
        if key not in self.cache:
            return -1                    # @miss
        self._touch(key)                 # @hit
        return self.cache[key][0]        # @answer

    def put(self, key, value):           # @put
        if key in self.cache:
            self.cache[key][0] = value   # @update
            self._touch(key)             # @update
            return
        if len(self.cache) == self.capacity:
            victim = self.buckets[self.min_freq].pop(0)   # @evict
            del self.cache[victim]       # @evict
        self.cache[key] = [value, 1]     # @insert
        self.buckets.setdefault(1, []).append(key)   # @insert
        self.min_freq = 1                # @insert`,
    js: `
class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();              // key -> { value, freq }
    this.buckets = new Map();            // freq -> keys, least recently used first
    this.minFreq = 0;
  }

  touch(key) {                           // @move
    const e = this.cache.get(key);
    const row = this.buckets.get(e.freq);
    row.splice(row.indexOf(key), 1);
    if (row.length === 0 && this.minFreq === e.freq) this.minFreq++;
    e.freq++;
    if (!this.buckets.has(e.freq)) this.buckets.set(e.freq, []);
    this.buckets.get(e.freq).push(key);
  }

  get(key) {                             // @get
    if (!this.cache.has(key)) return -1; // @miss
    this.touch(key);                     // @hit
    return this.cache.get(key).value;    // @answer
  }

  put(key, value) {                      // @put
    if (this.cache.has(key)) {           // @update
      this.cache.get(key).value = value; // @update
      this.touch(key);                   // @update
      return;
    }
    if (this.cache.size === this.capacity) {   // @evict
      const victim = this.buckets.get(this.minFreq).shift();   // @evict
      this.cache.delete(victim);         // @evict
    }
    this.cache.set(key, { value, freq: 1 });   // @insert
    if (!this.buckets.has(1)) this.buckets.set(1, []);
    this.buckets.get(1).push(key);       // @insert
    this.minFreq = 1;                    // @insert
  }
}`,
  },
  *run({ cap, ops }) {
    const ent = new Map();                       // key -> { v, f }
    const bucket = [];                           // bucket[f] = keys in row f, least recently used first
    const slotArr = Array(cap).fill(null);       // the cache's slots, each holding one key
    let minF = 0;
    const got = [];
    const kid = k => 'k' + k;
    const sm = k => 's' + slotArr.indexOf(k);
    const cl = (mark, id) => Object.keys(mark).filter(c => (mark[c] || []).includes(id)).join(' ');
    const frame = (at, say, { mark = {}, answer } = {}) => {
      const maxF = Math.max(1, ...[...ent.values()].map(e => e.f));
      const f = {
        at, say, mark,
        slots: slotArr.map(k => (k === null ? null : { id: kid(k), k: `${k}:${ent.get(k).v}` })),
        note: 'slots hold the cache as key:value',
        lists: [
          ...Array.from({ length: maxF }, (_, i) => ({
            title: `freq ${i + 1}${i + 1 === minF ? ' (minFreq)' : ''}`,
            items: (bucket[i + 1] || []).map(k => ({ id: kid(k), label: `${k}=${ent.get(k).v}`, cls: cl(mark, kid(k)) })),
          })),
          { title: 'get answers', items: got.map((g, i) => ({ id: 'g' + i, label: g, cls: 'done' })) },
        ],
        table: {
          cols: [{ id: 'v', label: 'value' }, { id: 'f', label: 'freq' }],
          rows: [...ent.keys()].sort((a, b) => a - b).map(k => ({
            id: kid(k), label: String(k), cells: { v: ent.get(k).v, f: ent.get(k).f },
            cls: { v: cl(mark, kid(k)), f: cl(mark, kid(k)) },
          })),
        },
        vars: { minFreq: minF, size: ent.size, capacity: cap },
      };
      if (answer !== undefined) f.answer = answer;
      return f;
    };
    const touch = k => {
      const e = ent.get(k), row = bucket[e.f];
      row.splice(row.indexOf(k), 1);
      if (!row.length && minF === e.f) minF = e.f + 1;
      e.f++;
      (bucket[e.f] ||= []).push(k);
    };
    for (const op of ops) {
      if (op.op === 'get') {
        const e = ent.get(op.k);
        if (!e) {
          got.push(-1);
          yield frame('get', `get ${op.k}: key ${op.k} is not in the cache.`);
          yield frame('miss', `No key ${op.k} in the cache, so the answer is -1.`, { answer: -1 });
          continue;
        }
        yield frame('get', `get ${op.k}: key ${op.k} is cached with value ${e.v} and frequency ${e.f}.`,
          { mark: { cmp: [kid(op.k), sm(op.k)] } });
        const from = e.f;
        touch(op.k);
        yield frame('move', `Using ${op.k} raises its frequency from ${from} to ${e.f}. It moves to the newest spot in row ${e.f}.`,
          { mark: { cur: [kid(op.k)] } });
        got.push(e.v);
        yield frame('answer', `The answer is ${e.v}.`, { mark: { cur: [kid(op.k)] }, answer: e.v });
        continue;
      }
      const e = ent.get(op.k);
      yield frame('put', e ? `put ${op.k}, ${op.v}: key ${op.k} is already cached, so this is an update.`
        : `put ${op.k}, ${op.v}: key ${op.k} is new.`, { mark: e ? { cmp: [kid(op.k), sm(op.k)] } : {} });
      if (e) {
        e.v = op.v;
        const from = e.f;
        yield frame('update', `The value of ${op.k} becomes ${op.v}. An update counts as a use, so its frequency goes from ${from} to ${from + 1}.`,
          { mark: { cur: [kid(op.k), sm(op.k)] } });
        touch(op.k);
        yield frame('move', `${op.k} is now the newest key in row ${e.f}.`, { mark: { cur: [kid(op.k)] } });
        continue;
      }
      if (ent.size === cap) {
        const victim = bucket[minF][0];
        yield frame('evict', `The cache is full. The lowest row is ${minF}, and its least recently used key is ${victim}. ${victim} goes.`,
          { mark: { bad: [kid(victim), sm(victim)] } });
        bucket[minF].shift();
        const slot = slotArr.indexOf(victim);
        slotArr[slot] = null;
        ent.delete(victim);
        yield frame('evict', `${victim} is removed, which frees slot ${slot} for the new key.`, { mark: {} });
      }
      const slot = slotArr.indexOf(null);
      slotArr[slot] = op.k;
      ent.set(op.k, { v: op.v, f: 1 });
      (bucket[1] ||= []).push(op.k);
      minF = 1;
      yield frame('insert', `Insert ${op.k} = ${op.v} into slot ${slot} at frequency 1, the newest key in row 1. minFreq is now 1.`,
        { mark: { cur: [kid(op.k), 's' + slot] } });
    }
    yield frame('answer', `Done. The get answers were ${got.join(', ') || 'none'}.`);
  },
  test(value, frames) {
    const { cap, ops } = value;
    const m = new Map(), want = [];
    let t = 0;
    for (const o of ops) {
      t++;
      const e = m.get(o.k);
      if (o.op === 'get') {
        if (!e) { want.push(-1); continue; }
        e.f++; e.t = t; want.push(e.v);
      } else if (e) {
        e.v = o.v; e.f++; e.t = t;
      } else {
        if (m.size === cap) {
          let victim = null;
          for (const [k, x] of m) if (!victim || x.f < victim.x.f || (x.f === victim.x.f && x.t < victim.x.t)) victim = { k, x };
          m.delete(victim.k);
        }
        m.set(o.k, { v: o.v, f: 1, t });
      }
    }
    const got = frames.filter(f => 'answer' in f).map(f => f.answer);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `get answers [${got}], expected [${want}]`;
  },
};
