# Quick Sort

**Sorting · Medium**

Pick a pivot, push everything smaller to its left, then recurse on each side. After a partition the pivot is already in its final position and never moves again.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** average, **O(n²)** worst case (already-sorted input with a bad pivot choice). **O(log n)** stack space, and sorts in place.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
