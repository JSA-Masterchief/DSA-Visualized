// Find the celebrity: among n people, a celebrity knows nobody and everybody knows them. You may only ask "does A know
// B?". Two candidates start at both ends. If A knows B, A cannot be the celebrity (a celebrity knows nobody), so A
// moves on. If A does not know B, B cannot be the celebrity (everybody knows the celebrity), so B moves on. Each
// question removes one person, so n - 1 questions leave one candidate. Check that candidate's row and column.

function parse(text) {
  const rows = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
  const n = rows.length;
  if (n < 2 || n > 8) throw new Error('Use 2 to 8 people. Write each row of the grid, separated by /, like 0 1 / 0 0.');
  if (rows.some(r => r.length !== n || r.some(x => x !== 0 && x !== 1))) {
    throw new Error('The grid must be square, with one 0 or 1 per person. Row i, column j means person i knows person j.');
  }
  return rows;
}

function random(n, rnd) {
  const N = Math.min(6, Math.max(3, n));
  const k = rnd(0, N - 1), plant = Math.random() < 0.6;
  return Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => {
    if (i === j) return 0;
    if (plant && j === k) return 1;
    if (plant && i === k) return 0;
    return rnd(0, 1);
  }));
}

export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0], [0, 0, 1, 0]], parse, random,
    presets: {
      'No celebrity: two people know each other': [[0, 1], [1, 0]],
      'The celebrity is person 0': [[0, 0, 0], [1, 0, 0], [1, 0, 0]],
      'Nobody is known by everyone': [[0, 0], [0, 0]],
    },
  },
  legend: [{ cls: 'cmp', label: 'the pair being compared' }, { cls: 'cur', label: 'candidate being checked' },
    { cls: 'dim', label: 'ruled out' }, { cls: 'done', label: 'checked and fine' }],
  code: {
    cpp: `
int findCelebrity(const vector<vector<int>>& knows) {
  int n = knows.size();
  int a = 0, b = n - 1;                                 // two candidates, one at each end
  while (a < b) {                                       // @pair
    if (knows[a][b]) {
      a++;                                              // @elimA
    } else {
      b--;                                              // @elimB
    }
  }
  for (int i = 0; i < n; i++) {                         // @verify
    if (i == a) continue;
    if (knows[a][i] || !knows[i][a]) return -1;         // @fail
  }
  return a;                                             // @end
}`,
    py: `
def find_celebrity(knows):
    n = len(knows)
    a, b = 0, n - 1                                     # two candidates, one at each end
    while a < b:                                        # @pair
        if knows[a][b]:
            a += 1                                      # @elimA
        else:
            b -= 1                                      # @elimB
    for i in range(n):                                  # @verify
        if i == a:
            continue
        if knows[a][i] or not knows[i][a]:
            return -1                                   # @fail
    return a                                            # @end`,
    js: `
function findCelebrity(knows) {
  const n = knows.length;
  let a = 0, b = n - 1;                                 // two candidates, one at each end
  while (a < b) {                                       // @pair
    if (knows[a][b]) {
      a++;                                              // @elimA
    } else {
      b--;                                              // @elimB
    }
  }
  for (let i = 0; i < n; i++) {                         // @verify
    if (i === a) continue;
    if (knows[a][i] || !knows[i][a]) return -1;         // @fail
  }
  return a;                                             // @end
}`,
  },
  *run(knows) {
    const n = knows.length;
    const people = Array.from({ length: n }, (_, p) => p);
    let a = 0, b = n - 1;
    const out = [];                                     // people ruled out
    const key = (r, c) => `${r},${c}`;
    const frame = (at, say, { cmp = [], cur = [], done = [], celeb = '-' } = {}) => {
      const dim = [];
      for (const p of out) for (let k = 0; k < n; k++) dim.push(key(p, k), key(k, p));
      return {
        at, say,
        cells: knows.map(r => r.slice()),
        mark: { dim, cmp, cur, done },
        note: 'row knows column',
        rowHead: people.map(p => (p === a && p === b ? `${p} A=B` : p === a ? `${p} A` : p === b ? `${p} B` : String(p))),
        colHead: people.map(String),
        lists: [{ title: 'ruled out', items: out.map(p => ({ id: 'o' + p, label: p, cls: 'dim' })) }],
        vars: { A: a, B: b, celebrity: celeb },
      };
    };
    yield frame('pair', `Compare A = ${a} and B = ${b}. Does ${a} know ${b}? ${knows[a][b] ? 'Yes' : 'No'}.`,
      { cmp: [key(a, b)] });
    while (a < b) {
      if (knows[a][b]) {
        const old = a;
        a++;
        out.push(old);
        yield frame('elimA', `${old} knows ${b}, so ${old} cannot be the celebrity. A moves to ${a}.`);
      } else {
        const old = b;
        b--;
        out.push(old);
        yield frame('elimB', `${a} does not know ${old}, so ${old} cannot be the celebrity. B moves to ${b}.`);
      }
      if (a < b) yield frame('pair', `Compare A = ${a} and B = ${b}. Does ${a} know ${b}? ${knows[a][b] ? 'Yes' : 'No'}.`, { cmp: [key(a, b)] });
    }
    const c = a, checked = [];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      yield frame('verify', `Check candidate ${c}. Does ${c} know ${i}? ${knows[c][i] ? 'Yes' : 'No'}. Does ${i} know ${c}? ${knows[i][c] ? 'Yes' : 'No'}. A celebrity needs No and Yes.`,
        { cur: [key(c, i)], cmp: [key(i, c)], done: checked.slice() });
      if (knows[c][i] || !knows[i][c]) {
        const why = knows[c][i] ? `${c} knows ${i}` : `${i} does not know ${c}`;
        yield frame('fail', `${why}, so ${c} is not the celebrity. There is none.`, { cur: [key(c, i)], done: checked.slice(), celeb: 'none' });
        return;
      }
      checked.push(key(i, c), key(c, i));
    }
    yield frame('end', `Everyone knows ${c}, and ${c} knows nobody. Person ${c} is the celebrity.`,
      { cur: [], done: checked.slice(), celeb: c });
  },
  test(knows, frames) {
    const n = knows.length;
    let want = -1;
    for (let c = 0; c < n && want < 0; c++) {
      let ok = true;
      for (let i = 0; i < n && ok; i++) {
        if (i === c) continue;
        if (knows[c][i] || !knows[i][c]) ok = false;
      }
      if (ok) want = c;
    }
    const got = frames[frames.length - 1].vars.celebrity;
    const g = got === 'none' ? -1 : got;
    if (g !== want) return `celebrity ${got}, expected ${want === -1 ? 'none' : want}`;
  },
};
