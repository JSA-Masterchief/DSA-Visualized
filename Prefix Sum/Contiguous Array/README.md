# Contiguous Array

**Prefix Sum · Medium**

Count a `0` as `−1`. Then "equally many 0s and 1s" becomes "the running sum returns to a value it has held before", and the gap between the two occurrences is a balanced stretch.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time and space. Only the *first* index of each running sum is stored — a later one gives a shorter stretch — and sum 0 must be seeded at index −1, or a balanced prefix is missed.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
