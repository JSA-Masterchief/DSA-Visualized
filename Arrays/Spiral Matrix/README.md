# Spiral Matrix

**Arrays · Medium**

Keep four walls and walk one edge at a time, pulling the wall in behind you. The subtlety is rechecking that the walls have not crossed before the two return passes, or a leftover row gets read twice.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time, **O(1)** extra space. The off-by-one that bites is a single remaining row or column at the centre.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
