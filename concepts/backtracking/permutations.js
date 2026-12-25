// Permutations: fill the positions one at a time. For the current position, try every number not used yet, go
// deeper, then take the number back out and try the next one. Each path from the root to a leaf is one ordering,
// so n numbers give n x (n-1) x ... x 1 = n! orderings.
const fmt = s => (s.length ? s.join(' ') : '∅');

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: [1, 2, 3], size: [1, 4], range: [1, 9],
    presets: {
      'Single number': [9],
      'Two numbers': [4, 7],
      'Three numbers, six orders': [2, 5, 9],
    },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'visited', label: 'finished branch' },
    { cls: 'done', label: 'a finished ordering' },
  ],
  code: {
    cpp: `
void permute(const vector<int>& a, vector<bool>& used, vector<int>& cur, vector<vector<int>>& out) {  // @start
  if (cur.size() == a.size()) {                            // @leaf
    out.push_back(cur);                                    // @record
    return;
  }
  for (size_t j = 0; j < a.size(); j++) {                  // @loop
    if (used[j]) continue;                                 // @used
    used[j] = true;                                        // @pick
    cur.push_back(a[j]);
    permute(a, used, cur, out);
    cur.pop_back();                                        // @undo
    used[j] = false;
  }
}                                                          // @end`,
    py: `
def permute(a, used, cur, out):                            # @start
    if len(cur) == len(a):                                 # @leaf
        out.append(list(cur))                              # @record
        return
    for j in range(len(a)):                                # @loop
        if used[j]:                                        # @used
            continue
        used[j] = True                                     # @pick
        cur.append(a[j])
        permute(a, used, cur, out)
        cur.pop()                                          # @undo
        used[j] = False                                    # @end`,
    js: `
function permute(a, used, cur, out) {                      // @start
  if (cur.length === a.length) {                           // @leaf
    out.push([...cur]);                                    // @record
    return;
  }
  for (let j = 0; j < a.length; j++) {                     // @loop
    if (used[j]) continue;                                 // @used
    used[j] = true;                                        // @pick
    cur.push(a[j]);
    permute(a, used, cur, out);
    cur.pop();                                             // @undo
    used[j] = false;
  }
}                                                          // @end`,
  },
  *run(a) {
    const n = a.length;
    const nodes = [], found = [], elabel = {}, pathIds = [], visited = new Set(), choices = [], used = Array(n).fill(false);
    let nid = 0, rid = 0;
    const mk = label => { const node = { id: 'k' + nid++, label, children: [] }; nodes.push(node); return node; };
    const root = mk(fmt([]));
    const frame = (at, say, cur) => ({
      at, say,
      nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
      root: root.id,
      mark: { cur: pathIds.slice(), visited: [...visited], done: found.map(r => r.id) },
      edge: Object.fromEntries(Object.keys(elabel).map(k => [k, pathIds.includes(k.split('-')[1]) ? 'cur' : 'tree'])),
      elabel: { ...elabel },
      stack: choices.map(c => ({ id: c.id, label: c.label, cls: 'cur' })),
      lists: [{ title: `orderings found (${found.length} of ${[...Array(n)].reduce((p, _, i) => p * (i + 1), 1)})`, items: found.map(r => ({ id: r.id, label: r.label, cls: 'done' })) }],
      vars: { cur, placed: cur.length, found: found.length },
    });
    function* go(node, cur) {
      pathIds.push(node.id);
      if (cur.length === n) {
        found.push({ id: 'r' + rid++, label: fmt(cur) });
        yield frame('leaf', `Every position is filled: ${fmt(cur)} is one ordering. Record it.`, cur);
      } else {
        yield frame('start', `Choose a number for position ${cur.length + 1} from the ones not used yet.`, cur);
        const options = [];
        for (let j = 0; j < n; j++) {
          if (used[j]) continue;
          const child = mk(fmt([...cur, a[j]]));
          node.children.push(child.id);
          elabel[`${node.id}-${child.id}`] = String(a[j]);
          options.push({ j, child });
        }
        for (const { j, child } of options) {
          used[j] = true;
          choices.push({ id: 'p' + cur.length + '-' + j, label: `pick ${a[j]}` });
          yield frame('pick', `Put ${a[j]} in position ${cur.length + 1}.`, cur);
          yield* go(child, [...cur, a[j]]);
          choices.pop();
          used[j] = false;
          yield frame('undo', `Take ${a[j]} back out. Try the next unused number for this position.`, cur);
        }
        visited.add(node.id);
      }
      pathIds.pop();
    }
    yield* go(root, []);
    yield frame('end', `All ${found.length} orderings found. Each one uses every number exactly once.`, []);
  },
  test(a, frames) {
    const got = frames[frames.length - 1].lists[0].items.map(it => it.label).sort();
    const want = [];
    const perm = (rest, cur) => { if (!rest.length) { want.push(fmt(cur)); return; } rest.forEach((x, i) => perm(rest.filter((_, k) => k !== i), [...cur, x])); };
    perm(a, []);
    want.sort();
    if (JSON.stringify(got) !== JSON.stringify(want)) return `found ${got.length} orderings, expected ${want.length}`;
  },
};
