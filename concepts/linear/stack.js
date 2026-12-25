// Stack: last in, first out. Push puts a value on the top; pop takes the top value off. Both touch only one end,
// so both take one step no matter how many values are stacked.

function pick(a, rnd) { return a[rnd(0, a.length - 1)]; }

function parse(text) {
  const ops = text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^push\s+(-?\d+)$/i))) return { op: 'push', v: +m[1] };
    if (/^pop$/i.test(part)) return { op: 'pop' };
    throw new Error(`Could not read "${part}". Use push 3 or pop, separated by commas.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like push 3.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return ops;
}

function format(ops) {
  return ops.map(o => (o.op === 'push' ? `push ${o.v}` : 'pop')).join(', ');
}

function random(n, rnd) {
  const ops = [];
  let size = 0;
  for (let k = 0; k < n; k++) {
    if (size > 0 && Math.random() < 0.4) { ops.push({ op: 'pop' }); size--; }
    else { ops.push({ op: 'push', v: rnd(1, 20) }); size++; }
  }
  return ops;
}

// Plain-array model of the same operations, used only by test().
function simulate(ops) {
  const st = [], popped = [];
  for (const o of ops) {
    if (o.op === 'push') st.push(o.v);
    else if (st.length) popped.push(st.pop());
  }
  return { st, popped };
}

export default {
  viz: 'stack',
  input: {
    value: parse('push 3, push 7, pop, push 1, push 9, push 4, pop, pop, pop, pop'),
    size: [2, 10], parse, format, random,
    presets: {
      'Last in, first out': parse('push 1, push 2, push 3, pop, pop, pop'),
      'Pop from an empty stack': parse('push 4, pop, pop'),
      'Refill after popping': parse('push 3, push 7, pop, push 1, push 9, pop'),
    },
  },
  legend: [{ cls: 'cur', label: 'just pushed or being popped' }, { cls: 'bad', label: 'popped off' }, { cls: 'done', label: 'on the stack' }],
  code: {
    cpp: `
vector<int> st;                         // the back of the vector is the top

void push(int v) {
  st.push_back(v);                      // @push
}

int pop() {
  if (st.empty()) return -1;            // @empty
  int top = st.back();                  // @pick
  st.pop_back();                        // @pop
  return top;                           // @end
}`,
    py: `
st = []                                 # the end of the list is the top

def push(v):
    st.append(v)                        # @push

def pop():
    if not st:
        return None                     # @empty
    top = st[-1]                        # @pick
    st.pop()                            # @pop
    return top                          # @end`,
    js: `
const st = [];                          // the end of the array is the top

function push(v) {
  st.push(v);                           // @push
}

function pop() {
  if (st.length === 0) return null;     // @empty
  const top = st[st.length - 1];        // @pick
  st.pop();                             // @pop
  return top;                           // @end
}`,
  },
  *run(ops) {
    let items = [], made = 0;
    const popped = [];
    const top = () => (items.length ? items[items.length - 1].v : 'empty');
    const frame = (at, say, { mark = {}, op = '' } = {}) => ({
      at, say,
      kind: 'stack',
      items: items.map(x => ({ ...x })),
      mark,
      lists: [{ title: 'popped so far (oldest first)', items: popped.map((v, k) => ({ id: 'p' + k, label: v, cls: '' })) }],
      vars: { op, top: top(), size: items.length, popped: popped.length ? popped[popped.length - 1] : '-' },
    });
    for (const o of ops) {
      if (o.op === 'push') {
        const id = 'i' + made++;
        items.push({ id, v: o.v });
        yield frame('push', `Push ${o.v} onto the top. The stack now has ${items.length} value${items.length > 1 ? 's' : ''}.`,
          { mark: { cur: [id] }, op: `push ${o.v}` });
      } else if (items.length === 0) {
        yield frame('empty', 'The stack is empty, so there is nothing to pop. Pop has nothing to return.', { op: 'pop' });
      } else {
        const t = items[items.length - 1];
        yield frame('pick', `Pop reads the top value, ${t.v}. It is the most recent push, so it leaves first.`,
          { mark: { cur: [t.id] }, op: 'pop' });
        items = items.slice(0, -1);
        popped.push(t.v);
        yield frame('pop', `${t.v} is removed. The new top is ${top()}.`, { op: 'pop' });
      }
    }
    const bottomUp = items.map(x => x.v).join(', ');
    yield frame('end', items.length ? `Done. From bottom to top the stack holds ${bottomUp}; the top is ${top()}.`
      : 'Done. The stack is empty.', { mark: { done: items.map(x => x.id) } });
  },
  test(ops, frames) {
    const want = simulate(ops), last = frames[frames.length - 1];
    const got = last.items.map(x => x.v);
    if (JSON.stringify(got) !== JSON.stringify(want.st)) return `stack is [${got}], expected [${want.st}]`;
    const popped = last.lists[0].items.map(x => x.label);
    if (JSON.stringify(popped) !== JSON.stringify(want.popped)) return `popped [${popped}], expected [${want.popped}]`;
  },
};
