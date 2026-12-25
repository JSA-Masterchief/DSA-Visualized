// Union-find (disjoint set union): keep a forest where each tree is one set and its root names the set. Two
// speed-ups keep the trees shallow. Union by rank hangs the shorter tree under the taller one. Path compression
// makes every node on a find's path point straight at the root, so later finds are one step.
const DEFAULT = {
  n: 8,
  ops: [['u', 0, 1], ['u', 2, 3], ['u', 0, 2], ['u', 4, 5], ['u', 6, 7], ['u', 4, 6], ['u', 0, 4], ['f', 3], ['f', 7]],
};
export default {
  viz: 'tree',
  input: {
    kind: 'array', value: DEFAULT, // the kind is only a label here: parse, format and random are our own
    parse(t) {
      const [head, body = ''] = t.split('|');
      const n = Number(head.trim());
      if (!Number.isInteger(n) || n < 2 || n > 12) throw new Error('Start with how many elements there are (2 to 12), then | and the operations. Example: 6 | 0-1, 2-3, ? 0');
      const ops = [];
      for (const part of body.split(',').map(s => s.trim()).filter(Boolean)) {
        let m = part.match(/^\?\s*(\d+)$/);
        if (m && +m[1] < n) { ops.push(['f', +m[1]]); continue; }
        m = part.match(/^(\d+)\s*-\s*(\d+)$/);
        if (m && +m[1] < n && +m[2] < n) { ops.push(['u', +m[1], +m[2]]); continue; }
        throw new Error(`Could not read "${part}". Join two elements with 2-3, or find the set of an element with ? 3 (elements are 0 to ${n - 1}).`);
      }
      if (!ops.length) throw new Error('Add at least one operation, like 0-1 or ? 0.');
      return { n, ops };
    },
    format: v => `${v.n} | ` + v.ops.map(o => (o[0] === 'u' ? `${o[1]}-${o[2]}` : `? ${o[1]}`)).join(', '),
    random: (n, rnd) => {
      const els = Math.max(5, Math.min(10, n));
      const ops = [];
      for (let k = 0; k < els; k++) {
        if (Math.random() < 0.7) {
          const a = rnd(0, els - 1);
          let b = rnd(0, els - 1);
          while (b === a) b = rnd(0, els - 1);
          ops.push(['u', a, b]);
        } else ops.push(['f', rnd(0, els - 1)]);
      }
      return { n: els, ops };
    },
    presets: {
      'Path compression: a deep node is flattened': DEFAULT,
      'Two joins that are already done': { n: 5, ops: [['u', 0, 1], ['u', 1, 2], ['u', 0, 2], ['u', 3, 4], ['u', 2, 3], ['u', 1, 4]] },
      'Finds only, nothing joined yet': { n: 4, ops: [['f', 2], ['f', 0]] },
    },
  },
  legend: [{ cls: 'cur', label: 'element or root being used' }, { cls: 'cmp', label: 'roots of the two sets' }, { cls: 'frontier', label: 'on the path to the root' }, { cls: 'relax', label: 'parent just changed' }],
  code: {
    cpp: `
struct DSU {
  vector<int> parent, rank;
  DSU(int n) : parent(n), rank(n, 0) {
    iota(parent.begin(), parent.end(), 0);            // @init
  }
  int find(int x) {                                   // @find
    if (parent[x] != x)
      parent[x] = find(parent[x]);                    // @compress
    return parent[x];                                 // @root
  }
  void unite(int a, int b) {                          // @union
    int ra = find(a), rb = find(b);
    if (ra == rb) return;                             // @same
    if (rank[ra] < rank[rb]) swap(ra, rb);            // @rank
    parent[rb] = ra;                                  // @link
    if (rank[ra] == rank[rb]) rank[ra]++;             // @grow
  }
};                                                // @end`,
    py: `
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))                  # @init
        self.rank = [0] * n

    def find(self, x):                                # @find
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # @compress
        return self.parent[x]                         # @root

    def union(self, a, b):                            # @union
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return                                    # @same
        if self.rank[ra] < self.rank[rb]:             # @rank
            ra, rb = rb, ra
        self.parent[rb] = ra                          # @link
        if self.rank[ra] == self.rank[rb]:            # @grow
            self.rank[ra] += 1                          # @end`,
    js: `
class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i); // @init
    this.rank = Array(n).fill(0);
  }
  find(x) {                                           // @find
    if (this.parent[x] !== x)
      this.parent[x] = this.find(this.parent[x]);     // @compress
    return this.parent[x];                            // @root
  }
  union(a, b) {                                       // @union
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return;                            // @same
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra]; // @rank
    this.parent[rb] = ra;                             // @link
    if (this.rank[ra] === this.rank[rb]) this.rank[ra]++; // @grow
  }
}                                                 // @end`,
  },
  *run({ n, ops }) {
    const parent = Array.from({ length: n }, (_, i) => i), rank = Array(n).fill(0);
    let done = 0;
    const frame = (at, say, { cur = [], cmp = [], path = [], relax = null } = {}) => {
      const nodes = Array.from({ length: n }, (_, i) => ({
        id: i, label: i, children: Array.from({ length: n }, (_, c) => c).filter(c => c !== i && parent[c] === i),
      }));
      const roots = Array.from({ length: n }, (_, i) => i).filter(i => parent[i] === i);
      const edge = {}, note = {};
      for (let c = 0; c < n; c++) if (parent[c] !== c) edge[`${parent[c]}-${c}`] = 'tree';
      if (relax) edge[`${relax[0]}-${relax[1]}`] = 'relax';
      for (const r of roots) note[r] = `rank ${rank[r]}`;
      return {
        at, say, nodes, roots, edge, note,
        mark: { cur, cmp, frontier: path },
        arr: { label: 'parent', cells: [...parent], mark: { cur, cmp, relax: relax ? [relax[1]] : [] } },
        vars: { sets: roots.length, operations: `${done}/${ops.length}` },
      };
    };
    // climb to the root, then point every node on the way straight at it (path compression)
    function* find(x, why) {
      yield frame('find', `${why}: climb the parent pointers from ${x}.`, { cur: [x] });
      const path = []; let r = x;
      while (parent[r] !== r) { path.push(r); r = parent[r]; }
      yield frame('root', `The root of ${x} is ${r}${path.length ? `, ${path.length} step${path.length > 1 ? 's' : ''} up` : ' (it is a root already)'}.`, { cur: [r], path });
      for (const p of path) {
        if (parent[p] === r) continue;
        parent[p] = r;
        yield frame('compress', `Path compression: ${p} now points straight at the root ${r}.`, { cur: [r], path, relax: [r, p] });
      }
      return r;
    }
    for (const op of ops) {
      if (op[0] === 'f') {
        yield* find(op[1], `Find ${op[1]}`);
        done++;
        continue;
      }
      const [, a, b] = op;
      const ra = yield* find(a, `Union ${a} and ${b}: first find ${a}`);
      const rb = yield* find(b, `Union ${a} and ${b}: now find ${b}`);
      if (ra === rb) {
        yield frame('same', `${a} and ${b} already share the root ${ra}: they are in the same set. Nothing to join.`, { cur: [a, b], cmp: [ra] });
      } else {
        let child = rb, top = ra;
        if (rank[ra] < rank[rb]) [child, top] = [ra, rb];
        const equal = rank[ra] === rank[rb];
        yield frame('rank', equal
          ? `Equal ranks (${rank[ra]}): either root can be the top. Use ${top}.`
          : `Rank ${rank[top]} beats rank ${rank[child]}: the shorter tree goes under the taller one.`,
          { cur: [top], cmp: [child] });
        parent[child] = top;
        if (equal) rank[top]++;
        yield frame('link', `${child} now points at ${top}${equal ? `, and ${top}'s rank grows to ${rank[top]}` : ''}.`, { cur: [top], cmp: [child], relax: [top, child] });
      }
      done++;
    }
    const roots = [...new Set(Array.from({ length: n }, (_, i) => i).map(i => { let x = i; while (parent[x] !== x) x = parent[x]; return x; }))];
    yield frame('end', `${roots.length} set${roots.length > 1 ? 's' : ''} left, each named by its root: ${roots.join(', ')}.`);
  },
  test({ n, ops }, frames) {
    // brute force: label each element with its component by plain relabelling
    const comp = Array.from({ length: n }, (_, i) => i);
    const cf = x => { while (comp[x] !== x) x = comp[x]; return x; };
    for (const op of ops) if (op[0] === 'u') { const a = cf(op[1]), b = cf(op[2]); if (a !== b) comp[a] = b; }
    const par = frames[frames.length - 1].arr.cells;
    const root = x => { for (let s = 0; s <= n; s++) { if (par[x] === x) return x; x = par[x]; } return null; };
    for (let x = 0; x < n; x++) if (root(x) === null) return `element ${x} is in a loop of parent pointers`;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
      const same = cf(x) === cf(y);
      if (same !== (root(x) === root(y))) return `${x} and ${y}: expected ${same ? 'the same' : 'different'} sets`;
    }
  },
};
