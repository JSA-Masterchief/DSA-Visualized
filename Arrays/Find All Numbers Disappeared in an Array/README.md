# Find All Numbers Disappeared in an Array

**Arrays · Easy**

The values are all in `1..n`, so the array can mark itself: on seeing `v`, negate the slot at index `v−1`. Afterwards every still-positive slot was never visited.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** in two passes, **O(1)** extra space — the sign bit of each slot is a free extra bit. Every read must use `abs()`, since the value may already have been negated.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
