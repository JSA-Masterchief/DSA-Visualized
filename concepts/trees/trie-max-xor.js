// Maximum XOR with a binary trie: store every number as a path of bits, top bit first. Each node is a prefix, and its
// 0 and 1 edges are the next bit. To find the best partner for a query, walk down the trie and at every bit prefer the
// opposite bit: a 1 against a 0 sets that bit of the XOR. The walk always has a child to take, because each prefix in
// the trie belongs to at least one number. Every number in the list is a query unless queries are given after the |.

const list = s => {
  const v = s.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!v.length || v.some(x => !Number.isInteger(x) || x < 0 || x > 63)) throw new Error('Use whole numbers from 0 to 63, separated by commas, like 3, 10, 5.');
  if (v.length > 8) throw new Error('Keep it to 8 numbers or fewer.');
  return v;
};

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { nums: [3, 10, 5, 2, 8], queries: [3, 10, 5, 2, 8] },
    parse: text => {
      const [a = '', b = ''] = text.split('|');
      const nums = list(a);
      const queries = b.trim() ? list(b) : nums.slice();
      return { nums, queries };
    },
    format: v => v.nums.join(', ') + (JSON.stringify(v.queries) === JSON.stringify(v.nums) ? '' : ' | ' + v.queries.join(', ')),
    random: (n, rnd) => {
      const nums = Array.from({ length: rnd(3, 6) }, () => rnd(0, 15));
      return { nums, queries: nums.slice() };
    },
    presets: {
      'Two numbers that differ in every bit': { nums: [0, 15], queries: [0, 15] },
      'Queries against a fixed list: 9 and 12': { nums: [3, 10, 5, 25, 2, 8], queries: [9, 12] },
      'A single number: its best partner is itself, XOR 0': { nums: [7], queries: [7] },
    },
  },
  legend: [
    { cls: 'cur', label: 'trie node being read' }, { cls: 'cmp', label: 'path so far' },
    { cls: 'frontier', label: 'the opposite bit we want' }, { cls: 'done', label: 'end of a number' },
  ],
  code: {
    cpp: `
struct Trie { Trie* child[2] = {nullptr, nullptr}; };

void insert(Trie* root, int x, int bits) {
  Trie* cur = root;                                      // @start
  for (int b = bits - 1; b >= 0; b--) {                  // @loop
    int bit = (x >> b) & 1;                              // @bit
    if (!cur->child[bit]) cur->child[bit] = new Trie();  // @create
    cur = cur->child[bit];                               // @step
  }
}

int bestXor(Trie* root, int x, int bits) {
  Trie* cur = root;                                      // @query
  int best = 0;
  for (int b = bits - 1; b >= 0; b--) {                  // @walk
    int want = 1 - ((x >> b) & 1);                       // @want
    if (cur->child[want]) {                              // @opposite
      best |= 1 << b;
      cur = cur->child[want];
    } else {
      cur = cur->child[1 - want];                        // @same
    }
  }
  return best;                                           // @end
}`,
    py: `
class Trie:
    def __init__(self):
        self.child = [None, None]

def insert(root, x, bits):
    cur = root                                           # @start
    for b in range(bits - 1, -1, -1):                    # @loop
        bit = (x >> b) & 1                               # @bit
        if cur.child[bit] is None:                       # @create
            cur.child[bit] = Trie()
        cur = cur.child[bit]                             # @step

def best_xor(root, x, bits):
    cur = root                                           # @query
    best = 0
    for b in range(bits - 1, -1, -1):                    # @walk
        want = 1 - ((x >> b) & 1)                        # @want
        if cur.child[want] is not None:                  # @opposite
            best |= 1 << b
            cur = cur.child[want]
        else:
            cur = cur.child[1 - want]                    # @same
    return best                                          # @end`,
    js: `
class Trie { constructor() { this.child = [null, null]; } }

function insert(root, x, bits) {
  let cur = root;                                        // @start
  for (let b = bits - 1; b >= 0; b--) {                  // @loop
    const bit = (x >> b) & 1;                            // @bit
    if (!cur.child[bit]) cur.child[bit] = new Trie();    // @create
    cur = cur.child[bit];                                // @step
  }
}

function bestXor(root, x, bits) {
  let cur = root;                                        // @query
  let best = 0;
  for (let b = bits - 1; b >= 0; b--) {                  // @walk
    const want = 1 - ((x >> b) & 1);                     // @want
    if (cur.child[want]) {                               // @opposite
      best |= 1 << b;
      cur = cur.child[want];
    } else {
      cur = cur.child[1 - want];                         // @same
    }
  }
  return best;                                           // @end
}`,
  },
  *run({ nums, queries }) {
    const B = Math.max(1, Math.max(...nums, ...queries).toString(2).length);
    const bitsOf = x => x.toString(2).padStart(B, '0');
    const idOf = p => 'p' + p;
    const labelOf = p => (p === '' ? 'root' : p);
    const has = new Set(['']);           // every prefix that exists in the trie
    const leafValue = new Map();         // full bit string -> the number stored there
    const results = [];                  // { q, best, partner }
    const frame = (at, say, cur, o = {}) => {
      const path = o.path || [];
      const edge = {}, elabel = {}, note = {};
      for (const p of has) for (const bit of ['0', '1']) if (has.has(p + bit)) elabel[`${idOf(p)}-${idOf(p + bit)}`] = bit;
      for (let k = 0; k + 1 < path.length; k++) edge[`${idOf(path[k])}-${idOf(path[k + 1])}`] = 'cur';
      for (const [p, v] of leafValue) note[idOf(p)] = '= ' + v;
      if (cur !== null && o.want !== undefined) note[idOf(cur)] = 'want ' + o.want;
      return {
        at, say, root: 'p',
        nodes: [...has].map(p => ({ id: idOf(p), label: labelOf(p), left: has.has(p + '0') ? idOf(p + '0') : null, right: has.has(p + '1') ? idOf(p + '1') : null })),
        elabel, edge, note,
        ptr: cur !== null ? { curr: idOf(cur) } : {},
        mark: {
          cur: cur !== null ? [idOf(cur)] : [],
          cmp: path.slice(0, -1).map(idOf),
          done: [...leafValue.keys()].filter(p => p !== cur).map(idOf),
          frontier: o.frontier !== undefined ? [idOf(o.frontier)] : [],
        },
        lists: [{ title: 'best XOR for each query', items: results.map((r, k) => ({ id: k, label: `${r.q} → ${r.best}`, cls: 'done' })) }],
        vars: { ...(o.vars || {}) },
      };
    };
    // insert every number, one bit at a time from the top
    for (const x of nums) {
      const bits = bitsOf(x);
      let p = '';
      const path = [''];
      yield frame('start', `Insert ${x} (${bits} in binary). Start at the root and read the bits from the top.`, '', { path: [''], vars: { number: x, bits } });
      for (const bit of bits) {
        const from = p, exists = has.has(p + bit);
        if (!exists) has.add(p + bit);
        p = p + bit;
        path.push(p);
        yield frame(exists ? ['loop', 'step'] : ['loop', 'create'],
          exists ? `The ${bit} edge below ${labelOf(from)} is there: follow it to ${labelOf(p)}.`
                 : `No ${bit} edge below ${labelOf(from)} yet: create node ${labelOf(p)}.`,
          p, { path: [...path], vars: { number: x, bit } });
      }
      leafValue.set(p, x);
      yield frame('loop', `${x} is stored at ${labelOf(p)}. Its path is its ${B} bits.`, p, { path: [...path], vars: { number: x } });
    }
    // answer each query by walking down and preferring the opposite bit
    for (const q of queries) {
      const qb = bitsOf(q);
      let p = '', x = 0;
      const path = [''];
      yield frame('query', `Query ${q} (${qb}). Walk down from the root, and at each bit prefer the opposite bit, since a 1 against a 0 sets that bit of the XOR.`, '',
        { path: [''], vars: { query: q, xor: 0 } });
      for (let b = B - 1; b >= 0; b--) {
        const bit = (q >> b) & 1, want = 1 - bit, wantP = p + want, found = has.has(wantP);
        const say = found
          ? `Bit ${b} of ${q} is ${bit}. A ${want} edge is there, so take it: bit ${b} of the XOR becomes 1.`
          : `Bit ${b} of ${q} is ${bit}. No ${want} edge here, so take the ${bit} edge: bit ${b} of the XOR stays 0.`;
        yield frame(found ? ['walk', 'opposite'] : ['walk', 'same'], say, p,
          { path: [...path], want, frontier: found ? wantP : undefined, vars: { query: q, bit: b, wanted: want, xor: x } });
        if (found) x |= 1 << b;
        p = found ? wantP : p + bit;
        path.push(p);
      }
      const partner = leafValue.get(p);
      results.push({ q, best: x, partner });
      yield frame('walk', `Leaf ${labelOf(p)} holds ${partner}: ${q} XOR ${partner} = ${x}. That is the best partner for ${q}.`, p,
        { path: [...path], vars: { query: q, xor: x, partner } });
    }
    const sameList = JSON.stringify(queries) === JSON.stringify(nums);
    const top = results.reduce((a, b) => (b.best > a.best ? b : a));
    const say = sameList
      ? `The largest XOR of two numbers is ${top.best}: ${top.q} XOR ${top.partner} = ${top.best}.`
      : `Best partner for each query: ${results.map(r => `${r.q} gives ${r.best}`).join(', ')}.`;
    yield { ...frame('end', say, null), result: results.map(r => r.best) };
  },
  test({ nums, queries }, frames) {
    const last = frames[frames.length - 1];
    // independent check: try every number for every query
    const want = queries.map(q => Math.max(...nums.map(x => q ^ x)));
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `best XORs ${JSON.stringify(last.result)} should be ${JSON.stringify(want)}`;
  },
};
