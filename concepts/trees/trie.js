// Trie (prefix tree): each edge is one letter, and a node stands for the prefix spelled on the way down to it.
// Words that share a beginning share the nodes for that beginning. A node marked as the end of a word is green.
// Searching a word walks down its letters; a prefix query only needs the walk to succeed.
const ROOT = '^';
const idOf = p => ROOT + p;
const labelOf = p => (p === '' ? 'root' : p);

export default {
  viz: 'tree',
  input: {
    kind: 'array', value: { words: ['car', 'cat', 'cart', 'dog', 'do'], ask: [{ text: 'cat', prefix: false }, { text: 'ca', prefix: true }, { text: 'cow', prefix: false }] },
    parse: text => {
      const [body, qs = ''] = text.split('|');
      const words = body.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      if (!words.length || words.some(w => !/^[a-z]+$/.test(w))) throw new Error('Words use lowercase letters only, separated by commas: car, cat, dog');
      if (words.length > 12) throw new Error('Keep it to 12 words or fewer.');
      const ask = qs.split(',').map(s => s.trim()).filter(Boolean).map(s => {
        const prefix = s.endsWith('*'), t = prefix ? s.slice(0, -1) : s;
        if (!/^[a-z]+$/.test(t)) throw new Error(`"${s}" should be lowercase letters, with * at the end for a prefix.`);
        return { text: t, prefix };
      });
      if (!ask.length) throw new Error('After the |, add at least one question: cat, ca* (a * means prefix)');
      return { words, ask };
    },
    format: v => v.words.join(', ') + ' | ' + v.ask.map(q => q.text + (q.prefix ? '*' : '')).join(', '),
    random: (n, rnd) => {
      const L = 'abcdgt';
      const w = () => Array.from({ length: rnd(2, 4) }, () => L[rnd(0, L.length - 1)]).join('');
      const words = [...new Set(Array.from({ length: rnd(4, 6) }, w))];
      const ask = Array.from({ length: 3 }, () => {
        const base = words[rnd(0, words.length - 1)], r = Math.random();
        if (r < 0.4) return { text: base, prefix: false };
        if (r < 0.7) return { text: base.slice(0, rnd(1, base.length)), prefix: true };
        return { text: w(), prefix: Math.random() < 0.5 };
      });
      return { words, ask };
    },
    presets: {
      'Words that share a beginning': { words: ['car', 'cart', 'care', 'cat', 'dog'], ask: [{ text: 'car', prefix: false }, { text: 'ca', prefix: true }, { text: 'cow', prefix: false }] },
      'A prefix that is not a word': { words: ['tea', 'ten', 'to', 'inn'], ask: [{ text: 't', prefix: false }, { text: 'te', prefix: true }] },
      'A missing branch': { words: ['bat', 'bath'], ask: [{ text: 'bad', prefix: false }, { text: 'batman', prefix: false }] },
    },
  },
  legend: [
    { cls: 'cur', label: 'where the walk is' }, { cls: 'cmp', label: 'letters already read' },
    { cls: 'done', label: 'end of a word' }, { cls: 'frontier', label: 'words under a prefix' }, { cls: 'bad', label: 'the missing letter' },
  ],
  code: {
    cpp: `
struct Trie {
  unordered_map<char, Trie*> kids;
  bool end = false;
};

void insert(Trie* root, const string& word) {
  Trie* cur = root;                                        // @start
  for (char c : word) {                                    // @loop
    if (!cur->kids.count(c)) cur->kids[c] = new Trie();    // @create
    cur = cur->kids[c];                                    // @step
  }
  cur->end = true;                                         // @word
}

bool search(Trie* root, const string& s, bool prefix) {
  Trie* cur = root;                                        // @start
  for (char c : s) {                                       // @loop
    if (!cur->kids.count(c)) return false;                 // @missing
    cur = cur->kids[c];                                    // @step
  }
  return prefix || cur->end;                               // @found
}`,
    py: `
class Trie:
    def __init__(self):
        self.kids, self.end = {}, False

def insert(root, word):
    cur = root                                             # @start
    for c in word:                                         # @loop
        if c not in cur.kids:
            cur.kids[c] = Trie()                           # @create
        cur = cur.kids[c]                                  # @step
    cur.end = True                                         # @word

def search(root, s, prefix=False):
    cur = root                                             # @start
    for c in s:                                            # @loop
        if c not in cur.kids:
            return False                                   # @missing
        cur = cur.kids[c]                                  # @step
    return prefix or cur.end                               # @found`,
    js: `
class Trie { constructor() { this.kids = new Map(); this.end = false; } }

function insert(root, word) {
  let cur = root;                                          // @start
  for (const c of word) {                                  // @loop
    if (!cur.kids.has(c)) cur.kids.set(c, new Trie());     // @create
    cur = cur.kids.get(c);                                 // @step
  }
  cur.end = true;                                          // @word
}

function search(root, s, prefix = false) {
  let cur = root;                                          // @start
  for (const c of s) {                                     // @loop
    if (!cur.kids.has(c)) return false;                    // @missing
    cur = cur.kids.get(c);                                 // @step
  }
  return prefix || cur.end;                                // @found
}`,
  },
  *run({ words, ask }) {
    // prefix -> { kids: { letter: prefix }, end }
    const T = new Map([['', { kids: {}, end: false }]]);
    const answers = [];
    const ends = () => [...T].filter(([, n]) => n.end).map(([p]) => idOf(p));
    const under = p => {
      const out = [];
      const go = q => { const n = T.get(q); if (n.end) out.push(q); for (const c of Object.keys(n.kids).sort()) go(n.kids[c]); };
      go(p);
      return out;
    };
    const snap = (at, say, o = {}) => {
      const curs = o.cur !== undefined && o.cur !== null ? [idOf(o.cur)] : [];
      const nodes = [...T].map(([p, n]) => ({ id: idOf(p), label: labelOf(p), children: Object.keys(n.kids).sort().map(c => idOf(n.kids[c])) }));
      const elabel = {}, edge = {};
      for (const [p, n] of T) for (const [c, q] of Object.entries(n.kids)) elabel[`${idOf(p)}-${idOf(q)}`] = c;
      const path = o.path || [];
      for (let k = 0; k + 1 < path.length; k++) edge[`${idOf(path[k])}-${idOf(path[k + 1])}`] = 'cur';
      if (o.ghost) {
        nodes.find(x => x.id === idOf(o.ghost.from)).children.push('^ghost');
        nodes.push({ id: '^ghost', label: o.ghost.label, children: [] });
        elabel[`${idOf(o.ghost.from)}-^ghost`] = o.ghost.letter;
        edge[`${idOf(o.ghost.from)}-^ghost`] = 'bad';
      }
      return {
        at, say, root: ROOT, nodes, elabel, edge,
        mark: {
          cur: curs,
          cmp: path.map(idOf).filter(id => !curs.includes(id)),
          done: (o.done ?? ends()).filter(id => !curs.includes(id)),
          frontier: (o.frontier || []).map(idOf),
          bad: o.bad || [],
        },
        lists: [{ title: 'answers', items: answers.map((a, k) => ({ id: 'a' + k, label: `${a.text}${a.prefix ? '*' : ''}: ${a.got ? 'yes' : 'no'}`, cls: a.got ? 'done' : 'bad' })) }],
        vars: { trie: `${T.size} nodes`, ...o.vars },
        ...(o.answer ? { answer: o.answer } : {}),
      };
    };

    for (const w of words) {
      let cur = '';
      const path = [''];
      yield snap('start', `Insert '${w}'. Start at the root and read one letter at a time.`, { cur: '', path: [] , vars: { word: w } });
      for (const c of w) {
        const n = T.get(cur), next = cur + c;
        yield snap('loop', `Is there a '${c}' edge below ${labelOf(cur)}?`, { cur, path, vars: { word: w, letter: c } });
        if (!n.kids[c]) {
          T.set(next, { kids: {}, end: false });
          n.kids[c] = next;
          yield snap('create', `No '${c}' edge yet, so create one for '${next}'.`, { cur: next, path: [...path, next], vars: { word: w, letter: c } });
        } else {
          yield snap('step', `Yes: follow it to '${next}'.`, { cur: next, path: [...path, next], vars: { word: w, letter: c } });
        }
        path.push(next);
        cur = next;
      }
      if (T.get(cur).end) {
        yield snap('word', `'${w}' is already a word. Nothing to add.`, { cur, path, vars: { word: w } });
      } else {
        T.get(cur).end = true;
        yield snap('word', `'${w}' is a word now: mark its last node as the end of a word.`, { cur, path, vars: { word: w } });
      }
    }

    for (const q of ask) {
      const tag = `${q.text}${q.prefix ? '*' : ''}`;
      yield snap('start', `Search for ${q.prefix ? `the prefix '${q.text}'` : `the word '${q.text}'`}, starting at the root.`, { cur: '', vars: { search: tag } });
      let cur = '';
      const path = [];
      let missing = false;
      for (const c of q.text) {
        const n = T.get(cur);
        yield snap('loop', `Is there a '${c}' edge below ${labelOf(cur)}?`, { cur, path, vars: { search: tag, letter: c } });
        if (!n.kids[c]) {
          missing = true;
          yield snap('missing', `No '${c}' edge below ${labelOf(cur)}, so '${cur + c}' is not in the trie.`,
            { cur, path, bad: ['^ghost'], ghost: { from: cur, letter: c, label: cur + c }, vars: { search: tag, letter: c } });
          break;
        }
        path.push(cur);
        cur = n.kids[c];
        yield snap('step', `Follow it to '${cur}'.`, { cur, path: [...path, cur], vars: { search: tag, letter: c } });
      }
      if (!missing && q.prefix) {
        const words2 = under(cur);
        const a = { text: q.text, prefix: true, got: true };
        answers.push(a);
        yield snap('found', `'${q.text}' is a prefix of ${words2.length} word${words2.length === 1 ? '' : 's'}: ${words2.join(', ')}.`,
          { cur, path, done: [], frontier: words2, vars: { search: tag }, answer: a });
      } else if (!missing && T.get(cur).end) {
        const a = { text: q.text, prefix: false, got: true };
        answers.push(a);
        yield snap('found', `'${q.text}' is a word. Found it.`, { path, done: [cur], vars: { search: tag }, answer: a });
      } else if (!missing) {
        const a = { text: q.text, prefix: false, got: false };
        answers.push(a);
        yield snap('found',`'${q.text}' is in the trie, but no word ends here. It is only the start of longer words.`,
          { cur, path, bad: [cur], vars: { search: tag }, answer: a });
      } else {
        answers.push({ text: q.text, prefix: q.prefix, got: false });
        yield snap('missing', `Answer: no. '${tag}' is not in the trie.`,
          { cur, path, bad: [], vars: { search: tag }, answer: answers[answers.length - 1] });
      }
    }
  },
  test({ words, ask }, frames) {
    const got = frames.filter(f => f.answer).map(f => f.answer);
    if (got.length !== ask.length) return `${got.length} answers for ${ask.length} questions`;
    for (let k = 0; k < ask.length; k++) {
      const q = ask[k];
      const want = q.prefix ? words.some(w => w.startsWith(q.text)) : words.includes(q.text);
      if (got[k].got !== want) return `${q.text}${q.prefix ? '*' : ''}: got ${got[k].got}, should be ${want}`;
    }
  },
};
