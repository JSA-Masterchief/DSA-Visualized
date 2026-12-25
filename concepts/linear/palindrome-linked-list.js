// Palindrome linked list: find the middle with slow and fast pointers, cut the list there, reverse the second half,
// then walk both halves together. Nothing is copied: the arrows of the second half are flipped and then flipped back.

export default {
  viz: 'list',
  input: { kind: 'array', value: [1, 2, 3, 2, 1], size: [1, 9], range: [1, 9],
    presets: { 'Even length palindrome': [1, 2, 2, 1], 'Not a palindrome': [1, 2, 3, 4], 'One node': [7] } },
  legend: [{ cls: 'cur', label: 'being turned around' }, { cls: 'cmp', label: 'being compared' },
    { cls: 'done', label: 'matched' }, { cls: 'bad', label: 'mismatch' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; };

Node* reverseList(Node* head) {
  Node* prev = nullptr;
  while (head) {
    Node* next = head->next;          // @flip
    head->next = prev;                // @flip
    prev = head;                      // @flip
    head = next;                      // @flip
  }
  return prev;                        // @flip
}

bool isPalindrome(Node* head) {
  Node* slow = head;                  // @init
  Node* fast = head;                  // @init
  Node* prev = nullptr;               // @init
  while (fast && fast->next) {        // @find
    prev = slow;                      // @find
    slow = slow->next;                // @find
    fast = fast->next->next;          // @find
  }
  if (prev) prev->next = nullptr;     // @cut
  Node* second = reverseList(slow);   // @reverse
  bool same = true;
  for (Node *a = head, *b = second; a && b; a = a->next, b = b->next) {   // @compare
    if (a->val != b->val) { same = false; break; }                       // @mismatch
  }
  Node* back = reverseList(second);   // @restore
  if (prev) prev->next = back;        // @restore
  return same;                        // @answer
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head):
    prev = None
    while head:
        nxt = head.next               # @flip
        head.next = prev              # @flip
        prev, head = head, nxt        # @flip
    return prev                       # @flip

def is_palindrome(head):
    slow = fast = head                # @init
    prev = None                       # @init
    while fast and fast.next:         # @find
        prev = slow                   # @find
        slow = slow.next              # @find
        fast = fast.next.next         # @find
    if prev:
        prev.next = None              # @cut
    second = reverse_list(slow)       # @reverse
    same, a, b = True, head, second   # @compare
    while a and b:                    # @compare
        if a.val != b.val:            # @mismatch
            same = False              # @mismatch
            break
        a, b = a.next, b.next         # @compare
    back = reverse_list(second)       # @restore
    if prev:
        prev.next = back              # @restore
    return same                       # @answer`,
    js: `
function reverseList(head) {
  let prev = null;
  while (head) {
    const next = head.next;           // @flip
    head.next = prev;                 // @flip
    prev = head;                      // @flip
    head = next;                      // @flip
  }
  return prev;                        // @flip
}

function isPalindrome(head) {
  let slow = head, fast = head, prev = null;   // @init
  while (fast && fast.next) {         // @find
    prev = slow;                      // @find
    slow = slow.next;                 // @find
    fast = fast.next.next;            // @find
  }
  if (prev) prev.next = null;         // @cut
  const second = reverseList(slow);   // @reverse
  let same = true;
  for (let a = head, b = second; a && b; a = a.next, b = b.next) {   // @compare
    if (a.val !== b.val) { same = false; break; }                    // @mismatch
  }
  const back = reverseList(second);   // @restore
  if (prev) prev.next = back;         // @restore
  return same;                        // @answer
}`,
  },
  *run(arr) {
    const N = arr.map((v, i) => ({ id: 'n' + i, v, next: i + 1 < arr.length ? 'n' + (i + 1) : null }));
    const by = new Map(N.map(n => [n.id, n]));
    const slots = Object.fromEntries(N.map((n, i) => [n.id, i]));   // nodes never move; only arrows flip
    const head = N[0].id;
    const settled = [];                                              // nodes already matched
    const val = id => (id === null ? 'null' : by.get(id).v);
    const order = h => { const out = []; for (let id = h; id !== null; id = by.get(id).next) out.push(by.get(id).v); return out.join(' → '); };
    const frame = (at, say, { ptr = {}, mark = {}, vars = {}, answer } = {}) => {
      const f = { at, say, nodes: N.map(n => ({ ...n })), head, slots, ptr,
        mark: { done: [...settled], ...mark }, vars };
      if (answer !== undefined) f.answer = answer;
      return f;
    };
    function* reverseList(start, what) {
      let p = null, c = start;
      while (c !== null) {
        const nx = by.get(c).next;
        yield frame('reverse', `Turn the arrows of the ${what} around, starting with ${val(c)}. Its next is ${val(nx)}, so save that first.`,
          { ptr: { prev: p, curr: c, next: nx }, mark: { cur: [c] } });
        by.get(c).next = p;
        p = c; c = nx;
        yield frame('flip', by.get(p).next === null
          ? `${val(p)} now points at null, so it is the new end of the ${what}.`
          : `${val(p)} now points back at ${val(by.get(p).next)}.`,
          { ptr: { prev: p, curr: c }, mark: { cur: [p], relax: ['e:' + p] } });
      }
      return p;
    }
    let slow = head, fast = head, prev = null;
    yield frame('init', `Start slow and fast at the head, ${val(head)}. Fast moves two nodes for every one that slow moves.`,
      { ptr: { slow, fast }, vars: { slow: val(slow), fast: val(fast) } });
    while (fast !== null && by.get(fast).next !== null) {
      prev = slow;
      slow = by.get(slow).next;
      fast = by.get(by.get(fast).next).next;
      yield frame('find', fast === null
        ? `Fast ran off the end, so slow, at ${val(slow)}, is the middle.`
        : `Fast can still move two, so slow moves on to ${val(slow)} and fast to ${val(fast)}.`,
        { ptr: { slow, fast }, vars: { slow: val(slow), fast: val(fast) } });
    }
    if (prev !== null) {
      by.get(prev).next = null;
      yield frame('cut', `Cut the list after ${val(prev)}. The first half is ${order(head)}. The second half starts at ${val(slow)}.`,
        { ptr: { slow }, mark: { cur: [slow] } });
    }
    const second = yield* reverseList(slow, 'second half');
    let a = head, b = second, same = true;
    yield frame('compare', `Read the first half from ${val(a)} and the reversed second half from ${val(b)} at the same time.`,
      { ptr: { left: a, right: b }, vars: { left: val(a), right: val(b) } });
    while (a !== null && b !== null) {
      if (val(a) !== val(b)) {
        yield frame('mismatch', `${val(a)} and ${val(b)} differ, so this is not a palindrome.`,
          { ptr: { left: a, right: b }, mark: { bad: [a, b] }, vars: { left: val(a), right: val(b) } });
        same = false;
        break;
      }
      yield frame('compare', `${val(a)} = ${val(b)}, so this pair matches.`,
        { ptr: { left: a, right: b }, mark: { cmp: [a, b] }, vars: { left: val(a), right: val(b) } });
      settled.push(a, b);
      a = by.get(a).next; b = by.get(b).next;
    }
    const back = yield* reverseList(second, 'second half, put back');
    if (prev !== null) by.get(prev).next = back;
    yield frame('restore', prev === null
      ? 'Only one node, so the list is unchanged.'
      : `Reattach ${val(prev)} to ${val(back)}. The list reads ${order(head)} again.`,
      { ptr: {}, vars: { same } });
    yield frame('answer', same
      ? `Palindrome: every pair matched, and the list is restored to ${order(head)}.`
      : `Not a palindrome: the first mismatch was between ${val(a)} and ${val(b)}. The list is restored.`,
      { answer: same });
  },
  test(arr, frames) {
    const want = arr.join() === [...arr].reverse().join();
    const ans = frames.find(f => 'answer' in f);
    if (!ans) return 'no answer frame';
    if (ans.answer !== want) return `answered ${ans.answer}, expected ${want}`;
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = last.head; id !== null && got.length <= arr.length; id = by.get(id).next) got.push(by.get(id).v);
    if (JSON.stringify(got) !== JSON.stringify(arr)) return `list was left as [${got}], expected [${arr}]`;
  },
};
