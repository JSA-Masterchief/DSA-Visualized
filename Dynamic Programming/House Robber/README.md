# House Robber

**Dynamic Programming · Medium**

You cannot rob two adjacent houses, so at each one the choice is: skip it and keep the previous best, or rob it and add the best from two houses back.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(n)** space as shown - but only the last two entries are ever read, so it reduces to **O(1)** space.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
