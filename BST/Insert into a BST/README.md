# Insert into a BST

**BST · Medium**

Walk down comparing and hang the new node off the first missing child slot. Nothing is rearranged — the BST property alone decides where the value belongs.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(height)** — O(log n) balanced, O(n) in a degenerate chain — and **O(1)** space iteratively. No rebalancing happens, which is exactly why AVL and red-black trees exist.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
