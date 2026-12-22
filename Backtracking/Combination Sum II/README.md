# Combination Sum II

**Backtracking · Medium**

Each candidate may be used once, and the input has duplicates. Sorting makes both rules enforceable: advance the start index to use each element once, and skip a value equal to its predecessor <em>at the same depth</em>.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(2ⁿ)** worst case, **O(n)** recursion depth. The duplicate guard is `i > start`, not `i > 0` — with `i > 0` a legitimate repeat at a deeper level (two 1s in one combination) gets suppressed.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
