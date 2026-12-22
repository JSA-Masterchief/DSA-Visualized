# Line Segment Intersection

**Geometry · Medium**

Two segments cross when each one <em>straddles</em> the other's line. The orientation test — the sign of a cross product — says which side a point falls on, and it uses no division, so no slope can be infinite.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** time and space. No division anywhere, so a vertical segment needs no special case — that is the whole reason to use a cross product rather than comparing slopes. Collinear overlap is a separate case this version does not handle.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `points`) |
