# Add Two Numbers

**Linked Lists · Medium**

The digits are stored least significant first, which is exactly the order addition wants. Walk both lists carrying as you go, and append one more node if a carry survives the end.

## How the animation is produced

`solution.cpp` solves the problem and prints one **full-state frame per step**
as JSON. The page replays those frames; it never recomputes the algorithm in
JavaScript. If the C++ changes, the animation changes with it.

```bash
g++ -std=c++17 -O2 solution.cpp -o solve && ./solve > steps.json
```

## Complexity

**O(max(m, n))** time and space. The loop condition must include the carry, or `5 + 5` produces a single `0` node.

## Files

| file | what it is |
|---|---|
| `solution.cpp` | the algorithm, and the trace printer |
| `steps.json` | the frames the page replays |
| `index.html` | the page (renderer: `list`) |
