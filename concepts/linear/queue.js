// Queue: first in, first out. Enqueue adds a value at the back; dequeue removes the value at the front. Values
// leave in the same order they arrived, like a line at a till.

function parse(text) {
  const ops = text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^enqueue\s+(-?\d+)$/i))) return { op: 'enqueue', v: +m[1] };
    if (/^dequeue$/i.test(part)) return { op: 'dequeue' };
    throw new Error(`Could not read "${part}". Use enqueue 3 or dequeue, separated by commas.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like enqueue 3.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return ops;
}

function format(ops) {
  return ops.map(o => (o.op === 'enqueue' ? `enqueue ${o.v}` : 'dequeue')).join(', ');
}

function random(n, rnd) {
  const ops = [];
  let size = 0;
  for (let k = 0; k < n; k++) {
    if (size > 0 && Math.random() < 0.4) { ops.push({ op: 'dequeue' }); size--; }
    else { ops.push({ op: 'enqueue', v: rnd(1, 20) }); size++; }
  }
  return ops;
}

// Plain-array model of the same operations, used only by test().
function simulate(ops) {
  const q = [], out = [];
  for (const o of ops) {
    if (o.op === 'enqueue') q.push(o.v);
    else if (q.length) out.push(q.shift());
  }
  return { q, out };
}

export default {
  viz: 'stack',
  input: {
    value: parse('enqueue 3, enqueue 7, dequeue, enqueue 1, enqueue 9, dequeue, dequeue, enqueue 4, dequeue, dequeue'),
    size: [2, 10], parse, format, random,
    presets: {
      'Fill, then empty (oldest out first)': parse('enqueue 4, enqueue 8, enqueue 2, dequeue, dequeue, dequeue'),
      'Dequeue from an empty queue': parse('dequeue, enqueue 6, dequeue, dequeue'),
      'Interleaved arrivals and service': parse('enqueue 1, dequeue, enqueue 2, enqueue 3, dequeue, enqueue 4'),
    },
  },
  legend: [{ cls: 'cur', label: 'just enqueued, or at the front' }, { cls: 'bad', label: 'dequeued (leaving)' }, { cls: 'done', label: 'waiting' }],
  code: {
    cpp: `
queue<int> q;                          // front = oldest, back = newest

void enqueue(int v) {
  q.push(v);                           // @enqueue
}

int dequeue() {
  if (q.empty()) return -1;            // @empty
  int front = q.front();               // @pick
  q.pop();                             // @dequeue
  return front;                        // @end
}`,
    py: `
from collections import deque

q = deque()                            # front = oldest, back = newest

def enqueue(v):
    q.append(v)                        # @enqueue

def dequeue():
    if not q:
        return None                    # @empty
    front = q[0]                       # @pick
    q.popleft()                        # @dequeue
    return front                       # @end`,
    js: `
const q = [];                          // front = oldest, back = newest

function enqueue(v) {
  q.push(v);                           // @enqueue
}

function dequeue() {
  if (q.length === 0) return null;     // @empty
  const front = q[0];                  // @pick
  q.shift();                           // @dequeue
  return front;                        // @end
}`,
  },
  *run(ops) {
    let items = [], made = 0;
    const out = [];
    const frame = (at, say, { mark = {}, op = '' } = {}) => ({
      at, say, kind: 'queue',
      items: items.map(x => ({ ...x })),
      mark,
      lists: [{ title: 'dequeued (in the order they left)', items: out.map((v, k) => ({ id: 'd' + k, label: v, cls: '' })) }],
      vars: { op, front: items.length ? items[0].v : 'empty', back: items.length ? items[items.length - 1].v : 'empty', size: items.length },
    });
    for (const o of ops) {
      if (o.op === 'enqueue') {
        const id = 'i' + made++;
        items.push({ id, v: o.v });
        const ahead = items.length - 1;
        yield frame('enqueue', ahead === 0 ? `Enqueue ${o.v} at the back. It is the only value in the queue.`
          : `Enqueue ${o.v} at the back. ${ahead} value${ahead > 1 ? 's are' : ' is'} ahead of it.`,
          { mark: { cur: [id] }, op: `enqueue ${o.v}` });
      } else if (items.length === 0) {
        yield frame('empty', 'The queue is empty, so there is nobody to serve. Dequeue has nothing to return.', { op: 'dequeue' });
      } else {
        const f = items[0];
        yield frame('pick', `Dequeue reads the front value, ${f.v}. It arrived first, so it leaves first.`, { mark: { cur: [f.id] }, op: 'dequeue' });
        items = items.slice(1);
        out.push(f.v);
        yield frame('dequeue', `${f.v} has left. The new front is ${items.length ? items[0].v : 'nothing: the queue is empty'}.`, { op: 'dequeue' });
      }
    }
    yield frame('end', items.length ? `Done. Waiting, front to back: ${items.map(x => x.v).join(', ')}.` : 'Done. The queue is empty.',
      { mark: { done: items.map(x => x.id) } });
  },
  test(ops, frames) {
    const want = simulate(ops), last = frames[frames.length - 1];
    const got = last.items.map(x => x.v);
    if (JSON.stringify(got) !== JSON.stringify(want.q)) return `queue is [${got}], expected [${want.q}]`;
    const out = last.lists[0].items.map(x => x.label);
    if (JSON.stringify(out) !== JSON.stringify(want.out)) return `dequeued [${out}], expected [${want.out}]`;
  },
};
