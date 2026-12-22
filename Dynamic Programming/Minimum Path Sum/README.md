# Minimum Path Sum

**Dynamic Programming · Medium**

`dp[r][c]` = the cheapest way to reach that cell: its own cost plus the cheaper of the two ways in. The final walk-back traces the route that produced the answer.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(R·C)** time, **O(C)** space. Greedy — always stepping onto the smaller neighbour — is wrong, because a cheap step can lead into an expensive region.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
