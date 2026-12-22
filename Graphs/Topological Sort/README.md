# Topological Sort

**Graphs · Medium**

Kahn's algorithm. Repeatedly take a node with no remaining prerequisites and remove it, decrementing its successors. If every node comes out the order is valid; if it stalls, there is a cycle.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(V + E)** time and space. The cycle test is free: a cycle's nodes never reach indegree 0, so they are exactly the ones missing from the output.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
