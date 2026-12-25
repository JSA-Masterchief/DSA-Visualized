// Dynamic array: append values one at a time. When the block is full (size == capacity) allocate a new block of
// double the capacity and copy every value across. Copies are rare, so the average append stays cheap.
export default {
  viz: 'array',
  input: { kind: 'array', value: [3, 1, 4, 1, 5, 9, 2, 6], size: [1, 16], range: [1, 99],
    presets: { 'One value (no copy)': [42], 'Five values (capacity 8)': [1, 2, 3, 4, 5], 'Nine values (copies pile up)': [1, 2, 3, 4, 5, 6, 7, 8, 9] } },
  legend: [{ cls: 'done', label: 'written' }, { cls: 'cmp', label: 'copy source (old block)' }, { cls: 'swap', label: 'copied across' }],
  code: {
    cpp: `
struct DynArray {
  int* data = new int[1];
  int size = 0, cap = 1;
  void push(int x) {
    if (size == cap) {                          // @full
      int* bigger = new int[cap * 2];           // @grow
      for (int i = 0; i < size; i++)            // @copy
        bigger[i] = data[i];                    // @move
      delete[] data;                            // @free
      data = bigger; cap *= 2;
    }
    data[size++] = x;                           // @place
  }
};`,
    py: `
class DynArray:
    def __init__(self):
        self.cap, self.size = 1, 0
        self.data = [None]
    def push(self, x):
        if self.size == self.cap:                       # @full
            bigger = [None] * (self.cap * 2)            # @grow
            for i in range(self.size):                  # @copy
                bigger[i] = self.data[i]                # @move
            self.data = bigger; self.cap *= 2           # @free
        self.data[self.size] = x                        # @place
        self.size += 1`,
    js: `
class DynArray {
  constructor() { this.cap = 1; this.size = 0; this.data = new Array(1); }
  push(x) {
    if (this.size === this.cap) {                       // @full
      const bigger = new Array(this.cap * 2);           // @grow
      for (let i = 0; i < this.size; i++)               // @copy
        bigger[i] = this.data[i];                       // @move
      this.data = bigger; this.cap *= 2;                // @free
    }
    this.data[this.size++] = x;                         // @place
  }
}`,
  },
  *run(values) {
    let cap = 1, size = 0, copies = 0;
    let cells = Array(cap).fill(null);
    const frame = (at, say, extra = {}) => ({
      at, say,
      cells: cells.map(c => (c ? { ...c } : null)),
      rows: extra.rows,
      mark: extra.mark || {},
      note: `size ${size} · capacity ${cap}`,
      vars: { size, capacity: cap, copies, ...extra.vars },
    });
    for (const [t, v] of values.entries()) {
      const item = { id: t, v };
      if (size < cap) {
        cells[size] = item;
        size++;
        yield frame('place', `Room left (${size - 1} of ${cap} used). Write ${v} into slot ${size - 1}: one step.`,
          { mark: { done: [size - 1] } });
        continue;
      }
      const old = cells;
      cap *= 2;
      cells = Array(cap).fill(null);
      yield frame(['full', 'grow'], `Full: ${size} values fill all ${size} cells. Allocate a block of ${cap} and copy everything across.`,
        { rows: [{ label: 'old block', cells: old.map(c => (c ? { ...c } : null)) }] });
      for (let i = 0; i < size; i++) {
        cells[i] = { ...old[i] };
        copies++;
        yield frame(['copy', 'move'], `Copy ${old[i].v} to slot ${i}. ${copies} copies so far.`,
          { rows: [{ label: 'old block', cells: old.map(c => (c ? { ...c } : null)), mark: { cmp: [i] } }], mark: { swap: [i] } });
      }
      yield frame('free', `The old block is freed. Now write ${v} into slot ${size}.`);
      cells[size] = item;
      size++;
      yield frame('place', `Write ${v} into slot ${size - 1}. Capacity is now ${cap}.`, { mark: { done: [size - 1] } });
    }
    yield frame('place', `Done: ${values.length} appends, ${copies} copies. Copies happen only at the doublings, so the average append stays cheap.`);
  },
  test(values, frames) {
    const last = frames[frames.length - 1];
    const got = last.cells.filter(Boolean).map(c => c.v);
    if (JSON.stringify(got) !== JSON.stringify(values)) return `expected ${values}, got ${got}`;
    let c = 1;
    while (c < values.length) c *= 2;
    if (last.vars.capacity !== c) return `capacity should be ${c}, got ${last.vars.capacity}`;
    if (last.vars.copies !== c - 1) return `copies should be ${c - 1}, got ${last.vars.copies}`;
  },
};
