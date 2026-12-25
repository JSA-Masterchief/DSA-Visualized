// Number of islands: count the connected groups of land (1) in a grid of land and water (0). Scan the grid cell by
// cell. A land cell that no island has claimed yet starts a new island, and a depth-first flood from it claims every
// land cell it can reach up, down, left or right. Each island is flooded once, so none is counted twice.
const DEFAULT = { rows: ['11000', '11000', '00100', '00011'] };
const PAL = ['done', 'frontier', 'pivot'];          // island colours, repeating after the third island
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default {
  viz: 'grid',
  input: {
    kind: 'grid', value: DEFAULT,
    // rows of 1 (land) and 0 (water) separated by /, like 110 / 010 / 001
    parse(t) {
      const rows = t.split('/').map(s => s.replace(/\s+/g, '')).filter(Boolean);
      if (!rows.length) throw new Error('Write the rows separated by /, like 110 / 010 / 001. 1 is land, 0 is water.');
      if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same length.');
      if (rows.some(r => /[^01]/.test(r))) throw new Error('Only 1 (land) and 0 (water) are allowed.');
      return { rows };
    },
    format: v => v.rows.join(' / '),
    random: (n, rnd) => {
      const H = 4 + rnd(0, 2), W = 5 + rnd(0, 2);
      return { rows: Array.from({ length: H }, () => Array.from({ length: W }, () => (Math.random() < 0.4 ? '1' : '0')).join('')) };
    },
    presets: {
      'Three islands (the default)': DEFAULT,
      'Diagonal touching does not join': { rows: ['101', '010', '101'] },
      'One big island: a single flood': { rows: ['111', '111', '110'] },
      'All water: zero islands': { rows: ['000', '000'] },
    },
  },
  legend: [{ cls: 'cur', label: 'cell being looked at or flooded' }, { cls: 'cmp', label: 'neighbour being checked' },
    { cls: 'done', label: 'island 1' }, { cls: 'frontier', label: 'island 2' }, { cls: 'pivot', label: 'island 3 (colours repeat)' }],
  code: {
    cpp: `
int numIslands(vector<string> grid) {
  int count = 0;                                            // @init
  for (int r = 0; r < (int)grid.size(); r++)
    for (int c = 0; c < (int)grid[0].size(); c++)           // @scan
      if (grid[r][c] == '1') {                              // @land
        count++;                                            // @count
        sink(grid, r, c);                                   // @start
      }
  return count;                                             // @end
}

void sink(vector<string>& grid, int r, int c) {
  int H = grid.size(), W = grid[0].size();
  if (r < 0 || c < 0 || r >= H || c >= W || grid[r][c] != '1')   // @bounds
    return;
  grid[r][c] = '0';                                         // @sink
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  for (int k = 0; k < 4; k++)                               // @explore
    sink(grid, r + dr[k], c + dc[k]);
}`,
    py: `
def num_islands(grid):
    count = 0                                               # @init
    for r in range(len(grid)):
        for c in range(len(grid[0])):                       # @scan
            if grid[r][c] == '1':                           # @land
                count += 1                                  # @count
                sink(grid, r, c)                            # @start
    return count                                            # @end

def sink(grid, r, c):
    if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]) or grid[r][c] != '1':   # @bounds
        return
    grid[r][c] = '0'                                        # @sink
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):       # @explore
        sink(grid, r + dr, c + dc)`,
    js: `
function numIslands(grid) {
  let count = 0;                                            // @init
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++) {              // @scan
      if (grid[r][c] === '1') {                             // @land
        count++;                                            // @count
        sink(grid, r, c);                                   // @start
      }
    }
  return count;                                             // @end
}
function sink(grid, r, c) {
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== '1') return; // @bounds
  grid[r][c] = '0';                                         // @sink
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) // @explore
    sink(grid, r + dr, c + dc);
}`,
  },
  *run({ rows }) {
    const H = rows.length, W = rows[0].length;
    const key = (r, c) => `${r},${c}`;
    const island = new Map();                   // 'r,c' -> island number, for land that has been claimed
    let count = 0, cur = null, look = null;
    const frame = (at, say) => {
      const cells = [], mark = { cur: [], cmp: [], done: [], frontier: [], pivot: [] };
      for (let r = 0; r < H; r++) {
        cells.push([]);
        for (let c = 0; c < W; c++) {
          const k = key(r, c), n = island.get(k);
          // one class per cell, most specific first: the cell being looked at, then the neighbour, then its island
          const cls = k === cur ? 'cur' : k === look ? 'cmp' : n !== undefined ? PAL[(n - 1) % PAL.length] : '';
          if (cls) mark[cls].push(k);
          cells[r].push(n !== undefined ? n : rows[r][c] === '1' ? '1' : '');
        }
      }
      return { at, say, cells, mark, vars: { islands: count, claimed: island.size, looking: cur ? `(${cur})` : '-' } };
    };
    function* flood(r, c, n) {
      island.set(key(r, c), n); cur = key(r, c);
      yield frame('sink', `Claim (${r},${c}) for island ${n}, so no later scan counts it again.`);
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
        look = key(nr, nc);
        if (rows[nr][nc] !== '1' || island.has(look)) {
          yield frame('bounds', rows[nr][nc] !== '1'
            ? `(${nr},${nc}) is water: nothing to flood there.`
            : `(${nr},${nc}) already belongs to island ${island.get(look)}.`);
          continue;
        }
        yield frame('explore', `(${nr},${nc}) is land and not claimed yet: flood it as well.`);
        yield* flood(nr, nc, n);
        cur = key(r, c); look = null;
      }
      look = null;
    }
    yield frame('init', 'Count 0 islands so far. Scan the grid row by row, left to right.');
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      cur = key(r, c); look = null;
      const n = island.get(cur);
      if (n !== undefined) { yield frame('scan', `(${r},${c}) already belongs to island ${n}: move on.`); continue; }
      if (rows[r][c] !== '1') { yield frame('scan', `(${r},${c}) is water: move on.`); continue; }
      count++;
      yield frame(['land', 'count'], `(${r},${c}) is land that no island has claimed: island ${count} starts here.`);
      yield* flood(r, c, count);
      cur = null; look = null;
    }
    yield frame('end', count
      ? `Done: ${count} island${count === 1 ? '' : 's'}. Every land cell carries the number of its island.`
      : 'Done: there is no land, so 0 islands.');
  },
  test({ rows }, frames) {
    // brute force: label connected land cells with a separate search
    const H = rows.length, W = rows[0].length, comp = new Map();
    let want = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (rows[r][c] !== '1' || comp.has(`${r},${c}`)) continue;
      want++;
      const q = [[r, c]]; comp.set(`${r},${c}`, want);
      while (q.length) {
        const [a, b] = q.pop();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const x = a + dr, y = b + dc;
          if (x < 0 || y < 0 || x >= H || y >= W || rows[x][y] !== '1' || comp.has(`${x},${y}`)) continue;
          comp.set(`${x},${y}`, want); q.push([x, y]);
        }
      }
    }
    const last = frames[frames.length - 1];
    if (last.vars.islands !== want) return `islands: expected ${want}, got ${last.vars.islands}`;
    const lands = [...comp.keys()].map(k => k.split(',').map(Number));
    for (const [r, c] of lands) if (typeof last.cells[r][c] !== 'number') return `cell (${r},${c}) was never claimed`;
    for (const [r1, c1] of lands) for (const [r2, c2] of lands) {
      const same = comp.get(`${r1},${c1}`) === comp.get(`${r2},${c2}`);
      if (same !== (last.cells[r1][c1] === last.cells[r2][c2])) return `cells (${r1},${c1}) and (${r2},${c2}) disagree on the island`;
    }
  },
};
