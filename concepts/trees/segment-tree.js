// Segment tree for range sums: every node stores the sum of one range of the array (shown as [l, r] under it).
// A query walks down and stops at the nodes whose range lies completely inside the query: those few stored sums
// are added up. A point update changes one leaf and recomputes its ancestors on the way back up.
const SHOW = 'values';

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { arr: [2, 5, 1, 4, 9, 3, 6, 7], ops: [{ op: 'sum', l: 2, r: 5 }, { op: 'set', i: 3, v: 10 }, { op: 'sum', l: 2, r: 5 }] },
    parse: text => {
      const [body, qs = ''] = text.split('|');
      const arr = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!arr.length || arr.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers separated by commas, like 2, 5, 1, 4.');
      if (arr.length > 16) throw new Error('Keep it to 16 values or fewer.');
      const ops = qs.split(',').map(s => s.trim()).filter(Boolean).map(s => {
        let m = s.match(/^sum\s+(\d+)\s*-\s*(\d+)$/i);
        if (m) {
          const l = +m[1], r = +m[2];
          if (l > r || r >= arr.length) throw new Error(`"${s}": use indices from 0 to ${arr.length - 1}, smaller first.`);
          return { op: 'sum', l, r };
        }
        m = s.match(/^set\s+(\d+)\s+(-?\d+)$/i);
        if (m) {
          if (+m[1] >= arr.length) throw new Error(`"${s}": the index must be from 0 to ${arr.length - 1}.`);
          return { op: 'set', i: +m[1], v: +m[2] };
        }
        throw new Error(`Could not read "${s}". Write sum 2-5 or set 3 10.`);
      });
      if (!ops.length) throw new Error('After the |, add at least one operation, like sum 2-5, set 3 10');
      return { arr, ops };
    },
    format: v => v.arr.join(', ') + ' | ' + v.ops.map(o => (o.op === 'sum' ? `sum ${o.l}-${o.r}` : `set ${o.i} ${o.v}`)).join(', '),
    random: (n, rnd) => {
      const arr = Array.from({ length: rnd(5, 9) }, () => rnd(1, 9));
      const ops = Array.from({ length: 3 }, () => {
        if (Math.random() < 0.6) { const a = rnd(0, arr.length - 1), b = rnd(0, arr.length - 1); return { op: 'sum', l: Math.min(a, b), r: Math.max(a, b) }; }
        return { op: 'set', i: rnd(0, arr.length - 1), v: rnd(0, 9) };
      });
      return { arr, ops };
    },
    presets: {
      'The whole array, then one value changes': { arr: [4, 1, 3, 2, 5, 6], ops: [{ op: 'sum', l: 0, r: 5 }, { op: 'set', i: 0, v: 10 }, { op: 'sum', l: 0, r: 5 }] },
      'A single value (a leaf)': { arr: [7, 2, 9], ops: [{ op: 'sum', l: 1, r: 1 }, { op: 'set', i: 2, v: 4 }, { op: 'sum', l: 0, r: 2 }] },
      'A range that crosses the middle': { arr: [2, 5, 1, 4, 9, 3, 6, 7], ops: [{ op: 'sum', l: 2, r: 5 }, { op: 'set', i: 3, v: 10 }, { op: 'sum', l: 2, r: 5 }] },
    },
  },
  legend: [
    { cls: 'cur', label: 'being built or updated' }, { cls: 'cmp', label: 'partly overlaps the query' },
    { cls: 'done', label: 'inside the query, or settled' }, { cls: 'dim', label: 'outside the query' },
  ],
  code: {
    cpp: `
struct SegTree {
  int n;
  vector<long long> t;

  SegTree(const vector<int>& a) : n(a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }

  void build(int node, int l, int r, const vector<int>& a) {     // @build
    if (l == r) { t[node] = a[l]; return; }                        // @leaf
    int mid = (l + r) / 2;
    build(2 * node, l, mid, a);
    build(2 * node + 1, mid + 1, r, a);
    t[node] = t[2 * node] + t[2 * node + 1];                       // @combine
  }

  long long query(int node, int l, int r, int ql, int qr) {       // @query
    if (qr < l || r < ql) return 0;                                // @outside
    if (ql <= l && r <= qr) return t[node];                        // @covered
    int mid = (l + r) / 2;                                         // @split
    return query(2 * node, l, mid, ql, qr) + query(2 * node + 1, mid + 1, r, ql, qr);
  }

  void update(int node, int l, int r, int i, int v) {             // @update
    if (l == r) { t[node] = v; return; }                           // @leaf
    int mid = (l + r) / 2;
    if (i <= mid) update(2 * node, l, mid, i, v);
    else update(2 * node + 1, mid + 1, r, i, v);
    t[node] = t[2 * node] + t[2 * node + 1];                       // @up
  }
};`,
    py: `
class SegTree:
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * (4 * self.n)
        self.build(1, 0, self.n - 1, a)

    def build(self, node, l, r, a):                                # @build
        if l == r:
            self.t[node] = a[l]                                    # @leaf
            return
        mid = (l + r) // 2
        self.build(2 * node, l, mid, a)
        self.build(2 * node + 1, mid + 1, r, a)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]     # @combine

    def query(self, node, l, r, ql, qr):                           # @query
        if qr < l or r < ql: return 0                              # @outside
        if ql <= l and r <= qr: return self.t[node]                # @covered
        mid = (l + r) // 2                                         # @split
        return self.query(2 * node, l, mid, ql, qr) + self.query(2 * node + 1, mid + 1, r, ql, qr)

    def update(self, node, l, r, i, v):                            # @update
        if l == r:
            self.t[node] = v                                       # @leaf
            return
        mid = (l + r) // 2
        if i <= mid: self.update(2 * node, l, mid, i, v)
        else: self.update(2 * node + 1, mid + 1, r, i, v)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]     # @up`,
    js: `
class SegTree {
  constructor(a) {
    this.n = a.length;
    this.t = new Array(4 * this.n).fill(0);
    this.build(1, 0, this.n - 1, a);
  }

  build(node, l, r, a) {                                           // @build
    if (l === r) { this.t[node] = a[l]; return; }                  // @leaf
    const mid = (l + r) >> 1;
    this.build(2 * node, l, mid, a);
    this.build(2 * node + 1, mid + 1, r, a);
    this.t[node] = this.t[2 * node] + this.t[2 * node + 1];        // @combine
  }

  query(node, l, r, ql, qr) {                                      // @query
    if (qr < l || r < ql) return 0;                                // @outside
    if (ql <= l && r <= qr) return this.t[node];                   // @covered
    const mid = (l + r) >> 1;                                      // @split
    return this.query(2 * node, l, mid, ql, qr) + this.query(2 * node + 1, mid + 1, r, ql, qr);
  }

  update(node, l, r, i, v) {                                       // @update
    if (l === r) { this.t[node] = v; return; }                     // @leaf
    const mid = (l + r) >> 1;
    if (i <= mid) this.update(2 * node, l, mid, i, v);
    else this.update(2 * node + 1, mid + 1, r, i, v);
    this.t[node] = this.t[2 * node] + this.t[2 * node + 1];        // @up
  }
}`,
  },
  *run({ arr, ops }) {
    const A = [...arr];
    const N = new Map();
    const make = (idx, l, r) => {
      const n = { id: 'n' + idx, l, r, sum: null, left: null, right: null };
      N.set(n.id, n);
      if (l < r) {
        const mid = (l + r) >> 1;
        n.left = make(2 * idx, l, mid).id;
        n.right = make(2 * idx + 1, mid + 1, r).id;
      }
      return n;
    };
    make(1, 0, A.length - 1);
    const computed = () => [...N.values()].filter(n => n.sum !== null).map(n => n.id);
    const frame = (at, say, o = {}) => {
      const cur = o.cur || [];
      const keep = ids => (ids || []).filter(id => !cur.includes(id));
      return {
        at, say, root: 'n1',
        nodes: [...N.values()].map(n => ({ id: n.id, label: n.sum === null ? '…' : n.sum, left: n.left, right: n.right })),
        note: Object.fromEntries([...N.values()].map(n => [n.id, `[${n.l}, ${n.r}]`])),
        mark: { cur, cmp: keep(o.cmp), done: keep(o.done), dim: keep(o.dim) },
        arr: { label: SHOW, cells: [...A], mark: { cur: o.idx || [], cmp: o.range || [] } },
        vars: { ...o.vars },
        ...(o.answer ? { answer: o.answer } : {}),
      };
    };

    const build = function* (id) {
      const n = N.get(id);
      if (n.l === n.r) {
        n.sum = A[n.l];
        yield frame('leaf', `Leaf [${n.l}] holds ${A[n.l]}, so its sum is ${A[n.l]}.`, { cur: [id], done: computed(), idx: [n.l] });
        return;
      }
      yield* build(n.left);
      yield* build(n.right);
      n.sum = N.get(n.left).sum + N.get(n.right).sum;
      yield frame('combine', `[${n.l}, ${n.r}] = ${N.get(n.left).sum} + ${N.get(n.right).sum} = ${n.sum}. Each node stores the sum of its range.`, { cur: [id], done: computed() });
    };
    yield frame('build', `Build the tree from the bottom up: leaves first, then each pair of children is combined into their parent.`, {});
    yield* build('n1');

    let total = 0, covered = [], dim = new Set(), partial = new Set();
    const qframe = (at, say, id, ql, qr, extra = {}) => frame(at, say, {
      cur: [id], done: covered, cmp: [...partial], dim: [...dim], range: Array.from({ length: qr - ql + 1 }, (_, k) => ql + k), ...extra,
    });
    const query = function* (id, ql, qr) {
      const n = N.get(id);
      if (qr < n.l || n.r < ql) {
        dim.add(id);
        yield qframe('outside', `[${n.l}, ${n.r}] is outside ${ql} to ${qr}. Skip it.`, id, ql, qr);
        return 0;
      }
      if (ql <= n.l && n.r <= qr) {
        covered.push(id);
        yield qframe('covered', `[${n.l}, ${n.r}] lies inside the query, so its stored sum ${n.sum} can be used as it is.`, id, ql, qr);
        return n.sum;
      }
      partial.add(id);
      yield qframe('split', `[${n.l}, ${n.r}] only partly overlaps ${ql} to ${qr}. Ask its two children.`, id, ql, qr);
      const a = yield* query(n.left, ql, qr);
      const b = yield* query(n.right, ql, qr);
      return a + b;
    };
    const updateLeaf = function* (i, v) {
      const path = [];
      let id = 'n1';
      for (;;) {
        const n = N.get(id);
        path.push(id);
        if (n.l === n.r) break;
        id = i <= N.get(n.left).r ? n.left : n.right;
      }
      const leaf = N.get(path[path.length - 1]);
      yield frame('update', `Set index ${i} to ${v}. Walk down from the root to the leaf [${i}, ${i}], remembering the path.`,
        { cur: [leaf.id], cmp: path.slice(0, -1), done: [], idx: [i] });
      A[i] = v;
      leaf.sum = v;
      yield frame('update', `The leaf [${i}, ${i}] now holds ${v}.`, { cur: [leaf.id], cmp: path.slice(0, -1), idx: [i] });
      for (let k = path.length - 2; k >= 0; k--) {
        const n = N.get(path[k]), l = N.get(n.left).sum, r = N.get(n.right).sum;
        n.sum = l + r;
        yield frame('up', `[${n.l}, ${n.r}] is recomputed on the way up: ${l} + ${r} = ${n.sum}.`, { cur: [n.id], done: path.slice(k + 1), idx: [i] });
      }
    };

    for (const op of ops) {
      if (op.op === 'sum') {
        covered = []; dim = new Set(); partial = new Set(); total = 0;
        yield qframe('query', `Sum of indices ${op.l} to ${op.r}. Start at the root and use stored sums wherever a node fits inside the range.`, 'n1', op.l, op.r);
        total = yield* query('n1', op.l, op.r);
        const parts = covered.map(id => N.get(id).sum);
        const expect = A.slice(op.l, op.r + 1).reduce((s, x) => s + x, 0);
        yield qframe('query', `Sum of ${op.l} to ${op.r} = ${parts.join(' + ')} = ${total}.`, 'n1', op.l, op.r, {
          cur: [], done: covered, cmp: [], dim: [...dim],
          answer: { l: op.l, r: op.r, got: total, expect },
        });
      } else {
        yield* updateLeaf(op.i, op.v);
      }
    }
    yield frame('combine', `Done. The root holds ${N.get('n1').sum}, the sum of all ${A.length} values.`, { done: computed(), idx: [] });
  },
  test({ arr, ops }, frames) {
    const a = [...arr];
    const answers = frames.filter(f => f.answer).map(f => f.answer);
    let k = 0;
    for (const op of ops) {
      if (op.op === 'set') { a[op.i] = op.v; continue; }
      const want = a.slice(op.l, op.r + 1).reduce((s, x) => s + x, 0);
      const got = answers[k++];
      if (!got) return 'a query has no answer';
      if (got.got !== want) return `sum ${op.l}-${op.r} gave ${got.got}, should be ${want}`;
    }
    if (k !== answers.length) return 'too many answers';
    const last = frames[frames.length - 1];
    const root = last.nodes.find(n => n.id === last.root);
    const total = a.reduce((s, x) => s + x, 0);
    if (root.label !== total) return `root holds ${root.label}, should be ${total}`;
  },
};
