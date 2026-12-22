# Minimum Window Substring

**Sliding Window · Hard**

Grow the right edge until the window covers every required character, then shrink the left edge as far as it will go while still covering. A count of <em>satisfied requirements</em> makes the check O(1).

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(|s| + |t|)** time — each index enters and leaves the window once — and **O(alphabet)** space. The satisfied-counter only changes when a count crosses its requirement *exactly*; comparing whole maps each step is what turns this into O(n·alphabet).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
