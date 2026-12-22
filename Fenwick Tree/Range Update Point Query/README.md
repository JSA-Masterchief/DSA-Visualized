# Range Update Point Query

**Fenwick Tree · Medium**

The usual Fenwick does point update and prefix query. Flipped around — store a <em>difference</em> array — a range add becomes two point updates and reading one element becomes a prefix sum.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(log n)** per range update and per point query, **O(n)** space. `i & (-i)` isolates the lowest set bit — that is the span each tree node covers, and why both walks take log n steps.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
