# Convert Sorted Array to BST

**BST · Easy**

Take the middle element as the root; everything left of it becomes the left subtree and everything right becomes the right. Splitting in the middle is what makes the result height-balanced.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time — each element becomes exactly one node — and **O(log n)** recursion. Any middle choice works; a consistent one just makes the output deterministic, which is what lets this trace be checked against the C++.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
