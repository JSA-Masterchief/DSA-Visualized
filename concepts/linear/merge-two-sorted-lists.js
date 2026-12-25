// Merge two sorted lists into one sorted list. A dummy node in front gives the result a head, so the first node
// needs no special case. The tail pointer always marks the last node of the result: each step hooks the smaller
// front node onto it and moves on. When one list runs out, the tail takes the rest of the other list in one step.

const show = arr => (arr.length ? arr.join(' → ') : 'empty');

const parse = text => {
  if (!text.includes('|')) throw new Error('Write the two lists separated by |, like 1, 3, 5 | 2, 4, 6.');
  const [l, r] = text.split('|');
  const nums = s => s.split(/[\s,]+/).filter(Boolean).map(Number);
  const a = nums(l), b = nums(r);
  if ([...a, ...b].some(x => !Number.isInteger(x))) throw new Error('Use whole numbers, separated by commas.');
  if (a.length > 7 || b.length > 7) throw new Error('Use at most 7 numbers in each list.');
  for (const list of [a, b]) for (let i = 1; i < list.length; i++) {
    if (list[i] < list[i - 1]) throw new Error('Each list must go from smallest to largest.');
  }
  return { a, b };
};

const format = ({ a, b }) => `${a.join(', ')} | ${b.join(', ')}`;

function random(n, rnd) {
  const sorted = () => {
    const out = [];
    let x = rnd(0, 10);
    for (let k = rnd(2, 5); k > 0; k--) { out.push(x); x += rnd(0, 6); }
    return out;
  };
  return { a: sorted(), b: sorted() };
}

export default {
  viz: 'list',
  input: {
    value: { a: [1, 3, 5], b: [2, 4, 6] },
    size: [2, 7], parse, format, random,
    presets: {
      'Interleaved (every step alternates)': { a: [1, 3, 5], b: [2, 4, 6] },
      'One list empty (the rest is attached at once)': { a: [], b: [0, 2, 9] },
      'Equal values (A is taken first)': { a: [1, 2, 2], b: [2, 3] },
    },
  },
  legend: [{ cls: 'cmp', label: 'being compared' }, { cls: 'cur', label: 'chosen, joining the result' }, { cls: 'done', label: 'in the result' }],
  code: {
    cpp: `
// ListNode is { int val; ListNode* next; }
ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
  ListNode dummy;                              // @init
  ListNode* tail = &dummy;                     // @init
  while (a && b) {                             // @loop
    if (a->val <= b->val) {                    // @compare
      tail->next = a;                          // @splice
      a = a->next;                             // @advance
    } else {
      tail->next = b;                          // @splice
      b = b->next;                             // @advance
    }
    tail = tail->next;                         // @tail
  }
  tail->next = a ? a : b;                      // @rest
  return dummy.next;                           // @end
}`,
    py: `
# ListNode has .val and .next
def merge_two_lists(a, b):
    dummy = ListNode()                         # @init
    tail = dummy                               # @init
    while a and b:                             # @loop
        if a.val <= b.val:                     # @compare
            tail.next = a                      # @splice
            a = a.next                         # @advance
        else:
            tail.next = b                      # @splice
            b = b.next                         # @advance
        tail = tail.next                       # @tail
    tail.next = a if a else b                  # @rest
    return dummy.next                          # @end`,
    js: `
// ListNode is { val, next }
function mergeTwoLists(a, b) {
  const dummy = new ListNode();                // @init
  let tail = dummy;                            // @init
  while (a && b) {                             // @loop
    if (a.val <= b.val) {                      // @compare
      tail.next = a;                           // @splice
      a = a.next;                              // @advance
    } else {
      tail.next = b;                           // @splice
      b = b.next;                              // @advance
    }
    tail = tail.next;                          // @tail
  }
  tail.next = a || b;                          // @rest
  return dummy.next;                           // @end
}`,
  },
  *run({ a: A, b: B }) {
    // Each node's slot is its place in the finished list, so the result reads left to right at the end.
    const rank = [...A.map((v, i) => ({ id: 'a' + i, v, from: 0, i })), ...B.map((v, i) => ({ id: 'b' + i, v, from: 1, i }))]
      .sort((x, y) => x.v - y.v || x.from - y.from || x.i - y.i);
    const slots = { d: 0 };
    rank.forEach((n, k) => { slots[n.id] = k + 1; });
    const vals = { d: 'dummy' }, next = { d: null };
    A.forEach((v, i) => { vals['a' + i] = v; next['a' + i] = i + 1 < A.length ? 'a' + (i + 1) : null; });
    B.forEach((v, i) => { vals['b' + i] = v; next['b' + i] = i + 1 < B.length ? 'b' + (i + 1) : null; });
    let ia = 0, ib = 0, tail = 'd';
    const chain = [];
    const frame = (at, say, { cmp = [], cur = [], relax = null } = {}) => {
      const mark = { cmp, cur, done: [...chain] };
      if (relax) mark.relax = [relax];
      return {
        at, say,
        nodes: Object.keys(vals).map(id => ({ id, v: vals[id], next: next[id] ?? null })),
        head: 'd', slots,
        ptr: { i: ia < A.length ? 'a' + ia : null, j: ib < B.length ? 'b' + ib : null, tail },
        mark,
        vars: { A: ia < A.length ? A[ia] : 'empty', B: ib < B.length ? B[ib] : 'empty', tail: vals[tail] },
      };
    };
    yield frame('init', `A = ${show(A)} and B = ${show(B)}. The dummy node waits in front, and the result will hang off it.`);
    while (ia < A.length && ib < B.length) {
      const takeA = A[ia] <= B[ib];
      const x = 'a' + ia, y = 'b' + ib, take = takeA ? x : y;
      yield frame(['loop', 'compare'], takeA
        ? `${A[ia]} (A) ≤ ${B[ib]} (B), so ${A[ia]} is next.`
        : `${B[ib]} (B) < ${A[ia]} (A), so ${B[ib]} is next.`, { cmp: [x, y] });
      next[tail] = take;
      yield frame(['splice'], `Link ${vals[tail]} → ${vals[take]}: the tail now reaches the new node.`, { cur: [take], relax: 'e:' + tail });
      if (takeA) ia++; else ib++;
      tail = take;
      chain.push(take);
      yield frame(['advance', 'tail'], `Move the ${takeA ? 'A' : 'B'} pointer on, and the tail onto ${vals[take]}.`);
    }
    const restIds = ia < A.length ? A.slice(ia).map((_, k) => 'a' + (ia + k)) : B.slice(ib).map((_, k) => 'b' + (ib + k));
    if (restIds.length) {
      const rest = restIds.map(id => vals[id]);
      next[tail] = restIds[0];
      yield frame(['rest'], `One list has run out. The tail takes the rest of the other list in one step: ${rest.join(' → ')}.`, { relax: 'e:' + tail });
      chain.push(...restIds);
    }
    const out = [];
    for (let id = next.d; id; id = next[id]) out.push(vals[id]);
    yield frame(['end'], `Merged in one pass: ${out.join(' → ') || 'empty'}. The dummy node is dropped; the answer starts at dummy.next.`);
  },
  test({ a, b }, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = by.get('d').next; id !== null && id !== undefined && got.length <= a.length + b.length; id = by.get(id).next) got.push(by.get(id).v);
    const want = [...a, ...b].sort((x, y) => x - y);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `merged list reads [${got}], expected [${want}]`;
  },
};
