# Maximum Size Subarray Sum Equals k

**Prefix Sum · Medium**

A subarray sums to `k` exactly when two prefix sums differ by `k`. Store the <em>first</em> index at which each prefix sum occurred and the longest such subarray falls out of one pass.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. Prefix 0 is seeded at index −1 so a subarray starting at 0 is found, and only the *first* occurrence of each prefix is stored — a later one can only give a shorter answer.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
