# Trapping Rain Water

**Two Pointers · Hard**

Water above a bar is capped by the tallest wall on each side, whichever is shorter. Two pointers track the best wall from each end; the shorter side is the binding one, so its water can be settled immediately.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(1)** space. The prefix/suffix-maximum solution is also O(n) time but needs O(n) memory.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `array`) |
