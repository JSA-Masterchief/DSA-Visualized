# Longest Palindromic Subsequence

**Dynamic Programming · Medium**

`dp[i][j]` = the longest palindromic subsequence inside `s[i..j]`. Matching ends add 2 to the inner answer; otherwise drop one end or the other.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time and space, reducible to O(n). Only the upper triangle is meaningful; filling by increasing length is what guarantees `dp[i+1][j-1]` already exists.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
