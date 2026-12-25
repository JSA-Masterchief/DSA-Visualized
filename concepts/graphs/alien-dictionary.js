// Alien dictionary: the words of an unknown language are sorted, so each pair of neighbouring words says something about
// the letter order. The first position where two neighbours differ gives one arrow: the letter of the earlier word comes
// before the letter of the later one. Put the letters and arrows in a graph, then topologically sort it. If the arrows
// form a cycle, or a word is a longer word before its own prefix, the dictionary cannot be sorted in any alphabet.
const DEFAULT = ['wrt', 'wrf', 'er', 'ett', 'rftt'];
const cmpWord = (rank) => (a, b) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return rank[a[i]] - rank[b[i]];
  return a.length - b.length;
};
export default {
  viz: 'graph',
  input: {
    kind: 'text', value: DEFAULT,
    // lowercase words separated by spaces or commas, in the order they appear in the dictionary
    parse(t) {
      const words = t.split(/[\s,]+/).filter(Boolean);
      if (!words.length) throw new Error('Type the words in dictionary order, separated by spaces, like wrt wrf er ett rftt.');
      if (words.some(w => !/^[a-z]+$/.test(w))) throw new Error('Use lowercase letters only (a to z).');
      return words;
    },
    format: v => v.join(' '),
    random: (n, rnd) => {
      // pick a hidden alphabet, write random words, and sort them by that alphabet: a valid dictionary
      const pool = 'abcdefghijklmnopqrstuvwxyz'.split('');
      for (let i = pool.length - 1; i > 0; i--) { const j = rnd(0, i); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const letters = pool.slice(0, rnd(4, 6));
      const rank = Object.fromEntries(letters.map((c, i) => [c, i]));
      const words = new Set(), want = rnd(4, 6);
      while (words.size < want) words.add(Array.from({ length: rnd(1, 3) }, () => letters[rnd(0, letters.length - 1)]).join(''));
      return [...words].sort(cmpWord(rank));
    },
    presets: {
      'Classic: the order is w e r t f': DEFAULT,
      'Contradiction: z before x, and x before z': ['z', 'x', 'z'],
      'A longer word before its own prefix': ['abc', 'ab'],
      'Letters no word compares stay free': ['abc', 'abd'],
    } },
  legend: [{ cls: 'cmp', label: 'the two letters being compared' }, { cls: 'cur', label: 'the pair of words being compared' },
    { cls: 'tree', label: 'arrow found: this letter comes first' }, { cls: 'frontier', label: 'in the queue (nothing before it)' },
    { cls: 'done', label: 'placed in the order' }, { cls: 'bad', label: 'stuck in a cycle' }],
  code: {
    cpp: `
string alienOrder(vector<string>& words) {
  map<char, set<char>> adj;                                   // @init
  map<char, int> indeg;
  for (auto& w : words) for (char c : w) { adj[c]; indeg[c] = 0; }
  for (size_t i = 0; i + 1 < words.size(); i++) {             // @pairs
    const string &a = words[i], &b = words[i + 1];
    size_t j = 0, m = min(a.size(), b.size());
    while (j < m && a[j] == b[j]) j++;
    if (j == m) {                                             // @prefix
      if (a.size() > b.size()) return "";                     // longer word before its own prefix
      continue;
    }
    if (adj[a[j]].insert(b[j]).second) indeg[b[j]]++;         // @edge
  }
  queue<char> q;
  for (auto& [c, d] : indeg) if (d == 0) q.push(c);           // @ready
  string order;
  while (!q.empty()) {                                        // @topo
    char c = q.front(); q.pop();
    order += c;                                               // @order
    for (char nx : adj[c])                                    // @remove
      if (--indeg[nx] == 0) q.push(nx);
  }
  return order.size() == indeg.size() ? order : "";           // @end
}`,
    py: `
from collections import defaultdict, deque

def alien_order(words):
    adj = defaultdict(set)                                    # @init
    indeg = {c: 0 for c in set("".join(words))}
    for i in range(len(words) - 1):                           # @pairs
        a, b = words[i], words[i + 1]
        m = min(len(a), len(b))
        j = 0
        while j < m and a[j] == b[j]:
            j += 1
        if j == m:                                            # @prefix
            if len(a) > len(b):
                return ""                                     # longer word before its own prefix
            continue
        if b[j] not in adj[a[j]]:                             # @edge
            adj[a[j]].add(b[j])
            indeg[b[j]] += 1
    q = deque(sorted(c for c in indeg if indeg[c] == 0))      # @ready
    order = []
    while q:                                                  # @topo
        c = q.popleft()
        order.append(c)                                       # @order
        for nx in sorted(adj[c]):                             # @remove
            indeg[nx] -= 1
            if indeg[nx] == 0:
                q.append(nx)
    return "".join(order) if len(order) == len(indeg) else "" # @end`,
    js: `
function alienOrder(words) {
  const adj = new Map(), indeg = new Map();                   // @init
  for (const c of words.join('')) if (!adj.has(c)) { adj.set(c, new Set()); indeg.set(c, 0); }
  for (let i = 0; i + 1 < words.length; i++) {                // @pairs
    const a = words[i], b = words[i + 1], m = Math.min(a.length, b.length);
    let j = 0;
    while (j < m && a[j] === b[j]) j++;
    if (j === m) {                                            // @prefix
      if (a.length > b.length) return '';                     // longer word before its own prefix
      continue;
    }
    if (!adj.get(a[j]).has(b[j])) {                           // @edge
      adj.get(a[j]).add(b[j]);
      indeg.set(b[j], indeg.get(b[j]) + 1);
    }
  }
  const q = [...indeg.keys()].filter(c => indeg.get(c) === 0).sort(); // @ready
  const order = [];
  for (let i = 0; i < q.length; i++) {                        // @topo
    const c = q[i];
    order.push(c);                                            // @order
    for (const nx of [...adj.get(c)].sort()) {                // @remove
      indeg.set(nx, indeg.get(nx) - 1);
      if (indeg.get(nx) === 0) q.push(nx);
    }
  }
  return order.length === indeg.size ? order.join('') : '';   // @end
}`,
  },
  *run(words) {
    const letters = [...new Set(words.join(''))].sort();
    const n = letters.length, R = 90 + n * 14;
    const pos = letters.map((id, k) => ({
      id, x: Math.round(R * Math.cos(2 * Math.PI * k / n - Math.PI / 2)), y: Math.round(R * Math.sin(2 * Math.PI * k / n - Math.PI / 2)),
    }));
    const known = new Set(), edges = [], indeg = Object.fromEntries(letters.map(c => [c, 0]));
    const order = [], q = [];
    let phase = 'compare', cur = null, pair = [], cmp = [], hi = null, bad = [];
    const f = (at, say, extra = {}) => {
      const node = {}, ed = {};
      for (const c of cmp) node[c] = 'cmp';
      if (phase === 'topo') {
        for (const c of q) node[c] = 'frontier';
        for (const c of order) node[c] = 'done';
      }
      for (const c of bad) node[c] = 'bad';
      if (cur) node[cur] = 'cur';
      for (const [a, b] of edges) ed[`${a}-${b}`] = bad.includes(a) && bad.includes(b) ? 'bad' : order.includes(a) ? 'dim' : 'tree';
      if (hi) ed[`${hi[0]}-${hi[1]}`] = 'relax';
      return {
        at, say, node, edge: ed, hideWeights: true,
        graph: { nodes: pos, edges: edges.map(([a, b]) => [a, b, 1]), directed: true },
        label: phase === 'compare' ? {} : Object.fromEntries(letters.map(c => [c, `in: ${indeg[c]}`])),
        lists: [
          { title: 'words in dictionary order', items: words.map((w, i) => ({ id: 'w' + i, label: w, cls: pair.includes(i) ? 'cur' : '' })) },
          ...(phase === 'topo' ? [{ title: 'letter order so far', items: order.map(c => ({ id: c, label: c, cls: 'done' })) }] : []),
        ],
        vars: { arrows: edges.length, placed: order.length, pair: pair.length ? `${words[pair[0]]} / ${words[pair[1]]}` : '-' },
        ...extra,
      };
    };
    yield f('init', 'Compare each pair of neighbouring words. The first letter where they differ says one order: the earlier word\'s letter comes first.');
    for (let i = 0; i + 1 < words.length; i++) {
      const a = words[i], b = words[i + 1], m = Math.min(a.length, b.length);
      pair = [i, i + 1];
      let j = 0;
      while (j < m && a[j] === b[j]) j++;
      if (j === m) {
        if (a.length > b.length) {
          yield f('prefix', `${a} comes before ${b}, but ${b} is a prefix of ${a}. No alphabet can sort that, so there is no answer.`);
          yield f('end', 'No valid order exists, so the answer is empty.', { answer: null });
          return;
        }
        yield f('pairs', `${a} and ${b} agree up to the end of ${a}: this pair gives no arrow.`);
        continue;
      }
      cmp = [a[j], b[j]];
      yield f('pairs', `${a} and ${b} first differ at position ${j + 1}: ${a[j]} and ${b[j]}. So ${a[j]} comes before ${b[j]}.`);
      cmp = [];
      if (!known.has(`${a[j]}-${b[j]}`)) {
        known.add(`${a[j]}-${b[j]}`); edges.push([a[j], b[j]]); indeg[b[j]]++; hi = [a[j], b[j]];
        yield f('edge', `Add the arrow ${a[j]} → ${b[j]} to the graph.`);
        hi = null;
      }
    }
    pair = [];
    // phase 2: topological sort of the letters (Kahn's algorithm)
    phase = 'topo';
    for (const c of letters) if (indeg[c] === 0) q.push(c);
    yield f('ready', `Queue the letters with no arrows into them: ${q.join(', ') || 'none'}.`);
    while (q.length) {
      const c = q.shift();
      cur = c;
      yield f('topo', `Take ${c} from the front of the queue.`);
      order.push(c);
      yield f('order', `${c} is placed at position ${order.length}.`);
      for (const nx of edges.filter(([a]) => a === c).map(([, b]) => b).sort()) {
        indeg[nx]--; hi = [c, nx];
        yield f('remove', `Remove the arrow ${c} → ${nx}: ${nx} has ${indeg[nx]} arrow${indeg[nx] === 1 ? '' : 's'} left into it.`);
        hi = null;
        if (indeg[nx] === 0) { q.push(nx); yield f('remove', `${nx} has no arrows left: queue it.`); }
      }
      cur = null;
    }
    if (order.length < letters.length) {
      bad = letters.filter(c => !order.includes(c));
      yield f('end', `${bad.join(', ')} wait on each other in a cycle, so no order exists. The answer is empty.`, { answer: null });
    } else {
      yield f('end', `Order found: ${order.join('')}. Every arrow points from an earlier letter to a later one.`, { answer: order.join('') });
    }
  },
  test(words, frames) {
    // brute force: try every order of the letters, and check each neighbouring pair of words against it
    const letters = [...new Set(words.join(''))];
    const valid = order => {
      const rank = {}; order.forEach((c, i) => { rank[c] = i; });
      for (let i = 0; i + 1 < words.length; i++) {
        const a = words[i], b = words[i + 1], m = Math.min(a.length, b.length);
        let j = 0;
        while (j < m && a[j] === b[j]) j++;
        if (j === m) { if (a.length > b.length) return false; continue; }
        if (rank[a[j]] > rank[b[j]]) return false;
      }
      return true;
    };
    const ans = frames[frames.length - 1].answer;
    if (ans) {
      if (ans.length !== letters.length || [...ans].sort().join('') !== [...letters].sort().join('')) return `answer ${ans} does not use each letter once`;
      if (!valid([...ans])) return `answer ${ans} breaks a pair of words`;
      return;
    }
    if (letters.length > 7) return;
    const perms = arr => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map(p => [x, ...p]));
    if (perms(letters).some(valid)) return 'the answer was empty, but a valid order exists';
  },
};
