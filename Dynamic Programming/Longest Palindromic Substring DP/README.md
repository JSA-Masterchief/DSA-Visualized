# Longest Palindromic Substring DP

**Dynamic Programming · Medium**

The table version: `dp[i][j]` is 1 when `s[i..j]` is a palindrome, which holds when the two ends match <em>and</em> the inside is already known to be one.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time and space. Expand-around-centre gets the same time in **O(1)** space, which is why it is usually preferred — the table is here because it shows *why* the recurrence works.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
