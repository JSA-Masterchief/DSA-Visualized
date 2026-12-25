// Add two numbers stored as lists of digits, least significant digit first. Walk both lists together, add the two
// digits and the carry, write the ones digit as a new result node, and keep the carry for the next position.
// The two input numbers are shown as chip rows; the result is the linked list.

function parse(text) {
  const [pa, pb, ...extra] = text.split('|');
  if (pb === undefined || extra.length) throw new Error('Write two numbers, digits in reverse order, with a bar between: 2, 4, 3 | 5, 6, 4');
  const digits = s => {
    const d = s.split(/[\s,]+/).filter(Boolean).map(Number);
    if (!d.length || d.some(x => !Number.isInteger(x) || x < 0 || x > 9)) throw new Error('Use single digits from 0 to 9, separated by commas.');
    if (d.length > 6) throw new Error('Keep each number to 6 digits or fewer.');
    return d;
  };
  return { a: digits(pa), b: digits(pb) };
}

function format(v) { return v.a.join(', ') + ' | ' + v.b.join(', '); }

function random(n, rnd) {
  return { a: Array.from({ length: rnd(1, 5) }, () => rnd(0, 9)), b: Array.from({ length: rnd(1, 5) }, () => rnd(0, 9)) };
}

const numOf = d => Number(d.slice().reverse().join(''));

export default {
  viz: 'list',
  input: {
    value: { a: [2, 4, 3], b: [5, 6, 4] },
    parse, format, random,
    presets: {
      'Carry runs into a new digit': { a: [9, 9, 9], b: [1] },
      'Lists of different length': { a: [2, 4, 3, 7], b: [5, 6] },
      'Both numbers are zero': { a: [0], b: [0] },
    },
  },
  legend: [{ cls: 'cur', label: 'digits being added now' }, { cls: 'done', label: 'already added' },
    { cls: 'frontier', label: 'carry waiting for the next position' }],
  code: {
    cpp: `
struct Node { int val; Node* next = nullptr; };

Node* addTwoNumbers(Node* l1, Node* l2) {
  Node dummy{0};                          // @init
  Node* tail = &dummy;                    // @init
  int carry = 0;                          // @init
  while (l1 || l2 || carry) {             // @loop
    int x = l1 ? l1->val : 0;             // @digits
    int y = l2 ? l2->val : 0;             // @digits
    int sum = x + y + carry;              // @digits
    carry = sum / 10;                     // @carry
    tail->next = new Node{sum % 10};      // @write
    tail = tail->next;                    // @write
    if (l1) l1 = l1->next;                // @advance
    if (l2) l2 = l2->next;                // @advance
  }
  return dummy.next;                      // @end
}`,
    py: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def add_two_numbers(l1, l2):
    dummy = tail = Node(0)                # @init
    carry = 0                             # @init
    while l1 or l2 or carry:              # @loop
        x = l1.val if l1 else 0           # @digits
        y = l2.val if l2 else 0           # @digits
        total = x + y + carry             # @digits
        carry = total // 10               # @carry
        tail.next = Node(total % 10)      # @write
        tail = tail.next                  # @write
        l1 = l1.next if l1 else None      # @advance
        l2 = l2.next if l2 else None      # @advance
    return dummy.next                     # @end`,
    js: `
function addTwoNumbers(l1, l2) {
  const dummy = { val: 0, next: null };   // @init
  let tail = dummy, carry = 0;            // @init
  while (l1 || l2 || carry) {             // @loop
    const x = l1 ? l1.val : 0;            // @digits
    const y = l2 ? l2.val : 0;            // @digits
    const sum = x + y + carry;            // @digits
    carry = Math.floor(sum / 10);         // @carry
    tail.next = { val: sum % 10, next: null };   // @write
    tail = tail.next;                     // @write
    if (l1) l1 = l1.next;                 // @advance
    if (l2) l2 = l2.next;                 // @advance
  }
  return dummy.next;                      // @end
}`,
  },
  *run({ a, b }) {
    const R = [];                                                    // result nodes, in list order
    const slotOf = () => Object.fromEntries(R.map((n, i) => [n.id, i]));
    const chips = (d, k, prefix) => d.map((x, i) => ({ id: prefix + i, label: String(x), cls: i < k ? 'done' : i === k ? 'cur' : '' }));
    const frame = (at, say, { k, carry = 0, x = null, y = null, sum = null, curr = null, mark = {} }) => ({
      at, say,
      nodes: R.map(n => ({ ...n })),
      head: R.length ? R[0].id : null,
      slots: slotOf(),
      ptr: curr ? { curr } : {},
      mark,
      lists: [
        { title: `first number = ${numOf(a)}`, items: chips(a, k, 'a') },
        { title: `second number = ${numOf(b)}`, items: chips(b, k, 'b') },
      ],
      vars: { carry, x, y, sum },
    });
    let carry = 0, k = 0;
    yield frame('init', `Start at the ones digits of both numbers, with carry 0. Digits are stored ones first, so they add in the order they are given.`,
      { k, carry });
    while (k < Math.max(a.length, b.length) || carry) {
      const x = k < a.length ? a[k] : 0, y = k < b.length ? b[k] : 0;
      const sum = x + y + carry;
      yield frame('digits', `${x} + ${y} + carry ${carry} = ${sum}.`, { k, carry, x, y, sum });
      carry = Math.floor(sum / 10);
      yield frame('carry', carry
        ? `${sum} is ten or more, so the carry is ${carry} and the digit to write is ${sum % 10}.`
        : `${sum} is less than ten, so there is no carry and the digit to write is ${sum}.`,
        { k, carry, x, y, sum });
      const id = 'r' + R.length;
      if (R.length) R[R.length - 1].next = id;
      R.push({ id, v: sum % 10, next: null });
      yield frame('write', `Write ${sum % 10} as the next result node. The carry of ${carry} waits for the next position.`,
        { k, carry, x, y, sum, curr: id, mark: { cur: [id], done: R.slice(0, -1).map(n => n.id) } });
      k++;
      yield frame('advance', `Move both numbers one digit to the left. ${k < Math.max(a.length, b.length) || carry ? 'There is more to add.' : 'Both numbers are used up.'}`,
        { k, carry, curr: id, mark: { done: R.map(n => n.id) } });
    }
    const digitsOut = R.map(n => n.v).join(' → ');
    yield frame('end', `Done. The list reads ${digitsOut}. Read backwards, the digits make ${numOf(R.map(n => n.v))}, which is ${numOf(a)} + ${numOf(b)}.`,
      { k, mark: { done: R.map(n => n.id) } });
  },
  test({ a, b }, frames) {
    const last = frames[frames.length - 1];
    const by = new Map(last.nodes.map(n => [n.id, n]));
    const got = [];
    for (let id = last.head; id !== null && got.length <= 20; id = by.get(id).next) got.push(by.get(id).v);
    if (numOf(got) !== numOf(a) + numOf(b)) return `list reads [${got}] = ${numOf(got)}, expected ${numOf(a) + numOf(b)}`;
  },
};
