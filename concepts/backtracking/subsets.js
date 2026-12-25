// Subsets: the decision tree has one level per number. At each level, skip the number or take it, go deeper, and
// when that branch is finished, undo the choice and try the other one. Every leaf is one subset, so 3 numbers give
// 2 x 2 x 2 = 8 leaves.
const fmt = s => (s.length ? `{${s.join(', ')}}` : '∅');

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [1, 2, 3], size: [1, 4], range: [1, 9],
    presets: {
      'Single number': [9],
      'Two numbers': [4, 7],
      'Four numbers (16 subsets)': [2, 4, 6, 8],
    },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'visited', label: 'finished branch' },
    { cls: 'done', label: 'a finished subset' },
  ],
  code: {
    cpp: `
void subsets(const vector<int>& a, int i, vector<int>& cur, vector<vector<int>>& out) {  // @start
  if (i == (int)a.size()) {                                // @leaf
    out.push_back(cur);                                    // @record
    return;
  }
  subsets(a, i + 1, cur, out);                             // @skip
  cur.push_back(a[i]);                                     // @take
  subsets(a, i + 1, cur, out);
  cur.pop_back();                                          // @undo
}                                                          // @end`,
    py: `
def subsets(a, i, cur, out):                               # @start
    if i == len(a):                                        # @leaf
        out.append(list(cur))                              # @record
        return
    subsets(a, i + 1, cur, out)                            # @skip
    cur.append(a[i])                                       # @take
    subsets(a, i + 1, cur, out)
    cur.pop()                                              # @undo, end`,
    js: `
function subsets(a, i, cur, out) {                         // @start
  if (i === a.length) {                                    // @leaf
    out.push([...cur]);                                    // @record
    return;
  }
  subsets(a, i + 1, cur, out);                             // @skip
  cur.push(a[i]);                                          // @take
  subsets(a, i + 1, cur, out);
  cur.pop();                                               // @undo
}                                                          // @end`,
  },
  *run(a) {
    const n = a.length;
    const nodes = [], found = [], elabel = {}, pathIds = [], visited = new Set(), choices = [];
    let nid = 0, rid = 0;
    const mk = chosen => { const node = { id: 'k' + nid++, label: fmt(chosen), children: [] }; nodes.push(node); return node; };
    const root = mk([]);
    const frame = (at, say, chosen) => ({
      at, say,
      nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
      root: root.id,
      mark: { cur: pathIds.slice(), visited: [...visited], done: found.map(r => r.id) },
      edge: Object.fromEntries(Object.keys(elabel).map(k => [k, pathIds.includes(k.split('-')[1]) ? 'cur' : 'tree'])),
      elabel: { ...elabel },
      stack: choices.map(c => ({ id: c.id, label: c.label, cls: 'cur' })),
      lists: [{ title: `subsets found (${found.length} of ${2 ** n})`, items: found.map(r => ({ id: r.id, label: r.label, cls: 'done' })) }],
      vars: { cur: chosen, found: found.length },
    });
    function* go(node, i, chosen) {
      pathIds.push(node.id);
      if (i === n) {
        const r = { id: 'r' + rid++, label: fmt(chosen) };
        found.push(r);
        yield frame('leaf', `All ${n} decided: ${fmt(chosen)} is one subset. Record it.`, chosen);
      } else {
        yield frame('start', i === 0 ? `Start with the empty subset. Decide ${a[i]}: skip it or take it?` : `Decide ${a[i]}: skip it or take it?`, chosen);
        const skip = mk(chosen), take = mk([...chosen, a[i]]);
        node.children.push(skip.id, take.id);
        elabel[`${node.id}-${skip.id}`] = `skip ${a[i]}`;
        elabel[`${node.id}-${take.id}`] = `take ${a[i]}`;
        choices.push({ id: 'c' + i + 's', label: `skip ${a[i]}` });
        yield frame('skip', `Skip ${a[i]} first: the subset stays ${fmt(chosen)}.`, chosen);
        yield* go(skip, i + 1, chosen);
        choices.pop();
        yield frame('take', `Skip branch finished. Now take ${a[i]}.`, chosen);
        choices.push({ id: 'c' + i + 't', label: `take ${a[i]}` });
        yield* go(take, i + 1, [...chosen, a[i]]);
        choices.pop();
        visited.add(node.id);
        yield frame('undo', `Both choices for ${a[i]} are done, so return to the level above.`, chosen);
      }
      pathIds.pop();
    }
    yield* go(root, 0, []);
    yield frame('end', `All ${found.length} subsets found: every number is either in or out.`, []);
  },
  test(a, frames) {
    const got = frames[frames.length - 1].lists[0].items.map(it => it.label).sort();
    const want = [];
    for (let m = 0; m < 1 << a.length; m++) want.push(fmt(a.filter((_, i) => (m >> i) & 1)));
    want.sort();
    if (JSON.stringify(got) !== JSON.stringify(want)) return `found ${got.length} subsets, expected ${want.length}`;
  },
};
