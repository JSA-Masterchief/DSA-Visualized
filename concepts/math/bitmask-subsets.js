// Bitmask subsets: count from 0 to 2^n - 1. Each number is a mask, and bit b of the mask says whether element b is in
// the subset. Every mask is one subset, and together they cover all 2^n of them with no recursion: the counter is the
// decision tree, read as binary.
const fmt = s => (s.length ? `{${s.join(', ')}}` : '∅');

export default {
  viz: 'grid',
  input: {
    kind: 'array', value: [1, 2, 3], size: [1, 4], range: [1, 9],
    presets: {
      'Single element (two subsets)': [9],
      'Two elements': [4, 7],
      'Four elements (16 subsets)': [2, 4, 6, 8],
    },
  },
  legend: [
    { cls: 'cur', label: 'bit being checked' },
    { cls: 'done', label: 'bit is 1: the element is in' },
    { cls: 'dim', label: 'bit is 0: the element is left out' },
  ],
  code: {
    cpp: `
// Example with a = {x, y, z}: mask 5 is 101 in binary, so bits 0 and 2 are set and the subset is {x, z}.
// Each mask from 0 to 2^n - 1 is a different pattern of bits, so every subset appears exactly once.
// Bit b of the mask is 1 when element b is in the subset.
// The count doubles with every element, so this only suits small n.
vector<vector<int>> subsetsByMask(const vector<int>& a) {
  int n = a.size();
  if (n > 20) return {};                            // too many subsets to list
  vector<vector<int>> out;
  for (int mask = 0; mask < (1 << n); mask++) {     // @loop
    vector<int> sub;
    for (int b = 0; b < n; b++)                     // @bits
      if (mask & (1 << b))                          // @check
        sub.push_back(a[b]);                        // @take
    out.push_back(sub);                             // @record
  }
  return out;                                       // @end
}`,
    py: `
# Example with a = [x, y, z]: mask 5 is 101 in binary, so bits 0 and 2 are set and the subset is [x, z].
# Each mask from 0 to 2^n - 1 is a different pattern of bits, so every subset appears exactly once.
# Bit b of the mask is 1 when element b is in the subset.
# The count doubles with every element, so this only suits small n.
def subsets_by_mask(a):
    n = len(a)
    if n > 20:
        return []                                       # too many subsets to list
    out = []
    for mask in range(1 << n):                      # @loop
        sub = []
        for b in range(n):                          # @bits
            if mask & (1 << b):                     # @check
                sub.append(a[b])                    # @take
        out.append(sub)                             # @record
    return out                                      # @end`,
    js: `
// Example with a = [x, y, z]: mask 5 is 101 in binary, so bits 0 and 2 are set and the subset is [x, z].
// Each mask from 0 to 2^n - 1 is a different pattern of bits, so every subset appears exactly once.
// Bit b of the mask is 1 when element b is in the subset.
// The count doubles with every element, so this only suits small n.
function subsetsByMask(a) {
  const n = a.length, out = [];
  if (n > 20) return [];                            // too many subsets to list
  for (let mask = 0; mask < (1 << n); mask++) {     // @loop
    const sub = [];
    for (let b = 0; b < n; b++)                     // @bits
      if (mask & (1 << b))                          // @check
        sub.push(a[b]);                             // @take
    out.push(sub);                                  // @record
  }
  return out;                                       // @end
}`,
  },
  *run(a) {
    const n = a.length, total = 2 ** n;
    const found = [];
    const bitsOf = m => Array.from({ length: n }, (_, b) => (m >> b) & 1);
    const frame = (at, say, { mask, cur = null, vars = {} }) => {
      const bits = bitsOf(mask), mark = { done: [], dim: [], cur: [] };
      bits.forEach((bit, b) => {
        if (b === cur) mark.cur.push(`0,${b}`);
        else mark[bit ? 'done' : 'dim'].push(`0,${b}`);
      });
      return {
        at, say,
        cells: [bits],
        colHead: a.map(String),
        rowHead: [`mask ${mask}`],
        mark,
        lists: [{ title: `subsets found (${found.length} of ${total})`, items: found.map(r => ({ id: r.mask, label: r.label, cls: 'done' })) }],
        vars: { mask, subsets: found.length, ...vars },
      };
    };
    for (let m = 0; m < total; m++) {
      const sub = [];
      yield frame('loop', m === 0
        ? `Start counting at mask 0: every bit is 0, so the subset is empty.`
        : `Mask ${m}: its 1 bits choose the elements of the next subset.`, { mask: m });
      for (let b = 0; b < n; b++) {
        const bit = (m >> b) & 1;
        yield frame('check', `Bit ${b} of ${m} is ${bit}, so ${a[b]} is ${bit ? 'in' : 'left out'} of this subset.`, { mask: m, cur: b });
        if (bit) {
          sub.push(a[b]);
          yield frame('take', `${a[b]} joins the subset: it is now ${fmt(sub)}.`, { mask: m, cur: b });
        }
      }
      found.push({ mask: m, label: fmt(sub) });
      yield frame('record', `Subset ${found.length} of ${total} is ${fmt(sub)}. Record it.`, { mask: m });
    }
    yield frame('end', `All ${total} masks have been counted, so there are ${total} subsets: every element is either in or out.`, { mask: total - 1 });
  },
  test(a, frames) {
    const got = frames[frames.length - 1].lists[0].items.map(it => it.label).sort();
    const powerSet = xs => (xs.length ? (r => [...r, ...r.map(x => [xs[0], ...x])])(powerSet(xs.slice(1))) : [[]]);
    const want = powerSet(a).map(fmt).sort();
    if (JSON.stringify(got) !== JSON.stringify(want)) return `found ${got.length} subsets, expected ${want.length}`;
  },
};
