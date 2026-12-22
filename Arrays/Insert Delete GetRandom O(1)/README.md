# Insert Delete GetRandom O(1)

**Arrays · Medium**

A vector gives O(1) random access but O(n) deletion; a map gives O(1) deletion but no indexing. Together: the map stores each value's position, and a delete swaps the victim with the <em>last</em> element so nothing ever shifts.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(1)** expected for insert, remove and getRandom; **O(n)** space. The moved element's map entry must be updated *before* the erase, and removing the last element makes the swap a no-op.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
