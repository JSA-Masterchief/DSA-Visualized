# Path Sum

**Trees · Easy**

Subtract as you descend. At a leaf the path works exactly when the remaining target equals that leaf's value — no running total has to be carried back up.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** worst case, **O(height)** recursion. The leaf test is "no children" — a partial sum that hits the target mid-tree does not count.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
