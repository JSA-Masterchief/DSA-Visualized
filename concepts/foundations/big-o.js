// Big-O: how the work of five common growth rates changes as the input size n grows. Each frame is one value of n.
// The counts come from real loops (countSteps), so the bars show what the code does, not a formula.
function countSteps(n) {
  let constant = 1;
  let logs = 0;
  for (let m = n; m > 1; m = Math.floor(m / 2)) logs++;
  let linear = 0;
  for (let i = 0; i < n; i++) linear++;
  let nlogn = 0;
  for (let i = 0; i < n; i++)
    for (let m = n; m > 1; m = Math.floor(m / 2)) nlogn++;
  let square = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) square++;
  return { constant, log: logs, linear, nlogn, square };
}

export default {
  viz: 'bars',
  input: { kind: 'number', value: 16, range: [1, 40],
    presets: { 'n = 1 (every curve starts at one step)': 1, 'n = 4 (still small)': 4, 'n = 40 (the gap explodes)': 40 } },
  legend: [{ cls: 'done', label: 'fastest growth' }, { cls: 'bad', label: 'slowest growth' }],
  code: {
    cpp: `
void countSteps(int n) {
  long long constant = 1;                              // @const
  int logs = 0;
  for (int m = n; m > 1; m /= 2) logs++;               // @log
  long long linear = 0;
  for (int i = 0; i < n; i++) linear++;                // @linear
  long long nlogn = 0;
  for (int i = 0; i < n; i++)                          // @nlogn
    for (int m = n; m > 1; m /= 2) nlogn++;
  long long square = 0;
  for (int i = 0; i < n; i++)                          // @square
    for (int j = 0; j < n; j++) square++;
}`,
    py: `
def count_steps(n):
    constant = 1                                       # @const
    logs, m = 0, n
    while m > 1:                                       # @log
        m //= 2
        logs += 1
    linear = 0
    for i in range(n):                                 # @linear
        linear += 1
    nlogn = 0
    for i in range(n):                                 # @nlogn
        m = n
        while m > 1:
            m //= 2
            nlogn += 1
    square = 0
    for i in range(n):                                 # @square
        for j in range(n):
            square += 1`,
    js: `
function countSteps(n) {
  let constant = 1;                                    // @const
  let logs = 0;
  for (let m = n; m > 1; m = Math.floor(m / 2)) logs++; // @log
  let linear = 0;
  for (let i = 0; i < n; i++) linear++;                // @linear
  let nlogn = 0;
  for (let i = 0; i < n; i++)                          // @nlogn
    for (let m = n; m > 1; m = Math.floor(m / 2)) nlogn++;
  let square = 0;
  for (let i = 0; i < n; i++)                          // @square
    for (let j = 0; j < n; j++) square++;
}`,
  },
  *run(n) {
    for (let k = 1; k <= n; k++) {
      const c = countSteps(k);
      const say = k === n
        ? `At n = ${n}: O(n²) takes ${c.square} steps and O(log n) takes ${c.log}. The growth rate decides the winner as n grows.`
        : k === 1
          ? 'n = 1: every curve starts at one step. Halving 1 takes no steps, so the log n bar is empty.'
          : `n = ${k}: n² takes ${c.square} steps, n takes ${c.linear}, log n takes ${c.log}.`;
      yield {
        at: ['const', 'log', 'linear', 'nlogn', 'square'],
        say,
        bars: [{ id: 'const', v: c.constant, label: 'O(1)' }, { id: 'log', v: c.log, label: 'O(log n)' }, { id: 'linear', v: c.linear, label: 'O(n)' },
          { id: 'nlogn', v: c.nlogn, label: 'O(n log n)' }, { id: 'square', v: c.square, label: 'O(n²)' }],
        note: `steps needed when n = ${k}`,
        mark: { done: ['const'], bad: ['square'] },
        vars: { n: k, 'O(log n)': c.log, 'O(n)': c.linear, 'O(n²)': c.square },
      };
    }
  },
  test(n, frames) {
    if (frames.length !== n) return `expected ${n} frames, got ${frames.length}`;
    for (let i = 0; i < frames.length; i++) {
      const k = i + 1, log = Math.floor(Math.log2(k));
      const want = { const: 1, log, linear: k, nlogn: k * log, square: k * k };
      for (const b of frames[i].bars) if (b.v !== want[b.id]) return `n = ${k}: ${b.id} should be ${want[b.id]}, got ${b.v}`;
    }
  },
};
