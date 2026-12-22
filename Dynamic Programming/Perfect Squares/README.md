# Perfect Squares

**Dynamic Programming · Medium**

`dp[v]` = the fewest squares summing to `v`. Each candidate square is tried as the <em>last</em> term, so `dp[v] = 1 + min dp[v − s²]` — unbounded, since a square may be reused.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·√n)** time, **O(n)** space. Lagrange proved the answer never exceeds 4, so a closed form exists — but the DP is the version that generalises to any coin set.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
