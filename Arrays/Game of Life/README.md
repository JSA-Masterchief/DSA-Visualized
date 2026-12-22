# Game of Life

**Arrays · Medium**

Every cell must update from the <em>original</em> board, so writing in place would corrupt neighbours still to be read. The trick: bit 0 holds the current state and bit 1 the next, then everything shifts down at the end.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time — nine reads per cell is a constant — and **O(1)** space. The neighbour count reads bit 0 only; reading the whole value would mix in decisions already made for earlier cells.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
