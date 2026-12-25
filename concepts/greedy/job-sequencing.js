// Job sequencing: each job takes one time slot and must finish by its deadline. Every job pays its profit once.
// Take the jobs by profit, highest first. Give each one the latest free slot on or before its deadline. Taking the
// most valuable job first is safe, and the latest free slot leaves the early slots open for jobs with short deadlines.
// A job with no free slot before its deadline is dropped.
const parse = text => {
  const jobs = text.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^([A-Za-z0-9]+)\s+(\d+)\s+(\d+)$/);
    if (!m) throw new Error(`Could not read "${s}". Write jobs as name deadline profit, like A 2 100, B 1 19.`);
    const deadline = Number(m[2]), profit = Number(m[3]);
    if (deadline < 1 || deadline > 9) throw new Error(`In ${s}, the deadline must be from 1 to 9.`);
    return { id: m[1], deadline, profit };
  });
  if (!jobs.length) throw new Error('Add at least one job, like A 2 100, B 1 19.');
  if (jobs.length > 10) throw new Error('Keep it to 10 jobs or fewer.');
  if (new Set(jobs.map(j => j.id)).size !== jobs.length) throw new Error('Every job needs its own name.');
  return jobs;
};

export default {
  viz: 'array',
  input: {
    kind: 'text',
    value: [
      { id: 'a', deadline: 2, profit: 100 }, { id: 'b', deadline: 1, profit: 19 }, { id: 'c', deadline: 2, profit: 27 },
      { id: 'd', deadline: 1, profit: 25 }, { id: 'e', deadline: 3, profit: 15 },
    ],
    parse,
    format: v => v.map(j => `${j.id} ${j.deadline} ${j.profit}`).join(', '),
    random: (n, rnd) => Array.from({ length: rnd(3, 7) }, (_, k) => ({
      id: 'ABCDEFGHIJ'[k], deadline: rnd(1, 5), profit: rnd(10, 99),
    })),
    presets: {
      'Same deadline (one slot only)': [{ id: 'A', deadline: 1, profit: 30 }, { id: 'B', deadline: 1, profit: 50 }, { id: 'C', deadline: 1, profit: 10 }],
      'Every job fits': [{ id: 'A', deadline: 1, profit: 10 }, { id: 'B', deadline: 2, profit: 20 }, { id: 'C', deadline: 3, profit: 30 }],
      'Late deadlines, early slots empty': [{ id: 'A', deadline: 5, profit: 15 }, { id: 'B', deadline: 5, profit: 25 }, { id: 'C', deadline: 1, profit: 5 }],
    },
  },
  legend: [
    { cls: 'cur', label: 'job being placed (or the slot tried)' },
    { cls: 'done', label: 'placed in a slot' },
    { cls: 'bad', label: 'dropped: no free slot in time' },
    { cls: 'dim', label: 'not a slot (index 0)' },
  ],
  code: {
    cpp: `
int jobSequencing(vector<Job> jobs) {                  // Job { char id; int deadline, profit; }
  sort(jobs.begin(), jobs.end(),                       // @sort
       [](const Job& x, const Job& y) { return x.profit > y.profit; });
  int maxD = 0;
  for (auto& j : jobs) maxD = max(maxD, j.deadline);
  vector<char> slot(maxD + 1, 0);                      // @init
  int total = 0;
  for (auto& j : jobs) {                               // @job
    for (int s = min(j.deadline, maxD); s >= 1; s--) { // @try
      if (!slot[s]) {
        slot[s] = j.id; total += j.profit;             // @place
        break;
      }
    }
  }
  return total;                                        // @end
}`,
    py: `
def job_sequencing(jobs):
    jobs = sorted(jobs, key=lambda j: -j[2])           # @sort
    max_d = max(d for _, d, _ in jobs)
    slot = [None] * (max_d + 1)                        # @init
    total = 0
    for name, d, p in jobs:                            # @job
        for s in range(min(d, max_d), 0, -1):          # @try
            if slot[s] is None:
                slot[s] = name                         # @place
                total += p
                break
    return total                                       # @end`,
    js: `
function jobSequencing(jobs) {
  const sorted = [...jobs].sort((x, y) => y.profit - x.profit);   // @sort
  const maxD = Math.max(...jobs.map(j => j.deadline));
  const slot = Array(maxD + 1).fill(null);             // @init
  let total = 0;
  for (const j of sorted) {                            // @job
    for (let s = Math.min(j.deadline, maxD); s >= 1; s--) {        // @try
      if (slot[s] === null) {
        slot[s] = j.id; total += j.profit;             // @place
        break;
      }
    }
  }
  return total;                                        // @end
}`,
  },
  *run(jobs) {
    const maxD = Math.max(...jobs.map(j => j.deadline));
    const byProfit = [...jobs].sort((x, y) => y.profit - x.profit);
    const slot = Array(maxD + 1).fill(null);
    const status = {};                                  // id -> 'done' | 'bad'
    let total = 0, current = null;
    const chipsOf = (order = jobs) => order.map(j => ({ id: j.id, label: `${j.id} · ${j.deadline} · ${j.profit}`, cls: status[j.id] || (j.id === current ? 'cur' : '') }));
    const f = (at, say, { s = null, vars = {} } = {}) => ({
      at, say,
      cells: slot.map((v, k) => (k === 0 ? null : v)),
      mark: { dim: [0], cur: s === null ? [] : [s], done: slot.flatMap((v, k) => (v !== null && k !== 0 && s !== k ? [k] : [])) },
      ptr: s === null ? {} : { k: s },
      lists: [{ title: 'jobs (name · deadline · profit)', items: chipsOf() }],
      note: `total profit ${total}`,
      vars: { job: current ?? '-', total, ...vars },
    });
    yield f('init', `${jobs.length} jobs. Slots 1 to ${maxD} are free. Each job takes the latest free slot on or before its deadline.`);
    yield { ...f('sort', `Highest profit first: ${byProfit.map(j => j.id).join(', ')}. The most valuable job gets first pick of slots.`), lists: [{ title: 'jobs (name · deadline · profit)', items: chipsOf(byProfit) }] };
    for (const j of byProfit) {
      current = j.id;
      yield f('job', `Job ${j.id}: deadline ${j.deadline}, profit ${j.profit}. Try the latest slot up to ${Math.min(j.deadline, maxD)} first.`);
      let placed = false;
      for (let s = Math.min(j.deadline, maxD); s >= 1 && !placed; s--) {
        if (slot[s] !== null) {
          yield f('try', `Slot ${s} is taken by ${slot[s]}. Try one slot earlier.`, { s });
          continue;
        }
        slot[s] = j.id; total += j.profit; placed = true;
        status[j.id] = 'done';
        yield f('place', `Slot ${s} is free, so ${j.id} takes it. Total profit is now ${total}.`, { s });
      }
      if (!placed) {
        status[j.id] = 'bad';
        yield f('try', `No free slot on or before ${j.deadline}, so ${j.id} is dropped.`, { s: Math.min(j.deadline, maxD) });
      }
      current = null;
    }
    const kept = Object.values(status).filter(x => x === 'done').length;
    yield f('end', `Placed ${kept} of ${jobs.length} jobs for a total profit of ${total}.`, { vars: { answer: total } });
  },
  test(jobs, frames) {
    const maxD = Math.max(...jobs.map(j => j.deadline));
    let best = 0;
    for (let m = 0; m < 1 << jobs.length; m++) {
      const pick = jobs.filter((_, i) => (m >> i) & 1);
      let ok = true;
      for (let t = 1; t <= maxD && ok; t++) if (pick.filter(j => j.deadline <= t).length > t) ok = false;
      if (ok) best = Math.max(best, pick.reduce((s, j) => s + j.profit, 0));
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== best) return `profit ${got}, the best possible is ${best}`;
  },
};
