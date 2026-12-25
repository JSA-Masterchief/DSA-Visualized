// Huffman coding: count how often each character appears, then repeatedly merge the two lightest trees under a new
// parent whose weight is their sum. Frequent characters end up near the root, so they get short codes. Walking from
// the root to a leaf (0 for a left edge, 1 for a right edge) gives that character's code.
const show = c => (c === ' ' ? '␣' : c);

export default {
  viz: 'tree',
  input: {
    kind: 'text',
    value: 'abracadabra',
    maxLen: 40,
    random: (n, rnd) => {
      const alpha = 'abcdefgh';
      return Array.from({ length: rnd(4, 14) }, () => alpha[rnd(0, alpha.length - 1)]).join('');
    },
    presets: {
      'Only one letter': 'aaaa',
      'Every letter equally common': 'abcd',
      'One letter dominates': 'aaaaaaaaaabbcdeef',
    },
  },
  legend: [
    { cls: 'frontier', label: 'waiting to be merged' },
    { cls: 'cmp', label: 'the two lightest (merging)' },
    { cls: 'cur', label: 'new parent' },
    { cls: 'done', label: 'final codes' },
  ],
  code: {
    cpp: `
struct Node { char ch; int w; Node *l, *r; };
struct Cmp { bool operator()(Node* a, Node* b) const { return a->w > b->w; } };

Node* buildTree(const string& text) {                          // @start
  map<char, int> freq;                                         // @count
  for (char c : text) freq[c]++;
  priority_queue<Node*, vector<Node*>, Cmp> pq;                // @forest
  for (auto [c, f] : freq) pq.push(new Node{c, f, nullptr, nullptr});
  while (pq.size() > 1) {                                      // @loop
    Node* a = pq.top(); pq.pop();                              // @pick
    Node* b = pq.top(); pq.pop();
    pq.push(new Node{0, a->w + b->w, a, b});                   // @merge
  }
  return pq.top();                                             // @end
}

void assign(Node* n, string code, map<char, string>& out) {    // @codes
  if (!n->l) { out[n->ch] = code.empty() ? "0" : code; return; }
  assign(n->l, code + "0", out);
  assign(n->r, code + "1", out);
}`,
    py: `
import heapq
from collections import Counter

class Node:
    def __init__(self, ch, w, left=None, right=None):
        self.ch, self.w, self.left, self.right = ch, w, left, right
    def __lt__(self, other):
        return self.w < other.w

def build_tree(text):                                          # @start
    heap = [Node(ch, w) for ch, w in Counter(text).items()]    # @count, forest
    heapq.heapify(heap)
    while len(heap) > 1:                                       # @loop
        a = heapq.heappop(heap)                                # @pick
        b = heapq.heappop(heap)
        heapq.heappush(heap, Node(None, a.w + b.w, a, b))      # @merge
    return heap[0]                                             # @end

def assign(node, code, out):                                   # @codes
    if node.left is None:
        out[node.ch] = code or '0'
        return
    assign(node.left, code + '0', out)
    assign(node.right, code + '1', out)`,
    js: `
function buildTree(text) {                                     // @start
  const freq = new Map();                                      // @count
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);
  const forest = [...freq].map(([ch, w]) => ({ ch, w, left: null, right: null })); // @forest
  while (forest.length > 1) {                                  // @loop
    forest.sort((a, b) => a.w - b.w);
    const a = forest.shift();                                  // @pick
    const b = forest.shift();
    forest.push({ ch: null, w: a.w + b.w, left: a, right: b }); // @merge
  }
  return forest[0];                                            // @end
}

function assign(node, code, out) {                             // @codes
  if (!node.left) { out.set(node.ch, code || '0'); return; }
  assign(node.left, code + '0', out);
  assign(node.right, code + '1', out);
}`,
  },
  *run(text) {
    const freq = new Map();
    for (const ch of text) freq.set(show(ch), (freq.get(show(ch)) || 0) + 1);
    const all = [], byId = new Map();
    let nid = 0;
    const mk = (sym, w, left = null, right = null) => {
      const n = { id: 'n' + nid++, sym, w, label: sym === null ? String(w) : `${sym}:${w}`, left: left ? left.id : null, right: right ? right.id : null };
      all.push(n); byId.set(n.id, n);
      return n;
    };
    const describe = n => (n.sym === null ? `a tree of weight ${n.w}` : `${n.sym} (${n.w})`);
    const leaves = [...freq].map(([sym, w]) => mk(sym, w));
    let roots = [...leaves].sort((a, b) => a.w - b.w);
    const codes = () => {
      const out = new Map();
      const walk = (n, code) => {
        if (n.left === null) { out.set(n.sym, code || '0'); return; }
        walk(byId.get(n.left), code + '0');
        walk(byId.get(n.right), code + '1');
      };
      walk(roots[0], '');
      return out;
    };
    const f = (at, say, { cmp = [], cur = null, elabel, table, done = [] } = {}) => {
      const edge = {};
      for (const n of all) if (n.left !== null) {
        edge[`${n.id}-${n.left}`] = n.id === cur ? 'cur' : 'tree';
        edge[`${n.id}-${n.right}`] = n.id === cur ? 'cur' : 'tree';
      }
      const frontier = roots.map(r => r.id).filter(id => !cmp.includes(id));
      return {
        at, say,
        nodes: all.map(n => ({ id: n.id, label: n.label, left: n.left, right: n.right })),
        roots: roots.map(r => r.id),
        mark: { frontier, cmp, cur: cur ? [cur] : [], done },
        edge, elabel, table,
        vars: { trees: roots.length, weight: text.length },
      };
    };
    const listing = leaves.map(n => `${n.sym} ${n.w}`).join(', ');
    yield f('start', `Count the letters: ${listing}. Each one starts as its own tree.`);
    while (roots.length > 1) {
      const [a, b] = roots;
      yield f('pick', `Two lightest: ${describe(a)} and ${describe(b)}. Merge them.`, { cmp: [a.id, b.id] });
      const p = mk(null, a.w + b.w, a, b);
      roots = roots.slice(2).concat(p).sort((x, y) => x.w - y.w);
      yield f('merge', `Join them under a new node of weight ${p.w}. Trees left: ${roots.length}.`, { cur: p.id });
    }
    const code = codes();
    const elabel = {};
    for (const n of all) if (n.left !== null) { elabel[`${n.id}-${n.left}`] = '0'; elabel[`${n.id}-${n.right}`] = '1'; }
    const leafIds = leaves.map(n => n.id);
    yield f('codes', 'Label every left edge 0 and every right edge 1. Reading down from the root gives each letter its code.', { elabel, done: leafIds });
    const table = {
      cols: [{ id: 'count', label: 'count' }, { id: 'code', label: 'code' }],
      rows: leaves.map(n => ({ id: n.sym, label: n.sym, cells: { count: n.w, code: code.get(n.sym) }, cls: { code: 'done' } })),
    };
    const bits = [...text].reduce((s, ch) => s + code.get(show(ch)).length, 0);
    yield f('end', `Done. ${text.length} letters take ${bits} bits. With 8 bits per character they would take ${text.length * 8}.`, { elabel, table, done: leafIds });
  },
  test(text, frames) {
    const last = frames[frames.length - 1];
    const rows = last.table ? last.table.rows : [];
    const code = Object.fromEntries(rows.map(r => [r.id, r.cells.code]));
    const syms = [...new Set([...text].map(show))];
    if (rows.length !== syms.length) return `table has ${rows.length} letters, expected ${syms.length}`;
    const cs = Object.values(code);
    if (syms.length > 1) for (const a of cs) for (const b of cs) if (a !== b && b.startsWith(a)) return `code ${a} is a prefix of ${b}`;
    const back = Object.fromEntries(Object.entries(code).map(([k, v]) => [v, k]));
    const enc = [...text].map(c => code[show(c)]).join('');
    let cur = '', dec = '';
    for (const bit of enc) { cur += bit; if (back[cur] !== undefined) { dec += back[cur]; cur = ''; } }
    if (cur !== '' || dec !== [...text].map(show).join('')) return 'the codes do not decode back to the text';
    // optimal size from an independent Huffman cost: the sum of every merged weight
    const counts = new Map();
    for (const c of text) counts.set(show(c), (counts.get(show(c)) || 0) + 1);
    const w = [...counts.values()];
    let best = 0;
    if (w.length === 1) best = w[0];
    while (w.length > 1) {
      w.sort((x, y) => x - y);
      const s = w.shift() + w.shift();
      best += s; w.push(s);
    }
    if (enc.length !== best) return `encoded to ${enc.length} bits, optimal is ${best}`;
  },
};
