# Remove Duplicates from Sorted Array II

**Two Pointers · Medium**

At most two copies of each value. Because the array is sorted the test is purely local: keep `a[i]` when the slot two places back <em>in the output</em> differs from it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The comparison is against the *output* `a[k-2]`, not the input `a[i-2]` — using the input breaks as soon as anything has been dropped.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
