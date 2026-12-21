# Count Inversions

**Fenwick Tree · Hard**

An inversion is a pair out of order. Sweep right to left asking how many smaller values have already been seen - a prefix query - and the Fenwick tree answers it in O(log n).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)** time, **O(max value)** space. Merge sort counts inversions in the same bound; the Fenwick version is shorter to write.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
