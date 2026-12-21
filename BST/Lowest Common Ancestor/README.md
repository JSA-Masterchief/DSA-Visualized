# Lowest Common Ancestor

**BST · Medium**

Walk down from the root. While both targets sit on the same side the answer is further that way; the first node that splits them is the lowest common ancestor.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(h)** time, **O(1)** space iteratively. On a general binary tree without the ordering you need a full O(n) search.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
