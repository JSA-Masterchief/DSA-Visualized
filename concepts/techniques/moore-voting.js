// Moore voting: the majority value (more than half of the items) can be found in two passes. Pass one keeps one
// candidate and a count: a matching value adds one, a different value takes one away, and a zero count adopts the
// next value. A majority cannot be cancelled out by all the other values together, so the candidate left at the end
// is the only possible majority. Pass two counts it to be sure.
export default {
  viz: 'array',
  input: {
    kind: 'array', value: [2, 2, 1, 1, 1, 2, 2], size: [1, 14], range: [1, 5],
    presets: {
      'No majority (the vote still names a candidate)': [1, 2, 3, 1, 2, 3, 1],
      'Majority only at the end': [1, 2, 3, 4, 5, 5, 5, 5, 5],
      'Single value': [7],
    },
  },
  legend: [
    { cls: 'cur', label: 'looking at now' },
    { cls: 'pivot', label: 'where the candidate was picked' },
    { cls: 'done', label: 'counted in the check' },
  ],
  code: {
    cpp: `
int majorityElement(const vector<int>& a) {
  int candidate = 0, count = 0;                        // @init
  for (int x : a) {                                    // @scan
    if (count == 0) candidate = x;                     // @adopt
    count += (x == candidate) ? 1 : -1;                // @count
  }
  int seen = 0;                                        // @verify
  for (int x : a) if (x == candidate) seen++;
  return seen > (int)a.size() / 2 ? candidate : -1;    // @result
}`,
    py: `
def majority_element(a):
    candidate, count = 0, 0                            # @init
    for x in a:                                        # @scan
        if count == 0:                                 # @adopt
            candidate = x
        count += 1 if x == candidate else -1           # @count
    seen = sum(1 for x in a if x == candidate)         # @verify
    return candidate if seen > len(a) // 2 else -1     # @result`,
    js: `
function majorityElement(a) {
  let candidate = 0, count = 0;                        // @init
  for (const x of a) {                                 // @scan
    if (count === 0) candidate = x;                    // @adopt
    count += x === candidate ? 1 : -1;                 // @count
  }
  let seen = 0;                                        // @verify
  for (const x of a) if (x === candidate) seen++;
  return seen > Math.floor(a.length / 2) ? candidate : -1;   // @result
}`,
  },
  *run(a) {
    const n = a.length;
    let candidate = null, from = null, count = 0, seen = 0;
    const f = (at, say, { i = null, mark = {}, vars = {} } = {}) => ({
      at, say,
      cells: a.slice(),
      mark: { cur: i === null ? [] : [i], pivot: from === null ? [] : [from], ...mark },
      ptr: i === null ? {} : { i },
      note: `candidate ${candidate ?? '-'} · count ${count}`,
      vars: { candidate: candidate ?? '-', count, ...vars },
    });
    yield f('init', `No candidate yet and the count is 0. Walk the ${n} values once.`);
    for (let i = 0; i < n; i++) {
      const x = a[i];
      yield f('scan', `Look at ${x} (index ${i}).`, { i });
      if (count === 0) {
        candidate = x; from = i;
        yield f('adopt', `The count is 0, so ${x} becomes the candidate.`, { i });
      }
      if (x === candidate) count++;
      else count--;
      yield f('count', x === candidate
        ? `${x} matches the candidate, so the count rises to ${count}.`
        : `${x} is different, so the count falls to ${count}.`, { i });
    }
    yield f('verify', `The vote is over. ${candidate} is the only value that can be a majority. Count it in a second pass to be sure.`, { vars: { seen: 0 } });
    seen = 0;
    const done = [];
    for (let j = 0; j < n; j++) {
      if (a[j] === candidate) { seen++; done.push(j); }
      yield f('verify', a[j] === candidate
        ? `a[${j}] is ${a[j]}, the candidate: ${seen} so far.`
        : `a[${j}] is ${a[j]}, not the candidate. Still ${seen}.`, { i: j, mark: { done: [...done] }, vars: { seen } });
    }
    const majority = seen > n / 2;
    yield f('result', majority
      ? `${candidate} appears ${seen} times, more than half of ${n}: it is the majority.`
      : `${candidate} appears ${seen} time${seen === 1 ? '' : 's'}, not more than half of ${n}: there is no majority.`,
      { mark: { done: majority ? [...done] : [] }, vars: { seen, answer: majority ? candidate : -1 } });
  },
  test(a, frames) {
    const n = a.length, cnt = new Map();
    for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
    const maj = [...cnt].find(([, c]) => c > n / 2);
    const want = maj ? maj[0] : -1;
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want) return `answered ${got}, expected ${want}`;
  },
};
