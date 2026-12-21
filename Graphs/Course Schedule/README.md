# Course Schedule

**Graphs · Medium**

Repeatedly take any course with no outstanding prerequisites and remove it, which may free others. If every course comes out the plan works; if some never do, they are in a cycle.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(V + E)** time and space. The leftover nodes with non-zero in-degree are exactly the cycle.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `graph`) |
