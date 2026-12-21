# Combination Sum

**Backtracking · Medium**

Numbers may be reused, so a branch recurses on the <em>same</em> index rather than the next. Never going back to an earlier index is what stops `[2,3]` and `[3,2]` both appearing.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n^(target/min))** worst case. The pruning - abandoning a branch once a candidate exceeds what remains - is what makes it practical.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
