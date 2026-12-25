// Spiral matrix: read a grid in a spiral, from the top-left corner inward. Keep four boundaries: top, bottom, left and
// right. Walk the top row left to right, then the right column down, then the bottom row right to left, then the left
// column up. After each side, its boundary moves one step inward, so the unread part shrinks every lap.
const parse = text => {
  const g = text.split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(Number));
  if (!g.length || !g[0].length) throw new Error('Write the rows separated by /, like 1 2 3 / 4 5 6.');
  if (g.some(r => r.length !== g[0].length)) throw new Error('Every row needs the same number of values.');
  if (g.some(r => r.some(x => !Number.isFinite(x)))) throw new Error('Use numbers only, like 1 2 3 / 4 5 6.');
  if (g.length > 6 || g[0].length > 6) throw new Error('Keep the grid to 6 rows and 6 columns or fewer.');
  return g;
};

export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]],
    parse,
    random: (n, rnd) => {
      const cols = rnd(2, 5);
      return Array.from({ length: rnd(2, 4) }, () => Array.from({ length: cols }, () => rnd(1, 99)));
    },
    presets: {
      'One row': [[1, 2, 3, 4]],
      'One column': [[1], [2], [3]],
      'Single cell': [[7]],
    },
  },
  legend: [
    { cls: 'cur', label: 'added now' },
    { cls: 'done', label: 'already in the spiral' },
  ],
  code: {
    cpp: `
vector<int> spiralOrder(const vector<vector<int>>& g) {
  vector<int> out;
  if (g.empty()) return out;
  int top = 0, bottom = g.size() - 1, left = 0, right = g[0].size() - 1;   // @init
  while (top <= bottom && left <= right) {                                 // @loop
    for (int c = left; c <= right; c++) out.push_back(g[top][c]);          // @top
    top++;
    for (int r = top; r <= bottom; r++) out.push_back(g[r][right]);        // @right
    right--;
    if (top <= bottom) {
      for (int c = right; c >= left; c--) out.push_back(g[bottom][c]);     // @bottom
      bottom--;
    }
    if (left <= right) {
      for (int r = bottom; r >= top; r--) out.push_back(g[r][left]);       // @left
      left++;
    }
  }
  return out;                                                              // @end
}`,
    py: `
def spiral_order(g):
    if not g:
        return []
    out = []
    top, bottom, left, right = 0, len(g) - 1, 0, len(g[0]) - 1             # @init
    while top <= bottom and left <= right:                                 # @loop
        for c in range(left, right + 1):                                   # @top
            out.append(g[top][c])
        top += 1
        for r in range(top, bottom + 1):                                   # @right
            out.append(g[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):                           # @bottom
                out.append(g[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):                           # @left
                out.append(g[r][left])
            left += 1
    return out                                                             # @end`,
    js: `
function spiralOrder(g) {
  const out = [];
  if (!g.length) return out;
  let top = 0, bottom = g.length - 1, left = 0, right = g[0].length - 1;   // @init
  while (top <= bottom && left <= right) {                                 // @loop
    for (let c = left; c <= right; c++) out.push(g[top][c]);               // @top
    top++;
    for (let r = top; r <= bottom; r++) out.push(g[r][right]);             // @right
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(g[bottom][c]);          // @bottom
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(g[r][left]);            // @left
      left++;
    }
  }
  return out;                                                              // @end
}`,
  },
  *run(g) {
    const R = g.length, C = g[0].length, total = R * C;
    let top = 0, bottom = R - 1, left = 0, right = C - 1;
    const seen = new Set(), order = [];
    const f = (at, say, cur = null, vars = {}) => ({
      at, say,
      cells: g.map(row => row.slice()),
      mark: { done: [...seen], cur: cur ? [cur] : [] },
      rowHead: g.map((_, r) => [r === top ? 'top' : '', r === bottom ? 'bottom' : ''].filter(Boolean).join(' · ')),
      colHead: g[0].map((_, c) => [c === left ? 'left' : '', c === right ? 'right' : ''].filter(Boolean).join(' · ')),
      lists: [{ title: 'spiral order so far', items: order.map((v, k) => ({ id: k, label: v, cls: 'done' })) }],
      note: `${order.length} of ${total} cells`,
      vars: { top, bottom, left, right, count: order.length, ...vars },
    });
    const visit = (r, c, at, say) => {
      order.push(g[r][c]); seen.add(`${r},${c}`);
      return f(at, say, `${r},${c}`);
    };
    yield f('init', `Boundaries: top = 0, bottom = ${bottom}, left = 0, right = ${right}. Walk the outside ring first.`);
    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c++) yield visit(top, c, 'top', `Along the top row ${top}, left to right: ${g[top][c]}.`);
      top++;
      yield f('top', `The top row is done. Move the top boundary down to row ${top}.`);
      for (let r = top; r <= bottom; r++) yield visit(r, right, 'right', `Down the right column ${right}: ${g[r][right]}.`);
      right--;
      yield f('right', `The right column is done. Move the right boundary to column ${right}.`);
      if (top <= bottom) {
        for (let c = right; c >= left; c--) yield visit(bottom, c, 'bottom', `Along the bottom row ${bottom}, right to left: ${g[bottom][c]}.`);
        bottom--;
        yield f('bottom', `The bottom row is done. Move the bottom boundary up to row ${bottom}.`);
      }
      if (left <= right) {
        for (let r = bottom; r >= top; r--) yield visit(r, left, 'left', `Up the left column ${left}: ${g[r][left]}.`);
        left++;
        yield f('left', `The left column is done. Move the left boundary to column ${left}.`);
      }
    }
    yield f('end', `Spiral order: ${order.join(', ')}. All ${total} cells visited once.`, null, { answer: order.join(',') });
  },
  test(g, frames) {
    // independent check: take the top row, then turn what is left a quarter-turn anticlockwise and repeat
    const want = [];
    let m = g.map(r => r.slice());
    while (m.length) {
      want.push(...m[0]);
      m = m.slice(1);
      if (!m.length) break;
      const C = m[0].length, R = m.length;
      m = Array.from({ length: C }, (_, i) => Array.from({ length: R }, (_, j) => m[j][C - 1 - i]));
    }
    const got = frames[frames.length - 1].vars.answer;
    if (got !== want.join(',')) return `expected ${want.join(', ')}, got ${got}`;
  },
};
