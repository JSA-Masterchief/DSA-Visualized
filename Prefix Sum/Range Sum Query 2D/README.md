# Range Sum Query 2D

**Prefix Sum · Medium**

Precompute `P[r][c]` = everything above and left of `(r,c)`. Any rectangle is then four lookups: the big corner, minus the strip above, minus the strip left, plus the overlap removed twice.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** to build, **O(1)** per query, **O(R·C)** space. Inclusion–exclusion: the two strips overlap in the top-left block, so it is removed twice and must be added back once.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
