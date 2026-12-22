# Sudoku Solver

**Backtracking · Hard**

Find the first empty cell, try each digit that does not already conflict, and recurse. A dead end rewinds the cell to empty and tries the next digit — the undo is what makes the search exhaustive rather than greedy.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

Exponential in the worst case, fast in practice because the legality test prunes nearly everything. **O(81)** recursion depth. Returning `false` when no digit fits is what propagates failure upward.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
