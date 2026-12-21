# Dijkstra Shortest Path

**Graphs · Hard**

Each round, take the unsettled node with the smallest tentative distance - with non-negative weights nothing can improve it later, so it can be locked in - and relax its edges.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(E log V)** with a binary heap. Requires non-negative weights: a negative edge breaks the argument that the closest unsettled node is final. Use Bellman-Ford there.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
