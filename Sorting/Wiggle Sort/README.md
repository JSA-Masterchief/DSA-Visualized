# Wiggle Sort

**Sorting · Medium**

Want `a0 ≤ a1 ≥ a2 ≤ a3 …`. One pass does it: wherever the local rule breaks, swapping the pair repairs it — and that swap can never break the pair before it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space — no sort at all. The swap is safe because a value that must move right is too big for a valley (or too small for a peak), which makes it exactly what the previous comparison wanted on its other side.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
