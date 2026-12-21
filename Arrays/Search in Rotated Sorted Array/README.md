# Search in Rotated Sorted Array

**Arrays · Medium**

The array was sorted, then rotated. Split at the middle and one half is always still sorted - check whether the target lies inside that half and discard the one that cannot hold it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** time, **O(1)** space. The trick is that a rotation leaves at least one half of any split in sorted order.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
