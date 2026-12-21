# Redundant Connection

**Union Find · Medium**

A tree on n nodes has exactly n-1 edges, so one extra edge closes a cycle. Add edges one at a time: the first whose endpoints already share a root is the culprit.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·α(n))** overall - effectively linear. **O(n)** space for the parent array.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
