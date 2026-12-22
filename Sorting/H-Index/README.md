# H-Index

**Sorting · Medium**

Sort descending and walk: after reading `i+1` papers, each has at least `citations[i]` citations. The h-index is the largest `i+1` still no greater than `citations[i]`.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n log n)**, or **O(n)** with counting sort since h ≤ n. The loop can stop at the first failure: after a descending sort, once `c[i] < i+1` it stays that way.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
