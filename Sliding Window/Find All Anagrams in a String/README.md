# Find All Anagrams in a String

**Sliding Window · Medium**

A fixed-width window sliding one step at a time. Adding the entering character and removing the leaving one keeps the frequency table current in O(1), so each position is a check rather than a re-count.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time (26 comparisons per step is a constant), **O(1)** space. The window only starts comparing once full, and the leaving character must be removed *before* the comparison.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
