# Convex Hull

**Geometry · Hard**

Andrew's monotone chain: sort by x, then sweep left to right for the lower hull and back for the upper. Any point making a non-left turn gets popped, so only the outer boundary survives.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** time — the sort dominates; the two sweeps are O(n) because each point is pushed and popped at most once. **O(n)** space.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `points`) |
