# Power of Two

**Bit Manipulation · Easy**

A power of two has exactly one bit set. Subtracting 1 flips that bit off and turns everything below it on, so `n &amp; (n−1)` clears the lowest set bit — and for a power of two that leaves zero.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** time and space. The `n > 0` guard is required: `0 & -1` is 0, so without it zero is wrongly reported as a power of two.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `bits`) |
