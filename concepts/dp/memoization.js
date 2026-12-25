// Memoization: a recursive function that remembers each answer the first time it computes it. Fibonacci calls
// fib(n-1) and fib(n-2), and those calls overlap heavily. With a memo table, each value is computed once and every
// later call is a lookup, so the call tree stays small.
export default {
  viz: 'tree',
  input: { kind: 'number', value: 5, range: [1, 20],
    presets: { 'Base case: n = 1': 1, 'Naive tree would be 1,973 calls': 15, 'Small: n = 7': 7 } },
  legend: [{ cls: 'cur', label: 'being computed' }, { cls: 'frontier', label: 'found in the memo' }, { cls: 'done', label: 'answer stored' }, { cls: 'visited', label: 'waiting for its children' }],
  code: {
    cpp: `
long long fib(int n, vector<long long>& memo) {
  if (n < 2) return n;                                  // @base
  if (memo[n] != -1) return memo[n];                    // @hit
  long long a = fib(n - 1, memo);                       // @recurse
  long long b = fib(n - 2, memo);
  memo[n] = a + b;                                      // @store
  return memo[n];                                       // @end
}
// caller: vector<long long> memo(n + 1, -1); fib(n, memo);`,
    py: `
def fib(n, memo):
    if n < 2:                                           # @base
        return n
    if n in memo:                                       # @hit
        return memo[n]
    a = fib(n - 1, memo)                                # @recurse
    b = fib(n - 2, memo)
    memo[n] = a + b                                     # @store
    return memo[n]                                      # @end
# caller: fib(n, {})`,
    js: `
function fib(n, memo) {
  if (n < 2) return n;                                  // @base
  if (memo.has(n)) return memo.get(n);                  // @hit
  const a = fib(n - 1, memo);                           // @recurse
  const b = fib(n - 2, memo);
  memo.set(n, a + b);                                   // @store
  return memo.get(n);                                   // @end
}
// caller: fib(n, new Map());`,
  },
  *run(n) {
    const nodes = [], status = new Map(), memo = new Map(), stack = [];
    let calls = 0, hits = 0;
    const naive = k => (k < 2 ? 1 : 1 + naive(k - 1) + naive(k - 2));
    const naiveTotal = naive(n);
    const mark = () => { const m = {}; for (const [id, c] of status) (m[c] ||= []).push(id); return m; };
    const snap = (at, say) => ({
      at, say,
      root: nodes.length ? nodes[0].id : null,
      nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
      note: Object.fromEntries(nodes.filter(x => x.val !== undefined).map(x => [x.id, '= ' + x.val])),
      mark: mark(),
      stack: stack.map((s, i) => ({ id: s.id, label: s.label, cls: i === stack.length - 1 ? 'cur' : '' })),
      lists: [{ title: 'memo table: values stored so far', items: [...memo].sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ id: 'm' + k, label: `fib(${k}) = ${v}`, cls: 'done' })) }],
      vars: { n, calls, hits, 'calls without memo': naiveTotal },
    });
    function* fib(k, parent) {
      const node = { id: 'c' + calls++, label: `fib(${k})`, k, children: [], val: undefined };
      nodes.push(node);
      if (parent) parent.children.push(node.id);
      stack.push({ id: node.id, label: node.label });
      if (k < 2) {
        status.set(node.id, 'cur');
        node.val = k;
        yield snap('base', `fib(${k}) = ${k}. That is a base case, so no further calls are needed.`);
        status.set(node.id, 'done');
        stack.pop();
        return k;
      }
      if (memo.has(k)) {
        hits++;
        node.val = memo.get(k);
        status.set(node.id, 'frontier');
        yield snap('hit', `fib(${k}) is already in the memo: ${memo.get(k)}. Use it and make no calls below it.`);
        status.set(node.id, 'done');
        stack.pop();
        return memo.get(k);
      }
      status.set(node.id, 'cur');
      yield snap('recurse', `fib(${k}) is not in the memo yet. It needs fib(${k - 1}) and fib(${k - 2}).`);
      status.delete(node.id);
      const a = yield* fib(k - 1, node);
      const b = yield* fib(k - 2, node);
      node.val = a + b;
      memo.set(k, a + b);
      status.set(node.id, 'cur');
      yield snap('store', `fib(${k}) = ${a} + ${b} = ${a + b}. Store it in the memo so it is never computed again.`);
      status.set(node.id, 'done');
      stack.pop();
      return a + b;
    }
    const result = yield* fib(n, null);
    yield { ...snap('end', `fib(${n}) = ${result}. It took ${calls} calls with the memo. Without it, the same answer takes ${naiveTotal} calls.`), vars: { n, result, calls, hits, 'calls without memo': naiveTotal } };
  },
  test(n, frames) {
    let a = 0, b = 1;
    for (let i = 0; i < n; i++) [a, b] = [b, a + b];
    const got = frames[frames.length - 1].vars.result;
    if (got !== a) return `fib(${n}): expected ${a}, got ${got}`;
  },
};
