# Design Circular Queue

**Queues · Medium**

A fixed array with a head index and a count. Positions wrap with modulo, so nothing is ever shifted and every operation is O(1). The <em>count</em> — not `head == tail` — is what tells full apart from empty.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** per operation, **O(capacity)** space. `head == tail` is ambiguous between full and empty, hence the separate count (or a deliberately wasted slot).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
