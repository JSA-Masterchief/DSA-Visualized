# Selection Sort

**Sorting · Easy**

Scan the unsorted part for the smallest value and swap it into place. Always quadratic, even on sorted input - but it makes the fewest possible swaps, which matters when writes are expensive.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** comparisons regardless of input, **O(n)** swaps, **O(1)** space. Not stable in its usual swap-based form.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
