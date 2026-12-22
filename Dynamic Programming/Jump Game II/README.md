# Jump Game II

**Dynamic Programming · Medium**

A greedy BFS over the array. Sweep forward tracking the end of the current jump's reach; when the scan arrives there, that jump is spent and a new one begins, reaching as far as anything inside the old range could.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The loop stops at n−2 — running to n−1 counts an extra jump when the last index happens to end a range.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
