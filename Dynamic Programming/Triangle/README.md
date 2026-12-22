# Triangle

**Dynamic Programming · Medium**

Work <em>upwards</em> from the bottom row: each cell becomes its own value plus the cheaper of the two below it, so by the time the apex is reached it already holds the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time, **O(n)** space with one rolling row. Bottom-up avoids the "which two cells feed this one" bookkeeping a top-down pass needs at the row edges.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
