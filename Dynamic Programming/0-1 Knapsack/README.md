# 0-1 Knapsack

**Dynamic Programming · Medium**

Each item is taken whole or not at all. `dp[i][w]` is the best value from the first i items within capacity w: skip the item, or take it and add the best for the leftover capacity.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n·W)** time and space. This is *pseudo*-polynomial: W is a value, not an input length, so it is exponential in the number of bits of W.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
