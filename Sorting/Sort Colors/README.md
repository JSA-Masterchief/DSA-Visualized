# Sort Colors

**Sorting · Medium**

Three values, one pass, no counting. Two boundaries track where the 0s end and the 2s begin while a middle pointer walks forward. After swapping a 2 the pointer does <em>not</em> advance - the value it received is unseen.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time in a single pass, **O(1)** space. Counting sort also works but needs two passes.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
