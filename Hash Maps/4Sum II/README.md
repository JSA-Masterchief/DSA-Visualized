# 4Sum II

**Hash Maps · Medium**

Four nested loops would be O(n⁴). Split it: count every sum of one element from A and one from B, then for each C+D pair look up how many stored sums cancel it.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n²)** time and space, down from **O(n⁴)**. The *counts* matter, not just presence — several distinct (i, j) pairs can make the same sum, and each is a different quadruple.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
