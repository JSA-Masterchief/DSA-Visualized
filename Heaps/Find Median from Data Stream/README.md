# Find Median from Data Stream

**Heaps · Hard**

Two heaps facing each other: a max-heap of the lower half and a min-heap of the upper half, kept within one element of the same size. The median is then always at one or both tops.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per insertion, **O(1)** per median, **O(n)** space. Always pushing into the lower half and then shifting across is what guarantees the ordering between the halves.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
