# Unique Paths II

**Dynamic Programming · Medium**

The same recurrence as Unique Paths — ways from above plus ways from the left — with one extra rule: an obstacle has zero ways, and that zero propagates through the rest of the grid on its own.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time, **O(C)** space with one rolling row. No special handling is needed for cells behind a wall — writing 0 at the obstacle makes every path through it vanish automatically.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
