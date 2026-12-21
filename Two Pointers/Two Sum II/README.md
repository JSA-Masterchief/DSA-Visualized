# Two Sum II

**Two Pointers · Medium**

Because the array is sorted, a pointer at each end suffices: too big and only the right end can shrink it, too small and only the left end can grow it. No hash map, no extra memory.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space - better than the hash-map Two Sum, which needs O(n) memory. Sorting is what buys it.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
