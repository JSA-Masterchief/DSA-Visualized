// Sort a linked list with merge sort. Splitting needs no walk to the middle of an array: slow and fast find it,
// one arrow is cut, and each half is sorted the same way. Merging re-points arrows: each step takes the smaller
// front node and hangs it on the end of the merged piece. Nodes never move, so their slots stay put.

export default {
  viz: 'list',
  input: { kind: 'array', value: [5, 2, 9, 1, 7, 3], size: [1, 9], range: [1, 99],
    presets: { 'Already sorted': [1, 2, 3, 4], 'Reverse order': [5, 4, 3, 2, 1], 'Duplicates': [3, 1, 3, 2, 1] } },
  legend: [{ cls: 'cur', label: 'cut apart or just moved' }, { cls: 'cmp', label: 'being compared' },
    { cls: 'done', label: 'merged so far' }, { cls: 'relax', label: 'arrow just re-pointed' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; };

Node* sortList(Node* head) {
  if (!head || !head->next) return head;   // @base
  Node* slow = head;                       // @split
  Node* fast = head->next;                 // @split
  while (fast && fast->next) {             // @split
    slow = slow->next;                     // @split
    fast = fast->next->next;               // @split
  }
  Node* second = slow->next;               // @cut
  slow->next = nullptr;                    // @cut
  Node* left = sortList(head);             // @recurse
  Node* right = sortList(second);          // @recurse
  return merge(left, right);               // @merge
}

Node* merge(Node* a, Node* b) {
  Node dummy{0};                           // @merge
  Node* tail = &dummy;
  while (a && b) {                         // @compare
    if (a->val <= b->val) { tail->next = a; a = a->next; }   // @take
    else { tail->next = b; b = b->next; }                    // @take
    tail = tail->next;                     // @take
  }
  tail->next = a ? a : b;                  // @tail
  return dummy.next;                       // @merge
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def sort_list(head):
    if head is None or head.next is None:  # @base
        return head
    slow, fast = head, head.next           # @split
    while fast and fast.next:              # @split
        slow = slow.next                   # @split
        fast = fast.next.next              # @split
    second = slow.next                     # @cut
    slow.next = None                       # @cut
    left = sort_list(head)                 # @recurse
    right = sort_list(second)              # @recurse
    return merge(left, right)              # @merge

def merge(a, b):
    dummy = tail = Node(0)                 # @merge
    while a and b:                         # @compare
        if a.val <= b.val:                 # @compare
            tail.next, a = a, a.next       # @take
        else:
            tail.next, b = b, b.next       # @take
        tail = tail.next                   # @take
    tail.next = a or b                     # @tail
    return dummy.next                      # @merge`,
    js: `
function sortList(head) {
  if (!head || !head.next) return head;    // @base
  let slow = head, fast = head.next;       // @split
  while (fast && fast.next) {              // @split
    slow = slow.next;                      // @split
    fast = fast.next.next;                 // @split
  }
  const second = slow.next;                // @cut
  slow.next = null;                        // @cut
  const left = sortList(head);             // @recurse
  const right = sortList(second);          // @recurse
  return merge(left, right);               // @merge
}

function merge(a, b) {
  const dummy = { val: 0, next: null };    // @merge
  let tail = dummy;
  while (a && b) {                         // @compare
    if (a.val <= b.val) { tail.next = a; a = a.next; }   // @take
    else { tail.next = b; b = b.next; }                  // @take
    tail = tail.next;                      // @take
  }
  tail.next = a || b;                      // @tail
  return dummy.next;                       // @merge
}`,
  },
  *run(arr) {
    const N = arr.map((v, i) => ({ id: 'n' + i, v, next: i + 1 < arr.length ? 'n' + (i + 1) : null }));
    const by = new Map(N.map(n => [n.id, n]));
    const slots = Object.fromEntries(N.map((n, i) => [n.id, i]));   // nodes never move; only arrows change
    const val = id => by.get(id).v;
    const walk = h => { const out = []; for (let id = h; id !== null; id = by.get(id).next) out.push(id); return out; };
    const show = g => g.map(val).join(' → ');
    const live = [N[0].id];                                          // head of each piece, left to right
    const frame = (at, say, groups, { ptr = {}, mark = {}, title = 'pieces, left to right' } = {}) => {
      const shown = groups.filter(g => g.length);
      return {
        at, say, nodes: N.map(n => ({ ...n })),
        head: shown.length ? shown[0][0] : null,
        slots, ptr, mark,
        lists: [{ title, items: shown.map((g, i) => ({ id: 'p' + i, label: show(g) })) }],
      };
    };
    const MERGE_TITLE = 'merging: output, left rest, right rest';

    function* sort(h, depth) {
      const ids = walk(h);
      if (ids.length === 1) return h;
      const i = live.indexOf(h);
      let slow = h, fast = by.get(h).next;
      yield frame('split', `Level ${depth}: the piece ${show(ids)} has ${ids.length} nodes. Find its middle with slow and fast.`,
        live.map(walk), { ptr: { slow, fast } });
      while (fast !== null && by.get(fast).next !== null) {
        slow = by.get(slow).next;
        fast = by.get(by.get(fast).next).next;
        yield frame('split', fast === null
          ? `Fast reached the end, so slow, at ${val(slow)}, is the middle.`
          : `Slow moves on to ${val(slow)} and fast to ${val(fast)}.`,
          live.map(walk), { ptr: { slow, fast } });
      }
      const second = by.get(slow).next;
      by.get(slow).next = null;
      live.splice(i, 1, h, second);
      yield frame('cut', `Cut after ${val(slow)}. Level ${depth} now has two pieces: ${show(walk(h))} and ${show(walk(second))}.`,
        live.map(walk), { mark: { cur: [slow] } });
      const left = yield* sort(h, depth + 1);
      const right = yield* sort(second, depth + 1);
      return yield* merge(left, right, i, depth);
    }

    function* merge(a, b, i, depth) {
      const out = [];
      let x = a, y = b;
      yield frame('merge', `Level ${depth}: merge ${show(walk(a))} with ${show(walk(b))}. Each step takes the smaller front value.`,
        [[], walk(a), walk(b)], { title: MERGE_TITLE });
      while (x !== null && y !== null) {
        const takeX = val(x) <= val(y);
        yield frame('compare', `${val(x)} against ${val(y)}: ${takeX ? val(x) : val(y)} is smaller, so it goes next.`,
          [out, walk(x), walk(y)], { title: MERGE_TITLE, ptr: { left: x, right: y }, mark: { done: [...out], cmp: [x, y] } });
        const t = takeX ? x : y;
        if (takeX) x = by.get(x).next; else y = by.get(y).next;
        if (out.length) by.get(out[out.length - 1]).next = t;
        out.push(t);
        yield frame('take', `Take ${val(t)} onto the end of the merged piece.`,
          [out, walk(x), walk(y)], { title: MERGE_TITLE, ptr: { left: x, right: y },
            mark: { done: out.slice(0, -1), cur: [t], relax: out.length > 1 ? ['e:' + out[out.length - 2]] : [] } });
      }
      const rest = x !== null ? x : y;
      if (out.length) by.get(out[out.length - 1]).next = rest;
      if (rest !== null) {
        yield frame('tail', `One piece is used up, so the rest, ${show(walk(rest))}, hangs off the end.`,
          [out, walk(rest)], { title: MERGE_TITLE, mark: { done: [...out], cur: [rest] } });
      }
      live.splice(i, 2, out[0]);
      yield frame('merge', `Level ${depth}: the merged piece is ${show(walk(out[0]))}.`, live.map(walk), { mark: { done: [...out] } });
      return out[0];
    }

    const result = yield* sort(N[0].id, 0);
    const fin = frame('merge', `Sorted: ${show(walk(result))}. Merge sort needed ${N.length} nodes split into pieces and merged back.`,
      [walk(result)], { mark: { done: walk(result) } });
    fin.slots = Object.fromEntries(walk(result).map((id, i) => [id, i]));   // lay the finished list out in its new order
    yield fin;
  },
  test(arr, frames) {
    const want = [...arr].sort((a, b) => a - b);
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = last.head; id !== null && got.length <= arr.length; id = by.get(id).next) got.push(by.get(id).v);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `list reads [${got}], expected [${want}]`;
  },
};
