# Next Permutation

**Arrays · Medium**

Scan right-to-left for the first slot that dips (the pivot), swap it with the smallest value to its right that still beats it, then reverse the suffix — which was descending, so reversing makes it the smallest possible tail.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The suffix is guaranteed descending, so a reverse does the job of a sort.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
