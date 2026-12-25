// Reverse nodes in k-group: reverse every full block of k nodes, then re-link each reversed block to the one before it.
// A block shorter than k at the end is left alone. Nodes keep their slots, so a reversed block shows its arrows flipping.

function parse(text) {
  const [kp, lp, ...extra] = text.split('|');
  if (lp === undefined || extra.length) throw new Error('Write k, then | and the list, like 3 | 1, 2, 3, 4, 5');
  const k = Number(kp.trim());
  if (!Number.isInteger(k) || k < 1 || k > 6) throw new Error('k must be a whole number from 1 to 6.');
  const arr = lp.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!arr.length || arr.some(x => !Number.isInteger(x))) throw new Error('Use whole numbers separated by commas, like 1, 2, 3.');
  if (arr.length > 12) throw new Error('Keep the list to 12 nodes or fewer.');
  return { k, arr };
}

function format(v) { return v.k + ' | ' + v.arr.join(', '); }

function random(n, rnd) {
  const len = Math.max(4, Math.min(n, 9));
  return { k: rnd(2, 4), arr: Array.from({ length: len }, () => rnd(1, 99)) };
}

export default {
  viz: 'list',
  input: {
    value: { k: 3, arr: [1, 2, 3, 4, 5, 6, 7] },
    parse, format, random,
    presets: {
      'Leftover shorter than k': { k: 3, arr: [1, 2, 3, 4, 5] },
      'k = 1 changes nothing': { k: 1, arr: [5, 6, 7] },
      'k bigger than the list': { k: 6, arr: [1, 2, 3, 4] },
    },
  },
  legend: [{ cls: 'cur', label: 'block being reversed' }, { cls: 'done', label: 'block reversed and linked' },
    { cls: 'dim', label: 'fewer than k left: unchanged' }, { cls: 'relax', label: 'arrow just re-linked' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; };

Node* reverseKGroup(Node* head, int k) {
  Node* newHead = head;               // @init
  Node* prevEnd = nullptr;            // @init
  Node* cur = head;                   // @init
  while (cur) {                       // @block
    Node* kth = cur;                  // @find
    for (int i = 1; i < k && kth; i++)  // @find
      kth = kth->next;                // @find
    if (!kth) break;                  // @short
    Node* after = kth->next;          // @save
    Node* prev = after;               // @flip
    Node* c = cur;                    // @flip
    while (c != after) {              // @flip
      Node* nxt = c->next;            // @flip
      c->next = prev;                 // @flip
      prev = c;                       // @flip
      c = nxt;                        // @flip
    }
    if (prevEnd) prevEnd->next = kth; // @link
    else newHead = kth;               // @link
    prevEnd = cur;                    // @link
    cur = after;                      // @advance
  }
  return newHead;                     // @end
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_k_group(head, k):
    new_head, prev_end, cur = head, None, head   # @init
    while cur:                                    # @block
        kth = cur                                 # @find
        for _ in range(k - 1):                    # @find
            if kth is None:
                break
            kth = kth.next                        # @find
        if kth is None:                           # @short
            break
        after = kth.next                          # @save
        prev, c = after, cur                      # @flip
        while c is not after:                     # @flip
            nxt = c.next                          # @flip
            c.next = prev                         # @flip
            prev, c = c, nxt                      # @flip
        if prev_end:                              # @link
            prev_end.next = kth                   # @link
        else:
            new_head = kth                        # @link
        prev_end, cur = cur, after                # @advance
    return new_head                               # @end`,
    js: `
function reverseKGroup(head, k) {
  let newHead = head, prevEnd = null, cur = head;   // @init
  while (cur) {                       // @block
    let kth = cur;                    // @find
    for (let i = 1; i < k && kth; i++) kth = kth.next;   // @find
    if (!kth) break;                  // @short
    const after = kth.next;           // @save
    let prev = after, c = cur;        // @flip
    while (c !== after) {             // @flip
      const nxt = c.next;             // @flip
      c.next = prev; prev = c; c = nxt;   // @flip
    }
    if (prevEnd) prevEnd.next = kth;  // @link
    else newHead = kth;               // @link
    prevEnd = cur; cur = after;       // @advance
  }
  return newHead;                     // @end
}`,
  },
  *run({ k, arr }) {
    const N = arr.map((v, i) => ({ id: 'n' + i, v, next: i + 1 < arr.length ? 'n' + (i + 1) : null }));
    const by = new Map(N.map(n => [n.id, n]));
    const slots = Object.fromEntries(N.map((n, i) => [n.id, i]));   // nodes never move; only arrows flip
    let head = N[0].id;
    const done = [];                                                  // nodes in finished blocks
    const val = id => (id === null ? 'null' : by.get(id).v);
    const order = h => { const out = []; for (let id = h; id !== null; id = by.get(id).next) out.push(by.get(id).v); return out.join(' → '); };
    const frame = (at, say, { ptr = {}, mark = {}, vars = {} } = {}) => ({
      at, say, nodes: N.map(n => ({ ...n })), head, slots, ptr,
      mark: { done: [...done], ...mark }, vars,
    });
    let prevEnd = null, cur = head;
    yield frame('init', `Reverse every block of ${k}. The list reads ${order(head)}, and the first block starts at ${val(cur)}.`,
      { ptr: { curr: cur }, vars: { k } });
    while (cur !== null) {
      const block = [cur];
      while (block.length < k && by.get(block[block.length - 1]).next !== null) block.push(by.get(block[block.length - 1]).next);
      if (block.length < k) {
        yield frame('short', `Only ${block.length} node${block.length === 1 ? '' : 's'} left, fewer than ${k}, so they stay as they are.`,
          { ptr: { curr: cur }, mark: { dim: block } });
        break;
      }
      const kth = block[k - 1], after = by.get(kth).next;
      yield frame('find', `Walk ${k} nodes from ${val(cur)} to ${val(kth)}. That is one full block, and the node after it is ${val(after)}.`,
        { ptr: { curr: cur, k: kth }, mark: { cur: block }, vars: { k } });
      let prev = after, c = cur;
      while (c !== after) {
        const nx = by.get(c).next;
        by.get(c).next = prev;
        prev = c; c = nx;
        yield frame('flip', `${val(prev)} now points at ${val(by.get(prev).next)}, so this block runs backwards from here.`,
          { ptr: { prev, curr: c === after ? null : c }, mark: { cur: [prev], relax: ['e:' + prev] } });
      }
      if (prevEnd === null) head = kth;
      else by.get(prevEnd).next = kth;
      yield frame('link', prevEnd === null
        ? `The first block is reversed, so ${val(kth)} is the new head.`
        : `${val(prevEnd)} now points at ${val(kth)}, the new front of this block.`,
        { ptr: { curr: cur }, mark: { cur: [kth], relax: prevEnd === null ? [] : ['e:' + prevEnd] } });
      done.push(...block);
      prevEnd = cur; cur = after;
      if (cur !== null) yield frame('advance', `The next block starts at ${val(cur)}. Repeat the same steps from there.`,
        { ptr: { curr: cur } });
    }
    const leftover = N.map(n => n.id).filter(id => !done.includes(id));
    const fin = frame('end', `Done. The list reads ${order(head)}.`, { mark: { dim: leftover } });
    const chain = []; for (let id = head; id !== null; id = by.get(id).next) chain.push(id);
    fin.slots = Object.fromEntries(chain.map((id, i) => [id, i]));   // lay the result out in its final order
    yield fin;
  },
  test({ k, arr }, frames) {
    const want = [];
    for (let i = 0; i < arr.length; i += k) {
      const b = arr.slice(i, i + k);
      want.push(...(b.length === k ? b.reverse() : b));
    }
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = last.head; id !== null && got.length <= arr.length; id = by.get(id).next) got.push(by.get(id).v);
    if (JSON.stringify(got) !== JSON.stringify(want)) return `list reads [${got}], expected [${want}]`;
  },
};
