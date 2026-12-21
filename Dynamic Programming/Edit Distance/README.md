# Edit Distance

**Dynamic Programming · Hard**

`dp[i][j]` is the edits to turn the first i characters of A into the first j of B. A match is free and copies the diagonal; otherwise it is 1 + the cheapest of replace, delete and insert.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·m)** time and space; space drops to **O(min(n,m))** keeping one row. The three neighbours map exactly to replace, delete and insert.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
