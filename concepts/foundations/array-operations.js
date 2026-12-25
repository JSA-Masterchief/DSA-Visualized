// Array operations: reading by index is one step, because the address is start + index × size. Inserting in the
// middle shifts every later value one cell right; deleting shifts every later value one cell left.
const INSERT_AT = 1, INSERT_VALUE = 77;

export default {
  viz: 'array',
  input: { kind: 'array', value: [10, 20, 30, 40, 50, 60], size: [1, 12], range: [1, 99],
    presets: { 'One value': [42], 'Short array (cheap shifts)': [4, 8, 15], 'Twelve values (long shifts)': [3, 14, 15, 9, 26, 5, 35, 8, 9, 7, 9, 3] } },
  legend: [{ cls: 'cur', label: 'read in one step' }, { cls: 'swap', label: 'shifted' }, { cls: 'done', label: 'written' }, { cls: 'bad', label: 'removed' }],
  code: {
    cpp: `
int get(const vector<int>& a, int i) {
  return a[i];                                  // @access
}
void insertAt(vector<int>& a, int i, int x) {
  a.push_back(0);                               // @grow
  for (int j = a.size() - 1; j > i; j--)        // @shift
    a[j] = a[j - 1];                            // @move
  a[i] = x;                                     // @place
}
void eraseAt(vector<int>& a, int i) {
  for (int j = i; j + 1 < (int)a.size(); j++)   // @shiftLeft
    a[j] = a[j + 1];                            // @moveLeft
  a.pop_back();                                 // @shrink
}                                               // @end`,
    py: `
def get(a, i):
    return a[i]                                 # @access
def insert_at(a, i, x):
    a.append(None)                              # @grow
    for j in range(len(a) - 1, i, -1):          # @shift
        a[j] = a[j - 1]                         # @move
    a[i] = x                                    # @place
def erase_at(a, i):
    for j in range(i, len(a) - 1):              # @shiftLeft
        a[j] = a[j + 1]                         # @moveLeft
    a.pop()                                     # @shrink
    return a                                    # @end`,
    js: `
function get(a, i) {
  return a[i];                                  // @access
}
function insertAt(a, i, x) {
  a.push(null);                                 // @grow
  for (let j = a.length - 1; j > i; j--)        // @shift
    a[j] = a[j - 1];                            // @move
  a[i] = x;                                     // @place
}
function eraseAt(a, i) {
  for (let j = i; j + 1 < a.length; j++)        // @shiftLeft
    a[j] = a[j + 1];                            // @moveLeft
  a.pop();                                      // @shrink
}                                               // @end`,
  },
  *run(arr) {
    const n = arr.length;
    const cells = arr.map((v, id) => ({ id, v }));
    let insMoves = 0, delMoves = 0;
    const frame = (at, say, extra = {}) => ({
      at, say,
      cells: cells.map(c => (c ? { ...c } : null)),
      mark: extra.mark || {},
      ptr: extra.ptr || {},
      note: extra.note,
      vars: { size: cells.length, moves: insMoves + delMoves, ...extra.vars },
    });

    // 1. Read by index: one step, whatever the length.
    const k = Math.floor(n / 2);
    yield frame('access', `Read a[${k}]: it is ${arr[k]}. One step, because the address is start + ${k} × size.`,
      { mark: { cur: [k] }, ptr: { k }, note: `a[${k}] = ${arr[k]}`, vars: { index: k, steps: 1 } });

    // 2. Insert at index 1: add an empty cell, then shift from the far end back to the insert point.
    cells.push(null);
    yield frame('grow', `Insert ${INSERT_VALUE} at index ${INSERT_AT}. Add one empty cell at the end for the last value to move into.`,
      { mark: { cmp: [cells.length - 1] } });
    for (let j = cells.length - 1; j > INSERT_AT; j--) {
      cells[j] = cells[j - 1];
      cells[j - 1] = null;
      insMoves++;
      yield frame('move', `Move ${cells[j].v} right, from index ${j - 1} to index ${j}.`,
        { mark: { swap: [j - 1, j] }, ptr: { j } });
    }
    cells[INSERT_AT] = { id: 'new', v: INSERT_VALUE };
    yield frame('place', `Write ${INSERT_VALUE} into the empty index ${INSERT_AT}. The insert shifted ${insMoves} values.`,
      { mark: { done: [INSERT_AT] } });

    // 3. Delete index 0: its cell is freed, so every later value shifts left.
    const removed = cells[0].v;
    cells[0] = null;
    yield frame('shiftLeft', `Delete index 0 (the value ${removed}). Its cell is empty, so the values after it move left.`,
      { mark: { bad: [0] } });
    for (let j = 0; j + 1 < cells.length; j++) {
      cells[j] = cells[j + 1];
      cells[j + 1] = null;
      delMoves++;
      yield frame('moveLeft', `Move ${cells[j].v} left, from index ${j + 1} to index ${j}.`,
        { mark: { swap: [j, j + 1] } });
    }
    cells.pop();
    yield frame('shrink', `Drop the empty last cell. The array holds ${cells.length} values again.`);
    yield frame('end', `Done. Reading took 1 step. The insert moved ${insMoves} values and the delete moved ${delMoves}: the cost grows with the length.`);
  },
  test(arr, frames) {
    const last = frames[frames.length - 1];
    const got = last.cells.map(c => (c ? c.v : null));
    const want = [INSERT_VALUE, ...arr.slice(1)];
    if (JSON.stringify(got) !== JSON.stringify(want)) return `expected ${want}, got ${got}`;
    const read = frames[0];
    const k = Math.floor(arr.length / 2);
    if (read.vars.steps !== 1 || read.vars.index !== k) return 'the read should take one step at the middle index';
  },
};
