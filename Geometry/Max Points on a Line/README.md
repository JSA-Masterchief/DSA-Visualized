# Max Points on a Line

**Geometry · Hard**

Fix one point and group the others by the slope they make with it; the largest group plus the fixed point is the best line through it. Slopes are reduced integer fractions, so no floating point is involved.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n² log n)** time, **O(n)** space. The slope must be canonicalised — (1,2) and (−1,−2) are the same direction, so without a sign convention collinear points land in two different groups.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `points`) |
