// Min stack: a stack that answers "what is the smallest value?" in one step. It keeps a second stack beside the
// first. Each push also pushes the smallest value at or below it, so the top of the second stack is always the
// minimum of the whole stack. Pop removes one entry from both, so the two stacks always stay the same height.

const parse = text => {
  const ops = text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^push\s+(\d+)$/i))) {
      if (+m[1] > 99) throw new Error('Values are 0 to 99.');
      return { op: 'push', v: +m[1] };
    }
    if (/^pop$/i.test(part)) return { op: 'pop' };
    if (/^getmin$/i.test(part)) return { op: 'getMin' };
    throw new Error(`Could not read "${part}". Use push 3, pop or getMin, separated by commas.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like push 3.');
  if (ops.length > 14) throw new Error('Use at most 14 operations.');
  let size = 0;
  for (const o of ops) {
    if (o.op === 'push') size++;
    else if (!size) throw new Error(`${o.op === 'pop' ? 'pop' : 'getMin'} needs a value on the stack. Push one first.`);
    else if (o.op === 'pop') size--;
  }
  return ops;
};

const format = ops => ops.map(o => (o.op === 'push' ? `push ${o.v}` : o.op === 'pop' ? 'pop' : 'getMin')).join(', ');

function random(n, rnd) {
  const ops = [];
  let size = 0;
  for (let k = 0; k < n; k++) {
    const r = Math.random();
    if (size > 0 && r < 0.25) { ops.push({ op: 'pop' }); size--; }
    else if (size > 0 && r < 0.4) ops.push({ op: 'getMin' });
    else { ops.push({ op: 'push', v: rnd(1, 20) }); size++; }
  }
  return ops;
}

export default {
  viz: 'stack',
  input: {
    value: parse('push 5, push 3, push 7, getMin, pop, getMin, push 1, getMin, pop, pop, getMin'),
    size: [3, 12], parse, format, random,
    presets: {
      'Pops bring back an older minimum': parse('push 5, push 3, push 7, getMin, pop, pop, getMin'),
      'Repeated minimum (the min stack repeats it)': parse('push 2, push 2, push 4, pop, getMin, pop, getMin'),
      'Each push is a new minimum': parse('push 9, push 7, push 4, push 1, getMin'),
    },
  },
  legend: [{ cls: 'cur', label: 'just pushed, or the minimum being read' }, { cls: 'bad', label: 'being popped' }],
  code: {
    cpp: `
class MinStack {
  stack<int> st;                                      // the main stack  // @init
  stack<int> mins;                                    // mins.top() is the smallest value so far  // @init
public:
  void push(int x) {
    st.push(x);                                       // @push
    int m = mins.empty() ? x : min(x, mins.top());    // @track
    mins.push(m);                                     // @track
  }
  void pop() {
    st.pop();                                         // @pop
    mins.pop();                                       // @pop
  }
  int top() { return st.top(); }
  int getMin() {
    return mins.top();                                // @getmin
  }
};                                                    // @end`,
    py: `
class MinStack:
    def __init__(self):                               # @init
        self.stack = []                               # the main stack
        self.mins = []                                # mins[-1] is the smallest value so far

    def push(self, x):
        self.stack.append(x)                          # @push
        m = min(x, self.mins[-1]) if self.mins else x # @track
        self.mins.append(m)                           # @track

    def pop(self):
        self.stack.pop()                              # @pop
        self.mins.pop()                               # @pop

    def get_min(self):
        return self.mins[-1]                          # @getmin
        # @end`,
    js: `
class MinStack {
  constructor() {                                     // @init
    this.stack = [];                                  // the main stack
    this.mins = [];                                   // the last entry is the smallest value so far
  }
  push(x) {
    this.stack.push(x);                               // @push
    const m = this.mins.length ? Math.min(x, this.mins[this.mins.length - 1]) : x;   // @track
    this.mins.push(m);                                // @track
  }
  pop() {
    this.stack.pop();                                 // @pop
    this.mins.pop();                                  // @pop
  }
  getMin() {
    return this.mins[this.mins.length - 1];           // @getmin
  }
}                                                     // @end`,
  },
  *run(ops) {
    const items = [], mins = [], answers = [];
    let made = 0;
    const frame = (at, say, { cur = null, bad = null, op = '-' } = {}) => ({
      at, say,
      kind: 'stack',
      items: items.map(x => ({ ...x })),
      mark: { cur: cur ? [cur] : [], bad: bad ? [bad] : [] },
      lists: [{
        title: 'min stack (bottom → top)',
        items: mins.map(m => ({ id: m.id, label: m.v, cls: m.id === cur ? 'cur' : m.id === bad ? 'bad' : '' })),
      }],
      vars: { op, top: items.length ? items[items.length - 1].v : 'empty', min: mins.length ? mins[mins.length - 1].v : 'empty', answers: [...answers] },
    });
    yield frame('init', 'Two stacks side by side. The main stack holds the values; the min stack holds the smallest value at or below each position.');
    for (const o of ops) {
      if (o.op === 'push') {
        const id = 'i' + made++;
        items.push({ id, v: o.v });
        yield frame('push', `push ${o.v}: add ${o.v} to the top of the main stack.`, { cur: id, op: `push ${o.v}` });
        const prev = mins.length ? mins[mins.length - 1].v : null;
        mins.push({ id, v: prev === null ? o.v : Math.min(o.v, prev) });
        const say = prev === null ? `The min stack is empty, so ${o.v} is the minimum.`
          : o.v < prev ? `${o.v} < ${prev}: ${o.v} is the new minimum, so the min stack gets ${o.v}.`
          : `${o.v} ≥ ${prev}: the minimum stays ${prev}, so the min stack repeats ${prev}.`;
        yield frame('track', say, { cur: id, op: `push ${o.v}` });
      } else if (o.op === 'pop') {
        const t = items[items.length - 1];
        yield frame('pop', `pop takes ${t.v} off the main stack, and the min stack loses its top entry too.`, { bad: t.id, op: 'pop' });
        items.pop();
        mins.pop();
        yield frame('pop', `Both stacks are one shorter. The minimum is now ${mins.length ? mins[mins.length - 1].v : 'gone (empty)'}.`, { op: 'pop' });
      } else {
        const top = mins[mins.length - 1];
        answers.push(top.v);
        yield frame('getmin', `getMin reads the top of the min stack: ${top.v}. It returns ${top.v} in one step.`, { cur: top.id, op: 'getMin' });
      }
    }
    yield frame('end', `Done. getMin returned ${answers.join(', ') || 'nothing'}. Each operation touched only the top of each stack.`);
  },
  test(ops, frames) {
    const st = [], want = [];
    for (const o of ops) {
      if (o.op === 'push') st.push(o.v);
      else if (o.op === 'pop') st.pop();
      else want.push(Math.min(...st));
    }
    const last = frames[frames.length - 1];
    if (JSON.stringify(last.vars.answers) !== JSON.stringify(want)) return `getMin returned [${last.vars.answers}], expected [${want}]`;
    const got = last.items.map(x => x.v);
    if (JSON.stringify(got) !== JSON.stringify(st)) return `main stack is [${got}], expected [${st}]`;
    const prefixMin = st.map((_, i) => Math.min(...st.slice(0, i + 1)));
    const mins = last.lists[0].items.map(x => x.label);
    if (JSON.stringify(mins) !== JSON.stringify(prefixMin)) return `min stack is [${mins}], expected [${prefixMin}]`;
  },
};
