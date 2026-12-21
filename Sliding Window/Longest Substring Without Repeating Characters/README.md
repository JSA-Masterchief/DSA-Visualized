# Longest Substring Without Repeating Characters

**Sliding Window · Medium**

Grow the window to the right. When a repeat appears, jump the left edge past the previous copy instead of restarting. The left edge only moves forward, so the scan is O(n).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(k)** space for the alphabet. Re-checking every substring would be O(n³).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
