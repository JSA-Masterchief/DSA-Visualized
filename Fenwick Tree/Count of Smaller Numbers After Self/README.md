# Count of Smaller Numbers After Self

**Fenwick Tree · Hard**

Walk the array from the <strong>right</strong>, keeping a Fenwick tree over the value range. Before inserting a value the tree holds exactly the elements to its right — so one prefix query counts the smaller ones.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log V)** time, **O(V)** space. The query is `prefix(v−1)`, not `prefix(v)` — equal values are not smaller — and it must happen *before* the insert, or the element counts itself.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
