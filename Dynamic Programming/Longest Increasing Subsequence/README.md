# Longest Increasing Subsequence

**Dynamic Programming · Medium**

`dp[i]` is the longest increasing run <em>ending</em> at i. Look back at every smaller earlier value and extend the best. The answer is the largest dp entry, not the last one.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time, **O(n)** space as shown. Binary-searching a tails array brings it to **O(n log n)**.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
