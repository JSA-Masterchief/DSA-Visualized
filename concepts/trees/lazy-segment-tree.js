// Lazy segment tree: add a value to every element of a range, and sum a range, both in O(log n). A node that lies
// completely inside an add does not touch its children; it keeps the change as a lazy tag (shown in its note).
// A tag is pushed down to the two children only when a walk must go below that node, so the children are up to date
// before they are read or changed.
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { arr: [1, 3, 5, 7, 9, 11], ops: [{ op: 'add', l: 1, r: 4, v: 3 }, { op: 'sum', l: 2, r: 5 }] },
    parse: text => {
      const [body, qs = ''] = text.split('|');
      const arr = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!arr.length || arr.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers separated by commas, like 1, 3, 5, 7.');
      if (arr.length > 16) throw new Error('Keep it to 16 values or fewer.');
      const ops = qs.split(',').map(s => s.trim()).filter(Boolean).map(s => {
        let m = s.match(/^sum\s+(\d+)\s*-\s*(\d+)$/i);
        if (m) {
          if (+m[1] > +m[2] || +m[2] >= arr.length) throw new Error(`"${s}": use indices from 0 to ${arr.length - 1}, smaller first.`);
          return { op: 'sum', l: +m[1], r: +m[2] };
        }
        m = s.match(/^add\s+(\d+)\s*-\s*(\d+)\s+(-?\d+)$/i);
        if (m) {
          if (+m[1] > +m[2] || +m[2] >= arr.length) throw new Error(`"${s}": use indices from 0 to ${arr.length - 1}, smaller first.`);
          return { op: 'add', l: +m[1], r: +m[2], v: +m[3] };
        }
        throw new Error(`Could not read "${s}". Write sum 1-4 or add 1-4 3.`);
      });
      if (!ops.length) throw new Error('After the |, add at least one operation, like add 1-4 3, sum 2-5');
      return { arr, ops };
    },
    format: v => v.arr.join(', ') + ' | ' + v.ops.map(o => (o.op === 'sum' ? `sum ${o.l}-${o.r}` : `add ${o.l}-${o.r} ${o.v}`)).join(', '),
    random: (n, rnd) => {
      const arr = Array.from({ length: rnd(5, 9) }, () => rnd(1, 9));
      const ops = Array.from({ length: 3 }, () => {
        const a = rnd(0, arr.length - 1), b = rnd(0, arr.length - 1), l = Math.min(a, b), r = Math.max(a, b);
        return Math.random() < 0.5 ? { op: 'add', l, r, v: rnd(-3, 5) } : { op: 'sum', l, r };
      });
      return { arr, ops };
    },
    presets: {
      'A range that crosses the middle, then a query': { arr: [1, 3, 5, 7, 9, 11], ops: [{ op: 'add', l: 1, r: 4, v: 3 }, { op: 'sum', l: 2, r: 5 }] },
      'A query pushes a tag down': { arr: [2, 4, 6, 8], ops: [{ op: 'add', l: 0, r: 3, v: 1 }, { op: 'add', l: 1, r: 2, v: 5 }, { op: 'sum', l: 0, r: 1 }] },
      'Add to the whole array, then sum it': { arr: [5, 5, 5, 5, 5], ops: [{ op: 'add', l: 0, r: 4, v: 2 }, { op: 'sum', l: 0, r: 4 }] },
    },
  },
  legend: [
    { cls: 'cur', label: 'being changed or pushed to' }, { cls: 'cmp', label: 'partly overlaps the range' },
    { cls: 'done', label: 'inside the range' }, { cls: 'dim', label: 'outside the range' },
  ],
  code: {
    cpp: `
struct LazySeg {
  int n;
  vector<long long> sum, lazy;

  void build(int node, int l, int r, const vector<int>& a) {      // @build
    if (l == r) { sum[node] = a[l]; return; }                     // @leaf
    int mid = (l + r) / 2;
    build(2 * node, l, mid, a);
    build(2 * node + 1, mid + 1, r, a);
    sum[node] = sum[2 * node] + sum[2 * node + 1];                // @combine
  }

  void apply(int node, int l, int r, long long v) {
    sum[node] += v * (r - l + 1);                                 // @tag
    lazy[node] += v;
  }

  void push(int node, int l, int r) {                             // @push
    if (lazy[node] == 0) return;
    int mid = (l + r) / 2;
    apply(2 * node, l, mid, lazy[node]);
    apply(2 * node + 1, mid + 1, r, lazy[node]);
    lazy[node] = 0;
  }

  void add(int node, int l, int r, int ql, int qr, long long v) { // @add
    if (qr < l || r < ql) return;                                 // @outside
    if (ql <= l && r <= qr) { apply(node, l, r, v); return; }     // @covered
    push(node, l, r);
    int mid = (l + r) / 2;                                        // @split
    add(2 * node, l, mid, ql, qr, v);
    add(2 * node + 1, mid + 1, r, ql, qr, v);
    sum[node] = sum[2 * node] + sum[2 * node + 1];                // @up
  }

  long long query(int node, int l, int r, int ql, int qr) {       // @query
    if (qr < l || r < ql) return 0;                               // @outside
    if (ql <= l && r <= qr) return sum[node];                     // @covered
    push(node, l, r);
    int mid = (l + r) / 2;                                        // @split
    return query(2 * node, l, mid, ql, qr) + query(2 * node + 1, mid + 1, r, ql, qr);
  }
};`,
    py: `
class LazySeg:
    def __init__(self, n):
        self.sum, self.lazy = [0] * (4 * n), [0] * (4 * n)

    def build(self, node, l, r, a):                               # @build
        if l == r:
            self.sum[node] = a[l]                                 # @leaf
            return
        mid = (l + r) // 2
        self.build(2 * node, l, mid, a)
        self.build(2 * node + 1, mid + 1, r, a)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]   # @combine

    def apply(self, node, l, r, v):
        self.sum[node] += v * (r - l + 1)                         # @tag
        self.lazy[node] += v

    def push(self, node, l, r):                                   # @push
        if self.lazy[node] == 0: return
        mid = (l + r) // 2
        self.apply(2 * node, l, mid, self.lazy[node])
        self.apply(2 * node + 1, mid + 1, r, self.lazy[node])
        self.lazy[node] = 0

    def add(self, node, l, r, ql, qr, v):                         # @add
        if qr < l or r < ql: return                               # @outside
        if ql <= l and r <= qr:                                   # @covered
            self.apply(node, l, r, v)
            return
        self.push(node, l, r)
        mid = (l + r) // 2                                        # @split
        self.add(2 * node, l, mid, ql, qr, v)
        self.add(2 * node + 1, mid + 1, r, ql, qr, v)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]   # @up

    def query(self, node, l, r, ql, qr):                          # @query
        if qr < l or r < ql: return 0                             # @outside
        if ql <= l and r <= qr: return self.sum[node]             # @covered
        self.push(node, l, r)
        mid = (l + r) // 2                                        # @split
        return self.query(2 * node, l, mid, ql, qr) + self.query(2 * node + 1, mid + 1, r, ql, qr)`,
    js: `
class LazySeg {
  constructor(n) { this.sum = new Array(4 * n).fill(0); this.lazy = new Array(4 * n).fill(0); }

  build(node, l, r, a) {                                          // @build
    if (l === r) { this.sum[node] = a[l]; return; }               // @leaf
    const mid = (l + r) >> 1;
    this.build(2 * node, l, mid, a);
    this.build(2 * node + 1, mid + 1, r, a);
    this.sum[node] = this.sum[2 * node] + this.sum[2 * node + 1]; // @combine
  }

  apply(node, l, r, v) {
    this.sum[node] += v * (r - l + 1);                            // @tag
    this.lazy[node] += v;
  }

  push(node, l, r) {                                              // @push
    if (this.lazy[node] === 0) return;
    const mid = (l + r) >> 1;
    this.apply(2 * node, l, mid, this.lazy[node]);
    this.apply(2 * node + 1, mid + 1, r, this.lazy[node]);
    this.lazy[node] = 0;
  }

  add(node, l, r, ql, qr, v) {                                    // @add
    if (qr < l || r < ql) return;                                 // @outside
    if (ql <= l && r <= qr) { this.apply(node, l, r, v); return; } // @covered
    this.push(node, l, r);
    const mid = (l + r) >> 1;                                     // @split
    this.add(2 * node, l, mid, ql, qr, v);
    this.add(2 * node + 1, mid + 1, r, ql, qr, v);
    this.sum[node] = this.sum[2 * node] + this.sum[2 * node + 1]; // @up
  }

  query(node, l, r, ql, qr) {                                     // @query
    if (qr < l || r < ql) return 0;                               // @outside
    if (ql <= l && r <= qr) return this.sum[node];                // @covered
    this.push(node, l, r);
    const mid = (l + r) >> 1;                                     // @split
    return this.query(2 * node, l, mid, ql, qr) + this.query(2 * node + 1, mid + 1, r, ql, qr);
  }
}`,
  },
  *run({ arr, ops }) {
    const A = [...arr];
    const N = new Map();
    const make = (idx, l, r) => {
      const n = { id: 'n' + idx, l, r, sum: null, lazy: 0, left: null, right: null };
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
        note: Object.fromEntries([...N.values()].map(n => [n.id, `[${n.l}, ${n.r}]` + (n.lazy ? `  lazy ${n.lazy > 0 ? '+' : ''}${n.lazy}` : '')])),
        mark: { cur, cmp: keep(o.cmp), done: keep(o.done), dim: keep(o.dim) },
        arr: { label: 'values', cells: [...A], mark: { cmp: o.range || [] } },
        vars: { ...o.vars },
        ...(o.answer ? { answer: o.answer } : {}),
      };
    };
    const apply = (n, v) => { n.sum += v * (n.r - n.l + 1); n.lazy += v; };
    const push = function* (n) {
      if (n.lazy === 0) return;
      const tag = n.lazy;
      const L = N.get(n.left), R = N.get(n.right);
      apply(L, tag);
      apply(R, tag);
      n.lazy = 0;
      yield frame('push', `Push the pending ${tag > 0 ? '+' : ''}${tag} of [${n.l}, ${n.r}] down to its two children, so they are up to date before we look at them.`, { cur: [n.id], cmp: [n.left, n.right] });
    };

    const build = function* (id) {
      const n = N.get(id);
      if (n.l === n.r) {
        n.sum = A[n.l];
        yield frame('leaf', `Leaf [${n.l}] holds ${A[n.l]}.`, { cur: [id], done: computed() });
        return;
      }
      yield* build(n.left);
      yield* build(n.right);
      n.sum = N.get(n.left).sum + N.get(n.right).sum;
      yield frame('combine', `[${n.l}, ${n.r}] = ${N.get(n.left).sum} + ${N.get(n.right).sum} = ${n.sum}.`, { cur: [id], done: computed() });
    };
    yield frame('build', 'Build the sum tree from the bottom up. No lazy tags yet.', {});
    yield* build('n1');

    let covered = [], dim = new Set(), partial = new Set();
    const qf = (at, say, id, ql, qr, extra = {}) => frame(at, say, {
      cur: [id], done: covered, cmp: [...partial], dim: [...dim], range: Array.from({ length: qr - ql + 1 }, (_, k) => ql + k), ...extra,
    });

    const query = function* (id, ql, qr) {
      const n = N.get(id);
      if (qr < n.l || n.r < ql) {
        dim.add(id);
        yield qf('outside', `[${n.l}, ${n.r}] is outside ${ql} to ${qr}.`, id, ql, qr);
        return 0;
      }
      if (ql <= n.l && n.r <= qr) {
        covered.push(id);
        yield qf('covered', `[${n.l}, ${n.r}] is inside the range: its sum ${n.sum} is ready.`, id, ql, qr);
        return n.sum;
      }
      partial.add(id);
      yield qf('split', `[${n.l}, ${n.r}] partly overlaps. Look below it.`, id, ql, qr);
      yield* push(n);
      const a = yield* query(n.left, ql, qr);
      const b = yield* query(n.right, ql, qr);
      return a + b;
    };
    const add = function* (id, ql, qr, v) {
      const n = N.get(id);
      if (qr < n.l || n.r < ql) {
        dim.add(id);
        yield qf('outside', `[${n.l}, ${n.r}] is outside ${ql} to ${qr}. Nothing to add here.`, id, ql, qr);
        return;
      }
      if (ql <= n.l && n.r <= qr) {
        covered.push(id);
        apply(n, v);
        yield qf('covered', `[${n.l}, ${n.r}] is inside the range. Its sum grows by ${v} x ${n.r - n.l + 1} = ${v * (n.r - n.l + 1)}, and ${v} waits as a lazy tag. The children are not touched.`, id, ql, qr);
        return;
      }
      partial.add(id);
      yield qf('split', `[${n.l}, ${n.r}] partly overlaps. Push its tag down first, then go below.`, id, ql, qr);
      yield* push(n);
      yield* add(n.left, ql, qr, v);
      yield* add(n.right, ql, qr, v);
      n.sum = N.get(n.left).sum + N.get(n.right).sum;
      yield qf('up', `[${n.l}, ${n.r}] is recomputed from its children: ${N.get(n.left).sum} + ${N.get(n.right).sum} = ${n.sum}.`, id, ql, qr);
    };

    for (const op of ops) {
      covered = []; dim = new Set(); partial = new Set();
      if (op.op === 'sum') {
        yield qf('query', `Sum of ${op.l} to ${op.r}. Walk down, pushing tags where the walk must go below a node.`, 'n1', op.l, op.r);
        const total = yield* query('n1', op.l, op.r);
        const expect = A.slice(op.l, op.r + 1).reduce((s, x) => s + x, 0);
        yield qf('query', `Sum of ${op.l} to ${op.r} = ${total}.`, 'n1', op.l, op.r, {
          cur: [], done: covered, cmp: [], dim: [...dim], answer: { l: op.l, r: op.r, got: total, expect },
        });
      } else {
        yield qf('add', `Add ${op.v} to indices ${op.l} to ${op.r}. Walk down; a node that lies fully inside keeps the change as a tag.`, 'n1', op.l, op.r);
        yield* add('n1', op.l, op.r, op.v);
        for (let i = op.l; i <= op.r; i++) A[i] += op.v;
        yield qf('add', `Indices ${op.l} to ${op.r} now hold ${A.slice(op.l, op.r + 1).join(', ')}.`, 'n1', op.l, op.r, { cur: [], done: covered, cmp: [], dim: [...dim] });
      }
    }
    yield frame('combine', `Done. The root holds ${N.get('n1').sum}, the sum of all ${A.length} values.`, { done: computed() });
  },
  test({ arr, ops }, frames) {
    const a = [...arr];
    const answers = frames.filter(f => f.answer).map(f => f.answer);
    let k = 0;
    for (const op of ops) {
      if (op.op === 'add') { for (let i = op.l; i <= op.r; i++) a[i] += op.v; continue; }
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
