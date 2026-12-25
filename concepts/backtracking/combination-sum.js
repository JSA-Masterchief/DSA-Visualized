// Combination sum: list every combination of candidates that adds up to the target. A candidate may be used again and
// again. The decision tree has one branch per candidate at each node: take it and stay on the same candidate (so
// it can repeat), or move on. The remaining target shrinks with each take. Candidates are sorted, so once one is
// bigger than what is left, every later one is too: stop that loop. A node with remaining 0 is an answer.
const parse = text => {
  const [body, opt = ''] = text.split('|');
  const nums = [...new Set(body.split(',').map(s => s.trim()).filter(Boolean).map(Number))].sort((a, b) => a - b);
  if (!nums.length || nums.some(x => !Number.isInteger(x) || x < 1)) throw new Error('Use whole numbers from 1 up, separated by commas, like 2, 3, 6, 7.');
  if (nums.length > 5) throw new Error('Keep it to 5 candidates or fewer.');
  const tm = opt.match(/^\s*target\s+(\d+)\s*$/i);
  if (!tm) throw new Error('After the |, write target and the number, like | target 7');
  const target = Number(tm[1]);
  if (target < 1 || target > 15) throw new Error('Keep the target from 1 to 15.');
  return { nums, target };
};

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { nums: [2, 3, 6, 7], target: 7 },
    parse,
    format: v => v.nums.join(', ') + ' | target ' + v.target,
    random: (n, rnd) => {
      const pool = [2, 3, 4, 5, 6, 7, 8, 9];
      const picked = new Set();
      while (picked.size < rnd(2, 4)) picked.add(pool[rnd(0, pool.length - 1)]);
      return { nums: [...picked].sort((a, b) => a - b), target: rnd(5, 15) };
    },
    presets: {
      'Target cannot be reached': { nums: [3, 5], target: 4 },
      'One candidate, used again and again': { nums: [2], target: 8 },
      'Several routes to one target': { nums: [2, 3, 5], target: 8 },
    },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'visited', label: 'finished branch' },
    { cls: 'dim', label: 'dead end (no answer below)' },
    { cls: 'done', label: 'a combination that adds up to the target' },
  ],
  code: {
    cpp: `
void dfs(const vector<int>& c, int start, int rem, vector<int>& cur, vector<vector<int>>& out) {  // @start
  if (rem == 0) {                                          // @found
    out.push_back(cur);
    return;
  }
  for (int i = start; i < (int)c.size(); i++) {            // @try
    if (c[i] > rem) break;                                 // @prune
    cur.push_back(c[i]);                                   // @take
    dfs(c, i, rem - c[i], cur, out);                       // i again: the same candidate may repeat
    cur.pop_back();                                        // @undo
  }
}

vector<vector<int>> combinationSum(vector<int> c, int target) {
  sort(c.begin(), c.end());
  vector<vector<int>> out;
  vector<int> cur;
  dfs(c, 0, target, cur, out);
  return out;                                              // @done
}`,
    py: `
def dfs(c, start, rem, cur, out):                          # @start
    if rem == 0:                                           # @found
        out.append(list(cur))
        return
    for i in range(start, len(c)):                         # @try
        if c[i] > rem: break                               # @prune
        cur.append(c[i])                                   # @take
        dfs(c, i, rem - c[i], cur, out)                    # i again: the same candidate may repeat
        cur.pop()                                          # @undo

def combination_sum(c, target):
    out, cur = [], []
    dfs(sorted(c), 0, target, cur, out)
    return out                                             # @done`,
    js: `
function dfs(c, start, rem, cur, out) {                    // @start
  if (rem === 0) {                                         // @found
    out.push([...cur]);
    return;
  }
  for (let i = start; i < c.length; i++) {                 // @try
    if (c[i] > rem) break;                                 // @prune
    cur.push(c[i]);                                        // @take
    dfs(c, i, rem - c[i], cur, out);                       // i again: the same candidate may repeat
    cur.pop();                                             // @undo
  }
}

function combinationSum(c, target) {
  const out = [];
  dfs([...c].sort((a, b) => a - b), 0, target, [], out);
  return out;                                              // @done
}`,
  },
  *run({ nums, target }) {
    const c = [...nums].sort((a, b) => a - b);
    const fmt = s => (s.length ? `[${s.join(', ')}]` : '[ ]');
    const nodes = [], found = [], dead = new Set(), finished = new Set(), elabel = {}, pathIds = [];
    const parentOf = new Map();
    let nid = 0;
    const mk = (chosen, rem) => { const node = { id: 'k' + nid++, label: fmt(chosen), rem, children: [] }; nodes.push(node); return node; };
    const root = mk([], target);
    const frame = (at, say, chosen, rem) => {
      const done = new Set(found.map(r => r.nodeId));
      return {
        at, say,
        nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
        root: root.id,
        note: Object.fromEntries(nodes.map(x => [x.id, `${x.rem} left`])),
        mark: {
          cur: pathIds.slice(),
          visited: [...finished].filter(id => !done.has(id) && !dead.has(id)),
          dim: [...dead],
          done: [...done],
        },
        edge: Object.fromEntries(nodes.flatMap(x => x.children.map(c => [`${x.id}-${c}`, pathIds.includes(c) ? 'cur' : 'tree']))),
        elabel: { ...elabel },
        lists: [{ title: `combinations found (${found.length})`, items: found.map(r => ({ id: r.id, label: r.label, cls: 'done' })) }],
        vars: { target, remaining: rem, sum: chosen.reduce((a, b) => a + b, 0) },
      };
    };
    function* go(node, start, chosen, rem) {
      pathIds.push(node.id);
      if (rem === 0) {
        found.push({ id: 'r' + found.length, label: fmt(chosen), nodeId: node.id });
        yield frame('found', `${fmt(chosen)} adds up to ${target} exactly. Record it.`, chosen, rem);
      } else {
        yield frame('start', `${rem} still to reach. Try the candidates from ${c[start]} up.`, chosen, rem);
        for (let i = start; i < c.length; i++) {
          if (c[i] > rem) {
            yield frame('prune', `${c[i]} is more than the ${rem} left. The list is sorted, so the rest are too big as well: stop.`, chosen, rem);
            break;
          }
          const child = mk([...chosen, c[i]], rem - c[i]);
          node.children.push(child.id);
          parentOf.set(child.id, node.id);
          elabel[`${node.id}-${child.id}`] = `+${c[i]}`;
          yield frame('take', `Take ${c[i]}: ${rem} - ${c[i]} = ${rem - c[i]} left. ${c[i]} can be taken again, so stay on ${c[i]}.`, chosen, rem);
          yield* go(child, i, [...chosen, c[i]], rem - c[i]);
          finished.add(child.id);
          yield frame('undo', `Undo the ${c[i]}. Try the next candidate.`, chosen, rem);
        }
        if (!node.children.length) {
          dead.add(node.id);
          yield frame('try', `No candidate fits ${rem}, so this is a dead end.`, chosen, rem);
        }
      }
      pathIds.pop();
    }
    yield* go(root, 0, [], target);
    yield { ...frame('done', found.length ? `${found.length} combination${found.length === 1 ? '' : 's'} add up to ${target}.` : `No combination adds up to ${target}.`, [], 0), result: found.map(r => r.label) };
  },
  test({ nums, target }, frames) {
    const last = frames[frames.length - 1];
    const want = [];
    const rec = (i, rem, cur) => {
      if (rem === 0) { want.push(cur.join(',')); return; }
      if (i === nums.length) return;
      for (let k = 0; k * nums[i] <= rem; k++) rec(i + 1, rem - k * nums[i], [...cur, ...Array(k).fill(nums[i])]);
    };
    rec(0, target, []);
    const got = last.result.map(s => s.slice(1, -1).replace(/ /g, '')).sort();
    const sortedWant = want.sort();
    if (JSON.stringify(got) !== JSON.stringify(sortedWant)) return `found ${got.length} combinations, expected ${sortedWant.length}`;
  },
};
