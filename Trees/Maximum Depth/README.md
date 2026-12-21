# Maximum Depth

**Trees · Easy**

`depth(node) = 1 + the deeper of its two children`. The recursion unwinds from the leaves back up, so each node only needs answers it already has.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time - every node is visited once. **O(h)** space for the call stack, which is O(log n) when balanced and O(n) for a chain.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
