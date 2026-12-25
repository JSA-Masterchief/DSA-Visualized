// Queue from two stacks: enqueue pushes onto the in stack. Dequeue pops from the out stack; when the out stack is
// empty, everything moves over from in first, which reverses it so the oldest value sits on top. Each value moves
// at most once, so the moves are paid for over time (amortised O(1)).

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
    if (size > 0 && rnd(1, 10) <= 4) { ops.push({ op: 'dequeue' }); size--; }
    else { ops.push({ op: 'enqueue', v: rnd(1, 20) }); size++; }
  }
  return ops;
}

export default {
  viz: 'stack',
  input: {
    value: parse('enqueue 3, enqueue 7, dequeue, enqueue 1, dequeue, dequeue, dequeue'),
    size: [2, 12], parse, format, random,
    presets: {
      'First in, first out': parse('enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, dequeue'),
      'Dequeue from an empty queue': parse('dequeue, enqueue 4, dequeue, dequeue'),
      'Out stack still has values': parse('enqueue 5, enqueue 6, dequeue, enqueue 7, dequeue, dequeue, dequeue'),
    },
  },
  legend: [{ cls: 'cur', label: 'just pushed or moved' }, { cls: 'bad', label: 'being popped' },
    { cls: 'done', label: 'dequeued (gone from the queue)' }],
  code: {
    cpp: `
stack<int> inbox, outbox;                 // both are stacks: push and pop at the top

void enqueue(int x) {
  inbox.push(x);                          // @enqueue
}

int dequeue() {
  if (outbox.empty()) {                   // @check
    while (!inbox.empty()) {              // @move
      outbox.push(inbox.top());           // @move
      inbox.pop();                        // @move
    }
  }
  if (outbox.empty()) return -1;          // @empty
  int x = outbox.top();                   // @take
  outbox.pop();                           // @take
  return x;                               // @take
}`,
    py: `
inbox, outbox = [], []                    # both are stacks: push and pop at the end

def enqueue(x):
    inbox.append(x)                       # @enqueue

def dequeue():
    if not outbox:                        # @check
        while inbox:                      # @move
            outbox.append(inbox.pop())    # @move
    if not outbox:                        # @empty
        return None                       # @empty
    return outbox.pop()                   # @take`,
    js: `
const inbox = [], outbox = [];            // both are stacks: push and pop at the end

function enqueue(x) {
  inbox.push(x);                          // @enqueue
}

function dequeue() {
  if (outbox.length === 0) {              // @check
    while (inbox.length) outbox.push(inbox.pop());   // @move
  }
  if (outbox.length === 0) return null;   // @empty
  return outbox.pop();                    // @take
}`,
  },
  *run(ops) {
    const inbox = [], outbox = [], deq = [];                 // items are { id, v }
    let seq = 0;
    const front = () => (outbox.length ? outbox[outbox.length - 1].v : inbox.length ? inbox[0].v : 'none');
    const frame = (at, say, { mark = {}, took } = {}) => {
      const cl = id => Object.keys(mark).filter(c => (mark[c] || []).includes(id)).join(' ');
      const f = {
        at, say, kind: 'stack',
        items: inbox.map(x => ({ ...x })),
        mark,
        lists: [
          { title: 'out stack (top on the right)', items: outbox.map(x => ({ id: x.id, label: x.v, cls: cl(x.id) })) },
          { title: 'dequeued, oldest first', items: deq.map(x => ({ id: x.id, label: x.v, cls: 'done' })) },
        ],
        vars: { front: front(), in: inbox.length, out: outbox.length },
      };
      if (took !== undefined) f.took = took;
      return f;
    };
    for (const op of ops) {
      if (op.op === 'enqueue') {
        const it = { id: 'x' + seq++, v: op.v };
        inbox.push(it);
        yield frame('enqueue', `enqueue ${op.v}: push ${op.v} onto the in stack. It joins the back of the line.`, { mark: { cur: [it.id] } });
        continue;
      }
      if (!inbox.length && !outbox.length) {
        yield frame('empty', 'Both stacks are empty, so there is nothing to dequeue. The answer is null.', { took: null });
        continue;
      }
      if (!outbox.length) {
        yield frame('check', `The out stack is empty, so move everything from in to out. Each pop from in and push onto out flips the order, so the oldest value ends up on top.`);
        while (inbox.length) {
          const it = inbox.pop();
          outbox.push(it);
          yield frame('move', `Pop ${it.v} off in and push it onto out. Values only move this way once each.`, { mark: { cur: [it.id] } });
        }
      }
      const top = outbox[outbox.length - 1];
      yield frame('take', `Pop ${top.v} off out. It is the oldest value still waiting, so it is the front of the queue.`, { mark: { bad: [top.id] } });
      outbox.pop();
      deq.push(top);
      yield frame('take', `${top.v} is dequeued.`, { mark: { done: [top.id] }, took: top.v });
    }
    yield frame('take', `Done. The queue returned ${deq.map(x => x.v).join(', ') || 'nothing'}, in the order it was added.`);
  },
  test(ops, frames) {
    const q = [], want = [];
    for (const o of ops) {
      if (o.op === 'enqueue') q.push(o.v);
      else want.push(q.length ? q.shift() : null);
    }
    const got = frames.filter(f => 'took' in f).map(f => f.took);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `dequeued [${got}], expected [${want}]`;
  },
};
