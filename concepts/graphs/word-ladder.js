// Word ladder: change one letter at a time to turn the begin word into the end word, using only words from the list.
// Read the list as a graph: every word is a node, and two words are joined when they differ in exactly one letter.
// A BFS from the begin word then finds the fewest steps, because the first time it reaches a word is along a shortest
// ladder. Each word's level (L1 is the begin word) is the length of the ladder that reaches it.
const DEFAULT = { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] };
const oneApart = (a, b) => {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d === 1;
};
const diffAt = (a, b) => [...a].findIndex((c, i) => c !== b[i]);
export default {
  viz: 'graph',
  input: {
    kind: 'text', value: DEFAULT,
    // begin and end words, then | and the word list: hit cog | hot dot dog lot log cog
    parse(t) {
      if (!t.includes('|')) throw new Error('Write the begin and end words, then |, then the word list: hit cog | hot dot dog lot log cog');
      const [head, body] = t.split('|');
      const hw = head.trim().split(/[\s,]+/).filter(Boolean);
      if (hw.length !== 2) throw new Error('Before the | write exactly two words: the begin word and the end word.');
      const words = [...new Set(body.trim().split(/[\s,]+/).filter(Boolean))];
      const all = [...hw, ...words];
      if (all.some(w => !/^[a-z]+$/.test(w))) throw new Error('Use lowercase letters only (a to z).');
      if (all.some(w => w.length !== hw[0].length)) throw new Error('Every word needs the same length.');
      return { begin: hw[0], end: hw[1], words };
    },
    format: v => `${v.begin} ${v.end} | ${v.words.join(' ')}`,
    random: (n, rnd) => {
      // three-letter words over a, b and c: dense enough that most words have a neighbour
      const all = [];
      for (const a of 'abc') for (const b of 'abc') for (const c of 'abc') all.push(a + b + c);
      const pick = all.sort(() => Math.random() - 0.5).slice(0, rnd(7, 10));
      return { begin: pick[0], end: pick[rnd(1, pick.length - 1)], words: pick.slice(1) };
    },
    presets: {
      'The classic example: 5 steps': DEFAULT,
      'The end word is not in the list: 0': { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log'] },
      'An island no ladder reaches: 0': { begin: 'abc', end: 'xyz', words: ['abd', 'aed', 'bed', 'xyz'] },
      'One step apart: 2 words': { begin: 'hit', end: 'hot', words: ['hot'] },
    } },
  legend: [{ cls: 'cur', label: 'taken from the queue' }, { cls: 'frontier', label: 'in the queue' }, { cls: 'done', label: 'processed' },
    { cls: 'relax', label: 'one-letter neighbour being checked' }, { cls: 'tree', label: 'how each word was reached' }, { cls: 'path', label: 'the ladder' }],
  code: {
    cpp: `
int ladderLength(const string& begin, const string& end, const vector<string>& wordList) {
  unordered_set<string> dict(wordList.begin(), wordList.end());     // @init
  if (!dict.count(end)) return 0;                                   // @nodict
  unordered_map<string, int> level{{begin, 1}};                     // @start
  queue<string> q;
  q.push(begin);
  while (!q.empty()) {                                              // @loop
    string w = q.front(); q.pop();                                  // @pop
    if (w == end) return level[w];                                  // @goal
    for (int i = 0; i < (int)w.size(); i++) {                       // @edge
      string nw = w;
      for (char c = 'a'; c <= 'z'; c++) {                           // @try
        nw[i] = c;
        if (dict.count(nw) && !level.count(nw)) {                   // @new
          level[nw] = level[w] + 1;
          q.push(nw);
        }
      }
    }
  }
  return 0;                                                         // @end
}`,
    py: `
from collections import deque
from string import ascii_lowercase

def ladder_length(begin, end, word_list):
    words = set(word_list)                                          # @init
    if end not in words:                                            # @nodict
        return 0
    level = {begin: 1}                                              # @start
    q = deque([begin])
    while q:                                                        # @loop
        w = q.popleft()                                             # @pop
        if w == end:                                                # @goal
            return level[w]
        for i in range(len(w)):                                     # @edge
            for c in ascii_lowercase:                               # @try
                nw = w[:i] + c + w[i + 1:]
                if nw in words and nw not in level:                 # @new
                    level[nw] = level[w] + 1
                    q.append(nw)
    return 0                                                        # @end`,
    js: `
function ladderLength(begin, end, wordList) {
  const words = new Set(wordList);                                  // @init
  if (!words.has(end)) return 0;                                    // @nodict
  const level = new Map([[begin, 1]]);                              // @start
  const q = [begin];
  for (let i = 0; i < q.length; i++) {                              // @loop
    const w = q[i];                                                 // @pop
    if (w === end) return level.get(w);                             // @goal
    for (let k = 0; k < w.length; k++) {                            // @edge
      for (const c of 'abcdefghijklmnopqrstuvwxyz') {               // @try
        const nw = w.slice(0, k) + c + w.slice(k + 1);
        if (words.has(nw) && !level.has(nw)) {                      // @new
          level.set(nw, level.get(w) + 1);
          q.push(nw);
        }
      }
    }
  }
  return 0;                                                         // @end
}`,
  },
  *run({ begin, end, words }) {
    // nodes: the begin word, then the list. Edges join words one letter apart.
    const names = [...new Set([begin, ...words])], n = names.length;
    const R = 150 + n * 8;
    const pos = names.map((id, k) => ({
      id, x: Math.round(R * Math.cos(2 * Math.PI * k / n - Math.PI / 2)), y: Math.round(R * Math.sin(2 * Math.PI * k / n - Math.PI / 2)),
    }));
    const adj = new Map(names.map(w => [w, []])), edges = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (!oneApart(names[i], names[j])) continue;
      adj.get(names[i]).push(names[j]); adj.get(names[j]).push(names[i]);
      edges.push([names[i], names[j], 1]);
    }
    const level = new Map([[begin, 1]]), parent = new Map(), done = new Set(), queue = [begin];
    let cur = null, look = null;
    const f = (at, say, extra = {}) => {
      const path = extra.path || null;
      const node = {}, ed = {}, label = {};
      for (const w of queue) node[w] = 'frontier';
      for (const w of done) node[w] = 'done';
      for (const [w, p] of parent) ed[`${p}-${w}`] = 'tree';
      for (const [w, l] of level) label[w] = `L${l}`;
      if (look) ed[`${look[0]}-${look[1]}`] = 'relax';
      if (cur) node[cur] = 'cur';
      if (path) {
        for (const w of path) node[w] = 'path';
        for (let i = 1; i < path.length; i++) ed[`${path[i - 1]}-${path[i]}`] = 'path';
      }
      return {
        at, say, node, edge: ed, label, hideWeights: true,
        graph: { nodes: pos, edges, directed: false },
        lists: [
          { title: 'queue (front on the left)', items: queue.map(w => ({ id: w, label: w, cls: 'frontier' })) },
          ...(path ? [{ title: 'the ladder', items: path.map((w, i) => ({ id: 'L' + i, label: w, cls: 'path' })) }] : []),
        ],
        vars: { u: cur ?? '-', level: cur ? level.get(cur) : '-', queued: queue.length },
        ...(path ? { path } : {}),
        ...(extra.answer !== undefined ? { answer: extra.answer } : {}),
      };
    };
    yield f('init', `Start at ${begin}: it is word 1 of the ladder. Words that differ in one letter are joined.`);
    let found = false;
    for (let i = 0; i < queue.length; i++) {
      const u = queue[i]; cur = u;
      if (u === end) {
        found = true;
        yield f('goal', `${u} is the end word. It is word ${level.get(u)} of the ladder.`);
        break;
      }
      yield f('pop', `Take ${u} from the front of the queue. It is word ${level.get(u)}.`);
      for (const v of adj.get(u)) {
        look = [u, v];
        if (level.has(v)) {
          yield f('new', `${v} is already word ${level.get(v)}. Skip it.`);
          continue;
        }
        level.set(v, level.get(u) + 1); parent.set(v, u); queue.push(v);
        const p = diffAt(u, v);
        yield f('new', `${v} differs from ${u} at position ${p + 1} (${u[p]} becomes ${v[p]}) and is new: word ${level.get(v)}.`);
      }
      look = null; done.add(u); cur = null;
    }
    look = null; cur = null;
    if (found) {
      const path = [];
      for (let w = end; w !== undefined; w = parent.get(w)) path.unshift(w);
      yield f('end', `The ladder has ${path.length} word${path.length === 1 ? '' : 's'}: ${path.join(' → ')}.`, { path, answer: path.length });
    } else {
      yield f('end', `${end} cannot be reached from ${begin}, so there is no ladder. The answer is 0.`, { answer: 0 });
    }
  },
  test({ begin, end, words }, frames) {
    // brute force: a BFS over the same one-letter graph, written from scratch
    const set = new Set([begin, ...words]);
    const dist = new Map([[begin, 1]]), q = [begin];
    for (let i = 0; i < q.length; i++) {
      for (const v of set) if (!dist.has(v) && oneApart(q[i], v)) { dist.set(v, dist.get(q[i]) + 1); q.push(v); }
    }
    const want = dist.has(end) ? dist.get(end) : 0;
    const last = frames[frames.length - 1];
    if (last.answer !== want) return `ladder length: expected ${want}, got ${last.answer}`;
    if (want === 0) return;
    const p = last.path;
    if (p.length !== want) return `path has ${p.length} words, expected ${want}`;
    if (p[0] !== begin || p[p.length - 1] !== end) return 'path does not run from the begin word to the end word';
    for (let i = 1; i < p.length; i++) {
      if (!set.has(p[i]) || !oneApart(p[i - 1], p[i])) return `bad step ${p[i - 1]} → ${p[i]}`;
    }
  },
};
