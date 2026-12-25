// Infix to postfix (the shunting-yard method). Operands go straight to the output. Operators wait on a stack, and
// before one is pushed, any waiting operator that binds at least as tightly is moved to the output. Brackets open
// a group that is only released when its closing bracket arrives. The output is the same sum written so that a
// computer can evaluate it with no brackets and no precedence rules.

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
const isOperand = c => /^[a-z0-9]$/i.test(c);

function parse(text) {
  const T = [...text.replace(/\s+/g, '')];
  if (!T.length) throw new Error('Type an expression, like a + b * c.');
  if (T.length > 15) throw new Error('Keep it to 15 symbols or fewer.');
  let expectOperand = true, depth = 0;
  for (const t of T) {
    if (expectOperand) {
      if (t === '(') { depth++; continue; }
      if (isOperand(t)) { expectOperand = false; continue; }
      throw new Error(`Expected a letter, a digit or ( here, not "${t}". Use one letter or digit per operand.`);
    }
    if (t === ')') { if (--depth < 0) throw new Error('A ) has no ( to close. Check the brackets.'); continue; }
    if (t in PREC) { expectOperand = true; continue; }
    throw new Error(`Expected an operator (+ - * / ^) here, not "${t}".`);
  }
  if (expectOperand) throw new Error('The expression ends too early: finish with a letter or a digit.');
  if (depth) throw new Error('Check the brackets: a ( is not closed.');
  return T;
}

function format(T) { return T.join(' '); }

function random(n, rnd) {
  const k = Math.min(5, Math.max(2, Math.round(n / 2)));
  const T = [];
  for (let j = 0; j < k; j++) {
    T.push('abcde'[j]);
    if (j < k - 1) T.push('+-*/^'[rnd(0, 4)]);
  }
  if (k >= 3 && Math.random() < 0.5) {         // wrap a run of operands in brackets
    const s = rnd(0, k - 2), e = rnd(s + 1, k - 1);
    T.splice(2 * e + 1, 0, ')');
    T.splice(2 * s, 0, '(');
  }
  return T;
}

// Independent check: a precedence-climbing parser that builds the postfix string directly.
function reference(T) {
  let p = 0;
  const primary = () => {
    const t = T[p++];
    if (t === '(') { const e = expr(1); p++; return e; }
    return [t];
  };
  const expr = min => {
    let lhs = primary();
    while (p < T.length && T[p] in PREC && PREC[T[p]] >= min) {
      const op = T[p++];
      const rhs = expr(op === '^' ? PREC[op] : PREC[op] + 1);
      lhs = [...lhs, ...rhs, op];
    }
    return lhs;
  };
  return expr(1).join('');
}

export default {
  viz: 'stack',
  input: {
    value: parse('a + b * c - d'),
    parse, format, random,
    presets: {
      'Multiply binds tighter': parse('a + b * c'),
      'Brackets change the order': parse('(a + b) * c'),
      'Power goes right to left': parse('a ^ b ^ c'),
    },
  },
  legend: [{ cls: 'cur', label: 'token being read' }, { cls: 'cmp', label: 'operator being compared' },
    { cls: 'swap', label: 'moving to the output' }, { cls: 'visited', label: 'already read' }],
  code: {
    cpp: `
int prec(char op) { return op == '^' ? 3 : (op == '*' || op == '/') ? 2 : 1; }

string toPostfix(const string& s) {
  string out;
  stack<char> ops;
  for (char c : s) {
    if (isalnum(c)) out += c;                              // @operand
    else if (c == '(') ops.push(c);                        // @lparen
    else if (c == ')') {                                   // @rparen
      while (ops.top() != '(') { out += ops.top(); ops.pop(); }   // @move
      ops.pop();
    } else {
      while (!ops.empty() && ops.top() != '(' &&           // @compare
             (prec(ops.top()) > prec(c) || (prec(ops.top()) == prec(c) && c != '^'))) {
        out += ops.top(); ops.pop();                       // @move
      }
      ops.push(c);                                         // @push
    }
  }
  while (!ops.empty()) { out += ops.top(); ops.pop(); }    // @drain
  return out;                                              // @end
}`,
    py: `
PREC = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3}

def to_postfix(s):
    out, ops = [], []
    for c in s:
        if c.isalnum():
            out.append(c)                                  # @operand
        elif c == '(':
            ops.append(c)                                  # @lparen
        elif c == ')':                                     # @rparen
            while ops[-1] != '(':
                out.append(ops.pop())                      # @move
            ops.pop()
        else:
            while ops and ops[-1] != '(' and (PREC[ops[-1]] > PREC[c] or (PREC[ops[-1]] == PREC[c] and c != '^')):   # @compare
                out.append(ops.pop())                      # @move
            ops.append(c)                                  # @push
    while ops:
        out.append(ops.pop())                              # @drain
    return ''.join(out)                                    # @end`,
    js: `
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };

function toPostfix(s) {
  const out = [], ops = [];
  for (const c of s) {
    if (/^[a-z0-9]$/i.test(c)) out.push(c);                // @operand
    else if (c === '(') ops.push(c);                       // @lparen
    else if (c === ')') {                                  // @rparen
      while (ops[ops.length - 1] !== '(') out.push(ops.pop());   // @move
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== '(' &&  // @compare
             (PREC[ops[ops.length - 1]] > PREC[c] || (PREC[ops[ops.length - 1]] === PREC[c] && c !== '^')))
        out.push(ops.pop());                               // @move
      ops.push(c);                                         // @push
    }
  }
  while (ops.length) out.push(ops.pop());                  // @drain
  return out.join('');                                     // @end
}`,
  },
  *run(T) {
    const ops = [], out = [], processed = [];
    let outId = 0;
    const topOp = () => (ops.length ? ops[ops.length - 1] : null);
    const frame = (at, say, { i = null, mark = {}, tmark = {} } = {}) => ({
      at, say, kind: 'stack',
      tokens: T,
      tmark: { visited: [...processed], cur: i === null ? [] : [i], ...tmark },
      ptr: i === null ? {} : { i },
      items: ops.map(x => ({ id: x.id, v: x.v })),
      mark,
      lists: [{ title: 'output (postfix)', items: out.map(x => ({ id: x.id, label: x.v, cls: '' })) }],
      vars: { token: i === null ? '-' : T[i], output: out.map(x => x.v).join('') || '-', top: topOp() ? topOp().v : 'empty' },
    });
    const emit = v => out.push({ id: 'o' + outId++, v });
    for (let i = 0; i < T.length; i++) {
      const c = T[i];
      if (isOperand(c)) {
        emit(c);
        yield frame('operand', `${c} is an operand. It goes straight to the output.`, { i, mark: { cur: [] } });
      } else if (c === '(') {
        ops.push({ id: 'k' + i, v: c });
        yield frame('lparen', '( opens a group. Push it, and wait for its ) before anything in the group reaches the output.', { i, mark: { cur: ['k' + i] } });
      } else if (c === ')') {
        yield frame('rparen', ') closes a group: move the operators inside it to the output, until the ( is on top.', { i });
        while (topOp().v !== '(') {
          const t = ops[ops.length - 1];
          yield frame('move', `${t.v} is inside the group, so it moves to the output.`, { i, mark: { swap: [t.id] } });
          ops.pop(); emit(t.v);
        }
        ops.pop();
        yield frame('rparen', 'Discard the ( now that its group is closed.', { i });
      } else {
        for (;;) {
          const t = topOp();
          if (!t || t.v === '(') break;
          const pop = t.v in PREC && (PREC[t.v] > PREC[c] || (PREC[t.v] === PREC[c] && c !== '^'));
          yield frame('compare', pop
            ? `${t.v} on the stack ${PREC[t.v] > PREC[c] ? 'binds tighter' : 'has the same rank'} than ${c}, so it moves to the output first.`
            : `${t.v} on the stack binds less tightly than ${c}${c === '^' ? ' (power goes right to left, so it waits)' : ''}. ${c} stays above it.`,
            { i, mark: { cmp: [t.id] } });
          if (!pop) break;
          ops.pop(); emit(t.v);
          yield frame('move', `${t.v} moves to the output.`, { i });
        }
        ops.push({ id: 'k' + i, v: c });
        yield frame('push', `Push ${c} onto the operator stack.`, { i, mark: { cur: ['k' + i] } });
      }
      processed.push(i);
    }
    while (ops.length) {
      const t = ops[ops.length - 1];
      yield frame('drain', `The input is used up, so ${t.v} moves to the output.`, { mark: { swap: [t.id] } });
      ops.pop(); emit(t.v);
    }
    const f = frame('end', `Postfix: ${out.map(x => x.v).join(' ')}. A computer can now read it left to right with no brackets.`, {});
    f.answer = out.map(x => x.v).join('');
    yield f;
  },
  test(T, frames) {
    const want = reference(T), last = frames[frames.length - 1];
    if (last.answer !== want) return `postfix is ${last.answer}, expected ${want}`;
  },
};
