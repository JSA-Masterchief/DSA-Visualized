// Deque (double-ended queue): values can be added or removed at either end. A deque can act as a stack (use one
// end only) or as a queue (add at one end, remove at the other). Each operation touches only an end, so it is O(1).

function parse(text) {
  const ops = text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^push\s+(front|back)\s+(-?\d+)$/i))) return { op: 'push', end: m[1].toLowerCase(), v: +m[2] };
    if ((m = part.match(/^pop\s+(front|back)$/i))) return { op: 'pop', end: m[1].toLowerCase() };
    throw new Error(`Could not read "${part}". Use push front 3, push back 7, pop front or pop back.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like push front 3.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return ops;
}

function format(ops) {
  return ops.map(o => (o.op === 'push' ? `push ${o.end} ${o.v}` : `pop ${o.end}`)).join(', ');
}

function random(n, rnd) {
  const ops = [];
  let size = 0;
  for (let k = 0; k < n; k++) {
    const end = Math.random() < 0.5 ? 'front' : 'back';
    if (size > 0 && Math.random() < 0.4) { ops.push({ op: 'pop', end }); size--; }
    else { ops.push({ op: 'push', end, v: rnd(1, 20) }); size++; }
  }
  return ops;
}

// Plain-array model of the same operations, used only by test().
function simulate(ops) {
  const d = [], removed = [];
  for (const o of ops) {
    if (o.op === 'push') { if (o.end === 'front') d.unshift(o.v); else d.push(o.v); }
    else if (d.length) removed.push(o.end === 'front' ? d.shift() : d.pop());
  }
  return { d, removed };
}

export default {
  viz: 'stack',
  input: {
    value: parse('push front 3, push back 7, pop front, push front 1, pop back, push back 5, push front 2, pop back, pop front, pop front'),
    size: [2, 10], parse, format, random,
    presets: {
      'Front only (a stack)': parse('push front 1, push front 2, push front 3, pop front, pop front'),
      'Back in, front out (a queue)': parse('push back 1, push back 2, push back 3, pop front, pop front'),
      'Both ends, until empty': parse('push back 5, push front 4, pop back, pop front, pop front'),
    },
  },
  legend: [{ cls: 'cur', label: 'the end being used' }, { cls: 'bad', label: 'removed from an end' }, { cls: 'done', label: 'still in the deque' }],
  code: {
    cpp: `
deque<int> d;

void pushFront(int v) { d.push_front(v); }      // @push
void pushBack(int v)  { d.push_back(v); }       // @push

int popFront() {
  if (d.empty()) return -1;                     // @empty
  int v = d.front();                            // @pick
  d.pop_front();                                // @pop
  return v;                                     // @end
}

int popBack() {
  if (d.empty()) return -1;                     // @empty
  int v = d.back();                             // @pick
  d.pop_back();                                 // @pop
  return v;                                     // @end
}`,
    py: `
from collections import deque

d = deque()

def push_front(v):
    d.appendleft(v)                             # @push

def push_back(v):
    d.append(v)                                 # @push

def pop_front():
    if not d:
        return None                             # @empty
    v = d[0]                                    # @pick
    d.popleft()                                 # @pop
    return v                                    # @end

def pop_back():
    if not d:
        return None                             # @empty
    v = d[-1]                                   # @pick
    d.pop()                                     # @pop
    return v                                    # @end`,
    js: `
const d = [];                                   // the start of the array is the front

function pushFront(v) {
  d.unshift(v);                                 // @push
}

function pushBack(v) {
  d.push(v);                                    // @push
}

function popFront() {
  if (d.length === 0) return null;              // @empty
  const v = d[0];                               // @pick
  d.shift();                                    // @pop
  return v;                                     // @end
}

function popBack() {
  if (d.length === 0) return null;              // @empty
  const v = d[d.length - 1];                    // @pick
  d.pop();                                      // @pop
  return v;                                     // @end
}`,
  },
  *run(ops) {
    let items = [], made = 0;
    const removed = [];
    const frame = (at, say, { mark = {}, op = '' } = {}) => ({
      at, say, kind: 'deque',
      items: items.map(x => ({ ...x })),
      mark,
      lists: [{ title: 'removed, in the order they left', items: removed.map((v, k) => ({ id: 'r' + k, label: v, cls: '' })) }],
      vars: { op, front: items.length ? items[0].v : 'empty', back: items.length ? items[items.length - 1].v : 'empty', size: items.length },
    });
    for (const o of ops) {
      const name = o.op === 'push' ? `push ${o.end} ${o.v}` : `pop ${o.end}`;
      if (o.op === 'push') {
        const id = 'i' + made++;
        if (o.end === 'front') items = [{ id, v: o.v }, ...items];
        else items = [...items, { id, v: o.v }];
        yield frame('push', o.end === 'front' ? `Push ${o.v} onto the front. It is now the first value.` : `Push ${o.v} onto the back. It is now the last value.`,
          { mark: { cur: [id] }, op: name });
      } else if (items.length === 0) {
        yield frame('empty', `The deque is empty, so ${name} has nothing to take.`, { op: name });
      } else {
        const t = o.end === 'front' ? items[0] : items[items.length - 1];
        yield frame('pick', `${name} reads the ${o.end} value, ${t.v}.`, { mark: { cur: [t.id] }, op: name });
        items = o.end === 'front' ? items.slice(1) : items.slice(0, -1);
        removed.push(t.v);
        yield frame('pop', `${t.v} is removed from the ${o.end}. ${items.length ? `Now the ${o.end === 'front' ? 'front' : 'back'} is ${o.end === 'front' ? items[0].v : items[items.length - 1].v}.` : 'The deque is empty.'}`,
          { op: name });
      }
    }
    yield frame('end', items.length ? `Done. From front to back the deque holds ${items.map(x => x.v).join(', ')}.` : 'Done. The deque is empty.',
      { mark: { done: items.map(x => x.id) } });
  },
  test(ops, frames) {
    const want = simulate(ops), last = frames[frames.length - 1];
    const got = last.items.map(x => x.v);
    if (JSON.stringify(got) !== JSON.stringify(want.d)) return `deque is [${got}], expected [${want.d}]`;
    const rem = last.lists[0].items.map(x => x.label);
    if (JSON.stringify(rem) !== JSON.stringify(want.removed)) return `removed [${rem}], expected [${want.removed}]`;
  },
};
