# Valid Sudoku

**Hash Maps · Medium**

One pass, three sets of seen digits: per row, per column, and per 3×3 box. The box index is `(r/3)*3 + c/3`, and a digit already present in any of its three groups invalidates the board.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(81)** — a constant — and **O(81)** space. Solvability is not being checked, only that no rule is already broken.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
