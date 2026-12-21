# Kth Smallest Element

**BST · Medium**

Inorder on a BST emits values in sorted order, so the kth value emitted is the answer - and the walk can stop the moment it is reached rather than traversing the whole tree.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(h + k)** time with the early stop, **O(h)** space. Augmenting nodes with subtree sizes makes repeated queries O(h).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
