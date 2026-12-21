# Inorder Traversal

**Trees · Easy**

Left subtree, then the node, then the right subtree. Run it on a binary search tree and the values come out in sorted order, which is the quickest way to check a BST is valid.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — every node is visited once. **O(h)** space for the recursion stack, where h is the height.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
