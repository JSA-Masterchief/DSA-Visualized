# Bellman-Ford

**Graphs · Hard**

Relax every edge `V−1` times. After round <em>i</em> every shortest path using at most <em>i</em> edges is correct — and no shortest path uses more than V−1. Unlike Dijkstra this survives negative weights.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(V·E)** worst case, **O(V)** space. A V-th round that still improves something proves a negative cycle; the early exit when a round changes nothing is what makes it usable in practice.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
