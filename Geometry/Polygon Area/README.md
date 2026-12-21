# Polygon Area

**Geometry · Medium**

The shoelace formula: walk the vertices in order summing `xᵢ·yᵢ₊₁ - xᵢ₊₁·yᵢ`. Each term is twice the signed area of a triangle from the origin, and the parts outside cancel.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The sign of the total also tells you the winding direction.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `points`) |
