# Diameter of Binary Tree

**Trees · Easy**

The longest path between two nodes need not pass through the root. At each node the best path <em>through</em> it is leftHeight + rightHeight, so one height computation records the diameter as a side effect.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(n)** time, **O(h)** space. Computing height separately at every node would be O(n²).

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `tree`) |
