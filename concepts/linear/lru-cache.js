// LRU cache: a fixed-size cache that drops the least recently used key when it is full. A hash map finds any key
// in one step; a doubly linked list keeps the keys in order of use, most recent at the front. A get or a put moves
// a key to the front in one step (the list can unlink a node without searching), and the back is always the one
// to evict.

const parse = text => {
  const [head, ...rest] = text.split('|');
  const m = head.match(/^\s*cap\s+(\d+)\s*$/i);
  if (!m) throw new Error('Start with the capacity, then | and the operations: cap 2 | put 1 1, get 1');
  const cap = Number(m[1]);
  if (cap < 1 || cap > 5) throw new Error('The capacity is 1 to 5.');
  const body = rest.join('|').split(',').map(s => s.trim()).filter(Boolean);
  if (!body.length) throw new Error('After the bar, add operations like put 1 5 or get 1.');
  if (body.length > 14) throw new Error('Use at most 14 operations.');
  const ops = body.map(part => {
    let x;
    if ((x = part.match(/^put\s+(\d+)\s+(\d+)$/i))) {
      const k = +x[1], v = +x[2];
      if (k > 9) throw new Error('Keys are 0 to 9.');
      if (v > 99) throw new Error('Values are 0 to 99.');
      return { op: 'put', k, v };
    }
    if ((x = part.match(/^get\s+(\d+)$/i))) {
      if (+x[1] > 9) throw new Error('Keys are 0 to 9.');
      return { op: 'get', k: +x[1] };
    }
    throw new Error(`Could not read "${part}". Write put 1 5 or get 1, separated by commas.`);
  });
  return { cap, ops };
};

const format = ({ cap, ops }) => `cap ${cap} | ${ops.map(o => (o.op === 'put' ? `put ${o.k} ${o.v}` : `get ${o.k}`)).join(', ')}`;

function random(n, rnd) {
  const ops = [];
  for (let i = 0; i < Math.max(5, Math.min(n, 10)); i++) {
    const k = rnd(0, 4);
    ops.push(Math.random() < 0.55 ? { op: 'put', k, v: rnd(0, 99) } : { op: 'get', k });
  }
  return { cap: rnd(1, 3), ops };
}

export default {
  viz: 'list',
  input: {
    value: parse('cap 2 | put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, put 3 7, get 3, get 4'),
    size: [5, 12], parse, format, random,
    presets: {
      'Eviction takes the least recent key': parse('cap 2 | put 1 1, put 2 2, get 1, put 3 3, get 2'),
      'A put on a cached key moves it to the front': parse('cap 2 | put 1 1, put 2 2, put 1 5, put 3 3, get 1, get 2'),
      'Misses change nothing': parse('cap 3 | get 4, get 5, put 4 4, get 4'),
    },
  },
  legend: [{ cls: 'cur', label: 'key being used' }, { cls: 'bad', label: 'evicted (least recent)' }],
  code: {
    cpp: `
// front of the list = most recently used
class LRUCache {
  int cap;
  list<pair<int, int>> order;                                 // (key, value) pairs
  unordered_map<int, list<pair<int, int>>::iterator> pos;     // key -> its place in order
public:
  LRUCache(int capacity) : cap(capacity) {}                   // @init
  int get(int key) {
    auto it = pos.find(key);                                  // @get
    if (it == pos.end()) return -1;                           // @miss
    order.splice(order.begin(), order, it->second);           // @touch
    return it->second->second;                                // @hit
  }
  void put(int key, int value) {
    auto it = pos.find(key);                                  // @put
    if (it != pos.end()) order.erase(it->second);             // @touch
    order.push_front({key, value});                           // @insert
    pos[key] = order.begin();
    if ((int)order.size() > cap) {                            // @check
      pos.erase(order.back().first);                          // @evict
      order.pop_back();                                       // @evict
    }
  }
};                                                            // @end`,
    py: `
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):               # @init
        self.cap = capacity
        self.data = OrderedDict()               # oldest first, newest last

    def get(self, key):
        if key not in self.data:                # @get
            return -1                           # @miss
        self.data.move_to_end(key)              # @touch
        return self.data[key]                   # @hit

    def put(self, key, value):
        if key in self.data:                    # @put
            self.data.move_to_end(key)          # @touch
        self.data[key] = value                  # @insert
        if len(self.data) > self.cap:           # @check
            self.data.popitem(last=False)       # @evict
        # @end`,
    js: `
class LRUCache {
  constructor(capacity) {                       // @init
    this.cap = capacity;
    this.map = new Map();                       // oldest first, newest last
  }
  get(key) {
    if (!this.map.has(key)) {                   // @get
      return -1;                                // @miss
    }
    const value = this.map.get(key);
    this.map.delete(key);                       // @touch
    this.map.set(key, value);                   // @touch
    return value;                               // @hit
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);   // @put, touch
    this.map.set(key, value);                      // @insert
    if (this.map.size > this.cap) {                // @check
      const oldest = this.map.keys().next().value;
      this.map.delete(oldest);                     // @evict
    }
  }
}                                                  // @end`,
  },
  *run({ cap, ops }) {
    const order = [];                  // keys, most recent first: the front of the list
    const val = new Map();
    const answers = [];
    const cols = [...new Set(ops.map(o => o.k))].sort((x, y) => x - y);
    const K = k => 'k' + k;
    const frame = (at, say, { cur = [], bad = [], op = '-' } = {}) => ({
      at, say,
      nodes: order.map((k, i) => ({ id: K(k), v: `${k}:${val.get(k)}`, next: i + 1 < order.length ? K(order[i + 1]) : null, prev: i ? K(order[i - 1]) : null })),
      slots: Object.fromEntries(order.map((k, i) => [K(k), i])),
      head: order.length ? K(order[0]) : null,
      ptr: order.length ? { tail: K(order[order.length - 1]) } : {},
      mark: { cur: cur.map(K), bad: bad.map(K) },
      table: {
        cols: cols.map(k => ({ id: String(k), label: String(k) })),
        rows: [{ id: 'val', label: 'value', cells: Object.fromEntries(order.map(k => [String(k), val.get(k)])), cls: Object.fromEntries(cur.map(k => [String(k), 'cur'])) }],
      },
      vars: { op, size: `${order.length} of ${cap}`, answers: [...answers] },
    });
    yield frame('init', `Capacity ${cap}. The cache starts empty. The list runs from most recent (front) to least recent (back).`);
    for (const o of ops) {
      if (o.op === 'get') {
        const op = `get ${o.k}`;
        if (!val.has(o.k)) {
          answers.push(-1);
          yield frame(['get', 'miss'], `${op}: ${o.k} is not in the cache. Return -1, and the list does not change.`, { op });
          continue;
        }
        yield frame('get', `${op}: ${o.k} is in the cache, with value ${val.get(o.k)}.`, { cur: [o.k], op });
        order.splice(order.indexOf(o.k), 1);
        order.unshift(o.k);
        answers.push(val.get(o.k));
        yield frame(['touch', 'hit'], `Return ${val.get(o.k)}, and move ${o.k} to the front: it is now the most recent.`, { cur: [o.k], op });
        continue;
      }
      const op = `put ${o.k} ${o.v}`;
      if (val.has(o.k)) {
        yield frame('put', `${op}: ${o.k} is already cached. Its value becomes ${o.v}.`, { cur: [o.k], op });
        val.set(o.k, o.v);
        order.splice(order.indexOf(o.k), 1);
        order.unshift(o.k);
        yield frame('touch', `${o.k} moves to the front, now with the value ${o.v}.`, { cur: [o.k], op });
        continue;
      }
      yield frame('put', `${op}: ${o.k} is new. It goes at the front.`, { cur: [o.k], op });
      order.unshift(o.k);
      val.set(o.k, o.v);
      yield frame('insert', `${o.k}:${o.v} is now the most recent entry.`, { cur: [o.k], op });
      if (order.length > cap) {
        const tail = order[order.length - 1];
        yield frame('check', `${order.length} entries but the capacity is ${cap}: the cache is over full. ${tail} is the least recent, at the back.`, { bad: [tail], op });
        order.pop();
        val.delete(tail);
        yield frame('evict', `Evict ${tail}: its node leaves the list and its key leaves the map.`, { op });
      }
    }
    yield frame('end', `Done. The gets returned ${answers.join(', ') || 'nothing'}. The list runs from most to least recent.`);
  },
  test({ cap, ops }, frames) {
    const want = [], map = new Map();
    for (const o of ops) {
      if (o.op === 'get') {
        if (!map.has(o.k)) { want.push(-1); continue; }
        const v = map.get(o.k);
        map.delete(o.k); map.set(o.k, v);
        want.push(v);
      } else {
        map.delete(o.k); map.set(o.k, o.v);
        if (map.size > cap) map.delete(map.keys().next().value);
      }
    }
    const last = frames[frames.length - 1];
    if (JSON.stringify(last.vars.answers) !== JSON.stringify(want)) return `gets returned [${last.vars.answers}], expected [${want}]`;
    const got = last.nodes.map(n => n.v), exp = [...map.keys()].reverse().map(k => `${k}:${map.get(k)}`);
    if (JSON.stringify(got) !== JSON.stringify(exp)) return `list reads [${got}], expected [${exp}]`;
  },
};
