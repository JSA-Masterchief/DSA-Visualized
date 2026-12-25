// Reverse a linked list in place. Walk the list with three pointers: prev (the already-reversed part), curr (the
// node being turned around) and next (saved first, so the rest of the list is not lost). Each step flips one arrow.

export default {
  viz: 'list',
  input: { kind: 'array', value: [1, 2, 3, 4, 5], size: [1, 9], range: [1, 99],
    presets: { 'Two nodes': [4, 9], 'One node (nothing to flip)': [7], 'Longer list': [10, 20, 30, 40, 50, 60] } },
  legend: [{ cls: 'cur', label: 'curr: being turned around' }, { cls: 'done', label: 'already reversed' }, { cls: 'cmp', label: 'arrow just flipped' }],
  code: {
    cpp: `
Node* reverseList(Node* head) {
  Node* prev = nullptr;               // @init
  Node* curr = head;                  // @init
  while (curr != nullptr) {           // @loop
    Node* next = curr->next;          // @save
    curr->next = prev;                // @flip
    prev = curr;                      // @advance
    curr = next;                      // @advance
  }
  return prev;                        // @end
}`,
    py: `
def reverse_list(head):
    prev, curr = None, head           # @init
    while curr is not None:           # @loop
        nxt = curr.next               # @save
        curr.next = prev              # @flip
        prev = curr                   # @advance
        curr = nxt                    # @advance
    return prev                       # @end`,
    js: `
function reverseList(head) {
  let prev = null, curr = head;       // @init
  while (curr !== null) {             // @loop
    const next = curr.next;           // @save
    curr.next = prev;                 // @flip
    prev = curr;                      // @advance
    curr = next;                      // @advance
  }
  return prev;                        // @end
}`,
  },
  *run(arr) {
    const N = arr.map((v, i) => ({ id: 'n' + i, v, next: i + 1 < arr.length ? 'n' + (i + 1) : null }));
    const by = new Map(N.map(n => [n.id, n]));
    const slots = Object.fromEntries(N.map((n, i) => [n.id, i]));   // nodes never move; only arrows flip
    const head = N[0].id;
    const flipped = [];                                              // nodes whose arrow is already reversed
    const val = id => (id === null ? 'null' : by.get(id).v);
    const order = start => {
      const out = [];
      for (let id = start; id !== null; id = by.get(id).next) out.push(by.get(id).v);
      return out;
    };
    const frame = (at, say, { prev = null, curr = null, next = null, h = head, mark = {} } = {}) => ({
      at, say,
      nodes: N.map(n => ({ ...n })),
      head: h,
      slots,
      ptr: { prev, curr, next },
      mark: { done: [...flipped], cur: curr === null ? [] : [curr], ...mark },
      vars: { prev: val(prev), curr: val(curr), next: val(next) },
    });
    let prev = null, curr = head;
    yield frame('init', `Start with prev = null and curr = ${val(head)}, the head.`, { curr });
    while (curr !== null) {
      yield frame('loop', `curr is ${val(curr)}, not null, so there is still a node to turn around.`, { prev, curr });
      const next = by.get(curr).next;
      yield frame('save', `Save next = ${val(next)} first. Once the arrow flips, this is the only way to reach the rest.`, { prev, curr, next });
      by.get(curr).next = prev;
      yield frame('flip', prev === null
        ? `Point ${val(curr)} at null. It becomes the last node.`
        : `Point ${val(curr)} back at ${val(prev)}. That arrow is flipped.`, { prev, curr, next, mark: { relax: ['e:' + curr] } });
      flipped.push(curr);
      prev = curr;
      curr = next;
      yield frame('advance', curr === null
        ? `Move prev onto ${val(prev)}. curr is now null, so the walk is over.`
        : `Move prev to ${val(prev)} and curr to ${val(curr)}. Keep going.`, { prev, curr });
    }
    yield frame('end', `Reversed. The list now reads ${order(prev).join(' → ')}, and the new head is ${val(prev)}.`, { prev, h: prev });
  },
  test(arr, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = last.head; id !== null && got.length <= arr.length; id = by.get(id).next) got.push(by.get(id).v);
    const want = [...arr].reverse();
    if (JSON.stringify(got) !== JSON.stringify(want)) return `list reads [${got}], expected [${want}]`;
  },
};
