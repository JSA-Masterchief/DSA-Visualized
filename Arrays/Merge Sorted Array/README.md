# Merge Sorted Array

**Arrays · Easy**

`nums1` has spare room at the end. Filling from the front would overwrite values not yet read, so fill from the <em>back</em> - the tail is exactly the free space, so nothing is clobbered.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(m + n)** time, **O(1)** space. Writing forwards would need a copy of nums1 first.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
