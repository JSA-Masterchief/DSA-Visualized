# Delete Node in a BST

**BST · Medium**

Three cases. A leaf simply goes. A node with one child is replaced by it. A node with <em>two</em> children is overwritten with its in-order successor, which is then deleted from the right subtree instead.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(height)** time, **O(1)** space iteratively. The successor is "right once, then left all the way" — never just the right child — and it always has no left child, which is why deleting *it* is the easy case.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
