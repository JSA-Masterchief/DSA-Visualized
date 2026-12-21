# Set Matrix Zeroes

**Arrays · Medium**

Zeroing a row the moment you find a 0 destroys information you still need. The O(1)-space trick is to use the first row and column as the notepad of which lines to clear, handling those two lines last.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time, **O(1)** space. The easy version marks rows and columns in two separate O(R+C) arrays.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
