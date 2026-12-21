# Heap Sort

**Heaps · Medium**

Build a max-heap, then repeatedly swap the root - the largest remaining value - to the end and sift the new root down over the shrinking heap.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** in every case, **O(1)** extra space. Not stable, and in practice slower than quicksort because of poor cache locality.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
