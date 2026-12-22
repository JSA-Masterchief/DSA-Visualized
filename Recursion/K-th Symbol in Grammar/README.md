# K-th Symbol in Grammar

**Recursion · Medium**

Row <em>n</em> is row <em>n−1</em> with every `0` becoming `01` and every `1` becoming `10`. So a symbol depends only on its parent: the same when `k` is odd, the opposite when even. No row is ever built.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — one step per row — and **O(n)** recursion depth. The parent of position k is `(k+1)/2` with 1-based positions; that off-by-one is the only real hazard.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `stack`) |
