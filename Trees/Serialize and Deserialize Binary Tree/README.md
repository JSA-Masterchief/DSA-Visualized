# Serialize and Deserialize Binary Tree

**Trees · Hard**

A preorder walk that writes an explicit marker for every <em>missing</em> child is enough to rebuild the tree uniquely — which is why one traversal suffices here when normally it would not.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** to serialize and **O(n)** to rebuild, **O(n)** space. Without the null markers, preorder alone cannot distinguish a left-only chain from a right-only one.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
