// Distinct substrings with a suffix trie. Insert every suffix of the text into one trie. Each trie node stands for
// a distinct prefix of some suffix, and every substring of the text is a prefix of some suffix, so the nodes made
// (not counting the root) are exactly the distinct substrings. A letter that is already on the path walks down an
// existing node and adds nothing: that substring was seen before.
// Node ids are the prefix they spell, so each node is one substring and keeps its id.
const ROOT = '^';
const idOf = p => ROOT + p;
const labelOf = p => (p === '' ? 'root' : p);

export default {
  viz: 'tree',
  input: {
    kind: 'text', value: 'banana', maxLen: 12,
    random: (n, rnd) => {
      const L = 'abc', len = rnd(3, 7);
      return Array.from({ length: len }, () => L[rnd(0, L.length - 1)]).join('');
    },
    presets: {
      'Repeated letters: few new substrings': 'aaaa',
      'No repeats: every substring is new': 'abcd',
      'A repeated pattern: abab': 'abab',
    },
  },
  legend: [
    { cls: 'cur', label: 'where the walk is' }, { cls: 'cmp', label: 'letters already read' },
    { cls: 'done', label: 'new substring (counted)' },
  ],
  code: {
    cpp: `
#include <string>
#include <unordered_map>
using namespace std;

struct Trie { unordered_map<char, Trie*> kids; };

int countDistinct(const string& s) {
  Trie* root = new Trie();
  int nodes = 0;                                          // @start
  for (size_t i = 0; i < s.size(); i++) {                 // @suffix
    Trie* cur = root;
    for (size_t j = i; j < s.size(); j++) {
      char c = s[j];
      if (!cur->kids.count(c)) {
        cur->kids[c] = new Trie();
        nodes++;                                          // @create
      }
      cur = cur->kids[c];                                 // @step
    }
  }
  return nodes;                                           // @result
}`,
    py: `
class Trie:
    def __init__(self):
        self.kids = {}

def count_distinct(s):
    root = Trie()
    nodes = 0                                             # @start
    for i in range(len(s)):                               # @suffix
        cur = root
        for c in s[i:]:
            if c not in cur.kids:
                cur.kids[c] = Trie()
                nodes += 1                                # @create
            cur = cur.kids[c]                             # @step
    return nodes                                          # @result`,
    js: `
class Trie {
  constructor() { this.kids = new Map(); }
}

function countDistinct(s) {
  const root = new Trie();
  let nodes = 0;                                          // @start
  for (let i = 0; i < s.length; i++) {                    // @suffix
    let cur = root;
    for (const c of s.slice(i)) {
      if (!cur.kids.has(c)) {
        cur.kids.set(c, new Trie());
        nodes++;                                          // @create
      }
      cur = cur.kids.get(c);                              // @step
    }
  }
  return nodes;                                           // @result
}`,
  },
  *run(text) {
    const T = new Map([['', { kids: {} }]]);     // prefix -> { kids: { letter: prefix } }
    const suffixes = [...text].map((_, i) => text.slice(i));
    const made = new Set();                      // ids of nodes created so far (substrings counted)
    let created = 0;
    const snap = (at, say, o = {}) => {
      const nodes = [...T].map(([p, n]) => ({ id: idOf(p), label: labelOf(p), children: Object.keys(n.kids).sort().map(c => idOf(n.kids[c])) }));
      const elabel = {}, edge = {};
      for (const [p, n] of T) for (const [c, q] of Object.entries(n.kids)) elabel[`${idOf(p)}-${idOf(q)}`] = c;
      const path = o.path || [];
      for (let k = 0; k + 1 < path.length; k++) edge[`${idOf(path[k])}-${idOf(path[k + 1])}`] = 'cur';
      const cur = o.cur !== undefined ? idOf(o.cur) : null;
      return {
        at, say, root: idOf(''), nodes, elabel, edge,
        mark: {
          cur: cur ? [cur] : [],
          cmp: path.map(idOf).filter(id => id !== cur),
          done: [...made].filter(id => id !== cur),
        },
        lists: [{
          title: 'suffixes (each one is inserted in turn)',
          items: suffixes.map((s, k) => ({ id: 's' + k, label: s, cls: k < (o.doneN ?? 0) ? 'done' : k === o.idx ? 'cur' : '' })),
        }],
        vars: { 'new substrings': created, suffix: o.suffix ?? '-' },
        ...(o.result !== undefined ? { result: o.result } : {}),
      };
    };
    yield snap('start', 'Start with a trie that holds only the root, the empty string. No substrings yet.', { idx: -1, doneN: 0 });
    for (let i = 0; i < suffixes.length; i++) {
      const s = suffixes[i];
      yield snap('suffix', `Insert the suffix '${s}', which starts at position ${i + 1}. Walk down from the root one letter at a time.`,
        { cur: '', path: [''], idx: i, doneN: i, suffix: s });
      let cur = '';
      const path = [''];
      for (const c of s) {
        const next = cur + c;
        if (!T.get(cur).kids[c]) {
          T.set(next, { kids: {} });
          T.get(cur).kids[c] = next;
          created++;
          made.add(idOf(next));
          yield snap('create', `No '${c}' edge below ${labelOf(cur)}, so '${next}' is a new substring. Count it as one new node.`,
            { cur: next, path: [...path, next], idx: i, doneN: i, suffix: s });
        } else {
          yield snap('step', `'${next}' is already in the trie, so this substring was seen before. Nothing new.`,
            { cur: next, path: [...path, next], idx: i, doneN: i, suffix: s });
        }
        path.push(next);
        cur = next;
      }
    }
    yield snap('result', `${created} distinct substring${created === 1 ? '' : 's'} in '${text}': the trie has ${created} nodes besides the root.`,
      { result: created, idx: -1, doneN: suffixes.length });
  },
  test(text, frames) {
    const subs = new Set();
    for (let i = 0; i < text.length; i++) for (let j = i + 1; j <= text.length; j++) subs.add(text.slice(i, j));
    const last = frames[frames.length - 1];
    if (last.result !== subs.size) return `counted ${last.result}, there are ${subs.size} distinct substrings`;
  },
};
