// Balanced brackets: read the text left to right. Every opening bracket goes on a stack. Every closing bracket must
// match the top of the stack, which is the most recent opening bracket still waiting. If the stack is empty, or the
// top is the wrong kind, the text is not balanced. At the end, the stack must be empty.

const OPEN = '([{';
const PAIRS = { ')': '(', ']': '[', '}': '{' };

function parse(text) {
  const t = text.replace(/\s+/g, '');
  if (!t) throw new Error('Type some brackets, like {[()]}.');
  if (!/^[()[\]{}]+$/.test(t)) throw new Error('Use only brackets: ( ) [ ] { }.');
  if (t.length > 16) throw new Error('Keep it to 16 brackets or fewer.');
  return t;
}

function random(n, rnd) {
  const len = Math.min(14, Math.max(4, n));
  if (Math.random() < 0.6) {
    // build a balanced string: close only when the stack has to be emptied or a coin says so
    const even = len - (len % 2), out = [], st = [];
    for (let k = 0; k < even; k++) {
      if (st.length && (Math.random() < 0.5 || st.length >= even - k)) out.push(Object.keys(PAIRS)[OPEN.indexOf(st.pop())]);
      else { const t = rnd(0, 2); st.push(OPEN[t]); out.push(OPEN[t]); }
    }
    return out.join('');
  }
  return Array.from({ length: len }, () => '()[]{}'[rnd(0, 5)]).join('');
}

export default {
  viz: 'stack',
  input: {
    kind: 'text', value: '{[()]}', parse, random,
    presets: {
      'Nested and balanced': '{[()()]}',
      'Crossed pairs (a mismatch)': '([)]',
      'Never closed': '((()',
    },
  },
  legend: [{ cls: 'cur', label: 'being read or pushed' }, { cls: 'done', label: 'matched pair' },
    { cls: 'bad', label: 'mismatch or left open' }],
  code: {
    cpp: `
bool balanced(const string& s) {
  stack<char> open;
  for (char c : s) {                        // @scan
    if (c == '(' || c == '[' || c == '{') {
      open.push(c);                         // @push
    } else {
      char want = c == ')' ? '(' : c == ']' ? '[' : '{';
      if (open.empty()) return false;       // @bad
      if (open.top() != want) return false; // @mismatch
      open.pop();                           // @pop
    }
  }
  return open.empty();                      // @end
}`,
    py: `
def balanced(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:                             # @scan
        if c in '([{':
            stack.append(c)                 # @push
        elif not stack:
            return False                    # @bad
        elif stack[-1] != pairs[c]:
            return False                    # @mismatch
        else:
            stack.pop()                     # @pop
    return not stack                        # @end`,
    js: `
function balanced(s) {
  const open = [], pairs = { ')': '(', ']': '[', '}': '{' };
  for (const c of s) {                      // @scan
    if ('([{'.includes(c)) {
      open.push(c);                         // @push
    } else if (open.length === 0) {
      return false;                         // @bad
    } else if (open[open.length - 1] !== pairs[c]) {
      return false;                         // @mismatch
    } else {
      open.pop();                           // @pop
    }
  }
  return open.length === 0;                 // @end
}`,
  },
  *run(text) {
    const T = [...text];
    let st = [];                            // { id, v, idx }: the open brackets waiting
    const matched = [];                     // token indexes already paired off
    const top = () => (st.length ? st[st.length - 1].v : 'empty');
    const frame = (at, say, { i = null, tmark = {}, mark = {}, result = '-' } = {}) => ({
      at, say, kind: 'stack',
      tokens: T,
      tmark: { done: [...matched], ...tmark },
      ptr: i === null ? {} : { i },
      items: st.map(x => ({ id: x.id, v: x.v })),
      mark,
      vars: { i: i === null ? '-' : i, top: top(), result },
    });
    for (let i = 0; i < T.length; i++) {
      const c = T[i];
      yield frame('scan', `Read ${c} at position ${i}.`, { i, tmark: { cur: [i] } });
      if (OPEN.includes(c)) {
        st.push({ id: 't' + i, v: c, idx: i });
        yield frame('push', `${c} opens a pair, so push it on the stack.`, { i, tmark: { cur: [i] }, mark: { cur: ['t' + i] } });
        continue;
      }
      if (st.length === 0) {
        yield frame('bad', `${c} closes nothing: the stack is empty. Not balanced.`, { i, tmark: { bad: [i] }, result: 'not balanced' });
        const f = frame('end', `Stopped at position ${i}: an unmatched ${c}.`, { tmark: { bad: [i] }, result: 'not balanced' });
        f.answer = false;
        yield f;
        return;
      }
      const t = st[st.length - 1];
      if (t.v !== PAIRS[c]) {
        yield frame('mismatch', `${c} does not close ${t.v}, the bracket on top. Not balanced.`,
          { i, tmark: { bad: [i, t.idx] }, mark: { bad: [t.id] }, result: 'not balanced' });
        const f = frame('end', `Stopped at position ${i}: ${t.v} and ${c} do not match.`, { tmark: { bad: [i, t.idx] }, result: 'not balanced' });
        f.answer = false;
        yield f;
        return;
      }
      st.pop();
      matched.push(t.idx, i);
      yield frame('pop', `${c} closes ${t.v}. Pop ${t.v} off: that pair is finished.`, { i, tmark: { cur: [i] } });
    }
    if (st.length) {
      const f = frame('end', `The text ends with ${st.length} bracket${st.length > 1 ? 's' : ''} still open. Not balanced.`,
        { mark: { bad: st.map(x => x.id) }, result: 'not balanced' });
      f.answer = false;
      yield f;
      return;
    }
    const f = frame('end', 'Every opening bracket found its partner, in the right order. Balanced.', { result: 'balanced' });
    f.answer = true;
    yield f;
  },
  test(text, frames) {
    const st = [];
    let want = true;
    for (const c of text) {
      if (OPEN.includes(c)) st.push(c);
      else if (!st.length || st.pop() !== PAIRS[c]) { want = false; break; }
    }
    if (want && st.length) want = false;
    const last = frames[frames.length - 1];
    if (last.answer !== want) return `balanced: got ${last.answer}, expected ${want}`;
  },
};
