# Range Sum of BST

**BST · Easy**

The ordering lets whole subtrees be skipped unread: a node below the range has nothing smaller worth visiting on its left, and the mirror holds on the right.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(nodes actually visited)**, **O(n)** worst case, **O(height)** recursion. A node outside the range is not a dead end — only *one* of its subtrees can be discarded.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
