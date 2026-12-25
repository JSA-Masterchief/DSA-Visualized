// Remove the nth node from the end in one pass. Move fast n steps ahead of slow, then walk both until fast reaches
// the last node. Slow is then just before the node to remove, so one re-pointed arrow removes it. A dummy node in
// front covers the case where the head itself is the one to remove.

const parse = text => {
  if (!text.includes('|')) throw new Error('Write the list, then | and n: 1, 2, 3, 4, 5 | 2 removes the 2nd node from the end.');
  const [l, r] = text.split('|');
  const list = l.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!list.length) throw new Error('Add at least one node.');
  if (list.length > 8) throw new Error('Use at most 8 nodes.');
  if (list.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers, separated by commas.');
  const n = Number(r.trim());
  if (!Number.isInteger(n) || n < 1 || n > list.length) throw new Error(`n must be a whole number from 1 to ${list.length}.`);
  return { list, n };
};

const format = ({ list, n }) => `${list.join(', ')} | ${n}`;

function random(_, rnd) {
  const list = Array.from({ length: rnd(1, 7) }, () => rnd(1, 99));
  return { list, n: rnd(1, list.length) };
}

export default {
  viz: 'list',
  input: {
    value: { list: [1, 2, 3, 4, 5], n: 2 },
    size: [1, 8], parse, format, random,
    presets: {
      'Remove the head (n equals the length)': { list: [1, 2, 3], n: 3 },
      'Remove the last node (n = 1)': { list: [1, 2, 3, 4, 5], n: 1 },
      'Only one node': { list: [7], n: 1 },
    },
  },
  legend: [{ cls: 'bad', label: 'node to remove' }, { cls: 'dim', label: 'unlinked: skipped by the arrow' }, { cls: 'done', label: 'kept in the result' }],
  code: {
    cpp: `
// ListNode is { int val; ListNode* next; }
ListNode* removeNthFromEnd(ListNode* head, int n) {
  ListNode dummy(0, head);                        // @init
  ListNode* fast = &dummy;                        // @init
  ListNode* slow = &dummy;                        // @init
  for (int k = 0; k < n; k++) fast = fast->next;  // @gap
  while (fast->next != nullptr) {                 // @move
    fast = fast->next;                            // @move
    slow = slow->next;                            // @move
  }
  ListNode* doomed = slow->next;                  // @unlink
  slow->next = doomed->next;                      // @unlink
  return dummy.next;                              // @end
}`,
    py: `
# ListNode has .val and .next
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)                     # @init
    fast = slow = dummy                           # @init
    for _ in range(n):                            # @gap
        fast = fast.next                          # @gap
    while fast.next is not None:                  # @move
        fast = fast.next                          # @move
        slow = slow.next                          # @move
    doomed = slow.next                            # @unlink
    slow.next = doomed.next                       # @unlink
    return dummy.next                             # @end`,
    js: `
// ListNode is { val, next }
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);            // @init
  let fast = dummy, slow = dummy;                 // @init
  for (let k = 0; k < n; k++) fast = fast.next;   // @gap
  while (fast.next !== null) {                    // @move
    fast = fast.next;                             // @move
    slow = slow.next;                             // @move
  }
  const doomed = slow.next;                       // @unlink
  slow.next = doomed.next;                        // @unlink
  return dummy.next;                              // @end
}`,
  },
  *run({ list, n }) {
    const L = list.length;
    const ids = ['d', ...list.map((_, i) => 'n' + i)];
    const vals = { d: 'dummy' }, next = { d: L ? 'n0' : null };
    list.forEach((v, i) => { vals['n' + i] = v; next['n' + i] = i + 1 < L ? 'n' + (i + 1) : null; });
    let fast = 'd', slow = 'd', removed = null, dropped = false;
    const frame = (at, say, mark = {}) => {
      const keep = ids.filter(id => !(dropped && id === removed));
      return {
        at, say,
        nodes: keep.map(id => ({ id, v: vals[id], next: next[id] })),
        head: 'd',
        slots: Object.fromEntries(keep.map((id, k) => [id, k])),
        ptr: { fast, slow },
        mark: dropped ? { ...mark, done: keep.slice(1) } : mark,
        vars: { n, fast: vals[fast], slow: vals[slow], length: L },
      };
    };
    yield frame('init', `Put a dummy node in front of the head. fast and slow both start on the dummy. The list has ${L} node${L > 1 ? 's' : ''}; remove the ${n}-th from the end.`);
    for (let k = 0; k < n; k++) {
      fast = next[fast];
      yield frame('gap', `Move fast forward (${k + 1} of ${n}). It is now ${k + 1} node${k ? 's' : ''} ahead of slow.`);
    }
    for (;;) {
      if (next[fast] === null) {
        yield frame(['move'], `fast is on the last node. slow is on ${vals[slow]}, just before the node to remove.`);
        break;
      }
      yield frame(['move'], `fast is not on the last node yet, so move both pointers one step.`);
      fast = next[fast];
      slow = next[slow];
    }
    const target = next[slow];
    removed = target;
    yield frame(['unlink'], `${vals[target]} is the ${n}-th node from the end, so it goes. Re-point ${vals[slow]} past it.`, { bad: [target], relax: ['e:' + slow] });
    next[slow] = next[target];
    yield frame(['unlink'], `${vals[target]} is no longer linked. Nothing points to it, so it drops out.`, { dim: [target] });
    dropped = true;
    const out = [];
    for (let id = next.d; id; id = next[id]) out.push(vals[id]);
    yield frame(['end'], `Result: ${out.join(' → ') || 'empty'}. The answer is dummy.next.`);
  },
  test({ list, n }, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(x => [x.id, x]));
    const got = [];
    for (let id = by.get('d').next; id !== null && id !== undefined && got.length <= list.length; id = by.get(id).next) got.push(by.get(id).v);
    const want = list.filter((_, i) => i !== list.length - n);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `list reads [${got}], expected [${want}]`;
  },
};
