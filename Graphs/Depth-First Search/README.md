# Depth-First Search

**Graphs · Medium**

DFS commits to one branch and goes as deep as it can before backing up. The call stack holds the way back. Compare with BFS: same graph, very different order.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(V + E)** time, **O(V)** space. DFS finds *a* path, not necessarily the shortest - that is BFS's job.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
