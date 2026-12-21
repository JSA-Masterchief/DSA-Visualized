# Find Minimum in Rotated Sorted Array

**Arrays · Medium**

Compare the middle with the <em>right</em> end, not the left. If mid exceeds the right element the rotation point is after mid; otherwise mid may itself be the minimum. Comparing against the left is ambiguous when the array is not rotated.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** time, **O(1)** space. With duplicates allowed it degrades to O(n) in the worst case.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
