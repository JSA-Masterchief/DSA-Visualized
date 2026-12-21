# Build Max Heap

**Heaps · Medium**

Sift down from the last internal node back to the root. Each sift pushes a too-small value down until both children are smaller. Building bottom-up is O(n), not O(n log n).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time. The naive bound is O(n log n), but nodes near the leaves sift down very little; the sum telescopes to O(n). **O(1)** extra space.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
