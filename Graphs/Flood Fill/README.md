# Flood Fill

**Graphs · Easy**

The paint-bucket tool. From the starting pixel, recolour every four-connected neighbour sharing the original colour.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time, **O(R·C)** recursion worst case. The `from == newColor` guard is not an optimisation but a *termination condition* — there is no visited set, the recursion relies on the colour changing.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
