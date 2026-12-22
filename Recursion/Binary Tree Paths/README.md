# Binary Tree Paths

**Recursion · Easy**

Carry the path down the recursion and record it at every leaf. The undo on the way back up is what stops a sibling's path from inheriting this branch's nodes.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n · height)** time — each node appears in every string it lies on — and **O(height)** recursion depth. The `pop_back` after recursing is the whole trick.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
