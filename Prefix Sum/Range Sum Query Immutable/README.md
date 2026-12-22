# Range Sum Query Immutable

**Prefix Sum · Easy**

Build `P[i]` = the sum of the first `i` elements once; then `sum(l..r)` is `P[r+1] − P[l]`. The array never changes, so the precomputation pays for itself after about two queries.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** once then **O(1)** per query, **O(n)** space. `P` has n+1 entries, not n — that padding slot is what removes the special case at `l = 0`.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
