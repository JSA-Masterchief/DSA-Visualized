# N-Queens

**Backtracking · Hard**

Place one queen per row. Before committing to a square, check the column and both diagonals against the queens already placed. A dead end backtracks — lift the last queen and try the next column.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n!)** in the worst case, far less in practice: each placement prunes whole branches. **O(n)** space for the board plus recursion.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
