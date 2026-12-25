// Singly linked list: every node holds a value and a pointer to the next node. Only the head is reached directly,
// so inserting at the head is one step, while anything else (insert after, delete, search) walks from the head.
// Each change is a pointer being re-wired: first point the new node forward, then point the old node at it.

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
  if (!ops.length) throw new Error('Add at least one operation, like push 5.');
  if (ops.length > 12) throw new Error('Keep it to 12 operations or fewer.');
  return ops;
}

function format(ops) {
  return ops.map(o => (o.op === 'after' ? `insert ${o.v} after ${o.after}` : `${o.op} ${o.v}`)).join(', ');
}

function random(n, rnd) {
  const ops = [], vals = [];                       // vals models the list so targets usually exist
  const target = () => (vals.length && Math.random() < 0.7 ? pick(vals, rnd) : rnd(1, 20));
  for (let k = 0; k < n; k++) {
    const kind = k === 0 ? 'push' : pick(['push', 'append', 'after', 'delete', 'find'], rnd);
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
    value: parse('push 5, append 7, insert 3 after 5, delete 7, find 3'),
    size: [2, 9], parse, format, random,
    presets: {
      'Pushes only (always the head)': parse('push 3, push 2, push 1, find 2'),
      'Delete the head': parse('append 4, append 8, append 9, delete 4, find 4'),
      'Value not in the list': parse('append 5, insert 2 after 7, delete 9, find 5'),
    },
  },
  legend: [{ cls: 'cur', label: 'new or changed node' }, { cls: 'cmp', label: 'checked while walking' },
    { cls: 'done', label: 'found' }, { cls: 'bad', label: 'removed from the list' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; };

Node* pushFront(Node* head, int v) {
  Node* n = new Node{v};                       // @create
  n->next = head;                              // @link
  return n;                                    // @head
}

void append(Node* head, int v) {
  Node* n = new Node{v};                       // @create
  Node* cur = head;
  while (cur->next) cur = cur->next;           // @walk
  cur->next = n;                               // @link
}

void insertAfter(Node* head, int target, int v) {
  Node* cur = head;
  while (cur && cur->val != target)            // @walk
    cur = cur->next;
  if (!cur) return;                            // @miss
  Node* n = new Node{v};                       // @create
  n->next = cur->next;                         // @link
  cur->next = n;                               // @link
}

Node* deleteValue(Node* head, int v) {
  Node* prev = nullptr; Node* cur = head;
  while (cur && cur->val != v)                 // @walk
    prev = cur, cur = cur->next;
  if (!cur) return head;                       // @miss
  // cur is the node to remove                 // @hit
  if (!prev) head = cur->next;                 // @head
  else prev->next = cur->next;                 // @unlink
  delete cur;
  return head;
}

bool find(Node* head, int v) {
  for (Node* cur = head; cur; cur = cur->next) // @walk
    if (cur->val == v) return true;            // @hit
  return false;                                // @answer
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def push_front(head, v):
    n = Node(v)                                # @create
    n.next = head                              # @link
    return n                                   # @head

def append(head, v):
    n = Node(v)                                # @create
    if head is None:
        return n
    cur = head
    while cur.next:                            # @walk
        cur = cur.next
    cur.next = n                               # @link
    return head

def insert_after(head, target, v):
    cur = head
    while cur and cur.val != target:           # @walk
        cur = cur.next
    if cur is None:
        return head                            # @miss
    n = Node(v)                                # @create
    n.next = cur.next                          # @link
    cur.next = n                               # @link
    return head

def delete_value(head, v):
    prev, cur = None, head
    while cur and cur.val != v:                # @walk
        prev, cur = cur, cur.next
    if cur is None:
        return head                            # @miss
    # cur is the node to remove                # @hit
    if prev is None:
        head = cur.next                        # @head
    else:
        prev.next = cur.next                   # @unlink
    return head

def find(head, v):
    cur = head
    while cur:                                 # @walk
        if cur.val == v:
            return True                        # @hit
        cur = cur.next
    return False                               # @answer`,
    js: `
function pushFront(head, v) {
  const n = { val: v, next: null };            // @create
  n.next = head;                               // @link
  return n;                                    // @head
}

function append(head, v) {
  const n = { val: v, next: null };            // @create
  if (!head) return n;
  let cur = head;
  while (cur.next) cur = cur.next;             // @walk
  cur.next = n;                                // @link
  return head;
}

function insertAfter(head, target, v) {
  let cur = head;
  while (cur && cur.val !== target) cur = cur.next;   // @walk
  if (!cur) return head;                       // @miss
  const n = { val: v, next: null };            // @create
  n.next = cur.next;                           // @link
  cur.next = n;                                // @link
  return head;
}

function deleteValue(head, v) {
  let prev = null, cur = head;
  while (cur && cur.val !== v) { prev = cur; cur = cur.next; }   // @walk
  if (!cur) return head;                       // @miss
  // cur is the node to remove                 // @hit
  if (!prev) head = cur.next;                  // @head
  else prev.next = cur.next;                   // @unlink
  return head;
}

function find(head, v) {
  for (let cur = head; cur; cur = cur.next)    // @walk
    if (cur.val === v) return true;            // @hit
  return false;                                // @answer
}`,
  },
  *run(ops) {
    const N = new Map();                        // id -> { id, v, next }
    let head = null, made = 0;
    const hv = () => (head === null ? 'null' : N.get(head).v);
    const val = id => (id === null ? 'null' : N.get(id).v);
    const newNode = v => { const id = 'n' + made++; N.set(id, { id, v, next: null }); return id; };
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
        yield frame('create', `Create a node for ${o.v}. It is not linked to anything yet.`, { mark: { cur: [id] }, op });
        N.get(id).next = head;
        yield frame('link', head === null ? 'The list was empty, so the new node points at null.' : `The new node points at ${hv()}, the old head.`,
          { mark: { cur: [id], relax: ['e:' + id] }, op });
        head = id;
        yield frame('head', `Move head to ${o.v}. Inserting at the head takes one step, however long the list is.`, { mark: { cur: [id] }, op });
      } else if (o.op === 'append') {
        if (head === null) {
          const id = newNode(o.v);
          yield frame('create', `The list is empty. Create a node for ${o.v}.`, { mark: { cur: [id] }, op });
          head = id;
          yield frame('head', `${o.v} is the only node, so it is the head.`, { mark: { cur: [id] }, op });
          return;
        }
        let cur = head;
        while (N.get(cur).next !== null) {
          yield frame('walk', `${N.get(cur).v} is not the last node. Follow its next pointer.`, { ptr: { curr: cur }, mark: { cmp: [cur] }, op });
          cur = N.get(cur).next;
        }
        yield frame('walk', `${N.get(cur).v} has next = null, so it is the last node.`, { ptr: { curr: cur }, mark: { cmp: [cur] }, op });
        const id = newNode(o.v);
        yield frame('create', `Create a node for ${o.v}. It is not linked yet.`, { ptr: { curr: cur }, mark: { cur: [id] }, op });
        N.get(cur).next = id;
        yield frame('link', `${N.get(cur).v} now points at ${o.v}, so ${o.v} is the new tail.`,
          { ptr: { curr: cur }, mark: { cur: [id], relax: ['e:' + cur] }, op });
      } else if (o.op === 'after') {
        const hit = yield* seek(o.after, op);
        if (hit === null) {
          yield frame('miss', `No node holds ${o.after}, so there is nowhere to insert ${o.v}.`, { op });
          return;
        }
        yield frame('hit', `Found ${o.after}. Insert ${o.v} right after it.`, { ptr: { curr: hit }, mark: { done: [hit] }, op });
        const id = newNode(o.v);
        yield frame('create', `Create a node for ${o.v}. Its next is still empty.`, { ptr: { curr: hit }, mark: { cur: [id] }, op });
        N.get(id).next = N.get(hit).next;
        yield frame('link', `The new node points at ${val(N.get(hit).next)}, the node that followed ${o.after}.`,
          { ptr: { curr: hit }, mark: { cur: [id], relax: ['e:' + id] }, op });
        N.get(hit).next = id;
        yield frame('link', `${o.after} now points at ${o.v}. ${o.v} is in the list.`,
          { ptr: { curr: hit }, mark: { cur: [id], relax: ['e:' + hit] }, op });
      } else if (o.op === 'delete') {
        let prev = null, cur = head;
        while (cur !== null && N.get(cur).v !== o.v) {
          yield frame('walk', `${N.get(cur).v} is not ${o.v}. Move prev and curr one node on.`, { ptr: { prev, curr: cur }, mark: { cmp: [cur] }, op });
          prev = cur; cur = N.get(cur).next;
        }
        if (cur === null) {
          yield frame('miss', `Reached the end: no node holds ${o.v}, so nothing is deleted.`, { ptr: { prev }, op });
          return;
        }
        yield frame('hit', prev === null ? `Found ${o.v} at the head.` : `Found ${o.v}. ${N.get(prev).v} is the node before it.`,
          { ptr: { prev, curr: cur }, mark: { cur: [cur] }, op });
        const after = N.get(cur).next;
        if (prev === null) {
          head = after;
          yield frame('head', `Move head past ${o.v} to ${val(after)}.`, { ptr: { curr: cur }, mark: { bad: [cur] }, op });
        } else {
          N.get(prev).next = after;
          yield frame('unlink', `${N.get(prev).v} now points at ${val(after)}. Nothing points at ${o.v} any more.`,
            { ptr: { prev, curr: cur }, mark: { bad: [cur], relax: ['e:' + prev] }, op });
        }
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
    yield frame('answer', `The list is now ${names.length ? names.join(' → ') : 'empty'}.`, { ptr: {} });
  },
  test(ops, frames) {
    const want = simulate(ops), last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [], seen = new Set();
    for (let id = last.head; id !== null && by.has(id) && !seen.has(id); id = by.get(id).next) { seen.add(id); got.push(by.get(id).v); }
    if (JSON.stringify(got) !== JSON.stringify(want.a)) return `list is [${got}], expected [${want.a}]`;
    const ans = frames.filter(f => 'answer' in f).map(f => f.answer);
    if (JSON.stringify(ans) !== JSON.stringify(want.ans)) return `find results [${ans}], expected [${want.ans}]`;
  },
};
