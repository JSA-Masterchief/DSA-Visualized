// Doubly linked list: every node has a next pointer and a prev pointer. Inserting or deleting in the middle means
// fixing up to four links, two in each direction. Walking forward is the same as in a singly linked list; the prev
// pointers are what let you step back and let a delete reach its neighbours without a second walk.

function pick(a, rnd) { return a[rnd(0, a.length - 1)]; }

function parse(text) {
  const ops = text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    let m;
    if ((m = part.match(/^push\s+(-?\d+)$/i))) return { op: 'push', v: +m[1] };
    if ((m = part.match(/^append\s+(-?\d+)$/i))) return { op: 'append', v: +m[1] };
    if ((m = part.match(/^insert\s+(-?\d+)\s+after\s+(-?\d+)$/i))) return { op: 'after', v: +m[1], after: +m[2] };
    if ((m = part.match(/^delete\s+(-?\d+)$/i))) return { op: 'delete', v: +m[1] };
    if ((m = part.match(/^find\s+(-?\d+)$/i))) return { op: 'find', v: +m[1] };
    throw new Error(`Could not read "${part}". Use push 5, append 7, insert 3 after 5, delete 7 or find 3.`);
  });
  if (!ops.length) throw new Error('Add at least one operation, like append 5.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return ops;
}

function format(ops) {
  return ops.map(o => (o.op === 'after' ? `insert ${o.v} after ${o.after}` : `${o.op} ${o.v}`)).join(', ');
}

function random(n, rnd) {
  const ops = [], vals = [];
  const target = () => (vals.length && Math.random() < 0.7 ? pick(vals, rnd) : rnd(1, 20));
  for (let k = 0; k < n; k++) {
    const kind = k === 0 ? 'append' : pick(['push', 'append', 'after', 'delete', 'find'], rnd);
    const v = rnd(1, 20);
    if (kind === 'after') {
      const after = target();
      ops.push({ op: 'after', v, after });
      const i = vals.indexOf(after);
      if (i >= 0) vals.splice(i + 1, 0, v);
    } else if (kind === 'delete' || kind === 'find') {
      const t = target();
      ops.push({ op: kind, v: t });
      if (kind === 'delete' && vals.includes(t)) vals.splice(vals.indexOf(t), 1);
    } else {
      ops.push({ op: kind, v });
      if (kind === 'push') vals.unshift(v); else vals.push(v);
    }
  }
  return ops;
}

// Plain-array model of the same operations, used only by test().
function simulate(ops) {
  const a = [], ans = [];
  for (const o of ops) {
    if (o.op === 'push') a.unshift(o.v);
    else if (o.op === 'append') a.push(o.v);
    else if (o.op === 'after') { const i = a.indexOf(o.after); if (i >= 0) a.splice(i + 1, 0, o.v); }
    else if (o.op === 'delete') { const i = a.indexOf(o.v); if (i >= 0) a.splice(i, 1); }
    else ans.push(a.includes(o.v));
  }
  return { a, ans };
}

export default {
  viz: 'list',
  input: {
    value: parse('append 2, append 6, append 9, insert 4 after 2, delete 6, find 4'),
    size: [2, 9], parse, format, random,
    presets: {
      'Insert in the middle': parse('append 2, append 6, append 9, insert 4 after 2, find 4'),
      'Delete from the middle': parse('append 1, append 2, append 3, append 4, delete 2, delete 4, find 2'),
      'Delete the head and the tail': parse('append 5, append 8, append 9, delete 5, delete 9'),
    },
  },
  legend: [{ cls: 'cur', label: 'new or re-linked node' }, { cls: 'cmp', label: 'checked while walking' },
    { cls: 'done', label: 'found' }, { cls: 'bad', label: 'removed from the list' }],
  code: {
    cpp: `
struct Node { int val; Node *prev = nullptr, *next = nullptr; };

Node* pushFront(Node* head, int v) {
  Node* n = new Node{v};                    // @create
  n->next = head;                           // @forward
  if (head) head->prev = n;                 // @back
  return n;                                 // @head
}

Node* append(Node* head, int v) {
  if (!head) return new Node{v};            // @head
  Node* tail = head;
  while (tail->next) tail = tail->next;     // @walk
  Node* n = new Node{v};                    // @create
  n->prev = tail;                           // @back
  tail->next = n;                           // @forward
  return head;
}

void insertAfter(Node* head, int target, int v) {
  Node* cur = head;
  while (cur && cur->val != target)         // @walk
    cur = cur->next;
  if (!cur) return;                         // @miss
  Node* n = new Node{v};                    // @create
  n->prev = cur;                            // @back
  n->next = cur->next;                      // @forward
  if (cur->next) cur->next->prev = n;       // @back
  cur->next = n;                            // @forward
}

Node* deleteValue(Node* head, int v) {
  Node* cur = head;
  while (cur && cur->val != v)              // @walk
    cur = cur->next;
  if (!cur) return head;                    // @miss
  // cur is the node to remove              // @hit
  if (cur->prev) cur->prev->next = cur->next;   // @forward
  else head = cur->next;                    // @head
  if (cur->next) cur->next->prev = cur->prev;   // @back
  delete cur;                               // @unlink
  return head;
}

bool find(Node* head, int v) {
  for (Node* cur = head; cur; cur = cur->next)  // @walk
    if (cur->val == v) return true;         // @hit
  return false;                             // @answer
}`,
    py: `
class Node:
    def __init__(self, val):
        self.val = val
        self.prev = None
        self.next = None

def push_front(head, v):
    n = Node(v)                             # @create
    n.next = head                           # @forward
    if head:
        head.prev = n                       # @back
    return n                                # @head

def append(head, v):
    n = Node(v)                             # @create
    if head is None:
        return n                            # @head
    tail = head
    while tail.next:                        # @walk
        tail = tail.next
    n.prev = tail                           # @back
    tail.next = n                           # @forward
    return head

def insert_after(head, target, v):
    cur = head
    while cur and cur.val != target:        # @walk
        cur = cur.next
    if cur is None:
        return head                         # @miss
    n = Node(v)                             # @create
    n.prev = cur                            # @back
    n.next = cur.next                       # @forward
    if cur.next:
        cur.next.prev = n                   # @back
    cur.next = n                            # @forward
    return head

def delete_value(head, v):
    cur = head
    while cur and cur.val != v:             # @walk
        cur = cur.next
    if cur is None:
        return head                         # @miss
    # cur is the node to remove             # @hit
    if cur.prev:
        cur.prev.next = cur.next            # @forward
    else:
        head = cur.next                     # @head
    if cur.next:
        cur.next.prev = cur.prev            # @back
    return head                             # @unlink

def find(head, v):
    cur = head
    while cur:                              # @walk
        if cur.val == v:
            return True                     # @hit
        cur = cur.next
    return False                            # @answer`,
    js: `
function pushFront(head, v) {
  const n = { val: v, prev: null, next: null };   // @create
  n.next = head;                            // @forward
  if (head) head.prev = n;                  // @back
  return n;                                 // @head
}

function append(head, v) {
  if (!head) return { val: v, prev: null, next: null };   // @head
  let tail = head;
  while (tail.next) tail = tail.next;       // @walk
  const n = { val: v, prev: tail, next: null };          // @create, back
  tail.next = n;                            // @forward
  return head;
}

function insertAfter(head, target, v) {
  let cur = head;
  while (cur && cur.val !== target) cur = cur.next;      // @walk
  if (!cur) return head;                    // @miss
  const n = { val: v, prev: cur, next: cur.next };      // @create
  if (cur.next) cur.next.prev = n;          // @back
  cur.next = n;                             // @forward
  return head;
}

function deleteValue(head, v) {
  let cur = head;
  while (cur && cur.val !== v) cur = cur.next;           // @walk
  if (!cur) return head;                    // @miss
  // cur is the node to remove              // @hit
  if (cur.prev) cur.prev.next = cur.next;   // @forward
  else head = cur.next;                     // @head
  if (cur.next) cur.next.prev = cur.prev;   // @back
  return head;                              // @unlink
}

function find(head, v) {
  for (let cur = head; cur; cur = cur.next) // @walk
    if (cur.val === v) return true;         // @hit
  return false;                             // @answer
}`,
  },
  *run(ops) {
    const N = new Map();                    // id -> { id, v, next, prev }
    let head = null, made = 0;
    const hv = () => (head === null ? 'null' : N.get(head).v);
    const val = id => (id === null ? 'null' : N.get(id).v);
    const newNode = v => { const id = 'n' + made++; N.set(id, { id, v, next: null, prev: null }); return id; };
    const order = () => {
      const out = [];
      for (let id = head; id !== null && N.has(id) && !out.includes(id); id = N.get(id).next) out.push(id);
      return out;
    };
    // Reachable nodes take slots 0..n-1 in list order; a node being built or removed sits in the next free slot.
    const frame = (at, say, { ptr = {}, mark = {}, op = '' } = {}) => {
      const seq = order(), slots = {};
      seq.forEach((id, i) => { slots[id] = i; });
      let k = seq.length;
      for (const id of N.keys()) if (slots[id] === undefined) slots[id] = k++;
      return { at, say, nodes: [...N.values()].map(n => ({ ...n })), head, slots, ptr, mark,
        vars: { op, head: hv(), size: seq.length } };
    };
    function* seek(target, op) {
      for (let cur = head; cur !== null; cur = N.get(cur).next) {
        if (N.get(cur).v === target) return cur;
        yield frame('walk', `${N.get(cur).v} is not ${target}. Follow its next pointer.`, { ptr: { curr: cur }, mark: { cmp: [cur] }, op });
      }
      return null;
    }
    function* doOp(o) {
      const op = format([o]);
      if (o.op === 'push') {
        const id = newNode(o.v);
        yield frame('create', `Create a node for ${o.v}. Its prev and next are both empty.`, { mark: { cur: [id] }, op });
        N.get(id).next = head;
        yield frame('forward', head === null ? 'The list was empty, so next is null.' : `The new node's next points at ${hv()}, the old head.`,
          { mark: { cur: [id], relax: ['e:' + id] }, op });
        if (head !== null) {
          N.get(head).prev = id;
          yield frame('back', `${hv()}.prev now points back at ${o.v}.`, { mark: { cur: [id] }, op });
        }
        head = id;
        yield frame('head', `Move head to ${o.v}. Both directions are linked, and nothing else moved.`, { mark: { cur: [id] }, op });
      } else if (o.op === 'append') {
        if (head === null) {
          const id = newNode(o.v);
          yield frame('create', `The list is empty. Create a node for ${o.v}.`, { mark: { cur: [id] }, op });
          head = id;
          yield frame('head', `${o.v} is the only node, so it is the head and the tail.`, { mark: { cur: [id] }, op });
          return;
        }
        let tail = head;
        while (N.get(tail).next !== null) {
          yield frame('walk', `${N.get(tail).v} is not the last node. Follow next.`, { ptr: { curr: tail }, mark: { cmp: [tail] }, op });
          tail = N.get(tail).next;
        }
        yield frame('walk', `${N.get(tail).v} has next = null, so it is the tail.`, { ptr: { curr: tail }, mark: { cmp: [tail] }, op });
        const id = newNode(o.v);
        yield frame('create', `Create a node for ${o.v}. It is not linked yet.`, { ptr: { curr: tail }, mark: { cur: [id] }, op });
        N.get(id).prev = tail;
        yield frame('back', `The new node's prev points back at ${val(tail)}.`, { ptr: { curr: tail }, mark: { cur: [id] }, op });
        N.get(tail).next = id;
        yield frame('forward', `${val(tail)}.next now points at ${o.v}, so ${o.v} is the new tail.`,
          { ptr: { curr: tail }, mark: { cur: [id], relax: ['e:' + tail] }, op });
      } else if (o.op === 'after') {
        const hit = yield* seek(o.after, op);
        if (hit === null) {
          yield frame('miss', `No node holds ${o.after}, so there is nowhere to insert ${o.v}.`, { op });
          return;
        }
        yield frame('hit', `Found ${o.after}. Insert ${o.v} after it: four links to fix.`, { ptr: { curr: hit }, mark: { done: [hit] }, op });
        const id = newNode(o.v), after = N.get(hit).next;
        yield frame('create', `Create a node for ${o.v}. Its links are still empty.`, { ptr: { curr: hit }, mark: { cur: [id] }, op });
        N.get(id).prev = hit;
        yield frame('back', `1 of 4: the new node's prev points back at ${o.after}.`, { ptr: { curr: hit }, mark: { cur: [id] }, op });
        N.get(id).next = after;
        yield frame('forward', `2 of 4: the new node's next points at ${val(after)}.`, { ptr: { curr: hit }, mark: { cur: [id], relax: ['e:' + id] }, op });
        if (after !== null) {
          N.get(after).prev = id;
          yield frame('back', `3 of 4: ${val(after)}.prev now points back at ${o.v}.`, { ptr: { curr: hit }, mark: { cur: [id] }, op });
        }
        N.get(hit).next = id;
        yield frame('forward', `4 of 4: ${o.after}.next now points at ${o.v}. The list is joined both ways.`,
          { ptr: { curr: hit }, mark: { cur: [id], relax: ['e:' + hit] }, op });
      } else if (o.op === 'delete') {
        let cur = head;
        while (cur !== null && N.get(cur).v !== o.v) {
          yield frame('walk', `${N.get(cur).v} is not ${o.v}. Follow next.`, { ptr: { curr: cur }, mark: { cmp: [cur] }, op });
          cur = N.get(cur).next;
        }
        if (cur === null) {
          yield frame('miss', `Reached the end: no node holds ${o.v}, so nothing is deleted.`, { op });
          return;
        }
        const node = N.get(cur);
        yield frame('hit', `Found ${o.v}. Its prev is ${val(node.prev)} and its next is ${val(node.next)}.`, { ptr: { curr: cur }, mark: { cur: [cur] }, op });
        if (node.prev !== null) {
          N.get(node.prev).next = node.next;
          yield frame('forward', `${val(node.prev)}.next now skips ${o.v} and points at ${val(node.next)}.`,
            { ptr: { curr: cur }, mark: { cur: [cur], relax: ['e:' + node.prev] }, op });
        } else {
          head = node.next;
          yield frame('head', `${o.v} was the head. Move head to ${val(node.next)}.`, { ptr: { curr: cur }, mark: { cur: [cur] }, op });
        }
        if (node.next !== null) {
          N.get(node.next).prev = node.prev;
          yield frame('back', `${val(node.next)}.prev now skips ${o.v} and points at ${val(node.prev)}.`,
            { ptr: { curr: cur }, mark: { cur: [cur] }, op });
        }
        node.prev = null; node.next = null;
        yield frame('unlink', `Nothing points at ${o.v} any more, so it is removed.`, { ptr: { curr: cur }, mark: { bad: [cur] }, op });
        N.delete(cur);
      } else {
        const hit = yield* seek(o.v, op);
        const f = frame('answer', hit === null ? `${o.v} is not in the list.` : `Found ${o.v}. It is in the list.`,
          { ptr: hit === null ? {} : { curr: hit }, mark: hit === null ? {} : { done: [hit] }, op });
        f.answer = hit !== null;
        yield f;
      }
    }
    for (const o of ops) yield* doOp(o);
    const names = order().map(id => N.get(id).v);
    yield frame('answer', `The list is now ${names.length ? names.join(' ⇄ ') : 'empty'}.`, {});
  },
  test(ops, frames) {
    const want = simulate(ops), last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const ids = [], seen = new Set();
    for (let id = last.head; id !== null && by.has(id) && !seen.has(id); id = by.get(id).next) { seen.add(id); ids.push(id); }
    const got = ids.map(id => by.get(id).v);
    if (JSON.stringify(got) !== JSON.stringify(want.a)) return `list is [${got}], expected [${want.a}]`;
    for (let i = 0; i < ids.length; i++) {
      const p = i === 0 ? null : ids[i - 1];
      if ((by.get(ids[i]).prev ?? null) !== p) return `prev of ${by.get(ids[i]).v} does not point back`;
    }
    const ans = frames.filter(f => 'answer' in f).map(f => f.answer);
    if (JSON.stringify(ans) !== JSON.stringify(want.ans)) return `find results [${ans}], expected [${want.ans}]`;
  },
};
