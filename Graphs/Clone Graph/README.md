# Clone Graph

**Graphs · Medium**

A deep copy of a cyclic graph needs a map from original to copy, consulted <em>before</em> recursing. Without it the recursion follows a cycle forever; with it every node is created exactly once.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(V + E)** time and space. The map is doing double duty: it is both the visited set and the original-to-copy lookup used to wire edges.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
