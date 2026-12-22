# K Closest Points to Origin

**Heaps · Medium**

A max-heap capped at size `k`: push each point, and when the heap grows past `k` discard the farthest in it. Squared distance orders points identically, so no square roots are needed.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log k)** time, **O(k)** space. A *max*-heap for the k *smallest* values: its top is the worst of the current best, which is exactly the one to evict.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `points`) |
