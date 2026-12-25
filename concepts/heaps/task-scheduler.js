// Task scheduler: run tasks one per time slot, with a cooldown of n slots between two runs of the same task. Greedy:
// every slot, run the task with the most work left, because it is the one most in danger of piling up at the end.
// A max-heap holds the tasks that are ready. A task that has just run waits in a queue for n slots, then rejoins
// the heap. When nothing is ready, the slot is idle. The timeline shows each slot: a task, or an empty box for idle.
const parse = text => {
  const [body, opt = ''] = text.split('|');
  const letters = body.trim().toUpperCase().replace(/[\s,]/g, '');
  if (!letters) throw new Error('Type the tasks as letters, like AAABBC.');
  if (!/^[A-Z]+$/.test(letters)) throw new Error('Use letters A to Z for the tasks.');
  if (letters.length > 16) throw new Error('Keep it to 16 tasks or fewer.');
  const nm = opt.match(/^\s*n\s+(\d+)\s*$/i);
  if (!nm) throw new Error('After the |, write n and the cooldown, like | n 2');
  const n = Number(nm[1]);
  if (n > 6) throw new Error('Keep the cooldown n to 6 or less.');
  return { tasks: [...letters], n };
};

export default {
  viz: 'array',
  input: {
    kind: 'array', value: { tasks: ['A', 'A', 'A', 'B', 'B', 'B'], n: 2 },
    parse,
    format: v => v.tasks.join('') + ' | n ' + v.n,
    random: (n, rnd) => {
      const len = rnd(4, 10), letters = 'ABCD';
      return { tasks: Array.from({ length: len }, () => letters[rnd(0, 3)]), n: rnd(0, 3) };
    },
    presets: {
      'No cooldown needed (n = 0)': { tasks: [...'AAABBC'], n: 0 },
      'One task dominates: idle slots appear': { tasks: [...'AAAABC'], n: 2 },
      'Plenty of variety: no idle slots': { tasks: [...'AAABBBCCCDDD'], n: 2 },
    },
  },
  legend: [
    { cls: 'cur', label: 'running now' }, { cls: 'pivot', label: 'most work left (heap root)' },
    { cls: 'frontier', label: 'ready to run' }, { cls: 'visited', label: 'cooling down' },
    { cls: 'dim', label: 'idle slot' }, { cls: 'done', label: 'ran earlier' },
  ],
  code: {
    cpp: `
int leastInterval(const vector<char>& tasks, int n) {
  vector<int> cnt(26, 0);
  for (char c : tasks) cnt[c - 'A']++;                       // @count
  priority_queue<int> ready;                                 // @heap: max-heap of counts
  for (int c : cnt) if (c > 0) ready.push(c);
  queue<pair<int, int>> cooling;                             // (count left, slot it is free again)
  int t = 0;                                                 // @start
  while (!ready.empty() || !cooling.empty()) {               // @loop
    t++;
    if (!cooling.empty() && cooling.front().second == t) {   // @ready
      ready.push(cooling.front().first);
      cooling.pop();
    }
    if (!ready.empty()) {                                    // @run
      int left = ready.top() - 1;
      ready.pop();
      if (left > 0) cooling.push({left, t + n + 1});         // @cool
    } else {                                                 // @idle
      // nothing is ready: this slot stays empty
    }
  }
  return t;                                                  // @done
}`,
    py: `
import heapq
from collections import Counter, deque

def least_interval(tasks, n):
    cnt = Counter(tasks)                                     # @count
    ready = [-c for c in cnt.values()]                       # @heap: max-heap of counts (negated)
    heapq.heapify(ready)
    cooling = deque()                                        # (count left, slot it is free again)
    t = 0                                                    # @start
    while ready or cooling:                                  # @loop
        t += 1
        if cooling and cooling[0][1] == t:                   # @ready
            heapq.heappush(ready, -cooling.popleft()[0])
        if ready:                                            # @run
            left = -heapq.heappop(ready) - 1
            if left > 0: cooling.append((left, t + n + 1))   # @cool
        else:                                                # @idle
            pass  # nothing is ready: this slot stays empty
    return t                                                 # @done`,
    js: `
class MaxHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(v) {
    const a = this.a;
    a.push(v);
    for (let i = a.length - 1; i > 0 && a[(i - 1) >> 1] < a[i]; i = (i - 1) >> 1) {
      [a[i], a[(i - 1) >> 1]] = [a[(i - 1) >> 1], a[i]];
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        let m = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < a.length && a[l] > a[m]) m = l;
        if (r < a.length && a[r] > a[m]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

function leastInterval(tasks, n) {
  const cnt = new Map();
  for (const x of tasks) cnt.set(x, (cnt.get(x) || 0) + 1);  // @count
  const ready = new MaxHeap();                               // @heap: max-heap of counts
  for (const c of cnt.values()) ready.push(c);
  const cooling = [];                                        // [count left, slot it is free again]
  let t = 0;                                                 // @start
  while (ready.size || cooling.length) {                     // @loop
    t++;
    if (cooling.length && cooling[0][1] === t) ready.push(cooling.shift()[0]);   // @ready
    if (ready.size) {                                        // @run
      const left = ready.pop() - 1;
      if (left > 0) cooling.push([left, t + n + 1]);         // @cool
    } else {                                                 // @idle
      // nothing is ready: this slot stays empty
    }
  }
  return t;                                                  // @done
}`,
  },
  *run({ tasks, n }) {
    const cnt = new Map();
    for (const x of tasks) cnt.set(x, (cnt.get(x) || 0) + 1);
    // The ready set is shown sorted, most work left first, so its root is always the first chip.
    const ready = [...cnt].map(([id, c]) => ({ id, c }));
    const cooling = [];                 // { id, c, free }: waiting until slot `free`
    const line = [];                    // the timeline: a letter per slot, or null for an idle slot
    const frame = (at, say, cur = null, vars = {}) => {
      const sorted = [...ready].sort((a, b) => b.c - a.c);
      return {
        at, say,
        cells: line.slice(),
        mark: {
          cur: cur === null ? [] : [cur],
          dim: line.map((v, i) => (v === null ? i : -1)).filter(i => i >= 0),
          done: line.map((v, i) => (v !== null && i !== cur ? i : -1)).filter(i => i >= 0),
        },
        lists: [
          { title: `ready (max-heap: the most work left is the root)`, items: sorted.map((x, i) => ({ id: x.id, label: `${x.id} ×${x.c}`, cls: i === 0 ? 'pivot' : 'frontier' })) },
          { title: 'cooling down (free again at this slot)', items: cooling.map(x => ({ id: x.id, label: `${x.id} ×${x.c} at ${x.free}`, cls: 'visited' })) },
        ],
        vars: { slot: line.length, n, ready: ready.length, cooling: cooling.length, ...vars },
      };
    };
    yield frame('start', `Count the tasks: ${[...cnt].map(([k, c]) => `${k} ×${c}`).join(', ')}. Put the counts in a max-heap. Every slot runs one task.`);
    let t = 0;
    while (ready.length || cooling.length) {
      t++;
      const back = cooling.findIndex(x => x.free === t);
      if (back >= 0) {
        const [x] = cooling.splice(back, 1);
        ready.push({ id: x.id, c: x.c });
        yield frame('ready', `${x.id} has waited ${n} slots, so it is ready again at slot ${t}.`);
      }
      if (ready.length) {
        let best = 0;
        ready.forEach((x, i) => { if (x.c > ready[best].c) best = i; });
        const task = ready.splice(best, 1)[0];
        line.push(task.id);
        const left = task.c - 1;
        yield frame('run', `Slot ${t}: run ${task.id}, which has the most work left (${task.c}).`, line.length - 1);
        if (left > 0) {
          cooling.push({ id: task.id, c: left, free: t + n + 1 });
          yield frame('cool', `${task.id} has ${left} left. It must wait ${n} slots, so it is free again at slot ${t + n + 1}.`, line.length - 1);
        }
      } else {
        line.push(null);
        yield frame('idle', `Slot ${t}: nothing is ready, so the slot stays empty. This is the cooldown at work.`);
      }
    }
    yield { ...frame('done', `All ${tasks.length} tasks are done in ${t} slots.`), result: t };
  },
  test({ tasks, n }, frames) {
    const last = frames[frames.length - 1];
    const cnt = {};
    for (const x of tasks) cnt[x] = (cnt[x] || 0) + 1;
    const vals = Object.values(cnt), max = Math.max(...vals);
    const atMax = vals.filter(c => c === max).length;
    const want = Math.max((max - 1) * (n + 1) + atMax, tasks.length);
    if (last.result !== want) return `${last.result} slots, should be ${want}`;
    const line = last.cells;
    if (line.length !== want) return `timeline has ${line.length} slots, should be ${want}`;
    if (line.filter(Boolean).length !== tasks.length) return 'some task is missing from the timeline';
    for (let i = 0; i < line.length; i++) {
      if (!line[i]) continue;
      for (let j = i + 1; j <= Math.min(i + n, line.length - 1); j++) if (line[j] === line[i]) return `${line[i]} runs again inside its cooldown`;
    }
  },
};
