// Floyd's cycle detection (tortoise and hare). Slow moves one node per turn and fast moves two. If the list has a
// cycle, fast laps around and meets slow inside it. Then a second pointer starts at the head and both move one
// node per turn: they meet exactly where the cycle begins.

function parse(text) {
  const [l, r] = text.split('|');
  if (r === undefined) throw new Error('Write the values, then | and the index the tail links back to (-1 for none): 3, 2, 0, -4 | 1');
  const vals = (l || '').split(/[\s,]+/).filter(Boolean).map(Number);
  if (!vals.length || vals.some(x => !Number.isFinite(x))) throw new Error('Write the node values as numbers, separated by commas.');
  if (vals.length > 12) throw new Error('Keep the list to 12 nodes or fewer.');
  const pos = Number(r.trim());
  if (!Number.isInteger(pos) || pos < -1 || pos >= vals.length) throw new Error(`The link index must be -1 (no cycle) or 0 to ${vals.length - 1}.`);
  return { vals, pos };
}

function format({ vals, pos }) {
  return `${vals.join(', ')} | ${pos}`;
}

function random(n, rnd) {
  const s = new Set();
  while (s.size < n) s.add(rnd(1, 30));
  return { vals: [...s], pos: Math.random() < 0.75 ? rnd(0, n - 1) : -1 };
}

export default {
  viz: 'list',
  input: {
    value: parse('3, 2, 0, -4, 8, 1, 5 | 2'),
    size: [3, 8], parse, format, random,
    presets: {
      'Cycle back to the head': parse('1, 2, 3, 4, 5 | 0'),
      'No cycle at all': parse('1, 2, 3, 4 | -1'),
      'Long tail, short loop': parse('1, 2, 3, 4, 5, 6, 7, 8 | 5'),
    },
  },
  legend: [{ cls: 'cmp', label: 'slow / fast pointers' }, { cls: 'done', label: 'where they meet' },
    { cls: 'cur', label: 'cycle start (answer)' }],
  code: {
    cpp: `
ListNode* detectCycle(ListNode* head) {
  ListNode *slow = head, *fast = head;            // @init
  while (fast && fast->next) {                    // @step
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) break;                      // @meet
  }
  if (!fast || !fast->next) return nullptr;       // @nocycle
  slow = head;                                    // @reset
  while (slow != fast) {                          // @find
    slow = slow->next;
    fast = fast->next;
  }
  return slow;                                    // @answer
}`,
    py: `
def detect_cycle(head):
    slow = fast = head                            # @init
    while fast and fast.next:                     # @step
        slow = slow.next
        fast = fast.next.next
        if slow is fast:                          # @meet
            break
    if not fast or not fast.next:
        return None                               # @nocycle
    slow = head                                   # @reset
    while slow is not fast:                       # @find
        slow = slow.next
        fast = fast.next
    return slow                                   # @answer`,
    js: `
function detectCycle(head) {
  let slow = head, fast = head;                   // @init
  while (fast && fast.next) {                     // @step
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) break;                     // @meet
  }
  if (!fast || !fast.next) return null;           // @nocycle
  slow = head;                                    // @reset
  while (slow !== fast) {                         // @find
    slow = slow.next;
    fast = fast.next;
  }
  return slow;                                    // @answer
}`,
  },
  *run({ vals, pos }) {
    const n = vals.length;
    const nx = i => (i + 1 < n ? i + 1 : pos >= 0 ? pos : null);      // index of the next node, or null
    const id = i => 'n' + i;
    const val = i => (i === null ? 'null' : vals[i]);
    const N = vals.map((v, i) => ({ id: id(i), v, next: nx(i) === null ? null : id(nx(i)) }));
    const slots = Object.fromEntries(N.map((x, i) => [x.id, i]));
    const backEdge = pos >= 0 ? { relax: ['e:' + id(n - 1)] } : {};   // the tail's link back into the list
    const frame = (at, say, { s = null, f = null, mark = {}, vars = {} } = {}) => ({
      at, say,
      nodes: N.map(x => ({ ...x })), head: id(0), slots,
      ptr: { slow: s === null ? null : id(s), fast: f === null ? null : id(f) },
      mark: { ...backEdge, ...mark },
      vars: { slow: val(s), fast: val(f), ...vars },
    });
    let s = 0, f = 0;
    yield frame('init', `Both pointers start at the head, ${vals[0]}. Slow will take one step a turn, fast two.`, { s, f });
    let met = false;
    while (f !== null && nx(f) !== null) {
      s = nx(s);
      f = nx(nx(f));
      if (f !== null && f === s) {
        met = true;
        yield frame('meet', `Slow and fast meet at ${vals[s]}. A meeting can only happen inside a loop, so there is a cycle.`,
          { s, f, mark: { done: [id(s)] } });
        break;
      }
      yield frame('step', f === null ? `Fast ran off the end at null. Slow is at ${vals[s]}.`
        : `Slow moves to ${vals[s]}, fast moves two to ${vals[f]}. Not the same node yet.`, { s, f });
    }
    if (!met) {
      yield frame('nocycle', 'Fast reached null, so the list ends and has no cycle.', { s, f, vars: { result: 'no cycle' } });
      const last = frame('answer', 'No cycle. The answer is null.', { vars: { result: 'no cycle' } });
      last.answer = -1;
      yield last;
      return;
    }
    s = 0;
    yield frame('reset', 'Move slow back to the head. Now both move one node per turn.', { s, f, mark: { done: [id(f)] } });
    while (s !== f) {
      s = nx(s);
      f = nx(f);
      yield frame('find', s === f ? `Slow and fast are both at ${vals[s]}. They meet here.` : `Slow ${vals[s]}, fast ${vals[f]}. Not the same yet.`, { s, f });
    }
    const last = frame('answer', `They meet at ${vals[s]}, index ${s}. That is where the cycle starts.`,
      { s, f, mark: { cur: [id(s)] }, vars: { result: `index ${s}` } });
    last.answer = s;
    yield last;
  },
  test({ vals, pos }, frames) {
    // independent check: walk from the head and record each index; the first index seen twice is the cycle start
    const n = vals.length, seen = new Set();
    let i = 0;
    while (i !== null && !seen.has(i)) { seen.add(i); i = i + 1 < n ? i + 1 : pos >= 0 ? pos : null; }
    const want = i === null ? -1 : i;
    const last = frames[frames.length - 1];
    if (last.answer !== want) return `cycle start: got ${last.answer}, expected ${want}`;
  },
};
