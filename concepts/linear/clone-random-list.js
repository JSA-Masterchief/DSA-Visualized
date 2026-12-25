// Copy a list whose nodes also have a random pointer, without a hash map. Three passes: weave a copy after every
// original, set each copy's random pointer from its original's random target (that target's copy is the node after
// it), then unweave the two lists. The viz draws the random pointers as dotted curves (the list viz's `prev` field).

function parse(text) {
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Add at least one node, like 7:- (value 7, no random pointer).');
  if (parts.length > 6) throw new Error('Keep the list to 6 nodes or fewer.');
  const items = parts.map(part => {
    const m = part.match(/^(-?\d+)\s*:\s*(\d+|-)$/);
    if (!m) throw new Error(`Could not read "${part}". Write value:random, like 13:0 (random points at node 0) or 7:-.`);
    return { v: +m[1], r: m[2] === '-' ? null : +m[2] };
  });
  for (const it of items) {
    if (it.r !== null && it.r >= items.length) throw new Error(`Random index ${it.r} is not in the list. Use 0 to ${items.length - 1}, or -.`);
  }
  return items;
}

function format(items) { return items.map(it => `${it.v}:${it.r === null ? '-' : it.r}`).join(', '); }

function random(n, rnd) {
  const len = Math.max(2, Math.min(n, 5));
  return Array.from({ length: len }, () => ({ v: rnd(1, 99), r: rnd(1, 10) <= 3 ? null : rnd(0, len - 1) }));
}

export default {
  viz: 'list',
  input: {
    value: parse('7:-, 13:0, 11:3, 10:1'),
    parse, format, random,
    presets: {
      'Random pointers all null': parse('4:-, 9:-, 2:-'),
      'A random pointer to itself': parse('5:0, 8:2, 3:1'),
      'Random pointers point backwards': parse('1:-, 2:0, 3:1, 4:2'),
    },
  },
  legend: [{ cls: 'cur', label: 'node being copied or set' }, { cls: 'done', label: 'copy (new node)' },
    { cls: 'prev', label: 'dotted curve = random pointer' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; Node* random = nullptr; };

Node* copyRandomList(Node* head) {
  if (!head) return nullptr;                             // @init
  for (Node* cur = head; cur; cur = cur->next->next) {   // @weave
    Node* copy = new Node{cur->val};                     // @weave
    copy->next = cur->next;                              // @weave
    cur->next = copy;                                    // @weave
  }
  for (Node* cur = head; cur; cur = cur->next->next)     // @random
    if (cur->random) cur->next->random = cur->random->next;   // @random
  Node* copyHead = head->next;                           // @split
  for (Node* cur = head; cur; cur = cur->next) {         // @split
    Node* copy = cur->next;                              // @split
    cur->next = copy->next;                              // @split
    copy->next = copy->next ? copy->next->next : nullptr;   // @split
  }
  return copyHead;                                       // @end
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None, rnd=None):
        self.val = val
        self.next = nxt
        self.random = rnd

def copy_random_list(head):
    if head is None:                       # @init
        return None
    cur = head                             # @weave
    while cur:                             # @weave
        copy = Node(cur.val, cur.next)     # @weave
        cur.next = copy                    # @weave
        cur = copy.next                    # @weave
    cur = head                             # @random
    while cur:                             # @random
        if cur.random:                     # @random
            cur.next.random = cur.random.next   # @random
        cur = cur.next.next                # @random
    copy_head = head.next                  # @split
    cur = head                             # @split
    while cur:                             # @split
        copy = cur.next                    # @split
        cur.next = copy.next               # @split
        copy.next = copy.next.next if copy.next else None   # @split
        cur = cur.next                     # @split
    return copy_head                       # @end`,
    js: `
function copyRandomList(head) {
  if (!head) return null;                  // @init
  for (let cur = head; cur; cur = cur.next.next) {   // @weave
    const copy = { val: cur.val, next: cur.next, random: null };   // @weave
    cur.next = copy;                       // @weave
  }
  for (let cur = head; cur; cur = cur.next.next)     // @random
    if (cur.random) cur.next.random = cur.random.next;   // @random
  const copyHead = head.next;              // @split
  for (let cur = head; cur; cur = cur.next) {        // @split
    const copy = cur.next;                 // @split
    cur.next = copy.next;                  // @split
    copy.next = copy.next ? copy.next.next : null;     // @split
  }
  return copyHead;                         // @end
}`,
  },
  *run(items) {
    const n = items.length;
    const O = items.map((it, i) => ({ id: 'o' + i, v: it.v, next: i + 1 < n ? 'o' + (i + 1) : null, prev: null }));
    const C = items.map((it, i) => ({ id: 'c' + i, v: it.v, next: null, prev: null }));   // prev = random pointer
    const by = new Map([...O, ...C].map(x => [x.id, x]));
    const slots = {};
    O.forEach((_, i) => { slots['o' + i] = 2 * i; slots['c' + i] = 2 * i + 1; });   // originals and copies interleave
    O.forEach((o, i) => { o.prev = items[i].r === null ? null : 'o' + items[i].r; });
    let made = 0;                                                    // copies that exist so far
    const val = id => (id === null ? 'null' : by.get(id).v);
    const readCopies = h => { const out = []; for (let id = h; id !== null; id = by.get(id).next) out.push(by.get(id).v); return out.join(' → '); };
    const frame = (at, say, { curr = null, mark = {}, vars = {}, head = 'o0' } = {}) => ({
      at, say, nodes: [...O, ...C.slice(0, made)].map(x => ({ ...x })), head, slots,
      ptr: curr ? { curr } : {}, mark, vars,
    });
    yield frame('init', `The original list is ${readCopies('o0')}. Each node has a next arrow and a random pointer, the dotted curve. Goal: a full copy, with the original left alone.`,
      { vars: { nodes: n } });
    for (let i = 0; i < n; i++) {
      const o = O[i], c = C[i];
      made = i + 1;
      yield frame('weave', `Copy ${o.v} as c${i}. The copy is a new node with no links yet.`,
        { curr: o.id, mark: { cur: [c.id], done: C.slice(0, i).map(x => x.id) } });
      c.next = o.next;
      o.next = c.id;
      yield frame('weave', `Insert c${i} right after ${o.v}. Now every original is followed by its copy.`,
        { curr: o.id, mark: { cur: [c.id], done: C.slice(0, i).map(x => x.id) } });
    }
    for (let i = 0; i < n; i++) {
      const r = items[i].r, c = C[i];
      c.prev = r === null ? null : 'c' + r;
      yield frame('random', r === null
        ? `${c.v}'s original has no random pointer, so c${i} gets null.`
        : `${O[i].v} points randomly at ${items[r].v}. Its copy c${i} points at c${r}, the node right after ${items[r].v}.`,
        { curr: O[i].id, mark: { cur: [c.id], done: C.slice(0, i).map(x => x.id) } });
    }
    for (let i = 0; i < n; i++) {
      const o = O[i], c = C[i];
      o.next = c.next;
      yield frame('split', `Take the original ${o.v} out of the weave: it now points at ${val(o.next)}, skipping its copy.`,
        { curr: o.id, mark: { done: C.map(x => x.id) } });
      c.next = o.next ? by.get(o.next).next : null;
      yield frame('split', `Give the copy c${i} the same job: it now points at ${c.next === null ? 'null' : by.get(c.next).v + "'s copy"}.`,
        { curr: o.id, mark: { done: C.map(x => x.id) } });
    }
    yield frame('end', `Done. The copy reads ${readCopies('c0')}, and every copy's random pointer lands on the copy of the right node. The original still reads ${readCopies('o0')}.`,
      { head: 'c0', mark: { done: C.map(x => x.id) } });
  },
  test(items, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const copies = [];
    for (let id = last.head; id !== null && copies.length <= items.length; id = by.get(id).next) copies.push(by.get(id));
    if (copies.length !== items.length) return `copy has ${copies.length} nodes, expected ${items.length}`;
    for (let i = 0; i < items.length; i++) {
      const c = copies[i], want = items[i].r === null ? null : 'c' + items[i].r;
      if (c.id !== 'c' + i || c.v !== items[i].v) return `copy ${i} is ${c.id} with value ${c.v}`;
      if (c.prev !== want) return `random of ${c.id} is ${c.prev}, expected ${want}`;
    }
    const orig = [];
    for (let id = 'o0'; id !== null && orig.length <= items.length; id = by.get(id).next) orig.push(by.get(id));
    if (orig.length !== items.length || orig.some((o, i) => o.v !== items[i].v || o.prev !== (items[i].r === null ? null : 'o' + items[i].r)))
      return 'the original list was changed';
  },
};
