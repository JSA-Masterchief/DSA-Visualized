# Construct Binary Tree from Preorder and Inorder

**Trees · Medium**

Preorder hands you the root first; inorder tells you how many nodes sit to its left. That split is enough to recurse — the next preorder values build the left subtree, then the right.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** with an inorder index map (**O(n²)** if the split point is searched), **O(n)** space. The preorder cursor is shared across the whole recursion and only moves forward.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
