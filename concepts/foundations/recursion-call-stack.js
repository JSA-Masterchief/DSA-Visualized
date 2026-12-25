// Recursion and the call stack: factorial(n) calls factorial(n - 1) and waits. Each call is pushed on the call
// stack on the way down, and popped with its return value on the way back up.
export default {
  viz: 'tree',
  input: { kind: 'number', value: 4, range: [1, 10],
    presets: { 'n = 1 (the base case at once)': 1, 'n = 6': 6, 'n = 10 (ten calls deep)': 10 } },
  legend: [{ cls: 'cur', label: 'running now' }, { cls: 'cmp', label: 'waiting for an answer' }, { cls: 'done', label: 'returned' }],
  code: {
    cpp: `
long long factorial(int n) {                // @enter
  if (n <= 1) return 1;                     // @base
  long long rest = factorial(n - 1);        // @call
  return n * rest;                          // @return
}`,
    py: `
def factorial(n):                           # @enter
    if n <= 1:                              # @base
        return 1
    rest = factorial(n - 1)                 # @call
    return n * rest                         # @return`,
    js: `
function factorial(n) {                     // @enter
  if (n <= 1) return 1;                     // @base
  const rest = factorial(n - 1);            // @call
  return n * rest;                          // @return
}`,
  },
  *run(n) {
    const id = k => 'c' + k;
    const nodes = [], path = [], cls = {}, note = {};
    const fr = (at, say, vars = {}) => {
      const mark = { cur: [], cmp: [], done: [] };
      for (const [key, c] of Object.entries(cls)) mark[c].push(key);
      return {
        at, say,
        root: id(n),
        nodes: nodes.map(x => ({ ...x, children: [...x.children] })),
        mark,
        note: { ...note },
        stack: path.map(k => ({ id: id(k), label: `factorial(${k})`, cls: cls[id(k)] })),
        vars: { n, depth: path.length, calls: nodes.length, ...vars },
      };
    };
    const push = k => {
      if (path.length) { cls[id(path[path.length - 1])] = 'cmp'; nodes.find(x => x.id === id(path[path.length - 1])).children.push(id(k)); }
      path.push(k);
      nodes.push({ id: id(k), label: String(k), children: [] });
      cls[id(k)] = 'cur';
    };

    // Going down: each call pushes a frame and waits for the one below it.
    let k = n;
    push(k);
    yield fr('enter', `Call factorial(${k}). It is pushed on the call stack and cannot finish until factorial(${k - 1}) answers.`);
    while (k > 1) {
      yield fr('call', `factorial(${k}) needs factorial(${k - 1}) before it can multiply, so it waits.`);
      k--;
      push(k);
      yield fr('enter', `Call factorial(${k}): push it. The stack now holds ${path.length} calls.`);
    }
    yield fr('base', `factorial(1) is the base case: it returns 1 without another call.`);

    // Coming back up: pop the top call, hand its value to the call waiting below, and multiply.
    let ret = null;
    while (path.length) {
      const j = path.pop();
      const before = ret;
      ret = j <= 1 ? 1 : j * before;
      cls[id(j)] = 'done';
      note[id(j)] = `= ${ret}`;
      if (path.length) cls[id(path[path.length - 1])] = 'cur';
      const say = j <= 1
        ? `factorial(1) returns 1 and is popped off the stack.`
        : `factorial(${j}) gets ${before} back: ${j} × ${before} = ${ret}. It returns and is popped.`;
      yield fr('return', say, { result: ret });
    }
    yield fr('return', `Done: factorial(${n}) = ${ret}. Every call returned its answer to the call below it.`, { result: ret });
  },
  test(n, frames) {
    let want = 1;
    for (let i = 2; i <= n; i++) want *= i;
    const got = frames[frames.length - 1].vars.result;
    if (got !== want) return `factorial(${n}) should be ${want}, got ${got}`;
    if (frames[frames.length - 1].stack.length !== 0) return 'the call stack should be empty at the end';
  },
};
