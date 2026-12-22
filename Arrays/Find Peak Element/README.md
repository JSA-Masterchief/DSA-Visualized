# Find Peak Element

**Arrays · Medium**

Binary search with no sorted array. If `a[mid] &lt; a[mid+1]` the slope is rising and a peak must exist to the right; otherwise one exists at `mid` or left of it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** time, **O(1)** space. The invariant is that the live range always contains a peak, which is why halving can never lose it.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
