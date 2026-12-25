// Palindrome partitioning: cut a string into pieces so that every piece reads the same backwards and forwards. Walk
// the string from left to right. At each start, try every end: if the piece between them is a palindrome, cut there
// and carry on from the next letter. A piece that is not a palindrome is never cut. Once the cuts reach the end,
// the pieces are one answer. Single letters are always palindromes, so every string has at least one answer.
export default {
  viz: 'tree',
  input: {
    kind: 'text', value: 'aab', maxLen: 8,
    random: (n, rnd) => Array.from({ length: rnd(3, 6) }, () => 'aabc'[rnd(0, 3)]).join(''),
    presets: {
      'Every cut works (aaaa)': 'aaaa',
      'One long palindrome (aba)': 'aba',
      'A mix of short and long palindromes (abbab)': 'abbab',
    },
  },
  legend: [
    { cls: 'cur', label: 'the piece being checked' },
    { cls: 'done', label: 'a palindrome cut, or an answer' },
    { cls: 'visited', label: 'finished branch' },
  ],
  code: {
    cpp: `
bool isPal(const string& s, int i, int j) {                // @check
  while (i < j) if (s[i++] != s[j--]) return false;
  return true;
}

void split(const string& s, int start, vector<string>& cur, vector<vector<string>>& out) {  // @start
  if (start == (int)s.size()) {                            // @found
    out.push_back(cur);
    return;
  }
  for (int end = start; end < (int)s.size(); end++) {      // @try
    if (!isPal(s, start, end)) continue;                   // @skip
    cur.push_back(s.substr(start, end - start + 1));       // @take
    split(s, end + 1, cur, out);
    cur.pop_back();                                        // @undo
  }
}

vector<vector<string>> partition(const string& s) {
  vector<vector<string>> out;
  vector<string> cur;
  split(s, 0, cur, out);
  return out;                                              // @done
}`,
    py: `
def is_pal(s, i, j):                                       # @check
    while i < j:
        if s[i] != s[j]: return False
        i, j = i + 1, j - 1
    return True

def split(s, start, cur, out):                             # @start
    if start == len(s):                                    # @found
        out.append(list(cur))
        return
    for end in range(start, len(s)):                       # @try
        if not is_pal(s, start, end): continue             # @skip
        cur.append(s[start:end + 1])                       # @take
        split(s, end + 1, cur, out)
        cur.pop()                                          # @undo

def partition(s):
    out = []
    split(s, 0, [], out)
    return out                                             # @done`,
    js: `
function isPal(s, i, j) {                                  // @check
  while (i < j) if (s[i++] !== s[j--]) return false;
  return true;
}

function split(s, start, cur, out) {                       // @start
  if (start === s.length) {                                // @found
    out.push([...cur]);
    return;
  }
  for (let end = start; end < s.length; end++) {           // @try
    if (!isPal(s, start, end)) continue;                   // @skip
    cur.push(s.slice(start, end + 1));                     // @take
    split(s, end + 1, cur, out);
    cur.pop();                                             // @undo
  }
}

function partition(s) {
  const out = [];
  split(s, 0, [], out);
  return out;                                              // @done
}`,
  },
  *run(s) {
    const n = s.length;
    const isPal = (i, j) => { while (i < j) if (s[i++] !== s[j--]) return false; return true; };
    const nodes = [], found = [], finished = new Set(), elabel = {}, pathIds = [];
    let nid = 0;
    const mk = (parts, at) => { const node = { id: 'k' + nid++, label: parts.length ? parts.join(' | ') : '∅', at, children: [] }; nodes.push(node); return node; };
    const root = mk([], 0);
    const frame = (at, say, { start = null, piece = null, pal = null } = {}) => {
      const committed = start ?? 0;
      const done = new Set(found.map(r => r.nodeId));
      return {
        at, say,
        nodes: nodes.map(x => ({ id: x.id, label: x.label, children: [...x.children] })),
        root: root.id,
        note: Object.fromEntries(nodes.map(x => [x.id, `from index ${x.at}`])),
        mark: { cur: pathIds.slice(), visited: [...finished].filter(id => !done.has(id)), done: [...done] },
        edge: Object.fromEntries(nodes.flatMap(x => x.children.map(c => [`${x.id}-${c}`, pathIds.includes(c) ? 'cur' : 'tree']))),
        elabel: { ...elabel },
        lists: [
          {
            title: pal === null ? 'the string' : `checking "${s.slice(piece[0], piece[1] + 1)}": ${pal ? 'a palindrome' : 'not a palindrome'}`,
            items: [...s].map((ch, i) => ({
              id: 'c' + i, label: ch,
              cls: piece && i >= piece[0] && i <= piece[1] ? 'cur' : (i < committed ? 'done' : ''),
            })),
          },
          { title: `partitions found (${found.length})`, items: found.map(r => ({ id: r.id, label: r.label, cls: 'done' })) },
        ],
        vars: { from: start ?? '-', pieces: pathIds.length ? pathIds.length - 1 : 0, length: n },
      };
    };
    function* split(node, start, parts) {
      pathIds.push(node.id);
      if (start === n) {
        const label = parts.join(' | ');
        found.push({ id: 'r' + found.length, label, nodeId: node.id });
        yield frame('found', `The cuts reach the end: ${label}. Every piece is a palindrome, so record it.`, { start });
      } else {
        yield frame('start', `Start at index ${start} (letter "${s[start]}"). Try each piece that begins here.`, { start });
        for (let end = start; end < n; end++) {
          const piece = s.slice(start, end + 1), pal = isPal(start, end);
          yield frame('check', `Is "${piece}" a palindrome? ${pal ? 'Yes: it reads the same both ways.' : 'No: the ends differ, so no cut here.'}`, { start, piece: [start, end], pal });
          if (!pal) continue;
          const child = mk([...parts, piece], end + 1);
          node.children.push(child.id);
          elabel[`${node.id}-${child.id}`] = piece;
          yield frame('take', `Cut after "${piece}" and continue from index ${end + 1}.`, { start, piece: [start, end], pal });
          yield* split(child, end + 1, [...parts, piece]);
          finished.add(child.id);
          yield frame('undo', `Back at index ${start}: undo the cut after "${piece}". Try a longer piece.`, { start });
        }
      }
      pathIds.pop();
    }
    yield* split(root, 0, []);
    yield { ...frame('done', `${found.length} way${found.length === 1 ? '' : 's'} to cut "${s}" into palindromes.`), result: found.map(r => r.label) };
  },
  test(s, frames) {
    const last = frames[frames.length - 1];
    const n = s.length, want = [];
    const isPal = p => p === [...p].reverse().join('');
    for (let m = 0; m < 1 << (n - 1); m++) {
      const parts = [];
      let st = 0;
      for (let i = 0; i < n; i++) {
        if (i === n - 1 || (m >> i) & 1) { parts.push(s.slice(st, i + 1)); st = i + 1; }
      }
      if (parts.every(isPal)) want.push(parts.join(' | '));
    }
    const got = [...last.result].sort(), exp = want.sort();
    if (JSON.stringify(got) !== JSON.stringify(exp)) return `found ${got.length} partitions, expected ${exp.length}`;
  },
};
