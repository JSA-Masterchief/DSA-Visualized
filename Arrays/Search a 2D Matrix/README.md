# Search a 2D Matrix

**Arrays · Medium**

Each row is sorted and every row starts above the previous row's end, so the grid is one sorted list folded up. Binary search the flat index and convert with `/C` and `%C`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log(R·C))** time, **O(1)** space - the same as searching the flattened array, because that is what it is.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
