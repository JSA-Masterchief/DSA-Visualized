# Coin Change

**Dynamic Programming · Medium**

`dp[v]` is the fewest coins making value v. Build upwards from 0 so every smaller answer is known. Greedy fails here: 6 from {1,3,4} needs 3+3, not 4+1+1.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(target × coins)** time, **O(target)** space. The greedy choice is not safe unless the coin system is canonical.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `table`) |
