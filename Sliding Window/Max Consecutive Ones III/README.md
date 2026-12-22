# Max Consecutive Ones III

**Sliding Window · Medium**

The invariant is "at most `k` zeros inside the window". Grow the right edge freely; when the window holds too many zeros, walk the left edge in until it holds `k` again.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — the left edge only moves forward — and **O(1)** space. The window never shrinks below its best width, so a plain `best = max(best, width)` suffices.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
