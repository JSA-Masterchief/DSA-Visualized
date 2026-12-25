// Merge k sorted lists: every list is already sorted, so the smallest unused value overall is always the smallest
// head. Keep a min-heap holding the current head of each list. Pop the smallest, add it to the output, and push the
// next value from the same list. The heap never holds more than one value per list.
const parse = text => {
  const rows = text.split('/').map(s => s.trim()).map(s => (s ? s.split(',').map(x => x.trim()).filter(Boolean).map(Number) : []));
  if (rows.length < 1 || rows.length > 5) throw new Error('Give 1 to 5 lists, separated by /.');
  if (rows.some(r => r.some(x => !Number.isFinite(x)))) throw new Error('Use whole numbers separated by commas, like 1, 4, 7 / 2, 5.');
  if (rows.some(r => r.some((x, i) => i > 0 && x < r[i - 1]))) throw new Error('Each list must be sorted from smallest to largest.');
  const total = rows.reduce((s, r) => s + r.length, 0);
  if (!total) throw new Error('Put at least one value in the lists.');
  if (total > 15) throw new Error('Keep it to 15 values or fewer.');
  return rows;
};

export default {
  viz: 'array',
  input: {
    kind: 'array', value: [[1, 4, 5], [1, 3, 4], [2, 6]],
    parse,
    format: v => v.map(r => r.join(', ')).join(' / '),
    random: (n, rnd) => Array.from({ length: rnd(2, 4) }, () => {
      let x = rnd(1, 20);
      return Array.from({ length: rnd(1, 3) }, () => (x += rnd(1, 9)));
    }),
    presets: {
      'Three lists (the usual case)': [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
      'One list is empty': [[], [2, 3, 10], [1]],
      'Lists that do not overlap': [[1, 2, 3], [10, 11], [20]],
    },
  },
  legend: [
    { cls: 'cur', label: 'being taken or moved' }, { cls: 'cmp', label: 'compared with' },
    { cls: 'swap', label: 'trading places' }, { cls: 'pivot', label: 'smallest head (heap root)' },
    { cls: 'frontier', label: 'head waiting in the heap' }, { cls: 'dim', label: 'already output' },
    { cls: 'done', label: 'merged output' },
  ],
  code: {
    cpp: `
struct Item { int v, list, idx; };

void hpush(vector<Item>& h, Item it) {                   // @push
  h.push_back(it);
  int i = h.size() - 1;
  while (i > 0 && h[(i - 1) / 2].v > h[i].v) {
    swap(h[i], h[(i - 1) / 2]);
    i = (i - 1) / 2;
  }
}

Item hpop(vector<Item>& h) {                             // @pop
  Item top = h[0];
  h[0] = h.back(); h.pop_back();
  int i = 0, n = h.size();
  while (true) {
    int m = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && h[l].v < h[m].v) m = l;
    if (r < n && h[r].v < h[m].v) m = r;
    if (m == i) break;
    swap(h[i], h[m]);
    i = m;
  }
  return top;
}

vector<int> mergeK(const vector<vector<int>>& lists) {
  vector<Item> h;                                        // @start
  for (int i = 0; i < (int)lists.size(); i++)
    if (!lists[i].empty()) hpush(h, {lists[i][0], i, 0}); // @init
  vector<int> out;
  while (!h.empty()) {
    Item it = hpop(h);                                   // @take
    out.push_back(it.v);                                 // @emit
    if (it.idx + 1 < (int)lists[it.list].size())         // @next
      hpush(h, {lists[it.list][it.idx + 1], it.list, it.idx + 1});
  }
  return out;                                            // @done
}`,
    py: `
def hpush(h, item):                                      # @push
    h.append(item)
    i = len(h) - 1
    while i > 0 and h[(i - 1) // 2][0] > h[i][0]:
        p = (i - 1) // 2
        h[i], h[p] = h[p], h[i]
        i = p

def hpop(h):                                             # @pop
    top = h[0]
    h[0] = h[-1]
    h.pop()
    i, n = 0, len(h)
    while True:
        m, l, r = i, 2 * i + 1, 2 * i + 2
        if l < n and h[l][0] < h[m][0]: m = l
        if r < n and h[r][0] < h[m][0]: m = r
        if m == i: break
        h[i], h[m] = h[m], h[i]
        i = m
    return top

def merge_k(lists):
    h = []                                               # @start
    for i, row in enumerate(lists):
        if row: hpush(h, (row[0], i, 0))                 # @init
    out = []
    while h:
        v, li, idx = hpop(h)                             # @take
        out.append(v)                                    # @emit
        if idx + 1 < len(lists[li]):                     # @next
            hpush(h, (lists[li][idx + 1], li, idx + 1))
    return out                                           # @done`,
    js: `
function hpush(h, item) {                                // @push
  h.push(item);
  let i = h.length - 1;
  while (i > 0 && h[(i - 1) >> 1][0] > h[i][0]) {
    [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]];
    i = (i - 1) >> 1;
  }
}

function hpop(h) {                                       // @pop
  const top = h[0];
  h[0] = h[h.length - 1];
  h.pop();
  let i = 0;
  for (;;) {
    let m = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < h.length && h[l][0] < h[m][0]) m = l;
    if (r < h.length && h[r][0] < h[m][0]) m = r;
    if (m === i) break;
    [h[i], h[m]] = [h[m], h[i]];
    i = m;
  }
  return top;
}

function mergeKLists(lists) {
  const h = [];                                          // @start
  lists.forEach((row, i) => { if (row.length) hpush(h, [row[0], i, 0]); });   // @init
  const out = [];
  while (h.length) {
    const [v, li, idx] = hpop(h);                        // @take
    out.push(v);                                         // @emit
    if (idx + 1 < lists[li].length) hpush(h, [lists[li][idx + 1], li, idx + 1]);   // @next
  }
  return out;                                            // @done
}`,
  },
  *run(rows) {
    const L = rows.length, out = [], h = [];
    const taken = rows.map(() => 0), pushed = rows.map(() => 0);   // per list: how many values were popped / pushed
    const frame = (at, say, pos = {}, vars = {}) => {
      const rowMark = li => {
        const m = {}, put = (c, i) => { (m[c] ||= []).push(i); };
        for (let i = 0; i < rows[li].length; i++) {
          const key = `${li}:${i}`;
          if (pos.cur && pos.cur.includes(key)) put('cur', i);
          else if (pos.cmp && pos.cmp.includes(key)) put('cmp', i);
          else if (i < taken[li]) put('dim', i);
          else if (i < pushed[li]) put('frontier', i);
        }
        return m;
      };
      const hcls = i => (pos.hcur || []).includes(i) ? 'cur' : (pos.hcmp || []).includes(i) ? 'cmp' : (pos.hswap || []).includes(i) ? 'swap' : i === 0 ? 'pivot' : 'frontier';
      return {
        at, say,
        cells: out.slice(),
        note: 'merged output',
        mark: { done: out.map((_, i) => i) },
        rows: rows.map((r, li) => ({ label: `list ${li + 1}`, cells: r.slice(), mark: rowMark(li) })),
        lists: [{ title: `min-heap of current heads (${h.length}, the root is the smallest)`, items: h.map((x, i) => ({ id: x.id, label: `${x.v} (L${x.li + 1})`, cls: hcls(i) })) }],
        vars: { heap: h.length, output: out.length, ...vars },
      };
    };
    function* hpush(item, why) {
      h.push(item);
      let i = h.length - 1;
      yield frame('push', `${why} ${item.v} goes into the heap at the end.`, { hcur: [i] });
      while (i > 0 && h[(i - 1) >> 1].v > h[i].v) {
        const p = (i - 1) >> 1;
        yield frame('push', `${h[p].v} is bigger than ${h[i].v}, so they swap places.`, { hcur: [i], hcmp: [p] });
        [h[p], h[i]] = [h[i], h[p]];
        yield frame('push', `${h[p].v} sifts up to slot ${p}: the smaller value moves toward the root.`, { hswap: [p, i] });
        i = p;
      }
    }
    function* hpop() {
      const top = h[0];
      yield frame('pop', `${top.v} from list ${top.li + 1} is the smallest head, at the root. It is next in the output.`, { hcur: [0] });
      h[0] = h[h.length - 1];
      h.pop();
      if (!h.length) return top;
      yield frame('pop', `Move the last head, ${h[0].v}, up to the root, then sink it.`, { hcur: [0] });
      let i = 0;
      for (;;) {
        let m = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < h.length && h[l].v < h[m].v) m = l;
        if (r < h.length && h[r].v < h[m].v) m = r;
        if (m === i) break;
        yield frame('pop', `${h[m].v} is the smaller child of ${h[i].v}, so they swap places.`, { hcur: [i], hcmp: [m] });
        [h[i], h[m]] = [h[m], h[i]];
        yield frame('pop', `${h[i].v} is now at slot ${i}.`, { hswap: [i, m] });
        i = m;
      }
      return top;
    }
    yield frame('start', `Each list is sorted, so its first value is its smallest. Put the head of every list into a min-heap.`);
    for (let li = 0; li < L; li++) {
      if (!rows[li].length) continue;
      pushed[li] = 1;
      yield* hpush({ id: `${li}.0`, v: rows[li][0], li, idx: 0 }, `The head of list ${li + 1} is`);
    }
    while (h.length) {
      const top = yield* hpop();
      taken[top.li]++;
      out.push(top.v);
      yield frame('take', `Output ${top.v}. The output now has ${out.length} value${out.length === 1 ? '' : 's'}.`, { cur: [`${top.li}:${top.idx}`] });
      const nx = top.idx + 1;
      if (nx < rows[top.li].length) {
        pushed[top.li] = nx + 1;
        yield* hpush({ id: `${top.li}.${nx}`, v: rows[top.li][nx], li: top.li, idx: nx }, `The next value in list ${top.li + 1} is`);
      }
    }
    yield { ...frame('done', `Merged ${out.length} values in order: ${out.join(', ')}.`), result: out.slice() };
  },
  test(rows, frames) {
    const last = frames[frames.length - 1];
    const want = rows.flat().sort((a, b) => a - b);
    if (JSON.stringify(last.result) !== JSON.stringify(want)) return `merged ${last.result}, should be ${want}`;
  },
};
