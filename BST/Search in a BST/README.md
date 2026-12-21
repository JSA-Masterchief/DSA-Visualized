# Search in a BST

**BST · Easy**

One comparison per node throws away an entire subtree. That is the whole point of a BST: the search walks a single root-to-node path instead of scanning everything.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(h)** time where h is the height: **O(log n)** when balanced, **O(n)** worst case if the tree is a chain. **O(1)** space iteratively.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
