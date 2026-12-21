# Balanced Binary Tree

**Trees · Easy**

Calling `height()` at every node from a separate check is O(n²). Instead let the height function itself report failure - once a subtree is unbalanced the answer is known and the recursion stops measuring.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(h)** space. The naive version recomputes heights from scratch at every node.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
