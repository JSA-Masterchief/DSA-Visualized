// Prefix sums: prefix[k] is the sum of the first k values, so prefix[0] = 0. Build it once in one pass. After that the
// sum of any range l..r is prefix[r + 1] - prefix[l]: two lookups and one subtraction, however long the range is.
const N_MAX = 12;
const parse = text => {
  const parts = text.split('|');
  if (parts.length !== 2) throw new Error('Write the values, then | and the ranges: 3, 1, 4, 1, 5 | 1-3, 0-4');
  const arr = parts[0].split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.length > N_MAX || arr.some(x => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error(`Use 1 to ${N_MAX} whole numbers from 0 to 99.`);
  const queries = parts[1].split(/[\s,]+/).filter(Boolean).map(q => {
    const m = q.match(/^(\d+)-(\d+)$/);
    if (!m) throw new Error(`"${q}": write a range as first-last, like 1-3.`);
    const l = Number(m[1]), r = Number(m[2]);
    if (l > r || r >= arr.length) throw new Error(`Range ${q} must sit inside 0 to ${arr.length - 1}, first no bigger than last.`);
    return [l, r];
  });
  if (!queries.length || queries.length > 6) throw new Error('Ask between 1 and 6 range sums.');
  return { arr, queries };
};
export default {
  viz: 'array',
  input: {
    kind: 'array', value: { arr: [3, 1, 4, 1, 5, 9, 2, 6], queries: [[1, 3], [0, 7], [5, 5]] }, size: [1, N_MAX], range: [0, 9],
    presets: {
      'One value per query': { arr: [4, 0, 7, 2], queries: [[0, 0], [2, 2]] },
      'Whole array in one lookup': { arr: [2, 5, 1, 8, 3], queries: [[0, 4], [1, 3]] },
      'Zeros (the prefix never grows)': { arr: [0, 0, 0, 0], queries: [[0, 3], [1, 2]] },
    },
    parse,
    format: ({ arr, queries }) => `${arr.join(', ')} | ${queries.map(([l, r]) => `${l}-${r}`).join(', ')}`,
    random(n, rnd) {
      const arr = Array.from({ length: rnd(5, 9) }, () => rnd(0, 9));
      const queries = Array.from({ length: rnd(2, 3) }, () => { const a = rnd(0, arr.length - 1), b = rnd(0, arr.length - 1); return [Math.min(a, b), Math.max(a, b)]; });
      return { arr, queries };
    },
  },
  legend: [{ cls: 'cur', label: 'value being added to the prefix' }, { cls: 'cmp', label: 'the two prefix cells in a query' }, { cls: 'win', label: 'the range asked for' }, { cls: 'done', label: 'prefix built' }],
  code: {
    cpp: `
vector<long long> buildPrefix(const vector<int>& a) {
  vector<long long> p(a.size() + 1, 0);       // @init
  for (size_t i = 0; i < a.size(); i++)
    p[i + 1] = p[i] + a[i];                   // @build
  return p;                                   // @built
}

long long rangeSum(const vector<long long>& p, int l, int r) {
  return p[r + 1] - p[l];                     // @query
}`,
    py: `
def build_prefix(a):
    p = [0] * (len(a) + 1)                    # @init
    for i in range(len(a)):
        p[i + 1] = p[i] + a[i]                # @build
    return p                                  # @built

def range_sum(p, l, r):
    return p[r + 1] - p[l]                    # @query`,
    js: `
function buildPrefix(a) {
  const p = Array(a.length + 1).fill(0);      // @init
  for (let i = 0; i < a.length; i++)
    p[i + 1] = p[i] + a[i];                   // @build
  return p;                                   // @built
}

function rangeSum(p, l, r) {
  return p[r + 1] - p[l];                     // @query
}`,
  },
  *run({ arr, queries }) {
    const P = Array(arr.length + 1).fill(0);
    const built = Array(arr.length + 1).fill(null);
    built[0] = 0;
    const answers = [];
    const frame = (at, say, { main = {}, prow = {}, ptr = {}, win, note = '', vars = {} } = {}) => ({
      at, say, cells: arr, win,
      rows: [{ label: 'prefix', cells: built.slice(), mark: prow, ptr }],
      mark: main, note,
      vars: { n: arr.length, answers: answers.slice(), ...vars },
    });
    yield frame('init', 'prefix[0] is 0. Each later prefix cell adds the next value to the one before it.', { prow: { cur: [0] } });
    for (let i = 0; i < arr.length; i++) {
      P[i + 1] = P[i] + arr[i];
      built[i + 1] = P[i + 1];
      yield frame('build', `prefix[${i + 1}] = prefix[${i}] + ${arr[i]} = ${P[i + 1]}.`, {
        main: { cur: [i] }, prow: { cur: [i + 1] }, note: `prefix[${i + 1}] = ${P[i]} + ${arr[i]}`,
      });
    }
    yield frame('built', `The prefix row is ready after one pass over ${arr.length} values.`, { prow: { done: built.map((_, k) => k) } });
    for (const [l, r] of queries) {
      const sum = P[r + 1] - P[l];
      answers.push(sum);
      const note = `sum of ${l}..${r} = prefix[${r + 1}] - prefix[${l}] = ${P[r + 1]} - ${P[l]} = ${sum}`;
      yield frame('query', `Sum of values ${l} to ${r}: subtract the two prefix cells. The answer is ${sum}.`, {
        prow: { cmp: [l, r + 1] }, ptr: { lo: l, hi: r + 1 }, win: [l, r], note, vars: { query: `${l}-${r}`, sum },
      });
    }
    yield frame('query', `${queries.length} range sum${queries.length > 1 ? 's' : ''} answered with one subtraction each, after one pass to build the prefix row.`, {
      prow: { done: built.map((_, k) => k) }, note: `answers: ${answers.join(', ')}`,
    });
  },
  test({ arr, queries }, frames) {
    const last = frames[frames.length - 1];
    const want = queries.map(([l, r]) => arr.slice(l, r + 1).reduce((s, x) => s + x, 0));
    if (JSON.stringify(last.vars.answers) !== JSON.stringify(want)) return `answers ${last.vars.answers} expected ${want}`;
  },
};
