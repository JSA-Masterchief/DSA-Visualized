// Fenwick tree (binary indexed tree) on an array: cell i stores the sum of a range of length i & -i that ends at i.
// Update walks up with i += i & -i (every cell that covers i); a prefix sum walks down with i -= i & -i (the cells
// that together cover 1..i). The row below shows the plain values, so each cell can be checked by hand.
const low = j => j & -j;

export default {
  viz: 'array',
  input: {
    kind: 'array', value: { arr: [3, 2, -1, 6, 5, 4, -3, 3], ops: [{ op: 'add', i: 3, v: 4 }, { op: 'sum', i: 5 }] },
    parse: text => {
      const [body, qs = ''] = text.split('|');
      const arr = body.split(',').map(s => s.trim()).filter(Boolean).map(Number);
      if (!arr.length || arr.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers separated by commas, like 3, 2, -1, 6.');
      if (arr.length > 16) throw new Error('Keep it to 16 values or fewer.');
      const ops = qs.split(',').map(s => s.trim()).filter(Boolean).map(s => {
        let m = s.match(/^add\s+(\d+)\s+(-?\d+)$/i);
        if (m) {
          if (+m[1] < 1 || +m[1] > arr.length) throw new Error(`"${s}": positions run from 1 to ${arr.length}.`);
          return { op: 'add', i: +m[1], v: +m[2] };
        }
        m = s.match(/^sum\s+(\d+)$/i);
        if (m) {
          if (+m[1] < 1 || +m[1] > arr.length) throw new Error(`"${s}": positions run from 1 to ${arr.length}.`);
          return { op: 'sum', i: +m[1] };
        }
        throw new Error(`Could not read "${s}". Write add 3 4 or sum 5.`);
      });
      if (!ops.length) throw new Error('After the |, add at least one operation, like add 3 4, sum 5');
      return { arr, ops };
    },
    format: v => v.arr.join(', ') + ' | ' + v.ops.map(o => (o.op === 'add' ? `add ${o.i} ${o.v}` : `sum ${o.i}`)).join(', '),
    random: (n, rnd) => {
      const arr = Array.from({ length: rnd(5, 10) }, () => rnd(-5, 9));
      const ops = Array.from({ length: 3 }, () => (Math.random() < 0.6
        ? { op: 'add', i: rnd(1, arr.length), v: rnd(-3, 5) }
        : { op: 'sum', i: rnd(1, arr.length) }));
      return { arr, ops };
    },
    presets: {
      'An update at position 1 touches many cells': { arr: [1, 1, 1, 1, 1, 1, 1, 1], ops: [{ op: 'add', i: 1, v: 5 }, { op: 'sum', i: 8 }] },
      'A prefix of length 7 (three cells)': { arr: [4, 2, 7, 1, 3, 5, 6], ops: [{ op: 'sum', i: 7 }, { op: 'add', i: 6, v: -2 }, { op: 'sum', i: 6 }] },
      'The last position, one cell': { arr: [2, 8, 5, 1], ops: [{ op: 'add', i: 4, v: 3 }, { op: 'sum', i: 4 }] },
    },
  },
  legend: [
    { cls: 'cur', label: 'cell being updated or read' }, { cls: 'cmp', label: 'cells already touched' },
    { cls: 'done', label: 'cells of the prefix sum' },
  ],
  code: {
    cpp: `
struct Fenwick {
  int n;
  vector<long long> bit;
  Fenwick(int n) : n(n), bit(n + 1, 0) {}

  void add(int i, long long v) {                           // @add
    for (; i <= n; i += i & -i) {                          // @step
      bit[i] += v;                                         // @update
    }
  }

  long long sum(int i) {                                   // @query
    long long s = 0;
    for (; i > 0; i -= i & -i) {                           // @step
      s += bit[i];                                         // @read
    }
    return s;
  }
};`,
    py: `
class Fenwick:
    def __init__(self, n):
        self.n, self.bit = n, [0] * (n + 1)

    def add(self, i, v):                                   # @add
        while i <= self.n:
            self.bit[i] += v                               # @update
            i += i & -i                                    # @step

    def sum(self, i):                                      # @query
        s = 0
        while i > 0:
            s += self.bit[i]                               # @read
            i -= i & -i                                    # @step
        return s`,
    js: `
class Fenwick {
  constructor(n) { this.n = n; this.bit = new Array(n + 1).fill(0); }

  add(i, v) {                                              // @add
    for (; i <= this.n; i += i & -i) {                     // @step
      this.bit[i] += v;                                    // @update
    }
  }

  sum(i) {                                                 // @query
    let s = 0;
    for (; i > 0; i -= i & -i) {                           // @step
      s += this.bit[i];                                    // @read
    }
    return s;
  }
}`,
  },
  *run({ arr, ops }) {
    const n = arr.length;
    const target = [...arr];
    const A = arr.map(() => 0);
    const bit = new Array(n + 1).fill(0);
    const frame = (at, say, o = {}) => ({
      at, say,
      cells: bit.map((v, k) => (k === 0 ? null : v)),
      mark: { cur: o.cur || [], cmp: o.cmp || [], done: o.done || [] },
      ptr: o.ptr || {},
      note: o.note ? 'top row is bit: ' + o.note : 'top row is bit, the Fenwick array; bottom row is a, the plain values',
      rows: [{ label: 'a (values)', cells: [null, ...A], mark: { cur: o.aCur || [] } }],
      vars: { ...o.vars },
      ...(o.answer ? { answer: o.answer } : {}),
    });
    const addAt = function* (i, v, aIdx) {
      const cmp = [];
      for (let j = i; j <= n; j += low(j)) {
        const lo = low(j), nxt = j + lo;
        bit[j] += v;
        yield frame('update', `bit[${j}] covers indices ${j - lo + 1} to ${j}: add ${v} to it. ${nxt <= n ? `Then j = ${j} + ${lo} = ${nxt}.` : `Then j = ${nxt} is past ${n}, so stop.`}`,
          { cur: [j], cmp: [...cmp], ptr: { i: j }, note: `${j} & -${j} = ${lo}`, aCur: [aIdx], vars: { position: i, j, 'j & -j': lo, change: v } });
        cmp.push(j);
      }
    };
    yield frame('add', `Start with every cell at 0. Add the values one at a time, so the cells fill up as they are needed.`, {});
    for (let k = 1; k <= n; k++) {
      yield* addAt(k, target[k - 1], k);
      A[k - 1] = target[k - 1];
    }
    for (const op of ops) {
      if (op.op === 'add') {
        yield* addAt(op.i, op.v, op.i);
        A[op.i - 1] += op.v;
        yield frame('add', `Position ${op.i} is now ${A[op.i - 1]}. Every cell that covers it has the change.`, { aCur: [op.i], ptr: { i: op.i } });
      } else {
        let j = op.i, total = 0;
        const used = [];
        const expectParts = [];
        while (j > 0) {
          const lo = low(j), nxt = j - lo;
          total += bit[j];
          used.push(j);
          expectParts.push(bit[j]);
          yield frame('read', `bit[${j}] covers ${j - lo + 1} to ${j}: it holds ${bit[j]}. Running total ${total}. ${nxt > 0 ? `Then j = ${j} - ${lo} = ${nxt}.` : 'Then j = 0, so stop.'}`,
            { cur: [j], done: used.slice(0, -1), ptr: { i: j }, note: `${j} & -${j} = ${lo}`, vars: { sum_to: op.i, j, 'j & -j': lo, total } });
          j = nxt;
        }
        const want = A.slice(0, op.i).reduce((s, x) => s + x, 0);
        yield frame('query', `Sum of the first ${op.i} = ${expectParts.join(' + ')} = ${total}.`, {
          done: used, ptr: {}, answer: { i: op.i, got: total, expect: want },
        });
      }
    }
    yield frame('add', `Done. Each cell holds the sum of the range it covers, and a prefix sum needs only about log n cells.`, {});
  },
  test({ arr, ops }, frames) {
    const a = [...arr];
    const answers = frames.filter(f => f.answer).map(f => f.answer);
    let k = 0;
    for (const op of ops) {
      if (op.op === 'add') { a[op.i - 1] += op.v; continue; }
      const want = a.slice(0, op.i).reduce((s, x) => s + x, 0);
      const got = answers[k++];
      if (!got) return 'a prefix sum has no answer';
      if (got.got !== want) return `sum ${op.i} gave ${got.got}, should be ${want}`;
    }
    const last = frames[frames.length - 1];
    for (let j = 1; j <= a.length; j++) {
      const lo = j & -j;
      const want = a.slice(j - lo, j).reduce((s, x) => s + x, 0);
      if (last.cells[j] !== want) return `cell ${j} holds ${last.cells[j]}, should be ${want}`;
    }
  },
};
