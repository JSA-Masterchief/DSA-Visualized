// Circular queue: a queue stored in a fixed row of slots. rear moves forward and wraps back to slot 0 after the last
// slot, and front follows it. Slots freed at the front are reused, so the queue never shifts its values and never
// needs more memory than its capacity.

function parse(text) {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the capacity, then | and the operations: cap 4 | enqueue 1, enqueue 2, dequeue');
  const cm = parts[0].trim().match(/^cap\s+(\d+)$/i);
  if (!cm) throw new Error('Start with the number of slots, like  cap 4 | ...');
  const cap = +cm[1];
  if (cap < 2 || cap > 8) throw new Error('Use between 2 and 8 slots.');
  const ops = parts[1].split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^enqueue\s+(-?\d+)$/i))) return { op: 'enqueue', v: +m[1] };
    if (/^dequeue$/i.test(part)) return { op: 'dequeue' };
    throw new Error(`Could not read "${part}". Use enqueue 3 or dequeue.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like enqueue 3.');
  if (ops.length > 14) throw new Error('Keep it to 14 operations or fewer.');
  return { cap, ops };
}

function format({ cap, ops }) {
  return `cap ${cap} | ` + ops.map(o => (o.op === 'enqueue' ? `enqueue ${o.v}` : 'dequeue')).join(', ');
}

function random(n, rnd) {
  const cap = rnd(3, 5), ops = [];
  let size = 0;
  for (let k = 0; k < n; k++) {
    if (size > 0 && Math.random() < 0.45) { ops.push({ op: 'dequeue' }); size--; }
    else { ops.push({ op: 'enqueue', v: rnd(1, 20) }); size = Math.min(cap, size + 1); }
  }
  return { cap, ops };
}

// Plain-array model of the same operations (refusing enqueues when full), used only by test().
function simulate({ cap, ops }) {
  const q = [];
  for (const o of ops) {
    if (o.op === 'enqueue') { if (q.length < cap) q.push(o.v); }
    else if (q.length) q.shift();
  }
  return q;
}

export default {
  viz: 'array',
  input: {
    value: parse('cap 5 | enqueue 2, enqueue 4, enqueue 6, dequeue, enqueue 8, enqueue 1, enqueue 3'),
    size: [3, 14], parse, format, random,
    presets: {
      'Wrap around the end': parse('cap 4 | enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5'),
      'Full: the next value is refused': parse('cap 3 | enqueue 7, enqueue 8, enqueue 9, enqueue 6, dequeue, enqueue 6'),
      'Empty, then reuse the first slot': parse('cap 3 | enqueue 5, dequeue, dequeue, enqueue 6'),
    },
  },
  legend: [{ cls: 'cur', label: 'slot being written or read' }, { cls: 'dim', label: 'freed (reusable)' }, { cls: 'empty', label: 'free slot' }],
  code: {
    cpp: `
struct CircularQueue {
  vector<int> slots;                              // fixed capacity
  int front = -1, rear = -1, size = 0;
  explicit CircularQueue(int cap) : slots(cap) {}

  bool enqueue(int v) {
    if (size == (int)slots.size()) return false;  // @full
    rear = (rear + 1) % slots.size();             // @aim
    slots[rear] = v;                              // @write
    if (size++ == 0) front = rear;
    return true;
  }

  bool dequeue(int& out) {
    if (size == 0) return false;                  // @empty
    out = slots[front];                           // @pick
    front = (front + 1) % slots.size();           // @free
    size--;
    return true;                                  // @end
  }
};`,
    py: `
class CircularQueue:
    def __init__(self, cap):
        self.slots = [None] * cap                 # fixed capacity
        self.front = self.rear = -1
        self.size = 0

    def enqueue(self, v):
        if self.size == len(self.slots):
            return False                          # @full
        self.rear = (self.rear + 1) % len(self.slots)   # @aim
        self.slots[self.rear] = v                 # @write
        if self.size == 0:
            self.front = self.rear
        self.size += 1
        return True

    def dequeue(self):
        if self.size == 0:
            return None                           # @empty
        v = self.slots[self.front]                # @pick
        self.front = (self.front + 1) % len(self.slots)   # @free
        self.size -= 1
        return v                                  # @end`,
    js: `
class CircularQueue {
  constructor(cap) {
    this.slots = new Array(cap).fill(null);       // fixed capacity
    this.front = this.rear = -1;
    this.size = 0;
  }

  enqueue(v) {
    if (this.size === this.slots.length) return false;      // @full
    this.rear = (this.rear + 1) % this.slots.length;        // @aim
    this.slots[this.rear] = v;                    // @write
    if (this.size++ === 0) this.front = this.rear;
    return true;
  }

  dequeue() {
    if (this.size === 0) return null;             // @empty
    const v = this.slots[this.front];             // @pick
    this.front = (this.front + 1) % this.slots.length;      // @free
    this.size--;
    return v;                                     // @end
  }
}`,
  },
  *run({ cap, ops }) {
    const cells = Array(cap).fill(null);
    let front = null, rear = null, size = 0;
    const order = () => { const out = []; for (let k = 0; k < size; k++) out.push(cells[(front + k) % cap]); return out; };
    const frame = (at, say, { mark = {}, op = '' } = {}) => ({
      at, say,
      cells: [...cells],
      mark,
      ptr: size > 0 ? { front, rear } : {},
      note: `${size} of ${cap} slots in use`,
      lists: [{ title: 'in order, front to back', items: order().map((v, k) => ({ id: 'q' + k, label: v, cls: '' })) }],
      vars: { op, front: size ? front : '-', rear: rear === null ? '-' : rear, size },
    });
    for (const o of ops) {
      if (o.op === 'enqueue') {
        if (size === cap) {
          yield frame('full', `All ${cap} slots are in use, so ${o.v} is refused. Nothing moves.`, { op: `enqueue ${o.v}` });
          continue;
        }
        const next = rear === null ? 0 : (rear + 1) % cap;
        yield frame('aim', rear === null
          ? 'The queue has never been used, so the first value goes in slot 0.'
          : `rear is ${rear}. Move it on: (${rear} + 1) % ${cap} = ${next}${next === 0 ? ', so it wraps back to the start' : ''}.`,
          { mark: { cur: [next] }, op: `enqueue ${o.v}` });
        cells[next] = o.v;
        rear = next;
        if (size === 0) front = next;
        size++;
        yield frame('write', `Write ${o.v} into slot ${next}. ${size} of ${cap} slots are now in use.`, { mark: { cur: [next] }, op: `enqueue ${o.v}` });
      } else {
        if (size === 0) {
          yield frame('empty', 'The queue is empty, so there is nothing to dequeue.', { op: 'dequeue' });
          continue;
        }
        const f = front;
        yield frame('pick', `Dequeue reads the front value, ${cells[f]}, from slot ${f}.`, { mark: { cur: [f] }, op: 'dequeue' });
        cells[f] = null;
        front = (front + 1) % cap;
        size--;
        yield frame('free', size === 0 ? `Slot ${f} is free, and the queue is empty again.`
          : `Slot ${f} is free. front moves on to slot ${front}.`, { mark: { dim: [f] }, op: 'dequeue' });
      }
    }
    yield frame('end', size ? `Done. Front to back: ${order().join(', ')}. The slots it uses have wrapped round the array.`
      : 'Done. The queue is empty.', { mark: { done: order().map((_, k) => (front + k) % cap) } });
  },
  test(input, frames) {
    const want = simulate(input), last = frames[frames.length - 1];
    const got = last.lists[0].items.map(x => x.label);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `queue reads [${got}], expected [${want}]`;
  },
};
