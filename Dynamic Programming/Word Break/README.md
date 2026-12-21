# Word Break

**Dynamic Programming · Medium**

`dp[i]` asks whether the first i characters split into dictionary words. It is true when some earlier reachable cut j leaves a word in `s[j..i)`. Greedy longest-match fails, which is why the DP is needed.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²·L)** time for substring checks of length L, **O(n)** space. Greedy fails on inputs where a long early match blocks a valid split.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
