// Generate parentheses: build every balanced string of n pairs. The decision at each step is which bracket comes next.
// An opening bracket is allowed while fewer than n are used. A closing bracket is allowed only while there are more
// opening brackets than closing ones, so the string never closes something that was not opened. Those two rules cut
// off every dead end: each branch of the tree leads to a valid string.
export default {
  viz: 'tree',
  input: {
    kind: 'number', value: 3, range: [1, 4],
    presets: { 'One pair': 1, 'Two pairs': 2, 'Four pairs (14 answers)': 4 },
  },
  legend: [
    { cls: 'cur', label: 'on the current path' },
    { cls: 'visited', label: 'finished branch' },
    { cls: 'done', label: 'a balanced string (answer)' },
  ],
  code: {
    cpp: `
void build(int open, int close, int n, string& cur, vector<string>& out) {  // @start
  if ((int)cur.size() == 2 * n) {                          // @found
    out.push_back(cur);
    return;
  }
  if (open < n) {                                          // @open
    cur += '(';
    build(open + 1, close, n, cur, out);
    cur.pop_back();                                        // @undo
  }
  if (close < open) {                                      // @close
    cur += ')';
    build(open, close + 1, n, cur, out);
    cur.pop_back();                                        // @undo
  }
}

vector<string> generateParenthesis(int n) {
  vector<string> out;
  string cur;
  build(0, 0, n, cur, out);
  return out;                                              // @done
}`,
    py: `
def build(opened, closed, n, cur, out):                    # @start
    if len(cur) == 2 * n:                                  # @found
        out.append("".join(cur))
        return
    if opened < n:                                         # @open
        cur.append("(")
        build(opened + 1, closed, n, cur, out)
        cur.pop()                                          # @undo
    if closed < opened:                                    # @close
        cur.append(")")
        build(opened, closed + 1, n, cur, out)
        cur.pop()                                          # @undo

def generate_parenthesis(n):
    out = []
    build(0, 0, n, [], out)
    return out                                             # @done`,
    js: `
function build(open, close, n, cur, out) {                 // @start
  if (cur.length === 2 * n) {                              // @found
    out.push(cur.join(''));
    return;
  }
  if (open < n) {                                          // @open
    cur.push('(');
    build(open + 1, close, n, cur, out);
    cur.pop();                                             // @undo
  }
  if (close < open) {                                      // @close
    cur.push(')');
    build(open, close + 1, n, cur, out);
    cur.pop();                                             // @undo
  }
}

function generateParenthesis(n) {
  const out = [];
  build(0, 0, n, [], out);
  return out;                                              // @done
}`,
  },
  *run(n) {
    const nodes = [], found = [], finished = new Set(), elabel = {}, pathIds = [];
    let nid = 0;
    const mk = (s, o, c) => { const node = { id: 'k' + nid++, label: s || 'start', o, c, children: [] }; nodes.push(node); return node; };
    const root = mk('', 0, 0);
    const frame = (at, say, rem = {}) => {
      const done = new Set(found.map(r => r.nodeId));
      return {
        at, say,
        nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
        root: root.id,
        note: Object.fromEntries(nodes.map(x => [x.id, `open ${x.o} · close ${x.c}`])),
        mark: { cur: pathIds.slice(), visited: [...finished].filter(id => !done.has(id)), done: [...done] },
        edge: Object.fromEntries(nodes.flatMap(x => x.children.map(c => [`${x.id}-${c}`, pathIds.includes(c) ? 'cur' : 'tree']))),
        elabel: { ...elabel },
        lists: [{ title: `balanced strings found (${found.length})`, items: found.map(r => ({ id: r.id, label: r.label, cls: 'done' })) }],
        vars: { n, opened: rem.o ?? 0, closed: rem.c ?? 0, length: rem.s ? rem.s.length : 0 },
      };
    };
    function* go(node, s, o, c) {
      pathIds.push(node.id);
      if (s.length === 2 * n) {
        found.push({ id: 'r' + found.length, label: s, nodeId: node.id });
        yield frame('found', `"${s}" uses all ${n} pairs and every ')' has its '(': a balanced string. Record it.`, { s, o, c });
      } else {
        yield frame('start', `"${s}" so far: ${o} '(' and ${c} ')'. Next, try '(' or ')'.`, { s, o, c });
        if (o < n) {
          const ch = mk(s + '(', o + 1, c);
          node.children.push(ch.id);
          elabel[`${node.id}-${ch.id}`] = '(';
          yield frame('open', `Add '(' : ${o + 1} of ${n} opening brackets used.`, { s, o, c });
          yield* go(ch, s + '(', o + 1, c);
          finished.add(ch.id);
          yield frame('undo', `Remove the '(' and go back to "${s}".`, { s, o, c });
        }
        if (c < o) {
          const ch = mk(s + ')', o, c + 1);
          node.children.push(ch.id);
          elabel[`${node.id}-${ch.id}`] = ')';
          yield frame('close', `Add ')' : it closes one of the ${o} open brackets.`, { s, o, c });
          yield* go(ch, s + ')', o, c + 1);
          finished.add(ch.id);
          yield frame('undo', `Remove the ')' and go back to "${s}".`, { s, o, c });
        } else {
          yield frame('close', `No ')' here: there are ${c} closed and ${o} open, so a ')' would close nothing. Not allowed.`, { s, o, c });
        }
      }
      pathIds.pop();
    }
    yield* go(root, '', 0, 0);
    yield { ...frame('done', `${found.length} balanced strings use ${n} pair${n === 1 ? '' : 's'}.`), result: found.map(r => r.label) };
  },
  test(n, frames) {
    const last = frames[frames.length - 1];
    const want = [];
    for (let m = 0; m < 1 << (2 * n); m++) {
      let s = '';
      for (let b = 0; b < 2 * n; b++) s += (m >> b) & 1 ? ')' : '(';
      let bal = 0, ok = true;
      for (const ch of s) { bal += ch === '(' ? 1 : -1; if (bal < 0) { ok = false; break; } }
      if (ok && bal === 0) want.push(s);
    }
    const got = [...last.result].sort(), exp = want.sort();
    if (JSON.stringify(got) !== JSON.stringify(exp)) return `found ${got.length} strings, expected ${exp.length}`;
  },
};
