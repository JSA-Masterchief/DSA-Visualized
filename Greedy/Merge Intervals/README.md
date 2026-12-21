# Merge Intervals

**Greedy · Medium**

Sort by start time. Each interval then either overlaps the block being built - stretch its end - or starts after it ends, beginning a new block. Sorting is what makes one pass enough.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** time for the sort, then **O(n)** for the sweep. **O(n)** space for the output.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `intervals`) |
